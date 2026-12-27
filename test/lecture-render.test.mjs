import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import vm from 'node:vm'

// Exercise LectureView's render path without depending on the browser. The
// production bundle still owns the component and its hook order; this small
// host only stores hook values so a render-time TDZ failure is observable.
function createHookHost() {
  let cursor = 0
  const states = []
  const refs = []
  const callbacks = []
  const React = {
    createElement: () => null,
    useState(initial) {
      const slot = cursor++
      if (!(slot in states)) states[slot] = typeof initial === 'function' ? initial() : initial
      return [states[slot], (next) => {
        states[slot] = typeof next === 'function' ? next(states[slot]) : next
      }]
    },
    useRef(initial) {
      const slot = cursor++
      if (!(slot in refs)) refs[slot] = { current: initial }
      return refs[slot]
    },
    useCallback(callback) {
      callbacks[cursor++] = callback
      return callback
    },
    useMemo(factory) {
      cursor++
      return factory()
    },
    useEffect() { cursor++ },
    useLayoutEffect() { cursor++ },
  }
  return {
    React,
    refs,
    callbacks,
    render(Component, props) {
      cursor = 0
      return Component(props)
    },
  }
}

async function loadLecture(hooks, globals = {}) {
  const source = await readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  let definition
  vm.runInNewContext(source, {
    console,
    ...globals,
    window: { __ModuleLoader__: { load(value) { definition = value } } },
  }, { filename: 'client.js' })
  const client = definition.factory(() => hooks.React)
  assert.equal(typeof client.__lecture?.LectureView, 'function')
  return client.__lecture.LectureView
}

test('LectureView renders without accessing startSlide before initialization', async () => {
  const hooks = createHookHost()
  const LectureView = await loadLecture(hooks)
  assert.doesNotThrow(() => hooks.render(LectureView, { data: {}, t: (key) => key, autoStart: false }))
})

test('non-board retry calls the current startSlide through its ref', async () => {
  const hooks = createHookHost()
  const LectureView = await loadLecture(hooks)
  hooks.render(LectureView, { data: {}, t: (key) => key, autoStart: false })
  const retry = hooks.callbacks.find((callback) => (
    typeof callback === 'function'
    && callback.toString().includes('boardVoiceCacheRef.current.delete(key)')
  ))
  assert.equal(typeof retry, 'function')
  const startSlideRef = hooks.refs.find((ref) => (
    typeof ref?.current === 'function'
    && ref.current.toString().includes('finishedIndexRef.current = -1')
  ))
  assert.ok(startSlideRef, 'startSlide should be assigned to its ref after declaration')
  const calls = []
  startSlideRef.current = (...args) => { calls.push(args) }
  retry()
  assert.deepEqual(calls, [[0]])
})

test('a silent board offers text reading and can enable narration without leaving the lecture', async () => {
  const hooks = createHookHost()
  const lesson = { id: 'l1', title: 'Lesson', points: [] }
  const props = {
    data: { subject: 'demo', current: { lesson }, plan: { stages: [{ lessons: [lesson] }] } },
    t: (key) => key,
  }
  const deck = {
    presentation: 'board', title: 'Board',
    slides: [{ id: 's1', title: 'Page', steps: [{ say: 'First' }, { say: 'Second' }] }],
  }
  const elements = []
  const { useState } = hooks.React
  hooks.React.useState = (initial) => useState(initial?.loading && 'deck' in initial
    ? { loading: false, deck, error: '' } : initial)
  hooks.React.createElement = (type, props, ...children) => {
    elements.push({ type, props, children })
    return null
  }
  let configEffect
  hooks.React.useEffect = (effect) => {
    if (effect.toString().includes('fetch(TTS_CONFIG_ROUTE')) configEffect = effect
  }
  const LectureView = await loadLecture(hooks, {
    fetch: async () => ({ json: async () => ({ ok: true, configured: false }) }),
  })
  const render = () => { elements.length = 0; hooks.render(LectureView, props) }
  const button = (key) => elements.find((el) => el.type === 'button'
    && (el.children.includes(key) || el.props?.['aria-label'] === key))
  render()
  assert.equal(button('boardSetupSpeech'), undefined)
  configEffect()
  await new Promise((resolve) => setImmediate(resolve))
  render()
  assert.ok(button('boardStartText'))
  assert.equal(button('boardPlay'), undefined)
  button('boardSetupSpeech').props.onClick()
  render()
  const settings = elements.find((el) => el.props?.onConfigured)
  assert.ok(settings)
  settings.props.onConfigured({ ok: true, configured: true })
  render()
  assert.equal(button('boardSetupSpeech'), undefined)
  assert.ok(button('boardStart'))
  assert.ok(button('boardPlay'))
})
