import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import test from 'node:test'

const SOURCE = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')

/** Extract the body of one `NAME = {` ... `}` block (zh or en dictionary). */
function dictBlock(name) {
  const start = SOURCE.indexOf(`const ${name} = {`)
  assert.notEqual(start, -1, `${name} dictionary missing`)
  return SOURCE.slice(start, SOURCE.indexOf('\n    const ', start + 10))
}

test('code card never clips: the overflow rule that wins allows scrolling', () => {
  // .dlc-bnode.is-code pre used to hard-set overflow:hidden, which outranks
  // .dlc-codeScroll (lower specificity) and cut every long snippet in half.
  // The invariant: no rule targeting the code <pre> may set overflow:hidden.
  const codePreRules = SOURCE.match(/\.dlc-bnode\.is-code[^{]*pre[^{]*\{[^}]*\}/g) || []
  assert.ok(codePreRules.length > 0, 'the code pre rule must still exist')
  for (const rule of codePreRules) {
    assert.equal(/overflow\s*:\s*hidden/.test(rule), false, `code pre must not clip: ${rule}`)
  }
  // And the scroll container has to keep its own vertical scrolling.
  assert.equal(SOURCE.includes('.dlc-codeScroll{'), true)
  const scrollRule = SOURCE.match(/\.dlc-codeScroll\{[^}]*\}/)
  assert.ok(scrollRule, '.dlc-codeScroll rule missing')
  assert.equal(/max-height\s*:/.test(scrollRule[0]), true, 'scroll container needs a height cap')
  assert.equal(/overflow-y\s*:\s*auto/.test(scrollRule[0]), true, 'scroll container must scroll vertically')
  assert.equal(/overflow\s*:\s*hidden/.test(scrollRule[0]), false, 'scroll container must not clip')
})

test('long code nodes are allowed to grow instead of being pinned short', () => {
  const match = SOURCE.match(/function codeNodeHeight\(code\)\s*\{[\s\S]*?\n    \}/)
  assert.ok(match, 'codeNodeHeight missing')
  const body = match[0]
  const cap = body.match(/Math\.min\(\s*(\d+)/)
  assert.ok(cap, 'codeNodeHeight should clamp with Math.min')
  assert.ok(Number(cap[1]) >= 700, `cap ${cap[1]} is too small; long snippets get truncated again`)
})

test('a finished lesson opens fully revealed instead of asking for replay', () => {
  // Re-opening a lesson whose status is done must land the player on
  // started+ended so the whole board is visible and JPG export is offered.
  assert.equal(
    /lesson\.status\s*===\s*'done'|status\s*===\s*'done'/.test(SOURCE),
    true,
    'the player must consult lesson.status when deciding the initial view',
  )
  const hydrate = SOURCE.match(/const resume = readLectureResume\([\s\S]{0,1400}/)
  assert.ok(hydrate, 'resume hydration block missing')
  assert.equal(
    /status\s*===\s*'done'/.test(hydrate[0]) || /finishedLesson/.test(hydrate[0]),
    true,
    'the resume block must branch on a finished lesson',
  )
})

test('the completion overlay (and its JPG export) stays reachable after a replay-free open', () => {
  const overlay = SOURCE.match(/deck && ended \?/g) || []
  assert.equal(overlay.length > 0, true, 'completion overlay keyed on `ended` is missing')
  // The export button lives inside that overlay; if `ended` never flips for a
  // finished lesson the learner has no export entry point at all.
  const overlayBlock = SOURCE.match(/deck && ended \?[\s\S]{0,1600}/)
  assert.ok(overlayBlock, 'overlay body missing')
  assert.equal(overlayBlock[0].includes('exportJpeg'), true, 'export must be reachable from the completion overlay')
})
