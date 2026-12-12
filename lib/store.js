/**
 * Per-subject plan store for `dsh-learning-coach`.
 *
 * On-disk layout below `dataDir`:
 *   <subject>/plan.json   source of truth
 *   <subject>/plan.md     generated human-readable view
 *   <subject>/log.jsonl   append-only event log
 *   <subject>/exercises/  practice files written by the coach agent
 *
 * @module dsh-learning-coach/store
 */

import { createHash, randomBytes } from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { StringDecoder } from 'node:string_decoder'

import { commandAllowed } from './verify.js'

/** Subject directory names are lowercase slugs so they stay portable. */
export const SUBJECT_RE = /^[a-z0-9][a-z0-9-]{0,39}$/
/** Stage and lesson ids share one conservative identifier alphabet. */
export const LESSON_ID_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/

const MAX_STAGES = 20
const MAX_LESSONS = 60
const MAX_LESSONS_PER_STAGE = 30
const LOG_KINDS = new Set(['note', 'mistake', 'blocker', 'idea'])
/** Closed vocabulary for mistake attribution; keeps the panel groupable. */
export const ERROR_TYPES = Object.freeze(['concept', 'method', 'practice', 'attention', 'environment'])

/** One lesson is taught as 4-8 independently checkable learning points. */
export const MIN_POINTS = 4
export const MAX_POINTS = 8
/** Extra material a user may ask for after the core points are covered. */
export const MAX_EXTENSIONS = 2

/** Serialize mutations per subject without keeping a lock after a failure. */
const queues = new Map()
/** Pending waiter count, used only to release an idle queue. */
const queuePending = new Map()

/**
 * Run `fn` after all previously queued work for `key` settles.
 * A settled queue is removed so a long-lived process cannot accumulate one
 * entry per subject forever.
 * @template T
 * @param {string} key
 * @param {() => Promise<T>} fn
 * @returns {Promise<T>}
 */
export function withLock(key, fn) {
  const previous = queues.get(key) ?? Promise.resolve()
  const next = previous.then(fn, fn)
  const tail = next.catch(() => {})
  queues.set(key, tail)
  queuePending.set(key, (queuePending.get(key) ?? 0) + 1)
  tail.then(() => {
    const left = (queuePending.get(key) ?? 1) - 1
    if (left <= 0) {
      queuePending.delete(key)
      if (queues.get(key) === tail) queues.delete(key)
    } else {
      queuePending.set(key, left)
    }
  })
  return next
}

/** Introspection for tests: a well-behaved queue map is empty at idle. */
export function lockQueueSize() {
  return queues.size
}

/**
 * Resolve the data directory once per plugin instance.
 * @param {string} dataDir
 * @returns {string}
 */
export function resolveDataDir(dataDir) {
  return path.resolve(String(dataDir))
}

/**
 * Validate a subject slug.
 * @param {unknown} subject
 * @returns {string}
 */
export function assertSubject(subject) {
  if (typeof subject !== 'string' || !SUBJECT_RE.test(subject)) {
    throw new Error('subject 必须是小写英文/数字/连字符组成的科目名，例如 "vue" 或 "java-web"')
  }
  return subject
}

/**
 * Absolute subject directory, guaranteed to stay below `dataDir`.
 * @param {string} dataDir
 * @param {string} subject
 * @returns {string}
 */
export function subjectDir(dataDir, subject) {
  const base = path.resolve(dataDir)
  const dir = path.resolve(base, assertSubject(subject))
  if (dir !== base && !dir.startsWith(base + path.sep)) {
    throw new Error(`科目目录越界：${dir}`)
  }
  return dir
}

/** @param {string} dataDir @param {string} subject */
export function planPath(dataDir, subject) {
  return path.join(subjectDir(dataDir, subject), 'plan.json')
}

/** @param {string} dataDir @param {string} subject */
export function planMarkdownPath(dataDir, subject) {
  return path.join(subjectDir(dataDir, subject), 'plan.md')
}

/** @param {string} dataDir @param {string} subject */
export function logPath(dataDir, subject) {
  return path.join(subjectDir(dataDir, subject), 'log.jsonl')
}

/** Pending probe results for a subject that does not have a plan yet. */
export function probePath(dataDir, subject) {
  return path.join(subjectDir(dataDir, subject), 'probe.json')
}

/**
 * Resolve an accepted command working directory below the subject directory.
 * @param {string} dataDir
 * @param {string} subject
 * @param {string} relative
 * @returns {string}
 */
export function resolveInsideSubject(dataDir, subject, relative) {
  // A Windows drive path is absolute on win32 but just a strange directory
  // name on POSIX, where it would silently land inside the subject instead of
  // being rejected. Check the syntax on every platform.
  if (/^[A-Za-z]:/.test(relative)) {
    throw new Error(`验收目录越界（不能使用盘符路径）：${relative}`)
  }
  const base = subjectDir(dataDir, subject)
  const resolved = path.resolve(base, relative)
  if (resolved !== base && !resolved.startsWith(base + path.sep)) {
    throw new Error(`验收目录越界：${relative}`)
  }
  return resolved
}

/**
 * Read and parse a subject plan, returning null when it does not exist.
 * @param {string} dataDir
 * @param {string} subject
 * @returns {Promise<object | null>}
 */
export async function readPlan(dataDir, subject) {
  const file = planPath(dataDir, subject)
  let raw
  try {
    raw = await fs.readFile(file, 'utf8')
  } catch (error) {
    if (error && error.code === 'ENOENT') return null
    throw error
  }
  try {
    return JSON.parse(raw)
  } catch (error) {
    throw new Error(`计划文件不是合法 JSON：${file}（${error.message}）`)
  }
}

/**
 * Read a pending probe for a subject without a plan.
 * @param {string} dataDir
 * @param {string} subject
 * @returns {Promise<object | null>}
 */
export async function readProbe(dataDir, subject) {
  let raw
  try {
    raw = await fs.readFile(probePath(dataDir, subject), 'utf8')
  } catch (error) {
    if (error && error.code === 'ENOENT') return null
    throw error
  }
  try {
    return normalizeBaseline(JSON.parse(raw), 'probe')
  } catch (error) {
    throw new Error(`起点探测文件不合法：${probePath(dataDir, subject)}（${error.message}）`)
  }
}

/**
 * Store a probe until `learn_plan_set` folds it into `goal.baseline`.
 * @param {string} dataDir
 * @param {string} subject
 * @param {object} baseline
 */
export async function writeProbe(dataDir, subject, baseline) {
  const dir = subjectDir(dataDir, subject)
  await fs.mkdir(dir, { recursive: true })
  await writeFileAtomic(probePath(dataDir, subject), `${JSON.stringify(baseline, null, 2)}\n`)
}

/** Remove the pending probe after it has been folded into a plan. */
export async function clearProbe(dataDir, subject) {
  await fs.rm(probePath(dataDir, subject), { force: true })
}

/** Researched sources for a subject: what the course is actually based on. */
export function researchPath(dataDir, subject) {
  return path.join(subjectDir(dataDir, subject), 'research.json')
}

export const MAX_RESEARCH_QUERIES = 40
export const MAX_RESEARCH_FINDINGS = 200
const MAX_RESEARCH_QUERY = 300
const MAX_RESEARCH_QUESTION = 300
const MAX_RESEARCH_TITLE = 300
const MAX_RESEARCH_URL = 500
const MAX_RESEARCH_NOTE = 600

/**
 * Normalize one researched source. `url` is optional because a course may be
 * based on a book or a local doc set; `title` is not, because an entry nobody
 * can name is useless when the plan points at it.
 * @param {unknown} raw
 * @param {number} index
 */
function normalizeResearchFinding(raw, index) {
  const field = `findings[${index}]`
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error(`${field} 必须是对象`)
  return {
    question: optionalText(raw.question, `${field}.question`, MAX_RESEARCH_QUESTION) || '',
    title: text(raw.title, `${field}.title`, 1, MAX_RESEARCH_TITLE),
    url: optionalText(raw.url, `${field}.url`, MAX_RESEARCH_URL) || '',
    note: optionalText(raw.note, `${field}.note`, MAX_RESEARCH_NOTE) || '',
  }
}

/**
 * Normalize the whole research file, dropping duplicate (url, title) pairs so a
 * second `learn_research` call merges instead of duplicating.
 * @param {string} subject
 * @param {object} input
 * @param {object | null} previous
 */
export function normalizeResearch(subject, input, previous) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('调研结果必须是对象')
  const queries = input.queries === undefined
    ? []
    : Array.isArray(input.queries)
      ? input.queries.map((item, index) => text(item, `queries[${index}]`, 1, MAX_RESEARCH_QUERY))
      : (() => { throw new Error('queries 必须是字符串数组') })()
  const findings = input.findings === undefined
    ? []
    : Array.isArray(input.findings)
      ? input.findings.map((item, index) => normalizeResearchFinding(item, index))
      : (() => { throw new Error('findings 必须是数组') })()
  // Later entries enrich earlier ones rather than being dropped: a second
  // search often adds the note or the question that was missing the first time.
  const merged = []
  const byKey = new Map()
  for (const finding of [...(Array.isArray(previous?.findings) ? previous.findings : []), ...findings]) {
    const key = `${finding.url || ''}\u0000${finding.title}`
    const existing = byKey.get(key)
    if (existing) {
      if (!existing.question && finding.question) existing.question = finding.question
      if (!existing.note && finding.note) existing.note = finding.note
      continue
    }
    const entry = {
      at: finding.at || new Date().toISOString(),
      question: finding.question || '',
      title: finding.title,
      url: finding.url || '',
      note: finding.note || '',
    }
    byKey.set(key, entry)
    merged.push(entry)
  }
  if (merged.length > MAX_RESEARCH_FINDINGS) {
    throw new Error(`findings 合并后超过 ${MAX_RESEARCH_FINDINGS} 条；先清理 research.json 再继续`)
  }
  const queryList = []
  for (const query of [...(Array.isArray(previous?.queries) ? previous.queries : []), ...queries]) {
    if (!queryList.includes(query)) queryList.push(query)
  }
  return {
    kind: 'learning-coach-research',
    version: 1,
    subject,
    updatedAt: new Date().toISOString(),
    queries: queryList.slice(-MAX_RESEARCH_QUERIES),
    findings: merged.map((finding, index) => ({ id: `f${index + 1}`, ...finding })),
  }
}

/**
 * Read the research file, returning null when nothing has been researched yet.
 * @param {string} dataDir
 * @param {string} subject
 * @returns {Promise<object | null>}
 */
export async function readResearch(dataDir, subject) {
  let raw
  try {
    raw = await fs.readFile(researchPath(dataDir, subject), 'utf8')
  } catch (error) {
    if (error && error.code === 'ENOENT') return null
    throw error
  }
  try {
    const parsed = JSON.parse(raw)
    return { ...parsed, findings: Array.isArray(parsed.findings) ? parsed.findings : [], queries: Array.isArray(parsed.queries) ? parsed.queries : [] }
  } catch (error) {
    throw new Error(`调研文件不是合法 JSON：${researchPath(dataDir, subject)}（${error.message}）`)
  }
}

/**
 * Merge findings into `research.json` and return the saved record.
 * @param {string} dataDir
 * @param {string} subject
 * @param {object} input
 */
export async function saveResearch(dataDir, subject, input) {
  const previous = await readResearch(dataDir, subject)
  const research = normalizeResearch(subject, input, previous)
  const dir = subjectDir(dataDir, subject)
  await fs.mkdir(dir, { recursive: true })
  await writeFileAtomic(researchPath(dataDir, subject), `${JSON.stringify(research, null, 2)}\n`)
  return research
}

/**
 * How many of a lesson's declared sources actually come from the research file.
 * Used only for a warning: a plan may cite a book or a page the coach already
 * knows, so an unmatched link is not an error.
 * @param {object | null} research
 * @param {string[]} sources
 */
export function countResearchedSources(research, sources) {
  if (!Array.isArray(sources) || sources.length === 0) return { total: 0, matched: 0 }
  const haystack = (Array.isArray(research?.findings) ? research.findings : [])
    .map((finding) => `${finding.url || ''}\n${finding.title || ''}`)
    .join('\n')
  let matched = 0
  for (const source of sources) {
    if (!source) continue
    if (haystack.includes(source)) {
      matched += 1
      continue
    }
    // Sources are usually written as "标题 · 链接" or "标题（url）"; match on the
    // URL when it appears anywhere in the research file.
    const url = String(source).match(/https?:\/\/[^\s)）]+/)?.[0]
    if (url && haystack.includes(url)) matched += 1
  }
  return { total: sources.length, matched }
}

/**
 * Atomically replace a file in place.
 * @param {string} file
 * @param {string} content
 */
export async function writeFileAtomic(file, content) {
  const suffix = `${process.pid}.${randomBytes(4).toString('hex')}.tmp`
  const temporary = `${file}.${suffix}`
  try {
    await fs.writeFile(temporary, content, 'utf8')
    await fs.rename(temporary, file)
  } catch (error) {
    await fs.rm(temporary, { force: true }).catch(() => {})
    throw error
  }
}

/**
 * Persist `plan.json` and regenerate `plan.md`.
 * @param {string} dataDir
 * @param {object} plan
 */
export async function savePlan(dataDir, plan) {
  const dir = subjectDir(dataDir, plan.subject)
  await fs.mkdir(dir, { recursive: true })
  await writeFileAtomic(planPath(dataDir, plan.subject), `${JSON.stringify(plan, null, 2)}\n`)
  await writeFileAtomic(planMarkdownPath(dataDir, plan.subject), renderPlanMarkdown(plan))
}

/**
 * Append one JSON line to the subject log.
 * @param {string} dataDir
 * @param {string} subject
 * @param {Record<string, unknown>} entry
 */
export async function appendLog(dataDir, subject, entry) {
  const dir = subjectDir(dataDir, subject)
  await fs.mkdir(dir, { recursive: true })
  const line = `${JSON.stringify({ ts: new Date().toISOString(), subject, ...entry })}\n`
  await fs.appendFile(logPath(dataDir, subject), line, 'utf8')
}

/**
 * Read the last `limit` parseable log entries.
 * @param {string} dataDir
 * @param {string} subject
 * @param {number} limit
 * @returns {Promise<object[]>}
 */
export async function readLogTail(dataDir, subject, limit = 8) {
  const file = logPath(dataDir, subject)
  let handle
  try {
    handle = await fs.open(file, 'r')
  } catch (error) {
    if (error && error.code === 'ENOENT') return []
    throw error
  }
  try {
    const stat = await handle.stat()
    const size = stat.size
    if (size === 0) return []
    const wanted = Math.max(limit, 1)
    const chunkSize = 8192
    let cursor = size
    let buffer = ''
    const entries = []
    // Read backwards in chunks. Even a multi-MB log costs only a few KB of
    // I/O for the few entries the overview actually renders.
    while (cursor > 0 && entries.length < wanted) {
      const readSize = Math.min(chunkSize, cursor)
      cursor -= readSize
      const buf = Buffer.alloc(readSize)
      await handle.read(buf, 0, readSize, cursor)
      buffer = buf.toString('utf8') + buffer
      const lines = buffer.split(/\r?\n/)
      buffer = lines.shift() ?? ''
      for (let index = lines.length - 1; index >= 0 && entries.length < wanted; index -= 1) {
        const line = lines[index].trim()
        if (line === '') continue
        try {
          const parsed = JSON.parse(line)
          if (parsed && typeof parsed === 'object') entries.push(parsed)
        } catch {
          // A torn line from a crash must not hide earlier entries.
        }
      }
    }
    // Cursor hit 0: the buffer holds the (possibly torn) first line.
    if (entries.length < wanted && buffer.trim() !== '') {
      try {
        const parsed = JSON.parse(buffer.trim())
        if (parsed && typeof parsed === 'object') entries.push(parsed)
      } catch { /* ignore torn first line */ }
    }
    entries.reverse()
    return entries
  } finally {
    await handle.close()
  }
}

/**
 * Scan the full subject log and return every parseable mistake record in
 * chronological order so older mistakes are never truncated by tail limits.
 * @param {string} dataDir
 * @param {string} subject
 * @returns {Promise<object[]>}
 */
export async function readLogMistakes(dataDir, subject) {
  const file = logPath(dataDir, subject)
  let handle
  try {
    handle = await fs.open(file, 'r')
  } catch (error) {
    if (error && error.code === 'ENOENT') return []
    throw error
  }
  try {
    const stat = await handle.stat()
    if (stat.size === 0) return []
    const chunkSize = 65536
    const decoder = new StringDecoder('utf8')
    let position = 0
    let buffer = ''
    const mistakes = []
    const pushIfMistake = (rawLine) => {
      const line = rawLine.trim()
      if (line === '') return
      try {
        const parsed = JSON.parse(line)
        if (parsed && typeof parsed === 'object' && (parsed.event === 'mistake' || parsed.kind === 'mistake')) {
          mistakes.push(parsed)
        }
      } catch {
        // Ignore torn lines from crashes so earlier mistakes stay readable.
      }
    }
    while (position < stat.size) {
      const readSize = Math.min(chunkSize, stat.size - position)
      const buf = Buffer.alloc(readSize)
      await handle.read(buf, 0, readSize, position)
      position += readSize
      buffer += decoder.write(buf)
      const lines = buffer.split(/\r?\n/)
      buffer = lines.pop() ?? ''
      for (const rawLine of lines) pushIfMistake(rawLine)
    }
    buffer += decoder.end()
    if (buffer !== '') pushIfMistake(buffer)
    return mistakes
  } finally {
    await handle.close()
  }
}

/**
 * List every subject directory that contains a readable plan.
 * @param {string} dataDir
 * @returns {Promise<Array<{subject: string, plan: object | null, error?: string}>>}
 */
export async function listSubjects(dataDir) {
  let names
  try {
    names = await fs.readdir(resolveDataDir(dataDir), { withFileTypes: true })
  } catch (error) {
    if (error && error.code === 'ENOENT') return []
    throw error
  }
  const out = []
  for (const entry of names) {
    if (!entry.isDirectory() || !SUBJECT_RE.test(entry.name)) continue
    try {
      const plan = await readPlan(dataDir, entry.name)
      if (plan) out.push({ subject: entry.name, plan })
    } catch (error) {
      out.push({ subject: entry.name, plan: null, error: error.message })
    }
  }
  out.sort((a, b) => a.subject.localeCompare(b.subject))
  return out
}

/** @param {object} plan */
export function allLessons(plan) {
  const out = []
  for (const stage of plan.stages) {
    for (const lesson of stage.lessons) out.push({ stage, lesson })
  }
  return out
}

/**
 * Locate one lesson by id.
 * @param {object} plan
 * @param {string | undefined} lessonId
 * @returns {{stage: object, lesson: object} | null}
 */
export function findLesson(plan, lessonId) {
  if (lessonId === undefined || lessonId === '') return currentLesson(plan)
  const found = allLessons(plan).find(({ lesson }) => lesson.id === lessonId)
  if (!found) throw new Error(`计划里没有小节 "${lessonId}"`)
  return found
}

/**
 * The lesson right after `lessonId` in plan order (stage-major, then lesson
 * order within the stage), or null when it is the last one. Tiers aren't
 * crossed arbitrarily: the lecture "next" means the next thing the plan
 * actually intends to teach.
 * @param {object} plan
 * @param {string} lessonId
 */
export function nextLessonOf(plan, lessonId) {
  const lessons = allLessons(plan)
  const index = lessons.findIndex(({ lesson }) => lesson.id === lessonId)
  if (index < 0 || index + 1 >= lessons.length) return null
  return lessons[index + 1]
}

/** @param {object} plan */
export function currentLesson(plan) {
  const found = allLessons(plan).find(({ lesson }) => lesson.status === 'todo')
  return found ?? null
}

/** @param {object} plan */
export function progress(plan) {
  const lessons = allLessons(plan).map(({ lesson }) => lesson)
  const total = lessons.length
  const done = lessons.filter((lesson) => lesson.status === 'done').length
  const skipped = lessons.filter((lesson) => lesson.status === 'skipped').length
  // Point coverage is the honest measure of "how much of this plan have I
  // actually heard". Counting only finished lessons showed 0% for a learner who
  // was three points into lesson one, which reads as "nothing is being saved".
  const pointsTotal = lessons.reduce((sum, lesson) => sum + (lesson.points?.length ?? 0), 0)
  // A finished or skipped lesson counts as fully covered even if its points
  // were never ticked (oral acceptance, skipped material). Otherwise a plan
  // where every lesson is done would still read a low percentage.
  const pointsLearned = lessons.reduce((sum, lesson) => {
    const total = lesson.points?.length ?? 0
    if (lesson.status === 'done' || lesson.status === 'skipped') return sum + total
    return sum + (lesson.progress?.learnedPoints?.length ?? 0)
  }, 0)
  return {
    total,
    done,
    skipped,
    remaining: total - done - skipped,
    pointsTotal,
    pointsLearned,
    percent: pointsTotal > 0
      ? Math.round((pointsLearned / pointsTotal) * 100)
      : (total > 0 ? Math.round(((done + skipped) / total) * 100) : 0),
  }
}

/**
 * Stable fingerprint of everything that makes a lesson's acceptance meaningful.
 * Editing any of these fields invalidates an earlier verification.
 * @param {object} lesson
 */
export function structureKey(lesson) {
  const payload = JSON.stringify({
    title: lesson.title,
    outline: lesson.outline ?? '',
    points: lesson.points ?? [],
    acceptance: lesson.acceptance
      ? {
          command: lesson.acceptance.command,
          cwd: lesson.acceptance.cwd ?? '',
          timeoutMs: lesson.acceptance.timeoutMs ?? null,
          selfTest: lesson.acceptance.selfTest?.command ?? '',
          selfTestCwd: lesson.acceptance.selfTest?.cwd ?? '',
        }
      : null,
  })
  return createHash('sha1').update(payload).digest('hex')
}

/** @param {unknown} value */
function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** @param {unknown} value @param {string} field @param {number} min @param {number} max */
function text(value, field, min, max) {
  if (typeof value !== 'string') throw new Error(`${field} 必须是字符串`)
  const trimmed = value.trim()
  if (trimmed.length < min) throw new Error(`${field} 不能为空`)
  if (trimmed.length > max) throw new Error(`${field} 太长（最多 ${max} 字符）`)
  return trimmed
}

/** @param {unknown} value @param {string} field @param {number} max */
function optionalText(value, field, max) {
  if (value === undefined || value === null || value === '') return undefined
  return text(value, field, 1, max)
}

/** @param {unknown} value @param {string} field */
function idText(value, field) {
  if (typeof value !== 'string' || !LESSON_ID_RE.test(value)) {
    throw new Error(`${field} 必须是 1-64 位字母/数字/下划线/连字符，且以字母或数字开头`)
  }
  return value
}

/** A prerequisite reference is "lesson", "subject/lesson" or an object with a point list. */
export const PREREQ_ID_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}(\/[A-Za-z0-9][A-Za-z0-9_-]{0,63})?$/
const MAX_PREREQS = 12

/**
 * Validate one lesson's prerequisite list.
 *
 * External subjects are written as `subject/lesson`; plain `lesson` ids are
 * resolved against the current plan when the graph is built. An id that is not
 * in the plan is NOT an error: it becomes an external node carrying the
 * "learn this first" signal, which is the whole point of the feature.
 *
 * @param {unknown} raw
 * @param {string} field the owning lesson id (used for self-reference checks)
 */
export function normalizePrerequisites(raw, field) {
  if (raw === undefined || raw === null) return []
  if (!Array.isArray(raw)) throw new Error(`${field} prerequisites 必须是数组`)
  if (raw.length > MAX_PREREQS) throw new Error(`${field} prerequisites 最多 ${MAX_PREREQS} 项`)
  const out = raw.map((item, index) => {
    const where = `${field} prerequisites[${index}]`
    if (typeof item === 'string') {
      const id = item.trim()
      if (!PREREQ_ID_RE.test(id)) {
        throw new Error(`${where} 必须是 lessonId 或 subject/lessonId`)
      }
      return id
    }
    if (isPlainObject(item)) {
      const id = text(item.id, `${where}.id`, 1, 200).trim()
      if (!PREREQ_ID_RE.test(id)) throw new Error(`${where}.id 必须是 lessonId 或 subject/lessonId`)
      const points = Array.isArray(item.points)
        ? [...new Set(item.points.filter((n) => Number.isInteger(n) && n > 0 && n <= MAX_POINTS))]
            .sort((a, b) => a - b)
        : []
      return points.length > 0 ? { id, points } : id
    }
    throw new Error(`${where} 必须是字符串或 {id, points} 对象`)
  })
  const seen = new Set()
  for (const item of out) {
    const id = typeof item === 'string' ? item : item.id
    if (id === field) throw new Error(`${field} 不能依赖自己`)
    if (seen.has(id)) throw new Error(`${field} prerequisites 重复： ${id}`)
    seen.add(id)
  }
  return out
}

/** @param {unknown} value @param {string} field @param {number} maxItems @param {number} maxChars */
function stringArray(value, field, maxItems, maxChars) {
  if (value === undefined || value === null) return []
  if (!Array.isArray(value)) throw new Error(`${field} 必须是字符串数组`)
  if (value.length > maxItems) throw new Error(`${field} 最多 ${maxItems} 项`)
  return value.map((item, index) => text(item, `${field}[${index}]`, 1, maxChars))
}

/** @param {string} value @param {string} field */
function normalizeRelativeCwd(value, field) {
  const cwd = text(value, field, 1, 300).replace(/\\/g, '/')
  if (path.isAbsolute(cwd) || /^[A-Za-z]:/.test(cwd)) throw new Error(`${field} 必须是相对科目目录的路径`)
  if (cwd.split('/').some((part) => part === '..')) throw new Error(`${field} 不能包含 ".."`)
  return cwd
}

/** @param {unknown} raw @param {string} field */
function normalizeSelfTest(raw, field) {
  if (!isPlainObject(raw)) throw new Error(`${field} 必须是对象`)
  const command = text(raw.command, `${field}.command`, 1, 1000)
  const verdict = commandAllowed(command)
  if (!verdict.ok) throw new Error(`${field}.command 不合法：${verdict.reason}`)
  const out = { command }
  if (raw.cwd !== undefined && raw.cwd !== null && raw.cwd !== '') {
    out.cwd = normalizeRelativeCwd(raw.cwd, `${field}.cwd`)
  }
  if (raw.timeoutMs !== undefined && raw.timeoutMs !== null) {
    if (!Number.isInteger(raw.timeoutMs)) throw new Error(`${field}.timeoutMs 必须是整数毫秒`)
    if (raw.timeoutMs < 1000 || raw.timeoutMs > 600_000) throw new Error(`${field}.timeoutMs 必须在 1000-600000 之间`)
    out.timeoutMs = raw.timeoutMs
  }
  return out
}

/**
 * Shape of the parts of a lesson that decide whether it counts as "untouched".
 * `selfTest` is deliberately excluded: v0.1 plans predate it, and a plan edit
 * that leaves a legacy lesson exactly as it was must not be blocked.
 * @param {object} lesson
 */
function lessonCoreShape(lesson) {
  const acceptance = lesson.acceptance
  return JSON.stringify({
    title: lesson.title ?? null,
    outline: lesson.outline ?? null,
    points: lesson.points ?? null,
    sources: lesson.sources ?? null,
    acceptance: acceptance
      ? JSON.stringify({
          command: typeof acceptance.command === 'string' ? acceptance.command.trim() : acceptance.command ?? null,
          cwd: acceptance.cwd ?? null,
          timeoutMs: acceptance.timeoutMs ?? null,
        })
      : null,
  })
}

/**
 * A legacy lesson (scripted acceptance, no self-test) may be resubmitted as-is.
 * Any real edit to that lesson requires a self-test, because that is exactly
 * when the checker needs proving.
 * @param {object} lesson
 * @param {object | undefined} previousLesson
 */
export function legacyAcceptanceExempt(lesson, previousLesson) {
  if (!previousLesson?.acceptance || previousLesson.acceptance.selfTest) return false
  if (lesson.acceptance?.selfTest) return false
  return lessonCoreShape(lesson) === lessonCoreShape(previousLesson)
}

/**
 * Validate and normalize one acceptance block.
 * `selfTest` proves the checker itself is sane (reference passes, wrong code fails).
 * @param {unknown} raw
 * @param {string} field
 * @param {{ allowMissingSelfTest?: boolean }} [options]
 */
function normalizeAcceptance(raw, field, options = {}) {
  if (!isPlainObject(raw)) throw new Error(`${field} 必须是对象`)
  const command = text(raw.command, `${field}.command`, 1, 1000)
  let cwd
  if (raw.cwd !== undefined && raw.cwd !== null && raw.cwd !== '') {
    cwd = normalizeRelativeCwd(raw.cwd, `${field}.cwd`)
  }
  let timeoutMs
  if (raw.timeoutMs !== undefined && raw.timeoutMs !== null) {
    if (!Number.isInteger(raw.timeoutMs)) throw new Error(`${field}.timeoutMs 必须是整数毫秒`)
    if (raw.timeoutMs < 1000 || raw.timeoutMs > 600_000) throw new Error(`${field}.timeoutMs 必须在 1000-600000 之间`)
    timeoutMs = raw.timeoutMs
  }
  let selfTest
  if (raw.selfTest !== undefined && raw.selfTest !== null) {
    selfTest = normalizeSelfTest(raw.selfTest, `${field}.selfTest`)
  } else if (!options.allowMissingSelfTest) {
    // Every scripted check must ship with a proof that the checker itself is
    // sane; otherwise the first run tends to blame the learner's code.
    throw new Error(`${field}.selfTest 是必填项：验收脚本必须先证明“一份正解能过、一份骨架会挂”（见技能里的自测契约）`)
  }
  const verdict = commandAllowed(command)
  if (!verdict.ok) throw new Error(`${field}.command 不合法：${verdict.reason}`)
  return {
    command,
    ...(cwd ? { cwd } : {}),
    ...(timeoutMs !== undefined ? { timeoutMs } : {}),
    ...(selfTest ? { selfTest } : {}),
  }
}

/**
 * Validate the short baseline probe recorded before teaching starts.
 * It stores what the learner already holds and where the gaps are; it is not a
 * score and never gates progress.
 * @param {unknown} raw
 * @param {string} [field]
 */
export function normalizeBaseline(raw, field = 'plan.goal.baseline') {
  if (!isPlainObject(raw)) throw new Error(`${field} 必须是对象`)
  const summary = optionalText(raw.summary, `${field}.summary`, 1000) ?? ''
  const held = stringArray(raw.held, `${field}.held`, 12, 200)
  const gaps = stringArray(raw.gaps, `${field}.gaps`, 12, 200)
  const skipped = raw.skipped === true
  const method = raw.method === undefined
    ? 'probe'
    : raw.method === 'probe' || raw.method === 'self-report'
      ? raw.method
      : (() => { throw new Error(`${field}.method 只能是 probe 或 self-report`) })()
  const confidence = raw.confidence === undefined
    ? undefined
    : raw.confidence === 'low' || raw.confidence === 'medium' || raw.confidence === 'high'
      ? raw.confidence
      : (() => { throw new Error(`${field}.confidence 只能是 low、medium 或 high`) })()
  if (!skipped && summary === '' && held.length === 0 && gaps.length === 0) {
    throw new Error(`${field} 不能为空：至少给 summary、held、gaps 之一，或明确传 skipped:true`)
  }
  const parsedAt = typeof raw.probedAt === 'string' ? new Date(raw.probedAt) : null
  return {
    probedAt: parsedAt && !Number.isNaN(parsedAt.getTime()) ? parsedAt.toISOString() : new Date().toISOString(),
    ...(skipped ? { skipped: true } : {}),
    method,
    ...(confidence ? { confidence } : {}),
    summary,
    held,
    gaps,
  }
}

/**
 * Validate an input plan and merge state from the previous revision.
 * Existing lessons keep status/lastVerify only when their structure is unchanged;
 * a structurally edited lesson reopens as `todo`.
 * @param {string} subject
 * @param {unknown} input
 * @param {object | null} previous
 */
export function normalizePlan(subject, input, previous) {
  if (!isPlainObject(input)) throw new Error('plan 必须是一个对象')
  if (input.subject !== undefined && input.subject !== subject) {
    throw new Error(`plan.subject ("${input.subject}") 与参数 subject ("${subject}") 不一致`)
  }
  const title = text(input.title, 'plan.title', 1, 200)
  if (!isPlainObject(input.goal)) throw new Error('plan.goal 必须是对象')
  const baseline = input.goal.baseline === undefined
    ? previous?.goal?.baseline
    : input.goal.baseline === null
      ? undefined
      : normalizeBaseline(input.goal.baseline)
  const goal = {
    summary: text(input.goal.summary, 'plan.goal.summary', 1, 4000),
    ...(optionalText(input.goal.level, 'plan.goal.level', 500) !== undefined
      ? { level: optionalText(input.goal.level, 'plan.goal.level', 500) }
      : {}),
    ...(optionalText(input.goal.timeBudget, 'plan.goal.timeBudget', 500) !== undefined
      ? { timeBudget: optionalText(input.goal.timeBudget, 'plan.goal.timeBudget', 500) }
      : {}),
    success: stringArray(input.goal.success, 'plan.goal.success', 20, 500),
    ...(baseline ? { baseline } : {}),
  }

  if (!Array.isArray(input.stages) || input.stages.length === 0) throw new Error('plan.stages 至少要有一个阶段')
  if (input.stages.length > MAX_STAGES) throw new Error(`plan.stages 最多 ${MAX_STAGES} 个阶段`)

  const previousById = new Map()
  for (const item of allLessons(previous ?? { stages: [] })) previousById.set(item.lesson.id, item.lesson)

  const stageIds = new Set()
  const lessonIds = new Set()
  const reopened = []
  let lessonCount = 0
  const stages = input.stages.map((rawStage, stageIndex) => {
    const field = `plan.stages[${stageIndex}]`
    if (!isPlainObject(rawStage)) throw new Error(`${field} 必须是对象`)
    const id = idText(rawStage.id, `${field}.id`)
    if (stageIds.has(id)) throw new Error(`阶段 id 重复：${id}`)
    stageIds.add(id)
    const stageTitle = text(rawStage.title, `${field}.title`, 1, 200)
    if (!Array.isArray(rawStage.lessons) || rawStage.lessons.length === 0) {
      throw new Error(`${field}.lessons 至少要有一节`)
    }
    if (rawStage.lessons.length > MAX_LESSONS_PER_STAGE) {
      throw new Error(`${field}.lessons 最多 ${MAX_LESSONS_PER_STAGE} 节`)
    }
    const lessons = rawStage.lessons.map((rawLesson, lessonIndex) => {
      const lessonField = `${field}.lessons[${lessonIndex}]`
      if (!isPlainObject(rawLesson)) throw new Error(`${lessonField} 必须是对象`)
      const lessonId = idText(rawLesson.id, `${lessonField}.id`)
      if (lessonIds.has(lessonId)) throw new Error(`小节 id 重复：${lessonId}`)
      lessonIds.add(lessonId)
      lessonCount += 1
      if (lessonCount > MAX_LESSONS) throw new Error(`整个计划最多 ${MAX_LESSONS} 节`)
      const old = previousById.get(lessonId)
      // Legacy plans from v0.1 have no `points`; keep them usable and let the
      // coach fill the list in on its next edit. New lessons must carry 4-8.
      if (Array.isArray(rawLesson.points) && rawLesson.points.length > MAX_POINTS) {
        throw new Error(`${lessonField}.points 需要 ${MIN_POINTS}-${MAX_POINTS} 个学习点，当前 ${rawLesson.points.length} 个（一节课讲不完这么多，请拆成两节）`)
      }
      const points = stringArray(rawLesson.points, `${lessonField}.points`, MAX_POINTS, 300)
      if (points.length === 0 && !old) {
        throw new Error(`${lessonField}.points 需要 ${MIN_POINTS}-${MAX_POINTS} 个学习点，每个点是一个可独立讲清并检查的概念或技能`)
      }
      if (points.length > 0 && points.length < MIN_POINTS) {
        throw new Error(`${lessonField}.points 需要 ${MIN_POINTS}-${MAX_POINTS} 个学习点，当前只有 ${points.length} 个（太薄，请合并相邻小节或补充内容）`)
      }
      const sources = stringArray(rawLesson.sources, `${lessonField}.sources`, 10, 500)
      const lessonTitle = text(rawLesson.title, `${lessonField}.title`, 1, 200)
      const outline = optionalText(rawLesson.outline, `${lessonField}.outline`, 4000)
      const legacyExempt = Boolean(old) && legacyAcceptanceExempt(
        {
          title: lessonTitle,
          ...(outline !== undefined ? { outline } : {}),
          ...(points.length > 0 ? { points } : {}),
          ...(sources.length > 0 ? { sources } : {}),
          ...(rawLesson.acceptance !== undefined && rawLesson.acceptance !== null
            ? { acceptance: rawLesson.acceptance }
            : {}),
        },
        old,
      )
      const prerequisites = normalizePrerequisites(rawLesson.prerequisites, lessonId)
      const lesson = {
        id: lessonId,
        title: lessonTitle,
        ...(outline !== undefined ? { outline } : {}),
        ...(points.length > 0 ? { points } : {}),
        ...(sources.length > 0 ? { sources } : {}),
        ...(prerequisites.length > 0 ? { prerequisites } : {}),
        ...(rawLesson.acceptance !== undefined && rawLesson.acceptance !== null
          ? {
              acceptance: normalizeAcceptance(rawLesson.acceptance, `${lessonField}.acceptance`, {
                allowMissingSelfTest: legacyExempt,
              }),
            }
          : {}),
      }
      let status = 'todo'
      let lastVerify
      let lastSelfTest
      let progress
      if (old) {
        const oldKey = structureKey(old)
        if (oldKey === structureKey(lesson)) {
          if (old.status === 'done' || old.status === 'skipped') status = old.status
          // A verification only counts for the exact structure it ran against.
          if (isValidLastVerify(old.lastVerify) && old.lastVerify.structureKey === oldKey) {
            lastVerify = old.lastVerify
          }
          if (isValidLastSelfTest(old.lastSelfTest)) lastSelfTest = old.lastSelfTest
          progress = normalizeLessonProgress(old.progress, points)
        } else {
          reopened.push(lessonId)
        }
      }
      return {
        ...lesson,
        status,
        ...(lastVerify ? { lastVerify } : {}),
        ...(lastSelfTest ? { lastSelfTest } : {}),
        ...(progress ? { progress } : {}),
      }
    })
    return { id, title: stageTitle, lessons }
  })

  const now = new Date().toISOString()
  return {
    plan: {
      subject,
      title,
      goal,
      revision: (previous?.revision ?? 0) + 1,
      createdAt: previous?.createdAt ?? now,
      updatedAt: now,
      stages,
    },
    reopened,
  }
}

/** The first review comes back the next day; the longest interval is 90 days. */
export const REVIEW_FIRST_INTERVAL_MS = 24 * 3600 * 1000
export const REVIEW_MAX_INTERVAL_MS = 90 * 24 * 3600 * 1000
const DAY_MS = 24 * 3600 * 1000

/**
 * Spaced-repetition interval for one card.
 * Below 0.5 mastery we keep the card on a same-day/next-day leash; above it the
 * interval grows by 2x per review, clamped at 90 days.
 * @param {number} mastery 0..1
 * @param {number} reviewCount how many reviews already happened
 */
export function reviewIntervals(mastery = 0.6, reviewCount = 0) {
  if (mastery < 0.5) return mastery < 0.3 ? 10 * 60 * 1000 : REVIEW_FIRST_INTERVAL_MS
  const base = reviewCount <= 0 ? REVIEW_FIRST_INTERVAL_MS : REVIEW_FIRST_INTERVAL_MS * (2 ** reviewCount)
  return Math.min(Math.max(base, REVIEW_FIRST_INTERVAL_MS), REVIEW_MAX_INTERVAL_MS)
}

/**
 * Create the default review card for a freshly taught point.
 * @param {Date} now
 */
function newReviewCard(now) {
  const at = now.toISOString()
  const mastery = 0.6
  return {
    mastery,
    reviewCount: 0,
    lastReviewAt: at,
    nextReviewAt: new Date(now.getTime() + reviewIntervals(mastery, 0)).toISOString(),
  }
}

/**
 * Record one review outcome for a point. Mastery is the coach's rating (0..1)
 * of how well the learner answered; the interval follows from it.
 * @param {object} lesson
 * @param {number} point
 * @param {{mastery?: number, note?: string}} outcome
 * @param {Date} [now]
 */
export function recordReview(lesson, point, outcome = {}, now = new Date()) {
  const mastery = typeof outcome.mastery === 'number' && outcome.mastery >= 0 && outcome.mastery <= 1
    ? outcome.mastery
    : 0.6
  const previous = lesson.progress ?? {}
  const review = { ...(previous.review ?? {}) }
  const key = String(point)
  const old = review[key] ?? newReviewCard(now)
  const reviewCount = (old.reviewCount ?? 0) + 1
  const at = now.toISOString()
  review[key] = {
    ...old,
    mastery,
    reviewCount,
    lastReviewAt: at,
    nextReviewAt: new Date(now.getTime() + reviewIntervals(mastery, reviewCount)).toISOString(),
    ...(outcome.note ? { note: String(outcome.note).slice(0, 300) } : {}),
  }
  lesson.progress = { ...previous, review }
  return lesson
}

/**
 * Lower the initial mastery of unreviewed review cards (reviewCount === 0)
 * when an in-lecture practice question on those points is missed or skipped.
 * @param {object} lesson
 * @param {number[]} points
 * @param {number} mastery
 * @param {Date} [now]
 * @returns {boolean}
 */
export function adjustInitialReviewMastery(lesson, points, mastery, now = new Date()) {
  if (!lesson || !Array.isArray(points) || points.length === 0) return false
  const clamped = typeof mastery === 'number' && mastery >= 0 && mastery <= 1 ? mastery : 0.35
  const total = lesson.points?.length ?? 0
  const previous = lesson.progress ?? {}
  const review = { ...(previous.review ?? {}) }
  let changed = false
  for (const point of points) {
    if (!Number.isInteger(point) || point < 1 || point > total) continue
    const key = String(point)
    const card = review[key]
    if (!card || (card.reviewCount ?? 0) > 0) continue
    const nextMastery = typeof card.mastery === 'number' ? Math.min(card.mastery, clamped) : clamped
    const nextReviewAt = new Date(now.getTime() + reviewIntervals(nextMastery, 0)).toISOString()
    if (card.mastery !== nextMastery || card.nextReviewAt !== nextReviewAt) {
      review[key] = { ...card, mastery: nextMastery, nextReviewAt }
      changed = true
    }
  }
  if (changed) lesson.progress = { ...previous, review }
  return changed
}

/**
 * Build the due-review queue for one plan, oldest-due first.
 * @param {object} plan
 * @param {Date} [now]
 * @param {{includeFuture?: boolean}} [options]
 */
export function buildReviewQueue(plan, now = new Date(), options = {}) {
  const queue = []
  for (const stage of plan.stages ?? []) {
    for (const lesson of stage.lessons ?? []) {
      const points = Array.isArray(lesson.points) ? lesson.points : []
      const review = isPlainObject(lesson.progress?.review) ? lesson.progress.review : {}
      const stageTitle = stage.title
      for (const [key, card] of Object.entries(review)) {
        if (!isPlainObject(card)) continue
        const point = Number(key)
        if (!Number.isInteger(point) || point < 1) continue
        if (typeof card.mastery === 'number' && card.mastery >= 1) continue
        const due = new Date(card.nextReviewAt ?? '')
        if (Number.isNaN(due.getTime())) continue
        if (!options.includeFuture && due > now) continue
        queue.push({
          subject: plan.subject,
          stageTitle,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          point,
          pointLabel: points[point - 1] || `学习点 ${point}`,
          mastery: typeof card.mastery === 'number' ? card.mastery : null,
          reviewCount: card.reviewCount ?? 0,
          lastReviewAt: card.lastReviewAt ?? null,
          nextReviewAt: card.nextReviewAt,
          dueAt: card.nextReviewAt,
          overdueDays: Math.max(0, Math.floor((now - due) / DAY_MS)),
        })
      }
    }
  }
  queue.sort((a, b) => new Date(a.nextReviewAt) - new Date(b.nextReviewAt)
    || a.lessonId.localeCompare(b.lessonId) || a.point - b.point)
  return queue
}

/**
 * Validate the teach/extend progress of one lesson.
 * Points are 1-based indexes into `lesson.points`; extensions are free titles
 * added after the core points are done (capped at `MAX_EXTENSIONS`).
 * @param {unknown} raw
 * @param {readonly string[]} points
 */
export function normalizeLessonProgress(raw, points) {
  if (!isPlainObject(raw)) return undefined
  const maxPoint = points.length
  const learned = Array.isArray(raw.learnedPoints)
    ? [...new Set(
        raw.learnedPoints
          .filter((value) => Number.isInteger(value) && value >= 1 && value <= maxPoint),
      )].sort((a, b) => a - b)
    : []
  const extensions = Array.isArray(raw.extensions)
    ? raw.extensions
        .filter((item) => isPlainObject(item) && typeof item.title === 'string' && item.title.trim() !== '')
        .slice(0, MAX_EXTENSIONS)
        .map((item) => ({
          title: item.title.trim().slice(0, 300),
          ...(typeof item.at === 'string' ? { at: item.at } : {}),
        }))
    : []
  const review = {}
  if (isPlainObject(raw.review)) {
    for (const [key, card] of Object.entries(raw.review)) {
      const point = Number(key)
      if (!Number.isInteger(point) || point < 1 || point > maxPoint) continue
      if (!isPlainObject(card)) continue
      const mastery = typeof card.mastery === 'number' && card.mastery >= 0 && card.mastery <= 1 ? card.mastery : null
      if (mastery === null) continue
      if (typeof card.nextReviewAt !== 'string' || Number.isNaN(Date.parse(card.nextReviewAt))) continue
      review[String(point)] = {
        mastery,
        reviewCount: Number.isInteger(card.reviewCount) && card.reviewCount >= 0 ? card.reviewCount : 0,
        lastReviewAt: typeof card.lastReviewAt === 'string' ? card.lastReviewAt : null,
        nextReviewAt: card.nextReviewAt,
        ...(typeof card.note === 'string' ? { note: card.note.slice(0, 300) } : {}),
      }
    }
  }
  if (learned.length === 0 && extensions.length === 0 && Object.keys(review).length === 0) return undefined
  return {
    ...(learned.length > 0 ? { learnedPoints: learned } : {}),
    ...(extensions.length > 0 ? { extensions } : {}),
    ...(Object.keys(review).length > 0 ? { review } : {}),
  }
}

/**
 * Record that point `n` (1-based) has been taught.
 * @param {object} lesson
 * @param {number} point
 * @returns {{lesson: object, added: boolean}}
 */
export function markPointLearned(lesson, point) {
  const total = lesson.points?.length ?? 0
  if (total === 0) throw new Error('这一节还没有 points 清单；先 learn_status 检查计划，用 learn_plan_set 补齐 4-8 个学习点')
  if (!Number.isInteger(point) || point < 1 || point > total) {
    throw new Error(`point 必须是 1-${total} 的整数，收到 ${point}`)
  }
  const progress = normalizeLessonProgress(lesson.progress, lesson.points ?? []) ?? {}
  const learned = progress.learnedPoints ?? []
  const added = !learned.includes(point)
  if (added) learned.push(point)
  learned.sort((a, b) => a - b)
  const review = { ...(progress.review ?? {}) }
  if (added && !review[String(point)]) {
    review[String(point)] = newReviewCard(new Date())
  }
  return {
    added,
    lesson: {
      ...lesson,
      progress: normalizeLessonProgress({ ...progress, learnedPoints: learned, review }, lesson.points ?? []),
    },
  }
}

/**
 * Record one extension block for a lesson that has no more core points to teach.
 * @param {object} lesson
 * @param {string} title
 * @returns {{lesson: object, count: number}}
 */
export function addLessonExtension(lesson, title) {
  const total = lesson.points?.length ?? 0
  const progress = normalizeLessonProgress(lesson.progress, lesson.points ?? []) ?? {}
  const learned = progress.learnedPoints ?? []
  if (total > 0 && learned.length < total) {
    throw new Error(`还有 ${total - learned.length} 个核心学习点没讲完（${learned.length}/${total}）；先讲完核心点再拓展`)
  }
  const extensions = progress.extensions ?? []
  if (extensions.length >= MAX_EXTENSIONS) {
    throw new Error(`这一节最多拓展 ${MAX_EXTENSIONS} 块；已用完。告诉用户本节知识点已全部讲完，可进入下一节或做综合巩固题`)
  }
  const trimmed = text(title, 'title', 1, 300)
  if (extensions.some((item) => item.title === trimmed)) {
    throw new Error(`这一块拓展已经记过：${trimmed}`)
  }
  const next = [...extensions, { title: trimmed, at: new Date().toISOString() }]
  return {
    count: next.length,
    lesson: {
      ...lesson,
      progress: normalizeLessonProgress({ ...progress, extensions: next }, lesson.points ?? []),
    },
  }
}

/**
 * Core points that have not been taught yet, as 1-based indexes.
 * @param {object} lesson
 * @returns {number[]}
 */
export function unlearnedPoints(lesson) {
  const learned = new Set(lesson.progress?.learnedPoints ?? [])
  return (lesson.points ?? [])
    .map((_, index) => index + 1)
    .filter((index) => !learned.has(index))
}

/**
 * Latest self-test record, only returned when it was produced by the lesson's
 * current self-test command. Structure freshness is checked by the caller,
 * which owns the `exerciseKey` fingerprint.
 * @param {object} lesson
 */
export function currentSelfTest(lesson) {
  const selfTest = lesson.lastSelfTest
  if (!isValidLastSelfTest(selfTest)) return null
  const command = lesson.acceptance?.selfTest?.command
  if (!command || selfTest.command !== command) return null
  return selfTest
}

/** @param {unknown} value */
function isValidLastSelfTest(value) {
  return isPlainObject(value)
    && typeof value.pass === 'boolean'
    && typeof value.at === 'string'
    && typeof value.exerciseKey === 'string'
    && typeof value.command === 'string'
}

/** @param {unknown} value */
function isValidLastVerify(value) {
  return isPlainObject(value)
    && typeof value.pass === 'boolean'
    && typeof value.at === 'string'
    && Number.isInteger(value.exitCode)
    && typeof value.structureKey === 'string'
}

/**
 * Human-readable progress header.
 * @param {object} plan
 */
export function progressLine(plan) {
  const { total, done, skipped } = progress(plan)
  const current = currentLesson(plan)
  const percent = total === 0 ? 0 : Math.round(((done + skipped) / total) * 100)
  const points = current ? pointsLine(current.lesson) : ''
  return `${done}/${total} 完成${skipped ? `，${skipped} 跳过` : ''}（${percent}%）${current ? `，当前：${current.lesson.id} ${current.lesson.title}` : '，已全部完成'}${points ? ` · ${points}` : ''}`
}

/**
 * Compact point-coverage label, e.g. `学习点 3/6 · 拓展 1/2`.
 * @param {object} lesson
 */
export function pointsLine(lesson) {
  const total = lesson.points?.length ?? 0
  if (total === 0) return ''
  const learned = lesson.progress?.learnedPoints?.length ?? 0
  const extensions = lesson.progress?.extensions?.length ?? 0
  return `学习点 ${learned}/${total}${extensions > 0 ? ` · 拓展 ${extensions}/${MAX_EXTENSIONS}` : ''}`
}

/**
 * Format an ISO timestamp for humans in local time.
 * @param {string | undefined} iso
 */
export function fmtTime(iso) {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  const pad = (value) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/**
 * Render `plan.md`.
 * @param {object} plan
 */
export function renderPlanMarkdown(plan) {
  const lines = [`# ${plan.title}`, '']
  lines.push(`- 科目：\`${plan.subject}\``)
  lines.push(`- 目标：${plan.goal.summary}`)
  if (plan.goal.level) lines.push(`- 基础：${plan.goal.level}`)
  if (plan.goal.timeBudget) lines.push(`- 时间：${plan.goal.timeBudget}`)
  if (plan.goal.baseline) {
    const baseline = plan.goal.baseline
    lines.push(`- 起点：${baseline.skipped ? '跳过探测' : baseline.summary || '已探测'}`)
    if (baseline.held?.length) lines.push(`  - 已会：${baseline.held.join(' · ')}`)
    if (baseline.gaps?.length) lines.push(`  - 待补：${baseline.gaps.join(' · ')}`)
  }
  if (plan.goal.success.length > 0) {
    lines.push('- 成功标准：')
    for (const item of plan.goal.success) lines.push(`  - ${item}`)
  }
  lines.push('', '## 进度', '', progressLine(plan), '', '## 阶段', '')
  plan.stages.forEach((stage, stageIndex) => {
    lines.push(`### ${stageIndex + 1}. ${stage.title}`, '')
    for (const lesson of stage.lessons) {
      const mark = lesson.status === 'done' ? 'x' : lesson.status === 'skipped' ? '-' : ' '
      lines.push(`- [${mark}] \`${lesson.id}\` ${lesson.title}`)
      if (lesson.points?.length) {
        const learned = new Set(lesson.progress?.learnedPoints ?? [])
        for (const [index, point] of lesson.points.entries()) {
          lines.push(`  - ${learned.has(index + 1) ? '[x]' : '[ ]'} ${index + 1}. ${point}`)
        }
      }
      for (const extension of lesson.progress?.extensions ?? []) {
        lines.push(`  - ↳ 拓展：${extension.title}`)
      }
      if (lesson.acceptance) {
        const cwd = lesson.acceptance.cwd ? `（${lesson.acceptance.cwd}）` : ''
        lines.push(`  - 验收：\`${lesson.acceptance.command}\`${cwd}`)
        if (lesson.acceptance.selfTest) {
          lines.push(`  - 自测：\`${lesson.acceptance.selfTest.command}\``)
        }
      } else {
        lines.push('  - 验收：口头验收（完成时填写 evidence）')
      }
    }
    lines.push('')
  })
  lines.push('---', `由 dsh-learning-coach 生成 · 最后更新 ${fmtTime(plan.updatedAt)}`, '')
  return lines.join('\n')
}

/**
 * Validate a note kind.
 * @param {unknown} kind
 */
export function assertLogKind(kind) {
  if (typeof kind !== 'string' || !LOG_KINDS.has(kind)) {
    throw new Error('kind 必须是 note、mistake、blocker 或 idea')
  }
  return kind
}

/**
 * Format one log entry as a compact status line.
 * @param {object} entry
 */
export function formatLogEntry(entry) {
  const when = fmtTime(entry.ts)
  const lesson = entry.lessonId ? ` [${entry.lessonId}]` : ''
  switch (entry.event) {
    case 'plan_set':
      return `- ${when} 计划更新${lesson} revision=${entry.revision}`
    case 'probe':
      return `- ${when} 起点探测${lesson}${entry.summary ? `：${entry.summary}` : entry.skipped ? '（跳过）' : ''}`
    case 'verify':
      return `- ${when} 验收${lesson} ${entry.pass ? '通过' : '未通过'} exit=${entry.exitCode}${entry.timedOut ? '（超时）' : ''}`
    case 'complete':
      return `- ${when} 完成${lesson}${entry.skipped ? '（跳过）' : ''}${entry.evidence ? `：${entry.evidence}` : ''}`
    case 'note':
    case 'mistake':
    case 'blocker':
    case 'idea': {
      const label = entry.kind === 'mistake' ? '错题' : entry.kind === 'blocker' ? '卡点' : entry.kind === 'idea' ? '想法' : '笔记'
      return `- ${when} ${label}${lesson}：${entry.text}`
    }
    default:
      return `- ${when} ${entry.event ?? 'event'}${lesson}`
  }
}

/**
 * Outcome of one write-back from the lecture player.
 *
 * The lecture channel (slide playback) and the tool channel
 * (`learn_lesson_progress` / `learn_complete_lesson`) must agree on what
 * "learned" means, otherwise the panel counts one thing and the plan stores
 * another. Both therefore funnel into `applyLearnedPoints` / `markLessonDone`
 * below, which are pure and return the plan back for the caller to save.
 *
 * @param {object} plan
 * @param {string} lessonId
 * @param {number[]} points 1-based point indexes
 * @returns {{plan: object, lesson: object, learned: number[], added: number[], unknown: number[]}}
 */
export function applyLearnedPoints(plan, lessonId, points) {
  const found = findLesson(plan, lessonId)
  if (!found) throw new Error(`计划里没有小节 "${lessonId}"`)
  const { lesson } = found
  const total = lesson.points?.length ?? 0
  if (total === 0) throw new Error(`小节 "${lesson.id}" 没有学习点清单；先用 learn_plan_set 补 ${MIN_POINTS}-${MAX_POINTS} 个学习点`)
  const added = []
  const unknown = []
  for (const point of points) {
    if (!Number.isInteger(point) || point < 1 || point > total) {
      unknown.push(point)
      continue
    }
    // Write back into the plan's own lesson object: plan.stages still holds
    // this reference, so a returned copy would silently be discarded.
    const next = markPointLearned(lesson, point)
    lesson.progress = next.lesson.progress
    if (next.added) added.push(point)
  }
  return {
    plan,
    lesson,
    learned: lesson.progress?.learnedPoints ?? [],
    added,
    unknown,
  }
}

/**
 * Mark a lesson done from a verified run. Only lessons whose points are
 * fully covered and whose acceptance requirement is satisfied (passing
 * `lastVerify` matching `structureKey` when `acceptance` is configured, or
 * explicit oral-acceptance evidence otherwise) may transition to `done`.
 * @param {object} plan
 * @param {string} lessonId
 * @param {{evidence?: string, oralVerified?: boolean}} [options]
 * @returns {{plan: object, lesson: object, completed: boolean}}
 */
export function markLessonDone(plan, lessonId, options = {}) {
  const found = findLesson(plan, lessonId)
  if (!found) throw new Error(`计划里没有小节 "${lessonId}"`)
  const { lesson } = found
  if (lesson.status !== 'todo') {
    return { plan, lesson, completed: false }
  }
  const remaining = unlearnedPoints(lesson)
  if (remaining.length > 0) {
    return { plan, lesson, completed: false }
  }
  if (lesson.acceptance) {
    const verify = lesson.lastVerify
    if (!verify?.pass || verify.structureKey !== structureKey(lesson)) {
      return { plan, lesson, completed: false }
    }
  } else if (!(typeof options.evidence === 'string' && options.evidence.trim() !== '') && options.oralVerified !== true) {
    return { plan, lesson, completed: false }
  }
  lesson.status = 'done'
  return { plan, lesson, completed: true }
}
