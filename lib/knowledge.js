/**
 * Read-only knowledge map for the learning panel.
 *
 * Version 1 does not guess semantic prerequisites. It turns the existing plan
 * into a navigable graph: stage → lesson → point, plus the learning order
 * between points and between lessons. Every node carries evidence from the
 * lesson's last verification so the panel can separate "seen" from "checked".
 *
 * @module dsh-learning-coach/knowledge
 */

import { assertSubject, readPlan, structureKey } from './store.js'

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
 * @param {object} plan
 */
export function buildGraph(plan) {
  const nodes = []
  const edges = []
  const summary = { points: 0, learned: 0, verified: 0, needsWork: 0, lessons: 0, doneLessons: 0 }
  let previousPoint = null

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
      const verified = lesson.status === 'done' || evidence.verify?.pass === true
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
        })
        edges.push({ from: lessonId, to: pointId, kind: 'contains' })
        if (previousPoint) edges.push({ from: previousPoint, to: pointId, kind: 'sequence' })
        if (!firstPoint) firstPoint = pointId
        previousPoint = pointId
      })
      if (!firstPoint) previousPoint = null
    })
  })

  return { nodes, edges, summary }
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

/** Register the same-origin route when the host exposes a web server. */
export function registerKnowledgeRoutes(ctx, config) {
  if (typeof ctx.inject !== 'function') return
  ctx.inject(['webServer'], (host) => {
    host.effect(() => host.webServer.register({
      kind: 'exact',
      path: KNOWLEDGE_ROUTE,
      handler: createKnowledgeHandler(config),
    }))
  })
}
