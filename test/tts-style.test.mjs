import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import {
  BOARD_TTS_CONCURRENCY,
  BOARD_VOICE_LOOKAHEAD,
  BOARD_VOICE_GAP_SECONDS,
  BOARD_POSITION_LEAD_SECONDS,
  NARRATION_RATES,
  BoardVoiceStream,
  boardVoiceSequence,
  boardVoiceText,
  boardVoiceTrimBounds,
  boardVoiceCacheKey,
  fetchBoardStepAudio,
  narrationRateLabel,
  normalizeNarrationRate,
  nextBoardVoicePositions,
} from '../lib/client/tts.js'
import { DEFAULT_TTS_STYLE, MAX_TTS_STYLE, TTS_MODEL, saveTtsConfig, synthesizeSpeech } from '../lib/lecture.js'

test('the default narration style is a bounded, warm performance direction', () => {
  assert.equal(typeof DEFAULT_TTS_STYLE, 'string')
  assert.equal(DEFAULT_TTS_STYLE.length > 0, true)
  assert.equal(DEFAULT_TTS_STYLE.length <= MAX_TTS_STYLE, true)
  assert.match(DEFAULT_TTS_STYLE, /知心姐姐/)
  assert.match(DEFAULT_TTS_STYLE, /只演绎 assistant 消息里的文本/)
  assert.match(DEFAULT_TTS_STYLE, /语速自然/)
  assert.match(DEFAULT_TTS_STYLE, /不要刻意拖慢/)
  assert.equal(/语速稍慢|重点词稍微放慢|难点前留一点气口/.test(DEFAULT_TTS_STYLE), false)
  assert.equal(TTS_MODEL, 'mimo-v2.5-tts')
})

test('board voice prefetch keeps a short queue ready across pages', () => {
  const deck = {
    slides: [
      { steps: ['a1', 'a2', 'a3', 'a4'] },
      { steps: [] },
      { steps: ['c1', 'c2'] },
      { steps: ['d1'] },
    ],
  }
  assert.equal(BOARD_VOICE_LOOKAHEAD, 6)
  assert.deepEqual(nextBoardVoicePositions(deck, 0, 0), [[0, 1], [0, 2], [0, 3], [2, 0], [2, 1], [3, 0]])
  assert.deepEqual(nextBoardVoicePositions(deck, 0, 3), [[2, 0], [2, 1], [3, 0]])
  assert.deepEqual(nextBoardVoicePositions(deck, 3, 0), [])
  assert.deepEqual(nextBoardVoicePositions(deck, -1, -1, 4), [[0, 0], [0, 1], [0, 2], [0, 3]])
  assert.deepEqual(nextBoardVoicePositions(deck, 0, 0, 0), [])
})

test('narration speeds offer direct choices from 1× upward and reject unsafe preferences', () => {
  assert.deepEqual(NARRATION_RATES, [1, 1.25, 1.5, 2])
  assert.equal(normalizeNarrationRate(0.75), 1)
  assert.equal(normalizeNarrationRate('0.75'), 1)
  assert.equal(normalizeNarrationRate('1.5'), 1.5)
  assert.equal(normalizeNarrationRate(''), 1)
  assert.equal(normalizeNarrationRate('3'), 1)
  assert.equal(normalizeNarrationRate(Infinity), 1)
  assert.equal(narrationRateLabel(1), '1×')
  assert.equal(narrationRateLabel(1.25), '1.25×')
  assert.equal(narrationRateLabel('bad'), '1×')
})

test('the board voice cache key separates voice and performance style', () => {
  const base = {
    lessonId: 'vue:l1', target: 2, cursor: 0, voice: '茉莉', style: DEFAULT_TTS_STYLE,
    text: 'x 不能等于零。',
  }
  const original = boardVoiceCacheKey(base)
  assert.equal(boardVoiceCacheKey({ ...base }), original)
  assert.notEqual(boardVoiceCacheKey({ ...base, style: '更轻更慢一点' }), original)
  assert.notEqual(boardVoiceCacheKey({ ...base, voice: '冰糖' }), original)
  assert.notEqual(boardVoiceCacheKey({ ...base, cursor: 1 }), original)
  // Provider settings change the synthesized voice just as much as the voice name does.
  assert.notEqual(boardVoiceCacheKey({ ...base, provider: 'openai-compatible' }), original)
  assert.notEqual(boardVoiceCacheKey({ ...base, baseURL: 'http://127.0.0.1:8880/v1' }), original)
  assert.notEqual(boardVoiceCacheKey({ ...base, model: 'kokoro-82m' }), original)
  assert.notEqual(boardVoiceCacheKey({ ...base, format: 'mp3' }), original)
  // A newly added speech reading must not reuse audio made from the old say.
  assert.notEqual(boardVoiceCacheKey({ ...base, text: '换成另一段口播。' }), original)
  // JSON tuples cannot collide when a voice or lesson id contains a colon.
  assert.notEqual(boardVoiceCacheKey({ ...base, lessonId: 'vue:l1:2' }), original)
})

test('board voice reads speech when present and keeps say as the legacy fallback', () => {
  assert.equal(boardVoiceText({ say: '函数 f(x)=1/x，x≠0。', speech: '函数 f 括号 x 等于 x 分之一，x 不等于零。' }), '函数 f 括号 x 等于 x 分之一，x 不等于零。')
  assert.equal(boardVoiceText({ say: ' 旧讲义这一句。 ', speech: '   ' }), '旧讲义这一句。')
  assert.equal(boardVoiceText({ say: '旧讲义这一句。' }), '旧讲义这一句。')
  assert.equal(boardVoiceText({ say: '白板文字', speech: null }), '白板文字')
  assert.equal(boardVoiceText(null), '')
})

test('the board memoization reads style from public TTS config and forwards it to the key', async () => {
  const page = await readFile(new URL('../lib/client/pages/lecture.js', import.meta.url), 'utf8')
  assert.match(page, /const text = boardVoiceText\(step\)/)
  assert.match(page, /const key = boardVoiceCacheKey\(\{[\s\S]*?provider: config\?\.provider, baseURL: config\?\.resolvedBaseURL \|\| config\?\.baseURL,[\s\S]*?model: config\?\.model, format: config\?\.format \|\| config\?\.audioFormat/)
  assert.match(page, /fetchBoardStepAudio\(\{[\s\S]*?text/)
  assert.match(page, /const style = config\?\.style \|\| config\?\.defaultStyle \|\| ''/)
  assert.match(page, /config\?\.voice, config\?\.style, config\?\.defaultStyle, t\]/)
  assert.equal(page.includes('const key = `${lessonKey}:${target}:${cursor}`'), false)
})

test('replaying a finished board restarts from step zero and can start speaking', async () => {
  const page = await readFile(new URL('../lib/client/pages/lecture.js', import.meta.url), 'utf8')
  assert.match(page, /const replayLesson = React\.useCallback\(\(\) => \{\s*startSlide\(0, \{ reset: true, auto: boardMode && Boolean\(config\?\.configured\) \}\);/)
  assert.match(page, /onClick: replayLesson/)
  assert.match(page, /onClick: ended \? replayLesson : playBoard/)
})

test('the board pre-warms opening clips and keeps prefetching during playback', async () => {
  const page = await readFile(new URL('../lib/client/pages/lecture.js', import.meta.url), 'utf8')
  assert.match(page, /nextBoardVoicePositions\(state\.deck, -1, -1, BOARD_VOICE_PREWARM_CLIPS\)/)
  assert.match(page, /nextBoardVoicePositions\(state\.deck, index, boardCursor, BOARD_VOICE_LOOKAHEAD\)/)
  assert.equal(page.includes('const prefetch = boardCursor + 1 < steps'), false)
  assert.equal(page.includes('if (!boardMode || !state.deck || !config?.configured || ended) return;'), true)
  assert.equal(page.includes('new Audio('), false, 'board narration must not wait for an <audio> ended event')
  assert.ok(page.includes('new BoardVoiceStream('), 'board playback must use the look-ahead scheduler')
})

test('board TTS builds its look-ahead without bursting the synthesis endpoint', async () => {
  const oldFetch = globalThis.fetch
  const hadWindow = Object.hasOwn(globalThis, 'window')
  const oldWindow = globalThis.window
  let active = 0
  let maxActive = 0
  const releases = []
  globalThis.window = { setTimeout, clearTimeout }
  globalThis.fetch = async () => {
    active += 1
    maxActive = Math.max(maxActive, active)
    await new Promise((resolve) => { releases.push(resolve) })
    active -= 1
    return { ok: true, status: 200, arrayBuffer: async () => new Uint8Array([1, 2, 3, 4]).buffer }
  }
  try {
    assert.equal(BOARD_TTS_CONCURRENCY, 1)
    const jobs = Array.from({ length: 4 }, (_, index) => fetchBoardStepAudio({
      text: `第 ${index + 1} 句。`,
      voice: '茉莉',
      failedMessage: '语音生成失败',
    }))
    await settle()
    // All four clips are requested by the look-ahead, but just one is on the
    // wire. A slow request cannot starve or retry-storm the others.
    assert.equal(releases.length, 1)
    assert.equal(active, 1)
    for (let index = 0; index < jobs.length; index += 1) {
      releases.shift()()
      await settle()
      await settle()
      assert.equal(releases.length, index < jobs.length - 1 ? 1 : 0)
    }
    const clips = await Promise.all(jobs)
    assert.equal(clips.length, 4)
    assert.equal(maxActive, 1)
  } finally {
    globalThis.fetch = oldFetch
    if (hadWindow) globalThis.window = oldWindow
    else delete globalThis.window
  }
})

test('the spoken run crosses pages but stops at an unanswered practice', () => {
  const deck = {
    slides: [
      { steps: ['a1', 'a2'] },
      { steps: [] },
      { steps: ['c1', 'c2', 'c3'], practice: { question: 'check' } },
      { steps: ['d1', 'd2'] },
    ],
  }
  // The visible step is part of the spoken run: starting a replay from step 0
  // must not silently skip the sentence on screen.
  assert.deepEqual(boardVoiceSequence(deck, 0, 0), [[0, 0], [0, 1], [2, 0], [2, 1], [2, 2]])
  // A future practice still stops the run. Once that page's own answer is in,
  // its remaining steps and the following page can be spoken without a stop.
  assert.deepEqual(boardVoiceSequence(deck, 0, 0, { submitted: true }), [[0, 0], [0, 1], [2, 0], [2, 1], [2, 2]])
  assert.deepEqual(boardVoiceSequence(deck, 2, 0, { submitted: true }), [
    [2, 0], [2, 1], [2, 2], [3, 0], [3, 1],
  ])
  assert.deepEqual(boardVoiceSequence(deck, 1, 0), [[2, 0], [2, 1], [2, 2]])
  assert.deepEqual(boardVoiceSequence(deck, 3, 0), [[3, 0], [3, 1]])
  assert.deepEqual(boardVoiceSequence(deck, 3, 1), [[3, 1]])
  assert.deepEqual(boardVoiceSequence(deck, 4, 0), [])
  assert.deepEqual(boardVoiceSequence(deck, 0, -1), [[0, 0], [0, 1], [2, 0], [2, 1], [2, 2]])
})

test('silence trimming keeps the spoken bounds and a small room-tone pad', () => {
  const rate = 1000
  const samples = new Float32Array(1000)
  samples[100] = 0.2
  samples[300] = -0.1
  samples[500] = 0.15
  const bounds = boardVoiceTrimBounds(samples, rate, { padSeconds: 0.025 })
  assert.equal(bounds.startOffset, 0.075)
  // Last spoken sample is index 500; include it and 25 ms of trailing pad.
  assert.equal(bounds.duration, 0.451)
  const quiet = new Float32Array(200).fill(0.001)
  assert.deepEqual(boardVoiceTrimBounds(quiet, rate), { startOffset: 0, duration: 0.2 })
})

// A deterministic AudioContext stand-in: time is advanced by the test, and
// sources fire `ended` in the same scheduled order as real Web Audio.
function fakeAudio() {
  const ended = []
  let serial = 0
  const context = {
    currentTime: 0,
    state: 'running',
    destination: {},
    sources: [],
    advances: [],
    createBufferSource() {
      const source = {
        id: ++serial,
        buffer: null,
        started: null,
        playbackRate: { value: 1 },
        stopped: false,
        onended: null,
        connect() {},
        disconnect() {},
        start(when, offset, duration) {
          this.started = { when, offset, duration }
          context.sources.push(this)
        },
        stop() { this.stopped = true },
      }
      return source
    },
    suspend() {
      this.advances.push({ action: 'suspend', at: this.currentTime })
      this.pending = Promise.resolve().then(() => { this.state = 'suspended' })
      return this.pending
    },
    resume() {
      this.advances.push({ action: 'resume', at: this.currentTime })
      this.pending = Promise.resolve().then(() => { this.state = 'running' })
      return this.pending
    },
  }
  function tick(time) {
    if (context.state !== 'running') return
    context.currentTime = time
    for (const source of context.sources.slice()) {
      if (source.onended && source.started.when + source.started.duration / source.playbackRate.value <= time) {
        const handler = source.onended
        source.onended = null
        handler()
      }
    }
  }
  return { context, tick, ended }
}

const settle = () => new Promise((resolve) => setImmediate(resolve))

test('the scheduler queues every clip before its predecessor ends, across page boundaries', async () => {
  const { context, tick } = fakeAudio()
  const positions = [[0, 0], [0, 1], [1, 0]]
  const heard = []
  const started = []
  let ended = 0
  const stream = new BoardVoiceStream({
    context, positions,
    getClip: async ([, index]) => ({ buffer: { duration: 1.5 }, duration: 1, startOffset: 0.125 }),
    onStart: () => started.push(context.currentTime),
    onPosition: (position) => heard.push(position),
    onEnded: () => { ended += 1 },
    prebufferSeconds: 0,
  })
  stream.start()
  await settle()
  assert.equal(started.length, 1)
  assert.equal(context.sources.length, 3)
  const starts = context.sources.map((source) => source.started)
  assert.equal(starts[0].offset, 0.125)
  assert.ok(starts[0].when < starts[1].when, 'first play starts immediately, the second follows its boundary')
  assert.ok(Math.abs(starts[1].when - (starts[0].when + starts[0].duration + BOARD_VOICE_GAP_SECONDS)) < 1e-9)
  assert.ok(Math.abs(starts[2].when - (starts[1].when + starts[1].duration + BOARD_VOICE_GAP_SECONDS)) < 1e-9)
  tick(starts[0].when + starts[0].duration)
  stream.syncPosition()
  assert.deepEqual(heard, [], 'the previous ended event alone must not change the visible step')
  tick(starts[1].when)
  stream.syncPosition()
  assert.deepEqual(heard, [[0, 1]])
  tick(starts[2].when)
  stream.syncPosition()
  assert.deepEqual(heard, [[0, 1], [1, 0]])
  tick(starts[2].when + starts[2].duration)
  assert.equal(ended, 1)
  assert.equal(stream.active, false)
})

test('narration speed shortens the audible timeline without changing source offsets', async () => {
  const { context, tick } = fakeAudio()
  const heard = []
  let ended = 0
  const stream = new BoardVoiceStream({
    context,
    positions: [[0, 0], [0, 1], [1, 0]],
    getClip: async () => ({ buffer: { duration: 2.1 }, duration: 2, startOffset: 0.05 }),
    playbackRate: 2,
    prebufferSeconds: 0,
    onPosition: (position) => heard.push(position),
    onEnded: () => { ended += 1 },
  })
  stream.start()
  await settle()
  const starts = context.sources.map((source) => source.started)
  assert.deepEqual(context.sources.map((source) => source.playbackRate.value), [2, 2, 2])
  assert.deepEqual(starts.map((item) => item.offset), [0.05, 0.05, 0.05])
  assert.deepEqual(starts.map((item) => item.duration), [2, 2, 2])
  assert.ok(Math.abs(starts[1].when - (starts[0].when + 1 + BOARD_VOICE_GAP_SECONDS)) < 1e-9)
  assert.ok(Math.abs(starts[2].when - (starts[1].when + 1 + BOARD_VOICE_GAP_SECONDS)) < 1e-9)
  // The first clip consumed two raw seconds in one audible second. Just
  // before the second start the visible cursor is still on the first line.
  tick(starts[1].when - BOARD_POSITION_LEAD_SECONDS - 0.01)
  stream.syncPosition()
  assert.deepEqual(heard, [])
  tick(starts[1].when)
  stream.syncPosition()
  assert.deepEqual(heard, [[0, 1]])
  tick(starts[2].when)
  stream.syncPosition()
  assert.deepEqual(heard, [[0, 1], [1, 0]])
  tick(starts[2].when + 1)
  assert.equal(ended, 1)
  assert.equal(stream.active, false)
})

test('warm-up accounts for speed before deciding the buffer is ready', async () => {
  const { context } = fakeAudio()
  let releaseSecond
  const second = new Promise((resolve) => { releaseSecond = resolve })
  let started = 0
  const stream = new BoardVoiceStream({
    context,
    positions: [[0, 0], [0, 1]],
    getClip: async (position) => position[1] === 0
      ? { duration: 4, startOffset: 0, buffer: { duration: 4 } }
      : second,
    playbackRate: 2,
    prebufferSeconds: 3,
    warmupClips: 2,
    onStart: () => { started += 1 },
  })
  stream.start()
  await settle()
  // Four raw seconds are only two audible seconds at 2×, below the 3 s target.
  assert.equal(started, 0)
  releaseSecond({ duration: 4, startOffset: 0, buffer: { duration: 4 } })
  await settle()
  assert.equal(started, 1)
  stream.stop()
})

test('playback speed is wired to audio, pause-safe resume and the board dock', async () => {
  const page = await readFile(new URL('../lib/client/pages/lecture.js', import.meta.url), 'utf8')
  assert.match(page, /playbackRate: narrationRateRef\.current/)
  assert.match(page, /const restartCurrent = boardPlaying && !ended/)
  assert.match(page, /setNarrationRatePending\(!restartCurrent\)/)
  assert.match(page, /'aria-describedby': 'dlc-narrationRateHelp'/)
  assert.match(page, /liveAnnouncement\) : null,\s*deck && started && !ended \? h\('div', \{\s*className: 'dlc-boardStatus'/)
  assert.match(page, /const sentenceTarget = target\?\.closest\?\.\('\.dlc-stepSpeak'\)/)
  assert.match(page, /if \(\(forward \|\| back\) && interactiveTarget && !sentenceTarget\) return/)
  assert.match(page, /engine && engine\.playbackRate !== narrationRateRef\.current/)
  assert.match(page, /window\.localStorage\.(?:getItem|setItem)\('dsh-learning-coach:narration-rate'/)
  assert.match(page, /className: 'dlc-dockStep dlc-dockRate'/)
  assert.match(page, /'aria-haspopup': 'menu'/)
  assert.match(page, /'aria-expanded': rateMenuOpen \? 'true' : 'false'/)
  assert.match(page, /role: 'menu'/)
  assert.match(page, /role: 'menuitemradio'/)
  assert.match(page, /NARRATION_RATES\.map\(/)
  assert.match(page, /onClick: \(\) => chooseNarrationRate\(value\)/)
  assert.match(page, /const onRateOptionKeyDown = \(event, optionIndex\) =>/)
  assert.doesNotMatch(page, /nextNarrationRate|cycleNarrationRate/)
  const zh = JSON.parse(await readFile(new URL('../locale/zh.json', import.meta.url), 'utf8'))
  const en = JSON.parse(await readFile(new URL('../locale/en.json', import.meta.url), 'utf8'))
  for (const key of ['boardNarrationRate', 'boardNarrationRateHint', 'boardNarrationSpeed', 'boardNarrationRatePending']) {
    assert.equal(typeof zh.panel[key], 'string')
    assert.equal(typeof en.panel[key], 'string')
  }
  assert.doesNotMatch(zh.panel.boardNarrationRateHint, /0\.75|循环/)
  assert.doesNotMatch(en.panel.boardNarrationRateHint, /0\.75|Cycles/)
  const css = await readFile(new URL('../lib/client/styles.css', import.meta.url), 'utf8')
  assert.match(css, /\.dlc-rateMenu\{[^}]*position:absolute[^}]*bottom:calc\(100% \+ 8px\)/)
  assert.match(css, /\.dlc-rateMenu\[hidden\]\{display:none\}/)
  // The blurred dock is its own stacking context. Keep it above the board's
  // status/zoom controls so the menu can paint upward across the viewport.
  assert.match(css, /\.dlc-dock\{position:relative;z-index:[1-9]\d*;/)
  // Upward-expanding playback rate capsule grows smoothly from the button slot.
  assert.match(page, /dlc-rateCapsule/)
  assert.match(page, /dlc-rateDrawer/)
  assert.match(page, /dlc-rateBars/)
  assert.match(css, /\.dlc-rateCapsule\{[^}]*grid-template-rows:0fr auto/)
  assert.match(css, /\.dlc-rateCapsule\.is-open\{[^}]*grid-template-rows:1fr auto/)
  assert.match(css, /\.dlc-rateMenuList\{display:flex;flex-direction:column-reverse/)
})

test('the visible step advances on the audible clock, not on an early ended event', async () => {
  const { context, tick } = fakeAudio()
  let outputTime = 0
  context.getOutputTimestamp = () => ({ contextTime: outputTime })
  let frame = null
  let cancelled = 0
  const heard = []
  const stream = new BoardVoiceStream({
    context, positions: [[0, 0], [0, 1]],
    getClip: async () => ({ duration: 1, startOffset: 0, buffer: { duration: 1 } }),
    onStart: (position) => heard.push(position),
    onPosition: (position) => heard.push(position),
    prebufferSeconds: 0,
    requestFrame: (callback) => { frame = callback; return 7 },
    cancelFrame: (handle) => { assert.equal(handle, 7); cancelled += 1; frame = null },
    onEnded: () => {},
  })
  stream.start()
  await settle()
  assert.deepEqual(heard, [[0, 0]])
  assert.equal(typeof frame, 'function')
  const starts = context.sources.map((source) => source.started)
  // The context has run ahead of what the speakers have actually rendered.
  // Even after the first source ends, the second step is not yet audible.
  context.currentTime = starts[1].when - BOARD_POSITION_LEAD_SECONDS + 0.005
  outputTime = starts[1].when - BOARD_POSITION_LEAD_SECONDS - 0.01
  tick(context.currentTime)
  frame()
  assert.deepEqual(heard, [[0, 0]])
  assert.equal(stream.nextPosition, 1)

  // The render-quantum timestamp reaches the handoff point.
  outputTime = starts[1].when - BOARD_POSITION_LEAD_SECONDS + 0.001
  frame()
  assert.deepEqual(heard, [[0, 0], [0, 1]])
  stream.stop()
  assert.equal(cancelled, 1)
  assert.equal(frame, null)
})

test('pause and resume freeze the same queued sources without rescheduling', async () => {
  const { context, tick } = fakeAudio()
  const heard = []
  const stream = new BoardVoiceStream({
    context, positions: [[0, 0], [0, 1]],
    getClip: async () => ({ duration: 1, startOffset: 0, buffer: { duration: 1 } }),
    onPosition: (position) => heard.push(position),
    prebufferSeconds: 0,
    onError: (error) => assert.fail(error),
  })
  stream.start()
  await settle()
  const before = context.sources.map((source) => ({ ...source.started }))
  tick(0.5)
  stream.syncPosition()
  assert.deepEqual(heard, [])
  stream.pause()
  await settle()
  assert.equal(context.state, 'suspended')
  tick(10) // a suspended AudioContext clock does not advance
  stream.syncPosition()
  assert.equal(context.currentTime, 0.5)
  assert.deepEqual(heard, [])
  stream.resume()
  await settle()
  assert.equal(context.state, 'running')
  assert.deepEqual(context.sources.map((source) => source.started), before)
  tick(before[0].when + before[0].duration)
  stream.syncPosition()
  assert.deepEqual(heard, [], 'the ended event does not move the cursor during the gap')
  tick(before[1].when)
  stream.syncPosition()
  assert.deepEqual(heard, [[0, 1]])
  stream.stop()
  assert.equal(stream.active, false)
})

test('a genuine synthesis stall starts late clips as soon as they arrive', async () => {
  const { context, tick } = fakeAudio()
  let release
  const delayed = new Promise((resolve) => { release = resolve })
  const heard = []
  const stream = new BoardVoiceStream({
    context, positions: [[0, 0], [0, 1]],
    getClip: async (position) => position[1] === 0
      ? { duration: 1, startOffset: 0, buffer: { duration: 1 } }
      : delayed,
    onPosition: (position) => heard.push(position),
    prebufferSeconds: 0,
  })
  stream.start()
  await settle()
  assert.equal(context.sources.length, 1)
  tick(1.2) // first clip has finished and its ended event fired without a successor
  stream.syncPosition()
  assert.deepEqual(heard, [])
  release({ duration: 0.5, startOffset: 0, buffer: { duration: 0.5 } })
  await settle()
  assert.equal(context.sources.length, 2)
  const lateStart = context.sources[1].started.when
  assert.ok(lateStart >= 1.2)
  tick(lateStart - 0.05)
  stream.syncPosition()
  assert.deepEqual(heard, [])
  tick(lateStart)
  stream.syncPosition()
  assert.deepEqual(heard, [[0, 1]])
})

test('warm-up waits for the speech threshold but is capped by clip count', async () => {
  const { context } = fakeAudio()
  let releaseSecond
  let started = 0
  const second = new Promise((resolve) => { releaseSecond = resolve })
  const stream = new BoardVoiceStream({
    context,
    positions: [[0, 0], [0, 1], [0, 2]],
    getClip: async (position) => position[1] === 0
      ? { duration: 1, startOffset: 0, buffer: { duration: 1 } }
      : second,
    onStart: () => { started += 1 },
    prebufferSeconds: 18,
    warmupClips: 2,
  })
  stream.start()
  await settle()
  // Eighteen seconds cannot be reached by these one-second clips, so the
  // clip-count cap decides instead of making the learner wait for the slide.
  assert.equal(started, 0)
  releaseSecond({ duration: 1, startOffset: 0, buffer: { duration: 1 } })
  await settle()
  assert.equal(started, 1)
  assert.equal(context.sources.length, 3)
  stream.stop()
})

test('stopping during a slow synthesis never lets a late clip start', async () => {
  const { context } = fakeAudio()
  let release
  const slow = new Promise((resolve) => { release = resolve })
  let errors = 0
  const stream = new BoardVoiceStream({
    context,
    positions: [[0, 0]],
    getClip: async () => slow,
    onError: () => { errors += 1 },
  })
  stream.start()
  await settle()
  stream.stop()
  release({ duration: 1, startOffset: 0, buffer: { duration: 1 } })
  await settle()
  assert.equal(context.sources.length, 0)
  assert.equal(errors, 0)
})

test('a synthesis failure is reported once instead of leaving a silent play state', async () => {
  const { context } = fakeAudio()
  const errors = []
  const stream = new BoardVoiceStream({
    context,
    positions: [[0, 0]],
    getClip: async () => { throw new Error('TTS offline') },
    onError: (error) => errors.push(error.message),
  })
  stream.start()
  await settle()
  assert.deepEqual(errors, ['TTS offline'])
  assert.equal(stream.active, false)
})

test('an immediate pause then resume still orders a resume after the pending suspend', async () => {
  const { context } = fakeAudio()
  const stream = new BoardVoiceStream({
    context,
    positions: [[0, 0]],
    getClip: async () => ({ duration: 1, startOffset: 0, buffer: { duration: 1 } }),
    prebufferSeconds: 0,
  })
  stream.start()
  await settle()
  stream.pause()
  stream.resume() // context.state is still "running" until suspend() settles
  await settle()
  assert.deepEqual(context.advances.map((entry) => entry.action), ['suspend', 'resume'])
  assert.equal(context.state, 'running')
  assert.equal(stream.paused, false)
  stream.stop()
})

test('board TTS retry clears current step caches and resumes in place via playBoard', async () => {
  const page = await readFile(new URL('../lib/client/pages/lecture.js', import.meta.url), 'utf8')
  assert.match(page, /className:\s*'dlc-ttsAlertButton'[\s\S]{0,80}onClick:\s*retryAudio/)
  assert.match(page, /const retryAudio = React\.useCallback\(\(\) => \{[\s\S]*boardVoiceCacheRef\.current\.delete\(key\)[\s\S]*boardDecodedRef\.current\.delete\(key\)[\s\S]*playBoard\(\)/)
})

test('synthesizeSpeech includes error.cause.code when fetch fails', async () => {
  const dataDir = await mkdtemp(path.join(os.tmpdir(), 'dlc-tts-cause-'))
  try {
    await saveTtsConfig(dataDir, { apiKey: 'sk-test-key' })
    const err = new TypeError('fetch failed')
    err.cause = { code: 'ECONNRESET', message: 'socket hang up' }
    await assert.rejects(
      () => synthesizeSpeech(
        { dataDir },
        { text: '测试网络错误透出。' },
        { fetchImpl: async () => { throw err }, attempts: 1, retryDelayMs: 0, cache: false },
      ),
      /连接小米 TTS 失败：fetch failed \(ECONNRESET: socket hang up\)/,
    )
  } finally {
    await rm(dataDir, { recursive: true, force: true })
  }
})
