import assert from 'node:assert/strict'
import test from 'node:test'

import { buildGraph } from '../lib/knowledge.js'
import { normalizePrerequisites, normalizePlan } from '../lib/store.js'

function lesson(id, extra = {}) {
  return {
    id,
    title: `Lesson ${id}`,
    points: [`${id} p1`, `${id} p2`, `${id} p3`, `${id} p4`],
    acceptance: { command: 'node check.mjs', selfTest: { command: 'node selftest.mjs' } },
    ...extra,
  }
}

function planWithPrereqs() {
  return {
    title: 'Dependency plan',
    goal: { summary: 'deps' },
    stages: [
      {
        id: 's1',
        title: 'Stage one',
        lessons: [
          lesson('l1', { prerequisites: ['web/html', 'intro'] }),
          lesson('l2', { prerequisites: ['l1', { id: 'l3', points: [2, 1] }] }),
          lesson('l3'),
        ],
      },
    ],
  }
}

test('prerequisites accept ids, external ids and point selectors', () => {
  const { plan } = normalizePlan('deps', planWithPrereqs())
  const [l1, l2] = plan.stages[0].lessons
  assert.deepEqual(l1.prerequisites, ['web/html', 'intro'])
  assert.deepEqual(l2.prerequisites, ['l1', { id: 'l3', points: [1, 2] }])
  // An unknown prerequisite must survive normalization: it is the explicit
  // signal that the coach has to teach something first.
  assert.deepEqual(l1.prerequisites[1], 'intro')
})

test('prerequisites normalize point selectors and reject bad shapes', () => {
  assert.deepEqual(normalizePrerequisites(undefined, 'x'), [])
  assert.deepEqual(normalizePrerequisites([{ id: 'l1', points: [0, 99, 2] }], 'x'), [{ id: 'l1', points: [2] }])
  assert.throws(() => normalizePrerequisites(['bad/id/with/too/many/slashes'], 'x'), /prerequisites/)
  assert.throws(() => normalizePrerequisites([{ id: 'bad/id/nope' }], 'x'), /prerequisites/)
  assert.throws(() => normalizePrerequisites(['same', 'same'], 'x'), /重复/)
})

test('self prerequisite is rejected, missing prerequisite is kept', () => {
  assert.throws(() => normalizePrerequisites(['l1'], 'l1'), /不能依赖自己/)
  const { plan } = normalizePlan('deps', {
    title: 't',
    goal: { summary: 'goal' },
    stages: [{ id: 's1', title: 's', lessons: [lesson('l1', { prerequisites: ['not-in-plan'] })] }],
  })
  assert.deepEqual(plan.stages[0].lessons[0].prerequisites, ['not-in-plan'])
})

test('graph draws prerequisite edges and marks blocked nodes', () => {
  const { plan } = normalizePlan('deps', planWithPrereqs())
  const lessons = plan.stages[0].lessons
  lessons[0].progress = { learnedPoints: [1, 2, 3, 4] }
  lessons[0].status = 'done'
  // l1 is done, but its external prerequisites are not part of the plan.
  const graph = buildGraph(plan)
  const depEdges = graph.edges.filter((edge) => edge.kind === 'prerequisite')
  assert.deepEqual(depEdges.slice().sort((a, b) => `${a.from}${a.to}`.localeCompare(`${b.from}${b.to}`)), [
    { from: 'external:web/html', to: 'lesson:l1', kind: 'prerequisite', points: null },
    { from: 'external:intro', to: 'lesson:l1', kind: 'prerequisite', points: null },
    { from: 'lesson:l1', to: 'lesson:l2', kind: 'prerequisite', points: null },
    { from: 'point:l3:1', to: 'lesson:l2', kind: 'prerequisite', points: [1, 2] },
    { from: 'point:l3:2', to: 'lesson:l2', kind: 'prerequisite', points: [1, 2] },
  ].sort((a, b) => `${a.from}${a.to}`.localeCompare(`${b.from}${b.to}`)))
  const l2 = graph.nodes.find((node) => node.id === 'lesson:l2')
  assert.equal(l2.blocked, true)
  assert.equal(graph.summary.blockedLessons, 1)
  const external = graph.nodes.find((node) => node.id === 'external:intro')
  assert.equal(external.type, 'external')
  assert.equal(external.status, 'missing')
  assert.equal(graph.summary.missingPrerequisites >= 2, true)
  // l3 points are not learned, so l2 lacks them as prerequisites.
  const l2Prereqs = graph.nodes.find((node) => node.id === 'lesson:l2').prerequisites
  assert.equal(l2Prereqs.find((item) => item.id === 'l3').satisfied, false)
})

test('a completed prerequisite clears the block', () => {
  const { plan } = normalizePlan('deps', {
    title: 't',
    goal: { summary: 'goal' },
    stages: [{
      id: 's1', title: 's', lessons: [
        lesson('l1'),
        lesson('l2', { prerequisites: ['l1'] }),
      ],
    }],
  })
  plan.stages[0].lessons[0].status = 'done'
  plan.stages[0].lessons[0].progress = { learnedPoints: [1, 2, 3, 4] }
  const graph = buildGraph(plan)
  assert.equal(graph.nodes.find((node) => node.id === 'lesson:l2').blocked, false)
  assert.equal(graph.summary.blockedLessons, 0)
})

test('dependency cycles are reported instead of hanging the graph', () => {
  const { plan } = normalizePlan('deps', {
    title: 't',
    goal: { summary: 'goal' },
    stages: [{
      id: 's1', title: 's', lessons: [
        lesson('l1', { prerequisites: ['l2'] }),
        lesson('l2', { prerequisites: ['l1'] }),
      ],
    }],
  })
  const graph = buildGraph(plan)
  assert.deepEqual(graph.cycles, [['l1', 'l2', 'l1']])
  assert.equal(graph.nodes.find((node) => node.id === 'lesson:l1').inCycle, true)
})
