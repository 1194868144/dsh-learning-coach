import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import {
  buildGraph, buildKnowledge, createKnowledgeHandler, KNOWLEDGE_ROUTE, registerKnowledgeRoutes,
} from '../lib/knowledge.js'
import { normalizePlan, savePlan, structureKey } from '../lib/store.js'

function rawPlan() {
  return {
    title: 'Vue knowledge',
    goal: {
      summary: 'Build a page',
      baseline: {
        summary: 'Knows ref, not computed.',
        held: ['ref'],
        gaps: ['computed caching'],
        confidence: 'medium',
      },
    },
    stages: [
      {
        id: 's1',
        title: 'Basics',
        lessons: [
          { id: 'l1', title: 'Reactivity', outline: 'refs', points: ['ref', 'computed', 'watch', 'effect'] },
          { id: 'l2', title: 'Components', outline: 'props', points: ['props', 'emit', 'slots', 'provide'] },
        ],
      },
    ],
  }
}

function normalized() {
  const { plan } = normalizePlan('vue', rawPlan())
  const [first, second] = plan.stages[0].lessons
  first.progress = { learnedPoints: [1] }
  second.status = 'done'
  second.progress = { learnedPoints: [1, 2, 3, 4] }
  second.lastVerify = { pass: true, at: '2026-11-30T01:00:00.000Z', structureKey: structureKey(second) }
  return plan
}

test('buildGraph turns lessons and points into a navigable graph', () => {
  const graph = buildGraph(normalized())
  assert.equal(graph.summary.points, 8)
  assert.equal(graph.summary.learned, 5)
  assert.equal(graph.summary.verified, 4)
  assert.equal(graph.summary.needsWork, 0)
  assert.equal(graph.summary.lessons, 2)
  assert.equal(graph.summary.doneLessons, 1)
  assert.equal(graph.nodes.length, 11)
  assert.equal(graph.edges.length, 17)

  const first = graph.nodes.find((node) => node.id === 'point:l1:1')
  assert.equal(first.status, 'learned')
  const pending = graph.nodes.find((node) => node.id === 'point:l1:2')
  assert.equal(pending.status, 'todo')
  const verified = graph.nodes.find((node) => node.id === 'point:l2:1')
  assert.equal(verified.status, 'verified')
  assert.equal(verified.lessonId, 'l2')
})

test('a failed verification only flags points that were actually learned', () => {
  const plan = normalized()
  const first = plan.stages[0].lessons[0]
  first.lastVerify = { pass: false, at: '2026-11-30T02:00:00.000Z', structureKey: structureKey(first) }
  const graph = buildGraph(plan)

  assert.equal(graph.summary.needsWork, 1)
  assert.equal(graph.nodes.find((node) => node.id === 'point:l1:1').status, 'needs-work')
  assert.equal(graph.nodes.find((node) => node.id === 'point:l1:2').status, 'todo')
})

test('buildKnowledge exposes baseline and evidence for one subject', async (t) => {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'lc-knowledge-'))
  t.after(() => fs.rm(dataDir, { recursive: true, force: true }))
  const plan = normalized()
  await savePlan(dataDir, plan)

  const body = await buildKnowledge({ dataDir }, 'vue')
  assert.equal(body.ok, true)
  assert.equal(body.subject, 'vue')
  assert.equal(body.revision, 1)
  assert.equal(body.baseline.summary, 'Knows ref, not computed.')
  assert.equal(body.graph.summary.verified, 4)
  const lesson = body.graph.nodes.find((node) => node.id === 'lesson:l2')
  assert.equal(lesson.verified, true)
  assert.equal(lesson.evidence.verify.pass, true)
  assert.equal(lesson.evidence.staleVerify, false)

  const empty = await buildKnowledge({ dataDir }, undefined)
  assert.equal(empty.graph, null)
})

test('registers the knowledge route on the host web server', () => {
  const routes = []
  const ctx = {
    inject(services, run) {
      assert.deepEqual(services, ['webServer', 'connection'])
      run({
        effect(fn) { fn() },
        webServer: { register(route) { routes.push(route) } },
        connection: { requestRejection() { return undefined } },
      })
    },
  }
  registerKnowledgeRoutes(ctx, { dataDir: '/tmp/learning' })
  assert.equal(routes.length, 1)
  assert.equal(routes[0].kind, 'exact')
  assert.equal(routes[0].path, KNOWLEDGE_ROUTE)
})

test('knowledge route is GET-only JSON', async (t) => {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'lc-knowledge-route-'))
  t.after(() => fs.rm(dataDir, { recursive: true, force: true }))
  await savePlan(dataDir, normalized())
  const handler = createKnowledgeHandler({ dataDir })

  const call = async (method, url) => {
    const state = { status: 0, headers: {}, body: '' }
    const response = {
      writeHead(status, headers) { state.status = status; state.headers = headers },
      end(body) { state.body = body || '' },
    }
    await handler({ method, url }, response)
    return { ...state, json: state.body ? JSON.parse(state.body) : null }
  }

  const ok = await call('GET', `${KNOWLEDGE_ROUTE}?subject=vue`)
  assert.equal(ok.status, 200)
  assert.equal(ok.json.graph.nodes.length, 11)
  assert.equal(ok.json.baseline.confidence, 'medium')

  const bad = await call('POST', KNOWLEDGE_ROUTE)
  assert.equal(bad.status, 405)
  assert.equal(bad.headers.allow, 'GET')
})

test('a lesson with acceptance is not verified unless its latest verify passed', () => {
  const { plan } = normalizePlan('vue', {
    title: 'Acceptance verification',
    goal: { summary: 'Build' },
    stages: [{
      id: 's1',
      title: 'Basics',
      lessons: [{
        id: 'l1',
        title: 'Computed',
        points: ['ref', 'computed', 'watch', 'effect'],
        acceptance: {
          command: 'node check.mjs',
          cwd: 'exercises/l1',
          selfTest: { command: 'node selftest.mjs' },
        },
      }],
    }],
  })
  const lesson = plan.stages[0].lessons[0]
  lesson.status = 'done'
  lesson.progress = { learnedPoints: [1, 2, 3, 4] }

  const unverified = buildGraph(plan)
  assert.equal(unverified.summary.verified, 0)
  assert.equal(unverified.nodes.find((node) => node.id === 'lesson:l1').verified, false)
  assert.equal(unverified.nodes.find((node) => node.id === 'point:l1:1').status, 'learned')

  lesson.lastVerify = { pass: true, at: '2026-12-01T00:00:00.000Z', structureKey: structureKey(lesson) }
  const verified = buildGraph(plan)
  assert.equal(verified.summary.verified, 4)
  assert.equal(verified.nodes.find((node) => node.id === 'lesson:l1').verified, true)
  assert.equal(verified.nodes.find((node) => node.id === 'point:l1:1').status, 'verified')
})

test('buildGraph attaches review card metadata onto point nodes', () => {
  const plan = normalized()
  plan.stages[0].lessons[0].progress = {
    learnedPoints: [1, 2],
    review: {
      1: {
        mastery: 0.65,
        reviewCount: 2,
        lastReviewAt: '2026-12-01T00:00:00.000Z',
        nextReviewAt: '2026-12-05T00:00:00.000Z',
      },
    },
  }
  const graph = buildGraph(plan)
  const reviewedPoint = graph.nodes.find((node) => node.id === 'point:l1:1')
  const unreviewedPoint = graph.nodes.find((node) => node.id === 'point:l1:2')
  assert.deepEqual(reviewedPoint.review, {
    mastery: 0.65,
    reviewCount: 2,
    lastReviewAt: '2026-12-01T00:00:00.000Z',
    nextReviewAt: '2026-12-05T00:00:00.000Z',
  })
  assert.equal(unreviewedPoint.review, null)
})
