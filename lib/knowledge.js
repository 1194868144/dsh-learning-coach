/**
 * Read-only knowledge map for the learning panel.
 *
 * Version 1 did not model semantic prerequisites. Version 2 adds explicit
 * `prerequisites` on each lesson: they become `prerequisite` edges, and a
 * lesson whose prerequisite is not satisfied yet is marked `blocked`/`待前置`.
 *
 * @module dsh-learning-coach/knowledge
 */

import { assertSubject, readPlan, structureKey } from './store.js'
import { guardRoute } from './route-access.js'

export const KNOWLEDGE_ROUTE = '/dsh-learning-coach/api/knowledge'

function exerciseKey(plan, lesson) {
  const layout = (plan.stages ?? [])
    .map((stage) => `${stage.id}:${(stage.lessons ?? []).map((item) => item.id).join(',')}`)
    .join('|')
  return `${layout}|${structureKey(lesson)}`
}

function lessonEvidence(plan, lesson) {
  const key = structureKey(lesson)
  const verify = lesson.lastVerify && lesson.lastVerify.structureKey === key ? lesson.lastVerify : null
  const selfTest = lesson.lastSelfTest && lesson.lastSelfTest.exerciseKey === exerciseKey(plan, lesson)
    ? lesson.lastSelfTest
    : null
  return {
    verify: verify
      ? { pass: verify.pass === true, at: verify.at ?? null, exitCode: verify.exitCode ?? null }
      : null,
    selfTest: selfTest ? { pass: selfTest.pass === true, at: selfTest.at ?? null } : null,
    staleVerify: Boolean(lesson.lastVerify && lesson.lastVerify.structureKey !== key),
  }
}

/**
 * Build the graph from one normalized plan. Pure and deterministic.
 *
 * Prerequisite semantics:
 *   - a lesson with `acceptance` is satisfied only when its latest verify passed
 *   - an oral-acceptance lesson (no `acceptance`) is satisfied when `status === 'done'` or its latest verify passed
 *   - a point prerequisite additionally needs that point to be learned
 *   - an id absent from this plan becomes an `external` node, always missing
 *   - a cycle among lesson prerequisites is reported in `cycles`, not thrown
 *
 * @param {object} plan
 */
export function buildGraph(plan) {
  const nodes = []
  const edges = []
  const summary = {
    points: 0, learned: 0, verified: 0, needsWork: 0,
    lessons: 0, doneLessons: 0, blockedLessons: 0, missingPrerequisites: 0,
  }
  let previousPoint = null

  /** Lookup tables for prerequisite resolution. */
  const lessonById = new Map()
  const pointIndexMap = new Map()

  plan.stages.forEach((stage, stageIndex) => {
    const stageId = `stage:${stage.id}`
    nodes.push({
      id: stageId,
      type: 'stage',
      label: stage.title,
      stageId: stage.id,
      stageIndex,
      order: stageIndex,
    })
    stage.lessons.forEach((lesson, lessonIndex) => {
      const lessonId = `lesson:${lesson.id}`
      const evidence = lessonEvidence(plan, lesson)
      const learned = new Set(Array.isArray(lesson.progress?.learnedPoints) ? lesson.progress.learnedPoints : [])
      const points = Array.isArray(lesson.points) ? lesson.points : []
      const verified = lesson.acceptance
        ? evidence.verify?.pass === true
        : (lesson.status === 'done' || evidence.verify?.pass === true)
      const needsWork = evidence.verify?.pass === false
      summary.lessons += 1
      if (lesson.status === 'done') summary.doneLessons += 1
      nodes.push({
        id: lessonId,
        type: 'lesson',
        label: lesson.title,
        stageId: stage.id,
        stageIndex,
        lessonId: lesson.id,
        lessonIndex,
        status: lesson.status,
        verified,
        needsWork,
        totalPoints: points.length,
        learnedPoints: learned.size,
        prerequisites: [],
        blocked: false,
        inCycle: false,
        evidence,
      })
      lessonById.set(lesson.id, {
        nodeId: lessonId,
        verified,
        label: lesson.title,
        points,
        learned,
        evidence,
      })
      edges.push({ from: stageId, to: lessonId, kind: 'contains' })

      let firstPoint = null
      points.forEach((label, pointIndex) => {
        const pointId = `point:${lesson.id}:${pointIndex + 1}`
        const isLearned = learned.has(pointIndex + 1)
        const status = !isLearned
          ? 'todo'
          : needsWork
            ? 'needs-work'
            : verified
              ? 'verified'
              : 'learned'
        summary.points += 1
        if (isLearned) summary.learned += 1
        if (status === 'verified') summary.verified += 1
        if (status === 'needs-work') summary.needsWork += 1
        const rawReview = lesson.progress?.review?.[String(pointIndex + 1)]
        const review = rawReview && typeof rawReview === 'object' && typeof rawReview.nextReviewAt === 'string'
          ? {
              mastery: typeof rawReview.mastery === 'number' ? rawReview.mastery : null,
              reviewCount: rawReview.reviewCount ?? 0,
              lastReviewAt: rawReview.lastReviewAt ?? null,
              nextReviewAt: rawReview.nextReviewAt,
            }
          : null
        nodes.push({
          id: pointId,
          type: 'point',
          label,
          stageId: stage.id,
          stageIndex,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          lessonIndex,
          pointIndex,
          index: pointIndex + 1,
          learned: isLearned,
          status,
          review,
        })
        pointIndexMap.set(`${lesson.id}:${pointIndex + 1}`, { nodeId: pointId, learned: isLearned, label })
        edges.push({ from: lessonId, to: pointId, kind: 'contains' })
        if (previousPoint) edges.push({ from: previousPoint, to: pointId, kind: 'sequence' })
        if (!firstPoint) firstPoint = pointId
        previousPoint = pointId
      })
      if (!firstPoint) previousPoint = null
    })
  })

  const nodeById = new Map(nodes.map((node) => [node.id, node]))
  const externals = new Map()

  function externalNode(id) {
    if (!externals.has(id)) {
      const nodeId = `external:${id}`
      if (!nodeById.has(nodeId)) {
        const node = {
          id: nodeId,
          type: 'external',
          label: id,
          status: 'missing',
          external: true,
        }
        nodes.push(node)
        nodeById.set(nodeId, node)
      }
      externals.set(id, nodeId)
    }
    return externals.get(id)
  }

  plan.stages.forEach((stage) => {
    stage.lessons.forEach((lesson) => {
      const prerequisites = Array.isArray(lesson.prerequisites) ? lesson.prerequisites : []
      if (prerequisites.length === 0) return
      const owner = nodeById.get(`lesson:${lesson.id}`)
      let blocked = false
      prerequisites.forEach((item) => {
        const ref = typeof item === 'string' ? { id: item, points: [] } : { id: item.id, points: item.points ?? [] }
        const target = lessonById.get(ref.id)
        const detail = {
          id: ref.id,
          external: !target,
          label: target ? target.label : ref.id,
          points: ref.points,
          satisfied: false,
        }
        if (!target) {
          const fromId = externalNode(ref.id)
          edges.push({ from: fromId, to: owner.id, kind: 'prerequisite', points: null })
          summary.missingPrerequisites += 1
          blocked = true
        } else if (ref.points.length > 0) {
          try {
            detail.satisfied = ref.points.every((point) => target.learned.has(point))
          } catch {
            detail.satisfied = false
          }
          for (const point of ref.points) {
            const meta = pointIndexMap.get(`${ref.id}:${point}`)
            if (meta) {
              edges.push({ from: meta.nodeId, to: owner.id, kind: 'prerequisite', points: ref.points })
            } else {
              summary.missingPrerequisites += 1
              detail.satisfied = false
            }
          }
          if (!detail.satisfied) blocked = true
        } else {
          detail.satisfied = target.verified
          edges.push({ from: target.nodeId, to: owner.id, kind: 'prerequisite', points: null })
          if (!detail.satisfied) blocked = true
        }
        owner.prerequisites.push(detail)
      })
      owner.blocked = blocked
      // A finished lesson keeps its unmet prerequisites visible (they explain
      // why the learner struggled) but does not block the queue any more.
      if (blocked && owner.status !== 'done') summary.blockedLessons += 1
    })
  })

  const cycles = detectCycles(plan)
  for (const cycle of cycles) {
    for (const id of new Set(cycle)) {
      const node = nodeById.get(`lesson:${id}`)
      if (node) node.inCycle = true
    }
  }

  return { nodes, edges, summary, cycles }
}

/** Depth-first cycle detection over in-plan lesson prerequisites only. */
function detectCycles(plan) {
  const graph = new Map()
  for (const stage of plan.stages) {
    for (const lesson of stage.lessons) graph.set(lesson.id, [])
  }
  for (const stage of plan.stages) {
    for (const lesson of stage.lessons) {
      for (const item of lesson.prerequisites ?? []) {
        const id = typeof item === 'string' ? item : item.id
        if (graph.has(id)) graph.get(lesson.id).push(id)
      }
    }
  }
  const state = new Map()
  const stack = []
  const cycles = []
  const reported = new Set()
  function visit(id) {
    state.set(id, 1)
    stack.push(id)
    for (const next of graph.get(id) ?? []) {
      if (!state.has(next)) {
        visit(next)
      } else if (state.get(next) === 1) {
        const cycle = [...stack.slice(stack.indexOf(next)), next]
        const key = [...new Set(cycle)].sort().join(',')
        if (!reported.has(key)) {
          reported.add(key)
          cycles.push(cycle)
        }
      }
    }
    stack.pop()
    state.set(id, 2)
  }
  for (const id of graph.keys()) if (!state.has(id)) visit(id)
  return cycles
}

/**
 * Build the browser response for one subject.
 * @param {{dataDir: string}} config
 * @param {string | undefined} requestedSubject
 * @param {Date} [now]
 */
export async function buildKnowledge(config, requestedSubject, now = new Date()) {
  if (!requestedSubject) {
    return { ok: true, generatedAt: now.toISOString(), subject: null, graph: null, baseline: null }
  }
  assertSubject(requestedSubject)
  const plan = await readPlan(config.dataDir, requestedSubject)
  if (!plan) {
    return { ok: true, generatedAt: now.toISOString(), subject: requestedSubject, graph: null, baseline: null }
  }
  return {
    ok: true,
    generatedAt: now.toISOString(),
    subject: requestedSubject,
    title: plan.title,
    revision: plan.revision,
    updatedAt: plan.updatedAt,
    baseline: plan.goal?.baseline ?? null,
    graph: buildGraph(plan),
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

/** GET-only handler; the panel never mutates learning state. */
export function createKnowledgeHandler(config) {
  return async (request, response) => {
    if (request.method !== 'GET') {
      send(response, 405, { ok: false, error: 'Method not allowed' }, { allow: 'GET' })
      return
    }
    try {
      const url = new URL(request.url ?? KNOWLEDGE_ROUTE, 'http://localhost')
      const subject = url.searchParams.get('subject') || undefined
      send(response, 200, await buildKnowledge(config, subject))
    } catch (error) {
      send(response, 400, { ok: false, error: error instanceof Error ? error.message : String(error) })
    }
  }
}

/**
 * Register the same-origin route once the host exposes a web server and the
 * Connection service that guards every request.
 */
export function registerKnowledgeRoutes(ctx, config) {
  if (typeof ctx.inject !== 'function') return
  ctx.inject(['webServer', 'connection'], (host) => {
    host.effect(() => host.webServer.register({
      auth: 'required',
      kind: 'exact',
      path: KNOWLEDGE_ROUTE,
      handler: guardRoute(host, createKnowledgeHandler(config)),
    }))
  })
}
