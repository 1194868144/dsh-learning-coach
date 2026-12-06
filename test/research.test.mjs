import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import { apply } from '../lib/index.js'
import { readResearch, researchPath } from '../lib/store.js'
import { buildOverview } from '../lib/overview.js'

async function harness(t) {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'lc-research-'))
  t.after(() => fs.rm(dataDir, { recursive: true, force: true }))
  const tools = new Map()
  const ctx = {
    tools: { register: (definition) => tools.set(definition.name, definition) },
    skills: { register: () => {} },
    logger: { warn: () => {} },
  }
  apply(ctx, { dataDir })
  const call = async (name, args = {}) => {
    const tool = tools.get(name)
    assert.ok(tool, `missing tool ${name}`)
    return tool.execute(args, {})
  }
  return { dataDir, tools, async text(name, args) { return (await call(name, args)).text } }
}

const UNRESEARCHED_SOURCE = 'https://vuejs.org/guide/essentials/watchers.html'

function planInput({ sourced = false } = {}) {
  return {
    title: 'Vue basics',
    goal: { summary: 'Build a page', level: 'beginner', timeBudget: '1h/day', success: ['ship it'] },
    stages: [{
      id: 's1',
      title: 'Foundations',
      lessons: [
        {
          id: 'l1',
          title: 'Reactivity',
          points: ['ref', 'track', 'trigger', 'effect'],
          ...(sourced ? { sources: [UNRESEARCHED_SOURCE] } : {}),
        },
        {
          id: 'l2',
          title: 'Computed',
          points: ['derived', 'cache', 'dirty', 'lazy'],
        },
      ],
    }],
  }
}

test('research findings merge instead of duplicating', async (t) => {
  const h = await harness(t)
  await h.text('learn_research', {
    subject: 'vue',
    queries: ['vue reactivity'],
    findings: [
      { title: 'Vue 官方文档 · 响应式基础', url: 'https://vuejs.org/guide/reactivity.html', question: '依赖收集怎么发生' },
      { title: 'Vue 官方文档 · computed' },
    ],
  })
  const merged = await h.text('learn_research', {
    subject: 'vue',
    queries: ['vue computed cache', 'vue reactivity'],
    findings: [
      { title: 'Vue 官方文档 · 响应式基础', url: 'https://vuejs.org/guide/reactivity.html', note: '支撑第一页' },
      { title: 'Vue 官方文档 · watch', url: 'https://vuejs.org/guide/essentials/watchers.html' },
    ],
  })
  assert.match(merged, /3 条资料/)
  assert.match(merged, /支撑第一页/)

  const stored = await readResearch(h.dataDir, 'vue')
  assert.equal(stored.findings.length, 3)
  assert.deepEqual(stored.queries, ['vue reactivity', 'vue computed cache'])
  const file = await fs.readFile(researchPath(h.dataDir, 'vue'), 'utf8')
  assert.match(file, /vuejs\.org/)
})

test('research read explains the empty state', async (t) => {
  const h = await harness(t)
  const text = await h.text('learn_research', { subject: 'vue', action: 'read' })
  assert.match(text, /还没有调研记录/)
})

test('plan warnings are advisory and point at the research file', async (t) => {
  const h = await harness(t)
  const noResearch = await h.text('learn_plan_set', { subject: 'vue', plan: planInput() })
  assert.match(noResearch, /还没有 "vue" 的调研记录/)

  await h.text('learn_research', {
    subject: 'vue',
    findings: [{ title: 'Vue 官方文档 · 响应式基础', url: 'https://vuejs.org/guide/reactivity.html' }],
  })
  const saved = await h.text('learn_plan_set', {
    subject: 'vue',
    plan: planInput({ sourced: true }),
    expectedRevision: JSON.parse(noResearch.match(/revision (\d+)/)[1]),
  })
  assert.match(saved, /计划已保存/)
  assert.match(saved, /`l2` 没有写 sources/)
  // l1's source is not in the research file, so it gets its own (soft) warning.
  assert.match(saved, /不在调研记录里（只是提醒，不阻止保存）/)
})

test('the overview carries research counts for the panel', async (t) => {
  const h = await harness(t)
  await h.text('learn_plan_set', { subject: 'vue', plan: planInput({ sourced: true }) })
  await h.text('learn_research', {
    subject: 'vue',
    findings: [
      { title: 'Vue 官方文档 · 响应式基础', url: 'https://vuejs.org/guide/reactivity.html' },
      { title: 'Vue 官方文档 · computed' },
    ],
  })
  const overview = await buildOverview({ dataDir: h.dataDir }, 'vue')
  assert.equal(overview.ok, true)
  assert.equal(overview.research.findings, 2)
  assert.equal(overview.research.sourcedLessons, 1)
  assert.deepEqual(overview.plan.stages[0].lessons[0].sources, [UNRESEARCHED_SOURCE])
})
