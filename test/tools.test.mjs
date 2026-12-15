import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import { apply } from '../lib/index.js'
import { readLecture, readLectureProgress } from '../lib/lecture.js'
import { planPath, readLogTail, readPlan } from '../lib/store.js'

async function harness(t) {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'lc-tools-'))
  t.after(() => fs.rm(dataDir, { recursive: true, force: true }))
  const tools = new Map()
  const skills = new Map()
  const ctx = {
    tools: { register: (definition) => tools.set(definition.name, definition) },
    skills: { register: (definition) => skills.set(definition.name, definition) },
    logger: { warn: () => {} },
  }
  apply(ctx, { dataDir })
  return {
    dataDir,
    tools,
    skills,
    async call(name, args = {}) {
      const tool = tools.get(name)
      assert.ok(tool, `missing tool ${name}`)
      return tool.execute(args, {})
    },
    async text(name, args = {}) {
      return (await this.call(name, args)).text
    },
  }
}

function planInput() {
  return {
    title: 'Vue basics',
    goal: {
      summary: 'Build a small Vue page',
      level: 'Java developer',
      timeBudget: '1h/day',
      success: ['explain reactivity', 'write a component'],
    },
    stages: [
      {
        id: 's1',
        title: 'Foundations',
        lessons: [
          {
            id: 'l1',
            title: 'First component',
            outline: 'Write a counter.',
            points: ['模板语法', 'ref 与响应式', '事件绑定', '组件拆分'],
            sources: ['https://vuejs.org/guide/'],
            acceptance: {
              command: 'node check.mjs',
              cwd: 'exercises/l1',
              selfTest: { command: 'node selftest.mjs' },
            },
          },
          {
            id: 'l2',
            title: 'Explain it',
            outline: 'Talk through reactivity.',
            points: ['响应式原理', '依赖收集', '副作用', '与 React 的差异'],
          },
        ],
      },
    ],
  }
}

/** Write the lesson's check.mjs, plus a selftest.mjs that exits with `selfTestExit`. */
async function writeExercise(h, lessonId, checkSource, selfTestExit = 0) {
  const dir = path.join(h.dataDir, 'vue', 'exercises', lessonId)
  await fs.mkdir(dir, { recursive: true })
  await fs.writeFile(path.join(dir, 'check.mjs'), checkSource, 'utf8')
  await fs.writeFile(
    path.join(dir, 'selftest.mjs'),
    `console.log("selftest ran")\nprocess.exit(${selfTestExit})\n`,
    'utf8',
  )
  return dir
}

test('apply registers all tools and the coach skill', async (t) => {
  const h = await harness(t)
  assert.deepEqual([...h.tools.keys()].sort(), [
    'learn_complete_lesson',
    'learn_enter_classroom',
    'learn_lecture_progress',
    'learn_lecture_save',
    'learn_lesson_progress',
    'learn_material',
    'learn_note',
    'learn_plan_set',
    'learn_probe',
    'learn_research',
    'learn_review',
    'learn_self_test',
    'learn_status',
    'learn_verify',
  ])
  assert.equal(h.skills.get('learning-coach').name, 'learning-coach')
  assert.match(h.skills.get('learning-coach').content, /学习教练/)
  assert.deepEqual(h.skills.get('learning-coach').invocation, {
    modelInvocable: false,
    userInvocable: true,
  })
})

test('status guides an empty directory and then lists the subject', async (t) => {
  const h = await harness(t)
  const empty = await h.text('learn_status')
  assert.match(empty, /还没有任何科目计划/)
  assert.match(empty, /想学什么/)

  await h.call('learn_plan_set', { subject: 'vue', plan: planInput() })
  const overview = await h.text('learn_status')
  assert.match(overview, /vue — Vue basics/)
  assert.match(overview, /0\/2 完成/)

  const detail = await h.text('learn_status', { subject: 'vue' })
  assert.match(detail, /revision：1/)
  assert.match(detail, /当前小节/)
  assert.match(detail, /`l1` First component/)
  assert.match(detail, /验收命令：`node check\.mjs`/)
  assert.match(detail, /学习点：0\/4 已讲/)
  assert.match(detail, /4\. 组件拆分/)
  assert.match(detail, /自测：未运行或已失效/)
  assert.match(detail, /下一节（仅预览.*）：`l2` Explain it/)
})

test('probe gives a starting script and joins the next plan', async (t) => {
  const h = await harness(t)
  const guide = await h.text('learn_probe', { subject: 'vue' })
  assert.match(guide, /3-5 个问题/)
  assert.match(guide, /这个科目还没有计划/)

  const recorded = await h.text('learn_probe', {
    subject: 'vue',
    summary: '会一点 ref，但说不清 computed 的缓存。',
    held: ['ref 与模板绑定'],
    gaps: ['computed 的惰性求值'],
    confidence: 'medium',
  })
  assert.match(recorded, /计划尚未创建/)
  const probePath = path.join(h.dataDir, 'vue', 'probe.json')
  const pending = JSON.parse(await fs.readFile(probePath, 'utf8'))
  assert.equal(pending.summary, '会一点 ref，但说不清 computed 的缓存。')
  assert.equal(pending.method, 'probe')

  await h.call('learn_plan_set', { subject: 'vue', plan: planInput() })
  const plan = await readPlan(h.dataDir, 'vue')
  assert.equal(plan.goal.baseline.summary, '会一点 ref，但说不清 computed 的缓存。')
  assert.deepEqual(plan.goal.baseline.held, ['ref 与模板绑定'])
  assert.equal(plan.goal.baseline.confidence, 'medium')
  await assert.rejects(fs.access(probePath), /ENOENT/)

  const status = await h.text('learn_status', { subject: 'vue' })
  assert.match(status, /起点：会一点 ref/)
  assert.match(status, /已会：ref 与模板绑定/)
  assert.match(status, /待补：computed 的惰性求值/)
})

test('probe updates an existing plan and can be skipped', async (t) => {
  const h = await harness(t)
  await h.call('learn_plan_set', { subject: 'vue', plan: planInput() })
  const before = await readPlan(h.dataDir, 'vue')

  await h.text('learn_probe', {
    subject: 'vue',
    summary: '能写模板，组件通信还没底。',
    held: ['模板语法'],
    gaps: ['props 与 emit'],
    confidence: 'high',
  })
  const after = await readPlan(h.dataDir, 'vue')
  assert.equal(after.revision, before.revision + 1)
  assert.equal(after.goal.baseline.summary, '能写模板，组件通信还没底。')
  const log = await readLogTail(h.dataDir, 'vue', 4)
  assert.ok(log.some((entry) => entry.event === 'probe'))

  const skipped = await h.text('learn_probe', { subject: 'vue', skipped: true })
  assert.match(skipped, /跳过探测/)
  const final = await readPlan(h.dataDir, 'vue')
  assert.equal(final.goal.baseline.skipped, true)
  assert.equal(final.goal.baseline.summary, '')
})

test('plan_set guards revision and reports reopened lessons', async (t) => {
  const h = await harness(t)
  await h.call('learn_plan_set', { subject: 'vue', plan: planInput() })

  await assert.rejects(
    () => h.call('learn_plan_set', { subject: 'vue', plan: planInput() }),
    /已有计划.*expectedRevision/,
  )
  await assert.rejects(
    () => h.call('learn_plan_set', { subject: 'vue', expectedRevision: 99, plan: planInput() }),
    /revision 不匹配/,
  )
  await assert.rejects(
    () => h.call('learn_plan_set', { subject: 'vue', expectedRevision: 1, plan: { ...planInput(), title: '' } }),
    /plan\.title/,
  )

  const edited = planInput()
  edited.stages[0].lessons[0].title = 'First component, renamed'
  const result = await h.text('learn_plan_set', {
    subject: 'vue',
    expectedRevision: 1,
    plan: edited,
  })
  assert.match(result, /revision 2/)
  assert.match(result, /已重开的小节：l1/)

  const plan = await readPlan(h.dataDir, 'vue')
  assert.equal(plan.stages[0].lessons[0].status, 'todo')
})

test('plan_set rejects traversal, bad subjects, and absolute acceptance dirs', async (t) => {
  const h = await harness(t)
  await assert.rejects(
    () => h.call('learn_plan_set', { subject: '../vue', plan: planInput() }),
    /subject/,
  )

  const absolute = planInput()
  absolute.stages[0].lessons[0].acceptance.cwd = 'D:/tmp'
  await assert.rejects(
    () => h.call('learn_plan_set', { subject: 'vue', plan: absolute }),
    /相对科目目录/,
  )

  const escaping = planInput()
  escaping.stages[0].lessons[0].acceptance.cwd = '../outside'
  await assert.rejects(
    () => h.call('learn_plan_set', { subject: 'vue', plan: escaping }),
    /不能包含/,
  )
})

test('verify rejects missing directories, missing acceptance, and unsafe commands', async (t) => {
  const h = await harness(t)
  await h.call('learn_plan_set', { subject: 'vue', plan: planInput() })

  await assert.rejects(
    () => h.call('learn_verify', { subject: 'vue', lessonId: 'l1' }),
    /验收目录不存在/,
  )

  await assert.rejects(
    () => h.call('learn_verify', { subject: 'vue', lessonId: 'l2' }),
    /没有自动验收命令/,
  )

  // The self-test gate auto-runs before the acceptance command but after the
  // directory check, so create the dir and a passing selftest.mjs only.
  const dir = path.join(h.dataDir, 'vue', 'exercises', 'l1')
  await fs.mkdir(dir, { recursive: true })
  await fs.writeFile(path.join(dir, 'selftest.mjs'), 'process.exit(0)\n', 'utf8')

  const unsafe = planInput()
  unsafe.stages[0].lessons[0].acceptance.command = 'node check.mjs && rm -rf x'
  await assert.rejects(
    () => h.call('learn_plan_set', { subject: 'vue', expectedRevision: 1, plan: unsafe }),
    /不合法|验收命令被拒绝/,
  )

  // Defense in depth: a hand-edited plan must not get past learn_verify either.
  const stored = JSON.parse(await fs.readFile(planPath(h.dataDir, 'vue'), 'utf8'))
  stored.stages[0].lessons[0].acceptance.command = 'node check.mjs && rm -rf x'
  await fs.writeFile(planPath(h.dataDir, 'vue'), JSON.stringify(stored), 'utf8')
  await assert.rejects(
    () => h.call('learn_verify', { subject: 'vue', lessonId: 'l1' }),
    /验收命令被拒绝/,
  )
})

test('a failed verify blocks completion; a passing one unlocks it', async (t) => {
  const h = await harness(t)
  await h.call('learn_plan_set', { subject: 'vue', plan: planInput() })
  const exercise = await writeExercise(h, 'l1', 'process.exit(1)\n')

  const failed = await h.text('learn_verify', { subject: 'vue' })
  assert.match(failed, /验收未通过/)
  assert.match(failed, /自动跑过自测：通过/)
  await assert.rejects(
    () => h.call('learn_complete_lesson', { subject: 'vue' }),
    /还没通过验收/,
  )

  await fs.writeFile(
    path.join(exercise, 'check.mjs'),
    'console.log("counter works")\n',
    'utf8',
  )
  const passed = await h.text('learn_verify', { subject: 'vue' })
  assert.match(passed, /验收通过/)
  assert.match(passed, /counter works/)

  const completed = await h.text('learn_complete_lesson', { subject: 'vue' })
  assert.match(completed, /已完成：`l1`/)
  assert.match(completed, /1\/2 完成/)
  assert.match(completed, /下一节（仅预览）：`l2`/)
  assert.match(completed, /现在必须停下/)

  const plan = await readPlan(h.dataDir, 'vue')
  assert.equal(plan.stages[0].lessons[0].status, 'done')
  assert.equal(plan.stages[0].lessons[0].lastVerify.pass, true)

  await assert.rejects(
    () => h.call('learn_complete_lesson', { subject: 'vue', lessonId: 'l1' }),
    /不是 todo/,
  )
})

test('editing a verified lesson invalidates its verification', async (t) => {
  const h = await harness(t)
  await h.call('learn_plan_set', { subject: 'vue', plan: planInput() })
  await writeExercise(h, 'l1', '\n')

  await h.call('learn_verify', { subject: 'vue' })
  const current = await readPlan(h.dataDir, 'vue')

  const edited = planInput()
  edited.stages[0].lessons[0].outline = 'A different exercise.'
  const result = await h.text('learn_plan_set', {
    subject: 'vue',
    expectedRevision: current.revision,
    plan: edited,
  })
  assert.match(result, /已重开的小节：l1/)

  await assert.rejects(
    () => h.call('learn_complete_lesson', { subject: 'vue' }),
    /还没通过验收/,
  )
})

test('lessons without acceptance require evidence', async (t) => {
  const h = await harness(t)
  const onlyTalk = planInput()
  onlyTalk.stages[0].lessons = [onlyTalk.stages[0].lessons[1]]
  await h.call('learn_plan_set', { subject: 'vue', plan: onlyTalk })

  await assert.rejects(
    () => h.call('learn_complete_lesson', { subject: 'vue', lessonId: 'l2' }),
    /evidence/,
  )
  const done = await h.text('learn_complete_lesson', {
    subject: 'vue',
    lessonId: 'l2',
    evidence: '能用自己的话解释 ref 和 reactive 的区别',
  })
  assert.match(done, /已完成：`l2`/)
  assert.match(done, /整个计划已完成/)
  // Completing without recording the points is allowed, but must warn.
  assert.match(done, /还有 4 个学习点没标记为已讲/)
})

test('plan_set enforces 4-8 points per lesson and a self-test per acceptance', async (t) => {
  const h = await harness(t)

  const tooFew = planInput()
  tooFew.stages[0].lessons[0].points = ['只有一个点', '两个点', '三个点']
  await assert.rejects(
    () => h.call('learn_plan_set', { subject: 'vue', plan: tooFew }),
    /4-8 个学习点/,
  )

  const tooMany = planInput()
  tooMany.stages[0].lessons[0].points = ['1', '2', '3', '4', '5', '6', '7', '8', '9']
  await assert.rejects(
    () => h.call('learn_plan_set', { subject: 'vue', plan: tooMany }),
    /4-8 个学习点/,
  )

  const noPoints = planInput()
  delete noPoints.stages[0].lessons[0].points
  await assert.rejects(
    () => h.call('learn_plan_set', { subject: 'vue', plan: noPoints }),
    /points/,
  )

  const noSelfTest = planInput()
  delete noSelfTest.stages[0].lessons[0].acceptance.selfTest
  await assert.rejects(
    () => h.call('learn_plan_set', { subject: 'vue', plan: noSelfTest }),
    /selfTest/,
  )
})

test('legacy scripted lessons stay editable but cannot be verified without a self-test', async (t) => {
  const h = await harness(t)
  await h.call('learn_plan_set', { subject: 'vue', plan: planInput() })

  // Rewrite plan.json the way a v0.1 plan looks: scripted check, no self-test.
  const file = planPath(h.dataDir, 'vue')
  const plan = JSON.parse(await fs.readFile(file, 'utf8'))
  delete plan.stages[0].lessons[0].points
  delete plan.stages[0].lessons[0].acceptance.selfTest
  await fs.writeFile(file, JSON.stringify(plan, null, 2), 'utf8')

  const legacy = {
    title: plan.title,
    goal: plan.goal,
    stages: plan.stages.map((stage) => ({
      id: stage.id,
      title: stage.title,
      lessons: stage.lessons.map(({ status, lastVerify, lastSelfTest, progress, ...lesson }) => lesson),
    })),
  }
  const saved = await h.text('learn_plan_set', { subject: 'vue', plan: legacy, expectedRevision: plan.revision })
  assert.match(saved, /计划已保存/)

  await assert.rejects(() => h.call('learn_verify', { subject: 'vue' }), /selfTest/)

  // Touching that lesson (adding points) demands a self-test from now on.
  const edited = {
    ...legacy,
    stages: [
      {
        ...legacy.stages[0],
        lessons: [
          {
            ...legacy.stages[0].lessons[0],
            points: ['模板语法', 'ref 与响应式', '事件绑定', '组件拆分'],
          },
          legacy.stages[0].lessons[1],
        ],
      },
    ],
  }
  const latest = (await readPlan(h.dataDir, 'vue')).revision
  await assert.rejects(
    () => h.call('learn_plan_set', { subject: 'vue', plan: edited, expectedRevision: latest }),
    /selfTest/,
  )
})

test('lesson_progress tracks points and caps extensions at two', async (t) => {
  const h = await harness(t)
  await h.call('learn_plan_set', { subject: 'vue', plan: planInput() })

  const partial = await h.text('learn_lesson_progress', {
    subject: 'vue',
    action: 'teach',
    points: [1, 2],
  })
  assert.match(partial, /学习点 2\/4 已讲/)
  assert.match(partial, /下一个点（等用户选“继续下一个点”后再讲）：3\. 事件绑定/)
  assert.match(partial, /现在停：发一张节奏卡/)

  const afterStatus = await h.text('learn_status', { subject: 'vue' })
  assert.match(afterStatus, /学习点：2\/4 已讲/)
  assert.match(afterStatus, /\[x\] 1\. 模板语法/)

  await assert.rejects(
    () => h.call('learn_lesson_progress', {
      subject: 'vue',
      action: 'extend',
      title: '提前拓展',
    }),
    /先讲完核心点/,
  )

  const rest = await h.text('learn_lesson_progress', {
    subject: 'vue',
    action: 'teach',
    points: [3, 4],
  })
  assert.match(rest, /学习点 4\/4 已讲/)
  assert.match(rest, /知识点已经讲完/)

  await h.call('learn_lesson_progress', { subject: 'vue', action: 'extend', title: '组合式 API 与选项式 API 对比' })
  await h.call('learn_lesson_progress', { subject: 'vue', action: 'extend', title: '响应式原理浅析' })
  await assert.rejects(
    () => h.call('learn_lesson_progress', { subject: 'vue', action: 'extend', title: '再来一条' }),
    /先讲完核心点|上限/,
  )

  await assert.rejects(
    () => h.call('learn_lesson_progress', { subject: 'vue', action: 'teach', points: [9] }),
    /超出范围/,
  )
  await assert.rejects(
    () => h.call('learn_lesson_progress', { subject: 'vue', action: 'teach', points: [] }),
    /需要 points/,
  )
})

test('a broken check script never judges the learner: self-test gates verify', async (t) => {
  const h = await harness(t)
  await h.call('learn_plan_set', { subject: 'vue', plan: planInput() })
  const dir = await writeExercise(h, 'l1', 'process.exit(1)\n', 1)

  const aborted = await h.text('learn_verify', { subject: 'vue' })
  assert.match(aborted, /验收中止/)
  assert.match(aborted, /自测未通过/)
  assert.match(aborted, /与你的代码无关/)
  assert.match(aborted, /selftest ran/)
  assert.doesNotMatch(aborted, /验收未通过/)

  const planAfterAbort = await readPlan(h.dataDir, 'vue')
  assert.equal(planAfterAbort.stages[0].lessons[0].lastVerify, undefined)
  assert.equal(planAfterAbort.stages[0].lessons[0].lastSelfTest.pass, false)

  // Fix the script; the explicit self-test tool reruns and now passes.
  await fs.writeFile(path.join(dir, 'selftest.mjs'), 'console.log("selftest ran")\nprocess.exit(0)\n', 'utf8')
  const retried = await h.text('learn_self_test', { subject: 'vue' })
  assert.match(retried, /自测通过/)
  assert.match(retried, /learn_verify/)

  // Now the learner's code is judged — and the fresh self-test is reused.
  await fs.writeFile(path.join(dir, 'check.mjs'), 'console.log("learner ok")\n', 'utf8')
  const ok = await h.text('learn_verify', { subject: 'vue' })
  assert.match(ok, /验收通过/)
  assert.doesNotMatch(ok, /自动跑过自测/)
})

test('status marks the next lesson as preview only', async (t) => {
  const h = await harness(t)
  await h.call('learn_plan_set', { subject: 'vue', plan: planInput() })
  const detail = await h.text('learn_status', { subject: 'vue' })
  assert.match(detail, /下一节（仅预览，本节收尾并征得用户同意后才开始）：`l2`/)
})

test('skipping requires a reason and advances the plan', async (t) => {
  const h = await harness(t)
  await h.call('learn_plan_set', { subject: 'vue', plan: planInput() })

  await assert.rejects(
    () => h.call('learn_complete_lesson', { subject: 'vue', lessonId: 'l1', skipped: true }),
    /reason/,
  )
  const skipped = await h.text('learn_complete_lesson', {
    subject: 'vue',
    lessonId: 'l1',
    skipped: true,
    reason: '已经会写组件了',
  })
  assert.match(skipped, /已跳过：`l1`/)
  const plan = await readPlan(h.dataDir, 'vue')
  assert.equal(plan.stages[0].lessons[0].status, 'skipped')
})

test('notes append to the log and validate kind and lesson', async (t) => {
  const h = await harness(t)
  await h.call('learn_plan_set', { subject: 'vue', plan: planInput() })

  const result = await h.text('learn_note', {
    subject: 'vue',
    lessonId: 'l1',
    kind: 'mistake',
    text: '在模板里写了 count.value',
  })
  assert.match(result, /已记录错题：vue \/ l1/)

  const log = await readLogTail(h.dataDir, 'vue', 10)
  assert.equal(log.at(-1).kind, 'mistake')
  assert.equal(log.at(-1).lessonId, 'l1')

  await assert.rejects(
    () => h.call('learn_note', { subject: 'vue', kind: 'wrong', text: 'x' }),
    /kind/,
  )
  await assert.rejects(
    () => h.call('learn_note', { subject: 'vue', kind: 'note', text: '  ' }),
    /text/,
  )
  await assert.rejects(
    () => h.call('learn_note', { subject: 'vue', lessonId: 'nope', kind: 'note', text: 'x' }),
    /没有小节/,
  )
})

test('verify and complete refuse unknown subjects', async (t) => {
  const h = await harness(t)
  assert.equal(await fs.stat(path.join(h.dataDir, 'vue')).then(() => true).catch(() => false), false)

  await assert.rejects(
    () => h.call('learn_verify', { subject: 'vue' }),
    /还没有计划/,
  )
  await assert.rejects(
    () => h.call('learn_complete_lesson', { subject: 'vue' }),
    /还没有计划/,
  )
  await assert.rejects(
    () => h.call('learn_note', { subject: 'vue', kind: 'note', text: 'x' }),
    /还没有计划/,
  )
  await assert.rejects(
    () => h.call('learn_plan_set', { subject: 'vue', expectedRevision: 2, plan: planInput() }),
    /还没有计划/,
  )
  assert.equal(await readPlan(h.dataDir, 'vue'), null)
  assert.equal(await fs.stat(planPath(h.dataDir, 'vue')).then(() => true).catch(() => false), false)
})

test('learn_lecture_save stores a deck with a gradable practice page', async (t) => {
  const h = await harness(t)
  await h.call('learn_plan_set', { subject: 'vue', plan: planInput() })
  const result = await h.text('learn_lecture_save', {
    subject: 'vue',
    lessonId: 'l1',
    title: 'Components, step by step',
    slides: [
      {
        title: 'A component is a function',
        body: 'Screen text stays short.',
        narration: '这一页用一句话解释组件。',
      },
      {
        title: 'Check yourself',
        body: '先判断再选。',
        narration: '请听题。选项一，ref。选项二，computed。',
        practice: {
          question: '哪个适合保存用户输入？',
          options: ['ref', 'computed'],
          answer: 'ref',
          explanation: '用户输入是可写状态，computed 适合派生只读值。',
        },
      },
    ],
  })
  assert.match(result, /已保存讲义/)
  assert.match(result, /2 页/)
  assert.match(result, /已请求进入课堂/)

  const deck = await readLecture(h.dataDir, 'vue', 'l1')
  assert.equal(deck.revision, 1)
  assert.equal(deck.slides[1].practice.answer, 'ref')
  assert.equal(deck.estimatedMinutes >= 1, true)
})

test('learn_lecture_save declares covers in its schema and persists it', async (t) => {
  const h = await harness(t)
  const slideSchema = h.tools.get('learn_lecture_save').parameters.properties.slides.items
  // The generation prompt already asks the model to fill `covers`, but the tool
  // schema used to omit it. Because slide objects are additionalProperties:false,
  // an undeclared field is a rejected call rather than a dropped field.
  assert.equal(slideSchema.additionalProperties, false)
  assert.ok(slideSchema.properties.covers, 'covers must be declared or the model cannot pass it')
  assert.equal(slideSchema.properties.covers.type, 'array')
  assert.equal(slideSchema.properties.covers.items.type, 'integer')

  await h.call('learn_plan_set', { subject: 'vue', plan: planInput() })
  await h.text('learn_lecture_save', {
    subject: 'vue',
    lessonId: 'l1',
    title: 'Covers',
    slides: [{ title: 'One', body: '一句。', narration: '一句。', covers: [2] }],
  })
  const deck = await readLecture(h.dataDir, 'vue', 'l1')
  assert.deepEqual(deck.slides[0].covers, [2])
})

test('learn_lecture_save accepts the board step shape', async (t) => {
  const h = await harness(t)
  const slideSchema = h.tools.get('learn_lecture_save').parameters.properties.slides.items
  assert.ok(slideSchema.properties.presentation, 'presentation must be declared')
  assert.deepEqual(slideSchema.properties.presentation.enum, ['slides', 'board'])
  const stepSchema = slideSchema.properties.steps.items
  // Same trap as covers: a board step carries id / marks / codeLines /
  // figureFrame, and the step object rejects undeclared fields.
  assert.equal(stepSchema.additionalProperties, false)
  for (const field of ['id', 'kind', 'say', 'marks', 'codeLines', 'figureFrame']) {
    assert.ok(stepSchema.properties[field], `${field} must be declared or the model cannot pass it`)
  }
  assert.deepEqual(stepSchema.required, ['say'])
  assert.equal(stepSchema.properties.write, undefined)
  assert.equal(stepSchema.properties.emphasis, undefined)

  await h.call('learn_plan_set', { subject: 'vue', plan: planInput() })
  await h.text('learn_lecture_save', {
    subject: 'vue',
    lessonId: 'l1',
    title: 'Board',
    slides: [{
      title: '引用赋值',
      presentation: 'board',
      covers: [1],
      code: { lang: 'java', code: 'int a = 1;\nint b = a;' },
      steps: [
        { say: '先看第一句。', codeLines: [1] },
        { say: '再看第二句，b 复制了值。', codeLines: [2], marks: [{ text: '复制了值' }] },
        { say: '所以改 b 不影响 a。' },
        { say: '这就是值传递。' },
      ],
    }],
  })
  const deck = await readLecture(h.dataDir, 'vue', 'l1')
  assert.equal(deck.version, 2)
  assert.equal(deck.slides[0].presentation, 'board')
  assert.deepEqual(deck.slides[0].steps[1].codeLines, [2])
  assert.deepEqual(deck.slides[0].steps[1].marks, [{ text: '复制了值', style: 'underline' }])
})

test('learn_lecture_progress records page progress for the panel', async (t) => {
  const h = await harness(t)
  await h.call('learn_plan_set', { subject: 'vue', plan: planInput() })

  await h.call('learn_lecture_progress', {
    subject: 'vue',
    lessonId: 'l1',
    phase: 'planning',
    message: '正在拆解学习点',
  })
  const started = await readLectureProgress(h.dataDir, 'vue', 'l1')
  assert.equal(started.phase, 'planning')
  assert.equal(started.done, 0)

  await h.call('learn_lecture_progress', {
    subject: 'vue',
    lessonId: 'l1',
    phase: 'writing',
    done: 2,
    total: 6,
  })
  const writing = await readLectureProgress(h.dataDir, 'vue', 'l1')
  assert.equal(writing.phase, 'writing')
  assert.equal(writing.done, 2)
  assert.equal(writing.total, 6)

  await assert.rejects(
    () => h.call('learn_lecture_progress', { subject: 'vue', lessonId: 'l1', phase: 'bogus' }),
    /phase/,
  )
})

test('learn_enter_classroom refuses a lesson that has no lecture yet', async (t) => {
  const h = await harness(t)
  await h.call('learn_plan_set', { subject: 'vue', plan: planInput() })
  await assert.rejects(
    () => h.call('learn_enter_classroom', { subject: 'vue', lessonId: 'l1' }),
    /还没有讲义/,
  )
  // Nothing was queued: the panel must not jump to an empty classroom.
  assert.equal(await fs.stat(path.join(h.dataDir, '.panel-command.json')).then(() => true).catch(() => false), false)
})

test('learn_enter_classroom queues exactly one command for the lesson', async (t) => {
  const h = await harness(t)
  await h.call('learn_plan_set', { subject: 'vue', plan: planInput() })
  await h.call('learn_lecture_save', {
    subject: 'vue',
    lessonId: 'l1',
    title: 'One board',
    slides: [{ title: 'A', body: '一句。', narration: '一句。' }],
  })
  const text = await h.text('learn_enter_classroom', { subject: 'vue' })
  assert.match(text, /已请求进入课堂/)
  assert.match(text, /vue/)
  assert.match(text, /`l1`/)

  const command = JSON.parse(await fs.readFile(path.join(h.dataDir, '.panel-command.json'), 'utf8'))
  assert.equal(command.action, 'open-lecture')
  assert.equal(command.subject, 'vue')
  assert.equal(command.lessonId, 'l1')
})
test('saving a deck queues the classroom command in the same step', async (t) => {
  const h = await harness(t)
  await h.call('learn_plan_set', { subject: 'vue', plan: planInput() })
  const text = await h.text('learn_lecture_save', {
    subject: 'vue',
    lessonId: 'l1',
    title: 'One board',
    slides: [{ title: 'A', body: '一句。', narration: '一句。' }],
  })
  // A deck that is saved but never opened is the failure this guards against.
  assert.match(text, /已请求进入课堂/)
  const command = JSON.parse(await fs.readFile(path.join(h.dataDir, '.panel-command.json'), 'utf8'))
  assert.equal(command.action, 'open-lecture')
  assert.equal(command.subject, 'vue')
  assert.equal(command.lessonId, 'l1')
})

test('marking a point taught warns when the lesson still has no lecture', async (t) => {
  const h = await harness(t)
  await h.call('learn_plan_set', { subject: 'vue', plan: planInput() })
  const withoutDeck = await h.text('learn_lesson_progress', { subject: 'vue', lessonId: 'l1', action: 'teach', points: [1] })
  assert.match(withoutDeck, /这一节还没有讲义/, 'teaching without a deck must say so instead of passing silently')

  await h.call('learn_lecture_save', {
    subject: 'vue',
    lessonId: 'l1',
    title: 'One board',
    slides: [{ title: 'A', body: '一句。', narration: '一句。' }],
  })
  const withDeck = await h.text('learn_lesson_progress', { subject: 'vue', lessonId: 'l1', action: 'teach', points: [2] })
  assert.equal(withDeck.includes('这一节还没有讲义'), false, 'no warning once the classroom can be entered')
})
test('learn_lecture_save points out pages whose code is never revealed', async (t) => {
  const h = await harness(t)
  await h.call('learn_plan_set', { subject: 'vue', plan: planInput() })
  const steps = (revealed) => [
    { say: '先看第一行声明。', ...(revealed ? { codeLines: [1] } : {}) },
    { say: '第二行把结果打印出来。', ...(revealed ? { codeLines: [2] } : {}) },
    { say: '这一段只有两行。' },
    { say: '记住这两行的分工。' },
  ]
  const text = await h.text('learn_lecture_save', {
    subject: 'vue',
    lessonId: 'l1',
    presentation: 'board',
    title: '两个代码页',
    slides: [
      { title: '忘了揭示', covers: [1], code: { lang: 'ts', code: 'const a = 1;\nconsole.log(a);' }, steps: steps(false) },
      { title: '写清楚了', covers: [2], code: { lang: 'ts', code: 'const a = 1;\nconsole.log(a);' }, steps: steps(true) },
    ],
  })
  // Page 1 names no line at all: it would play as an empty box that reads 0/2.
  assert.match(text, /提示：第 1 页有代码/)
  assert.equal(text.includes('第 2 页有代码'), false, 'a page with codeLines is not flagged')
})

test('learn_lecture_save stays quiet when every code page reveals its lines', async (t) => {
  const h = await harness(t)
  await h.call('learn_plan_set', { subject: 'vue', plan: planInput() })
  const text = await h.text('learn_lecture_save', {
    subject: 'vue',
    lessonId: 'l1',
    presentation: 'board',
    title: '一页',
    slides: [{
      title: '写清楚了',
      covers: [1],
      code: { lang: 'ts', code: 'const a = 1;\nconsole.log(a);' },
      steps: [
        { say: '先看第一行声明。', codeLines: [1] },
        { say: '第二行把结果打印出来。', codeLines: [2] },
        { say: '这一段只有两行。' },
        { say: '记住这两行的分工。' },
      ],
    }],
  })
  assert.equal(text.includes('有代码，但没有任何一步'), false)
})
