import { promises as fs } from 'node:fs'
import path from 'node:path'

import {
  allLessons,
  assertSubject,
  currentLesson,
  currentSelfTest,
  listSubjects,
  progress,
  readLogMistakes,
  readLogTail,
  readPlan,
  readResearch,
  structureKey,
  subjectDir,
} from './store.js'
import { guardRoute } from './route-access.js'

export const OVERVIEW_ROUTE = '/dsh-learning-coach/api/overview'

const MAX_RECENT = 24

function exerciseKey(plan, lesson) {
  const layout = (plan.stages ?? [])
    .map((stage) => `${stage.id}:${(stage.lessons ?? []).map((item) => item.id).join(',')}`)
    .join('|')
  return `${layout}|${structureKey(lesson)}`
}

async function listLectureIds(dataDir, subject) {
  const dir = path.join(subjectDir(dataDir, subject), 'lectures')
  let entries
  try {
    entries = await fs.readdir(dir, { withFileTypes: true })
  } catch (error) {
    if (error?.code === 'ENOENT') return new Set()
    throw error
  }
  const ids = new Set()
  for (const entry of entries) {
    if (!entry.isFile()) continue
    if (!entry.name.endsWith('.json') || entry.name.endsWith('.lecture-progress.json')) continue
    ids.add(entry.name.slice(0, -'.json'.length))
  }
  return ids
}

function publicLesson(lesson, lectureIds = null) {
  const rawReview = lesson.progress?.review && typeof lesson.progress.review === 'object'
    ? lesson.progress.review
    : {}
  const review = {}
  for (const [key, card] of Object.entries(rawReview)) {
    if (!card || typeof card.nextReviewAt !== 'string') continue
    review[key] = {
      mastery: typeof card.mastery === 'number' ? card.mastery : null,
      reviewCount: card.reviewCount ?? 0,
      lastReviewAt: card.lastReviewAt ?? null,
      nextReviewAt: card.nextReviewAt,
    }
  }
  return {
    id: lesson.id,
    title: lesson.title,
    outline: lesson.outline ?? '',
    status: lesson.status,
    points: Array.isArray(lesson.points) ? lesson.points : [],
    prerequisites: Array.isArray(lesson.prerequisites) ? lesson.prerequisites : [],
    sources: Array.isArray(lesson.sources) ? lesson.sources : [],
    review,
    learnedPoints: Array.isArray(lesson.progress?.learnedPoints) ? lesson.progress.learnedPoints : [],
    extensions: Array.isArray(lesson.progress?.extensions) ? lesson.progress.extensions : [],
    acceptance: lesson.acceptance
      ? {
          command: lesson.acceptance.command,
          cwd: lesson.acceptance.cwd ?? '',
          selfTest: lesson.acceptance.selfTest
            ? { command: lesson.acceptance.selfTest.command, cwd: lesson.acceptance.selfTest.cwd ?? '' }
            : null,
        }
      : null,
    lastSelfTest: lesson.lastSelfTest ?? null,
    lastVerify: lesson.lastVerify ?? null,
    hasLecture: Boolean(lectureIds?.has(lesson.id)),
  }
}

function subjectSummary(item) {
  const plan = item.plan
  const stats = plan ? progress(plan) : { total: 0, done: 0, skipped: 0, remaining: 0 }
  return {
    subject: item.subject,
    title: plan?.title ?? item.subject,
    updatedAt: plan?.updatedAt ?? null,
    progress: { ...stats },
    currentLessonId: plan ? currentLesson(plan)?.lesson.id ?? null : null,
    error: item.error ?? null,
  }
}

function dayKey(date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

/** Count distinct local calendar days from Monday of the current week. */
export function activeDaysThisWeek(entries, now = new Date()) {
  const start = new Date(now)
  start.setHours(0, 0, 0, 0)
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7))
  const days = new Set()
  for (const entry of entries) {
    const date = new Date(entry.ts)
    if (!Number.isNaN(date.getTime()) && date >= start && date <= now) days.add(dayKey(date))
  }
  return days.size
}

function publicLog(entry) {
  return {
    ts: entry.ts,
    event: entry.event ?? 'note',
    kind: entry.kind ?? null,
    lessonId: entry.lessonId ?? null,
    pass: typeof entry.pass === 'boolean' ? entry.pass : null,
    revision: Number.isInteger(entry.revision) ? entry.revision : null,
    text: typeof entry.text === 'string' ? entry.text : '',
    summary: typeof entry.summary === 'string' ? entry.summary : '',
    covered: typeof entry.covered === 'string' ? entry.covered : '',
    errorType: typeof entry.errorType === 'string' ? entry.errorType : null,
    points: Array.isArray(entry.points) ? entry.points.filter((n) => Number.isInteger(n)) : [],
    evidence: entry.evidence && typeof entry.evidence === 'object'
      ? {
          error: typeof entry.evidence.error === 'string' ? entry.evidence.error : '',
          answer: typeof entry.evidence.answer === 'string' ? entry.evidence.answer : '',
          reference: typeof entry.evidence.reference === 'string' ? entry.evidence.reference : '',
        }
      : null,
  }
}

/**
 * Build the browser's complete read model. No function in this module writes to
 * the learning directory; plan changes remain owned by the learn_* tools.
 */
export function publicPlan(plan, lectureIds = null) {
  return {
    subject: plan.subject,
    title: plan.title,
    revision: plan.revision,
    createdAt: plan.createdAt,
    updatedAt: plan.updatedAt,
    goal: {
      summary: plan.goal?.summary ?? '',
      level: plan.goal?.level ?? '',
      timeBudget: plan.goal?.timeBudget ?? '',
      success: Array.isArray(plan.goal?.success) ? plan.goal.success : [],
      baseline: plan.goal?.baseline ?? null,
    },
    stages: plan.stages.map((stage) => ({
      id: stage.id,
      title: stage.title,
      lessons: stage.lessons.map((lesson) => publicLesson(lesson, lectureIds)),
    })),
  }
}

export async function buildOverview(config, requestedSubject, now = new Date()) {
  const subjects = await listSubjects(config.dataDir)
  const summaries = subjects.map(subjectSummary)
  let selected = requestedSubject
    ? subjects.find((item) => item.subject === requestedSubject)
    : subjects[0]

  if (requestedSubject && !selected) {
    assertSubject(requestedSubject)
    const plan = await readPlan(config.dataDir, requestedSubject)
    selected = { subject: requestedSubject, plan }
    if (plan) summaries.push(subjectSummary(selected))
  }

  const lectureMap = new Map()
  await Promise.all(subjects.filter((item) => item.plan).map(async (item) => {
    lectureMap.set(item.subject, await listLectureIds(config.dataDir, item.subject).catch(() => new Set()))
  }))
  if (selected?.plan && !lectureMap.has(selected.subject)) {
    lectureMap.set(selected.subject, await listLectureIds(config.dataDir, selected.subject).catch(() => new Set()))
  }

  const base = {
    ok: true,
    generatedAt: now.toISOString(),
    dataDir: config.dataDir,
    subjects: summaries,
    plans: subjects.filter((item) => item.plan).map((item) => publicPlan(item.plan, lectureMap.get(item.subject))),
    subject: selected?.subject ?? null,
    plan: null,
    progress: { total: 0, done: 0, skipped: 0, remaining: 0, pointsTotal: 0, pointsLearned: 0, percent: 0 },
    current: null,
    pendingPoints: [],
    journal: [],
    mistakes: [],
    recent: [],
    weekActiveDays: 0,
    research: { findings: 0, queries: 0, updatedAt: null, sourcedLessons: 0 },
    error: selected?.error ?? null,
  }
  if (!selected?.plan) return base

  const plan = selected.plan
  const stats = progress(plan)
  const current = currentLesson(plan)
  const [logTail, allMistakes, research] = await Promise.all([
    readLogTail(config.dataDir, selected.subject, 200),
    readLogMistakes(config.dataDir, selected.subject),
    readResearch(config.dataDir, selected.subject).catch(() => null),
  ])
  const tailPublic = logTail.map(publicLog)
  const mistakes = allMistakes.map(publicLog)
  const tailMistakes = tailPublic.filter((entry) => entry.event === 'mistake' || entry.kind === 'mistake')
  // Prepend older mistakes pushed out of the 200-entry tail so both `mistakes`
  // and `journal` keep every mistake recorded for this subject.
  const olderMistakes = mistakes.slice(0, Math.max(0, mistakes.length - tailMistakes.length))
  const journal = [...olderMistakes, ...tailPublic]
  const recent = tailPublic.slice(-MAX_RECENT)
  const currentStageIndex = current ? plan.stages.findIndex((stage) => stage.id === current.stage.id) : -1
  const selfTest = current ? currentSelfTest(current.lesson) : null
  const sourcedLessons = allLessons(plan)
    .filter((entry) => Array.isArray(entry.lesson.sources) && entry.lesson.sources.length > 0).length

  const selectedLectures = lectureMap.get(selected.subject) ?? new Set()
  return {
    ...base,
    plan: publicPlan(plan, selectedLectures),
    progress: { ...stats },
    research: {
      findings: Array.isArray(research?.findings) ? research.findings.length : 0,
      queries: Array.isArray(research?.queries) ? research.queries.length : 0,
      updatedAt: research?.updatedAt ?? null,
      sourcedLessons,
    },
    current: current
      ? {
          stageId: current.stage.id,
          stageTitle: current.stage.title,
          stageIndex: currentStageIndex,
          lesson: publicLesson(current.lesson, selectedLectures),
          selfTestFresh: Boolean(selfTest?.pass && selfTest.exerciseKey === exerciseKey(plan, current.lesson)),
        }
      : null,
    pendingPoints: (current?.stage.lessons ?? [])
      .filter((lesson) => lesson.status === 'todo' && !(lesson.points?.length > 0))
      .map((lesson) => ({ id: lesson.id, title: lesson.title })),
    journal,
    mistakes,
    recent,
    weekActiveDays: activeDaysThisWeek(logTail, now),
  }
}

function send(response, status, body, extraHeaders = {}) {
  const payload = body === undefined ? '' : JSON.stringify(body)
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    ...extraHeaders,
  })
  response.end(payload)
}

export function createOverviewHandler(config) {
  return async (request, response) => {
    if (request.method !== 'GET') {
      send(response, 405, { ok: false, error: 'Method not allowed' }, { allow: 'GET' })
      return
    }
    try {
      const url = new URL(request.url ?? OVERVIEW_ROUTE, 'http://localhost')
      const subject = url.searchParams.get('subject') || undefined
      send(response, 200, await buildOverview(config, subject))
    } catch (error) {
      send(response, 400, { ok: false, error: error instanceof Error ? error.message : String(error) })
    }
  }
}

/**
 * Register the same-origin, GET-only browser route once the host exposes a web
 * server and the Connection service that guards every request.
 */
export function registerOverviewRoute(ctx, config) {
  if (typeof ctx.inject !== 'function') return
  ctx.inject(['webServer', 'connection'], (host) => {
    host.effect(() => host.webServer.register({
      auth: 'required',
      kind: 'exact',
      path: OVERVIEW_ROUTE,
      handler: guardRoute(host, createOverviewHandler(config)),
    }))
  })
}
