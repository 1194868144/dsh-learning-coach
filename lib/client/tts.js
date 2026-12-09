/**
 * TTS player engine: AudioWorklet PCM streaming for legacy slide decks,
 * step-level WAV synthesis for board decks, and playback clock helpers.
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

/** Synthesize one board step's speech clip and return a revocable Object URL. */
export async function fetchBoardStepVoice({ text, voice, failedMessage, timeoutMs = 45_000 }) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  let response;
  try {
    response = await fetch(TTS_ROUTE, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'audio/wav' },
      credentials: 'same-origin',
      signal: controller.signal,
      body: JSON.stringify({ text, voice: voice || '' }),
    });
  } catch (error) {
    throw error?.name === 'AbortError' ? new Error(failedMessage) : error;
  } finally {
    window.clearTimeout(timer);
  }
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body?.error || `${failedMessage} (${response.status})`);
  }
  const blob = await response.blob();
  return URL.createObjectURL(blob);
}

/** Ensure the singleton AudioContext + AudioWorkletNode exists and is resumed. */
export async function ensurePcmWorklet(audioCtxRef, workletNodeRef, workletReadyRef, onPlayed) {
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) throw new Error('浏览器不支持 Web Audio');
  if (!audioCtxRef.current) audioCtxRef.current = new Ctor({ sampleRate: TTS_SAMPLE_RATE });
  const audioCtx = audioCtxRef.current;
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
  if (chunks === 0) throw new Error('小米 TTS 没有返回音频');
  onDone();
}
