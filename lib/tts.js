/**
 * Speech synthesis providers, configuration and local audio cache.
 *
 * The browser only receives a readiness summary; credentials stay on the host.
 * MiMo keeps its chat-completions/SSE protocol. OpenAI-compatible servers use
 * the standard `/audio/speech` endpoint and may be keyless (for example a
 * local Kokoro or other local TTS server).
 */

import { createHash } from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'

import { guardRoute } from './route-access.js'

export const TTS_ROUTE = '/dsh-learning-coach/api/tts'
export const TTS_STREAM_ROUTE = '/dsh-learning-coach/api/tts/stream'
export const TTS_CONFIG_ROUTE = '/dsh-learning-coach/api/tts/config'
export const TTS_TEST_ROUTE = '/dsh-learning-coach/api/tts/test'

export const TTS_MODEL = 'mimo-v2.5-tts'
export const XIAOMI_BASE_URL = 'https://api.xiaomimimo.com/v1'
export const XIAOMI_TOKEN_BASE_URL = 'https://token-plan-cn.xiaomimimo.com/v1'
export const DEFAULT_VOICE = 'mimo_default'
export const TTS_AUDIO_FORMAT = 'wav'
export const MAX_TTS_CHARS = 2000
export const MAX_TTS_STYLE = 1200
export const DEFAULT_TTS_STYLE = [
  '你是一位很会体谅学生的知心姐姐，正在一对一陪学生弄懂这一小节。',
  '你亲切、真诚、有耐心，声音温和清亮，语速自然、接近日常聊天的节奏，不要刻意拖慢；语气里带着一点笑意，像坐在学生旁边，把难懂的地方轻轻拆开。',
  '重点词轻轻重读一下，难点后留一个自然短停，肯定学生的进步时语气温暖而笃定。',
  '整体像面对面说话一样自然、生活化，不要有播音腔或念稿感；只演绎 assistant 消息里的文本，不增加、不删改、不解释。',
].join('\n')

export const TTS_PROVIDER_IDS = Object.freeze(['mimo', 'openai-compatible'])
export const TTS_PROVIDERS = Object.freeze({
  mimo: Object.freeze({
    id: 'mimo',
    label: '小米 MiMo',
    description: '小米账号的 MiMo 语音，支持知心姐姐口播风格与流式播放。',
    baseURL: XIAOMI_BASE_URL,
    tokenBaseURL: XIAOMI_TOKEN_BASE_URL,
    model: TTS_MODEL,
    voice: DEFAULT_VOICE,
    format: 'wav',
    formats: Object.freeze(['wav']),
    requiresKey: true,
    requiresBaseURL: false,
    supportsStyle: true,
    supportsStream: true,
  }),
  'openai-compatible': Object.freeze({
    id: 'openai-compatible',
    label: 'OpenAI 兼容 TTS',
    description: '使用标准 /audio/speech 接口，可以是无需 Key 的本机服务，也可以是其他云端服务。',
    baseURL: '',
    tokenBaseURL: '',
    model: 'tts-1',
    voice: 'alloy',
    format: 'mp3',
    formats: Object.freeze(['mp3', 'wav', 'opus', 'flac', 'aac', 'pcm']),
    requiresKey: false,
    requiresBaseURL: true,
    supportsStyle: false,
    supportsStream: true,
  }),
})
export const TTS_PROVIDER_LIST = Object.freeze(
  TTS_PROVIDER_IDS.map((id) => {
    const { tokenBaseURL: _token, ...publicProvider } = TTS_PROVIDERS[id]
    return publicProvider
  }),
)

const CONFIG_FILE = '.tts-config.json'
const CACHE_DIR = '.tts-cache'
const TTS_CACHE_MAX_BYTES = Number(process.env.LC_TTS_CACHE_MAX_BYTES) || 200 * 1024 * 1024
const TTS_CACHE_EVICT_INTERVAL_MS = 60 * 1000
const TTS_CACHE_NAME_RE = /^[a-f0-9]{64}\.(wav|mp3|opus|flac|aac|pcm)$/
const PCM_SAMPLE_RATE = 24000
const PCM_CHANNELS = 1
const PCM_BITS = 16
let lastTtsEviction = 0
const ttsEvictionLocks = new Set()

/** The id stored in a hand-edited or old config always resolves to a safe provider. */
function providerFor(id) {
  return TTS_PROVIDERS[id] || TTS_PROVIDERS.mimo
}

function configPath(dataDir) {
  return path.join(path.resolve(dataDir), CONFIG_FILE)
}

function requiredText(value, field, max) {
  if (typeof value !== 'string' || value.trim() === '') throw new Error(`${field} 不能为空`)
  const trimmed = value.trim()
  if (trimmed.length > max) throw new Error(`${field} 太长（最多 ${max} 字符）`)
  return trimmed
}

function optionalText(value, field, max) {
  if (value === undefined || value === null || value === '') return ''
  return requiredText(value, field, max)
}

/** Accept only absolute HTTPS URLs, or HTTP on loopback for local TTS servers. */
export function normalizeTtsBaseURL(value) {
  const raw = requiredText(value, 'baseURL', 500).replace(/\/+$/, '')
  let url
  try {
    url = new URL(raw)
  } catch {
    throw new Error('Base URL 不是合法网址')
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('Base URL 只支持 http/https')
  if (url.protocol === 'http:' && !['localhost', '127.0.0.1', '[::1]', '::1'].includes(url.hostname)) {
    throw new Error('远程 Base URL 必须使用 https')
  }
  if (url.username || url.password) throw new Error('Base URL 不能包含账号密码')
  if (url.search || url.hash) throw new Error('Base URL 不能包含查询参数或锚点')
  return raw
}

/** Resolve the legacy Xiaomi endpoint from an explicit URL or the key prefix. */
export function resolveTtsBaseURL(apiKey, explicit, provider = 'mimo') {
  if (explicit) return normalizeTtsBaseURL(explicit)
  if (providerFor(provider).id === 'mimo') {
    return typeof apiKey === 'string' && apiKey.startsWith('tp-') ? XIAOMI_TOKEN_BASE_URL : XIAOMI_BASE_URL
  }
  return ''
}

export function resolveTtsProvider(config = {}) {
  const provider = providerFor(config.provider)
  const baseURL = resolveTtsBaseURL(config.apiKey, config.baseURL, provider.id)
  return {
    provider,
    baseURL,
    model: config.model || provider.model,
    voice: config.voice || provider.voice,
    format: config.format || provider.format,
  }
}

export async function readTtsConfig(dataDir) {
  try {
    const parsed = JSON.parse(await fs.readFile(configPath(dataDir), 'utf8'))
    return {
      provider: providerFor(parsed.provider).id,
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
      baseURL: typeof parsed.baseURL === 'string' ? parsed.baseURL : '',
      model: typeof parsed.model === 'string' ? parsed.model.trim() : '',
      // Empty means the provider default, resolved at synthesis time.
      voice: typeof parsed.voice === 'string' && parsed.voice.trim() ? parsed.voice.trim() : '',
      format: typeof parsed.format === 'string' && parsed.format.trim() ? parsed.format.trim() : '',
      // Empty means the built-in warm-teacher style; a custom style replaces it.
      style: typeof parsed.style === 'string' ? parsed.style.trim() : '',
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
    }
  } catch (error) {
    if (error?.code === 'ENOENT') {
      return { provider: 'mimo', apiKey: '', baseURL: '', model: '', voice: '', format: '', style: '', updatedAt: null }
    }
    if (error instanceof SyntaxError) throw new Error('TTS 配置文件损坏，请重新保存设置')
    throw error
  }
}

/** A single source of truth for the UI and for error messages. */
export function ttsReadiness(config = {}) {
  const provider = providerFor(config.provider)
  if (provider.requiresBaseURL && !config.baseURL) {
    return { configured: false, reason: 'base-url-missing', message: 'OpenAI 兼容 TTS 还没有填写 Base URL；请在设置里填写本机或云端服务的 /v1 地址。' }
  }
  if (provider.requiresKey && !config.apiKey) {
    return { configured: false, reason: 'api-key-missing', message: '还没有配置小米 MiMo TTS 的 API Key；先打开讲义里的“音色与接口”设置' }
  }
  return { configured: true, reason: '', message: '' }
}

/** Browser-safe configuration: the key is reduced to a boolean. */
export function publicTtsConfig(config = {}) {
  const provider = providerFor(config.provider)
  const resolved = resolveTtsProvider(config)
  const readiness = ttsReadiness(config)
  const format = provider.formats.includes(resolved.format) ? resolved.format : provider.format
  return {
    ok: true,
    configured: readiness.configured,
    reason: readiness.reason,
    reasonText: readiness.message,
    hasKey: Boolean(config.apiKey),
    provider: provider.id,
    providerLabel: provider.label,
    providers: TTS_PROVIDER_LIST,
    requiresKey: provider.requiresKey,
    requiresBaseURL: provider.requiresBaseURL,
    baseURL: config.baseURL || '',
    resolvedBaseURL: resolved.baseURL,
    voice: config.voice || '',
    defaultVoice: provider.voice,
    model: resolved.model,
    defaultModel: provider.model,
    format,
    audioFormat: format,
    formats: provider.formats,
    supportsStyle: provider.supportsStyle,
    supportsStream: provider.supportsStream,
    // Empty style means the default above is in use. Both are exposed so the
    // browser can show the current style and key its audio cache by it.
    style: config.style || '',
    defaultStyle: DEFAULT_TTS_STYLE,
    maxStyleChars: MAX_TTS_STYLE,
    updatedAt: config.updatedAt || null,
  }
}

export async function saveTtsConfig(dataDir, patch) {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) throw new Error('设置必须是对象')
  const previous = await readTtsConfig(dataDir)
  const next = { ...previous }
  if (patch.provider !== undefined) {
    if (typeof patch.provider !== 'string' || !TTS_PROVIDERS[patch.provider]) {
      throw new Error('不支持的 TTS provider')
    }
    if (patch.provider !== previous.provider) {
      // A Xiaomi credential or endpoint must never be silently sent to a newly
      // selected server. Voice/model/format are protocol-specific as well.
      next.provider = patch.provider
      next.apiKey = ''
      next.baseURL = ''
      next.model = ''
      next.voice = ''
      next.format = ''
      next.style = ''
    }
  }
  const provider = providerFor(next.provider)
  const previousBaseURL = previous.baseURL
  if (patch.apiKey !== undefined) {
    if (typeof patch.apiKey !== 'string') throw new Error('apiKey 必须是字符串')
    const key = patch.apiKey.trim()
    if (key !== '') {
      if (key.length > 500) throw new Error('apiKey 太长')
      next.apiKey = key
    }
  }
  if (patch.baseURL !== undefined) {
    if (typeof patch.baseURL !== 'string') throw new Error('baseURL 必须是字符串')
    next.baseURL = patch.baseURL.trim() ? normalizeTtsBaseURL(patch.baseURL) : ''
    // The browser intentionally never receives an existing key. When the
    // endpoint changes, keeping that hidden key would send it to the new
    // server on the next request. Drop it unless this same save supplies a
    // replacement key.
    if (next.baseURL !== previousBaseURL && !(typeof patch.apiKey === 'string' && patch.apiKey.trim())) {
      next.apiKey = ''
    }
  }
  if (patch.model !== undefined) {
    if (typeof patch.model !== 'string') throw new Error('model 必须是字符串')
    const model = patch.model.trim()
    if (model.length > 120) throw new Error('model 太长（最多 120 字符）')
    next.model = model
  }
  if (patch.voice !== undefined) {
    if (typeof patch.voice !== 'string') throw new Error('voice 必须是字符串')
    const voice = patch.voice.trim()
    if (voice.length > 80) throw new Error('voice 太长（最多 80 字符）')
    next.voice = voice
  }
  if (patch.format !== undefined) {
    if (typeof patch.format !== 'string' || !provider.formats.includes(patch.format)) {
      throw new Error('这个 TTS 提供方不支持所选音频格式')
    }
    next.format = patch.format
  }
  if (patch.style !== undefined) {
    if (typeof patch.style !== 'string') throw new Error('style 必须是字符串')
    const style = patch.style.trim()
    if (style.length > MAX_TTS_STYLE) throw new Error(`style 太长（最多 ${MAX_TTS_STYLE} 字符）`)
    next.style = style
  }
  next.updatedAt = new Date().toISOString()

  const file = configPath(dataDir)
  await fs.mkdir(path.dirname(file), { recursive: true })
  const temporary = `${file}.tmp-${process.pid}-${Date.now()}`
  await fs.writeFile(temporary, `${JSON.stringify(next, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 })
  await fs.rename(temporary, file)
  try { await fs.chmod(file, 0o600) } catch { /* Windows does not always support chmod */ }
  return next
}

/**
 * Trim the TTS cache directory down to TTS_CACHE_MAX_BYTES, oldest first.
 * Only files owned by our cache naming scheme are eligible; a misconfigured
 * dataDir (for example the filesystem root) must never let eviction walk over
 * unrelated files. Safe to call concurrently per directory.
 * @param {string} cacheDir absolute path to the cache directory
 * @returns {Promise<{removed: number, bytes: number}>}
 */
export async function pruneTtsCache(cacheDir) {
  if (ttsEvictionLocks.has(cacheDir)) return { removed: 0, bytes: 0 }
  ttsEvictionLocks.add(cacheDir)
  try {
    let entries
    try {
      entries = await fs.readdir(cacheDir, { withFileTypes: true })
    } catch (error) {
      if (error && error.code === 'ENOENT') return { removed: 0, bytes: 0 }
      throw error
    }
    const files = []
    for (const entry of entries) {
      if (!entry.isFile() || !TTS_CACHE_NAME_RE.test(entry.name)) continue
      try {
        const stat = await fs.stat(path.join(cacheDir, entry.name))
        files.push({ name: entry.name, size: stat.size, mtimeMs: stat.mtimeMs })
      } catch { /* raced deletion */ }
    }
    const total = files.reduce((acc, file) => acc + file.size, 0)
    if (total <= TTS_CACHE_MAX_BYTES) return { removed: 0, bytes: 0 }
    files.sort((a, b) => a.mtimeMs - b.mtimeMs)
    let budget = total - Math.floor(TTS_CACHE_MAX_BYTES * 0.9)
    let removed = 0
    let bytes = 0
    for (const file of files) {
      if (budget <= 0) break
      try {
        await fs.unlink(path.join(cacheDir, file.name))
        budget -= file.size
        removed += 1
        bytes += file.size
      } catch { /* file may be in use; skip */ }
    }
    return { removed, bytes }
  } finally {
    ttsEvictionLocks.delete(cacheDir)
  }
}

function maybePruneTtsCache(cacheDir, force = false) {
  const nowMs = Date.now()
  if (!force && nowMs - lastTtsEviction < TTS_CACHE_EVICT_INTERVAL_MS) return
  lastTtsEviction = nowMs
  pruneTtsCache(cacheDir).catch(() => {
    // Best effort: a failing eviction must not break the lecture.
  })
}

function headerValue(response, name) {
  const headers = response?.headers
  if (!headers) return ''
  if (typeof headers.get === 'function') return headers.get(name) || ''
  return headers[name] || headers[name.toLowerCase()] || ''
}

/** Detect the real audio container from its bytes instead of trusting a header. */
export function sniffAudioFormat(audio, contentType = '') {
  if (!Buffer.isBuffer(audio) && !(audio instanceof Uint8Array)) return ''
  const bytes = Buffer.from(audio)
  if (bytes.length < 12) return ''
  if (bytes.subarray(0, 4).toString('ascii') === 'RIFF' && bytes.subarray(8, 12).toString('ascii') === 'WAVE') return 'wav'
  if (bytes.subarray(0, 4).toString('ascii') === 'OggS') return 'opus'
  if (bytes.subarray(0, 4).toString('ascii') === 'fLaC') return 'flac'
  // ADTS AAC also starts with 0xFFF; check its zero layer bits before MP3.
  if (bytes[0] === 0xff && (bytes[1] & 0xf6) === 0xf0) return 'aac'
  if (bytes.subarray(0, 3).toString('ascii') === 'ID3' || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)) return 'mp3'
  if (/^audio\/aac|^audio\/mp4/i.test(contentType)) return 'aac'
  return ''
}

/** Only signatures that are unambiguous compressed containers, for PCM checks. */
function compressedAudioFormat(bytes) {
  if (!Buffer.isBuffer(bytes)) bytes = Buffer.from(bytes)
  if (bytes.length < 4) return ''
  if (bytes.subarray(0, 4).toString('ascii') === 'RIFF' && bytes.length >= 12 && bytes.subarray(8, 12).toString('ascii') === 'WAVE') return 'wav'
  if (bytes.subarray(0, 4).toString('ascii') === 'OggS') return 'opus'
  if (bytes.subarray(0, 4).toString('ascii') === 'fLaC') return 'flac'
  if (bytes.subarray(0, 3).toString('ascii') === 'ID3') return 'mp3'
  if (bytes.length >= 2 && bytes[0] === 0xff && (bytes[1] & 0xf6) === 0xf0) return 'aac'
  if (bytes.length >= 2 && bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0 && (bytes[1] & 0x06) !== 0) return 'mp3'
  return ''
}

/** A JSON/XML/HTML error page can arrive with HTTP 200 and octet-stream. */
function looksLikeTextPayload(bytes) {
  const sample = Buffer.from(bytes).subarray(0, 128)
  const text = sample.toString('utf8').replace(/^\uFEFF/, '').trimStart()
  if (!text) return false
  if (/^[{[<]/.test(text)) return true
  return text.length >= 8 && !/[^\t\r\n\x20-\x7e]/.test(text) && /^[ -~\t\r\n]+$/.test(text)
}

function assertAudioContentType(contentType, providerLabel) {
  const type = String(contentType || '').toLowerCase()
  if (type.includes('json') || type.includes('html') || type.includes('text/')) {
    throw new Error(`${providerLabel} 返回的不是音频（${type || '未知内容类型'}），请检查接口地址和模型配置`)
  }
}

function pcmToWav(pcm) {
  const header = Buffer.alloc(44)
  const byteRate = PCM_SAMPLE_RATE * PCM_CHANNELS * (PCM_BITS / 8)
  header.write('RIFF', 0, 'ascii')
  header.writeUInt32LE(36 + pcm.length, 4)
  header.write('WAVE', 8, 'ascii')
  header.write('fmt ', 12, 'ascii')
  header.writeUInt32LE(16, 16)
  header.writeUInt16LE(1, 20)
  header.writeUInt16LE(PCM_CHANNELS, 22)
  header.writeUInt32LE(PCM_SAMPLE_RATE, 24)
  header.writeUInt32LE(byteRate, 28)
  header.writeUInt16LE(PCM_CHANNELS * (PCM_BITS / 8), 32)
  header.writeUInt16LE(PCM_BITS, 34)
  header.write('data', 36, 'ascii')
  header.writeUInt32LE(pcm.length, 40)
  return Buffer.concat([header, pcm])
}

function audioContentType(format) {
  return format === 'opus' ? 'audio/ogg' : format === 'wav' ? 'audio/wav' : `audio/${format}`
}

function describeFetchError(error) {
  const message = error instanceof Error ? error.message : String(error)
  const cause = error && typeof error === 'object' ? error.cause : null
  const code = typeof cause?.code === 'string' && cause.code.trim() ? cause.code.trim() : ''
  const causeMsg = typeof cause?.message === 'string' && cause.message.trim() ? cause.message.trim() : ''
  const detail = code && causeMsg && !causeMsg.includes(code)
    ? `${code}: ${causeMsg}`
    : (code || causeMsg)
  if (!detail || message.includes(detail)) return message
  return `${message} (${detail})`
}

function retrySettings(options = {}) {
  const requestedAttempts = Number.isInteger(options.attempts) ? options.attempts : 3
  return {
    attempts: Math.max(1, Math.min(4, requestedAttempts)),
    retryDelayMs: options.retryDelayMs === undefined
      ? 600
      : Math.max(0, Number(options.retryDelayMs) || 0),
    wait: options.sleep ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms))),
  }
}

function cacheIdentity(tts, resolved, style, text) {
  const identity = [
    resolved.provider.id,
    resolved.baseURL,
    resolved.model,
    resolved.voice,
    resolved.format,
    resolved.provider.supportsStyle ? style : '',
    text,
  ].join('\n')
  // The endpoint/account is part of the identity so another provider or key
  // can never replay audio generated under different settings. Only its hash
  // is written into the cache name/directory; the credential itself never is.
  const credential = tts.apiKey
    ? createHash('sha256').update(tts.apiKey).digest('hex')
    : ''
  return {
    hash: createHash('sha256').update(`${identity}\n${credential}`).digest('hex'),
    identity,
  }
}

async function readCachedAudio(cacheFile) {
  try {
    const hit = await fs.readFile(cacheFile)
    if (hit.length <= 64) return null
    const format = sniffAudioFormat(hit)
    return format ? { audio: hit, format } : null
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error
    return null
  }
}

async function writeCachedAudio(dataDir, cacheFile, audio) {
  await fs.mkdir(path.dirname(cacheFile), { recursive: true })
  await fs.writeFile(cacheFile, audio, { mode: 0o600 })
  maybePruneTtsCache(path.dirname(cacheFile))
}

function audioFromMimoResponse(payload) {
  const data = payload?.choices?.[0]?.message?.audio?.data
  if (typeof data !== 'string' || data === '') return null
  const base64 = data.startsWith('data:') ? data.slice(data.indexOf(',') + 1) : data
  const buffer = Buffer.from(base64, 'base64')
  return buffer.length > 64 ? buffer : null
}

async function synthesizeMimo(tts, resolved, text, style, options = {}) {
  const { provider, baseURL, model, voice } = resolved
  const cache = options.cache !== false
  const { hash } = cacheIdentity(tts, { ...resolved, format: 'wav' }, style, text)
  const cacheFile = path.join(path.resolve(options.dataDir), CACHE_DIR, `${hash}.wav`)
  if (cache) {
    const hit = await fs.readFile(cacheFile).catch((error) => {
      if (error?.code === 'ENOENT') return null
      throw error
    })
    if (hit && hit.length > 64) {
      return { audio: hit, cached: true, voice, baseURL, model, format: 'wav', provider: provider.id }
    }
  }

  const { attempts, retryDelayMs, wait } = retrySettings(options)
  const fetchImpl = options.fetchImpl ?? fetch
  const requestBody = JSON.stringify({
    model,
    messages: [
      { role: 'user', content: style },
      { role: 'assistant', content: text },
    ],
    audio: { format: 'wav', voice },
    stream: false,
  })
  let audio = null
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const canRetry = attempt < attempts
    let response
    try {
      response = await fetchImpl(`${baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'api-key': tts.apiKey,
          authorization: `Bearer ${tts.apiKey}`,
          'content-type': 'application/json',
          accept: 'application/json',
        },
        body: requestBody,
        redirect: 'manual',
        signal: options.signal ?? AbortSignal.timeout(90_000),
      })
    } catch (error) {
      const reason = describeFetchError(error)
      const timedOut = error?.name === 'TimeoutError' || error?.name === 'AbortError'
      const last = new Error(timedOut
        ? '连接小米 TTS 超时（90 秒）；检查网络或 Base URL 后再试'
        : `连接小米 TTS 失败：${reason}`)
      if (timedOut || options.signal?.aborted || !canRetry) throw last
      await wait(retryDelayMs * attempt)
      continue
    }
    let raw
    try {
      raw = await response.text()
    } catch (error) {
      if (!canRetry) throw new Error(`读取小米 TTS 响应失败：${describeFetchError(error)}`)
      await wait(retryDelayMs * attempt)
      continue
    }
    let payload
    try { payload = raw ? JSON.parse(raw) : null } catch { payload = null }
    if (!response.ok) {
      const message = payload?.error?.message || payload?.message || raw.slice(0, 300) || `HTTP ${response.status}`
      const hint = response.status === 401 || response.status === 403
        ? '；请检查 API Key 是否正确、是否有 TTS 权限'
        : response.status === 429
          ? '；请求太频繁或额度不足，稍后再试'
          : ''
      const upstreamError = new Error(`小米 TTS 返回 ${response.status}：${message}${hint}`)
      if (!(response.status === 429 || response.status >= 500) || !canRetry) throw upstreamError
      await wait(retryDelayMs * attempt)
      continue
    }
    audio = audioFromMimoResponse(payload)
    if (!audio) {
      const message = payload?.error?.message || payload?.message || '响应里没有音频数据'
      const emptyError = new Error(`小米 TTS 没有返回音频：${message}`)
      if (!canRetry) throw emptyError
      await wait(retryDelayMs * attempt)
      continue
    }
    break
  }
  if (!audio) throw new Error('小米 TTS 没有返回音频：重试后仍无结果')
  if (cache) await writeCachedAudio(options.dataDir, cacheFile, audio)
  return { audio, cached: false, voice, baseURL, model, format: 'wav', provider: provider.id }
}

async function synthesizeOpenAI(tts, resolved, text, options = {}) {
  const { provider, baseURL, model, voice, format: requestedFormat } = resolved
  if (!baseURL) throw new Error(ttsReadiness(tts).message)
  const cache = options.cache !== false
  const { hash } = cacheIdentity(tts, resolved, '', text)
  const cacheFile = path.join(path.resolve(options.dataDir), CACHE_DIR, `${hash}.${requestedFormat}`)
  if (cache) {
    const hit = await readCachedAudio(cacheFile)
    if (hit) return { audio: hit.audio, cached: true, voice, baseURL, model, format: hit.format, provider: provider.id }
  }

  const { attempts, retryDelayMs, wait } = retrySettings(options)
  const fetchImpl = options.fetchImpl ?? fetch
  const headers = { 'content-type': 'application/json', accept: 'audio/*' }
  if (tts.apiKey) headers.authorization = `Bearer ${tts.apiKey}`
  const requestBody = JSON.stringify({ model, input: text, voice, response_format: requestedFormat })
  let audio = null
  let actualFormat = ''
  const requestOptions = (signal) => ({
    method: 'POST',
    headers,
    body: requestBody,
    // Never let a provider redirect a model request (and its Authorization
    // header) to another host, including a loopback or metadata endpoint.
    redirect: 'manual',
    signal,
  })
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const canRetry = attempt < attempts
    let response
    try {
      response = await fetchImpl(`${baseURL}/audio/speech`, requestOptions(options.signal ?? AbortSignal.timeout(90_000)))
    } catch (error) {
      const reason = describeFetchError(error)
      const timedOut = error?.name === 'TimeoutError' || error?.name === 'AbortError'
      const last = new Error(timedOut
        ? '连接 OpenAI 兼容 TTS 超时（90 秒）；检查本机服务或 Base URL 后再试'
        : `连接 OpenAI 兼容 TTS 失败：${reason}`)
      if (timedOut || options.signal?.aborted || !canRetry) throw last
      await wait(retryDelayMs * attempt)
      continue
    }
    if (!response.ok) {
      const raw = await response.text().catch(() => '')
      let payload = null
      try { payload = raw ? JSON.parse(raw) : null } catch { /* plain text body */ }
      const message = payload?.error?.message || payload?.message || raw.slice(0, 300) || `HTTP ${response.status}`
      const hint = response.status === 401 || response.status === 403
        ? '；请检查 API Key 或服务权限'
        : response.status === 404
          ? '；请检查 Base URL 是否包含 /v1、服务是否支持 /audio/speech'
          : response.status === 429 ? '；请求太频繁或额度不足，稍后再试' : ''
      const upstreamError = new Error(`OpenAI 兼容 TTS 返回 ${response.status}：${message}${hint}`)
      if (!(response.status === 429 || response.status >= 500) || !canRetry) throw upstreamError
      await wait(retryDelayMs * attempt)
      continue
    }
    try {
      const bytes = Buffer.from(await response.arrayBuffer())
      assertAudioContentType(headerValue(response, 'content-type'), provider.label)
      if (requestedFormat === 'pcm') {
        // Standard OpenAI PCM is signed 16-bit little-endian mono at 24 kHz.
        // The browser's decodeAudioData needs a container, so store/play WAV.
        const container = compressedAudioFormat(bytes)
        if (container === 'wav') {
          audio = bytes
        } else {
          if (container) {
            throw new Error(`${provider.label} 请求的是 PCM，但返回了 ${container} 容器；请把音频格式改为与该服务实际输出一致`)
          }
          if (looksLikeTextPayload(bytes)) {
            throw new Error(`${provider.label} 返回的不是 PCM 音频，而是文本/错误内容；请检查接口地址和模型配置`)
          }
          if (bytes.length < 2 || bytes.length % 2 !== 0) {
            throw new Error(`${provider.label} 返回的 PCM 数据不完整，无法播放`)
          }
          audio = pcmToWav(bytes)
        }
        actualFormat = 'wav'
      } else {
        actualFormat = sniffAudioFormat(bytes, headerValue(response, 'content-type'))
        if (!actualFormat) {
          throw new Error(`${provider.label} 返回的内容不是可识别的音频；请检查所选音频格式是否被服务支持`)
        }
        audio = bytes
      }
      if (audio.length <= 64) throw new Error(`${provider.label} 没有返回可播放的音频`)
      break
    } catch (error) {
      if (options.signal?.aborted) throw error
      // A malformed 200 response (for example a JSON error page) is not
      // transient and must never be cached as if it were audio.
      if (!canRetry) throw error
      await wait(retryDelayMs * attempt)
    }
  }
  if (!audio) throw new Error(`${provider.label} 没有返回音频：重试后仍无结果`)
  if (cache) await writeCachedAudio(options.dataDir, cacheFile, audio)
  return { audio, cached: false, voice, baseURL, model, format: actualFormat, provider: provider.id }
}

/**
 * Synthesize through the configured provider. `fetchImpl` and `cache:false`
 * make this testable without network access; the API key never leaves host.
 */
export async function synthesizeSpeech(config, input, options = {}) {
  const tts = await readTtsConfig(config.dataDir)
  const readiness = ttsReadiness(tts)
  if (!readiness.configured) throw new Error(readiness.message)
  const text = requiredText(input?.text, 'text', MAX_TTS_CHARS)
  const resolved = resolveTtsProvider(tts)
  const inputVoice = optionalText(input?.voice, 'voice', 80)
  if (inputVoice) resolved.voice = inputVoice
  const style = tts.style || DEFAULT_TTS_STYLE
  const shared = { ...options, dataDir: config.dataDir }
  if (resolved.provider.id === 'mimo') return synthesizeMimo(tts, resolved, text, style, shared)
  return synthesizeOpenAI(tts, resolved, text, shared)
}

function readJson(request) {
  if (request.body && typeof request.body === 'object') return Promise.resolve(request.body)
  return new Promise((resolve, reject) => {
    let raw = ''
    request.on?.('data', (chunk) => { raw += String(chunk) })
    request.on?.('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}) } catch { reject(new Error('请求 JSON 格式不正确')) }
    })
    request.on?.('error', reject)
    if (!request.on) resolve({})
  })
}

function sendJson(response, status, payload) {
  const body = JSON.stringify(payload)
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(body),
    'cache-control': 'no-store',
  })
  response.end(body)
}

function methodNotAllowed(response, allow) {
  response.writeHead(405, { allow, 'content-type': 'application/json; charset=utf-8' })
  response.end(JSON.stringify({ ok: false, error: `只支持 ${allow}` }))
}

export function createTtsConfigHandler(config) {
  return async (request, response) => {
    try {
      if (request.method === 'GET') {
        sendJson(response, 200, publicTtsConfig(await readTtsConfig(config.dataDir)))
        return
      }
      if (request.method === 'POST') {
        const body = await readJson(request)
        await saveTtsConfig(config.dataDir, body)
        sendJson(response, 200, publicTtsConfig(await readTtsConfig(config.dataDir)))
        return
      }
      methodNotAllowed(response, 'GET, POST')
    } catch (error) {
      sendJson(response, 400, { ok: false, error: error instanceof Error ? error.message : String(error) })
    }
  }
}

export function createTtsHandler(config) {
  return async (request, response) => {
    if (request.method !== 'POST') return methodNotAllowed(response, 'POST')
    try {
      const body = await readJson(request)
      const result = await synthesizeSpeech(config, body)
      response.writeHead(200, {
        'content-type': audioContentType(result.format),
        'content-length': result.audio.length,
        'cache-control': 'private, max-age=86400',
        'x-tts-cached': result.cached ? '1' : '0',
        'x-tts-voice': encodeURIComponent(result.voice),
        'x-tts-provider': result.provider,
        'x-tts-format': result.format,
      })
      response.end(result.audio)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      sendJson(response, 400, { ok: false, error: message })
    }
  }
}

export function createTtsTestHandler(config) {
  return async (request, response) => {
    if (request.method !== 'POST') return methodNotAllowed(response, 'POST')
    try {
      const body = await readJson(request)
      const text = optionalText(body?.text, 'text', 160) || '你好，我是你的学习教练。'
      const result = await synthesizeSpeech(config, { text }, { cache: false })
      response.writeHead(200, {
        'content-type': audioContentType(result.format),
        'content-length': result.audio.length,
        'cache-control': 'no-store',
        'x-tts-provider': result.provider,
        'x-tts-model': encodeURIComponent(result.model),
        'x-tts-voice': encodeURIComponent(result.voice),
        'x-tts-format': result.format,
      })
      response.end(result.audio)
    } catch (error) {
      sendJson(response, 502, { ok: false, error: error instanceof Error ? error.message : String(error) })
    }
  }
}

async function streamMiMo(response, body, tts) {
  let started = false
  try {
    const readiness = ttsReadiness(tts)
    if (!readiness.configured) throw new Error(readiness.message)
    const resolved = resolveTtsProvider(tts)
    const text = requiredText(body?.text, 'text', MAX_TTS_CHARS)
    const voice = optionalText(body?.voice, 'voice', 80) || resolved.voice
    const style = tts.style || DEFAULT_TTS_STYLE
    const controller = new AbortController()
    const abort = () => controller.abort()
    response.on('close', () => { if (!response.writableEnded) abort() })
    const upstream = await fetch(`${resolved.baseURL}/chat/completions`, {
      method: 'POST',
      headers: {
        'api-key': tts.apiKey,
        authorization: `Bearer ${tts.apiKey}`,
        'content-type': 'application/json',
        accept: 'text/event-stream',
      },
      body: JSON.stringify({
        model: resolved.model,
        messages: [
          { role: 'user', content: style },
          { role: 'assistant', content: text },
        ],
        audio: { format: 'pcm16', voice },
        stream: true,
      }),
      redirect: 'manual',
      signal: controller.signal,
    })
    if (!upstream.ok) {
      const raw = await upstream.text().catch(() => '')
      let payload = null
      try { payload = raw ? JSON.parse(raw) : null } catch { /* plain text */ }
      const message = payload?.error?.message || payload?.message || raw.slice(0, 300) || `HTTP ${upstream.status}`
      const hint = upstream.status === 401 || upstream.status === 403
        ? '；请检查 API Key 是否正确、是否有 TTS 权限'
        : upstream.status === 429 ? '；请求太频繁或额度不足，稍后再试' : ''
      throw new Error(`小米 TTS 返回 ${upstream.status}：${message}${hint}`)
    }
    response.writeHead(200, {
      'content-type': 'application/octet-stream',
      'cache-control': 'no-store',
      'x-audio-format': 'pcm16',
      'x-sample-rate': '24000',
      'x-channels': '1',
      'x-tts-voice': encodeURIComponent(voice),
      'x-tts-provider': 'mimo',
    })
    response.flushHeaders?.()
    started = true
    const reader = upstream.body.getReader()
    let pending = ''
    let chunks = 0
    const decoder = new TextDecoder()
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      pending += decoder.decode(value, { stream: true })
      let newline = pending.indexOf('\n')
      while (newline >= 0) {
        const line = pending.slice(0, newline).trim()
        pending = pending.slice(newline + 1)
        newline = pending.indexOf('\n')
        if (!line.startsWith('data:')) continue
        const payload = line.slice(5).trim()
        if (!payload || payload === '[DONE]') continue
        let parsed
        try { parsed = JSON.parse(payload) } catch { continue }
        const data = parsed?.choices?.[0]?.delta?.audio?.data
        if (typeof data === 'string' && data) {
          const pcm = Buffer.from(data, 'base64')
          if (pcm.length > 0) {
            chunks += 1
            if (!response.write(pcm)) await new Promise((resolve) => response.once('drain', resolve))
          }
        }
      }
    }
    if (chunks === 0) throw new Error('小米 TTS 流里没有音频数据')
    response.end()
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    if (started) {
      if (!response.writableEnded) response.destroy(new Error(message))
    } else {
      sendJson(response, 400, { ok: false, error: message })
    }
  }
}

async function streamOpenAIPcm(response, body, tts) {
  let started = false
  try {
    const readiness = ttsReadiness(tts)
    if (!readiness.configured) throw new Error(readiness.message)
    const resolved = resolveTtsProvider(tts)
    const text = requiredText(body?.text, 'text', MAX_TTS_CHARS)
    const voice = optionalText(body?.voice, 'voice', 80) || resolved.voice
    const headers = { 'content-type': 'application/json', accept: 'audio/pcm, audio/*' }
    if (tts.apiKey) headers.authorization = `Bearer ${tts.apiKey}`
    const controller = new AbortController()
    response.on('close', () => { if (!response.writableEnded) controller.abort() })
    const upstream = await fetch(`${resolved.baseURL}/audio/speech`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ model: resolved.model, input: text, voice, response_format: 'pcm' }),
      redirect: 'manual',
      signal: controller.signal,
    })
    if (!upstream.ok) {
      const raw = await upstream.text().catch(() => '')
      let payload = null
      try { payload = raw ? JSON.parse(raw) : null } catch { /* plain text */ }
      const message = payload?.error?.message || payload?.message || raw.slice(0, 300) || `HTTP ${upstream.status}`
      const hint = upstream.status === 401 || upstream.status === 403
        ? '；请检查 API Key 或服务权限'
        : upstream.status === 404
          ? '；请检查 Base URL 是否包含 /v1、服务是否支持 /audio/speech'
          : upstream.status === 429 ? '；请求太频繁或额度不足，稍后再试' : ''
      throw new Error(`OpenAI 兼容 TTS 返回 ${upstream.status}：${message}${hint}`)
    }
    assertAudioContentType(headerValue(upstream, 'content-type'), 'OpenAI 兼容 TTS')
    const reader = upstream.body.getReader()
    let chunks = 0
    let inspected = []
    let inspectedBytes = 0
    const PCM_INSPECTION_BYTES = 128
    const forwardPcmHead = (head) => {
      if (compressedAudioFormat(head) || looksLikeTextPayload(head)) {
        // The server ignored response_format=pcm. Reject before any bytes are
        // passed to the player, which would otherwise play a compressed
        // container or a JSON/HTML error body as noise.
        throw new Error('该 TTS 服务没有按 PCM 格式返回音频，无法用于旧版讲稿的流式播放；请改用支持 response_format=pcm 的服务，或播放板书讲义')
      }
      response.writeHead(200, {
        'content-type': 'application/octet-stream',
        'cache-control': 'no-store',
        'x-audio-format': 'pcm16',
        'x-sample-rate': '24000',
        'x-channels': '1',
        'x-tts-voice': encodeURIComponent(voice),
        'x-tts-provider': 'openai-compatible',
      })
      response.flushHeaders?.()
      started = true
      chunks += 1
      return response.write(head)
    }
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      if (!value || value.byteLength === 0) continue
      const bytes = Buffer.from(value)
      if (!started) {
        inspected.push(bytes)
        inspectedBytes += bytes.length
        if (inspectedBytes < PCM_INSPECTION_BYTES) continue
        const head = Buffer.concat(inspected)
        inspected = []
        inspectedBytes = 0
        if (!forwardPcmHead(head)) await new Promise((resolve) => response.once('drain', resolve))
        continue
      }
      chunks += 1
      if (!response.write(bytes)) await new Promise((resolve) => response.once('drain', resolve))
    }
    if (!started && inspected.length) {
      const head = Buffer.concat(inspected)
      if (!forwardPcmHead(head)) await new Promise((resolve) => response.once('drain', resolve))
    }
    if (chunks === 0) throw new Error('OpenAI 兼容 TTS 流里没有音频数据')
    response.end()
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    if (started) {
      if (!response.writableEnded) response.destroy(new Error(message))
    } else {
      sendJson(response, 400, { ok: false, error: message })
    }
  }
}

/** Stream raw PCM16LE mono for the legacy narration player. */
export function createTtsStreamHandler(config) {
  return async (request, response) => {
    if (request.method !== 'POST') return methodNotAllowed(response, 'POST')
    let tts
    try { tts = await readTtsConfig(config.dataDir) } catch (error) {
      sendJson(response, 400, { ok: false, error: error instanceof Error ? error.message : String(error) })
      return
    }
    let body
    try { body = await readJson(request) } catch (error) {
      sendJson(response, 400, { ok: false, error: error instanceof Error ? error.message : String(error) })
      return
    }
    if (providerFor(tts.provider).id === 'openai-compatible') {
      return streamOpenAIPcm(response, body, tts)
    }
    return streamMiMo(response, body, tts)
  }
}
