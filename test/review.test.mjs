import assert from 'node:assert/strict'
import test from 'node:test'

import {
  applyLearnedPoints,
  buildReviewQueue,
  normalizePlan,
  recordReview,
  reviewIntervals,
} from '../lib/store.js'

const NOW = new Date('2026-01-10T00:00:00Z')

function makePlan() {
  const { plan } = normalizePlan('srs', {
    title: 'SRS',
    goal: { summary: 'g' },
    stages: [{
      id: 's1', title: 's', lessons: [
        { id: 'l1', title: 'first', points: ['p1', 'p2', 'p3', 'p4'], acceptance: { command: 'node a.mjs', selfTest: { command: 'node b.mjs' } } },
        { id: 'l2', title: 'second', points: ['p1', 'p2', 'p3', 'p4'], acceptance: { command: 'node a.mjs', selfTest: { command: 'node b.mjs' } } },
      ],
    }],
  })
  return plan
}

test('teaching a point creates a review card with a short first interval', () => {
  const plan = makePlan()
  const { lesson } = applyLearnedPoints(plan, 'l1', [1, 2])
  const card = lesson.progress.review['1']
  assert.equal(card.reviewCount, 0)
  assert.equal(card.mastery > 0 && card.mastery < 1, true)
  assert.ok(card.nextReviewAt, 'next review is scheduled')
  assert.ok(new Date(card.nextReviewAt) > new Date(card.lastReviewAt))
  assert.equal(lesson.progress.review['2'].reviewCount, 0)
  assert.equal(lesson.progress.review['3'], undefined)
})

test('queue returns only due cards with lesson and point context', () => {
  const plan = makePlan()
  applyLearnedPoints(plan, 'l1', [1, 2])
  applyLearnedPoints(plan, 'l2', [1])
  plan.stages[0].lessons[0].progress.review['1'].nextReviewAt = '2020-01-01T00:00:00Z'
  plan.stages[0].lessons[0].progress.review['2'].nextReviewAt = '2030-01-01T00:00:00Z'
  plan.stages[0].lessons[1].progress.review['1'].nextReviewAt = '2020-06-01T00:00:00Z'

  const queue = buildReviewQueue(plan, NOW)
  assert.equal(queue.length, 2)
  assert.deepEqual(queue.map((item) => `${item.lessonId}#${item.point}`), ['l1#1', 'l2#1'])
  assert.equal(queue[0].lessonTitle, 'first')
  assert.equal(typeof queue[0].pointLabel, 'string')
  assert.equal(queue[0].overdueDays >= 0, true)
  const all = buildReviewQueue(plan, NOW, { includeFuture: true })
  assert.equal(all.length, 3)
})

test('a successful recall increases mastery and pushes the next review forward', () => {
  const plan = makePlan()
  const { lesson } = applyLearnedPoints(plan, 'l1', [1])
  const first = lesson.progress.review['1']
  const firstInterval = new Date(first.nextReviewAt) - new Date(first.lastReviewAt)
  recordReview(lesson, 1, { mastery: 0.8 }, new Date('2026-01-11T00:00:00Z'))
  const second = lesson.progress.review['1']
  assert.equal(second.reviewCount, 1)
  assert.equal(second.mastery, 0.8)
  const secondInterval = new Date(second.nextReviewAt) - new Date(second.lastReviewAt)
  assert.ok(secondInterval > firstInterval, 'interval must grow after a successful recall')
  assert.ok(reviewIntervals(0.8, 1) > reviewIntervals(0.8, 0))
})

test('a failed recall shortens the interval instead of forgetting the point', () => {
  const plan = makePlan()
  const { lesson } = applyLearnedPoints(plan, 'l1', [1])
  recordReview(lesson, 1, { mastery: 0.9 }, NOW)
  recordReview(lesson, 1, { mastery: 0.3 }, new Date('2026-01-12T00:00:00Z'))
  const card = lesson.progress.review['1']
  assert.equal(card.mastery, 0.3)
  const interval = new Date(card.nextReviewAt) - new Date(card.lastReviewAt)
  assert.ok(interval <= 24 * 3600 * 1000, 'a weak recall must come back within a day')
  assert.equal(card.reviewCount, 2)
  // The point stays learned: a bad review never erases teaching progress.
  assert.deepEqual(lesson.progress.learnedPoints, [1])
})

test('review cards survive a plan normalize round-trip', () => {
  const plan = makePlan()
  applyLearnedPoints(plan, 'l1', [1, 3])
  recordReview(plan.stages[0].lessons[0], 1, { mastery: 0.75 }, NOW)
  const { plan: reloaded } = normalizePlan('srs', plan, plan)
  const card = reloaded.stages[0].lessons[0].progress.review['1']
  assert.equal(card.mastery, 0.75)
  assert.equal(card.reviewCount, 1)
  assert.equal(typeof card.nextReviewAt, 'string')
})
