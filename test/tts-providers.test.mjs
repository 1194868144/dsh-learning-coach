import assert from 'node:assert/strict'
import { mkdtemp, readdir, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import {
  createTtsStreamHandler,
  createTtsTestHandler,
  normalizeTtsBaseURL,
  publicTtsConfig,
  readTtsConfig,
  saveTtsConfig,
  sniffAudioFormat,
  synthesizeSpeech,
} from '../lib/tts.js'

async function dataDirFor(t) {
  const dataDir = await mkdtemp(path.join(os.tmpdir(), 'dlc-tts-provider-'))
  t.after(() => rm(dataDir, { recursive: true, force: true }))
  return dataDir
}

const WAV = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WAVE'), Buffer.alloc(128, 2)])
const MP3 = Buffer.concat([Buffer.from('ID3'), Buffer.alloc(128, 3)])

function jsonResponse(payload, { ok = true, status = 200 } = {}) {
  const text = JSON.stringify(payload)
  const bytes = Buffer.from(text)
  return {
    ok, status, headers: { 'content-type': 'application/json' },
    async text() { return text },
    async arrayBuffer() { return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
  }
}

function binaryResponse(bytes, { status = 200, contentType = 'audio/mpeg' } = {}) {
  const buffer = Buffer.from(bytes)
  return {
    ok: status >= 200 && status < 300, status, headers: { 'content-type': contentType },
    async arrayBuffer() { return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) },
    async text() { return buffer.toString('utf8') },
  }
}

function recorder() {
  return {
    status: 0, headers: {}, chunks: [], ended: false, destroyed: null,
    writeHead(status, headers) { this.status = status; this.headers = headers },
    write(chunk) { this.chunks.push(Buffer.from(chunk)); return true },
    end(chunk) { if (chunk !== undefined) this.chunks.push(Buffer.from(chunk)); this.ended = true },
    flushHeaders() {},
    once() {},
    on() {},
    destroy(error) { this.destroyed = error },
  }
}

test('TTS provider config keeps MiMo compatibility and makes OpenAI-compatible key optional', async (t) => {
  const dataDir = await dataDirFor(t)
  const initial = publicTtsConfig(await readTtsConfig(dataDir))
  assert.equal(initial.provider, 'mimo')
  assert.equal(initial.configured, false)
  assert.equal(initial.reason, 'api-key-missing')
  assert.deepEqual(initial.providers.map((item) => item.id), ['mimo', 'openai-compatible'])
  assert.equal('apiKey' in initial, false)
  assert.equal('apiKey' in initial.providers[1], false)
  assert.equal('tokenBaseURL' in initial.providers[0], false)

  await assert.rejects(() => saveTtsConfig(dataDir, { provider: 'unknown' }), /不支持的 TTS provider/)

  await saveTtsConfig(dataDir, {
    provider: 'mimo', apiKey: 'sk-mimo-private', baseURL: 'https://example.com/v1',
    voice: '茉莉', model: 'mimo-custom', format: 'wav', style: '温柔一点。',
  })
  let stored = await readTtsConfig(dataDir)
  assert.equal(stored.apiKey, 'sk-mimo-private')
  assert.equal(stored.style, '温柔一点。')

  // Moving to another provider drops credentials and every provider-specific
  // field, even when the new request itself carries no credential.
  await saveTtsConfig(dataDir, {
    provider: 'openai-compatible', baseURL: 'http://127.0.0.1:8880/v1/', voice: 'alloy', model: 'kokoro', format: 'mp3',
  })
  stored = await readTtsConfig(dataDir)
  assert.equal(stored.provider, 'openai-compatible')
  assert.equal(stored.apiKey, '')
  assert.equal(stored.baseURL, 'http://127.0.0.1:8880/v1')
  assert.equal(stored.model, 'kokoro')
  assert.equal(stored.voice, 'alloy')
  assert.equal(stored.format, 'mp3')
  assert.equal(stored.style, '')
  const publicConfig = publicTtsConfig(stored)
  assert.equal(publicConfig.configured, true)
  assert.equal(publicConfig.hasKey, false)
  assert.equal(publicConfig.resolvedBaseURL, 'http://127.0.0.1:8880/v1')
  assert.equal(JSON.stringify(publicConfig).includes('sk-mimo-private'), false)
  await assert.rejects(() => saveTtsConfig(dataDir, { format: 'wav2' }), /不支持所选音频格式/)

  await saveTtsConfig(dataDir, { apiKey: 'sk-openai-private' })
  await saveTtsConfig(dataDir, { provider: 'mimo' })
  stored = await readTtsConfig(dataDir)
  assert.equal(stored.apiKey, '')
  assert.equal(stored.baseURL, '')
  assert.equal(stored.model, '')
  assert.equal(stored.voice, '')
  assert.equal(stored.format, '')
  assert.equal(stored.style, '')
  assert.equal(publicTtsConfig(stored).configured, false)
})

test('TTS base URLs reject unsafe shapes while allowing HTTPS and local HTTP', () => {
  assert.equal(normalizeTtsBaseURL('https://example.com/v1/'), 'https://example.com/v1')
  assert.equal(normalizeTtsBaseURL('http://localhost:8880/v1'), 'http://localhost:8880/v1')
  assert.equal(normalizeTtsBaseURL('http://127.0.0.1:8880/v1'), 'http://127.0.0.1:8880/v1')
  assert.equal(normalizeTtsBaseURL('http://[::1]:8880/v1'), 'http://[::1]:8880/v1')
  for (const bad of [
    '', 'not-a-url', 'ftp://localhost/v1', 'http://example.com/v1', 'http://localhost.evil.example/v1',
    'https://user:secret@example.com/v1', 'https://example.com/v1?token=x', 'https://example.com/v1#x',
  ]) assert.throws(() => normalizeTtsBaseURL(bad), /Base URL|baseURL/, bad)
})

test('sniffAudioFormat recognizes containers by bytes rather than trusting headers', () => {
  assert.equal(sniffAudioFormat(WAV), 'wav')
  assert.equal(sniffAudioFormat(Buffer.concat([Buffer.from('OggS'), Buffer.alloc(32)])), 'opus')
  assert.equal(sniffAudioFormat(Buffer.concat([Buffer.from('fLaC'), Buffer.alloc(32)])), 'flac')
  assert.equal(sniffAudioFormat(MP3), 'mp3')
  assert.equal(sniffAudioFormat(Buffer.concat([Buffer.from([0xff, 0xfb, 0x90, 0x64]), Buffer.alloc(32)])), 'mp3')
  assert.equal(sniffAudioFormat(Buffer.concat([Buffer.from([0xff, 0xf1, 0x50, 0x80]), Buffer.alloc(32)])), 'aac')
  assert.equal(sniffAudioFormat(Buffer.from('{"error":"not audio"}'), 'audio/mpeg'), '')
  assert.equal(sniffAudioFormat(Buffer.alloc(128), 'not-audio'), '')
})

test('OpenAI-compatible synthesis calls /audio/speech without a key and caches by voice', async (t) => {
  const dataDir = await dataDirFor(t)
  await saveTtsConfig(dataDir, {
    provider: 'openai-compatible', baseURL: 'http://127.0.0.1:8880/v1', model: 'tts-local', voice: 'alloy', format: 'mp3',
  })
  const calls = []
  const fetchImpl = async (url, init) => {
    calls.push({ url, init })
    return binaryResponse(MP3, { contentType: 'audio/mpeg' })
  }
  const first = await synthesizeSpeech({ dataDir }, { text: '第一句话。' }, { fetchImpl, retryDelayMs: 0 })
  assert.equal(calls.length, 1)
  assert.equal(calls[0].url, 'http://127.0.0.1:8880/v1/audio/speech')
  assert.equal(calls[0].init.method, 'POST')
  assert.equal(calls[0].init.redirect, 'manual')
  assert.equal(calls[0].init.headers.authorization, undefined)
  assert.equal('api-key' in calls[0].init.headers, false)
  assert.deepEqual(JSON.parse(calls[0].init.body), {
    model: 'tts-local', input: '第一句话。', voice: 'alloy', response_format: 'mp3',
  })
  assert.equal(first.provider, 'openai-compatible')
  assert.equal(first.format, 'mp3')
  assert.equal(first.cached, false)
  assert.deepEqual(first.audio, MP3)

  const second = await synthesizeSpeech({ dataDir }, { text: '第一句话。' }, { fetchImpl, retryDelayMs: 0 })
  assert.equal(second.cached, true)
  assert.equal(calls.length, 1)

  await saveTtsConfig(dataDir, { voice: 'nova' })
  const changedVoice = await synthesizeSpeech({ dataDir }, { text: '第一句话。' }, { fetchImpl, retryDelayMs: 0 })
  assert.equal(changedVoice.cached, false)
  assert.equal(calls.length, 2)
  assert.equal(JSON.parse(calls[1].init.body).voice, 'nova')

  await saveTtsConfig(dataDir, { baseURL: 'http://127.0.0.1:9999/v1' })
  await synthesizeSpeech({ dataDir }, { text: '第一句话。' }, { fetchImpl, retryDelayMs: 0 })
  assert.equal(calls.length, 3)
  assert.equal(calls[2].url, 'http://127.0.0.1:9999/v1/audio/speech')
})

test('changing the TTS endpoint never sends a saved API key to the new server', async (t) => {
  const dataDir = await dataDirFor(t)
  await saveTtsConfig(dataDir, {
    provider: 'openai-compatible', baseURL: 'https://first.example/v1', apiKey: 'sk-never-forward', model: 'tts-1', voice: 'alloy', format: 'mp3',
  })
  await saveTtsConfig(dataDir, { baseURL: 'https://second.example/v1' })
  const stored = await readTtsConfig(dataDir)
  assert.equal(stored.baseURL, 'https://second.example/v1')
  assert.equal(stored.apiKey, '')
  const fetchImpl = async (url, init) => {
    assert.equal(url, 'https://second.example/v1/audio/speech')
    assert.equal('authorization' in init.headers, false)
    return binaryResponse(MP3, { contentType: 'audio/mpeg' })
  }
  const result = await synthesizeSpeech({ dataDir }, { text: '不要泄露旧密钥。' }, { fetchImpl })
  assert.equal(result.provider, 'openai-compatible')
  assert.equal(result.cached, false)
})

test('TTS requests never follow an upstream redirect with credentials', async (t) => {
  const dataDir = await dataDirFor(t)
  await saveTtsConfig(dataDir, {
    provider: 'openai-compatible', baseURL: 'https://tts.example.com/v1', apiKey: 'sk-private', format: 'mp3',
  })
  let calls = 0
  const fetchImpl = async (url, init) => {
    calls += 1
    assert.equal(init.redirect, 'manual')
    assert.equal(init.headers.authorization, 'Bearer sk-private')
    return binaryResponse(Buffer.from(''), { status: 302, contentType: 'text/plain' })
  }
  await assert.rejects(
    () => synthesizeSpeech({ dataDir }, { text: '重定向测试。' }, { attempts: 1, retryDelayMs: 0, fetchImpl }),
    /OpenAI 兼容 TTS 返回 302/,
  )
  assert.equal(calls, 1)
})

test('OpenAI-compatible synthesis uses Bearer auth when configured and isolates cache by credential', async (t) => {
  const dataDir = await dataDirFor(t)
  await saveTtsConfig(dataDir, {
    provider: 'openai-compatible', baseURL: 'https://tts.example.com/v1', apiKey: 'sk-first-private', model: 'tts-1', voice: 'alloy', format: 'mp3',
  })
  let calls = 0
  const fetchImpl = async (url, init) => {
    calls += 1
    assert.equal(init.headers.authorization, `Bearer ${calls === 1 ? 'sk-first-private' : 'sk-second-private'}`)
    return binaryResponse(MP3, { contentType: 'audio/mpeg' })
  }
  const first = await synthesizeSpeech({ dataDir }, { text: '密钥隔离。' }, { fetchImpl })
  assert.equal(first.cached, false)
  const again = await synthesizeSpeech({ dataDir }, { text: '密钥隔离。' }, { fetchImpl })
  assert.equal(again.cached, true)
  assert.equal(calls, 1)

  await saveTtsConfig(dataDir, { apiKey: 'sk-second-private' })
  const nextKey = await synthesizeSpeech({ dataDir }, { text: '密钥隔离。' }, { fetchImpl })
  assert.equal(nextKey.cached, false)
  assert.equal(calls, 2)
  assert.equal(JSON.stringify(nextKey).includes('sk-second-private'), false)
  const entries = await readdir(path.join(dataDir, '.tts-cache'))
  assert.ok(entries.length >= 2)
  for (const name of entries) {
    assert.match(name, /^[a-f0-9]{64}\.(mp3|wav|opus|flac|aac|pcm)$/)
    assert.equal(name.includes('sk-second-private'), false)
    assert.equal(name.includes('sk-first-private'), false)
  }
})

test('OpenAI-compatible PCM mode refuses compressed containers, text pages and broken PCM before caching', async (t) => {
  const dataDir = await dataDirFor(t)
  await saveTtsConfig(dataDir, {
    provider: 'openai-compatible', baseURL: 'http://127.0.0.1:8881/v1', model: 'local-pcm', voice: 'default', format: 'pcm',
  })
  const cases = [
    [MP3, 'audio/mpeg', /请求的是 PCM，但返回了 mp3 容器/],
    [Buffer.from('<html>login required</html>'), 'audio/pcm', /不是 PCM 音频，而是文本/],
    [Buffer.from('{\"error\":\"bad gateway\"}'), 'application/octet-stream', /请求的是 PCM，但返回了 mp3 容器|不是 PCM 音频/],
    [Buffer.from([1, 2, 3]), 'audio/pcm', /PCM 数据不完整/],
  ]
  for (const [payload, contentType, pattern] of cases) {
    await assert.rejects(
      () => synthesizeSpeech({ dataDir }, { text: '坏 PCM。' }, {
        attempts: 1, retryDelayMs: 0,
        fetchImpl: async () => binaryResponse(payload, { contentType }),
      }),
      pattern,
    )
  }
  await assert.rejects(() => readdir(path.join(dataDir, '.tts-cache')), { code: 'ENOENT' })

  const passthrough = await synthesizeSpeech({ dataDir }, { text: '已经封装好的 WAV。' }, {
    fetchImpl: async () => binaryResponse(WAV, { contentType: 'audio/wav' }),
  })
  assert.equal(passthrough.format, 'wav')
  assert.deepEqual(passthrough.audio, WAV)
})

test('OpenAI-compatible PCM responses are wrapped as playable 24 kHz mono 16-bit WAV', async (t) => {
  const dataDir = await dataDirFor(t)
  await saveTtsConfig(dataDir, {
    provider: 'openai-compatible', baseURL: 'http://127.0.0.1:8881/v1', model: 'local-pcm', voice: 'default', format: 'pcm',
  })
  const pcm = Buffer.alloc(128, 7)
  let calls = 0
  const fetchImpl = async (url, init) => {
    calls += 1
    assert.equal(JSON.parse(init.body).response_format, 'pcm')
    return binaryResponse(pcm, { contentType: 'audio/pcm' })
  }
  const first = await synthesizeSpeech({ dataDir }, { text: 'PCM 测试。' }, { fetchImpl })
  assert.equal(first.format, 'wav')
  assert.equal(first.audio.length, pcm.length + 44)
  assert.equal(first.audio.subarray(0, 4).toString('ascii'), 'RIFF')
  assert.equal(first.audio.subarray(8, 12).toString('ascii'), 'WAVE')
  assert.equal(first.audio.readUInt16LE(20), 1)
  assert.equal(first.audio.readUInt16LE(22), 1)
  assert.equal(first.audio.readUInt32LE(24), 24000)
  assert.equal(first.audio.readUInt16LE(34), 16)
  assert.equal(first.audio.readUInt32LE(40), pcm.length)
  assert.deepEqual(first.audio.subarray(44), pcm)

  const second = await synthesizeSpeech({ dataDir }, { text: 'PCM 测试。' }, { fetchImpl })
  assert.equal(second.cached, true)
  assert.equal(second.format, 'wav')
  assert.deepEqual(second.audio, first.audio)
  assert.equal(calls, 1)
})

test('OpenAI-compatible errors are clear and malformed responses are never cached as audio', async (t) => {
  const dataDir = await dataDirFor(t)
  await saveTtsConfig(dataDir, {
    provider: 'openai-compatible', baseURL: 'http://127.0.0.1:8880/v1', model: 'local', voice: 'default', format: 'mp3',
  })
  await assert.rejects(
    () => synthesizeSpeech({ dataDir }, { text: '鉴权失败。' }, {
      attempts: 1, retryDelayMs: 0,
      fetchImpl: async () => jsonResponse({ error: { message: 'bad token' } }, { ok: false, status: 401 }),
    }),
    /OpenAI 兼容 TTS 返回 401：bad token；请检查 API Key 或服务权限/,
  )
  await assert.rejects(
    () => synthesizeSpeech({ dataDir }, { text: '假音频。' }, {
      attempts: 1, retryDelayMs: 0,
      fetchImpl: async () => binaryResponse(Buffer.from('<html>login required</html>'), { contentType: 'text/html' }),
    }),
    /返回的不是音频/,
  )
  await assert.rejects(
    () => synthesizeSpeech({ dataDir }, { text: '乱码。' }, {
      attempts: 1, retryDelayMs: 0,
      fetchImpl: async () => binaryResponse(Buffer.alloc(128, 9), { contentType: 'audio/mpeg' }),
    }),
    /不是可识别的音频/,
  )
  await assert.rejects(
    () => synthesizeSpeech({ dataDir }, { text: '没有音频。' }, {
      attempts: 1, retryDelayMs: 0,
      fetchImpl: async () => binaryResponse(Buffer.alloc(0), { contentType: 'audio/mpeg' }),
    }),
    /没有返回可播放的音频|不是可识别的音频/,
  )
  await assert.rejects(() => readdir(path.join(dataDir, '.tts-cache')), { code: 'ENOENT' })
})

test('OpenAI-compatible synthesis retries transient network and 5xx failures', async (t) => {
  const dataDir = await dataDirFor(t)
  await saveTtsConfig(dataDir, {
    provider: 'openai-compatible', baseURL: 'http://127.0.0.1:8880/v1', model: 'local', voice: 'default', format: 'mp3',
  })
  let calls = 0
  const fetchImpl = async () => {
    calls += 1
    if (calls === 1) throw new TypeError('socket reset')
    if (calls === 2) return jsonResponse({ error: { message: 'upstream unavailable' } }, { ok: false, status: 503 })
    return binaryResponse(MP3, { contentType: 'audio/mpeg' })
  }
  const waits = []
  const result = await synthesizeSpeech({ dataDir }, { text: '重试后可用。' }, {
    fetchImpl, sleep: async (ms) => { waits.push(ms) },
  })
  assert.equal(calls, 3)
  assert.deepEqual(waits, [600, 1200])
  assert.equal(result.cached, false)
  assert.equal(result.format, 'mp3')
})

test('TTS preview returns the synthesized audio itself with no-store headers', async (t) => {
  const dataDir = await dataDirFor(t)
  await saveTtsConfig(dataDir, {
    provider: 'openai-compatible', baseURL: 'http://127.0.0.1:8880/v1', model: 'tts-local', voice: 'alloy', format: 'mp3',
  })
  const oldFetch = globalThis.fetch
  try {
    globalThis.fetch = async (url, init) => {
      assert.equal(url, 'http://127.0.0.1:8880/v1/audio/speech')
      assert.equal(JSON.parse(init.body).input, '试听一句。')
      return binaryResponse(MP3, { contentType: 'audio/mpeg' })
    }
    const handler = createTtsTestHandler({ dataDir })
    const response = recorder()
    await handler({ method: 'POST', body: { text: '试听一句。' } }, response)
    assert.equal(response.status, 200)
    assert.equal(response.headers['content-type'], 'audio/mp3')
    assert.equal(response.headers['cache-control'], 'no-store')
    assert.equal(response.headers['content-length'], MP3.length)
    assert.equal(response.headers['x-tts-provider'], 'openai-compatible')
    assert.equal(response.headers['x-tts-format'], 'mp3')
    assert.equal(response.headers['x-tts-voice'], 'alloy')
    assert.equal(response.headers['x-tts-model'], 'tts-local')
    assert.deepEqual(Buffer.concat(response.chunks), MP3)
    assert.equal(response.ended, true)

    globalThis.fetch = async () => jsonResponse({ error: { message: 'bad gateway' } }, { ok: false, status: 502 })
    const failed = recorder()
    await handler({ method: 'POST', body: { text: '试听一句。' } }, failed)
    assert.equal(failed.status, 502)
    assert.match(JSON.parse(Buffer.concat(failed.chunks).toString('utf8')).error, /返回 502：bad gateway/)

    const wrong = recorder()
    await handler({ method: 'GET' }, wrong)
    assert.equal(wrong.status, 405)
  } finally {
    globalThis.fetch = oldFetch
  }
})

test('OpenAI-compatible legacy PCM stream proxies raw audio, not a compressed container', async (t) => {
  const dataDir = await dataDirFor(t)
  await saveTtsConfig(dataDir, {
    provider: 'openai-compatible', baseURL: 'http://127.0.0.1:8880/v1', model: 'local-pcm', voice: 'default', format: 'mp3',
  })
  const pcm = Buffer.alloc(240, 4)
  const oldFetch = globalThis.fetch
  try {
    globalThis.fetch = async (url, init) => {
      assert.equal(url, 'http://127.0.0.1:8880/v1/audio/speech')
      assert.equal(JSON.parse(init.body).response_format, 'pcm')
      assert.equal('authorization' in init.headers, false)
      assert.equal(init.redirect, 'manual')
      return new Response(new ReadableStream({
        start(controller) { controller.enqueue(pcm), controller.close() },
      }), { status: 200, headers: { 'content-type': 'audio/pcm' } })
    }
    const handler = createTtsStreamHandler({ dataDir })
    const response = recorder()
    await handler({ method: 'POST', body: { text: '旧版讲稿流。' } }, response)
    assert.equal(response.status, 200)
    assert.equal(response.headers['x-audio-format'], 'pcm16')
    assert.equal(response.headers['x-sample-rate'], '24000')
    assert.equal(response.headers['x-tts-provider'], 'openai-compatible')
    assert.deepEqual(Buffer.concat(response.chunks), pcm)
    assert.equal(response.ended, true)

    globalThis.fetch = async () => new Response(WAV, { status: 200, headers: { 'content-type': 'audio/wav' } })
    const refused = recorder()
    await handler({ method: 'POST', body: { text: '旧版讲稿流。' } }, refused)
    assert.equal(refused.status, 400)
    assert.match(JSON.parse(Buffer.concat(refused.chunks).toString('utf8')).error, /没有按 PCM 格式返回音频/)

    globalThis.fetch = async () => new Response(new ReadableStream({
      start(controller) {
        controller.enqueue(Buffer.from('<html>'))
        controller.enqueue(Buffer.from('login required</html>'))
        controller.close()
      },
    }), { status: 200, headers: { 'content-type': 'audio/pcm' } })
    const textBody = recorder()
    await handler({ method: 'POST', body: { text: '假 PCM。' } }, textBody)
    assert.equal(textBody.status, 400)
    assert.match(JSON.parse(Buffer.concat(textBody.chunks).toString('utf8')).error, /没有按 PCM 格式返回音频/)
  } finally {
    globalThis.fetch = oldFetch
  }
})
