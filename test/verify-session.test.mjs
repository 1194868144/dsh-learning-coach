import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { Readable } from 'node:stream'
import test from 'node:test'
import vm from 'node:vm'

import { saveLecture } from '../lib/lecture.js'
import {
  appendLog,
  normalizePlan,
  readLogTail,
  readPlan,
  savePlan,
} from '../lib/store.js'
import {
  VERIFY_ANSWER_ROUTE,
  VERIFY_COMPLETE_ROUTE,
  VERIFY_GENERATE_ROUTE,
  VERIFY_ROUTE,
  VERIFY_RUN_ROUTE,
  completeVerifyLesson,
  generateVerifyQuiz,
  normalizeQuizQuestions,
  registerVerifyRoutes,
  runAutoVerify,
  submitVerifyAnswer,
  verifySessionPath,
} from '../lib/verify-session.js'

function makeConfig(dataDir) {
  return {
    dataDir,
    verifyAllow: ['node'],
    defaultTimeoutMs: 15_000,
    tailChars: 12_000,
  }
}

function makeMockCtx(responses) {
  let calls = 0
  const prompts = []
  const queue = [...responses]
  return {
    getCalls: () => calls,
    getPrompts: () => prompts,
    get(name) {
      if (name === 'llm') {
        return {
          stream(options) {
            calls += 1
            prompts.push(options.messages?.[0]?.content?.[0]?.text || '')
            const next = queue.shift()
            return (async function* () {
              if (!next) {
                yield { type: 'error', message: 'no mock response queued' }
                return
              }
              const text = typeof next === 'function' ? next(options) : next
              yield { type: 'text-delta', text }
              yield { type: 'finish', reason: { kind: 'stop' } }
            })()
          },
        }
      }
      if (name === 'agentDefaultModel') {
        return {
          currentSelection: () => ({ provider: 'mock', model: 'mock-fast' }),
        }
      }
      return null
    },
  }
}

async function seedNonCodingSubject(dataDir) {
  const { plan } = normalizePlan('math', {
    title: '高等数学入门',
    goal: {
      summary: '掌握函数极限与连续性的核心概念和计算',
      level: '高中数学基础',
      timeBudget: '每天 30 分钟',
      success: ['能准确理解极限定义', '能计算基本函数极限'],
    },
    stages: [{
      id: 's1',
      title: '函数与极限',
      lessons: [
        {
          id: 'l01',
          title: '极限的直观与精确描述',
          outline: '理解无限接近与极限记号，完成概念辨析与基础计算。',
          points: [
            '用极限描述变量的无限接近趋势',
            '函数在某点的极限与该点函数值无关',
            '左右极限存在且相等是极限存在的充要条件',
            '利用等价变换消去 0/0 型不定式',
          ],
        },
        {
          id: 'l02',
          title: '极限运算法则',
          outline: '四则运算与复合极限。',
          points: [
            '极限的四则运算法则前提',
            '有理分式趋于无穷时的抓大头技巧',
            '夹逼准则的适用形态',
            '重要极限 sin(x)/x 的识别',
          ],
        },
      ],
    }],
  })
  await savePlan(dataDir, plan)
  return plan
}

function makeFakeReqRes({ method = 'GET', url = '/', body = null } = {}) {
  const raw = body === null ? '' : JSON.stringify(body)
  const req = Readable.from(raw ? [Buffer.from(raw)] : [])
  req.method = method
  req.url = url
  let status = 0
  let headers = {}
  let chunks = ''
  const res = {
    writeHead(code, hdrs) {
      status = code
      headers = hdrs || {}
    },
    end(data = '') {
      chunks += String(data)
    },
  }
  return {
    req,
    res,
    result: () => ({ status, headers, body: chunks ? JSON.parse(chunks) : null }),
  }
}

test('normalizeQuizQuestions validates types, letter answers, and minimum count', () => {
  const normalized = normalizeQuizQuestions([
    {
      id: 'q1',
      type: 'single',
      pointIndices: [1, 99],
      prompt: '描述无限接近的工具是？',
      options: ['约分', '极限', '方程', '面积'],
      answer: 'B',
      explanation: '极限刻画无限接近的趋势。',
      hints: ['看本节标题', '和函数趋近某值有关'],
    },
    {
      id: 'q2',
      type: 'judge',
      pointIndices: [2],
      prompt: '函数在某点有极限，则该点一定有定义。',
      answer: false,
      explanation: '极限只看邻域趋势，不要求该点有定义。',
      hints: ['想想去心邻域'],
    },
    {
      id: 'q3',
      type: 'multi',
      pointIndices: [3],
      prompt: '极限存在的条件包括哪些？',
      options: ['左极限存在', '右极限存在', '左右极限相等', '该点必须连续'],
      answer: ['左极限存在', '右极限存在', '左右极限相等'],
      explanation: '左右极限存在且相等。',
      hints: ['排除连续性要求'],
    },
    {
      id: 'q4',
      type: 'short',
      pointIndices: [4],
      prompt: '说明如何求 $\\lim_{x \\to 1} \\frac{x^2 - 1}{x - 1}$。',
      rubric: ['指出直接代入是 0/0 型', '因式分解并约去 (x-1) 得极限 2'],
      reference: '先识别 0/0 型，分子分解为 (x-1)(x+1) 约分后代入 x=1 得 2。',
      hints: ['直接代入试试', '分子是平方差公式', '约掉 x-1 后代入 1'],
    },
  ], 4)

  assert.equal(normalized.length, 4)
  assert.equal(normalized[0].answer, '极限')
  assert.deepEqual(normalized[0].pointIndices, [1])
  assert.equal(normalized[1].answer, '错误')
  assert.deepEqual(normalized[2].answer, ['左极限存在', '右极限存在', '左右极限相等'])
  assert.equal(normalized[3].rubric.length, 2)

  assert.throws(() => normalizeQuizQuestions([normalized[0]], 4), /数量不足/)
})

test('interactive verification flow: generate, dedup, instant objective grade, hints, LLM short grade, and completion write-back', async () => {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'dlc-verify-interactive-'))
  try {
    const config = makeConfig(dataDir)
    await seedNonCodingSubject(dataDir)
    await saveLecture(dataDir, {
      subject: 'math',
      lessonId: 'l01',
      title: '极限的直观与精确描述',
      slides: [
        {
          id: 's1',
          title: '无限接近',
          body: '极限用来刻画无限接近的趋势。',
          narration: '极限用来刻画无限接近的趋势，而不是停在某一个固定点上。',
          covers: [1],
          practice: {
            question: '高数中用来精确描述无限接近的工具是什么？',
            options: ['约分', '极限', '方程', '面积'],
            answer: '极限',
            explanation: '极限是微积分的基石。',
          },
        },
      ],
    })
    await appendLog(dataDir, 'math', {
      event: 'mistake',
      kind: 'mistake',
      lessonId: 'l01',
      points: [2],
      text: '讲义随堂练习答错：极限与函数值是否必须相等',
    })

    const generatedPayload = JSON.stringify({
      title: 'l01 极限通关验收',
      intro: '检验极限直觉、去心邻域和 0/0 型消元。',
      questions: [
        {
          id: 'q1',
          type: 'single',
          pointIndices: [1, 2],
          prompt: '关于 $\\lim_{x \\to a} f(x) = L$，下面哪句是对的？',
          options: ['必须有 f(a) = L', '只关心 x 无限接近 a 时的趋势，不要求 f(a) 有定义', 'f(x) 必须永远等于 L', 'a 不能是 0'],
          answer: '只关心 x 无限接近 a 时的趋势，不要求 f(a) 有定义',
          explanation: '极限只取决于去心邻域内的变化趋势。',
          hints: ['回想极限看的是点本身还是附近', '去心邻域排除了 x = a', '选强调不要求 f(a) 有定义的那一项'],
        },
        {
          id: 'q2',
          type: 'multi',
          pointIndices: [3],
          prompt: '判断 $\\lim_{x \\to 0} f(x)$ 存在，需要满足哪些条件？',
          options: ['左极限存在', '右极限存在', '左右极限相等', 'f(0) 必须等于 0'],
          answer: ['左极限存在', '右极限存在', '左右极限相等'],
          explanation: '左右极限同时存在且相等是充要条件。',
          hints: ['分别看左侧和右侧', '两边还要能接上', '前三项全部需要'],
        },
        {
          id: 'q3',
          type: 'short',
          pointIndices: [4],
          prompt: '请写出求 $\\lim_{x \\to 2} \\frac{x^2 - 4}{x - 2}$ 的关键思路和结果。',
          rubric: ['识别直接代入是 0/0 型不定式', '因式分解并约去 (x-2) 得极限 4'],
          reference: '直接代入 x=2 得到 0/0 型；分子分解为 (x-2)(x+2)，在 x≠2 时约去 (x-2) 得 x+2，趋近于 4。',
          explanation: '利用去心邻域 x ≠ 2 的性质可以合法约去零因子。',
          hints: ['先把 x=2 代进去看看分母', '用平方差公式分解分子', '约去 (x-2) 后求 x+2 在 x→2 的极限'],
        },
      ],
    })

    const ctx = makeMockCtx([
      generatedPayload,
      // First short answer attempt: incomplete
      JSON.stringify({
        passed: false,
        score: 0.4,
        matchedPoints: ['识别直接代入是 0/0 型不定式'],
        missedPoints: ['因式分解并约去 (x-2) 得极限 4'],
        feedback: '你指出了 0/0 型，但还没有展示怎么消去分母里的零因子并算出结果。',
      }),
      // Second short answer attempt: passes
      JSON.stringify({
        passed: true,
        score: 0.95,
        matchedPoints: ['识别直接代入是 0/0 型不定式', '因式分解并约去 (x-2) 得极限 4'],
        missedPoints: [],
        feedback: '识别准确，约分过程清晰，结果 4 正确。',
      }),
    ])

    // 1. Generate quiz
    const gen = await generateVerifyQuiz(ctx, config, { subject: 'math', lessonId: 'l01' })
    assert.equal(gen.mode, 'interactive')
    assert.equal(gen.session.totalCount, 3)
    assert.equal(gen.session.canComplete, false)
    assert.equal(ctx.getCalls(), 1)
    // Prompt includes both lecture practice dedup list and mistake record
    assert.match(ctx.getPrompts()[0], /不要原样重复/)
    assert.match(ctx.getPrompts()[0], /极限与函数值是否必须相等/)

    // 2. Cached call does not invoke LLM again
    const cached = await generateVerifyQuiz(ctx, config, { subject: 'math', lessonId: 'l01' })
    assert.equal(ctx.getCalls(), 1)
    assert.equal(cached.session.questions[0].id, 'q1')
    // Correct answer stays hidden before passing or exhausting hints
    assert.equal(cached.session.questions[0].answer, undefined)

    // 3. Objective wrong attempt -> hint -> retry pass (zero LLM calls)
    const wrongQ1 = await submitVerifyAnswer(ctx, config, {
      subject: 'math', lessonId: 'l01', questionId: 'q1', selected: '必须有 f(a) = L',
    })
    assert.equal(ctx.getCalls(), 1)
    assert.equal(wrongQ1.session.questions[0].state.passed, false)
    assert.equal(wrongQ1.session.questions[0].state.everWrong, true)

    const hintQ1 = await submitVerifyAnswer(ctx, config, {
      subject: 'math', lessonId: 'l01', questionId: 'q1', action: 'hint',
    })
    assert.equal(hintQ1.session.questions[0].revealedHints.length, 1)

    const passQ1 = await submitVerifyAnswer(ctx, config, {
      subject: 'math', lessonId: 'l01', questionId: 'q1',
      selected: '只关心 x 无限接近 a 时的趋势，不要求 f(a) 有定义',
    })
    assert.equal(passQ1.session.questions[0].state.passed, true)
    assert.equal(passQ1.session.questions[0].state.everWrong, true)
    assert.equal(passQ1.session.questions[0].answer, '只关心 x 无限接近 a 时的趋势，不要求 f(a) 有定义')

    // 4. Multi-select objective pass
    const passQ2 = await submitVerifyAnswer(ctx, config, {
      subject: 'math', lessonId: 'l01', questionId: 'q2',
      selected: ['右极限存在', '左极限存在', '左右极限相等'],
    })
    assert.equal(passQ2.session.questions[1].state.passed, true)

    // 5. Completing before q3 passes must fail
    await assert.rejects(
      () => completeVerifyLesson(config, { subject: 'math', lessonId: 'l01' }),
      /还有未通过的验收题/,
    )

    // 6. Short answer: first try fails, second try passes
    const failQ3 = await submitVerifyAnswer(ctx, config, {
      subject: 'math', lessonId: 'l01', questionId: 'q3',
      answerText: '直接代入是 0/0 型',
    })
    assert.equal(failQ3.session.questions[2].state.passed, false)
    assert.equal(failQ3.session.questions[2].state.missedPoints.length, 1)

    const passQ3 = await submitVerifyAnswer(ctx, config, {
      subject: 'math', lessonId: 'l01', questionId: 'q3',
      answerText: '直接代入是 0/0 型，分子因式分解成 (x-2)(x+2)，约掉 x-2 得 x+2，趋近于 4。',
    })
    assert.equal(passQ3.session.questions[2].state.passed, true)
    assert.equal(passQ3.session.canComplete, true)

    // 7. Complete lesson -> writes plan.json, log.jsonl (evidence + mistakes), and review cards
    const done = await completeVerifyLesson(config, { subject: 'math', lessonId: 'l01' })
    assert.equal(done.completed, true)
    assert.equal(done.alreadyDone, false)
    assert.match(done.evidence, /面板互动验收通过（3\/3）/)

    const latestPlan = await readPlan(dataDir, 'math')
    const l01 = latestPlan.stages[0].lessons[0]
    assert.equal(l01.status, 'done')
    assert.ok(l01.progress?.review?.['1'], 'point 1 review card should be updated')
    assert.ok(l01.progress?.review?.['3'], 'point 3 review card should be updated')
    // Point 3 passed cleanly on first try -> higher mastery than point 1 which had a wrong attempt + hint
    assert.ok(l01.progress.review['3'].mastery > l01.progress.review['1'].mastery)

    const tail = await readLogTail(dataDir, 'math', 10)
    assert.ok(tail.some((entry) => entry.event === 'complete' && entry.lessonId === 'l01' && entry.evidence))
    assert.ok(tail.some((entry) => entry.event === 'mistake' && entry.text.includes('验收室曾答错')))

    // 8. Second complete call is idempotent
    const doneAgain = await completeVerifyLesson(config, { subject: 'math', lessonId: 'l01' })
    assert.equal(doneAgain.alreadyDone, true)

    // Saved session file exists
    const rawSaved = await fs.readFile(verifySessionPath(dataDir, 'math', 'l01'), 'utf8')
    assert.match(rawSaved, /completedEvidence/)
  } finally {
    await fs.rm(dataDir, { recursive: true, force: true })
  }
})

test('coding lesson verification: runs selfTest + acceptance command, gives failure hint, then completes', async () => {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'dlc-verify-auto-'))
  try {
    const config = makeConfig(dataDir)
    const exerciseDir = path.join(dataDir, 'js', 'exercises', 'l01')
    await fs.mkdir(exerciseDir, { recursive: true })
    await fs.writeFile(path.join(exerciseDir, 'selftest.mjs'), 'process.exit(0)\n')
    await fs.writeFile(path.join(exerciseDir, 'solution.mjs'), 'export const add = (a, b) => a - b\n')
    await fs.writeFile(
      path.join(exerciseDir, 'check.mjs'),
      `import { add } from './solution.mjs'\nif (add(2, 3) !== 5) { console.error('expected 5, got ' + add(2, 3)); process.exit(1) }\nconsole.log('ALL OK')\n`,
    )

    const { plan } = normalizePlan('js', {
      title: 'JavaScript 基础',
      goal: { summary: '会写基础函数', level: '零基础', timeBudget: '每天 30 分钟', success: ['能通过练习脚本'] },
      stages: [{
        id: 's1',
        title: '函数',
        lessons: [{
          id: 'l01',
          title: '加法函数',
          outline: '实现 add(a, b)。',
          points: ['函数声明', '参数传递', 'return 返回值', '模块导出'],
          acceptance: {
            command: 'node check.mjs',
            cwd: 'exercises/l01',
            selfTest: { command: 'node selftest.mjs', cwd: 'exercises/l01' },
          },
        }],
      }],
    })
    await savePlan(dataDir, plan)

    const ctx = makeMockCtx([
      JSON.stringify({ focus: '运算符写反了', hint: '检查 solution.mjs 里的运算符，现在算出的结果比预期小。' }),
    ])

    // 1. Failing run
    const failed = await runAutoVerify(ctx, config, { subject: 'js', lessonId: 'l01', action: 'run' })
    assert.equal(failed.mode, 'auto')
    assert.equal(failed.auto.canComplete, false)
    assert.equal(failed.auto.lastRun.pass, false)
    assert.match(failed.auto.lastRun.output, /expected 5, got -1/)

    // 2. Request level-1 coaching hint
    const hinted = await runAutoVerify(ctx, config, { subject: 'js', lessonId: 'l01', action: 'hint' })
    assert.equal(hinted.auto.hints.length, 1)
    assert.equal(hinted.auto.hints[0].focus, '运算符写反了')

    // Cannot complete while failing
    await assert.rejects(() => completeVerifyLesson(config, { subject: 'js', lessonId: 'l01' }), /还没有通过/)

    // 3. Fix solution and re-run
    await fs.writeFile(path.join(exerciseDir, 'solution.mjs'), 'export const add = (a, b) => a + b\n')
    const passed = await runAutoVerify(ctx, config, { subject: 'js', lessonId: 'l01', action: 'run' })
    assert.equal(passed.auto.canComplete, true)
    assert.equal(passed.auto.lastRun.pass, true)
    assert.match(passed.auto.lastRun.output, /ALL OK/)

    // 4. Complete lesson
    const done = await completeVerifyLesson(config, { subject: 'js', lessonId: 'l01' })
    assert.equal(done.completed, true)
  } finally {
    await fs.rm(dataDir, { recursive: true, force: true })
  }
})

test('registerVerifyRoutes mounts all 5 routes behind guardRoute and enforces admission', async () => {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'dlc-verify-routes-'))
  try {
    const config = makeConfig(dataDir)
    await seedNonCodingSubject(dataDir)

    const registered = new Map()
    const mountWithHost = (connection) => {
      registered.clear()
      const ctx = {
        inject(deps, fn) {
          assert.deepEqual(deps, ['webServer', 'connection'])
          fn({
            connection,
            effect(cb) { cb() },
            webServer: {
              register(entry) {
                assert.equal(entry.auth, 'required')
                registered.set(entry.path, entry.handler)
              },
            },
          })
        },
      }
      registerVerifyRoutes(ctx, config)
    }

    // Without admission primitive -> 503
    mountWithHost({})
    assert.deepEqual([...registered.keys()].sort(), [
      VERIFY_ROUTE,
      VERIFY_ANSWER_ROUTE,
      VERIFY_COMPLETE_ROUTE,
      VERIFY_GENERATE_ROUTE,
      VERIFY_RUN_ROUTE,
    ].sort())

    const denied = makeFakeReqRes({ method: 'GET', url: `${VERIFY_ROUTE}?subject=math&lessonId=l01` })
    await registered.get(VERIFY_ROUTE)(denied.req, denied.res)
    assert.equal(denied.result().status, 503)

    // With DSH 0.3 admit -> 200
    mountWithHost({ admit: () => true })
    const allowed = makeFakeReqRes({ method: 'GET', url: `${VERIFY_ROUTE}?subject=math&lessonId=l01` })
    await registered.get(VERIFY_ROUTE)(allowed.req, allowed.res)
    assert.equal(allowed.result().status, 200)
    assert.equal(allowed.result().body.mode, 'interactive')
    assert.equal(allowed.result().body.lesson.id, 'l01')
  } finally {
    await fs.rm(dataDir, { recursive: true, force: true })
  }
})

test('client bundle exports lightweight math renderer for VerifyView', async () => {
  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  let definition
  vm.runInNewContext(source, {
    console,
    window: { __ModuleLoader__: { load(value) { definition = value } } },
  }, { filename: 'client.js' })
  const client = definition.factory(() => ({
    createElement: (type, props, ...children) => ({ type, props, children }),
  }))

  const rendered = client.__verify.renderVerifyRichText('求 $\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1$ 与 `x^2`')
  assert.ok(Array.isArray(rendered))
  const flat = JSON.stringify(rendered)
  assert.match(flat, /dlc-vlim/)
  assert.match(flat, /dlc-vfrac/)
  assert.match(flat, /→/)
  assert.match(flat, /dlc-verifyInlineCode/)
})
