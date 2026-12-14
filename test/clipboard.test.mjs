import assert from 'node:assert/strict'
import test from 'node:test'

import { copyText } from '../lib/client/clipboard.js'

function fakeDocument({ execResult = true } = {}) {
  const calls = []
  const active = { focused: 0, focus() { this.focused += 1 } }
  const area = {
    value: '',
    style: {},
    attributes: {},
    focused: 0,
    removed: false,
    setAttribute(name, value) { this.attributes[name] = value },
    focus() { this.focused += 1 },
    select() { calls.push('select') },
    setSelectionRange(from, to) { calls.push(['range', from, to]) },
    remove() { this.removed = true },
  }
  const document = {
    activeElement: active,
    body: { appendChild() {} },
    createElement(tag) {
      calls.push(['create', tag])
      return area
    },
    execCommand(command) {
      calls.push(['exec', command])
      return execResult
    },
  }
  return { document, area, active, calls }
}

test('copyText uses the clipboard API when it is available', async () => {
  let copied = null
  const ok = await copyText('const a = 1;', {
    navigator: { clipboard: { writeText: async (text) => { copied = text } } },
  })
  assert.equal(ok, true)
  assert.equal(copied, 'const a = 1;')
})

test('a rejected clipboard API falls back to selecting a textarea', async () => {
  const { document, area, active, calls } = fakeDocument()
  const ok = await copyText('line 1\n  line 2', {
    navigator: { clipboard: { writeText: async () => { throw new Error('NotAllowedError') } } },
    document,
  })
  assert.equal(ok, true)
  assert.equal(area.value, 'line 1\n  line 2')
  assert.deepEqual(calls, [['create', 'textarea'], 'select', ['range', 0, 15], ['exec', 'copy']])
  assert.equal(active.focused, 1, 'focus returns to where it was')
  assert.equal(area.removed, true)
})

test('copyText reports failure when neither clipboard path works', async () => {
  const { document } = fakeDocument({ execResult: false })
  assert.equal(await copyText('x', { navigator: {}, document }), false)
  assert.equal(await copyText('x', {}), false)
})
