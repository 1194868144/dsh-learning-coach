import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import { ERROR_TYPES, appendLog, normalizePlan, readLogTail } from '../lib/store.js'
import { publicPlan } from '../lib/overview.js'

async function tempDir(t) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'lc-mistake-'))
  t.after(() => fs.rm(dir, { recursive: true, force: true }))
  return dir
}

test('mistake entries carry structured attribution fields', async (t) => {
  const dataDir = await tempDir(t)
  await appendLog(dataDir, 'vue', {
    event: 'mistake',
    kind: 'mistake',
    lessonId: 'l1',
    text: '把 ref 当成响应式的 recompute',
    errorType: 'concept',
    points: [1, 2],
    evidence: { error: 'TypeError: x is not reactive', answer: 'let a = ref(1)' },
  })
  const tail = await readLogTail(dataDir, 'vue', 1)
  assert.equal(tail.length, 1)
  assert.equal(tail[0].errorType, 'concept')
  assert.deepEqual(tail[0].points, [1, 2])
  assert.equal(tail[0].evidence.error.includes('TypeError'), true)
})

test('mistake error types are a fixed vocabulary', () => {
  assert.deepEqual([...ERROR_TYPES].sort(), [
    'attention', 'concept', 'environment', 'method', 'practice',
  ])
})

test('publicPlan exposes review cards and prerequisites for the panel', () => {
  const { plan } = normalizePlan('vue', {
    title: 'V',
    goal: { summary: 'g' },
    stages: [{
      id: 's1', title: 's', lessons: [
        { id: 'l1', title: 'a', points: ['p1', 'p2', 'p3', 'p4'], prerequisites: ['l2'], acceptance: { command: 'node a', selfTest: { command: 'node b' } } },
        { id: 'l2', title: 'b', points: ['p1', 'p2', 'p3', 'p4'], acceptance: { command: 'node a', selfTest: { command: 'node b' } } },
      ],
    }],
  })
  plan.stages[0].lessons[0].progress = {
    learnedPoints: [1],
    review: {
      '1': { mastery: 0.6, reviewCount: 1, lastReviewAt: '2026-01-01T00:00:00Z', nextReviewAt: '2026-01-02T00:00:00Z' },
    },
  }
  const view = publicPlan(plan)
  const l1 = view.stages[0].lessons[0]
  assert.deepEqual(l1.prerequisites, ['l2'])
  assert.equal(l1.review['1'].mastery, 0.6)
  const l2 = view.stages[0].lessons[1]
  assert.equal(Array.isArray(l2.prerequisites), true)
  assert.equal(Object.keys(l2.review ?? {}).length, 0)
})
