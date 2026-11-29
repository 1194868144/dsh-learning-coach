/**
 * Lecture decks and Xiaomi MiMo speech for the learning coach.
 *
 * Decks are stored next to the plan (`<dataDir>/<subject>/lectures/<lesson>.json`)
 * so they travel with the subject. The TTS key lives in a separate 0600 file and
 * is never returned to the browser.
 */

import { createHash } from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'

import {
  LESSON_ID_RE,
  assertSubject,
  findLesson,
  readPlan,
  subjectDir,
} from './store.js'

export const LECTURE_ROUTE = '/dsh-learning-coach/api/lecture'
export const PROGRESS_ROUTE = '/dsh-learning-coach/api/lecture/progress'
export const GENERATE_ROUTE = '/dsh-learning-coach/api/lecture/generate'
export const ASK_ROUTE = '/dsh-learning-coach/api/lecture/ask'
export const MODEL_ROUTE = '/dsh-learning-coach/api/lecture/model'
export const TTS_ROUTE = '/dsh-learning-coach/api/tts'
export const TTS_STREAM_ROUTE = '/dsh-learning-coach/api/tts/stream'
export const TTS_CONFIG_ROUTE = '/dsh-learning-coach/api/tts/config'

export const TTS_MODEL = 'mimo-v2.5-tts'
export const XIAOMI_BASE_URL = 'https://api.xiaomimimo.com/v1'
export const XIAOMI_TOKEN_BASE_URL = 'https://token-plan-cn.xiaomimimo.com/v1'
// Xiaomi's documented alias. The actual preset is cluster-dependent (冰糖 in
// China, Mia elsewhere), so "auto" must not be translated to a named voice here.
export const DEFAULT_VOICE = 'mimo_default'
export const TTS_AUDIO_FORMAT = 'wav'
export const MAX_TTS_CHARS = 2000
export const MAX_LECTURE_SLIDES = 20
const MAX_TEACHING_STEPS = 12
const TEACHING_STEP_KINDS = new Set(['question', 'explain', 'example', 'compare', 'conclusion', 'check', 'answer'])

const TTS_STYLE = '你是一位耐心的编程课讲师，正在朗读一页讲义。语气自然、清晰，句与句之间稍作停顿；只朗读给定的文本，不要添加解释。'
const CONFIG_FILE = '.tts-config.json'
const MODEL_CONFIG_FILE = '.lecture-model.json'
const CACHE_DIR = '.tts-cache'
const PROGRESS_FILE = '.lecture-progress.json'
const PROGRESS_PHASES = new Set(['planning', 'writing', 'saving', 'done', 'error'])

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

function assertLessonId(lessonId) {
  if (typeof lessonId !== 'string' || !LESSON_ID_RE.test(lessonId)) {
    throw new Error('lessonId 格式不正确')
  }
  return lessonId
}

function normalizePractice(raw, index) {
  if (raw === undefined || raw === null) return null
  if (typeof raw !== 'object' || Array.isArray(raw)) throw new Error(`slides[${index}].practice 必须是对象`)
  const question = requiredText(raw.question, `slides[${index}].practice.question`, 500)
  if (!Array.isArray(raw.options) || raw.options.length < 2 || raw.options.length > 4) {
    throw new Error(`slides[${index}].practice.options 要有 2-4 个选项`)
  }
  const options = raw.options.map((option, optionIndex) => requiredText(
    option,
    `slides[${index}].practice.options[${optionIndex}]`,
    200,
  ))
  if (new Set(options).size !== options.length) throw new Error(`slides[${index}].practice.options 不能重复`)
  const answer = requiredText(raw.answer, `slides[${index}].practice.answer`, 200)
  if (!options.includes(answer)) throw new Error(`slides[${index}].practice.answer 必须是选项之一`)
  return {
    question,
    options,
    answer,
    explanation: requiredText(raw.explanation, `slides[${index}].practice.explanation`, 1500),
  }
}

function normalizeTeachingSteps(raw, slideIndex) {
  if (raw === undefined || raw === null) return []
  if (!Array.isArray(raw)) throw new Error(`slides[${slideIndex}].steps 必须是数组`)
  if (raw.length === 0 || raw.length > MAX_TEACHING_STEPS) {
    throw new Error(`slides[${slideIndex}].steps 要有 1-${MAX_TEACHING_STEPS} 步`)
  }
  return raw.map((step, stepIndex) => {
    const field = `slides[${slideIndex}].steps[${stepIndex}]`
    if (!step || typeof step !== 'object' || Array.isArray(step)) throw new Error(`${field} 必须是对象`)
    const kind = optionalText(step.kind, `${field}.kind`, 24) || 'explain'
    if (!TEACHING_STEP_KINDS.has(kind)) throw new Error(`${field}.kind 不是有效的教学步类型`)
    return {
      kind,
      say: requiredText(step.say, `${field}.say`, 800),
      write: requiredText(step.write, `${field}.write`, 500),
    }
  })
}

function normalizeSlide(raw, index, seen) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error(`slides[${index}] 必须是对象`)
  const id = optionalText(raw.id, `slides[${index}].id`, 64) || `s${index + 1}`
  if (!LESSON_ID_RE.test(id)) throw new Error(`slides[${index}].id 格式不正确`)
  if (seen.has(id)) throw new Error(`slides 里的 id 重复：${id}`)
  seen.add(id)

  const steps = normalizeTeachingSteps(raw.steps, index)
  const bullets = raw.bullets === undefined
    ? []
    : Array.isArray(raw.bullets)
      ? raw.bullets.map((item, bulletIndex) => requiredText(item, `slides[${index}].bullets[${bulletIndex}]`, 300))
      : (() => { throw new Error(`slides[${index}].bullets 必须是数组`) })()
  if (bullets.length > 8) throw new Error(`slides[${index}].bullets 最多 8 条`)

  let code = null
  if (raw.code !== undefined && raw.code !== null) {
    if (typeof raw.code !== 'object' || Array.isArray(raw.code)) throw new Error(`slides[${index}].code 必须是对象`)
    code = {
      lang: optionalText(raw.code.lang, `slides[${index}].code.lang`, 24) || 'text',
      code: requiredText(raw.code.code, `slides[${index}].code.code`, 4000),
    }
  }

  const narration = steps.length
    ? steps.map((step) => step.say).join('')
    : requiredText(raw.narration, `slides[${index}].narration`, MAX_TTS_CHARS)
  if (narration.length > MAX_TTS_CHARS) {
    throw new Error(`slides[${index}] 的口语稿太长（steps 合计最多 ${MAX_TTS_CHARS} 字符）`)
  }
  const body = steps.length
    ? optionalText(raw.body, `slides[${index}].body`, 4000) || steps.map((step) => step.write).join('\n\n')
    : requiredText(raw.body, `slides[${index}].body`, 4000)
  return {
    id,
    kicker: optionalText(raw.kicker, `slides[${index}].kicker`, 60),
    title: requiredText(raw.title, `slides[${index}].title`, 200),
    body,
    steps,
    bullets,
    code,
    // Optional: the one phrase on this page worth marking. The board only
    // draws emphasis for an explicit phrase; code alone is not a reason.
    highlight: optionalText(raw.highlight, `slides[${index}].highlight`, 80),
    practice: normalizePractice(raw.practice, index),
    narration,
    estimatedSeconds: Math.min(300, Math.max(5, Math.round(narration.length / 4.2))),
  }
}

/** Validate and normalize a deck before it is written to disk. */
export function normalizeLecture(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('讲义必须是对象')
  const subject = assertSubject(input.subject)
  const lessonId = assertLessonId(input.lessonId)
  const title = requiredText(input.title, 'title', 200)
  if (!Array.isArray(input.slides) || input.slides.length === 0) throw new Error('slides 至少要有 1 页')
  if (input.slides.length > MAX_LECTURE_SLIDES) throw new Error(`slides 最多 ${MAX_LECTURE_SLIDES} 页`)
  const seen = new Set()
  const slides = input.slides.map((slide, index) => normalizeSlide(slide, index, seen))
  return {
    kind: 'learning-coach-lecture',
    version: 1,
    subject,
    lessonId,
    title,
    slides,
    estimatedMinutes: Math.max(1, Math.round(slides.reduce((sum, slide) => sum + slide.estimatedSeconds, 0) / 60)),
  }
}

export function lecturePath(dataDir, subject, lessonId) {
  return path.join(subjectDir(dataDir, subject), 'lectures', `${assertLessonId(lessonId)}.json`)
}

export async function readLecture(dataDir, subject, lessonId) {
  const file = lecturePath(dataDir, subject, lessonId)
  let raw
  try {
    raw = await fs.readFile(file, 'utf8')
  } catch (error) {
    if (error?.code === 'ENOENT') return null
    throw error
  }
  try {
    const deck = JSON.parse(raw)
    if (!deck || deck.kind !== 'learning-coach-lecture' || !Array.isArray(deck.slides)) {
      throw new Error('不是有效的讲义文件')
    }
    return deck
  } catch (error) {
    throw new Error(`讲义文件损坏：${file}（${error instanceof Error ? error.message : String(error)}）`)
  }
}

/** Save a deck after checking that the lesson really belongs to the plan. */
export async function saveLecture(dataDir, input) {
  const deck = normalizeLecture(input)
  const plan = await readPlan(dataDir, deck.subject)
  if (!plan) throw new Error(`科目 "${deck.subject}" 还没有计划；先 learn_plan_set`)
  const { lesson } = findLesson(plan, deck.lessonId)

  const previous = await readLecture(dataDir, deck.subject, deck.lessonId)
  const now = new Date().toISOString()
  const payload = {
    ...deck,
    lessonTitle: lesson.title,
    createdAt: previous?.createdAt ?? now,
    updatedAt: now,
    revision: (previous?.revision ?? 0) + 1,
  }
  const file = lecturePath(dataDir, deck.subject, deck.lessonId)
  await fs.mkdir(path.dirname(file), { recursive: true })
  const temporary = `${file}.tmp-${process.pid}-${Date.now()}`
  await fs.writeFile(temporary, `${JSON.stringify(payload, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 })
  await fs.rename(temporary, file)
  return payload
}

export function lectureProgressPath(dataDir, subject, lessonId) {
  return path.join(subjectDir(dataDir, subject), 'lectures', `${assertLessonId(lessonId)}${PROGRESS_FILE}`)
}

/** Read the latest generation progress, if the coach has reported any. */
export async function readLectureProgress(dataDir, subject, lessonId) {
  const file = lectureProgressPath(dataDir, subject, lessonId)
  let raw
  try {
    raw = await fs.readFile(file, 'utf8')
  } catch (error) {
    if (error?.code === 'ENOENT') return null
    throw error
  }
  try {
    const progress = JSON.parse(raw)
    if (!progress || progress.kind !== 'learning-coach-lecture-progress') {
      throw new Error('不是有效的进度文件')
    }
    return progress
  } catch (error) {
    throw new Error(`讲义进度文件损坏：${file}（${error instanceof Error ? error.message : String(error)}）`)
  }
}

/**
 * Record generation progress. `planning` starts a new run; later phases keep
 * the original startedAt so the panel can show elapsed time consistently.
 */
export async function writeLectureProgress(dataDir, input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('进度必须是对象')
  const subject = assertSubject(input.subject)
  const lessonId = assertLessonId(input.lessonId)
  const phase = requiredText(input.phase, 'phase', 20)
  if (!PROGRESS_PHASES.has(phase)) throw new Error('phase 不正确')
  const previous = await readLectureProgress(dataDir, subject, lessonId).catch(() => null)
  const starting = phase === 'planning'
  const done = input.done === undefined ? (starting ? 0 : (previous?.done ?? 0)) : Number(input.done)
  const total = input.total === undefined ? (starting ? 0 : (previous?.total ?? 0)) : Number(input.total)
  if (!Number.isInteger(done) || done < 0) throw new Error('done 必须是非负整数')
  if (!Number.isInteger(total) || total < 0) throw new Error('total 必须是非负整数')
  if (total > 0 && done > total) throw new Error('done 不能超过 total')
  const now = new Date().toISOString()
  const payload = {
    kind: 'learning-coach-lecture-progress',
    subject,
    lessonId,
    phase,
    done,
    total,
    message: optionalText(input.message, 'message', 1000),
    error: optionalText(input.error, 'error', 1000),
    startedAt: phase === 'planning' || !previous?.startedAt ? now : previous.startedAt,
    updatedAt: now,
  }
  const file = lectureProgressPath(dataDir, subject, lessonId)
  await fs.mkdir(path.dirname(file), { recursive: true })
  const temporary = `${file}.tmp-${process.pid}-${Date.now()}`
  await fs.writeFile(temporary, `${JSON.stringify(payload, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 })
  await fs.rename(temporary, file)
  return payload
}

export async function clearLectureProgress(dataDir, subject, lessonId) {
  try {
    await fs.unlink(lectureProgressPath(dataDir, subject, lessonId))
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error
  }
}

function configPath(dataDir) {
  return path.join(path.resolve(dataDir), CONFIG_FILE)
}

function normalizeBaseURL(value) {
  const raw = requiredText(value, 'baseURL', 500).replace(/\/+$/, '')
  let url
  try {
    url = new URL(raw)
  } catch {
    throw new Error('Base URL 不是合法网址')
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('Base URL 只支持 http/https')
  if (url.protocol === 'http:' && !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) {
    throw new Error('远程 Base URL 必须使用 https')
  }
  if (url.username || url.password) throw new Error('Base URL 不能包含账号密码')
  return raw
}

/** Resolve the Xiaomi endpoint from an explicit URL or the key prefix. */
export function resolveTtsBaseURL(apiKey, explicit) {
  if (explicit) return normalizeBaseURL(explicit)
  return typeof apiKey === 'string' && apiKey.startsWith('tp-') ? XIAOMI_TOKEN_BASE_URL : XIAOMI_BASE_URL
}

export async function readTtsConfig(dataDir) {
  try {
    const parsed = JSON.parse(await fs.readFile(configPath(dataDir), 'utf8'))
    return {
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
      baseURL: typeof parsed.baseURL === 'string' ? parsed.baseURL : '',
      // Empty means "let Xiaomi pick"; mimo_default is resolved at synthesis time.
      voice: typeof parsed.voice === 'string' && parsed.voice.trim() ? parsed.voice.trim() : '',
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
    }
  } catch (error) {
    if (error?.code === 'ENOENT') return { apiKey: '', baseURL: '', voice: '', updatedAt: null }
    if (error instanceof SyntaxError) throw new Error('TTS 配置文件损坏，请重新保存设置')
    throw error
  }
}

/** Browser-safe configuration: the key is reduced to a boolean. */
export function publicTtsConfig(config) {
  return {
    ok: true,
    configured: Boolean(config.apiKey),
    hasKey: Boolean(config.apiKey),
    baseURL: config.baseURL,
    resolvedBaseURL: resolveTtsBaseURL(config.apiKey, config.baseURL),
    // The browser edits a free-form Voice ID. An empty value means auto.
    voice: config.voice || '',
    defaultVoice: DEFAULT_VOICE,
    model: TTS_MODEL,
    audioFormat: TTS_AUDIO_FORMAT,
    updatedAt: config.updatedAt,
  }
}

export async function saveTtsConfig(dataDir, patch) {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) throw new Error('设置必须是对象')
  const previous = await readTtsConfig(dataDir)
  const next = { ...previous }
  if (patch.apiKey !== undefined) {
    if (typeof patch.apiKey !== 'string') throw new Error('apiKey 必须是字符串')
    const key = patch.apiKey.trim()
    if (key !== '') {
      if (key.length > 500) throw new Error('apiKey 太长')
      next.apiKey = key
    }
  }
  if (patch.baseURL !== undefined) {
    next.baseURL = typeof patch.baseURL === 'string' && patch.baseURL.trim() ? normalizeBaseURL(patch.baseURL) : ''
  }
  if (patch.voice !== undefined) {
    if (typeof patch.voice !== 'string') throw new Error('voice 必须是字符串')
    const voice = patch.voice.trim()
    if (voice.length > 80) throw new Error('voice 太长（最多 80 字符）')
    // Empty clears the override and falls back to mimo_default.
    next.voice = voice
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

function audioFromResponse(payload) {
  const data = payload?.choices?.[0]?.message?.audio?.data
  if (typeof data !== 'string' || data === '') return null
  const base64 = data.startsWith('data:') ? data.slice(data.indexOf(',') + 1) : data
  const buffer = Buffer.from(base64, 'base64')
  return buffer.length > 64 ? buffer : null
}

/**
 * Call Xiaomi MiMo's chat-completions audio endpoint. The key never leaves the
 * host. `fetchImpl` and `cache:false` make this testable without network access.
 */
export async function synthesizeSpeech(config, input, options = {}) {
  const tts = await readTtsConfig(config.dataDir)
  if (!tts.apiKey) throw new Error('还没有配置小米 MiMo TTS 的 API Key；先打开讲义里的“音色与接口”设置')
  const text = requiredText(input?.text, 'text', MAX_TTS_CHARS)
  const voice = optionalText(input?.voice, 'voice', 80) || tts.voice || DEFAULT_VOICE
  const baseURL = resolveTtsBaseURL(tts.apiKey, tts.baseURL)
  const cache = options.cache !== false
  const hash = createHash('sha256').update(`${TTS_MODEL}\n${voice}\n${text}`).digest('hex')
  const cacheFile = path.join(path.resolve(config.dataDir), CACHE_DIR, `${hash}.${TTS_AUDIO_FORMAT}`)

  if (cache) {
    try {
      const hit = await fs.readFile(cacheFile)
      if (hit.length > 64) return { audio: hit, cached: true, voice, baseURL, model: TTS_MODEL, format: TTS_AUDIO_FORMAT }
    } catch (error) {
      if (error?.code !== 'ENOENT') throw error
    }
  }

  const fetchImpl = options.fetchImpl ?? fetch
  let response
  try {
    response = await fetchImpl(`${baseURL}/chat/completions`, {
      method: 'POST',
      headers: {
        // Xiaomi's docs use api-key; Bearer is kept for OpenAI-compatible gateways.
        'api-key': tts.apiKey,
        authorization: `Bearer ${tts.apiKey}`,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        model: TTS_MODEL,
        messages: [
          { role: 'user', content: TTS_STYLE },
          { role: 'assistant', content: text },
        ],
        audio: { format: TTS_AUDIO_FORMAT, voice },
        stream: false,
      }),
      signal: options.signal ?? AbortSignal.timeout(90_000),
    })
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error)
    if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
      throw new Error('连接小米 TTS 超时（90 秒）；检查网络或 Base URL 后再试')
    }
    throw new Error(`连接小米 TTS 失败：${reason}`)
  }

  const raw = await response.text()
  let payload
  try {
    payload = raw ? JSON.parse(raw) : null
  } catch {
    payload = null
  }
  if (!response.ok) {
    const message = payload?.error?.message || payload?.message || raw.slice(0, 300) || `HTTP ${response.status}`
    const hint = response.status === 401 || response.status === 403
      ? '；请检查 API Key 是否正确、是否有 TTS 权限'
      : response.status === 429
        ? '；请求太频繁或额度不足，稍后再试'
        : ''
    throw new Error(`小米 TTS 返回 ${response.status}：${message}${hint}`)
  }
  const audio = audioFromResponse(payload)
  if (!audio) {
    const message = payload?.error?.message || payload?.message || '响应里没有音频数据'
    throw new Error(`小米 TTS 没有返回音频：${message}`)
  }
  if (cache) {
    await fs.mkdir(path.dirname(cacheFile), { recursive: true })
    await fs.writeFile(cacheFile, audio, { mode: 0o600 })
  }
  return { audio, cached: false, voice, baseURL, model: TTS_MODEL, format: TTS_AUDIO_FORMAT }
}

const generationLocks = new Map()

function generationPrompt(plan, lesson) {
  const points = Array.isArray(lesson.points) ? lesson.points : []
  return [
    '你是一位擅长把技术知识讲清楚的讲师。请为下面这个小节生成一份可在无限画布上逐步生长的 AI 发声讲义。',
    '',
    `科目：${plan.subject}`,
    `计划：${plan.title}`,
    `小节：${lesson.id} ${lesson.title}`,
    `小节目标：${lesson.outline || lesson.title}`,
    `学习点：${points.length ? points.map((point, index) => `${index + 1}. ${point}`).join('；') : '由你根据小节目标拆分 5-7 个学习点'}`,
    `验收：${lesson.acceptance?.command || '无自动验收，用讲解、练习和口头验收'}`,
    '',
    '输出要求：',
    '- 只输出一个 JSON 对象，不要 Markdown 代码围栏，不要任何解释文字。',
    '- 顶层字段：title（讲义标题）、slides（6-10 页）。',
    '- 每页字段：id（s1、s2…）、kicker（短标签）、title、body（2-4 段短文字，段间用空行）、bullets（0-6 条短句）、code（可选，{lang,code}）、practice（可选，{question,options,answer,explanation}）、narration（60-180 字口语稿，纯文本，不要 Markdown，不要念代码符号）。',
    '- 一页只讲一个学习点；body 是屏幕上看到的短讲义，narration 是耳机里听到的讲解，两者不要逐字重复。',
    '- 关系、层级、因果要写进 bullets 或 body，让画布能把它们画成节点和连线。',
    '- 每 2-3 页安排一个 practice；options 2-4 个，answer 必须与某个 option 完全相同。',
    '- 第一页先建立整体图景，最后一页收束成可复述的结论。',
    '',
    'JSON 示例结构：',
    '{"title":"...","slides":[{"id":"s1","kicker":"...","title":"...","body":"...","bullets":["..."],"code":{"lang":"js","code":"..."},"practice":{"question":"...","options":["A","B"],"answer":"A","explanation":"..."},"narration":"..."}]}',
  ].join('\n')
}

function parseGeneratedDeck(raw, subject, lessonId, fallbackTitle) {
  let text = String(raw || '').trim()
  if (text.startsWith('```')) text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start < 0 || end <= start) throw new Error('模型没有返回 JSON 讲义')
  let parsed
  try {
    parsed = JSON.parse(text.slice(start, end + 1))
  } catch (error) {
    throw new Error(`模型返回的讲义 JSON 无法解析：${error instanceof Error ? error.message : String(error)}`)
  }
  const deck = parsed?.lecture && typeof parsed.lecture === 'object' ? parsed.lecture : parsed
  if (!deck || !Array.isArray(deck.slides) || deck.slides.length === 0) {
    throw new Error('模型返回的讲义没有 slides')
  }
  return {
    ...deck,
    subject,
    lessonId,
    title: typeof deck.title === 'string' && deck.title.trim() ? deck.title.trim() : fallbackTitle,
    slides: deck.slides.map((slide, index) => ({
      ...slide,
      id: typeof slide?.id === 'string' && LESSON_ID_RE.test(slide.id) ? slide.id : `s${index + 1}`,
    })),
  }
}

function getLlm(ctx) {
  const llm = typeof ctx.get === 'function' ? ctx.get('llm') : ctx.llm
  if (!llm || typeof llm.stream !== 'function') throw new Error('当前 Host 没有提供 LLM 服务，无法调用模型')
  return llm
}

function modelConfigPath(dataDir) {
  return path.join(dataDir, MODEL_CONFIG_FILE)
}

/** Read the model pinned for lectures and in-class questions. */
export async function readAskModelConfig(dataDir) {
  try {
    const parsed = JSON.parse(await fs.readFile(modelConfigPath(dataDir), 'utf8'))
    return {
      provider: typeof parsed.provider === 'string' ? parsed.provider : '',
      model: typeof parsed.model === 'string' ? parsed.model : '',
      reasoningEffort: typeof parsed.reasoningEffort === 'string' ? parsed.reasoningEffort : '',
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
    }
  } catch (error) {
    if (error?.code === 'ENOENT') return { provider: '', model: '', reasoningEffort: '', updatedAt: null }
    if (error instanceof SyntaxError) throw new Error('提问模型配置损坏，请重新选择模型')
    throw error
  }
}

async function defaultModelSelection(ctx) {
  const selector = typeof ctx.get === 'function' ? ctx.get('agentDefaultModel') : ctx.agentDefaultModel
  if (!selector || typeof selector.currentSelection !== 'function') return null
  try {
    let selection = selector.currentSelection()
    if (selection && typeof selection.then === 'function') selection = await selection
    if (!selection?.provider || !selection?.model) return null
    return {
      provider: selection.provider,
      model: selection.model,
      ...selection.reasoningEffort ? { reasoningEffort: String(selection.reasoningEffort) } : {},
    }
  } catch {
    return null
  }
}

/**
 * Pick the model for a lecture call. An explicit choice made in the panel wins;
 * otherwise fall back to the DSH default. DSH does not guarantee a default, so
 * an empty fallback must produce a clear, actionable error.
 */
export async function resolveConfiguredModel(ctx, config) {
  const llm = getLlm(ctx)
  const saved = await readAskModelConfig(config.dataDir)
  if (saved.provider && saved.model) {
    return {
      llm,
      source: 'saved',
      selection: {
        provider: saved.provider,
        model: saved.model,
        ...saved.reasoningEffort ? { reasoningEffort: saved.reasoningEffort } : {},
      },
    }
  }
  const fallback = await defaultModelSelection(ctx)
  if (fallback) return { llm, source: 'default', selection: fallback }
  throw new Error('还没有选择提问模型；点提问框里的“提问模型”选一个模型')
}

function findModel(providers, provider, model) {
  return providers.find((item) => item.id === provider)?.models.find((item) => item.id === model) || null
}

/**
 * List providers and their models for the in-panel picker. Each model carries
 * the reasoning efforts advertised by its adapter, so the second select stays
 * in sync with the exact route.
 */
export async function listAskModels(ctx, config) {
  const llm = getLlm(ctx)
  if (typeof llm.listProviders !== 'function' || typeof llm.listModels !== 'function') {
    throw new Error('当前 Host 没有提供模型目录，无法选择提问模型')
  }
  const saved = await readAskModelConfig(config.dataDir)
  const fallback = await defaultModelSelection(ctx)
  const providers = []
  const errors = []
  for (const provider of llm.listProviders()) {
    try {
      const models = await llm.listModels(provider.id)
      const items = []
      for (const model of models.slice(0, 80)) {
        let reasoning = []
        let defaultEffort = ''
        if (typeof llm.resolveModelInfo === 'function') {
          try {
            const info = await llm.resolveModelInfo(provider.id, model.id)
            reasoning = Array.isArray(info?.reasoning?.efforts) ? info.reasoning.efforts : []
            defaultEffort = typeof info?.reasoning?.defaultEffort === 'string' ? info.reasoning.defaultEffort : ''
          } catch { /* a model may stream without catalog metadata */ }
        }
        items.push({ id: model.id, name: model.name || model.id, reasoning, defaultEffort })
      }
      if (items.length) providers.push({ id: provider.id, name: provider.name || provider.id, models: items })
    } catch (error) {
      errors.push(`${provider.name || provider.id}：${error instanceof Error ? error.message : String(error)}`)
    }
  }
  const chosen = saved.provider && saved.model ? saved : fallback
  const exact = chosen ? findModel(providers, chosen.provider, chosen.model) : null
  return {
    ok: true,
    source: chosen === saved ? 'saved' : chosen ? 'default' : null,
    current: chosen ? {
      provider: chosen.provider,
      model: chosen.model,
      name: exact?.name || chosen.model,
      reasoningEffort: chosen.reasoningEffort || '',
      reasoning: exact?.reasoning || [],
    } : null,
    providers,
    errors,
  }
}

/** Persist an explicit model choice after checking the route really exists. */
export async function saveAskModelConfig(ctx, config, patch) {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) throw new Error('模型设置必须是对象')
  const llm = getLlm(ctx)
  const provider = requiredText(patch.provider, 'provider', 120)
  const model = requiredText(patch.model, 'model', 240)
  const reasoningEffort = optionalText(patch.reasoningEffort, 'reasoningEffort', 40)
  if (typeof llm.listProviders !== 'function' || typeof llm.listModels !== 'function') {
    throw new Error('当前 Host 没有提供模型目录，无法保存提问模型')
  }
  const registered = llm.listProviders().find((item) => item.id === provider)
  if (!registered) throw new Error(`模型服务商 "${provider}" 当前不可用`)
  const models = await llm.listModels(provider)
  if (!models.some((item) => item.id === model)) {
    throw new Error(`模型 "${model}" 不在 ${registered.name || provider} 的可用列表中`)
  }
  if (reasoningEffort && typeof llm.resolveModelInfo === 'function') {
    const info = await llm.resolveModelInfo(provider, model)
    const efforts = Array.isArray(info?.reasoning?.efforts) ? info.reasoning.efforts : []
    if (!efforts.some((item) => item.id === reasoningEffort)) {
      throw new Error(`模型 "${model}" 不支持推理强度 "${reasoningEffort}"`)
    }
  }
  const next = {
    provider,
    model,
    ...reasoningEffort ? { reasoningEffort } : {},
    updatedAt: new Date().toISOString(),
  }
  const file = modelConfigPath(config.dataDir)
  await fs.mkdir(path.dirname(file), { recursive: true })
  const temporary = `${file}.tmp-${process.pid}-${Date.now()}`
  await fs.writeFile(temporary, `${JSON.stringify(next, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 })
  await fs.rename(temporary, file)
  try { await fs.chmod(file, 0o600) } catch { /* Windows does not always support chmod */ }
  return next
}

/**
 * Generate a deck in the host with the model selected in DSH settings. This
 * keeps the learning panel mounted: the browser only watches the progress file
 * and then reads the saved deck.
 */
export async function generateLectureDeck(ctx, config, input) {
  const subject = assertSubject(input?.subject || '')
  const lessonId = assertLessonId(input?.lessonId || '')
  const key = `${subject}/${lessonId}`
  if (generationLocks.has(key)) {
    const error = new Error('这一节的讲义正在生成，请等它完成')
    error.status = 409
    throw error
  }
  const plan = await readPlan(config.dataDir, subject)
  if (!plan) throw new Error(`科目 "${subject}" 还没有计划；先 learn_plan_set`)
  const { lesson } = findLesson(plan, lessonId)
  const { llm, selection } = await resolveConfiguredModel(ctx, config)

  generationLocks.set(key, true)
  const write = (phase, extra = {}) => writeLectureProgress(config.dataDir, {
    subject, lessonId, phase, ...extra,
  })
  await write('planning', { message: '正在拆解这一节的学习点…' })
  let raw = ''
  let lastWrite = 0
  try {
    const stream = llm.stream({
      provider: selection.provider,
      model: selection.model,
      reasoningEffort: selection.reasoningEffort,
      system: '你输出的必须是严格 JSON；不要使用工具，不要输出 Markdown 代码围栏。',
      messages: [{ role: 'user', content: generationPrompt(plan, lesson) }],
      temperature: 0.35,
      maxTokens: 9000,
      signal: AbortSignal.timeout(180_000),
    })
    for await (const chunk of stream) {
      if (chunk?.type === 'text-delta' && typeof chunk.text === 'string') {
        raw += chunk.text
        const now = Date.now()
        if (now - lastWrite > 400) {
          lastWrite = now
          const done = (raw.match(/"narration"\s*:/g) || []).length
          await write('writing', {
            done: Math.min(9, done),
            total: 9,
            message: done > 0 ? `正在写第 ${Math.min(9, done)} 页…` : '正在写讲义…',
          }).catch(() => {})
        }
      }
    }
    if (!raw.trim()) throw new Error('模型没有返回内容')
    const candidate = parseGeneratedDeck(raw, subject, lessonId, lesson.title || plan.title)
    const deck = normalizeLecture(candidate)
    await write('saving', { done: deck.slides.length, total: deck.slides.length, message: '正在保存讲义…' })
    const saved = await saveLecture(config.dataDir, deck)
    await write('done', { done: saved.slides.length, total: saved.slides.length, message: '讲义已生成' })
    return saved
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    await write('error', { error: message, message }).catch(() => {})
    throw error
  } finally {
    generationLocks.delete(key)
  }
}

function questionContext(plan, lesson, deck, slideIndex, question) {
  const slide = deck.slides[slideIndex]
  const before = deck.slides[slideIndex - 1]
  const after = deck.slides[slideIndex + 1]
  const board = Array.isArray(slide.steps) && slide.steps.length
    ? slide.steps.map((step) => `${step.kind}: ${step.write}`).join('\n')
    : [
        slide.body,
        ...(slide.bullets || []).map((item) => `- ${item}`),
      ].filter(Boolean).join('\n')
  return [
    `课程：${plan.title}`,
    `小节：${lesson.id} ${lesson.title}`,
    `学生基础：${plan.goal?.level || '未填写'}`,
    `当前页：第 ${slideIndex + 1}/${deck.slides.length} 页「${slide.title}」`,
    before ? `上一页标题：${before.title}` : '',
    after ? `下一页标题：${after.title}` : '',
    '',
    '这一页老师正在讲的口语稿：',
    slide.narration,
    '',
    '这一页黑板上已经写下的内容：',
    board,
    slide.practice ? `\n这一页的随堂练习：${slide.practice.question}` : '',
    '',
    `学生刚暂停课程，问：${question}`,
  ].filter((line) => line !== '').join('\n')
}

/**
 * Answer one question in the pause between teaching steps. The answer is
 * deliberately short and grounded in the current page: this is a teacher
 * responding to a raised hand, not a second lecture.
 */
export async function answerLectureQuestion(ctx, config, input) {
  const subject = assertSubject(input?.subject || '')
  const lessonId = assertLessonId(input?.lessonId || '')
  const slideIndex = Number(input?.slideIndex)
  const question = requiredText(input?.question, 'question', 600)
  const plan = await readPlan(config.dataDir, subject)
  if (!plan) throw new Error(`科目 "${subject}" 还没有计划`)
  const { lesson } = findLesson(plan, lessonId)
  const deck = await readLecture(config.dataDir, subject, lessonId)
  if (!deck) throw new Error('这一节还没有讲义，无法结合课堂内容回答')
  if (!Number.isInteger(slideIndex) || slideIndex < 0 || slideIndex >= deck.slides.length) {
    throw new Error('slideIndex 不在讲义范围内')
  }
  const { llm, selection } = await resolveConfiguredModel(ctx, config)
  let raw = ''
  const stream = llm.stream({
    provider: selection.provider,
    model: selection.model,
    reasoningEffort: selection.reasoningEffort,
    system: [
      '你是正在给一位学生上课的老师。学生刚按下暂停，问了一个问题。',
      '直接回答这个问题，不要复述整页讲义，不要写 Markdown、标题或长清单。',
      '用 2-5 句自然的中文口语，先给结论，再补一个短例子或类比；必要时点出常见误区。',
      '只围绕当前页和已经讲过的内容；不要提前讲后面的页。若问题属于后面的内容，先用一句话回答，再说明会在哪一节展开。',
      '如果问题不清楚，就先按最可能的理解回答，最后用一句话请学生确认。',
    ].join(' '),
    messages: [{ role: 'user', content: questionContext(plan, lesson, deck, slideIndex, question) }],
    temperature: 0.3,
    // A reasoning model spends part of this budget before it writes the
    // visible answer. 700 tokens can be consumed entirely by thinking and
    // leave an empty answer, so keep room for both phases.
    maxTokens: 3000,
    signal: AbortSignal.timeout(90_000),
  })
  let failure = ''
  let reasoning = 0
  for await (const chunk of stream) {
    if (chunk?.type === 'text-delta' && typeof chunk.text === 'string') raw += chunk.text
    if (chunk?.type === 'reasoning-delta' && typeof chunk.text === 'string') reasoning += chunk.text.length
    if (chunk?.type === 'finish') {
      const kind = chunk.reason?.kind
      if (kind === 'error') {
        const detail = chunk.reason.failure
        failure = detail?.message || detail?.code || '模型调用失败'
      } else if (kind === 'max-tokens') {
        failure = '回答在推理阶段达到 maxTokens 上限；请降低推理强度或换一个模型'
      } else if (kind === 'aborted') {
        failure = '回答超时；请降低推理强度或换一个更快的模型'
      }
    }
    if (chunk?.type === 'error') failure = chunk.message || '模型调用失败'
  }
  let answer = raw.trim()
  if (answer.startsWith('```')) answer = answer.replace(/^```(?:\w+)?\s*/, '').replace(/\s*```$/, '').trim()
  if (!answer) {
    if (failure) throw new Error(`模型调用失败：${failure}`)
    if (reasoning > 0) throw new Error(`模型只返回了 ${reasoning} 字推理，没有给出回答；请降低推理强度或换一个模型`)
    throw new Error('模型没有返回回答；请检查提问模型是否可用')
  }
  return { ok: true, answer, model: selection.model }
}

function sendJson(response, status, body, extra = {}) {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    ...extra,
  })
  response.end(JSON.stringify(body))
}

async function readJson(request, limit = 256 * 1024) {
  let body = ''
  for await (const chunk of request) {
    body += chunk
    if (body.length > limit) throw new Error('请求体太大')
  }
  if (body.trim() === '') return {}
  try {
    return JSON.parse(body)
  } catch {
    throw new Error('请求体不是合法 JSON')
  }
}

function methodNotAllowed(response, allow) {
  sendJson(response, 405, { ok: false, error: 'Method not allowed' }, { allow })
}

export function createLectureHandler(config) {
  return async (request, response) => {
    if (request.method !== 'GET') return methodNotAllowed(response, 'GET')
    try {
      const url = new URL(request.url ?? LECTURE_ROUTE, 'http://localhost')
      const subject = assertSubject(url.searchParams.get('subject') || '')
      const lessonId = assertLessonId(url.searchParams.get('lesson') || '')
      const deck = await readLecture(config.dataDir, subject, lessonId)
      if (!deck) return sendJson(response, 404, { ok: false, error: '这一节还没有讲义' })
      sendJson(response, 200, { ok: true, lecture: deck })
    } catch (error) {
      sendJson(response, 400, { ok: false, error: error instanceof Error ? error.message : String(error) })
    }
  }
}

export function createLectureProgressHandler(config) {
  return async (request, response) => {
    try {
      const url = new URL(request.url ?? PROGRESS_ROUTE, 'http://localhost')
      const subject = assertSubject(url.searchParams.get('subject') || '')
      const lessonId = assertLessonId(url.searchParams.get('lesson') || '')
      if (request.method === 'GET') {
        const progress = await readLectureProgress(config.dataDir, subject, lessonId)
        if (!progress) return sendJson(response, 404, { ok: false, error: '还没有生成进度' })
        sendJson(response, 200, { ok: true, progress })
        return
      }
      if (request.method === 'DELETE') {
        await clearLectureProgress(config.dataDir, subject, lessonId)
        sendJson(response, 200, { ok: true })
        return
      }
      methodNotAllowed(response, 'GET, DELETE')
    } catch (error) {
      sendJson(response, 400, { ok: false, error: error instanceof Error ? error.message : String(error) })
    }
  }
}

export function createLectureGenerateHandler(ctx, config) {
  return async (request, response) => {
    if (request.method !== 'POST') return methodNotAllowed(response, 'POST')
    try {
      const body = await readJson(request)
      const deck = await generateLectureDeck(ctx, config, body)
      sendJson(response, 200, { ok: true, lecture: deck })
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      sendJson(response, Number(error?.status) || 400, { ok: false, error: message })
    }
  }
}

export function createLectureAskHandler(ctx, config) {
  return async (request, response) => {
    if (request.method !== 'POST') return methodNotAllowed(response, 'POST')
    try {
      sendJson(response, 200, await answerLectureQuestion(ctx, config, await readJson(request)))
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      sendJson(response, 400, { ok: false, error: message })
    }
  }
}

export function createModelHandler(ctx, config) {
  return async (request, response) => {
    try {
      if (request.method === 'GET') {
        sendJson(response, 200, await listAskModels(ctx, config))
        return
      }
      if (request.method !== 'POST') return methodNotAllowed(response, 'GET, POST')
      const saved = await saveAskModelConfig(ctx, config, await readJson(request))
      const listing = await listAskModels(ctx, config)
      sendJson(response, 200, {
        ...listing,
        source: 'saved',
        current: {
          ...listing.current,
          provider: saved.provider,
          model: saved.model,
          name: findModel(listing.providers, saved.provider, saved.model)?.name || saved.model,
          reasoningEffort: saved.reasoningEffort || '',
          reasoning: findModel(listing.providers, saved.provider, saved.model)?.reasoning || [],
        },
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      sendJson(response, 400, { ok: false, error: message })
    }
  }
}

/** Stream 24 kHz PCM16LE mono chunks from Xiaomi's SSE response. */
export function createTtsStreamHandler(config) {
  return async (request, response) => {
    if (request.method !== 'POST') return methodNotAllowed(response, 'POST')
    let started = false
    try {
      const body = await readJson(request)
      const tts = await readTtsConfig(config.dataDir)
      if (!tts.apiKey) throw new Error('还没有配置小米 MiMo TTS 的 API Key；先打开讲义里的“音色与接口”设置')
      const text = requiredText(body?.text, 'text', MAX_TTS_CHARS)
      const voice = optionalText(body?.voice, 'voice', 80) || tts.voice || DEFAULT_VOICE
      const baseURL = resolveTtsBaseURL(tts.apiKey, tts.baseURL)
      const controller = new AbortController()
      const abort = () => controller.abort()
      response.on('close', () => { if (!response.writableEnded) abort() })
      const upstream = await fetch(`${baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'api-key': tts.apiKey,
          authorization: `Bearer ${tts.apiKey}`,
          'content-type': 'application/json',
          accept: 'text/event-stream',
        },
        body: JSON.stringify({
          model: TTS_MODEL,
          messages: [
            { role: 'user', content: TTS_STYLE },
            { role: 'assistant', content: text },
          ],
          audio: { format: 'pcm16', voice },
          stream: true,
        }),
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
        'content-type': `audio/${TTS_AUDIO_FORMAT}`,
        'content-length': result.audio.length,
        'cache-control': 'private, max-age=86400',
        'x-tts-cached': result.cached ? '1' : '0',
        'x-tts-voice': encodeURIComponent(result.voice),
      })
      response.end(result.audio)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      sendJson(response, 400, { ok: false, error: message })
    }
  }
}

/** Register all lecture and TTS routes when a web server is available. */
export function registerLectureRoutes(ctx, config) {
  if (typeof ctx.inject !== 'function') return
  ctx.inject(['webServer'], (host) => {
    host.effect(() => {
      host.webServer.register({ kind: 'exact', path: LECTURE_ROUTE, handler: createLectureHandler(config) })
      host.webServer.register({ kind: 'exact', path: PROGRESS_ROUTE, handler: createLectureProgressHandler(config) })
      host.webServer.register({ kind: 'exact', path: GENERATE_ROUTE, handler: createLectureGenerateHandler(ctx, config) })
      host.webServer.register({ kind: 'exact', path: ASK_ROUTE, handler: createLectureAskHandler(ctx, config) })
      host.webServer.register({ kind: 'exact', path: MODEL_ROUTE, handler: createModelHandler(ctx, config) })
      host.webServer.register({ kind: 'exact', path: TTS_CONFIG_ROUTE, handler: createTtsConfigHandler(config) })
      host.webServer.register({ kind: 'exact', path: TTS_ROUTE, handler: createTtsHandler(config) })
      host.webServer.register({ kind: 'exact', path: TTS_STREAM_ROUTE, handler: createTtsStreamHandler(config) })
    })
  })
}
