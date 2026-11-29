import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import vm from 'node:vm'

import {
  OVERVIEW_ROUTE,
  activeDaysThisWeek,
  buildOverview,
  createOverviewHandler,
} from '../lib/overview.js'
import { appendLog, normalizePlan, savePlan } from '../lib/store.js'

async function fixture(t) {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'lc-panel-'))
  t.after(() => fs.rm(dataDir, { recursive: true, force: true }))
  const { plan } = normalizePlan('vue', {
    title: 'Vue panel fixture',
    goal: { summary: 'Build a panel', level: 'Beginner', timeBudget: '1h/day', success: ['finish'] },
    stages: [
      {
        id: 's1',
        title: 'Basics',
        lessons: [
          { id: 'l1', title: 'Done lesson', points: ['a', 'b', 'c', 'd'], status: 'done' },
          { id: 'l2', title: 'Current lesson', points: ['a', 'b', 'c', 'd'] },
          { id: 'l3', title: 'Needs points', points: ['a', 'b', 'c', 'd'] },
        ],
      },
      {
        id: 's2',
        title: 'Later',
        lessons: [{ id: 'l4', title: 'Later lesson without points', points: ['a', 'b', 'c', 'd'] }],
      },
    ],
  })
  // normalizePlan intentionally starts a new plan as todo; set the fixture's
  // completed state explicitly to exercise the read model.
  plan.stages[0].lessons[0].status = 'done'
  delete plan.stages[0].lessons[2].points
  delete plan.stages[1].lessons[0].points
  await savePlan(dataDir, plan)
  await appendLog(dataDir, 'vue', { event: 'complete', lessonId: 'l1', skipped: false })
  await appendLog(dataDir, 'vue', { event: 'self_test', lessonId: 'l2', pass: true, exitCode: 0 })
  return { dataDir, plan }
}

function response() {
  return {
    status: null,
    headers: null,
    body: '',
    writeHead(status, headers) { this.status = status; this.headers = headers },
    end(body = '') { this.body += body },
    json() { return JSON.parse(this.body) },
  }
}

test('overview has an explicit empty state', async (t) => {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'lc-panel-empty-'))
  t.after(() => fs.rm(dataDir, { recursive: true, force: true }))
  const result = await buildOverview({ dataDir })
  assert.equal(result.ok, true)
  assert.equal(result.subject, null)
  assert.equal(result.plan, null)
  assert.deepEqual(result.subjects, [])
  assert.equal(result.progress.percent, 0)
})

test('overview exposes only the current stage missing-point warnings', async (t) => {
  const { dataDir } = await fixture(t)
  const result = await buildOverview({ dataDir })
  assert.equal(result.subject, 'vue')
  assert.equal(result.plan.title, 'Vue panel fixture')
  assert.deepEqual(result.progress, { total: 4, done: 1, skipped: 0, remaining: 3, percent: 25 })
  assert.equal(result.current.lesson.id, 'l2')
  assert.deepEqual(result.pendingPoints, [{ id: 'l3', title: 'Needs points' }])
  assert.equal(result.recent.length, 2)
  assert.equal(result.recent[0].event, 'complete')
  assert.equal('command' in result.recent[1], false)
})

test('week activity is counted beyond the recent display window', async (t) => {
  const { dataDir } = await fixture(t)
  const now = new Date(2026, 10, 25, 12, 0, 0)
  for (let index = 0; index < 6; index += 1) {
    await appendLog(dataDir, 'vue', { event: 'note', ts: new Date(2026, 10, 24, 8, index).toISOString() })
  }
  for (let index = 0; index < 24; index += 1) {
    await appendLog(dataDir, 'vue', { event: 'note', ts: new Date(2026, 10, 25, 8, index).toISOString() })
  }
  const result = await buildOverview({ dataDir }, 'vue', now)
  assert.equal(result.recent.length, 24)
  assert.equal(result.weekActiveDays, 2)
})

test('overview route is GET-only and returns no-store JSON', async (t) => {
  const { dataDir } = await fixture(t)
  const handler = createOverviewHandler({ dataDir })
  const ok = response()
  await handler({ method: 'GET', url: `${OVERVIEW_ROUTE}?subject=vue` }, ok)
  assert.equal(ok.status, 200)
  assert.equal(ok.headers['cache-control'], 'no-store')
  assert.equal(ok.json().current.lesson.id, 'l2')

  const rejected = response()
  await handler({ method: 'POST', url: OVERVIEW_ROUTE }, rejected)
  assert.equal(rejected.status, 405)
  assert.equal(rejected.headers.allow, 'GET')
})

test('week activity counts distinct local days since Monday', () => {
  const now = new Date(2026, 10, 25, 12, 0, 0)
  const entries = [
    { ts: new Date(2026, 10, 22, 23).toISOString() },
    { ts: new Date(2026, 10, 23, 8).toISOString() },
    { ts: new Date(2026, 10, 23, 20).toISOString() },
    { ts: new Date(2026, 10, 24, 8).toISOString() },
  ]
  assert.equal(activeDaysThisWeek(entries, now), 2)
})

test('client manifest and module loader contribution are complete', async () => {
  const manifest = JSON.parse(await fs.readFile(new URL('../package.json', import.meta.url), 'utf8'))
  assert.equal(manifest.exports['./client'], './lib/client.js')
  assert.equal(manifest.dsh.client.platform, 'web')
  assert.equal(manifest.dsh.client.immediately, true)

  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  let definition
  const context = {
    console,
    window: { __ModuleLoader__: { load(value) { definition = value } } },
  }
  vm.runInNewContext(source, context, { filename: 'client.js' })
  assert.equal(definition.id, 'dsh-learning-coach')
  const exported = definition.factory(() => ({ createElement: () => null }))
  assert.deepEqual(Array.from(exported.inject), ['slots', 'locale'])
  assert.equal(typeof exported.apply, 'function')

  const deck = {
    slides: [
      {
        id: 's1',
        title: 'A page',
        narration: '第一句讲这个。第二句补充一点，第三句给出结论。',
        body: ['第一段正文会随着旁白写出来。'],
        code: { lang: 'js', code: 'const a = 1' },
      },
      {
        id: 's2',
        title: 'Second page',
        narration: '先听题，选项一，computed。选项二，watch。',
        body: ['先判断要值还是要做事。'],
        practice: { question: '选哪个？', options: ['computed', 'watch'], answer: 'computed', explanation: '派生值。' },
      },
    ],
  }
  const board = exported.__board.buildBoard(deck)
  const cardNodes = board.nodes.filter((node) => node.kind !== 'title')
  assert.equal(cardNodes.length, 4)
  for (const node of cardNodes) {
    assert.equal(Number.isInteger(node.slideIndex), true, `${node.id} must carry its slideIndex`)
    assert.equal(node.until > node.at, true, `${node.id} needs a positive writing window`)
  }
  const firstPageCards = cardNodes.filter((node) => node.slideIndex === 0)
  assert.deepEqual(Array.from(firstPageCards, (node) => node.id), ['s1:body-1', 's1:code'])
  assert.equal(firstPageCards[0].at < firstPageCards[1].at, true)
  const windows = exported.__board.narrationWindows(deck.slides[0].narration, firstPageCards.length)
  assert.equal(windows[0].start, 0)
  assert.equal(windows.at(-1).end, 1)
  assert.equal(windows.every((window) => window.end > window.start), true)

  // A shrinking download estimate must never erase written characters.
  const nextBoardRatio = exported.__board.nextBoardRatio
  assert.equal(nextBoardRatio(0.42, 0.2, true), 0.42)
  assert.equal(nextBoardRatio(0.42, 0.6, true), 0.6)
  assert.equal(nextBoardRatio(0.2, 4, true), 0.985)
  assert.equal(nextBoardRatio(0.9, 1, false), 1)

  // The exercise card belongs to the end of the page, not to a narration slot.
  const practice = board.nodes.find((node) => node.kind === 'practice')
  assert.equal(practice.at >= 0.9, true)
  assert.equal(practice.until > practice.at, true)
  // Playout telemetry drives the board clock, not network arrival.
  assert.equal(source.includes("type: 'played'"), true)
})
