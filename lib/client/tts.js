/**
 * TTS player engine: AudioWorklet PCM streaming for legacy slide decks,
 * a look-ahead Web Audio scheduler for board decks, and playback clock helpers.
 */

import { TTS_ROUTE, TTS_STREAM_ROUTE, clamp } from './api.js';

export const TTS_SAMPLE_RATE = 24000;

/* A single pull-driven player avoids BufferSource boundaries entirely. The
   network supplies PCM frames; the audio thread only reads a continuous
   queue, so a fetch split can never become an audible click. */
export const PCM_WORKLET_SOURCE = `
  class LearningCoachPcmPlayer extends AudioWorkletProcessor {
    constructor() {
      super();
      this.queue = [];
      this.head = 0;
      this.played = 0;
      this.callbacks = 0;
      this.port.onmessage = (event) => {
        const message = event.data || {};
        if (message.type === 'clear') { this.queue = []; this.head = 0; this.played = 0; this.callbacks = 0; }
        if (message.type === 'pcm' && message.data?.length) this.queue.push(message.data);
      };
    }
    process(inputs, outputs) {
      const output = outputs[0][0];
      let offset = 0;
      while (offset < output.length) {
        const current = this.queue[0];
        if (!current) { output.fill(0, offset); break; }
        const count = Math.min(output.length - offset, current.length - this.head);
        output.set(current.subarray(this.head, this.head + count), offset);
        this.head += count;
        this.played += count;
        offset += count;
        if (this.head >= current.length) { this.queue.shift(); this.head = 0; }
      }
      // Report actual playout, not network arrival. 16 render quanta is
      // roughly 85 ms at 24 kHz: smooth enough for the board, cheap enough
      // to keep off the audio thread's hot path.
      this.callbacks += 1;
      if (this.callbacks % 16 === 0) this.port.postMessage({ type: 'played', frames: this.played });
      return true;
    }
  }
  registerProcessor('learning-coach-pcm-player', LearningCoachPcmPlayer);
`;

// Board progress is monotonic inside one page. The audio stream grows while
// it downloads, so a live ratio measured against the bytes received can
// briefly move backwards (the "stud" → "st" rewind). Once a character has
// been written, it must never be taken away again.
export function nextBoardRatio(previous, live, streaming) {
  const target = streaming ? Math.min(clamp(live, 0, 1), 0.985) : clamp(live, 0, 1);
  return Math.max(Number(previous) || 0, target);
}

// The audio worklet reports played frames in 85 ms batches, so the last
// report often lands a few frames short of the decoded total. Waiting for
// ratio === 1 exactly left the player "playing" forever at 99.9%. Treat a
// playback that is within 200 ms of the delivered total as finished; if
// the HTTP stream never closes, also accept it after the audio queue has
// been dry for five seconds.
export function audioCompletion(clock, playedSeconds, idleMs) {
  const total = Number(clock?.total) || 0;
  if (total <= 0) return false;
  const nearEnd = (Number(playedSeconds) || 0) >= total - 0.2;
  if (!nearEnd) return false;
  return !clock.streaming || (Number(idleMs) || 0) >= 5_000;
}

/**
 * One cache slot per spoken line AND per performance direction. A voice or
 * style change on the settings page must never reuse audio synthesized with
 * the previous setting. The API shape stays tiny; the key is deliberately
 * JSON so ids or voice names containing ":" cannot collide.
 */
export function boardVoiceCacheKey({ lessonId, target, cursor, voice, style, text, provider, baseURL, model, format } = {}) {
  return JSON.stringify([
    String(lessonId || ''),
    Number(target) || 0,
    Number(cursor) || 0,
    String(voice || ''),
    String(style || ''),
    String(text || ''),
    String(provider || ''),
    String(baseURL || ''),
    String(model || ''),
    String(format || ''),
  ]);
}

/** The voice reads `speech` when present, otherwise the legacy board `say`. */
export function boardVoiceText(step) {
  const speech = typeof step?.speech === 'string' ? step.speech.trim() : ''
  if (speech) return speech
  return typeof step?.say === 'string' ? step.say.trim() : ''
}

/**
 * How many upcoming clips are fetched at once. The old value (3) could only
 * cover a few seconds of speech when synthesis is slow; the scheduler keeps
 * a rolling window this wide and starts with enough contiguous audio queued
 * to absorb a cold synthesis request.
 */
export const BOARD_VOICE_LOOKAHEAD = 6
/** Opening clips warmed before Play, and before the first source is queued. */
export const BOARD_VOICE_PREWARM_CLIPS = 4
/** Wait for this much contiguous speech before starting the first source. */
export const BOARD_VOICE_PREBUFFER_SECONDS = 18
/** A natural breath between sentences, not the 0.4–0.6 s WAV padding. */
export const BOARD_VOICE_GAP_SECONDS = 0.16
/** Keep a little room tone at either edge so trimming never clips a word. */
export const BOARD_VOICE_TRIM_PAD_SECONDS = 0.025
/** Move the board a paint before the next sentence becomes audible. */
export const BOARD_POSITION_LEAD_SECONDS = 0.02

/** Narration rates are deliberately discrete: predictable on every clip.
 *  Keep the original pace or speed up; slowing speech is not offered. */
export const NARRATION_RATES = Object.freeze([1, 1.25, 1.5, 2])

export function normalizeNarrationRate(value) {
  const rate = Number(value)
  return Number.isFinite(rate) && NARRATION_RATES.includes(rate) ? rate : 1
}

export function narrationRateLabel(value) {
  return `${normalizeNarrationRate(value)}×`
}

/**
 * Voice positions after the current cursor: next step, then the first step of
 * the following pages. Empty pages are skipped; running past the deck stops.
 * `page = -1, cursor = -1` yields the opening clips before the board starts.
 */
export function nextBoardVoicePositions(deck, page, cursor, limit = BOARD_VOICE_LOOKAHEAD) {
  const slides = Array.isArray(deck?.slides) ? deck.slides : []
  const count = Number.isInteger(limit) ? Math.max(0, Math.min(12, limit)) : 0
  const out = []
  let target = Number.isInteger(page) ? page : -1
  let step = Number.isInteger(cursor) ? cursor : -1
  while (out.length < count) {
    const steps = target >= 0 ? (slides[target]?.steps?.length || 0) : 0
    if (target >= 0 && step + 1 < steps) {
      step += 1
      out.push([target, step])
      continue
    }
    target += 1
    step = -1
    if (target >= slides.length) break
    if ((slides[target]?.steps?.length || 0) > 0) {
      step = 0
      out.push([target, step])
    }
  }
  return out
}

/**
 * Every spoken step from the current cursor onward (including that cursor),
 * across page boundaries. Starting with the visible step is intentional:
 * Play and replay must speak the sentence the learner can already see.
 * The scheduler needs the whole run, not just the next three clips: that is
 * what lets it queue page N+1 before page N finishes without stopping audio.
 * A practice page without an answer is the one intentional stop; the voice
 * must not read ahead past a question that has not been answered yet.
 */
export function boardVoiceSequence(deck, page, cursor, { submitted = false } = {}) {
  const slides = Array.isArray(deck?.slides) ? deck.slides : []
  const startPage = Number.isInteger(page) && page >= 0 ? page : 0
  const startCursor = Number.isInteger(cursor) ? Math.max(0, cursor) : 0
  const out = []
  for (let target = startPage; target < slides.length; target += 1) {
    const slide = slides[target]
    const steps = slide?.steps?.length || 0
    const start = target === startPage ? startCursor : 0
    for (let step = start; step < steps; step += 1) out.push([target, step])
    // Future pages reset the answer state, so only the current page can be
    // pre-cleared here. A submitted answer on the current page may cross.
    if (slide?.practice && !(target === page && submitted)) break
  }
  return out
}

/**
 * The one position a forward single-step read should speak. A page's last
 * step crosses to the next board only after its practice holds are answered;
 * the end of the deck has nowhere to read.
 */
export function nextSingleBoardPosition(deck, page, cursor, { submitted = false } = {}) {
  const slides = Array.isArray(deck?.slides) ? deck.slides : []
  const slide = Number.isInteger(page) ? slides[page] : null
  const steps = slide?.steps?.length || 0
  if (!steps) return null
  const nextCursor = (Number.isInteger(cursor) ? cursor : -1) + 1
  if (nextCursor < steps) return [page, nextCursor]
  if (slide.practice && !submitted) return null
  for (let target = page + 1; target < slides.length; target += 1) {
    if ((slides[target]?.steps?.length || 0) > 0) return [target, 0]
  }
  return null
}

/**
 * Locate the spoken part of a decoded clip. TTS WAVs carry 0.36–0.48 s of
 * trailing silence and up to 0.2 s at the front. Concatenating those blobs
 * as-is turns every sentence boundary into a noticeable pause; trimming to
 * the speech bounds (with a tiny pad) makes boundaries deliberate.
 */
export function boardVoiceTrimBounds(samples, sampleRate, { threshold = 0.006, padSeconds = BOARD_VOICE_TRIM_PAD_SECONDS } = {}) {
  const total = samples?.length || 0
  if (!total) return { startOffset: 0, duration: 0 }
  let first = 0
  while (first < total && Math.abs(samples[first]) < threshold) first += 1
  if (first >= total) return { startOffset: 0, duration: total / sampleRate }
  let last = total - 1
  while (last > first && Math.abs(samples[last]) < threshold) last -= 1
  const pad = Math.max(0, Math.round((Number(sampleRate) || 0) * padSeconds))
  const start = Math.max(0, first - pad)
  const end = Math.min(total, last + 1 + pad)
  return { startOffset: start / sampleRate, duration: (end - start) / sampleRate }
}

/** Decode a fetched WAV once into a reusable AudioBuffer plus trimmed bounds. */
export async function decodeBoardVoiceClip(context, data) {
  if (!context?.decodeAudioData) throw new Error('浏览器不支持 Web Audio')
  const bytes = data instanceof ArrayBuffer
    ? data
    : ArrayBuffer.isView(data)
      ? data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength)
      : null
  if (!bytes) throw new Error('语音数据不可读')
  // decodeAudioData may detach its input. Keep the cached response intact so
  // a replay after pausing or stepping back can decode it again.
  const buffer = await context.decodeAudioData(bytes.slice(0))
  const channel = buffer.getChannelData(0)
  const { startOffset, duration } = boardVoiceTrimBounds(channel, buffer.sampleRate)
  if (!(duration > 0)) throw new Error('语音数据为空')
  return { buffer, startOffset, duration }
}

/**
 * Synthesize one board step's WAV. The caller keeps the ArrayBuffer; the
 * scheduler decodes and trims it without revocable blob URLs.
 */
export const BOARD_TTS_CONCURRENCY = 1
const boardTtsQueue = []
let boardTtsRunning = 0

function pumpBoardTtsQueue() {
  while (boardTtsRunning < BOARD_TTS_CONCURRENCY && boardTtsQueue.length > 0) {
    const job = boardTtsQueue.shift()
    boardTtsRunning += 1
    Promise.resolve()
      .then(job.run)
      .then(job.resolve, job.reject)
      .finally(() => {
        boardTtsRunning -= 1
        pumpBoardTtsQueue()
      })
  }
}

async function requestBoardStepAudio({ text, voice, failedMessage, timeoutMs = 45_000 }) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(TTS_ROUTE, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'audio/wav' },
      credentials: 'same-origin',
      signal: controller.signal,
      body: JSON.stringify({ text, voice: voice || '' }),
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body?.error || `${failedMessage} (${response.status})`);
    }
    return await response.arrayBuffer();
  } catch (error) {
    if (error?.name === 'AbortError') throw new Error(failedMessage);
    throw error;
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * A look-ahead window may contain six clips, but it must not mean six
 * simultaneous synthesis requests. In real use Xiaomi's endpoint answered one
 * request in ~2 s while two parallel requests took ~30 s, and a wider burst
 * returned HTTP 500 — which is exactly what drained the old queue mid-play.
 * Keep the whole run in the reader's queue; put only one request on the wire
 * at a time so later clips are generated ahead without starving the first.
 */
export function fetchBoardStepAudio(options) {
  if (!options || typeof options !== 'object') return Promise.reject(new Error('语音参数无效'))
  return new Promise((resolve, reject) => {
    boardTtsQueue.push({ run: () => requestBoardStepAudio(options), resolve, reject })
    pumpBoardTtsQueue()
  })
}

/** Create (or reuse) the shared AudioContext without requiring a user gesture. */
export function ensureBoardAudioContext(audioCtxRef) {
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) throw new Error('浏览器不支持 Web Audio');
  if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
    audioCtxRef.current = new Ctor({ sampleRate: TTS_SAMPLE_RATE });
  }
  return audioCtxRef.current;
}

/** Create/resume from inside a click/keypress so the first clip may start. */
export function unlockBoardAudio(audioCtxRef) {
  const context = ensureBoardAudioContext(audioCtxRef);
  if (context.state !== 'running') {
    const resumed = context.resume();
    if (resumed && typeof resumed.catch === 'function') resumed.catch(() => {});
  }
  return context;
}

/**
 * Gapless board narrator.
 *
 * A clip is not played by an <audio> element when the previous one ends.
 * Clips are decoded ahead and every AudioBufferSourceNode is scheduled on the
 * AudioContext's own clock: next.start(previousEnd + gap). Source rotation is
 * then inaudible, including across board pages. Pausing uses
 * suspend()/resume() on that same clock, so the queued start times survive.
 *
 * Callbacks:
 *  - onStart([page, cursor]) before the first source begins; the short lead
 *    lets React commit the visible step before sound reaches the speakers
 *  - onPosition([page, cursor]) when the output clock reaches each later clip
 *  - onEnded() when the final source finishes
 *  - onError(error) for synthesis/decoding/start failures
 */
export class BoardVoiceStream {
  constructor({
    context,
    positions,
    getClip,
    onStart,
    onPosition,
    onEnded,
    onError,
    lookaheadClips = BOARD_VOICE_LOOKAHEAD,
    warmupClips = BOARD_VOICE_PREWARM_CLIPS,
    prebufferSeconds = BOARD_VOICE_PREBUFFER_SECONDS,
    gapSeconds = BOARD_VOICE_GAP_SECONDS,
    leadSeconds = 0.12,
    playbackRate = 1,
    requestFrame = null,
    cancelFrame = null,
  }) {
    this.ctx = context
    this.positions = positions || []
    this.getClip = getClip
    this.callbacks = { onStart, onPosition, onEnded, onError }
    this.windowSize = Math.max(1, Math.min(12, Number(lookaheadClips) || 1))
    this.warmupClips = Math.max(1, Math.min(12, Number(warmupClips) || 1))
    this.prebufferSeconds = Math.max(0, Number(prebufferSeconds) || 0)
    this.gapSeconds = Math.max(0, Number(gapSeconds) || 0)
    this.leadSeconds = Math.max(0.01, Number(leadSeconds) || 0.12)
    this.playbackRate = normalizeNarrationRate(playbackRate)
    this.requestFrame = typeof requestFrame === 'function'
      ? requestFrame
      : (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function'
        ? window.requestAnimationFrame.bind(window)
        : null)
    this.cancelFrame = typeof cancelFrame === 'function'
      ? cancelFrame
      : (typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function'
        ? window.cancelAnimationFrame.bind(window)
        : null)
    this.active = false
    this.paused = false
    this.started = false
    this.session = null
    this.promises = []
    this.nodes = []
    this.pauseWaiters = []
    this.nextPosition = 0
    this.frameHandle = null
  }

  start() {
    if (this.active) this.stop()
    if (!this.positions.length) return
    this.active = true
    this.paused = false
    this.started = false
    this.nextPosition = 0
    this.promises = new Array(this.positions.length)
    this.nodes = []
    const session = {}
    this.session = session
    this._startPositionClock(session)
    this._prefetchFrom(0, session)
    this._run(session).catch((error) => this._fail(error, session))
  }

  _notify(name, ...args) {
    try { this.callbacks[name]?.(...args) } catch { /* UI callbacks must not stop audio */ }
  }

  _prefetchFrom(index, session) {
    const end = Math.min(this.positions.length, index + this.windowSize)
    for (let i = Math.max(0, index); i < end; i += 1) {
      if (this.promises[i]) continue
      let job
      try { job = Promise.resolve(this.getClip(this.positions[i], i)) } catch (error) { job = Promise.reject(error) }
      this.promises[i] = job
      // A later failure is observed by _run when it gets to that clip. Attach
      // a no-op here so the prefetched promise is never an unhandled rejection.
      job.then(() => {}, () => {})
    }
  }

  _waitWhilePaused() {
    if (!this.paused) return Promise.resolve()
    return new Promise((resolve) => this.pauseWaiters.push(resolve))
  }

  _releaseWaiters() {
    const waiters = this.pauseWaiters
    this.pauseWaiters = []
    for (const resolve of waiters) resolve()
  }

  _attachEnd(info, session) {
    info.source.onended = () => {
      if (!this.active || this.session !== session) return
      if (info.last) {
        this.active = false
        this.paused = false
        this._releaseWaiters()
        this._stopPositionClock()
        const sessionEnded = this.session
        this.session = null
        this._disconnectNodes()
        if (sessionEnded === session) this._notify('onEnded')
        return
      }
    }
  }

  _startPositionClock(session) {
    if (!this.requestFrame || this.frameHandle !== null) return
    const tick = () => {
      this.frameHandle = null
      if (!this.active || this.session !== session) return
      this.syncPosition()
      if (this.active && this.session === session) this.frameHandle = this.requestFrame(tick)
    }
    this.frameHandle = this.requestFrame(tick)
  }

  _stopPositionClock() {
    if (this.frameHandle !== null) {
      try { this.cancelFrame?.(this.frameHandle) } catch { /* frame already gone */ }
    }
    this.frameHandle = null
  }

  _outputTime() {
    const now = Number(this.ctx.currentTime) || 0
    try {
      const stamp = this.ctx.getOutputTimestamp?.()
      const contextTime = Number(stamp?.contextTime)
      if (Number.isFinite(contextTime) && contextTime > 0 && contextTime <= now + 0.001) {
        return contextTime
      }
    } catch { /* optional clock estimate */ }
    return now
  }

  /**
   * Move the visible cursor on the output clock, never on a previous clip's
   * `ended` event: that event sits at the semantic end of the file, whereas a
   * queued successor may start later (or after a short intentional breath).
   * The UI may call this manually in tests; browsers call it from rAF.
   */
  syncPosition() {
    if (!this.active || this.paused) return
    const outputTime = this._outputTime()
    while (this.nextPosition < this.nodes.length) {
      const info = this.nodes[this.nextPosition]
      if (!info || info.startAt - outputTime > BOARD_POSITION_LEAD_SECONDS) break
      this.nextPosition += 1
      if (info.index > 0) this._notify('onPosition', this.positions[info.index])
    }
  }

  async _run(session) {
    const stale = () => !this.active || this.session !== session
    const gap = this.gapSeconds
    // First accumulate contiguous speech. Starting after one short clip is
    // precisely what left the old player dry while the next request ran.
    let ready = 0
    for (let i = 0; i < this.positions.length; i += 1) {
      this._prefetchFrom(i + 1, session)
      const clip = await this.promises[i]
      if (stale()) return
      if (!clip) throw new Error('audio unavailable')
      const duration = Number(clip.duration) > 0 ? Number(clip.duration) : (clip.buffer || clip).duration
      if (!(duration > 0)) throw new Error('audio duration unavailable')
      ready += duration / this.playbackRate + gap
      // Also cap the warm-up by clip count. Eighteen seconds made of very
      // short steps must not mean waiting for a dozen synthesis requests
      // before the learner hears the first word.
      if (ready >= this.prebufferSeconds || i + 1 >= this.warmupClips || i === this.positions.length - 1) break
    }
    await this._waitWhilePaused()
    if (stale()) return

    // Queue the whole reachable run in advance. The loop can wait for a slow
    // clip while previous sources are already playing; the AudioContext clock
    // — not a timer or an `ended` callback — decides the exact boundary.
    let previous = null
    for (let i = 0; i < this.positions.length; i += 1) {
      this._prefetchFrom(i + 1, session)
      const clip = await this.promises[i]
      if (stale()) return
      if (!clip) throw new Error('audio unavailable')
      await this._waitWhilePaused()
      if (stale()) return
      const buffer = clip.buffer || clip
      const duration = Number(clip.duration) > 0 ? Number(clip.duration) : buffer.duration
      const offset = Number(clip.startOffset) > 0 ? Number(clip.startOffset) : 0
      if (!(duration > 0)) throw new Error('audio duration unavailable')
      const now = this.ctx.currentTime
      let startAt
      let late = false
      if (!previous) {
        startAt = now + this.leadSeconds
      } else if (now < previous.playEnd - 0.006) {
        // Keep the next clip sample-accurate on the AudioContext clock. The
        // independent output-clock poll owns the visual handoff.
        startAt = previous.playEnd + gap
      } else {
        // A cold request outran the buffer. There is nothing to crossfade;
        // start immediately; the output clock advances the visible step.
        late = true
        startAt = Math.max(previous.playEnd + gap, now + 0.015)
      }
      const source = this.ctx.createBufferSource()
      source.buffer = buffer
      source.connect(this.ctx.destination)
      // The source consumes raw clip seconds at playbackRate, while its start
      // time and the following queue are measured on the audible timeline.
      const info = { source, index: i, startAt, playEnd: startAt + duration / this.playbackRate, last: i === this.positions.length - 1 }
      this._attachEnd(info, session)
      this.nodes.push(info)
      if (source.playbackRate) source.playbackRate.value = this.playbackRate
      if (i === 0) {
        // Commit the first board step before any sound is scheduled to begin.
        // The 120 ms scheduling lead is much longer than a browser paint, so
        // the first sentence never arrives before its written line.
        this.nextPosition = 1
        this.started = true
        this._notify('onStart', this.positions[0])
      }
      try {
        source.start(startAt, offset, duration)
      } catch (error) {
        try { source.disconnect() } catch { /* disconnected */ }
        throw error
      }
      previous = info
      if (late) this.syncPosition()
    }
  }

  pause() {
    if (!this.active || this.paused) return
    this.paused = true
    if (this.ctx.state === 'running') {
      try {
        const pending = this.ctx.suspend()
        if (pending && typeof pending.catch === 'function') pending.catch((error) => this._fail(error, this.session))
      } catch (error) { this._fail(error, this.session) }
    }
  }

  resume() {
    if (!this.active) return
    const wasPaused = this.paused
    this.paused = false
    this._releaseWaiters()
    // Always ask resume when waking a paused stream. If suspend() is still
    // settling, the context may report "running" for one more task; skipping
    // resume then would leave the engine marked playing but the clock frozen.
    if (wasPaused || this.ctx.state !== 'running') {
      try {
        const pending = this.ctx.resume()
        if (pending && typeof pending.catch === 'function') pending.catch((error) => this._fail(error, this.session))
      } catch (error) { this._fail(error, this.session) }
    }
  }

  _disconnectNodes() {
    const nodes = this.nodes
    this.nodes = []
    for (const info of nodes) {
      info.source.onended = null
      try { info.source.stop() } catch { /* already ended */ }
      try { info.source.disconnect() } catch { /* already disconnected */ }
    }
  }

  _teardown() {
    this.active = false
    this.paused = false
    this._stopPositionClock()
    this.session = null
    this._releaseWaiters()
    this._disconnectNodes()
    this.promises = []
  }

  stop() {
    this._teardown()
  }

  _fail(error, session) {
    if (!this.active || this.session !== session) return
    this._teardown()
    this._notify('onError', error)
  }
}

/** Ensure the singleton AudioContext + AudioWorkletNode exists and is resumed. */
export async function ensurePcmWorklet(audioCtxRef, workletNodeRef, workletReadyRef, onPlayed) {
  const audioCtx = ensureBoardAudioContext(audioCtxRef);
  await audioCtx.resume();
  if (!workletNodeRef.current) {
    if (!workletReadyRef.current) {
      workletReadyRef.current = (async () => {
        const source = URL.createObjectURL(new Blob([PCM_WORKLET_SOURCE], { type: 'text/javascript' }));
        try {
          await audioCtx.audioWorklet.addModule(source);
        } finally {
          URL.revokeObjectURL(source);
        }
        const node = new AudioWorkletNode(audioCtx, 'learning-coach-pcm-player', {
          numberOfInputs: 0,
          numberOfOutputs: 1,
          outputChannelCount: [1],
        });
        node.port.onmessage = (event) => {
          if (event.data?.type === 'played') onPlayed(Number(event.data.frames) || 0);
        };
        node.connect(audioCtx.destination);
        workletNodeRef.current = node;
      })().catch((error) => {
        workletReadyRef.current = null;
        throw error;
      });
    }
    await workletReadyRef.current;
  }
  return workletNodeRef.current;
}

/** Stream PCM16 audio chunks from TTS_STREAM_ROUTE into the worklet queue. */
export async function streamPcmSpeech({
  text,
  voice,
  signal,
  player,
  isCurrent,
  onChunk,
  onDone,
}) {
  const response = await fetch(TTS_STREAM_ROUTE, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/octet-stream' },
    credentials: 'same-origin',
    body: JSON.stringify({ text, voice: voice || undefined }),
    signal,
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `${response.status}`);
  }
  if (!response.body) throw new Error('语音流不可读');
  const reader = response.body.getReader();
  let chunks = 0;
  let carry = new Uint8Array(0);
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!isCurrent()) return;
    if (!value || value.byteLength < 1) continue;
    // A network chunk can end between the two bytes of a PCM16 sample.
    // Keep that trailing byte for the next chunk instead of dropping it;
    // dropping one byte shifts every following sample and sounds like
    // sharp repeated scratching/noise.
    const bytes = carry.byteLength ? (() => {
      const joined = new Uint8Array(carry.byteLength + value.byteLength);
      joined.set(carry, 0);
      joined.set(value, carry.byteLength);
      return joined;
    })() : value;
    const usable = bytes.byteLength - (bytes.byteLength % 2);
    carry = usable === bytes.byteLength ? new Uint8Array(0) : bytes.slice(usable);
    if (usable < 2) continue;
    const view = new DataView(bytes.buffer, bytes.byteOffset, usable);
    const frames = usable / 2;
    const samples = new Float32Array(frames);
    for (let frame = 0; frame < frames; frame += 1) samples[frame] = view.getInt16(frame * 2, true) / 32768;
    // One AudioWorklet consumes a continuous queue. Creating one
    // AudioBufferSourceNode per network chunk made every chunk boundary
    // an audible "bi" click, even when their start times were adjacent.
    onChunk(chunks, frames / TTS_SAMPLE_RATE);
    player.port.postMessage({ type: 'pcm', data: samples }, [samples.buffer]);
    chunks += 1;
  }
  if (!isCurrent()) return;
  if (chunks === 0) throw new Error('语音流没有返回音频；请检查语音设置后重试');
  onDone();
}
