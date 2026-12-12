import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import {
  addLessonExtension,
  appendLog,
  assertLogKind,
  assertSubject,
  buildReviewQueue,
  currentLesson,
  findLesson,
  formatLogEntry,
  nextLessonOf,
  listSubjects,
  logPath,
  markLessonDone,
  markPointLearned,
  normalizePlan,
  planMarkdownPath,
  planPath,
  progress,
  readLogMistakes,
  readLogTail,
  readPlan,
  renderPlanMarkdown,
  resolveInsideSubject,
  savePlan,
  structureKey,
  subjectDir,
  unlearnedPoints,
  withLock,
} from '../lib/store.js'

async function tempDir(t) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'lc-store-'))
  t.after(() => fs.rm(dir, { recursive: true, force: true }))
  return dir
}

function lesson(id, extra = {}) {
  return {
    id,
    title: `Lesson ${id}`,
    outline: `Practice ${id}`,
    points: [`${id} point one`, `${id} point two`, `${id} point three`, `${id} point four`],
    acceptance: {
      command: 'node check.mjs',
      cwd: `exercises/${id}`,
      selfTest: { command: 'node selftest.mjs' },
    },
    ...extra,
  }
}

function planInput(extra = {}) {
  return {
    title: 'Test plan',
    goal: {
      summary: 'Finish the test plan',
      level: 'some basics',
      timeBudget: '1h/day',
      success: ['one', 'two'],
    },
    stages: [
      { id: 's1', title: 'Stage one', lessons: [lesson('l1'), lesson('l2')] },
      { id: 's2', title: 'Stage two', lessons: [lesson('l3')] },
    ],
    ...extra,
  }
}

test('subject and path validation rejects traversal and odd slugs', () => {
  assert.equal(assertSubject('vue'), 'vue')
  assert.equal(assertSubject('java-web-2'), 'java-web-2')
  for (const bad of ['Vue', '../vue', 'a/b', '', 'a b', '-vue', 'x'.repeat(41)]) {
    assert.throws(() => assertSubject(bad), /subject/)
  }

  const base = path.join(os.tmpdir(), 'study', 'learning')
  assert.equal(subjectDir(base, 'vue'), path.join(base, 'vue'))
  assert.throws(() => resolveInsideSubject(base, 'vue', '../escape'), /越界/)
  for (const outside of ['D:/elsewhere', 'D:\\elsewhere', 'z:anything']) {
    assert.throws(() => resolveInsideSubject(base, 'vue', outside), /越界/)
  }
  assert.equal(resolveInsideSubject(base, 'vue', 'exercises/l1'), path.join(base, 'vue', 'exercises', 'l1'))
})

test('normalizePlan builds revision 1 with todo lessons and optional fields', () => {
  const { plan, reopened } = normalizePlan('vue', planInput(), null)
  assert.equal(plan.subject, 'vue')
  assert.equal(plan.revision, 1)
  assert.deepEqual(reopened, [])
  assert.equal(plan.goal.level, 'some basics')
  assert.equal(plan.stages.length, 2)
  assert.equal(plan.stages[0].lessons[0].status, 'todo')
  assert.equal(plan.stages[0].lessons[0].acceptance.cwd, 'exercises/l1')
  assert.equal(plan.createdAt, plan.updatedAt)
  assert.equal(plan.stages[1].lessons[0].id, 'l3')
})

test('normalizePlan validates ids, duplicates, and acceptance shape', () => {
  assert.throws(() => normalizePlan('vue', planInput({ stages: [] }), null), /至少要有一个阶段/)
  assert.throws(
    () => normalizePlan('vue', planInput({ title: '' }), null),
    /plan.title/,
  )
  const dupStage = planInput()
  dupStage.stages[1].id = 's1'
  assert.throws(() => normalizePlan('vue', dupStage, null), /阶段 id 重复/)

  const dupLesson = planInput()
  dupLesson.stages[1].lessons[0].id = 'l1'
  assert.throws(() => normalizePlan('vue', dupLesson, null), /小节 id 重复/)

  const badCwd = planInput()
  badCwd.stages[0].lessons[0].acceptance.cwd = '../outside'
  assert.throws(() => normalizePlan('vue', badCwd, null), /不能包含/)

  const absoluteCwd = planInput()
  absoluteCwd.stages[0].lessons[0].acceptance.cwd = 'D:/somewhere'
  assert.throws(() => normalizePlan('vue', absoluteCwd, null), /相对科目目录/)

  const badTimeout = planInput()
  badTimeout.stages[0].lessons[0].acceptance.timeoutMs = 10
  assert.throws(() => normalizePlan('vue', badTimeout, null), /1000-600000/)

  assert.throws(
    () => normalizePlan('vue', planInput({ subject: 'java' }), null),
    /不一致/,
  )
})

test('normalizePlan keeps progress for unchanged lessons and reopens edited ones', () => {
  const first = normalizePlan('vue', planInput(), null).plan
  const l1 = first.stages[0].lessons[0]
  l1.status = 'done'
  l1.lastVerify = {
    pass: true,
    at: new Date().toISOString(),
    exitCode: 0,
    structureKey: structureKey(l1),
  }

  const same = normalizePlan('vue', planInput(), first)
  assert.equal(same.plan.revision, 2)
  assert.deepEqual(same.reopened, [])
  assert.equal(same.plan.stages[0].lessons[0].status, 'done')
  assert.equal(same.plan.stages[0].lessons[0].lastVerify.pass, true)
  assert.equal(same.plan.createdAt, first.createdAt)

  const selfTested = normalizePlan('vue', planInput(), same.plan).plan
  selfTested.stages[0].lessons[0].lastSelfTest = {
    pass: true,
    at: new Date().toISOString(),
    exitCode: 0,
    exerciseKey: 'k',
    command: 'node selftest.mjs',
  }
  const kept = normalizePlan('vue', planInput(), selfTested).plan
  assert.equal(kept.stages[0].lessons[0].lastSelfTest.exerciseKey, 'k')

  const edited = planInput()
  edited.stages[0].lessons[0].title = 'Lesson l1 renamed'
  const reopened = normalizePlan('vue', edited, same.plan)
  assert.deepEqual(reopened.reopened, ['l1'])
  assert.equal(reopened.plan.stages[0].lessons[0].status, 'todo')
  assert.equal(reopened.plan.stages[0].lessons[0].lastVerify, undefined)
  assert.equal(reopened.plan.revision, 3)
})

test('normalizePlan drops a stale verification fingerprint', () => {
  const first = normalizePlan('vue', planInput(), null).plan
  const l1 = first.stages[0].lessons[0]
  l1.status = 'done'
  l1.lastVerify = { pass: true, at: new Date().toISOString(), exitCode: 0, structureKey: 'stale' }

  const next = normalizePlan('vue', planInput(), first).plan
  assert.equal(next.stages[0].lessons[0].status, 'done')
  assert.equal(next.stages[0].lessons[0].lastVerify, undefined)
})

test('savePlan writes plan.json and plan.md atomically', async (t) => {
  const dataDir = await tempDir(t)
  const { plan } = normalizePlan('vue', planInput(), null)
  plan.stages[0].lessons[0].status = 'done'
  await savePlan(dataDir, plan)

  const stored = JSON.parse(await fs.readFile(planPath(dataDir, 'vue'), 'utf8'))
  assert.equal(stored.revision, 1)
  assert.equal(stored.stages[0].lessons[0].status, 'done')

  const markdown = await fs.readFile(planMarkdownPath(dataDir, 'vue'), 'utf8')
  assert.match(markdown, /# Test plan/)
  assert.match(markdown, /- \[x\] `l1` Lesson l1/)
  assert.match(markdown, /- \[ \] `l2` Lesson l2/)
  assert.match(markdown, /验收：`node check\.mjs`（exercises\/l1）/)

  const leftovers = (await fs.readdir(path.dirname(planPath(dataDir, 'vue'))))
    .filter((name) => name.endsWith('.tmp'))
  assert.deepEqual(leftovers, [])

  assert.equal(renderPlanMarkdown(plan).includes('Stage two'), true)
})

test('readPlan returns null for a missing plan and explains broken JSON', async (t) => {
  const dataDir = await tempDir(t)
  assert.equal(await readPlan(dataDir, 'vue'), null)

  await fs.mkdir(path.dirname(planPath(dataDir, 'vue')), { recursive: true })
  await fs.writeFile(planPath(dataDir, 'vue'), '{ nope', 'utf8')
  await assert.rejects(() => readPlan(dataDir, 'vue'), /不是合法 JSON/)
})

test('listSubjects ignores empty directories and reports broken plans', async (t) => {
  const dataDir = await tempDir(t)
  const good = normalizePlan('vue', planInput(), null).plan
  await savePlan(dataDir, good)
  await fs.mkdir(path.join(dataDir, 'empty'), { recursive: true })
  await fs.mkdir(path.join(dataDir, 'broken'), { recursive: true })
  await fs.writeFile(path.join(dataDir, 'broken', 'plan.json'), 'nope', 'utf8')
  await fs.mkdir(path.join(dataDir, 'Not-A-Slug'), { recursive: true })

  const entries = await listSubjects(dataDir)
  assert.deepEqual(entries.map((entry) => entry.subject), ['broken', 'vue'])
  const broken = entries.find((entry) => entry.subject === 'broken')
  assert.equal(broken.plan, null)
  assert.match(broken.error, /不是合法 JSON/)
})

test('appendLog and readLogTail keep order and skip a torn line', async (t) => {
  const dataDir = await tempDir(t)
  await appendLog(dataDir, 'vue', { event: 'note', kind: 'note', text: 'first' })
  await appendLog(dataDir, 'vue', { event: 'mistake', kind: 'mistake', text: 'second' })
  await fs.appendFile(logPath(dataDir, 'vue'), '{"ts": "torn"', 'utf8')

  const all = await readLogTail(dataDir, 'vue', 10)
  assert.equal(all.length, 2)
  assert.equal(all[0].text, 'first')
  assert.equal(all[1].kind, 'mistake')
  assert.ok(all[0].ts)
  assert.equal(all[0].subject, 'vue')

  const lastOne = await readLogTail(dataDir, 'vue', 1)
  assert.equal(lastOne.length, 1)
  assert.equal(lastOne[0].text, 'second')

  assert.equal(await readLogTail(dataDir, 'missing', 5).then((rows) => rows.length), 0)
})

test('log kinds and formatting are stable', () => {
  assert.equal(assertLogKind('mistake'), 'mistake')
  assert.throws(() => assertLogKind('wrong'), /kind/)
  assert.throws(() => assertLogKind(undefined), /kind/)

  assert.match(
    formatLogEntry({ ts: '2026-01-02T03:04:05Z', event: 'verify', lessonId: 'l1', pass: false, exitCode: 1 }),
    /验收 \[l1\] 未通过 exit=1/,
  )
  assert.match(
    formatLogEntry({ ts: '2026-01-02T03:04:05Z', event: 'mistake', kind: 'mistake', text: 'x' }),
    /错题：x/,
  )
})

test('markPointLearned tracks coverage, extensions are capped', () => {
  const { plan } = normalizePlan('vue', planInput(), null)
  const l1 = plan.stages[0].lessons[0]
  assert.deepEqual(unlearnedPoints(l1), [1, 2, 3, 4])

  const step = markPointLearned(l1, 2)
  assert.equal(step.added, true)
  assert.deepEqual(step.lesson.progress.learnedPoints, [2])
  assert.deepEqual(unlearnedPoints(step.lesson), [1, 3, 4])
  assert.equal(markPointLearned(step.lesson, 2).added, false)
  assert.throws(() => markPointLearned(l1, 5), /1-4/)
  assert.throws(() => markPointLearned(l1, 0), /1-4/)

  const taught = { ...step.lesson, progress: { learnedPoints: [1, 2, 3, 4] } }
  assert.deepEqual(unlearnedPoints(taught), [])
  assert.throws(() => addLessonExtension(l1, '提前拓展'), /核心学习点/)
  const one = addLessonExtension(taught, '拓展一')
  assert.equal(one.count, 1)
  const two = addLessonExtension(one.lesson, '拓展二')
  assert.equal(two.count, 2)
  assert.throws(() => addLessonExtension(two.lesson, '拓展三'), /最多拓展/)
  assert.throws(() => addLessonExtension(one.lesson, '拓展一'), /已经记过/)
  assert.equal(structureKey(one.lesson) === structureKey(taught), true)
})

test('normalizePlan rejects points outside 4-8 on new lessons', () => {
  const few = planInput()
  few.stages[0].lessons[0].points = ['a', 'b', 'c']
  assert.throws(() => normalizePlan('vue', few, null), /4-8 个学习点/)

  const many = planInput()
  many.stages[0].lessons[0].points = ['1', '2', '3', '4', '5', '6', '7', '8', '9']
  assert.throws(() => normalizePlan('vue', many, null), /4-8 个学习点/)

  // Acceptance now requires a self-test, and a self-test must be allowlisted.
  const noSelfTest = planInput()
  delete noSelfTest.stages[0].lessons[0].acceptance.selfTest
  assert.throws(() => normalizePlan('vue', noSelfTest, null), /selfTest/)

  const badSelfTest = planInput()
  badSelfTest.stages[0].lessons[0].acceptance.selfTest = { command: 'node selftest.mjs && rm -rf /' }
  assert.throws(() => normalizePlan('vue', badSelfTest, null), /连接符|不允许/)

  // Legacy v0.1 lessons without points/selfTest stay loadable once a previous
  // revision already records them (that is how v0.1 plans load after upgrade).
  const legacy = planInput()
  delete legacy.stages[0].lessons[0].points
  delete legacy.stages[0].lessons[0].acceptance
  const previous = planInput()
  delete previous.stages[0].lessons[0].points
  delete previous.stages[0].lessons[0].acceptance
  const plan = normalizePlan('vue', legacy, { stages: previous.stages, revision: 1 }).plan
  assert.equal(plan.stages[0].lessons[0].points, undefined)
})

test('a legacy scripted lesson may be resubmitted untouched without a self-test', () => {
  const legacyStages = () => {
    const plan = planInput()
    delete plan.stages[0].lessons[0].points
    delete plan.stages[0].lessons[0].acceptance.selfTest
    return plan.stages
  }
  const previous = { stages: legacyStages(), revision: 3 }
  const kept = normalizePlan('vue', { ...planInput(), stages: legacyStages() }, previous).plan
  assert.equal(kept.stages[0].lessons[0].acceptance.selfTest, undefined)
  assert.equal(kept.stages[0].lessons[0].acceptance.command, 'node check.mjs')

  const touched = { ...planInput(), stages: legacyStages() }
  touched.stages[0].lessons[0].title = 'First component, revised'
  assert.throws(() => normalizePlan('vue', touched, previous), /selfTest/)
})

test('findLesson defaults to the first todo and validates ids', () => {
  const { plan } = normalizePlan('vue', planInput(), null)
  assert.equal(currentLesson(plan).lesson.id, 'l1')
  assert.equal(findLesson(plan).lesson.id, 'l1')
  assert.equal(findLesson(plan, 'l3').stage.id, 's2')
  assert.throws(() => findLesson(plan, 'nope'), /没有小节/)

  plan.stages[0].lessons[0].status = 'done'
  assert.equal(currentLesson(plan).lesson.id, 'l2')
  // percent now follows point coverage, not finished-lesson count.
  const stats = progress(plan)
  assert.equal(stats.total, 3)
  assert.equal(stats.done, 1)
  assert.equal(stats.skipped, 0)
  assert.equal(stats.remaining, 2)
  assert.ok(stats.pointsTotal > 0)
  assert.equal(stats.percent, Math.round((stats.pointsLearned / stats.pointsTotal) * 100))
})

test('withLock serializes work per key', async () => {
  const order = []
  await Promise.all([
    withLock('a', async () => {
      order.push('a1-start')
      await new Promise((resolve) => setTimeout(resolve, 20))
      order.push('a1-end')
    }),
    withLock('a', async () => {
      order.push('a2')
    }),
    withLock('b', async () => {
      order.push('b')
    }),
  ])
  assert.deepEqual(order.slice(0, 2), ['a1-start', 'b'])
  assert.deepEqual(order.slice(2), ['a1-end', 'a2'])
})

test('nextLessonOf walks plan order across stages, returns null at the end', () => {
  const plan = {
    stages: [
      { lessons: [{ id: 's1-l1' }, { id: 's1-l2' }] },
      { lessons: [{ id: 's2-l1' }] },
    ],
  }
  assert.equal(nextLessonOf(plan, 's1-l1').lesson.id, 's1-l2')
  assert.equal(nextLessonOf(plan, 's1-l2').lesson.id, 's2-l1', 'crosses stage')
  assert.equal(nextLessonOf(plan, 's2-l1'), null)
  assert.equal(nextLessonOf(plan, 'missing'), null)
})

test('markLessonDone refuses to bypass automated or oral acceptance', () => {
  const { plan } = normalizePlan('vue', planInput(), null)
  const scripted = plan.stages[0].lessons[0]
  scripted.progress = { learnedPoints: [1, 2, 3, 4] }

  // Scripted acceptance present, no passing verify -> stays todo.
  assert.equal(markLessonDone(plan, 'l1').completed, false)
  assert.equal(scripted.status, 'todo')

  // Stale verify -> still refused.
  scripted.lastVerify = { pass: true, structureKey: 'stale-key' }
  assert.equal(markLessonDone(plan, 'l1').completed, false)
  assert.equal(scripted.status, 'todo')

  // Matching passing verify -> allowed.
  scripted.lastVerify = { pass: true, structureKey: structureKey(scripted) }
  assert.equal(markLessonDone(plan, 'l1').completed, true)
  assert.equal(scripted.status, 'done')

  // Oral acceptance (no acceptance object): refuses without evidence, allows with evidence.
  const oralPlan = normalizePlan('history', {
    title: 'History',
    goal: { summary: 'Learn', success: ['pass'] },
    stages: [{ id: 's1', title: 'S1', lessons: [{ id: 'l1', title: 'L1', points: ['a', 'b', 'c', 'd'] }] }],
  }, null).plan
  oralPlan.stages[0].lessons[0].progress = { learnedPoints: [1, 2, 3, 4] }
  assert.equal(markLessonDone(oralPlan, 'l1').completed, false)
  assert.equal(oralPlan.stages[0].lessons[0].status, 'todo')
  assert.equal(markLessonDone(oralPlan, 'l1', { evidence: 'Answered 3 oral questions accurately.' }).completed, true)
  assert.equal(oralPlan.stages[0].lessons[0].status, 'done')
})

test('buildReviewQueue filters out fully mastered cards (mastery >= 1)', () => {
  const { plan } = normalizePlan('vue', planInput(), null)
  const now = new Date('2026-12-09T12:00:00.000Z')
  const past = '2026-12-08T12:00:00.000Z'
  const future = '2026-12-15T12:00:00.000Z'
  plan.stages[0].lessons[0].progress = {
    learnedPoints: [1, 2, 3],
    review: {
      1: { mastery: 0.7, reviewCount: 1, lastReviewAt: past, nextReviewAt: past },
      2: { mastery: 1, reviewCount: 3, lastReviewAt: past, nextReviewAt: past },
      3: { mastery: 1, reviewCount: 2, lastReviewAt: past, nextReviewAt: future },
    },
  }
  const dueOnly = buildReviewQueue(plan, now)
  assert.deepEqual(dueOnly.map((item) => item.point), [1])
  const withFuture = buildReviewQueue(plan, now, { includeFuture: true })
  assert.deepEqual(withFuture.map((item) => item.point), [1])
})

test('readLogMistakes scans the full log beyond 200 entries', async (t) => {
  const dataDir = await tempDir(t)
  await appendLog(dataDir, 'vue', { event: 'mistake', kind: 'mistake', lessonId: 'l1', text: 'early mistake' })
  for (let index = 0; index < 215; index += 1) {
    await appendLog(dataDir, 'vue', { event: 'note', kind: 'note', text: `note ${index}` })
  }
  await appendLog(dataDir, 'vue', { event: 'mistake', kind: 'mistake', lessonId: 'l2', text: 'latest mistake' })

  const tail = await readLogTail(dataDir, 'vue', 200)
  assert.equal(tail.some((entry) => entry.text === 'early mistake'), false)
  const mistakes = await readLogMistakes(dataDir, 'vue')
  assert.deepEqual(mistakes.map((entry) => entry.text), ['early mistake', 'latest mistake'])
})
