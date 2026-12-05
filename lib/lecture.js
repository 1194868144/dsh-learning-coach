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
  appendLog,
  applyLearnedPoints,
  assertSubject,
  findLesson,
  markLessonDone,
  readPlan,
  savePlan,
  subjectDir,
  withLock,
} from './store.js'
import { normalizeFigure } from './figure.js'

export const LECTURE_ROUTE = '/dsh-learning-coach/api/lecture'
export const PROGRESS_ROUTE = '/dsh-learning-coach/api/lecture/progress'
export const GENERATE_ROUTE = '/dsh-learning-coach/api/lecture/generate'
/**
 * Write-back from the player: "this page finished, these points are covered".
 * It exists because lecture playback is the one place where learning happens
 * without a chat session, so no `learn_*` tool can run to record it.
 */
export const PLAY_ROUTE = '/dsh-learning-coach/api/lecture/play'
export const MODEL_ROUTE = '/dsh-learning-coach/api/lecture/model'
export const ASK_ROUTE = '/dsh-learning-coach/api/lecture/ask'
export const TTS_ROUTE = '/dsh-learning-coach/api/tts'
export const TTS_STREAM_ROUTE = '/dsh-learning-coach/api/tts/stream'
export const TTS_CONFIG_ROUTE = '/dsh-learning-coach/api/tts/config'
/** Slide images live under `<dataDir>/<subject>/media/`; this prefix route serves them. */
export const MEDIA_ROUTE = '/dsh-learning-coach/api/lecture/media'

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
/** Cache eviction: keep at most this many bytes on disk (LRU by mtime). */
const TTS_CACHE_MAX_BYTES = Number(process.env.LC_TTS_CACHE_MAX_BYTES) || 200 * 1024 * 1024
/** Run eviction at most once per write window, not on every TTS hit. */
const TTS_CACHE_EVICT_INTERVAL_MS = 60 * 1000
let lastTtsEviction = 0
const ttsEvictionLocks = new Set()

/**
 * Trim the TTS cache directory down to TTS_CACHE_MAX_BYTES, oldest first.
 * Safe to call concurrently: at most one pruning pass runs per directory.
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
      if (!entry.isFile()) continue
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
const PROGRESS_FILE = '.lecture-progress.json'
const PROGRESS_PHASES = new Set(['planning', 'writing', 'saving', 'done', 'error'])
/** Slide images are referenced as `media/<file>` and served from the subject's media dir. */
const MEDIA_DIR = 'media'
const MEDIA_SRC_PREFIX = 'media/'
const MEDIA_MAX_SRC = 300
const MAX_IMAGE_CALLOUTS = 20
/** Allowed image extensions → Content-Type for the static media route. */
const MEDIA_MIME = new Map([
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.webp', 'image/webp'],
  ['.gif', 'image/gif'],
])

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

/**
 * Validate a slide's optional `covers` list. Absent and empty both mean "this
 * page teaches no point" — a deck with more pages than points is normal
 * (intro / demo / wrap-up pages), so the player must never infer coverage from
 * page order.
 * @param {unknown} raw
 * @param {number} index
 */
function normalizeCovers(raw, index) {
  if (raw === undefined || raw === null) return []
  if (!Array.isArray(raw)) throw new Error(`slides[${index}].covers 必须是学习点编号数组`)
  const out = []
  for (const value of raw) {
    if (!Number.isInteger(value) || value < 1) {
      throw new Error(`slides[${index}].covers 里的 ${JSON.stringify(value)} 不是正整数`)
    }
    if (!out.includes(value)) out.push(value)
  }
  return out.sort((a, b) => a - b)
}

/** 0..1 relative coordinate; the board scales it to the rendered image box. */
function unitNumber(value, field) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1) {
    throw new Error(`${field} 必须是 0 到 1 之间的相对坐标`)
  }
  return value
}

/**
 * Validate one annotation drawn over a slide image. Coordinates are relative
 * (0..1) so the same callouts survive any rendered width.
 */
function normalizeCallout(raw, field) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error(`${field} 必须是对象`)
  const kind = typeof raw.kind === 'string' ? raw.kind.trim() : ''
  if (kind === 'circle') {
    const r = unitNumber(raw.r, `${field}.r`)
    if (r === 0) throw new Error(`${field}.r 必须大于 0`)
    return {
      kind,
      x: unitNumber(raw.x, `${field}.x`),
      y: unitNumber(raw.y, `${field}.y`),
      r,
    }
  }
  if (kind === 'arrow') {
    return {
      kind,
      x1: unitNumber(raw.x1, `${field}.x1`),
      y1: unitNumber(raw.y1, `${field}.y1`),
      x2: unitNumber(raw.x2, `${field}.x2`),
      y2: unitNumber(raw.y2, `${field}.y2`),
    }
  }
  if (kind === 'label') {
    return {
      kind,
      x: unitNumber(raw.x, `${field}.x`),
      y: unitNumber(raw.y, `${field}.y`),
      text: requiredText(raw.text, `${field}.text`, 120),
    }
  }
  throw new Error(`${field}.kind 只支持 circle / arrow / label`)
}

/** A slide image reference: `media/<file>` only, never outside the media dir. */
function normalizeMediaSrc(value, field = 'src') {
  if (typeof value !== 'string') throw new Error(`${field} 必须是字符串`)
  const src = value.trim()
  if (src === '') throw new Error(`${field} 不能为空`)
  if (src.length > MEDIA_MAX_SRC) throw new Error(`${field} 太长（最多 ${MEDIA_MAX_SRC} 字符）`)
  if (!src.startsWith(MEDIA_SRC_PREFIX)) throw new Error(`${field} 必须以 "${MEDIA_SRC_PREFIX}" 开头`)
  if (src.includes('..') || src.includes('\\') || src.includes('\0') || src.startsWith('/')) {
    throw new Error(`${field} 不能包含路径穿越或绝对路径`)
  }
  const segments = src.split('/')
  if (segments.some((segment) => segment === '' || segment === '.')) {
    throw new Error(`${field} 路径格式不正确`)
  }
  const ext = path.extname(src).toLowerCase()
  if (!MEDIA_MIME.has(ext)) throw new Error(`${field} 的扩展名只支持 .png/.jpg/.jpeg/.webp/.gif`)
  return src
}

/** Optional image block on a slide: src + caption/alt + callout annotations. */
function normalizeImage(raw, slideIndex) {
  if (raw === undefined || raw === null) return null
  const field = `slides[${slideIndex}].image`
  if (typeof raw !== 'object' || Array.isArray(raw)) throw new Error(`${field} 必须是对象`)
  const rawCallouts = raw.callouts === undefined || raw.callouts === null ? [] : raw.callouts
  if (!Array.isArray(rawCallouts)) throw new Error(`${field}.callouts 必须是数组`)
  if (rawCallouts.length > MAX_IMAGE_CALLOUTS) throw new Error(`${field}.callouts 最多 ${MAX_IMAGE_CALLOUTS} 个`)
  return {
    src: normalizeMediaSrc(raw.src, `${field}.src`),
    caption: optionalText(raw.caption, `${field}.caption`, 200),
    alt: optionalText(raw.alt, `${field}.alt`, 200),
    callouts: rawCallouts.map((item, i) => normalizeCallout(item, `${field}.callouts[${i}]`)),
  }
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

  // A figure is optional; when present it becomes a board node that animates
  // with the page. It carries its own narration slice when the coach wants the
  // voice to walk through the picture.
  const figure = raw.figure === undefined || raw.figure === null
    ? null
    : normalizeFigure(raw.figure, `slides[${index}].figure`)

  const narration = steps.length
    ? steps.map((step) => step.say).join('')
    : optionalText(raw.narration, `slides[${index}].narration`, MAX_TTS_CHARS) || (figure?.say ?? '')
  if (!narration) {
    throw new Error(`slides[${index}].narration 不能为空（有 figure 时也可以写在 figure.say 里）`)
  }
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
    // Optional: an image embedded in the page, plus relative-circle/arrow/label
    // annotations. Decks written before images existed simply have no key.
    image: normalizeImage(raw.image, index),
    practice: normalizePractice(raw.practice, index),
    covers: normalizeCovers(raw.covers, index),
    figure,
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

/**
 * Which lesson points a page at `pageIndex` has covered once it has played
 * through `ratio` of itself.
 *
 * Coverage must never depend on the model filling in `covers`: it did not, and
 * a lecture that taught a point must still move the plan. So we fall back to a
 * deterministic position map — the deck's pages are laid along the lesson's
 * points, and finishing page k of n covers the points up to k/n. A page that
 * declares `covers` still wins, because the author knows better which point it
 * actually taught.
 *
 * The map is monotonic and never covers a point before its page has been
 * reached, so a half-played lecture leaves the plan genuinely half-covered.
 *
 * @param {{slides: object[]}} deck
 * @param {number} totalPoints
 * @param {number} pageIndex 0-based
 * @param {number} ratio how much of this page has played, 0..1
 * @returns {number[]} 1-based point indexes
 */
export function pointsCoveredAt(deck, totalPoints, pageIndex, ratio) {
  const slides = deck?.slides ?? []
  if (slides.length === 0 || totalPoints <= 0) return []
  const declared = slides[pageIndex]?.covers
  if (Array.isArray(declared) && declared.length > 0) {
    return declared.filter((value) => Number.isInteger(value) && value >= 1 && value <= totalPoints)
  }
  // A page counts as taught only once it has played to the end; a page stopped
  // halfway is still being taught.
  const pagesDone = Math.min(slides.length, pageIndex + (ratio >= 0.999 ? 1 : 0))
  const covered = Math.round((pagesDone / slides.length) * totalPoints)
  const out = []
  for (let point = 1; point <= covered; point += 1) out.push(point)
  return out
}

export function lecturePath(dataDir, subject, lessonId) {
  return path.join(subjectDir(dataDir, subject), 'lectures', `${assertLessonId(lessonId)}.json`)
}

/** Absolute media directory for a subject: `<dataDir>/<subject>/media`. */
export function mediaDir(dataDir, subject) {
  return path.join(subjectDir(dataDir, subject), MEDIA_DIR)
}

/** Create the subject's media directory (idempotent) and return its path. */
export async function ensureMediaDir(dataDir, subject) {
  const dir = mediaDir(dataDir, subject)
  await fs.mkdir(dir, { recursive: true })
  return dir
}

/**
 * Absolute path of a `media/...` reference. The normalized src is re-joined
 * segment by segment and re-checked against the media dir, so even a crafted
 * deck cannot read outside it.
 */
export function mediaFilePath(dataDir, subject, src) {
  const clean = normalizeMediaSrc(src)
  const dir = mediaDir(dataDir, subject)
  const file = path.resolve(dir, ...clean.slice(MEDIA_SRC_PREFIX.length).split('/'))
  if (file !== dir && !file.startsWith(dir + path.sep)) throw new Error(`图片路径越界：${src}`)
  return file
}

/** Same-origin URL the board uses for `<img src>`. */
export function mediaUrl(subject, src) {
  const clean = normalizeMediaSrc(src)
  return `${MEDIA_ROUTE}?subject=${encodeURIComponent(assertSubject(subject))}&src=${encodeURIComponent(clean)}`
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
    const nowMs = Date.now()
    if (nowMs - lastTtsEviction >= TTS_CACHE_EVICT_INTERVAL_MS) {
      lastTtsEviction = nowMs
      pruneTtsCache(path.dirname(cacheFile)).catch(() => {
        // Best effort: a failing eviction must not break the lecture.
      })
    }
  }
  return { audio, cached: false, voice, baseURL, model: TTS_MODEL, format: TTS_AUDIO_FORMAT }
}

const generationLocks = new Map()

/* ---------- Carry-over from the previous lesson ---------- */

/** Character bigrams over stripped text, used as a cheap relevance signal. */
function bigrams(text) {
  const stripped = String(text || '').replace(/[\s\p{P}]/gu, '')
  const out = new Set()
  for (let index = 0; index < stripped.length - 1; index += 1) out.add(stripped.slice(index, index + 2))
  return out
}

/** What fraction of `target`'s bigrams show up in `source`. */
function overlapRatio(source, target) {
  const a = bigrams(source)
  const b = bigrams(target)
  if (b.size === 0) return 0
  let hits = 0
  for (const chunk of b) if (a.has(chunk)) hits += 1
  return hits / b.size
}

/**
 * Decide how much of the previous lesson to hand to the generator.
 *
 * Three tiers, chosen because literal overlap alone is useless here: two
 * consecutive lessons of the same stage share almost no vocabulary (s1-l1 on
 * array-vs-linked-list vs s1-l2 on stack-vs-queue overlap at 0.04), yet they
 * clearly need bridging. So the structural signal dominates.
 *
 * - none:     no previous deck, or nothing useful in it. Prompt unchanged.
 * - brief:    consecutive lessons (same or next stage). Just enough to open
 *             with a one-line bridge. This covers the user's normal case.
 * - detailed: on top of brief, the lessons also share vocabulary (>= 0.12
 *             overlap of next's points inside prev's). Carry the previous
 *             closing paragraph too — the syllabus is genuinely continuous.
 *
 * @param {{previousLesson: object, previousDeck: object|null, nextLesson: object}} input
 * @returns {{tier: 'none'|'brief'|'detailed', overlap: number, prompt: string}}
 */
export function relatedContext({ previousLesson, previousDeck, nextLesson }) {
  if (!previousDeck || !Array.isArray(previousDeck.slides) || previousDeck.slides.length === 0) {
    return { tier: 'none', overlap: 0, prompt: '' }
  }
  const prevPoints = Array.isArray(previousLesson?.points) ? previousLesson.points.join(' ') : ''
  const nextPoints = Array.isArray(nextLesson?.points) ? nextLesson.points.join(' ') : ''
  const overlap = overlapRatio(prevPoints, nextPoints)

  const sameStage = previousLesson?.id && nextLesson?.id && previousLesson.id.split('-')[0] === nextLesson.id.split('-')[0]
  if (!sameStage && overlap < 0.12) {
    // Different stages with no textual tie: bridging would be a guess.
    return { tier: 'none', overlap, prompt: '' }
  }

  // Build the carry-over block.
  const head = [
    `你刚刚讲完「${previousDeck.title || previousLesson?.title || previousLesson?.id}」（${previousLesson?.id}）。`,
    `学习点是：${(previousLesson?.points || []).map((text, index) => `${index + 1}. ${text}`).join('；')}`,
  ]
  const closing = previousDeck.slides.at(-1)
  const closingText = String(closing?.narration || closing?.body || '').replace(/\s+/g, ' ').trim().slice(0, 200)
  const tier = overlap >= 0.12 ? 'detailed' : 'brief'

  let prompt = [
    '',
    '【上一节衔接】',
    ...head,
    `请在这一节的开场页里用一两句话把话题接续上（例如"上节我们讲了 …，这一节我们把 … 往前推一步"）。`,
  ]
  if (tier === 'detailed' && closingText) {
    prompt.push(`上一节的收束是："${closingText}"——这一节可以从这里接起。`)
  }
  prompt.push('不要为了呼应而重复上一节已经讲过的内容，承接一句就够。')

  return { tier, overlap, prompt: prompt.join('\n') }
}

function generationPrompt(plan, lesson, related = '') {
  const points = Array.isArray(lesson.points) ? lesson.points : []
  return [
    '你是一位擅长把技术知识讲清楚的讲师。请为下面这个小节生成一份可在无限画布上逐步生长的 AI 发声讲义。',
    '',
    `科目：${plan.subject}`,
    `计划：${plan.title}`,
    `小节：${lesson.id} ${lesson.title}`,
    `小节目标：${lesson.outline || lesson.title}`,
    related ? related : '',
    `学习点：${points.length ? points.map((point, index) => `${index + 1}. ${point}`).join('；') : '由你根据小节目标拆分 5-7 个学习点'}`,
    `验收：${lesson.acceptance?.command || '无自动验收，用讲解、练习和口头验收'}`,
    '',
    '输出要求：',
    '- 只输出一个 JSON 对象，不要 Markdown 代码围栏，不要任何解释文字。',
    '- 顶层字段：title（讲义标题）、slides（6-10 页）。',
    '- 每页字段：id（s1、s2…）、kicker（短标签）、title、body（1-2 句摘要，段间用空行）、bullets（0-6 条短句，仅作结构备份）、code（可选，{lang,code}）、practice（可选，{question,options,answer,explanation}）、covers（可选，这一页真正讲到的学习点编号数组）、narration（60-180 字口语稿，纯文本，不要 Markdown，不要念代码符号）。',
    `- covers 要如实填写：上面「学习点」的第几个被这一页讲透了，就写对应编号，例如 [2]；开场图景、动手演示、收束总结这类不落在具体学习点上的页，covers 留空数组或不写。不要为了凑数把学习点平均摊到页上——页数与学习点数不一定相等，漏标会让学习进度记错。`,
    '- 一页只讲一个学习点；narration 既是耳机里听到的讲解，也是画布上的主文本，要写成完整、可读、能独立看懂的讲解，不要只写提纲。',
    '- body 和 bullets 只作导出/兼容备份，画布不展示；关键结论、关系、层级、因果都要讲进 narration。',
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

/** Read the model pinned for lecture generation. */
export async function readLectureModelConfig(dataDir) {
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
    if (error instanceof SyntaxError) throw new Error('讲义模型配置损坏，请重新选择模型')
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
  const saved = await readLectureModelConfig(config.dataDir)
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
  throw new Error('还没有选择讲义模型。请到「DSH 设置 → 学习面板设置 → 讲义模型」里选一个，或在 DSH 主对话里选好当前会话的默认模型')
}

function answerPrompt(plan, lesson, slide, slideIndex, total, question) {
  const steps = Array.isArray(slide.steps) ? slide.steps : []
  const recentSteps = steps.slice(-2)
  const stepText = recentSteps.length
    ? recentSteps.map((step, index) => `${steps.length - recentSteps.length + index + 1}. [${step.kind || 'explain'}] ${step.say || ''}`).join('\n')
    : '（这一页没有分步讲解）'
  const bullets = Array.isArray(slide.bullets) && slide.bullets.length
    ? slide.bullets.map((item) => `- ${item}`).join('\n')
    : '（无）'
  const code = slide.code?.code
    ? `\n当前页代码（${slide.code.lang || 'text'}）：\n${slide.code.code}`
    : ''
  const practice = slide.practice
    ? `\n这一页的练习：${slide.practice.question}\n选项：\n${slide.practice.options.map((item) => `- ${item}`).join('\n')}`
    : ''
  const pageBrief = String(slide.body || '').slice(0, 300)
  return [
    '你正在给一位学员上直播课。学员刚刚按下了“举手提问”，课已经暂停。',
    '你的回答会显示在课堂里的一个小答疑窗中，不会插入讲义。请直接解决他的疑惑，而不是复述这一页。',
    '',
    `科目：${plan.title}（${plan.subject}）`,
    `学习目标：${plan.goal?.summary || '未填写'}`,
    `当前小节：${lesson.id} ${lesson.title}`,
    `当前页：第 ${slideIndex + 1}/${total} 页 · ${slide.title}`,
    `页面摘要（只作背景，禁止整句复用）：${pageBrief}`,
    `最近两步讲解（只作背景，禁止整句复用）：\n${stepText}`,
    `这一页的要点（只作背景）：\n${bullets}`,
    code,
    practice,
    '',
    `学员的问题：${question}`,
    '',
    '回答要求：',
    '- 先直接回答，不要复述问题，不要客套；如果问题基于误解，先纠正误解。',
    '- summary 的第一句必须是结论，不要用“这一页/本页/讲义/老师”开头；第二句必须给出一个背景中没有的类比、反例或具体场景。',
    '- 背景资料只用来理解上下文，不是答案模板。summary 中连续照抄背景原文不得超过 12 个字。',
    '- 必须提供至少一个背景中没有的补充：类比、反例、对比、具体例子或可执行的调试步骤。',
    '- 如果问题就是“这一页在讲什么”，用 3 句话讲清主线，再给一个自测问题；不要逐句翻译讲义。',
    '- summary 是回答正文，2-4 句、最多 400 字，必须能独立读懂。',
    '- bullets 写 2-4 条关键点，每条不超过 60 字；不要把 summary 原样拆成句子。',
    '- code 只在确实需要示例时给出；不要用 Markdown 代码围栏。',
    '- highlight 从 summary、bullets 或 code 中逐字选一个最值得划重点的短语；没有就省略。',
    '- 如果问题超出当前页，先用当前页能理解的方式回答，再补一句接下来会在哪一页展开。',
    '- 只输出一个 JSON 对象，不要 Markdown，不要解释你的输出格式。',
    '',
    'JSON 结构：',
    '{"title":"回答标题（最多 24 字，不要照搬讲义页标题）","summary":"回答正文","bullets":["要点一","要点二"],"code":{"lang":"js","code":"..."},"highlight":"逐字短语"}',
  ].join('\n')
}

/** Normalize the short answer card returned by the Q&A model. */
export function normalizeLectureAnswer(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('答疑结果必须是对象')
  const title = requiredText(input.title, 'title', 80)
  const summary = requiredText(input.summary, 'summary', 1200)
  const bullets = input.bullets === undefined
    ? []
    : Array.isArray(input.bullets)
      ? input.bullets.map((item, index) => requiredText(item, `bullets[${index}]`, 240))
      : (() => { throw new Error('bullets 必须是数组') })()
  if (bullets.length > 4) throw new Error('bullets 最多 4 条')
  let code = null
  if (input.code !== undefined && input.code !== null && input.code !== '') {
    if (typeof input.code !== 'object' || Array.isArray(input.code)) throw new Error('code 必须是对象')
    code = {
      lang: optionalText(input.code.lang, 'code.lang', 24) || 'text',
      code: requiredText(input.code.code, 'code.code', 3000),
    }
  }
  let highlight = optionalText(input.highlight, 'highlight', 80)
  const haystack = [summary, ...bullets, code?.code || ''].join('\n')
  if (highlight && !haystack.includes(highlight)) highlight = ''
  return { title, summary, bullets, code, highlight }
}

function parseLectureAnswer(raw) {
  let text = String(raw || '').trim()
  if (text.startsWith('```')) text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start < 0 || end <= start) throw new Error('模型没有返回答疑 JSON')
  let parsed
  try {
    parsed = JSON.parse(text.slice(start, end + 1))
  } catch (error) {
    throw new Error(`模型返回的答疑 JSON 无法解析：${error instanceof Error ? error.message : String(error)}`)
  }
  return normalizeLectureAnswer(parsed?.answer && typeof parsed.answer === 'object' ? parsed.answer : parsed)
}

/**
 * Answer a question about the page that is currently being taught. The reply
 * is deliberately structured data for the small Q&A window, not Markdown and
 * not an extra board column; the student continues from the same playhead.
 */
export async function answerLectureQuestion(ctx, config, input) {
  const subject = assertSubject(input?.subject || '')
  const lessonId = assertLessonId(input?.lessonId || '')
  const slideIndex = Number(input?.slideIndex)
  if (!Number.isInteger(slideIndex) || slideIndex < 0) throw new Error('slideIndex 不正确')
  const question = requiredText(input?.question, 'question', 1000)
  const plan = await readPlan(config.dataDir, subject)
  if (!plan) throw new Error(`科目 "${subject}" 还没有计划；先 learn_plan_set`)
  const { lesson } = findLesson(plan, lessonId)
  const deck = await readLecture(config.dataDir, subject, lessonId)
  if (!deck) throw new Error('这一节还没有讲义；先生成讲义再提问')
  const slide = deck.slides[slideIndex]
  if (!slide) throw new Error('这一页不存在')
  const { llm, selection } = await resolveConfiguredModel(ctx, config)
  let raw = ''
  let failure = ''
  let reasoned = false
  const stream = llm.stream({
    provider: selection.provider,
    model: selection.model,
    reasoningEffort: selection.reasoningEffort,
    system: '你是课堂答疑老师，只输出严格 JSON；不要使用工具，不要输出 Markdown 代码围栏。',
    messages: [{
      role: 'user',
      content: userContent(answerPrompt(plan, lesson, slide, slideIndex, deck.slides.length, question)),
    }],
    temperature: 0.3,
    maxTokens: 3200,
    signal: AbortSignal.timeout(90_000),
  })
  for await (const chunk of stream) {
    if (chunk?.type === 'text-delta' && typeof chunk.text === 'string') raw += chunk.text
    if (chunk?.type === 'reasoning-delta') reasoned = true
    if (chunk?.type === 'finish' && chunk.reason?.kind === 'error') {
      failure = chunk.reason.failure?.message || chunk.reason.failure?.code || '模型调用失败'
    }
    if (chunk?.type === 'finish' && chunk.reason?.kind === 'max-tokens') {
      failure = '回答被推理长度截断了；换一个推理强度更低的模型，或再问得具体一点'
    }
    if (chunk?.type === 'finish' && chunk.reason?.kind === 'aborted') failure = '回答被中断了'
    if (chunk?.type === 'error') failure = chunk.error?.message || chunk.message || '模型调用失败'
  }
  if (!raw.trim()) {
    if (failure) throw new Error(`模型调用失败：${failure}`)
    if (reasoned) throw new Error('模型只返回了推理过程，没有给出回答；再问一次，或换一个模型')
    throw new Error('模型没有返回回答；请检查讲义模型是否可用')
  }
  if (failure) throw new Error(`模型调用失败：${failure}`)
  return parseLectureAnswer(raw)
}

function findModel(providers, provider, model) {
  return providers.find((item) => item.id === provider)?.models.find((item) => item.id === model) || null
}

/**
 * List providers and their models for the in-panel picker. Each model carries
 * the reasoning efforts advertised by its adapter, so the second select stays
 * in sync with the exact route.
 */
export async function listLectureModels(ctx, config) {
  const llm = getLlm(ctx)
  if (typeof llm.listProviders !== 'function' || typeof llm.listModels !== 'function') {
    throw new Error('当前 Host 没有提供模型目录，无法选择讲义模型')
  }
  const saved = await readLectureModelConfig(config.dataDir)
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
export async function saveLectureModelConfig(ctx, config, patch) {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) throw new Error('模型设置必须是对象')
  const llm = getLlm(ctx)
  const provider = requiredText(patch.provider, 'provider', 120)
  const model = requiredText(patch.model, 'model', 240)
  const reasoningEffort = optionalText(patch.reasoningEffort, 'reasoningEffort', 40)
  if (typeof llm.listProviders !== 'function' || typeof llm.listModels !== 'function') {
    throw new Error('当前 Host 没有提供模型目录，无法保存讲义模型')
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

  // Optional carry-over: when the caller names a lesson the learner just
  // finished, pull its deck and let relatedContext() decide how much context
  // to inject. Without a deck on disk it degrades to a plain generation.
  let relatedBlock = ''
  const fromLessonId = typeof input?.fromLessonId === 'string' ? input.fromLessonId.trim() : ''
  if (fromLessonId && fromLessonId !== lessonId) {
    const previousLesson = plan?.stages?.flatMap((stage) => stage.lessons)?.find((item) => item.id === fromLessonId) || null
    const previousDeck = await readLecture(config.dataDir, subject, fromLessonId)
    relatedBlock = relatedContext({ previousLesson, previousDeck, nextLesson: lesson }).prompt
  }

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
      messages: [{ role: 'user', content: userContent(generationPrompt(plan, lesson, relatedBlock)) }],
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
    // saveLecture normalizes once. Passing an already-normalized deck would
    // trip its empty `steps` guard, because normalization always adds steps.
    const plannedSlides = Array.isArray(candidate.slides) ? candidate.slides.length : 0
    await write('saving', { done: plannedSlides, total: plannedSlides, message: '正在保存讲义…' })
    const saved = await saveLecture(config.dataDir, candidate)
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

/** DSH request messages carry typed content blocks, not bare strings. */
function userContent(text) {
  return [{ type: 'text', text }]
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

/**
 * Static image route for slide images. GET/HEAD only, only the exact route
 * pathname, and every src must normalize to `media/...` — traversal attempts
 * are rejected before the filesystem is touched.
 */
export function createLectureMediaHandler(config) {
  return async (request, response) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') return methodNotAllowed(response, 'GET, HEAD')
    try {
      const url = new URL(request.url ?? MEDIA_ROUTE, 'http://localhost')
      if (url.pathname !== MEDIA_ROUTE) return sendJson(response, 404, { ok: false, error: 'Not found' })
      const subject = assertSubject(url.searchParams.get('subject') || '')
      const src = url.searchParams.get('src') ?? url.searchParams.get('path') ?? ''
      const file = mediaFilePath(config.dataDir, subject, src)
      const data = await fs.readFile(file)
      response.writeHead(200, {
        'content-type': MEDIA_MIME.get(path.extname(file).toLowerCase()) || 'application/octet-stream',
        'content-length': data.length,
        'cache-control': 'no-cache',
        'x-content-type-options': 'nosniff',
      })
      response.end(request.method === 'HEAD' ? undefined : data)
    } catch (error) {
      const missing = error?.code === 'ENOENT' || error?.code === 'EISDIR'
      const message = missing ? '图片不存在' : (error instanceof Error ? error.message : String(error))
      sendJson(response, missing ? 404 : 400, { ok: false, error: message })
    }
  }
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

/**
 * Record that a slide finished. The player posts `{subject, lessonId, points}`;
 * the handler marks those points learned and, when `done` is true and every
 * point is covered, marks the lesson done too.
 *
 * Refusing to complete a half-covered lesson is deliberate: the panel's percent
 * is a claim about what the learner actually heard, so a partial run must leave
 * it partial.
 */
export function createLecturePlayHandler(config) {
  return async (request, response) => {
    if (request.method !== 'POST') return methodNotAllowed(response, 'POST')
    try {
      const body = await readJson(request)
      const subject = assertSubject(body?.subject)
      const lessonId = assertLessonId(body?.lessonId)
      const explicitPoints = body?.points === undefined ? null : body.points
      if (explicitPoints !== null && !Array.isArray(explicitPoints)) throw new Error('points 必须是学习点编号数组')
      const lessonDone = body?.done === true
      const pageIndex = Number.isInteger(body?.pageIndex) ? body.pageIndex : null
      const pageRatio = Number.isFinite(body?.ratio) ? Math.max(0, Math.min(1, body.ratio)) : 0

      const result = await withLock(subject, async () => {
        const plan = await readPlan(config.dataDir, subject)
        if (!plan) throw new Error(`科目 "${subject}" 还没有计划；先 learn_plan_set`)
        const found = findLesson(plan, lessonId)

        // Coverage comes from the player's position by default, so a deck the
        // model never labeled still moves the plan. An explicit `points` list
        // overrides it (used by tests and by any future authoring tool).
        const points = explicitPoints ?? (pageIndex === null
          ? []
          : pointsCoveredAt(
              (await readLecture(config.dataDir, subject, lessonId)) ?? { slides: [] },
              found.lesson.points?.length ?? 0,
              pageIndex,
              pageRatio,
            ))

        const applied = points.length > 0 ? applyLearnedPoints(plan, lessonId, points) : null
        const finished = lessonDone ? markLessonDone(plan, lessonId) : null
        const lesson = finished?.lesson ?? applied?.lesson ?? findLesson(plan, lessonId).lesson

        const changed = Boolean(applied?.added.length) || Boolean(finished?.completed)
        if (changed) {
          plan.revision += 1
          plan.updatedAt = new Date().toISOString()
          await savePlan(config.dataDir, plan)
          await appendLog(config.dataDir, subject, {
            event: 'lecture_play',
            lessonId: lesson.id,
            points: applied?.added ?? [],
            learned: lesson.progress?.learnedPoints ?? [],
            completed: Boolean(finished?.completed),
          })
        }
        return {
          plan,
          changed,
          learned: lesson.progress?.learnedPoints ?? [],
          totalPoints: lesson.points?.length ?? 0,
          completed: lesson.status === 'done',
          revision: plan.revision,
          unknown: applied?.unknown ?? [],
          coveredPoints: points,
        }
      })

      sendJson(response, 200, {
        ok: true,
        changed: result.changed,
        lessonId,
        learned: result.learned,
        totalPoints: result.totalPoints,
        completed: result.completed,
        revision: result.revision,
        unknown: result.unknown,
        coveredPoints: result.coveredPoints,
      })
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

export function createModelHandler(ctx, config) {
  return async (request, response) => {
    try {
      if (request.method === 'GET') {
        sendJson(response, 200, await listLectureModels(ctx, config))
        return
      }
      if (request.method !== 'POST') return methodNotAllowed(response, 'GET, POST')
      const saved = await saveLectureModelConfig(ctx, config, await readJson(request))
      const listing = await listLectureModels(ctx, config)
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

export function createLectureAskHandler(ctx, config) {
  return async (request, response) => {
    if (request.method !== 'POST') return methodNotAllowed(response, 'POST')
    try {
      const answer = await answerLectureQuestion(ctx, config, await readJson(request))
      sendJson(response, 200, { ok: true, answer })
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      sendJson(response, Number(error?.status) || 400, { ok: false, error: message })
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
      // Prefix route: serves slide images from <dataDir>/<subject>/media/.
      host.webServer.register({ kind: 'prefix', path: MEDIA_ROUTE, handler: createLectureMediaHandler(config) })
      host.webServer.register({ kind: 'exact', path: LECTURE_ROUTE, handler: createLectureHandler(config) })
      host.webServer.register({ kind: 'exact', path: PROGRESS_ROUTE, handler: createLectureProgressHandler(config) })
      host.webServer.register({ kind: 'exact', path: GENERATE_ROUTE, handler: createLectureGenerateHandler(ctx, config) })
      host.webServer.register({ kind: 'exact', path: PLAY_ROUTE, handler: createLecturePlayHandler(config) })
      host.webServer.register({ kind: 'exact', path: MODEL_ROUTE, handler: createModelHandler(ctx, config) })
      host.webServer.register({ kind: 'exact', path: ASK_ROUTE, handler: createLectureAskHandler(ctx, config) })
      host.webServer.register({ kind: 'exact', path: TTS_CONFIG_ROUTE, handler: createTtsConfigHandler(config) })
      host.webServer.register({ kind: 'exact', path: TTS_ROUTE, handler: createTtsHandler(config) })
      host.webServer.register({ kind: 'exact', path: TTS_STREAM_ROUTE, handler: createTtsStreamHandler(config) })
    })
  })
}
