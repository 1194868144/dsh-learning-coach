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
import { deliverPromptToSession, targetWorkspaceId } from '../lib/client/session-target.js'
import { overviewNeedsFallback } from '../lib/client/api.js'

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

test('overview recovers a cached subject that was removed from the desk', () => {
  const realEmptySubject = { subject: 'new-course', hasPlan: false }
  const realPlanSubject = { subject: 'computer-networks', hasPlan: true }
  // A removed subject is not in the directory's subjects list. Returning its
  // null plan must trigger a default re-read, not the "no plan" empty screen.
  assert.equal(overviewNeedsFallback({
    plan: null,
    subjects: [realEmptySubject, realPlanSubject],
    plans: [{ subject: 'computer-networks' }],
  }, 'vue'), true)
  // An explicitly selected subject that still exists but has no plan is a
  // legitimate empty state and must not be replaced by another subject.
  assert.equal(overviewNeedsFallback({
    plan: null,
    subjects: [realEmptySubject, realPlanSubject],
    plans: [{ subject: 'computer-networks' }],
  }, 'new-course'), false)
  // A normal selected-plan response and the default first read stay accepted.
  assert.equal(overviewNeedsFallback({
    plan: { subject: 'computer-networks' },
    subjects: [realPlanSubject],
    plans: [{ subject: 'computer-networks' }],
  }, 'computer-networks'), false)
  assert.equal(overviewNeedsFallback({
    plan: null,
    subjects: [realPlanSubject],
    plans: [{ subject: 'computer-networks' }],
  }, undefined), false)
  assert.equal(overviewNeedsFallback({ plan: null, subjects: [], plans: [] }, null), false)
})

test('overview hook drops a stale cached subject and re-reads the valid default', async () => {
  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  let definition
  const context = {
    console,
    URL,
    window: { __ModuleLoader__: { load(value) { definition = value } } },
    fetch: async (url) => {
      requests.push(url)
      const body = url.includes('subject=vue')
        ? {
            ok: true, subject: 'vue', plan: null,
            subjects: [{ subject: 'computer-networks' }, { subject: 'computer-principles' }],
            plans: [{ subject: 'computer-networks' }, { subject: 'computer-principles' }],
          }
        : {
            ok: true, subject: 'computer-networks', plan: { title: 'Networks', stages: [] },
            subjects: [{ subject: 'computer-networks' }, { subject: 'computer-principles' }],
            plans: [{ subject: 'computer-networks' }, { subject: 'computer-principles' }],
          }
      return { ok: true, status: 200, json: async () => body }
    },
  }
  const requests = []
  vm.runInNewContext(source, context, { filename: 'client.js' })

  // Enough React to exercise useOverview: one state cell and one ref cell,
  // with effects captured so this test can await the real load recursively.
  let cells = []
  let cursor = 0
  let effects = []
  const React = {
    useState(initial) {
      const index = cursor++
      if (!(index in cells)) cells[index] = typeof initial === 'function' ? initial() : initial
      return [cells[index], (next) => {
        cells[index] = typeof next === 'function' ? next(cells[index]) : next
      }]
    },
    useRef(initial) {
      const index = cursor++
      if (!(index in cells)) cells[index] = { current: initial }
      return cells[index]
    },
    useCallback(fn) { return fn },
    useEffect(fn) { effects.push(fn) },
  }
  const exported = definition.factory(() => React)
  const { lastOverviewSurface, useOverview } = exported.__overview
  lastOverviewSurface.subject = 'vue'
  lastOverviewSurface.data = { ok: true, subject: 'vue', plan: null }

  // The cached no-plan surface must not be painted as the empty state.
  cursor = 0; effects = []
  let surface = useOverview()
  assert.equal(surface.data, null)
  assert.equal(surface.loading, true)

  // Revalidation discovers vue is gone, discards the cache, and re-reads the
  // default desk without needing a page refresh.
  effects[0]()
  await new Promise((resolve) => setImmediate(resolve))
  cursor = 0; effects = []
  surface = useOverview()
  assert.equal(surface.loading, false)
  assert.equal(surface.data.subject, 'computer-networks')
  assert.equal(surface.data.plan.title, 'Networks')
  assert.deepEqual(requests.slice(0, 2), [
    '/dsh-learning-coach/api/overview?subject=vue',
    '/dsh-learning-coach/api/overview',
  ])
  assert.equal(lastOverviewSurface.subject, 'computer-networks')
  assert.equal(lastOverviewSurface.data.plan.title, 'Networks')
})

test('overview exposes only the current stage missing-point warnings', async (t) => {
  const { dataDir } = await fixture(t)
  const result = await buildOverview({ dataDir })
  assert.equal(result.subject, 'vue')
  assert.equal(result.plan.title, 'Vue panel fixture')
  assert.equal(result.progress.total, 4)
  assert.equal(result.progress.done, 1)
  assert.equal(result.progress.skipped, 0)
  assert.equal(result.progress.remaining, 3)
  // Percent is point-based: the fixture's finished lesson contributes all its
  // points, the in-progress ones only what was actually learned.
  assert.equal(result.progress.percent, Math.round((result.progress.pointsLearned / result.progress.pointsTotal) * 100))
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

test('overview keeps the full journal and every readable plan for the workspace', async (t) => {
  const { dataDir } = await fixture(t)
  const now = new Date(2026, 10, 25, 12, 0, 0)
  await appendLog(dataDir, 'vue', { event: 'mistake', kind: 'mistake', lessonId: 'l2', text: 'old but important', ts: new Date(2026, 10, 1, 8).toISOString() })
  for (let index = 0; index < 30; index += 1) {
    await appendLog(dataDir, 'vue', { event: 'note', text: `note ${index}`, ts: new Date(2026, 10, 25, 8, index).toISOString() })
  }
  const result = await buildOverview({ dataDir }, 'vue', now)
  assert.equal(result.recent.length, 24)
  assert.equal(result.journal.length, 33)
  assert.equal(result.journal.some((entry) => entry.event === 'mistake' && entry.text === 'old but important'), true)
  assert.equal(result.plans.length, 1)
  assert.equal(result.plans[0].subject, 'vue')
  assert.equal(result.plans[0].goal.summary, 'Build a panel')
  assert.equal(result.plans[0].stages.length, 2)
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
    URL,
    window: { __ModuleLoader__: { load(value) { definition = value } } },
  }
  vm.runInNewContext(source, context, { filename: 'client.js' })
  assert.equal(definition.id, 'dsh-learning-coach')
  const exported = definition.factory(() => ({ createElement: () => null }))
  assert.deepEqual(Array.from(exported.inject), ['slots', 'locale'])
  assert.equal(typeof exported.apply, 'function')

  // The redesigned pages read directly from the plan; these helpers must stay
  // deterministic and must not invent completion or study time.
  assert.equal(typeof exported.__ui.nextLearningPoint, 'function')
  const lesson = { points: ['one', 'two', 'three'], learnedPoints: [1, 2] }
  const nextPoint = exported.__ui.nextLearningPoint(lesson)
  assert.equal(nextPoint.index, 2)
  assert.equal(nextPoint.text, 'three')
  assert.equal(nextPoint.done, 2)
  assert.deepEqual({ ...exported.__ui.heroTitleParts('computed 与 watch') }, { lead: 'computed', rest: 'watch', connector: '&' })
  assert.deepEqual({ ...exported.__ui.heroTitleParts('计算机原理：从 0 和 1 到运行中的程序') }, { lead: '计算机原理：从 0', rest: '1 到运行中的程序', connector: '&' })
  assert.deepEqual({ ...exported.__ui.heroTitleParts('Arrays') }, { lead: 'Arrays', rest: '', connector: '' })
  assert.equal(exported.__ui.lessonBrief({ outline: '目标: 分清值与事。 内容: computed、watch 的细节。' }), '分清值与事。')
  assert.equal(exported.__ui.lessonBrief({ outline: '用连续内存讲清数组的代价。' }), '用连续内存讲清数组的代价。')
  assert.equal(exported.__ui.lessonMark('cs-core'), 'CS')
  assert.equal(exported.__ui.lessonMark('vue'), 'VUE')
  const titled = exported.__ui.sourceChip('Vue 官方文档 · computed https://vuejs.org/api/computed.html')
  assert.equal(titled.text, 'Vue 官方文档 · computed')
  assert.equal(titled.url, 'https://vuejs.org/api/computed.html')
  const bare = exported.__ui.sourceChip('https://www.openstax.org/books/calculus/pages/1-introduction')
  assert.equal(bare.text, 'openstax.org')
  assert.equal(bare.full, 'https://www.openstax.org/books/calculus/pages/1-introduction')
  assert.equal(exported.__ui.sourceChip('本地讲义').url, null)
  // No points declared anywhere: percent falls back to lesson count.
  assert.deepEqual({ ...exported.__ui.planProgress({
    stages: [{ lessons: [{ status: 'done' }, { status: 'todo' }, { status: 'skipped' }] }],
  }) }, { total: 3, done: 1, skipped: 1, pointsTotal: 0, pointsLearned: 0, percent: 67 })

  // With points, coverage drives the percentage instead of the lesson count.
  assert.equal(exported.__ui.planProgress({
    stages: [{ lessons: [
      { status: 'todo', points: ['a', 'b', 'c', 'd'], learnedPoints: [1, 2] },
      { status: 'done', points: ['e', 'f'] },
    ] }],
  }).percent, 67)
  assert.equal(exported.__ui.allPlanLessons({ stages: [{ lessons: [{ id: 'a' }, { id: 'b' }] }] }).length, 2)
  assert.equal(source.includes('function LearningHome'), true)
  assert.equal(source.includes('function LearningPlan'), true)
  assert.equal(source.includes('function LearningNotes'), true)
  // The plan header lists every route (not only the first two) as a switch,
  // and the lesson sources live on a full-width row so the third chip and the
  // "+N" badge cannot be clipped by the narrow side column.
  assert.equal(source.includes('dlc-headingStats dlc-routeSwitch'), true)
  assert.equal(source.includes('dlc-routeStat'), true)
  assert.equal(source.includes('plans.slice(0, 2)'), false)
  const routeSwitch = source.slice(source.indexOf('dlc-headingStats dlc-routeSwitch'), source.indexOf('dlc-headingStats dlc-routeSwitch') + 1200)
  assert.equal(routeSwitch.includes('...plans.map'), true)
  assert.equal(routeSwitch.includes('onSubject(item.subject)'), true)
  assert.equal(source.includes("className: 'dlc-sourceRow dlc-planSources'"), true)
  assert.equal(source.includes("t('homeProgressSummary', { done: progress.done, total: progress.total, points: progress.pointsLearned, pointTotal: progress.pointsTotal })"), true)
  assert.equal(source.includes("homeNav: '学习首页'"), true)
  assert.equal(source.includes("planNav: '学习计划'"), true)
  assert.equal(source.includes("notesNav: '错题与笔记'"), true)
  assert.equal(source.includes('dlc-homeHero'), true)
  assert.equal(source.includes('dlc-mainNav'), true)
  assert.equal(source.includes('data.journal || data.recent'), true)
  assert.equal(source.includes('noteRecordingShort'), true)
  assert.equal(source.includes('noteRecordingTitle'), true)
  assert.equal(source.includes('noteRecordingHint'), true)
  assert.equal(source.includes('dlc-homeNoteHint'), true)
  assert.equal(source.includes('dlc-recordHint'), true)

  // Closing the panel must not blank the desk or drop the last watched
  // position. The surface cache survives remounts; unmount/pagehide flush the
  // current page without waiting for a pause click.
  assert.equal(source.includes('const lastOverviewSurface = { subject: null, data: null }'), true)
  assert.equal(source.includes('let deskViewMemory ='), true)
  assert.equal(source.includes('let lectureLessonMemory ='), true)
  assert.equal(source.includes('const [view, setView] = React.useState(deskViewMemory)'), true)
  assert.equal(source.includes('const leaving = positionRef.current;'), true)
  assert.equal(source.includes('window.addEventListener(\'pagehide\', onPageHide)'), true)
  assert.equal(source.includes('flushPosition();'), true)
  assert.equal(source.includes('if (boardMode) reportRef.current'), false)

  const progressCalls = []
  context.fetch = async (url, init) => {
    progressCalls.push({ url, init })
    return { ok: true }
  }
  await exported.__progress.postLecturePosition({
    subject: 'vue', lessonId: 'l2', pageIndex: 3, ratio: 0.46, done: false,
  })
  assert.equal(progressCalls.length, 1)
  assert.equal(progressCalls[0].url, '/dsh-learning-coach/api/lecture/play')
  assert.equal(progressCalls[0].init.keepalive, true)
  assert.deepEqual(JSON.parse(progressCalls[0].init.body), {
    subject: 'vue', lessonId: 'l2', pageIndex: 3, ratio: 0.46, done: false,
  })
  // A missing lesson or page is not a position: no request, no false credit.
  await exported.__progress.postLecturePosition({ subject: 'vue', lessonId: '', pageIndex: 0, ratio: 0.4 })
  await exported.__progress.postLecturePosition({ subject: 'vue', lessonId: 'l2', pageIndex: -1, ratio: 0.4 })
  assert.equal(progressCalls.length, 1)

  // Applying the client must actually contribute the settings page, not only
  // mention it in source. The fake slot host records every registration.
  const registrations = []
  exported.apply({
    effect() { return () => {} },
    locale: { register() {}, bind() { return (key) => key } },
    inject() {},
    slots: {
      inject(_slot, register) { register() },
      register(options, component) { registrations.push({ options, component }); return () => {} },
    },
  })
  const settingsSection = registrations.find((entry) => entry.options.name === 'settings.section')
  assert.equal(settingsSection?.options.id, 'learning-panel')
  assert.equal(typeof settingsSection?.component, 'function')
  const settingsIcon = registrations.find((entry) => entry.options.name === 'settings.section.icon')
  assert.equal(settingsIcon?.options.id, 'learning-panel')
  assert.equal(typeof settingsIcon?.component, 'function')

  const deck = {
    slides: [
      {
        id: 's1',
        title: 'A page',
        narration: '第一句讲这个。第二句补充一点，第三句给出结论。',
        body: ['第一段正文会随着旁白写出来。'],
        code: { lang: 'js', code: 'const a = 1' },
        highlight: '第一句讲这个',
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
  assert.equal(board.nodes.some((node) => node.scratch), false)

  const cardNodes = board.nodes.filter((node) => node.kind !== 'title')
  assert.equal(cardNodes.length, 4)
  for (const node of cardNodes) {
    assert.equal(Number.isInteger(node.slideIndex), true, `${node.id} must carry its slideIndex`)
    assert.equal(node.until > node.at, true, `${node.id} needs a positive writing window`)
  }
  const firstPageCards = cardNodes.filter((node) => node.slideIndex === 0)
  assert.deepEqual(Array.from(firstPageCards, (node) => node.id), ['s1:say-1', 's1:code'])
  assert.equal(firstPageCards[0].at < firstPageCards[1].at, true)
  assert.equal(firstPageCards[0].text, '第一句讲这个。第二句补充一点，第三句给出结论。')
  assert.equal(firstPageCards.some((node) => node.id.includes('body')), false)
  const windows = exported.__board.narrationWindows(deck.slides[0].narration, firstPageCards.length)
  assert.equal(windows[0].start, 0)
  assert.equal(windows.at(-1).end, 1)
  assert.equal(windows.every((window) => window.end > window.start), true)

  // The board is the transcript, split into readable paragraphs that keep the
  // narration text intact and are timed to the words being spoken.
  const longNarration = '先看第一个判断。它决定这段逻辑是算出一个值。再看第二个判断。它决定要不要执行副作用。最后把两者合起来。就能选出正确的 API。判断完以后，还要检查数据从哪里来。以及值变了以后谁会跟着更新。'
  const spoken = exported.__board.narrationParagraphs(longNarration)
  assert.equal(spoken.length, 2)
  assert.equal(spoken.map((part) => part.text).join(''), longNarration)
  assert.equal(spoken[0].start, 0)
  assert.equal(spoken.at(-1).end, 1)
  assert.equal(spoken.every((part) => part.end > part.start), true)

  // No automatic circle around code. A page gets emphasis only when it names
  // one exact phrase, and that phrase lands on the matching node alone.
  assert.equal(cardNodes.every((node) => !node.key), true)
  assert.equal(firstPageCards.filter((node) => node.highlight === '第一句讲这个').length, 1)
  assert.equal(firstPageCards.find((node) => node.id === 's1:say-1').highlight, '第一句讲这个')
  assert.equal(firstPageCards.find((node) => node.id === 's1:code').highlight, '')
  const noInkBoard = exported.__board.buildBoard({ slides: [{ id: 'x', title: 'x', body: 'code here', code: { code: 'const x = 1' } }] })
  assert.equal(noInkBoard.nodes.every((node) => !node.highlight), true)

  // The dock is a subtitle: one clause, not the whole narration.
  const caption = exported.__board.narrationCaption
  assert.equal(caption('第一句讲这个。第二句补充一点，第三句给出结论。', 0), '第一句讲这个。')
  assert.equal(caption('第一句讲这个。第二句补充一点，第三句给出结论。', 0.8), '第三句给出结论。')
  assert.equal(caption('', 0.5), '')

  // A shrinking download estimate must never erase written characters.
  const nextBoardRatio = exported.__board.nextBoardRatio
  assert.equal(nextBoardRatio(0.42, 0.2, true), 0.42)
  assert.equal(nextBoardRatio(0.42, 0.6, true), 0.6)
  assert.equal(nextBoardRatio(0.2, 4, true), 0.985)
  assert.equal(nextBoardRatio(0.9, 1, false), 1)

  // Playout telemetry is reported in 85 ms batches. The final batch can land
  // a few frames before the decoded total, so exact equality would leave the
  // transport "playing" at 99.9% forever.
  const audioCompletion = exported.__board.audioCompletion
  assert.equal(audioCompletion({ total: 10, streaming: false }, 9.95, 0), true)
  assert.equal(audioCompletion({ total: 10, streaming: false }, 9.7, 0), false)
  assert.equal(audioCompletion({ total: 10, streaming: true }, 9.95, 0), false)
  assert.equal(audioCompletion({ total: 10, streaming: true }, 9.95, 5_000), true)
  assert.equal(audioCompletion(null, 0, 10_000), false)
  assert.equal(source.includes('audioCompletion(clock, playedSeconds, idleMs)'), true)
  assert.equal(source.includes('if (busy && !clock && idleMs > 15_000)'), true)
  assert.equal(source.includes('finishedIndexRef.current === index'), true)
  assert.equal(source.includes('ttsStalled'), true)

  // The exercise is written on the board at the end of the page, not in a
  // modal card, so its node must reserve room for question + options + answer.
  const practice = board.nodes.find((node) => node.kind === 'practice')
  assert.equal(practice.at >= 0.9, true)
  assert.equal(practice.until > practice.at, true)
  assert.equal(practice.h, exported.__board.practiceNodeHeight(deck.slides[1].practice))
  assert.equal(practice.h > 300, true)
  assert.equal(source.includes('dlc-practiceInline'), true)
  assert.equal(source.includes('dlc-practiceChoice'), true)
  assert.equal(source.includes('dlc-question'), false)
  // Space toggles playback (board voice included) and arrow keys walk steps.
  assert.match(source, /if \(event\.code === 'Space'\) \{\s*if \(event\.repeat\) return;\s*event\.preventDefault\(\);/)
  assert.match(source, /const forward = event\.key === 'ArrowRight' \|\| event\.key === 'ArrowDown';/)
  assert.ok(source.includes("target?.closest?.('button, a, [role=\"button\"], [role=\"tab\"], [role=\"menuitem\"]')"), 'typing and native button activation must win over shortcuts')
  assert.ok(source.includes("t('boardShortcutHint')"), 'shortcuts must be discoverable from the status bar')
  assert.ok(source.includes('event.currentTarget.focus?.({ preventScroll: true });'), 'clicking the canvas must release toolbar-button focus so Space shortcuts reach the player')
  assert.ok(source.includes('tabIndex: -1'), 'the board viewport must be programmatically focusable for the canvas-click focus handoff')
  assert.ok(source.includes('const boardProgress = resumeCursor >= 0 ? (resumeCursor + 1) / pageSteps : 0;'), 'a restored board must derive its ratio from the restored step cursor')
  assert.ok(source.includes('setRatio(boardProgress);'), 'the status bar ratio must be restored with the board step cursor')
  // Playout telemetry drives the board clock, not network arrival.
  assert.equal(source.includes("type: 'played'"), true)

  // Manual pan/zoom must suspend cinematic follow without touching playback.
  // Otherwise the 90 ms tick pulls the canvas back every 2.2 seconds.
  assert.match(source, /if \(!manualViewRef\.current && latest/)
  assert.match(source, /const focusNode = React\.useCallback\(\(node, smooth = true, options = \{\}\) => \{\s*[\s\S]*?if \(manualViewRef\.current\) return;/)
  assert.equal(source.includes('onLostPointerCapture: endPan'), true)
  assert.equal(source.includes('setManualView(false)'), true)

  // The timeline is a progress display, not a seek bar: no page buttons.
  // Arrow keys walk board steps; a paused page resumes from its exact ratio.
  assert.equal(source.includes('dlc-segments is-readonly'), true)
  assert.equal(source.includes('const goTo'), false)
  assert.equal(source.includes('onClick: () => goTo'), false)
  assert.ok(source.includes("const back = event.key === 'ArrowLeft' || event.key === 'ArrowUp';"))
  assert.equal(source.includes('fromRatio: here'), true)
  // Taught pages stay on the board (a chalkboard accumulates), but a page only
  // appears once it has actually been spoken: `revealed` is what gates it, so
  // pausing mid-page or resuming a lesson never paints what is still ahead.
  assert.equal(source.includes('const past = node.slideIndex < index;'), true)
  // The one interactive element keeps to its own page; everything else is gated
  // by `revealed` alone.
  assert.match(source, /visible: \(past \|\| node\.slideIndex === index\)\s*&& \(node\.kind !== 'practice' \|\| node\.slideIndex === index\)\s*&& \(overviewHere \|\| revealed\.has\(node\.id\)\)/)
  assert.equal(source.includes('dimmed: past'), false, 'taught pages must not be faded')
  assert.equal(source.includes('dimmed: false'), true)
  assert.equal(source.includes('.dlc-bnode.is-in.is-dim'), true)
  assert.equal(source.includes('MODEL_ROUTE'), true)
  assert.equal(source.includes('function ModelSettings'), true)
  assert.equal(source.includes('provider: form.provider, model: form.model, reasoningEffort: form.effort'), true)
  // Model choice is a generation/recovery setting, not classroom chrome.
  assert.equal(source.includes('dlc-modelPill'), false)
  assert.equal(source.includes('loadModelInfo'), false)
  assert.equal(source.includes('使用 DSH 当前默认模型'), false)
  // P0 in-class questions pause the player, answer inside the small window,
  // and leave both the board and the saved lecture untouched.
  assert.equal(source.includes("ASK_ROUTE = '/dsh-learning-coach/api/lecture/ask'"), true)
  assert.equal(source.includes('function buildAnswerBoard'), false)
  assert.equal(source.includes('scratch:'), false)
  assert.equal(source.includes('keepScratch'), false)
  assert.equal(source.includes('dlc-askPanel'), true)
  assert.equal(source.includes('dlc-dockAsk'), true)
  assert.equal(source.includes('dlc-askAnswer'), true)
  assert.equal(source.includes('askAnswer.summary'), true)
  assert.equal(source.includes('askQuestion'), true)
  assert.equal(source.includes('askOpen'), true)
  // The request needs the lesson id, not the slide id.
  assert.equal(source.includes('lessonId: current?.id'), true)
  // The old portrait Q&A drawer must stay gone.
  assert.equal(source.includes('dlc-qa'), false)
  assert.equal(source.includes('pauseForQuestion'), false)
  // The in-class history is session-only: it survives page changes, caps at
  // 20 entries, and is cleared when a lecture deck is loaded again.
  assert.equal(source.includes('const [askHistory, setAskHistory]'), true)
  assert.equal(source.includes('const [askHistoryOpen, setAskHistoryOpen]'), true)
  assert.equal(source.includes('setAskHistory((old) => [entry, ...old].slice(0, 20))'), true)
  assert.equal(source.includes('setAskHistory([])'), true)
  assert.equal(source.includes('askAnswer.question || askText'), true)
  assert.equal(source.includes('showHistoryEntry'), true)
  assert.equal(source.includes('askHistoryPage'), true)
  assert.equal(source.includes("askYou: '你问'"), true)
  assert.equal(source.includes("askYou: 'You asked'"), true)

  // Lecture model and voice settings live in the DSH settings page, not in
  // the classroom chrome. The forms are embedded, so they do not draw their
  // own modal/backdrop or capture Escape.
  assert.equal(source.includes('function LearningSettings'), true)
  assert.equal(source.includes("register('settings.section', { id: 'learning-panel'"), true)
  assert.equal(source.includes("register('settings.section.icon', { id: 'learning-panel'"), true)
  assert.equal(source.includes("settingsNav: '学习面板设置'"), true)
  // Each embedded form reports its stored value up, so the collapsed row can
  // show what is configured without opening it.
  assert.equal(source.includes('h(SpeechSettings, { t, onSummary: reporters.voice })'), true)
  assert.equal(source.includes('h(ModelSettings, { t, onSummary: reporters.model })'), true)

  // Sections collapse: the row carries the stored value and opens in place.
  assert.equal(source.includes('function SettingsFold'), true)
  assert.equal(source.includes("className: 'dlc-foldList'"), true)
  assert.equal(source.includes('open: open || undefined'), true, 'the first section opens by default')
  assert.equal((source.match(/onSummary\?\.\(summaryText, summaryBadge\)/g) || []).length, 4, 'every section reports its stored value')

  // The model pickers must not fall back to a native <select>: its popup is
  // drawn by the OS, so it arrives as a system-blue list on a paper-white page.
  assert.equal(source.includes('function Select('), true)
  assert.equal(source.includes("'aria-haspopup': 'listbox'"), true)
  const modelSettingsBlock = source.slice(
    source.indexOf('function ModelSettings'),
    source.indexOf('function DataDirSettings'),
  )
  assert.equal(modelSettingsBlock.includes("h('select'"), false, 'the settings forms draw their own select')
  assert.equal((modelSettingsBlock.match(/h\(Select, \{/g) || []).length, 3)

  // The classroom has to open from a chat turn. The host queues one command and
  // the client module polls for it — at module level, because the panel is not
  // mounted while the user reads the conversation.
  assert.equal(source.includes('function startClassroomWatch('), true)
  assert.equal(source.includes('function subscribeClassroom('), true)
  assert.equal(source.includes('/dsh-learning-coach/api/panel-command'), true)
  assert.equal(source.includes('selectPanel(PANEL_ID)'), true, 'arriving must reveal the panel, not just switch it while closed')
  assert.equal(source.includes('takePendingClassroomCommand()'), true, 'a command that landed while the panel was closed is claimed on mount')
  assert.equal(source.includes("startClassroomWatch(ctx, { layout: () => layoutService || ctx.get('layout') })"), true)
  assert.equal(source.includes('autoStart, onAutoStarted: () => setAutoStart(false)'), true)
  assert.equal(source.includes('startSlide(0, { reset: true, auto: boardMode })'), true, 'the called class starts through the same entry as the start card')
  assert.equal(source.includes('showSettings'), false)
  assert.equal(source.includes('showModel'), false)
  assert.equal(source.includes('dlc-ttsBackdrop'), false)
  assert.equal(source.includes('ttsOpenSettings'), false)
  assert.equal(source.includes('lectureModelChange'), false)

  // The panel can switch between the read-only dashboard and a knowledge map
  // built from the plan. Nodes are clickable but never mutate learning state.
  assert.equal(source.includes("KNOWLEDGE_ROUTE = '/dsh-learning-coach/api/knowledge'"), true)
  assert.equal(source.includes('function useKnowledge'), true)
  assert.equal(source.includes('function KnowledgeMap'), true)
  assert.equal(source.includes("viewPanel: '面板'"), true)
  assert.equal(source.includes("viewMap: '知识地图'"), true)
  assert.equal(source.includes('dlc-viewSwitch'), true)
  assert.equal(source.includes('dlc-mapStage'), true)
  assert.equal(source.includes('dlc-mapDetail'), true)
  // The map uses the page grid instead of a clipped horizontal strip; stage
  // titles wrap in full so later stages cannot lose their headings.
  assert.equal(source.includes("className: 'dlc-page dlc-mapPage'"), true)
  assert.equal(source.includes('.dlc-mapPage .dlc-mapCanvas{display:grid'), true)
  assert.equal(source.includes('.dlc-mapPage .dlc-mapStageHead strong{'), true)
  assert.equal(source.includes('white-space:normal;overflow:visible;text-overflow:clip'), true)
  assert.equal(source.includes('overflow-wrap:anywhere'), true)
  assert.equal(source.includes('mapNeedsWork'), true)
  assert.equal(source.includes('baselineMissing'), true)
  assert.equal(source.includes('probePrompt'), true)
  assert.equal(source.includes('onProbe: startProbe'), true)
  assert.equal(source.includes('onOpenLesson: openLesson'), true)

  // Starting or reopening a session is a single workspace navigation. The
  // workspace's reveal closes this panel atomically; closing it beforehand
  // aborts the new navigation and leaves the Continue button looking dead.
  const openChat = source.slice(source.indexOf('const openChat = React.useCallback'), source.indexOf('const openChatPanel = React.useCallback'))
  assert.equal(openChat.includes('workspace.openWorkspace(workspaceId'), true)
  assert.equal(openChat.includes('deliverPromptToSession(ctx, sessionId, prompt)'), true)
  assert.equal(openChat.includes("workspace.startSession(undefined, { prompt, whenDraftExists: 'append' })"), true)
  assert.equal(openChat.includes('selectPanel'), false)
  assert.equal(openChat.includes("t('sessionStartFailed')"), true)
  const openChatPanelStart = source.indexOf('const openChatPanel = React.useCallback')
  const openChatPanel = source.slice(openChatPanelStart, source.indexOf('const current = data?.current?.lesson', openChatPanelStart))
  assert.match(openChatPanel, /workspace\.openSession\(sessionId\);\s*return;/)

  // Resuming a paused page speaks from the current clause to the end of
  // the page, not from the first sentence again.
  const suffix = exported.__board.narrationSuffix
  assert.equal(suffix('', 0.5), '')
  assert.equal(suffix('第一句。第二句，第三句。', 0), '第一句。第二句，第三句。')
  assert.equal(suffix('第一句。第二句，第三句。', 0.5), '第二句，第三句。')
  assert.equal(suffix('第一句。第二句，第三句。', 1), '第三句。')

  // A teaching page is a sequence of spoken moves, each leaving one mark on
  // the board. It must not fall back to body/code cards or wire them into a
  // mind map.
  const stepDeck = {
    slides: [{
      id: 'teach',
      title: '先问值还是动作',
      highlight: 'computed',
      steps: [
        { kind: 'question', say: '先问：要一个值，还是要做一件事？' },
        { kind: 'example', say: '总价由单价和数量算出来，我们要的是值。' },
        { kind: 'conclusion', say: 'computed 算值，watch 做动作。' },
      ],
    }],
  }
  const stepBoard = exported.__board.buildBoard(stepDeck)
  const stepNodes = stepBoard.nodes.filter((node) => node.kind === 'step')
  assert.equal(stepNodes.length, 3)
  assert.equal(stepBoard.nodes.some((node) => node.kind === 'text' || node.kind === 'code'), false)
  assert.deepEqual(Array.from(stepNodes, (node) => node.stepKind), ['question', 'example', 'conclusion'])
  assert.equal(stepNodes[0].id, 'teach:step-1')
  assert.equal(stepNodes[0].h, exported.__board.stepNodeHeight(stepDeck.slides[0].steps[0]))
  assert.equal(stepNodes[0].at < stepNodes[1].at && stepNodes[1].at < stepNodes[2].at, true)
  assert.equal(stepNodes.filter((node) => node.highlight === 'computed').length, 1)
  assert.equal(stepNodes[2].highlight, 'computed')
  const stepLinks = stepBoard.links.filter((link) => link.from === 'teach:title')
  assert.equal(stepLinks.length, 0)
  assert.equal(exported.__board.stepWindows(stepDeck.slides[0].steps).at(-1).end, 1)
})

test('chat entry selects the active workspace and auto-sends the prompt into its session', async () => {
  const workspaces = {
    phase: 'ready',
    items: [
      { workspaceId: 'w-main', createdAt: '2026-01-01T00:00:00Z', sessionIds: ['s-main'] },
      { workspaceId: 'w-recent', createdAt: '2026-01-02T00:00:00Z', sessionIds: ['s-other'] },
    ],
  }
  const sessions = {
    phase: 'ready',
    byId: {
      's-main': { id: 's-main', updatedAt: 10, retainedBy: { mainView: 1 } },
      's-other': { id: 's-other', updatedAt: 100, retainedBy: {} },
    },
  }
  assert.equal(targetWorkspaceId(workspaces, sessions), 'w-main')
  const noMain = {
    ...sessions,
    byId: {
      's-main': { ...sessions.byId['s-main'], retainedBy: {} },
      's-other': sessions.byId['s-other'],
    },
  }
  assert.equal(
    targetWorkspaceId(workspaces, noMain),
    'w-recent',
  )
  assert.equal(
    targetWorkspaceId({ ...workspaces, phase: 'loading' }, noMain),
    undefined,
  )

  const sent = []
  const ctx = {
    get: (name) => (name === 'sessions' ? {
      scope: (id) => ({ get: (service) => (service === 'conversation' ? {
        send: async (text) => { sent.push([id, text]) },
      } : undefined) }),
    } : undefined),
  }
  assert.equal(await deliverPromptToSession(ctx, 's-main', '带我做练习并验收'), true)
  assert.deepEqual(sent, [['s-main', '带我做练习并验收']])

  const drafts = []
  const failingCtx = {
    get: (name) => (name === 'sessions' ? {
      scope: () => ({ get: () => ({
        send: async () => { throw new Error('refused') },
        input: { for: () => ({ setDraft: (text) => drafts.push(text) }) },
      }) }),
    } : undefined),
  }
  assert.equal(await deliverPromptToSession(failingCtx, 's-main', '留在草稿里的提示'), false)
  assert.deepEqual(drafts, ['留在草稿里的提示'])

  const actions = []
  const inputCtx = {
    get: (name) => (name === 'sessions' ? {
      scope: () => ({ get: () => ({
        input: { for: () => ({
          setDraft: (text) => actions.push(['draft', text]),
          submit: () => actions.push(['submit']),
        }) },
      }) }),
    } : undefined),
  }
  assert.equal(await deliverPromptToSession(inputCtx, 's-main', '无发送服务时提交草稿'), true)
  assert.deepEqual(actions, [['draft', '无发送服务时提交草稿'], ['submit']])
  assert.equal(await deliverPromptToSession({}, 's-main', 'missing'), false)
})

test('home resumes the lecture with its last page, offers a point entry, and board voice cache clears on switch/unmount', async () => {
  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')

  // Knowledge map "去这一节" opens the lecture player.
  const openLessonBody = source.slice(
    source.indexOf('const openLesson = React.useCallback'),
    source.indexOf('const startProbe = React.useCallback'),
  )
  assert.ok(openLessonBody.length > 0, 'openLesson must still exist')
  assert.equal(openLessonBody.includes('openChat'), false, 'openLesson must not open a chat session')
  assert.ok(openLessonBody.includes('openLessonLecture'), 'openLesson must open the player')

  const openSessionBody = source.slice(
    source.indexOf('const openSession = React.useCallback'),
    source.indexOf('const createPlan = React.useCallback'),
  )
  assert.ok(openSessionBody.includes('openLessonLecture(current.id)'), 'continue must resume the lecture for the current lesson')
  assert.ok(openSessionBody.includes('openChat(continuePrompt)'), 'continue may fall back to chat only without a lesson')

  const zh = JSON.parse(await fs.readFile(new URL('../locale/zh.json', import.meta.url), 'utf8'))

  const homeActions = source.slice(
    source.indexOf("className: 'dlc-homeActions'"),
    source.indexOf("className: 'dlc-homeProgress'"),
  )
  assert.ok(source.includes("t('resumeLecturePage'"), 'home must name the last lecture page when resuming')
  assert.ok(source.includes("t('listenLecture')"), 'home must fall back to the lecture entry when there is no saved page')
  assert.ok(homeActions.includes('lectureLabel'), 'home lecture button must use that computed label')
  assert.ok(homeActions.includes('onClick: onLecture'), 'home lecture button must open the player')
  assert.ok(homeActions.includes("t('startFromPoint'"), 'home must offer a start-at-current-point entry')
  assert.ok(source.includes('readLectureResume(data.subject, lesson.id)'), 'home must read the saved lecture page for the current lesson')
  assert.ok(source.includes('onLearnPoint: openLearnPoint'), 'home must receive the point entry handler')
  assert.ok(source.includes("openChat(t('pointPrompt'"), 'the point entry must ask the coach to start at that point')
  assert.ok(zh.panel.resumeLecturePage.includes('{page}'), 'resume label must show the page number')
  assert.ok(zh.panel.startFromPoint.includes('{index}'), 'point entry must show the point number')
  assert.equal(homeActions.includes("t('continueSimple')"), false, 'home must not use the ambiguous continue-classroom label')
  assert.ok(homeActions.includes("t('viewPlan')"), 'home secondary action must open the plan')

  const zhPanel = zh.panel
  assert.ok(zhPanel.homeProgressSummary.includes('{points}'), 'home must name learned points beside lessons')
  assert.ok(zhPanel.mapLegendNote && zhPanel.mapLegendVerified, 'knowledge map must explain learned vs verified')
  assert.ok(source.includes("className: 'dlc-mapLegend'"), 'knowledge map must render the legend')
  assert.equal(zhPanel.courseProgress, '学习点进度', 'the ring must label its ratio as learning-point progress')
  assert.equal(zhPanel.lessonProgress, '小节进度', 'plans without points must use a lesson-progress label')
  assert.ok(zhPanel.homeProgressSummary.startsWith('已学 {points} / {pointTotal} 学习点'), 'learned points must come before completed lessons')
  assert.ok(zhPanel.homeProgressSummary.includes('已完成 {done} / {total} 小节'), 'completed lessons must be named explicitly')
  assert.ok(zhPanel.pointsCompleted.includes('已学'), 'current-lesson points must say learned, not completed')
  assert.ok(zhPanel.stageLessonCount.startsWith('已完成'), 'lesson counts must say completed')
  assert.ok(zhPanel.planBudgetDetails.includes('计划投入'), 'plan rhythm must label the time as planned time')
  assert.ok(zhPanel.planBudgetDetails.includes('学习记录'), 'plan rhythm must separate active days from planned time')
  assert.ok(zhPanel.routeProgressSummary.includes('学习点进度'), 'route chips must explain what the percentage measures')
  assert.ok(source.includes("t('planBudgetDetails'"), 'home must use the explicit planned-time sentence')
  assert.ok(source.includes("progress.pointsTotal > 0 ? 'courseProgress' : 'lessonProgress'"), 'home must switch progress labels when there are no points')
  assert.ok(source.includes("t('routeProgressSummary'"), 'plan route chips must show the named progress summary')

  // Board voice cache must isolate keys by lesson and revoke Object URLs on
  // lesson switch and player unmount to prevent cross-lesson audio leaks.
  const prepareVoiceBody = source.slice(
    source.indexOf('const prepareBoardVoice = React.useCallback'),
    source.indexOf('// The voice drives the walk'),
  )
  assert.ok(prepareVoiceBody.includes('boardVoiceCacheKey({'), 'board voice cache key must be built in prepareBoardVoice')
  assert.ok(
    ['lessonId: lessonKey', 'target, cursor', 'voice, style, text', 'provider: config?.provider', 'model: config?.model', 'format: config?.format'].every((part) => prepareVoiceBody.includes(part)),
    'board voice cache key must include lesson id, voice, style, spoken text and provider identity',
  )

  const clearVoiceBody = source.slice(
    source.indexOf('const clearBoardVoiceCache = React.useCallback'),
    source.indexOf('const loadDeck = React.useCallback'),
  )
  assert.ok(clearVoiceBody.includes('boardDecodedRef.current.clear()'), 'cache cleanup must also release decoded audio buffers')
  assert.equal(clearVoiceBody.includes('URL.revokeObjectURL'), false, 'the board caches decoded data, not revocable blob URLs')
  assert.ok(clearVoiceBody.includes('cache.clear()'), 'cache cleanup must clear the map')

  const loadDeckHead = source.slice(
    source.indexOf('const loadDeck = React.useCallback'),
    source.indexOf('setStarted(false)'),
  )
  assert.ok(loadDeckHead.includes('clearBoardVoiceCache()'), 'loadDeck must clear board voice cache on lesson switch')

  const unmountBody = source.slice(
    source.indexOf('loadDeck();'),
    source.indexOf('}, [loadDeck, flushPosition, clearBoardVoiceCache]);'),
  )
  assert.ok(unmountBody.includes('clearBoardVoiceCache()'), 'unmount cleanup must clear board voice cache')

  // The player needs a pinned lesson and writes progress back.
  assert.ok(source.includes('setLectureLessonId'), 'player must accept a pinned lesson')
  assert.ok(source.includes("'/dsh-learning-coach/api/lecture/play'"), 'player must report progress back')
  assert.ok(source.includes('covers'), 'slides must carry explicit point coverage')
})

test('a board stays on its own lesson while the plan moves on', async () => {
  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  let definition
  vm.runInNewContext(source, { console, window: { __ModuleLoader__: { load(value) { definition = value } } } }, { filename: 'client.js' })
  const { pinnedLessonId } = definition.factory(() => ({ createElement: () => null })).__ui

  // Finishing a board writes progress back; that completes the lesson, and the
  // plan's current lesson becomes the next one. The player must not re-target
  // itself at it, otherwise the board the learner just walked disappears the
  // moment lesson N+1 starts.
  assert.equal(pinnedLessonId(null, 's1-l1', 's1-l2'), 's1-l1', 'a pinned board must not follow the plan')
  assert.equal(pinnedLessonId('s1-l1', null, 's1-l2'), 's1-l1', 'an explicit lesson wins over the plan')
  assert.equal(pinnedLessonId(null, null, 's1-l2'), 's1-l2', 'the first open snaps to the plan current lesson')
  assert.equal(pinnedLessonId(null, null, undefined), null, 'no plan lesson means nothing to pin')
  assert.equal(pinnedLessonId('s1-l4', 's1-l1', 's1-l2'), 's1-l4', 'switching lessons still works')

  // The player must resolve its lesson through the latch, not through whatever
  // the refreshed overview currently calls "current".
  assert.ok(source.includes('pinnedLessonId(lessonId, pinnedRef.current'), 'the player must latch the lesson it opened')
  assert.ok(source.includes('const current = pinnedId ? planned : data?.current?.lesson'), 'a pinned player must not fall back to a moving current lesson')

  // Both 讲义 entry points used to pass null ("follow the plan"). They now pin
  // the lesson at click time.
  const openLecture = source.slice(
    source.indexOf('const openLecture = React.useCallback'),
    source.indexOf('const openSession = React.useCallback'),
  )
  assert.ok(openLecture.length > 0, 'the 讲义 entry point must exist')
  assert.ok(openLecture.includes('openLessonLecture(current.id)'), 'the 讲义 button must pin the lesson it opened')
  assert.equal(source.includes('setLectureLessonId(null)'), false, 'nothing may open the player in follow mode any more')

  // The player is the only way back to an earlier board, so it carries the
  // lesson switcher; and a pinned player survives the plan running out of
  // current lessons (that happens exactly when the last board completes).
  assert.ok(source.includes('onOpenLesson: openLessonLecture'), 'the player needs a route back to an earlier board')
  assert.ok(source.includes('if (data && !data.current && !lectureLessonId) setLectureOpen(false)'), 'a pinned board must not be closed when the plan finishes')
})

test('lecture resumes where it stopped and never leaks unspoken pages', async () => {
  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  let definition
  vm.runInNewContext(source, {
    console,
    window: { __ModuleLoader__: { load(value) { definition = value } } },
  }, { filename: 'client.js' })
  const exported = definition.factory(() => ({ createElement: () => null }))
  const { taughtNodeIds } = exported.__ui
  assert.equal(typeof taughtNodeIds, 'function', 'restore logic must be testable')

  // Board laid out like a real 3-page deck: page 0 nodes at 0.05/0.5,
  // page 1 at 0.05/0.5, page 2 at 0.05/0.5.
  const board = {
    nodes: [
      { id: 'p0-a', slideIndex: 0, at: 0.05 },
      { id: 'p0-b', slideIndex: 0, at: 0.5 },
      { id: 'p1-a', slideIndex: 1, at: 0.05 },
      { id: 'p1-b', slideIndex: 1, at: 0.5 },
      { id: 'p2-a', slideIndex: 2, at: 0.05 },
      { id: 'p2-b', slideIndex: 2, at: 0.5 },
    ],
  }

  // Stopped 10% into page 1: page 0 fully written, page 1's first node written,
  // page 1's second node and all of page 2 must stay hidden.
  const resumed = taughtNodeIds(board, 1, 0.1)
  assert.deepEqual([...resumed].sort(), ['p0-a', 'p0-b', 'p1-a'])

  // Far into page 1: both of its nodes are written, page 2 still untouched.
  const deep = taughtNodeIds(board, 1, 0.9)
  assert.deepEqual([...deep].sort(), ['p0-a', 'p0-b', 'p1-a', 'p1-b'])
  assert.equal(deep.has('p2-a'), false, 'the page ahead must never be painted')

  // Fresh lesson: nothing is pre-written.
  assert.deepEqual([...taughtNodeIds(board, 0, 0)].sort(), [])

  // The restore must not depend on the stale render-time board, which is null
  // on the first load — that bug made resume silently a no-op.
  const loadDeck = source.slice(source.indexOf('const resume = readLectureResume('), source.indexOf('setIndex(resumePage);'))
  // The call may carry layout options (wide vs strip); what matters is that the
  // board is built from the freshly fetched deck, not from the render-time one.
  assert.ok(loadDeck.includes('buildBoard(deck'), 'restore must build the board from the fetched deck')
  assert.equal(loadDeck.includes('&& board)'), false, 'restore must not be gated on the previous render board')
})

test('figures size themselves from their shapes and never clip', async () => {
  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  let definition
  vm.runInNewContext(source, { console, window: { __ModuleLoader__: { load(value) { definition = value } } } }, { filename: 'client.js' })
  const board = definition.factory(() => ({ createElement: () => null })).__board

  // A figure made only of free shapes has no regions and no nodes, so a height
  // derived from regions alone would cut the drawing off at the bottom.
  const figure = {
    regions: [], boxes: [], nodes: [], links: [],
    shapes: [
      { id: 'box', type: 'rect', x: 20, y: 20, w: 160, h: 44, text: '状态' },
      { id: 'tip', type: 'text', x: 20, y: 300, text: '说明', size: 15 },
      { id: 'flow', type: 'polyline', x: 20, y: 330, w: 0, h: 0, points: [[0, 0], [120, 0], [120, 40]] },
    ],
    frames: [{ show: ['box', 'tip', 'flow'], focus: 'flow', note: '' }],
  }
  const nodeHeight = board.figureNodeHeight(figure)
  assert.ok(nodeHeight > 180, 'free shapes must contribute to the node height')
  const layout = board.layoutFigure(figure, nodeHeight - 62)
  assert.ok(layout.height >= 370, `canvas must reach the lowest shape, got ${layout.height}`)
  assert.ok(layout.height <= 520, 'canvas stays inside the declared maximum')

  // Whatever the caller passes, the drawing still fits.
  const cramped = board.layoutFigure(figure, 100)
  assert.ok(cramped.height >= 370, 'a short node height must not clip the figure')

  // An empty figure keeps the minimum board height instead of collapsing.
  assert.equal(board.layoutFigure({ regions: [], boxes: [], nodes: [], shapes: [] }, 300).height, 300)
})

test('braces, tones and wrapped text reach the shared geometry', async () => {
  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  let definition
  vm.runInNewContext(source, { console, window: { __ModuleLoader__: { load(value) { definition = value } } } }, { filename: 'client.js' })
  const board = definition.factory(() => ({ createElement: () => null })).__board

  const figure = {
    regions: [], boxes: [], nodes: [], links: [],
    shapes: [
      { id: 'box', type: 'rect', x: 40, y: 40, w: 200, h: 60, tone: 'success', dash: false },
      { id: 'span', type: 'brace', x: 40, y: 120, w: 200, h: 14, label: '宽度范围', tone: 'brand' },
      { id: 'arrow', type: 'arrow', x: 40, y: 110, w: 200, h: 0, double: true, dash: false },
      { id: 'note', type: 'text', x: 40, y: 160, text: '第一行\n第二行', lines: ['第一行', '第二行'], size: 12 },
    ],
    frames: [{ show: ['box', 'span', 'arrow', 'note'], focus: 'span', note: '' }],
  }
  const layout = board.layoutFigure(figure, 0)
  const byId = (id) => layout.shapes.find((shape) => shape.id === id)

  assert.equal(byId('box').tone, 'success')
  assert.equal(byId('box').dash, false)
  assert.equal(byId('arrow').double, true)

  const brace = byId('span')
  assert.match(brace.d, /^M 40 120 Q/)
  assert.equal(brace.label, '宽度范围')
  assert.equal(brace.labelX, 140)
  assert.ok(brace.labelY > 120, 'a bottom brace puts its label below the tip')

  // Two lines take more vertical room than one, so the canvas must grow.
  const single = board.layoutFigure(
    { ...figure, shapes: [{ ...figure.shapes[3], text: '第一行', lines: ['第一行'] }] },
    0,
  )
  assert.ok(layout.height > single.height, 'the second line must extend the canvas')

  // figureNodeHeight() has to see braces too, not only rects and nodes.
  assert.ok(board.figureNodeHeight(figure) >= 180)
})

test('entity links choose the near sides and keep the whole arrow outside its target', async () => {
  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  let definition
  vm.runInNewContext(source, { console, window: { __ModuleLoader__: { load(value) { definition = value } } } }, { filename: 'client.js' })
  const board = definition.factory(() => ({ createElement: () => null })).__board

  const distanceOutside = (point, rect) => {
    const dx = Math.max(rect.x - point.x, 0, point.x - rect.x - rect.w)
    const dy = Math.max(rect.y - point.y, 0, point.y - rect.y - rect.h)
    return Math.hypot(dx, dy)
  }
  const cases = [
    [{ x: 20, y: 60, w: 40, h: 40 }, { x: 180, y: 60, w: 40, h: 40 }],
    [{ x: 180, y: 60, w: 40, h: 40 }, { x: 20, y: 60, w: 40, h: 40 }],
    [{ x: 100, y: 20, w: 40, h: 40 }, { x: 100, y: 180, w: 40, h: 40 }],
    [{ x: 180, y: 20, w: 40, h: 40 }, { x: 100, y: 180, w: 40, h: 40 }],
  ]
  for (const [from, to] of cases) {
    const geom = board.figureLinkPath(from, to)
    assert.ok(distanceOutside({ x: geom.x1, y: geom.y1 }, from) >= 3 - 1e-8, 'source stroke starts outside its node')
    assert.ok(distanceOutside({ x: geom.x2, y: geom.y2 }, to) >= 5 - 1e-8, 'target arrow tip sits cleanly outside the node')
    const centerDx = to.x + to.w / 2 - from.x - from.w / 2
    const centerDy = to.y + to.h / 2 - from.y - from.h / 2
    const tangentX = geom.x2 - geom.c2x
    const tangentY = geom.y2 - geom.c2y
    assert.ok(Math.abs(centerDx * tangentY - centerDy * tangentX) < 1e-8, 'arrow points along the actual node direction')
    assert.ok(centerDx * tangentX + centerDy * tangentY > 0, 'arrow points into, not away from, the target')
  }

  const vertical = board.figureLinkPath(cases[2][0], cases[2][1])
  assert.equal(vertical.y2, cases[2][1].y - 5)
  assert.ok(vertical.y2 > vertical.y1, 'a downward link ends above the lower node')
  assert.ok(vertical.labelX > vertical.x2, 'a vertical link label sits beside, not over, the arrow')
  assert.equal(vertical.labelAlign, 'left')

  // JPEG export must use the very same control points and arrow tangent as SVG.
  assert.ok(source.includes('ctx.bezierCurveTo(link.geom.c1x, link.geom.c1y, link.geom.c2x, link.geom.c2y, link.geom.x2, link.geom.y2)'))
  assert.ok(source.includes('paintArrowHead(ctx, link.geom.c2x, link.geom.c2y, link.geom.x2, link.geom.y2'))
})

test('a figure frame reveals objects in written order and links after both ends', async () => {
  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  let definition
  vm.runInNewContext(source, { console, window: { __ModuleLoader__: { load(value) { definition = value } } } }, { filename: 'client.js' })
  const board = definition.factory(() => ({ createElement: () => null })).__board

  const layout = {
    // Layout order is deliberately the reverse of the narration order: the
    // stagger must follow frame.show, not wherever the objects happen to sit.
    byId: new Map([['c', {}], ['b', {}], ['a', {}]]),
    links: [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }],
  }
  const reveal = board.figureRevealDelays({ show: ['a', 'b', 'c'] }, layout)
  assert.equal(reveal.get('a'), 0)
  assert.equal(reveal.get('b'), 90)
  assert.equal(reveal.get('c'), 180)
  assert.ok(reveal.get('edge:0') > reveal.get('b'), 'the first link waits for its later endpoint')
  assert.ok(reveal.get('edge:1') > reveal.get('c'), 'the second link waits for its later endpoint')
  assert.ok(reveal.get('edge:1') > reveal.get('edge:0'), 'links are ordered too')

  // Duplicated or hidden ids cannot add phantom beats.
  const duplicate = board.figureRevealDelays({ show: ['a', 'b', 'a', 'ghost'] }, layout)
  assert.equal(duplicate.get('a'), 0)
  assert.equal(duplicate.get('b'), 90)
  assert.equal(duplicate.has('ghost'), false)

  // A link whose endpoint is absent must not appear before that endpoint does.
  const partial = board.figureRevealDelays({ show: ['a'] }, layout)
  assert.equal(partial.has('edge:0'), false)

  // The stagger is applied by the renderer as animation-delay, and motion
  // sensitivity is respected.
  assert.ok(source.includes("animationDelay: `${reveal.get(key) ?? 0}ms`"))
  assert.ok(source.includes('animation:dlc-figIn .46s'))
  assert.ok(source.includes('@media (prefers-reduced-motion:reduce)'))
})

test('a line label sits clear of its own stroke', async () => {
  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  let definition
  vm.runInNewContext(source, { console, window: { __ModuleLoader__: { load(value) { definition = value } } } }, { filename: 'client.js' })
  const board = definition.factory(() => ({ createElement: () => null })).__board

  const horizontal = board.figureLabelAnchor({ x1: 40, y1: 100, x2: 240, y2: 100 })
  assert.equal(horizontal.align, 'center')
  assert.ok(horizontal.y < 100, 'a horizontal label sits above the line')

  const vertical = board.figureLabelAnchor({ x1: 100, y1: 40, x2: 100, y2: 240 })
  assert.equal(vertical.align, 'left')
  assert.ok(vertical.x > 100, 'a vertical label sits beside the line')

  // A diagonal label must clear the stroke instead of sitting on top of it.
  const diagonal = board.figureLabelAnchor({ x1: 100, y1: 100, x2: 300, y2: 200 })
  const offLine = ((diagonal.y - 150) - 0.5 * (diagonal.x - 200)) / Math.hypot(1, 0.5)
  assert.ok(Math.abs(offLine) > 8, 'a diagonal label is offset perpendicular to the stroke')
  const layout = board.layoutFigure({
    regions: [], boxes: [], nodes: [], links: [],
    shapes: [{ id: 'd', type: 'arrow', x: 100, y: 100, w: 200, h: 100, label: '启动时读' }],
    frames: [{ show: ['d'], focus: '', note: '' }],
  }, 0)
  assert.equal(layout.shapes[0].label, '启动时读')
})

test('pausing or leaving reports the stop point, not only page completion', async () => {
  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')

  // The player used to report only when a page played to the end, so pausing
  // mid-page (the most common way to stop) never reached the plan at all.
  const toggle = source.slice(source.indexOf('const toggle = React.useCallback'), source.indexOf('const chooseAnswer = React.useCallback'))
  assert.ok(toggle.includes('reportRef.current('), 'pausing must report the position reached')

  const escape = source.slice(source.indexOf("if (event.key === 'Escape')"), source.indexOf('const tag = event.target?.tagName'))
  assert.ok(escape.includes('reportRef.current('), 'leaving the player must report too')

  // And the report must carry the real playhead, not a hardcoded 1.0 — else
  // stopping 10% into a page would claim the page was fully taught.
  assert.ok(source.includes('reportRef.current(currentSlide, 1)'), 'page completion reports fully')
  assert.ok(source.includes('reportRef.current(state.deck?.slides?.[index], ratioRef.current)'), 'pause/leave report the actual playhead')
})

test('home reflects lecture progress without a manual refresh', async () => {
  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  // The knowledge map reloads on every visit but the home page read its
  // snapshot once on mount. So lecture progress showed up in the map while
  // home stayed at 0/6 — a silent data-channel split, not a caching bug.
  assert.ok(source.includes('onProgressRefresh: load'), 'player must be wired to the overview loader')
  assert.ok(source.includes('onProgressRefresh(data?.subject, true)'), 'refresh must be quiet, no spinner on page turn')
  assert.ok(source.includes('response?.ok && typeof onProgressRefresh'), 'refresh only fires after the server accepts the write')
  // Guard against a stale async hop overwriting a freshly switched lesson.
  assert.ok(source.includes('serialAtPost !== deckSerial.current'), 'stale lesson write must not clobber the new one')
})

test('overview preserves old mistakes past 200 log entries and exposes mistakes list', async (t) => {
  const { dataDir } = await fixture(t)
  await appendLog(dataDir, 'vue', {
    event: 'mistake', kind: 'mistake', lessonId: 'l1', text: 'oldest mistake beyond 200',
    ts: new Date(2026, 9, 1, 8).toISOString(),
  })
  for (let index = 0; index < 210; index += 1) {
    await appendLog(dataDir, 'vue', {
      event: 'lesson_progress', lessonId: 'l2', text: `progress ${index}`,
      ts: new Date(2026, 10, 25, 8, Math.floor(index / 60), index % 60).toISOString(),
    })
  }
  const result = await buildOverview({ dataDir }, 'vue', new Date(2026, 10, 25, 12, 0, 0))
  assert.equal(result.recent.length, 24)
  assert.equal(result.mistakes.some((entry) => entry.text === 'oldest mistake beyond 200'), true)
  assert.equal(result.journal.some((entry) => entry.text === 'oldest mistake beyond 200'), true)
})

test('client P1 fixes: mastery>=1 filtering, map due filter & details, 404 progress poll, independent baseline lists', async () => {
  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  let definition
  vm.runInNewContext(source, { console, window: { __ModuleLoader__: { load(value) { definition = value } } } }, { filename: 'client.js' })
  const ui = definition.factory(() => ({ createElement: () => null })).__ui

  const nowMs = Date.parse('2026-12-09T12:00:00.000Z')
  assert.equal(ui.isReviewCardDue({ mastery: 0.7, nextReviewAt: '2026-12-08T00:00:00.000Z' }, nowMs), true)
  assert.equal(ui.isReviewCardDue({ mastery: 1, nextReviewAt: '2026-12-08T00:00:00.000Z' }, nowMs), false)
  assert.equal(ui.isReviewCardDue({ mastery: 0.5, nextReviewAt: '2026-12-10T00:00:00.000Z' }, nowMs), false)

  assert.ok(source.includes('mapFilterDueOnly'), 'KnowledgeMap must provide due-review filter label')
  assert.ok(source.includes('dlc-mapReview'), 'KnowledgeMap detail aside must render review status block')
  assert.ok(source.includes('PROGRESS_ROUTE}?subject='), 'loadDeck 404 path must query PROGRESS_ROUTE')
  assert.equal(source.includes('held[index]'), false, 'LearningNotes must not pair gaps[index] with held[index]')
  assert.ok(source.includes('dlc-reviewGroups'), 'LearningNotes must render gaps and held independently')
  assert.ok(source.includes("entry.slideIndex === targetIndex && entry.answer?.scope === 'in'"), 'askQuestion must include in-scope follow-up history from the current slide')
  assert.ok(source.includes('...(position.practice ? { practice: position.practice } : {})'), 'PLAY_ROUTE payload must include submitted practice outcome')
})

test('topbar subject picker shows the full name on wide screens and keeps the full text accessible', async () => {
  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  assert.ok(source.includes('.dlc-subject{max-width:min(460px,34vw)'), 'wide-screen subject picker must have room for the full plan name')
  assert.ok(source.includes("title: activeSubject ? `${lessonMark(activeSubject.subject)} · ${activeSubject.title}` : undefined"), 'subject picker must expose the full name as a hover title')
  assert.ok(source.includes("'aria-label': activeSubject ? `${t('studyData')} · ${lessonMark(activeSubject.subject)} · ${activeSubject.title}` : t('studyData')"), 'subject picker must expose the full name to assistive technology')
})

test('home consolidation uses real due reviews, failed acceptance, learned points and mistakes', async () => {
  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  let definition
  vm.runInNewContext(source, { console, window: { __ModuleLoader__: { load(value) { definition = value } } } }, { filename: 'client.js' })
  const ui = definition.factory(() => ({ createElement: () => null })).__ui
  const nowMs = Date.parse('2026-12-14T12:00:00.000Z')
  const plan = {
    stages: [{
      id: 's1', title: '阶段一', lessons: [
        {
          id: 'l1', title: '极限', status: 'learning', points: ['定义', '性质'], learnedPoints: [1, 2],
          acceptance: { command: 'npm test' }, lastVerify: { pass: false },
          review: {
            1: { mastery: 0.5, nextReviewAt: '2026-12-13T12:00:00.000Z', reviewCount: 2 },
            2: { mastery: 1, nextReviewAt: '2026-12-01T12:00:00.000Z', reviewCount: 4 },
          },
        },
        {
          id: 'l2', title: '连续', status: 'done', points: ['定义'], learnedPoints: [1],
          acceptance: { command: 'npm test' }, lastVerify: { pass: true }, review: {},
        },
        { id: 'l3', title: '导数', status: 'learning', points: ['定义'], learnedPoints: [1], review: {} },
      ],
    }],
    goal: { baseline: { gaps: ['baseline gap should not drive consolidation'] } },
  }
  const data = {
    mistakes: [
      { event: 'mistake', text: 'older mistake' },
      { kind: 'mistake', text: 'recent mistake' },
      { event: 'note', text: 'not a mistake' },
    ],
    journal: [{ event: 'note', text: 'chat note' }],
  }
  const result = ui.homeConsolidation(data, plan, nowMs)
  assert.equal(result.dueCount, 1)
  assert.equal(result.dueReview[0].lessonId, 'l1')
  assert.equal(result.dueReview[0].point, 1)
  assert.equal(result.failedCount, 1)
  assert.equal(result.pendingPoints, 3)
  assert.equal(result.mistakeCount, 2)
  assert.equal(result.latestMistakeText, 'recent mistake')
})

test('lecture progress shows page, step and page audio progress exactly once', async () => {
  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  assert.ok(source.includes("t('boardStepOfPage'"), 'dock should label the step as page-local')
  assert.ok(source.includes("t('boardDuration'"), 'dock meta should show duration only')
  assert.ok(source.includes("h('strong', null, currentSlide.title)"), 'dock should show the slide title instead of repeating the learning-point counter')
  assert.equal(source.includes("h('div', { className: 'dlc-dockMeta' }, h('span', null, `${index + 1} / ${total}`)"), false, 'page counter must not repeat in dock meta')
  assert.equal(source.includes("boardStepOf', { step: (boardCursor ?? -1) + 1, total: pageState?.steps?.length || 1 })} · ${boardAudio"), false, 'canvas status pill must not repeat the step counter')
  assert.ok(source.includes("t('boardPagePercent'"), 'page-local audio progress must be labelled')

  for (const file of ['zh.json', 'en.json']) {
    const locale = JSON.parse(await fs.readFile(new URL(`../locale/${file}`, import.meta.url), 'utf8')).panel
    for (const key of ['boardStepOfPage', 'boardPagePercent', 'boardDuration', 'boardPage']) {
      assert.equal(typeof locale[key], 'string', `${file} must define ${key}`)
    }
  }
})

test('panel responds to its own width inside DSH instead of window media queries', async () => {
  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  assert.ok(source.includes('.dlc-panel{container-type:inline-size;container-name:dlcpanel}'), 'panel must be a size container')
  assert.ok(source.includes('@container dlcpanel (max-width:1180px)'), 'topbar must compact when the DSH panel is narrow')
  assert.ok(source.includes('@container dlcpanel (max-width:900px)'), 'panel must switch to menu navigation when very narrow')
  assert.ok(source.includes('@container dlcpanel (max-width:760px)'), 'home hero must stack at narrow panel width')
  assert.ok(source.includes('.dlc-subject{max-width:400px}'), 'container rules must give the subject select enough width to show the full name')
  assert.ok(source.includes('.dlc-pageHeading{grid-template-columns:1fr;gap:20px;align-items:start}'), 'plan heading must stack instead of squeezing its title')
  assert.equal(
    source.includes('grid-template-columns:minmax(0,1.35fr) minmax(240px,.75fr);padding:28px 28px;gap:20px'),
    true,
    'home hero keeps two columns at the 900-1180px container range',
  )
  const container1180 = source.slice(source.indexOf('@container dlcpanel (max-width:1180px)'), source.indexOf('@container dlcpanel (max-width:900px)'))
  const container900 = source.slice(source.indexOf('@container dlcpanel (max-width:900px)'), source.indexOf('@container dlcpanel (max-width:760px)'))
  assert.equal(container1180.includes('.dlc-mapBaseline'), false, 'knowledge-map baseline must not claim the full row while the hero is still horizontal')
  assert.ok(container900.includes('.dlc-mapPage .dlc-mapHero{flex-direction:column;padding:22px 24px;gap:18px}'), 'knowledge-map hero must stack below 900px')
  assert.ok(container900.includes('.dlc-mapPage .dlc-mapBaseline{width:100%;max-width:none}'), 'stacked knowledge-map baseline must fill the column below 900px')
})

test('lecture status announcements and shortcuts are discoverable without flooding screen readers', async () => {
  const page = await fs.readFile(new URL('../lib/client/pages/lecture.js', import.meta.url), 'utf8')
  const built = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  assert.ok(page.includes("className: 'dlc-srOnly', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true'"), 'only the step/state sentence should be announced')
  assert.ok(page.includes("'aria-hidden': 'true'"), 'the fast-changing percentage must stay out of the live region')
  assert.ok(page.includes("'aria-controls': 'dlc-shortcut-help'"), 'shortcut button must point at its help panel')
  assert.ok(page.includes("'aria-expanded': shortcutOpen ? 'true' : 'false'"), 'shortcut button must expose its open state')
  assert.ok(page.includes("className: 'dlc-shortcutPanel'"), 'shortcut help must have a visible panel')
  assert.ok(page.includes("if (materialOpen) { setMaterialOpen(false); return; }"), 'Escape must close the source drawer first')
  assert.ok(page.includes("if (sourcesOpen) { setSourcesOpen(false); return; }"), 'Escape must close the source panel before leaving the lecture')
  assert.ok(page.includes("if (shortcutOpen) { setShortcutOpen(false); return; }"), 'Escape must close shortcut help before leaving the lecture')
  assert.ok(page.includes("if (ttsConfigOpen || askOpen || shortcutOpen || materialOpen || sourcesOpen) return;"), 'voice settings and other panels must pause playback shortcuts')
  assert.ok(page.includes('const boardStatusText = boardMode'), 'status text must be shared by the visible pill and the live region')
  assert.ok(built.includes('.dlc-srOnly{position:absolute!important'), 'the live-only region must use the sr-only style')
  assert.ok(built.includes('.dlc-panel *,.dlc-settingsPage *{animation-duration:.001ms!important'), 'reduced motion must cover panel animations, including ink marks')

  for (const file of ['zh.json', 'en.json']) {
    const locale = JSON.parse(await fs.readFile(new URL(`../locale/${file}`, import.meta.url), 'utf8')).panel
    for (const key of ['boardShortcuts', 'shortcutPlayKey', 'shortcutPlay', 'shortcutStepKey', 'shortcutStep', 'shortcutFollowKey', 'shortcutFollow', 'shortcutEscapeKey', 'shortcutEscape']) {
      assert.equal(typeof locale[key], 'string', `${file} must define ${key}`)
    }
  }
})

test('chat handoff helpers are included in the built client bundle', async () => {
  const built = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  assert.ok(built.includes('function targetWorkspaceId('), 'targetWorkspaceId must be in the browser bundle')
  assert.ok(built.includes('function deliverPromptToSession('), 'deliverPromptToSession must be in the browser bundle')
})

test('the board workspace keeps a persistent contents rail and a whole-page overview', async () => {
  const page = await fs.readFile(new URL('../lib/client/pages/lecture.js', import.meta.url), 'utf8')
  const built = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  assert.ok(page.includes("className: 'dlc-outline dlc-boardRail'"), 'the contents rail lives beside the viewport')
  assert.ok(page.includes("h('div', { className: 'dlc-boardStage' },"), 'rail and viewport share the board stage')
  assert.ok(page.includes('const [pageOverview, setPageOverview] = React.useState(false);'), 'overview is a board mode')
  assert.ok(page.includes("if (manualViewRef.current || pageOverviewRef.current) return;"), 'queued focus timers must not pull the camera out of overview')
  assert.equal(page.split('if (pageOverviewRef.current) return;').length - 1, 2, 'panning and wheel zoom stay disabled while the whole page is shown')
  assert.ok(page.includes("if (pageOverview) { resetCanvas(); return; }"), 'Escape leaves overview first')
  assert.ok(page.includes("if (ttsConfigOpen || askOpen || shortcutOpen || materialOpen || sourcesOpen) return;"), 'voice settings and source panels must also pause board shortcuts')
  assert.ok(page.includes("if (slideIndex === index) {"), 'clicking the current outline row resets the camera')
  assert.ok(page.includes("pageOverview ? undefined : chooseAnswer"), 'practice controls are inert in overview')
  assert.ok(page.includes("boardStepRef.current?.(1, { keepOverview: true })"), 'voice auto-advance must not close overview')
  assert.ok(built.includes('.dlc-boardStage{position:relative;display:flex;flex:1;min-width:0;min-height:0}'), 'stage layout ships in the client bundle')
  assert.ok(built.includes('.dlc-boardStage .dlc-outline.dlc-boardRail{'), 'rail layout ships in the client bundle')
  assert.ok(built.includes('.dlc-outlineTag.is-code{'), 'card-kind tags ship in the client bundle')
  assert.ok(built.includes('button.dlc-zoomOverview{'), 'overview button ships in the client bundle')
  for (const file of ['zh.json', 'en.json']) {
    const locale = JSON.parse(await fs.readFile(new URL(`../locale/${file}`, import.meta.url), 'utf8')).panel
    for (const key of ['boardOverview', 'boardOverviewHint', 'boardOutlinePracticeTag', 'boardOutlineFigureTag', 'boardOutlineCodeTag']) {
      assert.equal(typeof locale[key], 'string', `${file} must define ${key}`)
    }
  }
})

test('responsive topbar and page heading avoid overlap when the panel narrows', async () => {
  const css = await fs.readFile(new URL('../lib/client/styles.css', import.meta.url), 'utf8')
  const entry = await fs.readFile(new URL('../lib/client/index.js', import.meta.url), 'utf8')
  assert.match(css, /\.dlc-topbar\{flex-direction:row;flex-wrap:nowrap/)
  assert.match(css, /\.dlc-mainNav\.dlc-viewSwitch\{[^}]*flex:0 0 auto/)
  assert.match(css, /@container dlcpanel \(max-width:860px\)\{[\s\S]*?\.dlc-mainNav\.dlc-viewSwitch\{[\s\S]*?order:3;flex:1 0 100%/)
  assert.match(css, /@container dlcpanel \(max-width:560px\)\{[\s\S]*?\.dlc-topbar\{flex-direction:row;flex-wrap:wrap/)
  assert.match(css, /\.dlc-subjectTriggerBadge\{[^}]*padding:0 6px;border-radius:999px/)
  assert.match(css, /@container dlcpanel \(max-width:1080px\)\{[\s\S]*?\.dlc-pageHeading\{grid-template-columns:1fr/)
  assert.match(entry, /new ResizeObserver\(measure\)/)
})
