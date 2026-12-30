import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import vm from 'node:vm'

import { normalizeLecture, saveLecture } from '../lib/lecture.js'
import { normalizePlan, savePlan } from '../lib/store.js'

// One board, one problem: these tests pin the protocol the board classroom
// relies on — steps, cumulative code lines, figure frames and text-anchored
// marks are validated at save time so the player never has to guess.

const PLAIN_STEPS = [
  { say: '先看这一页的重点。' },
  { say: '再看它背后的原因。' },
  { say: '然后用一个例子验证。' },
  { say: '最后记住这个结论。' },
]

function plainSteps(overrides = {}) {
  return PLAIN_STEPS.map((step, index) => ({ ...step, ...(overrides[index] || {}) }))
}

function boardSlide(overrides = {}) {
  return {
    id: 's1',
    presentation: 'board',
    title: 'a = b 以后改 b，a 会变吗',
    covers: [1],
    code: { lang: 'java', code: 'int a = 1;\nint b = a;\nb = 2;' },
    steps: [
      { say: '先看这两个变量。', codeLines: [1] },
      {
        say: '把 a 交给 b 时复制的是值。',
        codeLines: [2],
        marks: [{ text: '复制的是值', style: 'underline' }],
      },
      { say: '所以改 b 不会影响 a。', codeLines: [3] },
      { say: '这就是值传递。' },
    ],
    ...overrides,
  }
}

function boardDeck(slide = boardSlide(), extra = {}) {
  return { subject: 'vue', lessonId: 'l1', title: '引用赋值', slides: [slide], ...extra }
}

const MEMORY_FIGURE = {
  caption: '两个变量各占一块内存',
  regions: [{ id: 'mem', label: '内存', x: 20, y: 20, w: 320, h: 180 }],
  boxes: [{ id: 'a1', region: 'mem', value: 'a = 1' }],
  frames: [{ show: ['a1'] }, { show: ['a1'], focus: 'a1' }],
}

test('a board deck keeps its steps, cumulative code lines and marks', () => {
  const deck = normalizeLecture(boardDeck())
  assert.equal(deck.version, 2)
  assert.equal(deck.presentation, 'board')
  const [slide] = deck.slides
  assert.equal(slide.presentation, 'board')
  assert.equal(slide.steps[0].id, 'st1')
  assert.equal(slide.steps[1].id, 'st2')
  assert.deepEqual(slide.steps[0].codeLines, [1])
  assert.deepEqual(slide.steps[1].codeLines, [2])
  assert.deepEqual(slide.steps[1].marks, [{ text: '复制的是值', style: 'underline' }])
  assert.equal(slide.steps[0].write, undefined)
  assert.equal(slide.steps[0].emphasis, undefined)
  assert.equal(
    slide.narration,
    '先看这两个变量。把 a 交给 b 时复制的是值。所以改 b 不会影响 a。这就是值传递。',
  )
  assert.equal(
    slide.body,
    '先看这两个变量。\n\n把 a 交给 b 时复制的是值。\n\n所以改 b 不会影响 a。\n\n这就是值传递。',
  )
})

test('a board page must declare covers and 4-8 steps', () => {
  assert.throws(() => normalizeLecture(boardDeck(boardSlide({ covers: [] }))), /covers 必填/)
  assert.throws(() => normalizeLecture(boardDeck(boardSlide({ steps: [] }))), /steps 要有 4-8 步/)
  assert.throws(() => normalizeLecture(boardDeck(boardSlide({ steps: plainSteps().slice(0, 3) }))), /steps 要有 4-8 步/)
  assert.throws(
    () => normalizeLecture(boardDeck(boardSlide({ steps: [...plainSteps(), ...plainSteps(), { say: '多出来的第九句。' }] }))),
    /steps 要有 4-8 步/,
  )
})

test('codeLines must be ascending, unique, inside the code, and follow code', () => {
  const withLines = (lines) => boardSlide({
    steps: [
      { say: '先看这两个变量。', codeLines: [1] },
      { say: '把 a 交给 b。', codeLines: [2] },
      { say: '再看第三行。', codeLines: lines },
      { say: '最后记住结论。' },
    ],
  })
  assert.throws(() => normalizeLecture(boardDeck(withLines([1]))), /重复画了前面已经写过的第 1 行/)
  assert.throws(() => normalizeLecture(boardDeck(withLines([3, 2]))), /从小到大排列/)
  assert.throws(() => normalizeLecture(boardDeck(withLines([9]))), /超出了代码的 3 行/)
  assert.throws(
    () => normalizeLecture(boardDeck(boardSlide({
      code: null,
      steps: plainSteps({ 0: { codeLines: [1] } }),
    }))),
    /需要这一页有 code/,
  )
})

test('figureFrame needs a figure, stays in range, and a multi-frame figure must start with one', () => {
  const withFigure = (steps, figure = MEMORY_FIGURE) => boardSlide({
    code: null,
    steps,
    figure,
  })
  assert.throws(
    () => normalizeLecture(boardDeck(withFigure(plainSteps({ 0: { figureFrame: 0 } }), null))),
    /需要这一页有 figure/,
  )
  assert.throws(
    () => normalizeLecture(boardDeck(withFigure(plainSteps()))),
    /第一步必须用 figureFrame 指定从哪一帧开始/,
  )
  assert.throws(
    () => normalizeLecture(boardDeck(withFigure(plainSteps({ 0: { figureFrame: 5 } })))),
    /只有 2 帧/,
  )
  const ok = normalizeLecture(boardDeck(withFigure([
    { say: '先看结构。', figureFrame: 0 },
    { say: '圈住 a。', figureFrame: 1 },
    { say: '再看 b 的指向。', figureFrame: 1 },
    { say: '最后比较两者。' },
  ])))
  assert.equal(ok.slides[0].steps[0].figureFrame, 0)
  assert.equal(ok.slides[0].steps[1].figureFrame, 1)
})

test('marks must match exactly one phrase in this step\'s say', () => {
  const withMarks = (marks, says = ['b = a 复制的是值，'], markStep = 0) => boardSlide({
    code: null,
    steps: plainSteps(Object.fromEntries(says.map((say, index) => [index, { say }])))
      .map((step, index) => (index === markStep ? { ...step, marks } : step)),
  })
  assert.throws(
    () => normalizeLecture(boardDeck(withMarks([{ text: '没写过的句子' }]))),
    /必须逐字出现在这一步的 say 里/,
  )
  assert.throws(
    () => normalizeLecture(boardDeck(withMarks([{ text: '复制的是值' }], ['复制的是值，复制的是值。']))),
    /出现了 2 次/,
  )
  assert.throws(
    () => normalizeLecture(boardDeck(withMarks([{ text: '复制的是值', style: 'strike' }]))),
    /underline \/ circle \/ highlight/,
  )
  // A mark belongs to its own step: an earlier step's text is not on this step's line.
  assert.throws(
    () => normalizeLecture(boardDeck(withMarks(
      [{ text: '复制的是值', style: 'highlight' }],
      ['复制的是值。', '所以 a 还是 1。'],
      1,
    ))),
    /必须逐字出现在这一步的 say 里/,
  )
  // Overlapping text is rejected; a highlighted phrase cannot also be underlined inside.
  assert.throws(
    () => normalizeLecture(boardDeck(withMarks([
      { text: '复制的是值', style: 'highlight' },
      { text: '复制', style: 'underline' },
    ], ['b = a 复制的是值。']))),
    /不能重叠或嵌套/,
  )
  const deck = normalizeLecture(boardDeck(withMarks([
    { text: '复制的是值', style: 'highlight' },
    { text: 'b = a', style: 'circle' },
  ], ['b = a 复制的是值。'])))
  assert.deepEqual(deck.slides[0].steps[0].marks, [
    { text: 'b = a', style: 'circle' },
    { text: '复制的是值', style: 'highlight' },
  ])
  const single = normalizeLecture(boardDeck(boardSlide({
    code: null,
    steps: plainSteps({ 0: { say: '整句都是重点就整句标一次。', marks: [{ text: '整句都是重点就整句标一次', style: 'highlight' }] } }),
  })))
  assert.equal(single.slides[0].steps[0].marks.length, 1)
})

test('board steps reject the removed write and emphasis fields', () => {
  assert.throws(
    () => normalizeLecture(boardDeck(boardSlide({
      code: null,
      steps: plainSteps({ 0: { write: '旧板书' } }),
    }))),
    /已移除的 write\/emphasis/,
  )
  assert.throws(
    () => normalizeLecture(boardDeck(boardSlide({
      code: null,
      steps: plainSteps({ 0: { emphasis: { text: '重点' } } }),
    }))),
    /已移除的 write\/emphasis/,
  )
})

test('board pages reject page-level highlight in favor of step marks', () => {
  assert.throws(
    () => normalizeLecture(boardDeck(boardSlide({ highlight: '值传递' }))),
    /highlight 只能用于旧讲义页/,
  )
})

test('board budgets: one say under 90 chars and exactly one sentence', () => {
  assert.throws(
    () => normalizeLecture(boardDeck(boardSlide({
      code: null,
      steps: plainSteps({ 0: { say: '长'.repeat(91) } }),
    }))),
    /say 太长/,
  )
  assert.throws(
    () => normalizeLecture(boardDeck(boardSlide({
      code: null,
      steps: plainSteps({ 0: { say: '第一句。第二句。' } }),
    }))),
    /必须是单句/,
  )
  assert.throws(
    () => normalizeLecture(boardDeck(boardSlide({
      code: null,
      steps: plainSteps({ 0: { say: '第一行\n第二行。' } }),
    }))),
    /不能换行/,
  )
})

for (const say of [
  'n! 表示从 1 到 n 的连乘积。',
  '5! 等于 120。',
  '求 n! 的值。',
  '计算 5!，再与结果比较。',
  '先看 n! 再算。',
  '求n!的值。',
  'n!! 表示双阶乘。',
  '计算 5!! 的值。',
  '由 n! = n × (n−1)! 得到递推式。',
  '计算 $3!+2!$。',
  '代入 (n+1)!/n! = n+1。',
  '计算 (2n+3)!。',
  '（5!）等于 120。',
  '计算5!，再与结果比较。',
  '求 (n−k)! 的值。',
  '注意！',
  '判断 a != b 是否成立。',
  '判断 count != 0 是否成立。',
  '在 Java 里，!flag 表示取反。',
  '在 Java 里，if (!flag) 表示条件成立。',
  '在 Java 里，!(a && b) 表示取反。',
  '这里 !!flag 等价于两次取反。',
  '数组下标可以用 !arr[i]。',
  '样式中 color: red!important 表示优先。',
  'CSS 里可以写 red!IMPORTANT。',
]) {
  test(`board sentence preserves: ${say}`, () => {
    const normalize = () => normalizeLecture(boardDeck(boardSlide({
      code: null, steps: plainSteps({ 0: { say } }),
    })))
    assert.equal(normalize().slides[0].steps[0].say, say)
  })
}

for (const say of [
  '（我考了100!）接着又考了90。',
  '先看 n! 再算。第一步。',
  'Stop! Continue.',
  '注意! 接着算。',
  'Go! Go!',
  '第 3! 下一句。',
  '注意（重点）! 下一句。',
  '你好! 今天怎么样？',
  '注意！下面开始计算。',
  'n! 的值？继续算。',
  '先算 n!!；再比较。',
  'Wow!! Next.',
  'Stop (now)! Continue.',
  '第 2 名（成绩 100! ）继续。',
  'Stop! Important.',
  'Go!Go!',
  '注意!接着算。',
]) {
  test(`board sentence rejects: ${say}`, () => {
    const normalize = () => normalizeLecture(boardDeck(boardSlide({
      code: null, steps: plainSteps({ 0: { say } }),
    })))
    assert.throws(normalize, /必须是单句/)
  })
}

test('a board deck may set its shape once and pages inherit it', () => {
  const deck = normalizeLecture({
    subject: 'vue',
    lessonId: 'l1',
    title: 'Board',
    presentation: 'board',
    slides: [{
      id: 's1',
      title: '一',
      covers: [1],
      steps: plainSteps(),
    }],
  })
  assert.equal(deck.slides[0].presentation, 'board')
  assert.equal(deck.version, 2)
})

test('old slide decks stay version 1 and still require write', () => {
  const deck = normalizeLecture({
    subject: 'vue',
    lessonId: 'l1',
    title: 'Old',
    slides: [{
      id: 's1',
      title: '一',
      narration: '这一页用口播稿。',
      steps: [{ say: '一步步说。', write: '一步步写。' }],
    }],
  })
  assert.equal(deck.version, 1)
  assert.equal(deck.slides[0].presentation, 'slides')
  assert.throws(
    () => normalizeLecture({
      subject: 'vue',
      lessonId: 'l1',
      title: 'Old',
      slides: [{ id: 's1', title: '一', narration: '口播稿。', steps: [{ say: '只说一句。' }] }],
    }),
    /write 不能为空/,
  )
})

test('saveLecture rejects covers beyond this lesson points', async (t) => {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'lc-board-'))
  t.after(() => fs.rm(dataDir, { recursive: true, force: true }))
  const { plan } = normalizePlan('vue', {
    title: 'Board fixture',
    goal: { summary: '引用', level: 'beginner', timeBudget: '1h/day', success: ['解释'] },
    stages: [{ id: 's1', title: 'Basics', lessons: [{ id: 'l1', title: '引用', points: ['赋值', '别名', '修改', '传参'] }] }],
  })
  await savePlan(dataDir, plan)
  await assert.rejects(
    saveLecture(dataDir, boardDeck(boardSlide({ covers: [9] }))),
    /只有 4 个学习点/,
  )
  const saved = await saveLecture(dataDir, boardDeck())
  assert.deepEqual(saved.slides[0].covers, [1])
})

// The player half: a board deck must lay its steps — and its code — out on the
// board, and the step cursor must derive everything else (code lines, figure
// frame, emphasis) from those steps, so the renderer never guesses.
async function loadClient() {
  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  let definition
  const context = {
    console,
    setTimeout,
    clearTimeout,
    window: { __ModuleLoader__: { load(value) { definition = value } } },
  }
  vm.runInNewContext(source, context, { filename: 'client.js' })
  return definition.factory(() => ({ createElement: () => null }))
}

test('a board deck lays steps and code on the same board', async () => {
  const client = await loadClient()
  const deck = normalizeLecture(boardDeck(boardSlide({
    figure: MEMORY_FIGURE,
    steps: plainSteps({ 0: { figureFrame: 0 }, 1: { codeLines: [2] } }),
  })))
  const board = client.__board.buildBoard(deck)
  const ids = board.nodes.map((node) => node.id)
  assert.ok(ids.includes('s1:step-1'), 'step 1 must be a board node')
  assert.ok(ids.includes('s1:step-2'), 'step 2 must be a board node')
  assert.ok(ids.includes('s1:code'), 'a board page keeps its code node')
  assert.ok(ids.includes('s1:figure'), 'a board page keeps its figure node')
  const code = board.nodes.find((node) => node.id === 's1:code')
  assert.equal(code.kind, 'code')
  assert.equal(code.lang, 'java')
})

test('boardStateAt derives code lines and marks from the cursor', async () => {
  const client = await loadClient()
  const { boardStateAt } = client.__board
  const slide = normalizeLecture(boardDeck()).slides[0]
  assert.equal(boardStateAt(slide, -1).shown.length, 0, 'cursor -1 is an empty board')
  const first = boardStateAt(slide, 0)
  assert.deepEqual([...first.codeLines], [1])
  assert.equal(first.done, false)
  assert.deepEqual(first.marks, [], 'the first step has no marks')
  const second = boardStateAt(slide, 1)
  assert.deepEqual([...second.codeLines], [1, 2], 'code lines accumulate')
  assert.equal(second.done, false)
  assert.deepEqual(second.marks, [{ text: '复制的是值', style: 'underline' }])
  const finished = boardStateAt(slide, 3)
  assert.equal(finished.done, true)
  assert.deepEqual([...finished.codeLines], [1, 2, 3])
  // A step that does not name a frame inherits the previous one, so a diagram
  // does not snap back to frame 0 in the middle of a walk.
  const framed = normalizeLecture(boardDeck(boardSlide({
    figure: { ...MEMORY_FIGURE, frames: [{ show: ['a1'] }, { show: ['a1'], focus: 'a1' }] },
    code: undefined,
    steps: plainSteps({ 0: { figureFrame: 0 }, 1: { figureFrame: 1 } }),
  }))).slides[0]
  assert.equal(boardStateAt(framed, 0).figureFrame, 0)
  assert.equal(boardStateAt(framed, 1).figureFrame, 1)
  assert.equal(boardStateAt(framed, 2).figureFrame, 1, 'frame carries over until a step names another')
})

test('boardNodeIds reveals one step at a time and the practice only at the end', async () => {
  const client = await loadClient()
  const { boardNodeIds } = client.__board
  const practice = { question: 'b 会变成几？', options: ['1', '2'], answer: '1', explanation: '复制的是值' }
  const deck = normalizeLecture(boardDeck(boardSlide({
    practice,
    figure: MEMORY_FIGURE,
    steps: plainSteps({
      0: { figureFrame: 0 },
      1: { codeLines: [1] },
      2: { codeLines: [2] },
      3: { codeLines: [3] },
    }),
  })))
  const board = client.__board.buildBoard(deck)
  const first = boardNodeIds(board, deck, 0, 0)
  assert.ok(first.has('s1:title'))
  assert.ok(first.has('s1:step-1'))
  assert.ok(!first.has('s1:step-2'), 'later steps stay off the board')
  assert.ok(!first.has('s1:practice'), 'the practice waits for the page to be done')
  assert.ok(first.has('s1:figure'), 'the figure shows once the first step is written')
  const all = boardNodeIds(board, deck, 0, 3)
  assert.ok(all.has('s1:step-2'))
  assert.ok(all.has('s1:step-4'))
  assert.ok(all.has('s1:code'), 'the code is on the board once its lines are named')
  assert.ok(all.has('s1:practice'), 'the practice appears when the walk is complete')
  assert.ok(all.has('s1:figure'))
})

test('a finished board page keeps its writing when the next page starts', async () => {
  const client = await loadClient()
  const { boardStateAt, boardNodeIds, buildBoard } = client.__board
  const taught = boardSlide({
    id: 'a',
    figure: MEMORY_FIGURE,
    practice: { question: 'b 会变成几？', options: ['1', '2'], answer: '1', explanation: '复制的是值' },
    steps: plainSteps({
      0: { say: '先看这两个变量。', codeLines: [1], figureFrame: 1 },
      1: { say: 'b = a 复制的是值。', codeLines: [2] },
      2: { say: '所以改 b 不会影响 a。', codeLines: [3] },
    }),
  })
  const ahead = {
    ...boardSlide({ id: 'b', steps: plainSteps() }),
    code: undefined,
    figure: undefined,
  }
  const deck = normalizeLecture({
    subject: 'vue', lessonId: 'l1', title: '两块板', presentation: 'board', slides: [taught, ahead],
  })

  // `Infinity` is the sentinel for "this page is already taught". It must behave
  // like its last cursor, otherwise the page behind the learner loses exactly the
  // content it was just taught: Number.isInteger(Infinity) is false, and the old
  // guard turned the sentinel into -1 (an empty board).
  const settled = boardStateAt(deck.slides[0], Infinity)
  assert.deepEqual(settled.shown.map((step) => step.say), [
    '先看这两个变量。', 'b = a 复制的是值。', '所以改 b 不会影响 a。', '最后记住这个结论。',
  ])
  assert.deepEqual([...settled.codeLines], [1, 2, 3], 'a finished page keeps every code line it revealed')
  assert.equal(settled.figureFrame, 1, 'and the last frame its steps named')
  assert.equal(settled.done, true)
  assert.equal(boardStateAt(deck.slides[0], -1).shown.length, 0, 'a fresh page is still an empty board')

  const board = buildBoard(deck)
  const behind = boardNodeIds(board, deck, 1, 0)
  assert.ok(behind.has('a:title'))
  assert.ok(behind.has('a:step-1') && behind.has('a:step-2'), 'the finished page keeps every written line')
  assert.ok(behind.has('a:code'))
  assert.ok(behind.has('a:figure'))
  assert.ok(!behind.has('a:practice'), 'its question must not answer for the page being walked')
  assert.ok(behind.has('b:title') && behind.has('b:step-1'))
  assert.ok(!behind.has('b:step-2'), 'the new page still writes one step at a time')

  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  assert.ok(source.includes('cursor === Infinity'), 'the sentinel must be spelled out, not left to Number.isInteger')
  assert.ok(
    source.includes("node.kind !== 'practice' || node.slideIndex === index"),
    'a practice card stays on its own page',
  )
})

test('the board only shows pages the learner has reached', async () => {
  const client = await loadClient()
  const sheets = [{ slideIndex: 0 }, { slideIndex: 1 }, { slideIndex: 2 }]
  assert.deepEqual(client.__board.boardSheetsAt(sheets, 1).map((sheet) => sheet.slideIndex), [0, 1])
  assert.deepEqual(client.__board.boardSheetsAt(sheets, 0).map((sheet) => sheet.slideIndex), [0])
  assert.deepEqual(client.__board.boardSheetsAt(sheets, 2).map((sheet) => sheet.slideIndex), [0, 1, 2])
})

test('the spoken sentence is the board text, not a detached voice strip', async () => {
  const client = await loadClient()
  const deck = normalizeLecture(boardDeck())
  const board = client.__board.buildBoard(deck)
  const sheet = board.sheets[0]
  assert.equal(sheet.speech, undefined, 'no separate voice strip is laid out')
  const steps = board.nodes.filter((node) => node.kind === 'step')
  assert.equal(steps.length, 4)
  assert.deepEqual(
    Array.from(steps, (node) => String(node.text)),
    Array.from(deck.slides[0].steps, (step) => String(step.say)),
  )
  assert.deepEqual(
    Array.from(steps[1].marks, (mark) => ({ text: String(mark.text), style: String(mark.style) })),
    [{ text: '复制的是值', style: 'underline' }],
  )
  assert.ok(
    steps.every((node) => node.y + node.h <= sheet.y + sheet.h - 8),
    'every spoken line stays on the paper',
  )
})

test('a longer spoken sentence gets a taller board node', async () => {
  const client = await loadClient()
  const withSay = (say) => normalizeLecture(boardDeck(boardSlide({
    code: null,
    steps: plainSteps({ 0: { say } }),
  })))
  const heightAt = (say) => client.__board.buildBoard(withSay(say)).nodes
    .find((node) => node.id === 's1:step-1').h
  const short = heightAt('先看。')
  const long = heightAt(`${'先看这一行文字，再看下一行文字，'.repeat(5)}。`)
  assert.ok(long > short + 20, `the node grows with the sentence instead of clipping it (${short} -> ${long})`)
})

test('code and practice sit side by side with a gutter that padding cannot eat', async () => {
  const client = await loadClient()
  const deck = normalizeLecture(boardDeck(boardSlide({
    practice: {
      question: '读到第一个右圆括号时应该怎么做？',
      options: ['先弹出一层', '检查栈顶类型', '清空栈重新扫描'],
      answer: '检查栈顶类型',
      explanation: '右圆括号必须与栈顶的左圆括号严格配对。',
    },
  })))
  const board = client.__board.buildBoard(deck)
  const code = board.nodes.find((node) => node.kind === 'code')
  const practice = board.nodes.find((node) => node.kind === 'practice')
  const sheet = board.sheets[0]
  assert.equal(code.y, practice.y, 'the pair shares one closing beat')
  assert.ok(practice.x - (code.x + code.w) >= 12, 'the gutter survives card padding')
  assert.ok(practice.x + practice.w <= sheet.x + sheet.w, 'the prompt stays on the paper')
  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  assert.match(source, /boxSizing: 'border-box'/, 'the card declares its own box model')
  assert.match(source, /\.dlc-boardWorld,\.dlc-boardWorld \*\{box-sizing:border-box\}/, 'the board overrides the host box model')
})

test('figure links distinguish solid link vs dashed reference in SVG and Canvas export', async () => {
  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  assert.ok(source.includes("link.kind === 'reference' ? 'is-reference' : 'is-solid'"), 'SVG links must distinguish solid vs reference')
  assert.ok(source.includes("ctx.setLineDash(link.kind === 'reference' ? [6, 4] : [])"), 'Canvas export links must distinguish solid vs reference')
  assert.ok(source.includes('.dlc-figLink.is-reference{stroke-dasharray:6 4'), 'reference links keep dashed flow style')
  assert.ok(source.includes('.dlc-figLink.is-solid{stroke-dasharray:none;animation:none}'), 'regular links render solid')
  assert.equal(source.includes('item.label.length > 6'), false, 'Canvas export must not hard-truncate node labels to 6 chars')
})

test('code and figure cards keep their fixed board height and figureNodeHeight stays synced with layoutFigure', async () => {
  const client = await loadClient()
  const figure = {
    caption: '同步高度',
    regions: [{ id: 'mem', label: '内存', x: 20, y: 20, w: 320, h: 380 }],
    boxes: [{ id: 'b1', region: 'mem', value: 'x = 1' }],
    nodes: [{ id: 'n1', region: 'mem', x: 160, y: 80, label: 'longNodeName' }],
    frames: [{ show: ['b1', 'n1'] }],
  }
  const layout = client.__board.layoutFigure(figure, 0)
  const height = client.__board.figureNodeHeight(figure)
  assert.equal(height, Math.max(180, layout.height + 76))

  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  assert.equal(source.includes("height: 'auto', minHeight: 120"), false, 'code card must not override node.h with height:auto')
  assert.equal(source.includes("height: 'auto', minHeight: 180"), false, 'figure card must not override node.h with height:auto')
  assert.equal(source.includes('height:auto!important'), false, 'CSS must not force height:auto on code cards')
})

test('buildBoard arranges 2+ slides in a 2-column wrapping grid without row overlap', async () => {
  const client = await loadClient()
  const slides = Array.from({ length: 5 }, (_, index) => ({
    ...boardSlide({
      id: `s${index + 1}`,
      title: `第 ${index + 1} 块板`,
      steps: plainSteps({
        0: { say: `第 ${index + 1} 块第一步讲一个点。`, codeLines: [1] },
        1: { say: `第 ${index + 1} 块第二步再讲一点。`, codeLines: [2] },
      }),
    }),
  }))
  const deck = normalizeLecture({ subject: 'vue', lessonId: 'l1', title: '网格板书', presentation: 'board', slides })
  const board = client.__board.buildBoard(deck)
  assert.equal(board.cols, 2)
  assert.equal(board.width, 2124, '2-column width must stay bounded regardless of slide count')
  assert.equal(board.sheets[0].y, board.sheets[1].y, 'row 0 sheets align horizontally')
  assert.equal(board.sheets[2].y, board.sheets[3].y, 'row 1 sheets align horizontally')
  assert.ok(board.sheets[2].y > Math.max(board.sheets[0].y + board.sheets[0].h, board.sheets[1].y + board.sheets[1].h), 'row 1 starts cleanly below row 0')
  assert.ok(board.sheets[4].y > Math.max(board.sheets[2].y + board.sheets[2].h, board.sheets[3].y + board.sheets[3].h), 'row 2 starts cleanly below row 1')

  const byId = new Map(board.nodes.map((node) => [node.id, node]))
  const sameRowLink = board.links.find((link) => link.id === 's1:chain')
  const wrapLink = board.links.find((link) => link.id === 's2:chain')
  assert.equal(sameRowLink.viaY, undefined)
  assert.ok(Number.isFinite(wrapLink.viaY), 'cross-row chain link routes through inter-row gutter')
  assert.ok(wrapLink.viaY > board.sheets[1].y + board.sheets[1].h && wrapLink.viaY < board.sheets[2].y)
  assert.match(client.__board.wirePath(wrapLink, byId), new RegExp(`V ${wrapLink.viaY}`))
})

test('exportScaleForBoard keeps multi-row boards sharp without hitting browser canvas caps', async () => {
  const client = await loadClient()
  const { exportScaleForBoard } = client.__board
  assert.equal(exportScaleForBoard({ width: 2124, height: 3200 }), 2)
  const tallScale = exportScaleForBoard({ width: 2124, height: 9000 })
  assert.ok(tallScale > 1.5 && tallScale <= 2, `expected sharp scale > 1.5, got ${tallScale}`)
  assert.ok(2124 * tallScale <= 16000 && 9000 * tallScale <= 16000)
})

test('figure layout separates hash buckets from right-hand chain nodes, keeps short links forward, and bows bidirectional links', async () => {
  const client = await loadClient()
  const { layoutFigure, figureLinkPath } = client.__board

  // Hash-chaining figure: boxes on left + chain node on right in the same region.
  const chainLayout = layoutFigure({
    regions: [{ id: 'ch', label: '链地址法', x: 30, y: 70, w: 540, h: 240 }],
    boxes: [
      { id: 'b0', region: 'ch', row: 2, value: '桶 0：空' },
      { id: 'b1', region: 'ch', row: 1, value: '桶 1：alice' },
      { id: 'b2', region: 'ch', row: 0, value: '桶 2：bob' },
    ],
    nodes: [{ id: 'n1', region: 'ch', x: 380, y: 140, label: 'carol（同落桶 1）', shape: 'box' }],
    links: [{ from: 'b1', to: 'n1', kind: 'link', label: '冲突挂链表' }],
  }, 0)
  const b1 = chainLayout.byId.get('b1').rect
  const n1 = chainLayout.byId.get('n1').rect
  assert.ok(b1.x + b1.w < n1.x, 'bucket box must shrink clear of right-hand chain node')
  assert.ok(n1.w > 56, 'long box node label expands node width instead of overflowing 56px')
  const edge = chainLayout.links[0].geom
  assert.ok(edge.x1 >= b1.x + b1.w && edge.x2 <= n1.x && edge.x2 > edge.x1, 'link arrows strictly left-to-right across the gap')
  assert.ok(chainLayout.byId.get('ch') === undefined)

  // Short vertical tree edge (19px gap) must stay forward, never inverted.
  const tight = figureLinkPath(
    { x: 155, y: 190, w: 56, h: 56 },
    { x: 95, y: 265, w: 56, h: 56 },
  )
  assert.ok(tight.y2 > tight.y1, 'tight vertical tree link must still point downward')

  // Bidirectional pair must curve onto opposite sides with distinct label anchors.
  const bi = layoutFigure({
    regions: [{ id: 'loop', x: 40, y: 75, w: 520, h: 210 }],
    nodes: [
      { id: 'p', region: 'loop', x: 165, y: 25, label: '父组件 App.vue (持有 todos)', shape: 'box' },
      { id: 'c', region: 'loop', x: 165, y: 145, label: '子组件 TodoItem (触发 emit)', shape: 'box' },
    ],
    links: [
      { from: 'p', to: 'c', kind: 'link', label: ':todo 下行' },
      { from: 'c', to: 'p', kind: 'reference', label: "emit('toggle', id) 上行" },
    ],
  }, 0)
  assert.notEqual(bi.links[0].geom.c1x, bi.links[1].geom.c1x, 'bidirectional edges bow apart horizontally')
  assert.ok(Math.abs(bi.links[0].geom.labelX - bi.links[1].geom.labelX) > 30, 'bidirectional link labels sit on opposite sides')

  // Rect shapes wrap multi-line text into lines for both SVG and Canvas renderers.
  const multiRect = layoutFigure({
    shapes: [{ id: 'pt', type: 'rect', x: 40, y: 40, w: 150, h: 54, text: '页表[3] → PFN=9\n(有效 + 可读写)' }],
  }, 0)
  assert.equal(multiRect.shapes[0].lines.length, 2)
})

// ── Wide (landscape) page composition ──────────────────────────────────────
// A page is the shape of the viewport now: teaching column left, supporting
// material right. These tests pin the geometry so a later tweak cannot quietly
// bring the tall strip back.

const WIDE_CODE = ['int[] arr = new int[4];', 'int top = 0;', 'arr[top++] = 1;', 'arr[top++] = 2;', 'int x = arr[--top];', 'return x;'].join('\n')

function wideSteps(count, withCode = true) {
  return Array.from({ length: count }, (_, index) => ({
    say: `第 ${index + 1} 步解释一下这里发生了什么，这一句口播大概会有三十到四十个字。`,
    ...(withCode ? { codeLines: [index + 1] } : {}),
  }))
}

const WIDE_PRACTICE = {
  question: '取出元素时 top 应该怎么变？',
  options: ['先自增再读', '先自减再读', '不变'],
  answer: '先自减再读',
  explanation: '栈是后进先出，弹出要先退一格。',
}

/** Five pages covering every composition: text only, code, figure, code+prompt,
    figure+code. */
function wideDeck() {
  const page = (id, title, overrides) => ({
    id,
    presentation: 'board',
    title,
    covers: [Number(id.slice(1))],
    steps: wideSteps(4, false),
    ...overrides,
  })
  return {
    subject: 'dsa',
    lessonId: 'l1',
    title: '栈与队列',
    presentation: 'board',
    slides: [
      page('s1', '栈是什么：先看一个数组和 top', { code: { lang: 'java', code: WIDE_CODE }, steps: wideSteps(5) }),
      page('s2', '入栈与出栈的内存变化', {
        code: { lang: 'java', code: WIDE_CODE },
        figure: MEMORY_FIGURE,
        steps: wideSteps(4).map((step, index) => ({ ...step, figureFrame: index < 2 ? 0 : 1 })),
      }),
      page('s3', '为什么用 top 而不是 size', { steps: wideSteps(4, false) }),
      page('s4', '练习：这一行的 top 是多少', { code: { lang: 'java', code: WIDE_CODE }, steps: wideSteps(4), practice: WIDE_PRACTICE }),
    ],
  }
}

function pageNodes(board, slideIndex) {
  return board.nodes.filter((node) => node.slideIndex === slideIndex)
}

test('a wide page puts code and figure beside the teaching column, not below it', async () => {
  const client = await loadClient()
  const deck = normalizeLecture(wideDeck())
  const wide = client.__board.buildBoard(deck, { wide: true })
  const tall = client.__board.buildBoard(deck)

  const codePage = wide.sheets.find((sheet) => sheet.slideIndex === 0)
  const tallCodePage = tall.sheets.find((sheet) => sheet.slideIndex === 0)
  assert.ok(codePage.h < tallCodePage.h, 'the code page must be shorter once its code sits in a side column')
  assert.ok(codePage.w > tallCodePage.w, 'and wider, which is the whole point')

  const code = wide.nodes.find((node) => node.id === 's1:code')
  const steps = pageNodes(wide, 0).filter((node) => node.kind === 'step')
  assert.ok(code.x >= steps[0].x + steps[0].w, 'code starts after the teaching column')
  assert.equal(code.y, steps[0].y, 'both columns start on the same line')
  assert.ok(code.x + code.w <= codePage.x + codePage.w - 8, 'the code card stays on the paper')

  // The figure is a rigid 600×520 canvas and must keep its authored size.
  const figurePage = wide.sheets.find((sheet) => sheet.slideIndex === 1)
  const tallFigurePage = tall.sheets.find((sheet) => sheet.slideIndex === 1)
  const figure = wide.nodes.find((node) => node.id === 's2:figure')
  const figureSteps = pageNodes(wide, 1).filter((node) => node.kind === 'step')
  assert.equal(figure.w, 600, 'the figure keeps its 600 board units')
  assert.ok(figure.x >= figureSteps[0].x + figureSteps[0].w, 'the figure sits in the side column')
  assert.ok(figure.x + figure.w <= figurePage.x + figurePage.w - 8)
  assert.ok(figurePage.h < tallFigurePage.h, 'the figure page is shorter than its strip version')

  // Stacking a figure and a code listing in one column would make the page
  // tall again, so the code rejoins the teaching column under the steps.
  const figureCode = wide.nodes.find((node) => node.id === 's2:code')
  assert.equal(figureCode.x, figureSteps[0].x, 'code rejoins the teaching column on a figure page')
  assert.equal(figureCode.w, figureSteps[0].w, 'and takes that column width')
  assert.ok(figureCode.y >= figureSteps.at(-1).y + figureSteps.at(-1).h, 'it sits under the steps')
})

test('a wide page keeps every node on the paper and out of its neighbours', async () => {
  const client = await loadClient()
  const board = client.__board.buildBoard(normalizeLecture(wideDeck()), { wide: true })

  for (const sheet of board.sheets) {
    const nodes = pageNodes(board, sheet.slideIndex)
    // The title spans the page, the rest must not overlap anything.
    for (let i = 0; i < nodes.length; i += 1) {
      for (let j = i + 1; j < nodes.length; j += 1) {
        const a = nodes[i]
        const b = nodes[j]
        const overlaps = a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
        assert.equal(overlaps, false, `${a.id} overlaps ${b.id} on page ${sheet.page}`)
      }
    }
    for (const node of nodes) {
      assert.ok(node.x >= sheet.x + 8, `${node.id} starts inside the paper`)
      assert.ok(node.x + node.w <= sheet.x + sheet.w - 8, `${node.id} ends inside the paper`)
      assert.ok(node.y + node.h <= sheet.y + sheet.h - 8, `${node.id} stays above the sheet footer`)
    }
    // There is no detached voice strip: the spoken sentence itself is a board node.
    assert.equal(sheet.speech, undefined)
  }
})

test('a wide page closes with a full-width prompt under both columns', async () => {
  const client = await loadClient()
  const board = client.__board.buildBoard(normalizeLecture(wideDeck()), { wide: true })
  const sheet = board.sheets.find((item) => item.slideIndex === 3)
  const practice = board.nodes.find((node) => node.id === 's4:practice')
  const code = board.nodes.find((node) => node.id === 's4:code')
  const steps = pageNodes(board, 3).filter((node) => node.kind === 'step')

  assert.equal(practice.w, sheet.w - 96, 'the prompt spans the page content, not a 380px strip')
  assert.ok(practice.y >= Math.max(code.y + code.h, steps.at(-1).y + steps.at(-1).h), 'it is the closing beat')
})

test('wide page widths are fixed per composition so the grid stays predictable', async () => {
  const client = await loadClient()
  const board = client.__board.buildBoard(normalizeLecture(wideDeck()), { wide: true })
  const widthOf = (slideIndex) => board.sheets.find((sheet) => sheet.slideIndex === slideIndex).w

  assert.equal(widthOf(0), 1324, 'code page: 760 + 28 + 440 + 2×24 padding, plus the sheet border')
  assert.equal(widthOf(1), 1384, 'figure page: 660 + 28 + 600 + 2×24 padding, plus the sheet border')
  assert.equal(widthOf(2), 1144, 'text page: one 1048 column')
  assert.equal(board.colWidth, 1336, 'columns are uniform and sized by the widest page body')
})

test('the strip layout is what you get by default, byte for byte', async () => {
  const client = await loadClient()
  const deck = normalizeLecture(wideDeck())
  const implicit = client.__board.buildBoard(deck)
  const explicit = client.__board.buildBoard(deck, { wide: false })

  assert.equal(implicit.wide, false)
  assert.equal(implicit.colWidth, 900)
  assert.deepEqual(
    implicit.nodes.map((node) => [node.id, node.x, node.y, node.w, node.h]),
    explicit.nodes.map((node) => [node.id, node.x, node.y, node.w, node.h]),
  )
})

test('composition never changes what is written while which sentence plays', async () => {
  const client = await loadClient()
  const deck = normalizeLecture(wideDeck())
  const tall = client.__board.buildBoard(deck)
  const wide = client.__board.buildBoard(deck, { wide: true })
  const tallById = new Map(tall.nodes.map((node) => [node.id, node]))

  assert.equal(wide.nodes.length, tall.nodes.length, 'both compositions draw the same nodes')
  for (const node of wide.nodes) {
    const other = tallById.get(node.id)
    assert.ok(other, `${node.id} exists in both`)
    assert.equal(node.at, other.at, `${node.id} reveals at the same moment`)
    assert.equal(node.until, other.until, `${node.id} finishes at the same moment`)
  }
})

test('a narrated page keeps working in the wide composition', async () => {
  const client = await loadClient()
  const deck = normalizeLecture({
    subject: 'vue',
    lessonId: 'l1',
    title: '旁白讲义',
    slides: [{
      id: 'n1',
      title: '为什么响应式要依赖收集',
      body: '摘要。',
      narration: '第一句讲为什么。第二句讲怎么做。第三句补一个例子，让旁白足够长。',
      code: { lang: 'js', code: 'const a = 1\nconsole.log(a)' },
    }],
  })
  const board = client.__board.buildBoard(deck, { wide: true })
  const sheet = board.sheets[0]
  const code = board.nodes.find((node) => node.kind === 'code')
  const texts = board.nodes.filter((node) => node.kind === 'text')

  assert.ok(texts.length >= 1, 'the narration is what the page shows')
  assert.ok(code.x >= texts[0].x + texts[0].w, 'code takes the side column')
  for (const node of board.nodes) {
    assert.ok(node.x + node.w <= sheet.x + sheet.w - 8, `${node.id} stays on the paper`)
    assert.ok(node.y + node.h <= sheet.y + sheet.h - 8, `${node.id} stays above the footer`)
  }
})

test('a wide page fits the screen instead of being scaled down to fit', async () => {
  const client = await loadClient()
  const { buildBoard, fitPageCamera } = client.__board
  const viewport = { width: 1440, height: 860 }
  const wide = buildBoard(normalizeLecture(wideDeck()), { wide: true })
  const tall = buildBoard(normalizeLecture(wideDeck()))

  for (const sheet of wide.sheets) {
    const camera = fitPageCamera({ x: sheet.x, y: sheet.y, w: sheet.w, h: sheet.h }, viewport, { wide: true })
    assert.ok(camera.z >= 0.85, `page ${sheet.page} must not shrink below 0.85 (got ${camera.z.toFixed(2)})`)
    assert.ok(13 * camera.z >= 11, `page ${sheet.page} body text stays readable (${(13 * camera.z).toFixed(1)}px)`)
  }
  // The strip layout is the reason this change exists: it is the one that shrinks.
  const tally = (built, isWide) => built.sheets.map((sheet) => fitPageCamera(
    { x: sheet.x, y: sheet.y, w: sheet.w, h: sheet.h }, viewport, { wide: isWide },
  ).z)
  const tallWorst = Math.min(...tally(tall, false))
  const wideWorst = Math.min(...tally(wide, true))
  assert.ok(tallWorst < wideWorst, `the strip layout must be the one that shrinks (tall ${tallWorst.toFixed(2)} vs wide ${wideWorst.toFixed(2)})`)
  assert.ok(fitPageCamera({ x: 0, y: 0, w: 948, h: 578 }, viewport, { wide: false }).z <= 1.08, 'strip zoom stays capped')
})

test('the overview may fit one whole sheet below the normal reading floor', async () => {
  const client = await loadClient()
  const { fitPageCamera } = client.__board
  const viewport = { width: 800, height: 520 }
  const bounds = { x: 0, y: 0, w: 900, h: 1300 }
  const regular = fitPageCamera(bounds, viewport, { wide: true })
  const overview = fitPageCamera(bounds, viewport, { wide: true, minZoom: 0.1 })
  assert.equal(regular.z, 0.5, 'the usual reading camera still clamps at 50%')
  assert.ok(overview.z < regular.z, 'overview must be allowed to show the whole sheet')
  assert.ok(overview.z >= 0.1, 'overview keeps a safe lower bound')
  assert.ok(Math.abs((overview.x + (bounds.w / 2) * overview.z) - viewport.width / 2) < 0.001, 'overview centres the sheet horizontally')
  assert.ok(Math.abs((overview.y + (bounds.h / 2) * overview.z) - viewport.height / 2) < 0.001, 'overview centres the sheet vertically')
  assert.equal(fitPageCamera(bounds, viewport, { wide: true, minZoom: 0 }).z, regular.z, 'an absent minZoom keeps the old camera')
})

test('the reading camera follows the current sentence without leaving its page', async () => {
  const client = await loadClient()
  const { followStepCamera } = client.__board
  const viewport = { width: 1200, height: 700 }
  const sheet = { x: 30, y: 20, w: 640, h: 1000 }
  const node = { x: 60, y: 120, w: 560, h: 40 }

  const camera = followStepCamera(node, sheet, viewport)
  assert.ok(camera.z <= 1.22, 'reading zoom must stay comfortable')
  assert.ok(camera.z >= 0.5, 'reading zoom must never shrink into illegibility')
  const pad = 32
  const top = sheet.y * camera.z + camera.y
  const bottom = (sheet.y + sheet.h) * camera.z + camera.y
  const left = sheet.x * camera.z + camera.x
  const right = (sheet.x + sheet.w) * camera.z + camera.x
  assert.ok(top <= pad + 0.01 && bottom >= viewport.height - pad - 0.01, 'viewport stays inside the page vertically')
  // The page is narrower than the viewport here, so it stays centred on screen
  // rather than dragging its edge past the padding.
  assert.ok(left >= pad - 0.01 && right <= viewport.width - pad + 0.01, 'narrow page stays inside the viewport')

  // When the whole page fits, the page itself is centred so the sentence keeps
  // its neighbours in view instead of leaving the paper behind.
  const shortSheet = { x: 0, y: 0, w: 640, h: 400 }
  const second = followStepCamera({ x: 60, y: 200, w: 300, h: 30 }, shortSheet, viewport)
  const pageCenter = shortSheet.h / 2 * second.z + second.y
  assert.ok(Math.abs(pageCenter - viewport.height / 2) < 1, 'short page stays centred')
  assert.ok(second.x >= pad - 0.01, 'camera never drifts past the left page edge')
})

test('the practice card reserves the room its reply needs', async () => {
  const client = await loadClient()
  const { practiceNodeHeight } = client.__board
  const practice = {
    question: 'const age: number = "18"; 运行 node check.mjs 会怎样?',
    options: ['正常通过，输出 18', '类型检查报错', '自动把字符串转成数字'],
    answer: '类型检查报错',
    explanation: '类型标注是 number，实际给的是字符串 "18"，tsc 会报 string 不能赋给 number。',
  }
  // The card is a fixed box on an absolutely laid out board, so the space for
  // the reply has to exist before the answer lands. 300-304 used to be reserved
  // for the unanswered state and the reply painted over the voice strip below.
  assert.ok(practiceNodeHeight(practice, 380) >= 380, `narrow card too short: ${practiceNodeHeight(practice, 380)}`)
  assert.ok(practiceNodeHeight(practice, 1228) >= 340, 'the full-width card fits its reply too')

  const longer = { ...practice, explanation: `${practice.explanation}${practice.explanation}${practice.explanation}` }
  assert.ok(practiceNodeHeight(longer, 380) > practiceNodeHeight(practice, 380), 'a longer explanation reserves more room')

  const small = { question: '哪个是常量？', options: ['let a', 'const a'], answer: 'const a', explanation: 'const 不能重新赋值。' }
  assert.equal(practiceNodeHeight(small, 380), 304, 'a short card keeps the 304 floor')
})

test('a tall code-and-prompt page keeps the prompt inside the paper', async () => {
  const client = await loadClient()
  const slide = boardSlide({
    code: { lang: 'ts', code: 'const age: number = "18";\nconsole.log(age);' },
    steps: plainSteps({ 0: { codeLines: [1] }, 1: { codeLines: [2] } }),
    practice: {
      question: 'const age: number = "18"; 运行 node check.mjs 会怎样?',
      options: ['正常通过，输出 18', '类型检查报错', '自动把字符串转成数字'],
      answer: '类型检查报错',
      explanation: '类型标注是 number，实际给的是字符串 "18"，tsc 会报 string 不能赋给 number。',
    },
  })
  const board = client.__board.buildBoard(normalizeLecture(boardDeck(slide)))
  const sheet = board.sheets[0]
  const code = board.nodes.find((node) => node.id === 's1:code')
  const practice = board.nodes.find((node) => node.id === 's1:practice')

  assert.ok(practice, 'the prompt is on the page')
  assert.equal(code.w, 500, 'code and prompt sit side by side')
  assert.equal(practice.w, 380)
  // The reply lives inside this box: it must not be a 300px strip.
  assert.ok(practice.h >= 380, `the prompt box must fit its reply, got ${practice.h}`)
  assert.ok(
    practice.y + practice.h <= sheet.y + sheet.h - 8,
    `the prompt stays above the sheet footer (${practice.y + practice.h} <= ${sheet.y + sheet.h - 8})`,
  )
})

test('a listing no step ever names is shown instead of playing as a blank box', async () => {
  const client = await loadClient()
  const { boardStateAt, boardNodeIds } = client.__board
  const silent = {
    id: 's9',
    code: { lang: 'ts', code: 'const a = 1;\nconsole.log(a);\nconsole.log(a + 1);' },
    steps: [{ say: '先看第一句。' }, { say: '再看第二句。' }],
  }
  // No step lists a line, so the whole listing is on the board from the start.
  for (const cursor of [0, 1, Infinity]) {
    // Spread out of the vm realm: a cross-realm array fails deepStrictEqual.
    assert.deepEqual([...boardStateAt(silent, cursor).codeLines], [1, 2, 3], `cursor ${cursor}`)
  }
  const deck = { subject: 'vue', lessonId: 'l1', title: 't', presentation: 'board', slides: [silent] }
  assert.equal(boardNodeIds({}, deck, 0, 0).has('s9:code'), true, 'the code node is there from the first step')

  // Authored reveals keep their timing: this fallback must not flatten them.
  const authored = {
    ...silent,
    steps: [
      { say: '先看第一行。', codeLines: [1] },
      { say: '再看后两行。', codeLines: [2, 3] },
    ],
  }
  assert.deepEqual([...boardStateAt(authored, 0).codeLines], [1])
  assert.deepEqual([...boardStateAt(authored, 1).codeLines], [1, 2, 3])

  // A page that starts with a line-less step is not a missing reveal: it must
  // start empty, or the whole listing would appear and then shrink.
  const deferred = {
    ...silent,
    steps: [
      { say: '先讲背景。' },
      { say: '再看这两行。', codeLines: [1, 2] },
    ],
  }
  assert.deepEqual([...boardStateAt(deferred, 0).codeLines], [], 'nothing is written yet')
  assert.deepEqual([...boardStateAt(deferred, 1).codeLines], [1, 2])
})

test('a code card is tall enough for its real line height', async () => {
  const client = await loadClient()
  const { codeNodeHeight } = client.__board
  const five = 'a\nb\nc\nd\ne'
  // 12.5px × 1.7 = 21.25px per row, plus head, gap, padding and border. The old
  // 20px/row estimate left every card a few pixels short, so it always scrolled.
  assert.ok(codeNodeHeight(five) >= 28 + 2 + 15 + 10 + 5 * 21.25, 'five rows fit without scrolling')
  assert.ok(codeNodeHeight('a') >= 120, 'the floor stays')
  assert.equal(codeNodeHeight(Array.from({ length: 200 }, (_, i) => `line ${i}`).join('\n')), 680, 'the cap stays')
})
