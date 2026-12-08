import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import vm from 'node:vm'

import { normalizeLecture, saveLecture } from '../lib/lecture.js'
import { normalizePlan, savePlan } from '../lib/store.js'

// One board, one problem: these tests pin the protocol the board classroom
// relies on — steps, cumulative code lines, figure frames and emphasis are
// validated at save time so the player never has to guess.

function boardSlide(overrides = {}) {
  return {
    id: 's1',
    presentation: 'board',
    title: 'a = b 以后改 b，a 会变吗',
    covers: [1],
    code: { lang: 'java', code: 'int a = 1;\nint b = a;\nb = 2;' },
    steps: [
      { say: '先看这两个变量。', write: 'a 和 b 各占一块内存', codeLines: [1] },
      {
        say: '把 a 交给 b。',
        write: 'b = a 复制的是值',
        codeLines: [2],
        emphasis: { text: '复制的是值', style: 'underline' },
      },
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

test('a board deck keeps its steps, cumulative code lines and emphasis', () => {
  const deck = normalizeLecture(boardDeck())
  assert.equal(deck.version, 2)
  assert.equal(deck.presentation, 'board')
  const [slide] = deck.slides
  assert.equal(slide.presentation, 'board')
  assert.equal(slide.steps[0].id, 'st1')
  assert.equal(slide.steps[1].id, 'st2')
  assert.deepEqual(slide.steps[0].codeLines, [1])
  assert.deepEqual(slide.steps[1].codeLines, [2])
  assert.deepEqual(slide.steps[1].emphasis, { text: '复制的是值', style: 'underline' })
  assert.equal(slide.narration, '先看这两个变量。把 a 交给 b。')
  assert.equal(slide.body, 'a 和 b 各占一块内存\n\nb = a 复制的是值')
})

test('a board page must declare covers and at least one step', () => {
  assert.throws(() => normalizeLecture(boardDeck(boardSlide({ covers: [] }))), /covers 必填/)
  assert.throws(() => normalizeLecture(boardDeck(boardSlide({ steps: [] }))), /steps 至少要有一句/)
})

test('codeLines must be ascending, unique, inside the code, and follow code', () => {
  const withLines = (lines) => boardSlide({
    steps: [
      { say: '先看这两个变量。', write: '一块内存', codeLines: [1] },
      { say: '把 a 交给 b。', write: '复制值', codeLines: lines },
    ],
  })
  assert.throws(() => normalizeLecture(boardDeck(withLines([1]))), /重复画了前面已经写过的第 1 行/)
  assert.throws(() => normalizeLecture(boardDeck(withLines([3, 2]))), /从小到大排列/)
  assert.throws(() => normalizeLecture(boardDeck(withLines([9]))), /超出了代码的 3 行/)
  assert.throws(
    () => normalizeLecture(boardDeck(boardSlide({ code: null, steps: [{ say: '看这里。', write: '一', codeLines: [1] }] }))),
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
    () => normalizeLecture(boardDeck(withFigure([{ say: '看这里。', write: '一', figureFrame: 0 }], null))),
    /需要这一页有 figure/,
  )
  assert.throws(
    () => normalizeLecture(boardDeck(withFigure([{ say: '看这里。', write: '一' }]))),
    /第一步必须用 figureFrame 指定从哪一帧开始/,
  )
  assert.throws(
    () => normalizeLecture(boardDeck(withFigure([{ say: '看这里。', write: '一', figureFrame: 5 }]))),
    /只有 2 帧/,
  )
  const ok = normalizeLecture(boardDeck(withFigure([
    { say: '先看结构。', write: '两个变量', figureFrame: 0 },
    { say: '圈住 a。', write: 'a 指向 1', figureFrame: 1 },
  ])))
  assert.equal(ok.slides[0].steps[0].figureFrame, 0)
  assert.equal(ok.slides[0].steps[1].figureFrame, 1)
})

test('emphasis must match exactly one phrase on the board', () => {
  const withEmphasis = (emphasis, writes = ['b = a 复制的是值']) => boardSlide({
    code: null,
    steps: writes.map((write, index) => ({
      say: '这一步说一句。',
      write,
      ...(index === writes.length - 1 ? { emphasis } : {}),
    })),
  })
  assert.throws(
    () => normalizeLecture(boardDeck(withEmphasis({ text: '没写过的句子' }))),
    /还没出现在这一步或前面步骤的 write 里/,
  )
  assert.throws(
    () => normalizeLecture(boardDeck(withEmphasis({ text: '复制的是值' }, ['复制的是值', '复制的是值']))),
    /出现了 2 次/,
  )
  assert.throws(
    () => normalizeLecture(boardDeck(withEmphasis({ text: '复制的是值', style: 'strike' }))),
    /underline \/ circle \/ box/,
  )
  // A phrase written two steps ago is still on the board, so it can be marked.
  const deck = normalizeLecture(boardDeck(withEmphasis({ text: '复制的是值', style: 'box' }, ['复制的是值', '所以 a 还是 1'])))
  assert.deepEqual(deck.slides[0].steps[1].emphasis, { text: '复制的是值', style: 'box' })
})

test('a step that draws nothing is rejected', () => {
  assert.throws(
    () => normalizeLecture(boardDeck(boardSlide({
      code: null,
      steps: [{ say: '这一步只说一句。', write: '' }],
    }))),
    /这一笔是空的/,
  )
})

test('board budgets: one say under 400 chars, one write under 120', () => {
  assert.throws(
    () => normalizeLecture(boardDeck(boardSlide({
      steps: [{ say: '长'.repeat(401), write: '一' }],
    }))),
    /say 太长/,
  )
  assert.throws(
    () => normalizeLecture(boardDeck(boardSlide({
      steps: [{ say: '一句话。', write: '长'.repeat(121) }],
    }))),
    /write 太长/,
  )
})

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
      steps: [{ say: '一句话。', write: '一' }],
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
    steps: [{ ...boardSlide().steps[0], figureFrame: 0 }, boardSlide().steps[1]],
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

test('boardStateAt derives code lines and emphasis from the cursor', async () => {
  const client = await loadClient()
  const { boardStateAt } = client.__board
  const slide = normalizeLecture(boardDeck()).slides[0]
  assert.equal(boardStateAt(slide, -1).shown.length, 0, 'cursor -1 is an empty board')
  const first = boardStateAt(slide, 0)
  assert.deepEqual([...first.codeLines], [1])
  assert.equal(first.done, false)
  assert.equal(first.emphasis, null, 'the first step has no emphasis')
  const second = boardStateAt(slide, 1)
  assert.deepEqual([...second.codeLines], [1, 2], 'code lines accumulate')
  assert.equal(second.done, true)
  assert.deepEqual({ ...second.emphasis }, { text: '复制的是值', style: 'underline' })
  // A step that does not name a frame inherits the previous one, so a diagram
  // does not snap back to frame 0 in the middle of a walk.
  const framed = normalizeLecture(boardDeck(boardSlide({
    figure: { ...MEMORY_FIGURE, frames: [{ show: ['a1'] }, { show: ['a1'], focus: 'a1' }] },
    code: undefined,
    steps: [
      { say: '第一步', write: '先看这块内存', figureFrame: 0 },
      { say: '第二步', write: '再标出位置' },
    ],
  }))).slides[0]
  assert.equal(boardStateAt(framed, 0).figureFrame, 0)
  assert.equal(boardStateAt(framed, 1).figureFrame, 0, 'frame carries over until a step names another')
})

test('boardNodeIds reveals one step at a time and the practice only at the end', async () => {
  const client = await loadClient()
  const { boardNodeIds } = client.__board
  const practice = { question: 'b 会变成几？', options: ['1', '2'], answer: '1', explanation: '复制的是值' }
  const deck = normalizeLecture(boardDeck(boardSlide({
    practice,
    figure: MEMORY_FIGURE,
    steps: [{ ...boardSlide().steps[0], figureFrame: 0 }, boardSlide().steps[1]],
  })))
  const board = client.__board.buildBoard(deck)
  const first = boardNodeIds(board, deck, 0, 0)
  assert.ok(first.has('s1:title'))
  assert.ok(first.has('s1:step-1'))
  assert.ok(!first.has('s1:step-2'), 'later steps stay off the board')
  assert.ok(!first.has('s1:practice'), 'the practice waits for the page to be done')
  assert.ok(first.has('s1:figure'), 'the figure shows once the first step is written')
  const all = boardNodeIds(board, deck, 0, 1)
  assert.ok(all.has('s1:step-2'))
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
    steps: [
      { say: '第一步', write: '先看这两个变量', codeLines: [1], figureFrame: 1 },
      { say: '第二步', write: 'b = a 复制的是值', codeLines: [2] },
    ],
  })
  const ahead = {
    ...boardSlide({ id: 'b', steps: [{ say: '下一块板', write: '同一个桶' }] }),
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
  assert.deepEqual(settled.shown.map((step) => step.write), ['先看这两个变量', 'b = a 复制的是值'])
  assert.deepEqual([...settled.codeLines], [1, 2], 'a finished page keeps every code line it revealed')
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

test('each board page reserves a voice strip below the written lines', async () => {
  const client = await loadClient()
  const deck = normalizeLecture(boardDeck())
  const board = client.__board.buildBoard(deck)
  const sheet = board.sheets[0]
  assert.ok(sheet.speech, 'a teaching page has a place for the spoken line')
  const written = board.nodes.filter((node) => node.slideIndex === 0)
  const lastBottom = Math.max(...written.map((node) => node.y + node.h))
  assert.ok(sheet.speech.y >= lastBottom + 12, 'the voice strip never writes over a step')
  assert.ok(
    sheet.speech.y + sheet.speech.h <= sheet.y + sheet.h - 34,
    'the voice strip stays above the sheet footer',
  )
  assert.ok(sheet.speech.w > 700, 'the strip uses the paper width, like a spoken line')
})

test('a longer spoken sentence gets a taller voice strip', async () => {
  const client = await loadClient()
  const withSay = (say) => normalizeLecture(boardDeck(boardSlide({
    code: null,
    steps: [{ say, write: '只看这一行' }],
  })))
  const short = client.__board.buildBoard(withSay('先看。')).sheets[0].speech
  const long = client.__board.buildBoard(withSay('先看这一行。'.repeat(40))).sheets[0].speech
  assert.ok(long.h > short.h + 40, 'the strip grows with the sentence instead of clipping it')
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
