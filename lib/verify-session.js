/**
 * In-panel interactive verification sessions for `dsh-learning-coach`.
 *
 * Replaces the slow, high-token chat back-and-forth with a focused verification
 * engine stored under `<dataDir>/<subject>/verifies/<lessonId>.json`:
 * - Non-coding / concept lessons run a structured quiz (single/multi/judge +
 *   short explanation/application questions) with instant objective grading,
 *   rubric-based LLM grading for short answers, and 3-tier progressive hints.
 * - Coding lessons with `acceptance.command` run the command directly from the
 *   panel (with automatic self-test preflight) and optional failure hints.
 * - Passing writes directly back to `plan.json`, `log.jsonl`, and the spaced
 *   repetition review cards, closing the learning loop inside the panel.
 *
 * @module dsh-learning-coach/verify-session
 */

import { promises as fs } from 'node:fs'
import path from 'node:path'

import { readLecture, resolveConfiguredModel } from './lecture.js'
import { guardRoute } from './route-access.js'
import {
  LESSON_ID_RE,
  appendLog,
  assertSubject,
  currentLesson,
  currentSelfTest,
  findLesson,
  legacyAcceptanceExempt,
  nextLessonOf,
  progress,
  readLogTail,
  readPlan,
  recordReview,
  resolveInsideSubject,
  savePlan,
  structureKey,
  subjectDir,
  withLock,
  writeFileAtomic,
} from './store.js'
import { commandAllowed, runCommand } from './verify.js'

export const VERIFY_ROUTE = '/dsh-learning-coach/api/verify'
export const VERIFY_GENERATE_ROUTE = '/dsh-learning-coach/api/verify/generate'
export const VERIFY_ANSWER_ROUTE = '/dsh-learning-coach/api/verify/answer'
export const VERIFY_RUN_ROUTE = '/dsh-learning-coach/api/verify/run'
export const VERIFY_COMPLETE_ROUTE = '/dsh-learning-coach/api/verify/complete'

const QUESTION_TYPES = new Set(['single', 'multi', 'judge', 'short'])
const MAX_QUESTIONS = 6
const MIN_QUESTIONS = 2
const MAX_BODY_BYTES = 256 * 1024

function assertLessonId(lessonId) {
  if (typeof lessonId !== 'string' || !LESSON_ID_RE.test(lessonId.trim())) {
    throw new Error(`小节 id "${lessonId}" 不合法`)
  }
  return lessonId.trim()
}

function requiredText(value, field, max) {
  if (typeof value !== 'string' || value.trim() === '') throw new Error(`${field} 不能为空`)
  const trimmed = value.trim()
  if (trimmed.length > max) throw new Error(`${field} 太长（最多 ${max} 字符）`)
  return trimmed
}

function optionalText(value, max) {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, max)
}

function clampInt(value, min, max, fallback) {
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) return fallback
  return Math.min(max, Math.max(min, Math.trunc(parsed)))
}

function sendJson(response, status, body) {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  })
  response.end(JSON.stringify(body))
}

function methodNotAllowed(response, allow) {
  response.writeHead(405, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    allow,
  })
  response.end(JSON.stringify({ ok: false, error: `只允许 ${allow}` }))
}

async function readJson(request) {
  const chunks = []
  let size = 0
  for await (const chunk of request) {
    size += chunk.length
    if (size > MAX_BODY_BYTES) throw new Error('请求体过大')
    chunks.push(chunk)
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim()
  if (!raw) return {}
  try {
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('请求体必须是 JSON 对象')
    }
    return parsed
  } catch (error) {
    throw new Error(`请求 JSON 无效：${error instanceof Error ? error.message : String(error)}`)
  }
}

function userContent(text) {
  return [{ type: 'text', text }]
}

/** Extract the outermost JSON object from an LLM text response. */
function extractJsonObject(raw, label) {
  let text = String(raw || '').trim()
  // Strip accidental markdown fences if the model included them.
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i)
  if (fenced) text = fenced[1].trim()
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start < 0 || end <= start) throw new Error(`模型没有返回有效的 ${label} JSON`)
  try {
    return JSON.parse(text.slice(start, end + 1))
  } catch (error) {
    throw new Error(`${label} JSON 解析失败：${error instanceof Error ? error.message : String(error)}`)
  }
}

async function streamJsonFromLlm(ctx, config, { system, prompt, temperature = 0.25, maxTokens = 4200, timeoutMs = 90_000, label = '验收' }) {
  const { llm, selection } = await resolveConfiguredModel(ctx, config)
  let raw = ''
  let failure = ''
  let reasoned = false
  const stream = llm.stream({
    provider: selection.provider,
    model: selection.model,
    reasoningEffort: selection.reasoningEffort,
    system,
    messages: [{ role: 'user', content: userContent(prompt) }],
    temperature,
    maxTokens,
    signal: AbortSignal.timeout(timeoutMs),
  })
  for await (const chunk of stream) {
    if (chunk?.type === 'text-delta' && typeof chunk.text === 'string') raw += chunk.text
    if (chunk?.type === 'reasoning-delta') reasoned = true
    if (chunk?.type === 'finish' && chunk.reason?.kind === 'error') {
      failure = chunk.reason.failure?.message || chunk.reason.failure?.code || '模型调用失败'
    }
    if (chunk?.type === 'finish' && chunk.reason?.kind === 'max-tokens') {
      failure = `${label}结果被长度截断，请重试或调低模型推理强度`
    }
    if (chunk?.type === 'finish' && chunk.reason?.kind === 'aborted') failure = `${label}请求已中断`
    if (chunk?.type === 'error') failure = chunk.error?.message || chunk.message || '模型调用失败'
  }
  if (!raw.trim()) {
    if (failure) throw new Error(`模型调用失败：${failure}`)
    if (reasoned) throw new Error(`模型只返回了推理过程，没有输出${label}结果；请重试或换一个模型`)
    throw new Error(`模型没有返回${label}内容；请检查学习面板里的讲义模型设置`)
  }
  if (failure) throw new Error(`模型调用失败：${failure}`)
  return extractJsonObject(raw, label)
}

export function verifySessionPath(dataDir, subject, lessonId) {
  return path.join(subjectDir(dataDir, subject), 'verifies', `${assertLessonId(lessonId)}.json`)
}

export async function readVerifySession(dataDir, subject, lessonId) {
  try {
    const raw = await fs.readFile(verifySessionPath(dataDir, subject, lessonId), 'utf8')
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch (error) {
    if (error?.code === 'ENOENT') return null
    return null
  }
}

export async function saveVerifySession(dataDir, subject, lessonId, session) {
  const file = verifySessionPath(dataDir, subject, lessonId)
  await fs.mkdir(path.dirname(file), { recursive: true })
  await writeFileAtomic(file, `${JSON.stringify(session, null, 2)}\n`)
  return session
}

function exerciseKey(plan, lesson) {
  const layout = (plan.stages ?? [])
    .map((stage) => `${stage.id}:${(stage.lessons ?? []).map((item) => item.id).join(',')}`)
    .join('|')
  return `${layout}|${structureKey(lesson)}`
}

function selfTestFresh(lesson, key) {
  const record = lesson.lastSelfTest
  return Boolean(record?.pass && record.exerciseKey === key)
}

function normalizeHints(raw) {
  const list = Array.isArray(raw) ? raw : []
  const cleaned = list
    .map((item) => optionalText(item, 400))
    .filter(Boolean)
    .slice(0, 3)
  if (cleaned.length === 0) return ['回到本节核心概念，先想清楚题目考查的是哪一条规则。']
  return cleaned
}

function normalizeRubric(raw, explanation) {
  const list = Array.isArray(raw) ? raw : []
  const cleaned = list
    .map((item) => optionalText(item, 180))
    .filter(Boolean)
    .slice(0, 4)
  if (cleaned.length > 0) return cleaned
  return explanation ? [explanation.slice(0, 140)] : ['准确说明核心概念或关键推理步骤']
}

function normalizePointIndices(raw, totalPoints) {
  if (!Array.isArray(raw) || totalPoints <= 0) return []
  const seen = new Set()
  const out = []
  for (const item of raw) {
    const num = Number(item)
    if (Number.isInteger(num) && num >= 1 && num <= totalPoints && !seen.has(num)) {
      seen.add(num)
      out.push(num)
    }
  }
  return out
}

function normalizeCodeBlock(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const code = optionalText(raw.code, 4000)
  if (!code) return null
  return {
    lang: optionalText(raw.lang, 32) || 'text',
    code,
    title: optionalText(raw.title, 100),
  }
}

/** Validate and normalize generated questions into a safe, consistent quiz. */
export function normalizeQuizQuestions(rawQuestions, totalPoints = 0) {
  if (!Array.isArray(rawQuestions) || rawQuestions.length < MIN_QUESTIONS) {
    throw new Error(`验收题目数量不足（至少需要 ${MIN_QUESTIONS} 道）`)
  }
  const normalized = []
  const seenIds = new Set()
  for (let index = 0; index < Math.min(rawQuestions.length, MAX_QUESTIONS); index += 1) {
    const item = rawQuestions[index]
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue
    const type = QUESTION_TYPES.has(item.type) ? item.type : 'single'
    const prompt = optionalText(item.prompt || item.question, 1200)
    if (!prompt) continue
    let id = optionalText(item.id, 32).replace(/[^A-Za-z0-9_-]/g, '') || `q${index + 1}`
    if (seenIds.has(id)) id = `q${index + 1}`
    seenIds.add(id)

    const explanation = optionalText(item.explanation, 800)
    const hints = normalizeHints(item.hints)
    const pointIndices = normalizePointIndices(item.pointIndices ?? item.points ?? item.covers, totalPoints)
    const code = normalizeCodeBlock(item.code)

    if (type === 'short') {
      const rubric = normalizeRubric(item.rubric, explanation)
      const reference = optionalText(item.reference || item.answer || explanation, 1200)
      normalized.push({
        id,
        type,
        pointIndices,
        prompt,
        ...(code ? { code } : {}),
        rubric,
        reference,
        explanation: explanation || reference,
        hints,
      })
      continue
    }

    let options = Array.isArray(item.options)
      ? item.options.map((opt) => optionalText(opt, 300)).filter(Boolean)
      : []
    if (type === 'judge' && options.length < 2) {
      options = ['正确', '错误']
    }
    // Deduplicate options while preserving order.
    options = [...new Set(options)].slice(0, 5)
    if (options.length < 2) continue

    if (type === 'multi') {
      const rawAns = Array.isArray(item.answer) ? item.answer : [item.answer]
      const answers = [...new Set(
        rawAns
          .map((ans) => matchOption(options, ans))
          .filter(Boolean),
      )]
      if (answers.length === 0) continue
      normalized.push({
        id,
        type,
        pointIndices,
        prompt,
        ...(code ? { code } : {}),
        options,
        answer: answers,
        explanation,
        hints,
      })
    } else {
      const matched = matchOption(options, item.answer)
      if (!matched) continue
      normalized.push({
        id,
        type,
        pointIndices,
        prompt,
        ...(code ? { code } : {}),
        options,
        answer: matched,
        explanation,
        hints,
      })
    }
  }
  if (normalized.length < MIN_QUESTIONS) {
    throw new Error(`有效验收题不足 ${MIN_QUESTIONS} 道，请重新生成`)
  }
  return normalized
}

/** Match an answer value against options (exact, trimmed, or leading A/B/C/D letter). */
function matchOption(options, candidate) {
  if (typeof candidate === 'boolean') {
    const yes = options.find((opt) => /^(正确|对|是|true)$/i.test(opt))
    const no = options.find((opt) => /^(错误|错|否|false)$/i.test(opt))
    return candidate ? (yes || options[0]) : (no || options[1])
  }
  if (typeof candidate === 'number' && Number.isInteger(candidate) && candidate >= 0 && candidate < options.length) {
    return options[candidate]
  }
  const text = optionalText(String(candidate ?? ''), 300)
  if (!text) return null
  const exact = options.find((opt) => opt === text)
  if (exact) return exact
  const ci = options.find((opt) => opt.toLowerCase() === text.toLowerCase())
  if (ci) return ci
  const letter = text.match(/^([A-E])(?:[.、)\s]|$)/i)
  if (letter) {
    const idx = letter[1].toUpperCase().charCodeAt(0) - 65
    if (idx >= 0 && idx < options.length) return options[idx]
  }
  return null
}

function buildGeneratePrompt(plan, lesson, deck, recentMistakes) {
  const points = Array.isArray(lesson.points) ? lesson.points : []
  const pointsText = points.length
    ? points.map((p, idx) => `${idx + 1}. ${p}`).join('\n')
    : '（未列明细，依据大纲命题）'
  const slidePractice = (deck?.slides || [])
    .map((slide) => slide?.practice?.question)
    .filter(Boolean)
  const lectureSummary = (deck?.slides || [])
    .slice(0, 8)
    .map((slide, idx) => `${idx + 1}. ${slide.title}：${optionalText(slide.body || slide.narration || '', 160)}`)
    .join('\n')
  const mistakesBlock = recentMistakes.length
    ? `\n学员在本节课堂练习中答错或跳过的薄弱点（请优先针对这些知识点出新变式题，但不要照搬原题干）：\n${recentMistakes.map((m) => `- ${m}`).join('\n')}`
    : ''
  const dedupBlock = slidePractice.length
    ? `\n讲义里已经出过的随堂练习题（不要原样重复，改为同构变式或更进一步的检查题）：\n${slidePractice.map((q) => `- ${q}`).join('\n')}`
    : ''

  return [
    '你是一位严谨但友好的学习教练，正在为学员的「面板内互动验收室」生成本小节的通关验收卷。',
    '',
    `科目：${plan.title}（${plan.subject}）`,
    `学习目标：${plan.goal?.summary || '掌握本节核心知识并能独立应用'}`,
    `当前小节：${lesson.id} ${lesson.title}`,
    `小节大纲：${lesson.outline || '（无）'}`,
    `核心学习点（1-based 编号）：\n${pointsText}`,
    lectureSummary ? `\n本节讲义摘要：\n${lectureSummary}` : '',
    dedupBlock,
    mistakesBlock,
    '',
    '命题要求：',
    '1. 一共出 4 道题（最少 3 道，最多 5 道），循序渐进覆盖本节核心学习点：',
    '   - 2～3 道客观题（single 单选 / judge 判断 / multi 多选），用于快速检验概念辨析、易错点和计算判断；',
    '   - 1～2 道简答/计算/迁移应用题（short），要求学员用自己的话解释“为什么”、写出关键计算步骤或解决一个新场景。',
    '2. 每道客观题不要在题干里顺带要求“说说为什么”（把“为什么”留给专门的 short 题，让客观题可以爽快点选）。',
    '3. 选项顺序保持中性，不要总是把 B 当正确答案，选项不要自带 "A. " 前缀（界面会自动加字母标号）。',
    '4. 如果涉及数学表达式，请使用清晰规范的 LaTeX（例如 $\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1$）或常见 Unicode 数学符号。',
    '5. 如果涉及代码阅读，把代码放在该题的 code: { lang, code } 字段里，不要塞进纯文本题干。',
    '6. 每道题必须提供 hints（长度为 3 的数组）：第 1 级给思考方向，第 2 级给关键一步/排除法线索，第 3 级给核心解法思路。',
    '7. 每道 short 题必须提供 rubric（2～3 条具体可判定的评分要点）和 reference（简明参考答案）。',
    '8. 不用 emoji，不要使用装饰性符号。',
    '',
    '严格输出如下 JSON 对象（不要包含任何额外文字或 Markdown 围栏）：',
    '{',
    '  "title": "本节通关验收",',
    '  "intro": "一句话说明本套验收题覆盖哪几个核心能力（40字以内）",',
    '  "questions": [',
    '    {',
    '      "id": "q1",',
    '      "type": "single",',
    '      "pointIndices": [1],',
    '      "prompt": "题干文本",',
    '      "options": ["选项一", "选项二", "选项三", "选项四"],',
    '      "answer": "选项二",',
    '      "explanation": "1-2句清晰解析",',
    '      "hints": ["方向提示", "关键一步", "核心解法"]',
    '    },',
    '    {',
    '      "id": "q4",',
    '      "type": "short",',
    '      "pointIndices": [2, 3],',
    '      "prompt": "应用/解释题题干",',
    '      "rubric": ["必答要点 1", "必答要点 2"],',
    '      "reference": "简明参考回答",',
    '      "explanation": "这道题想检查的核心理解",',
    '      "hints": ["方向提示", "关键一步", "参考思路"]',
    '    }',
    '  ]',
    '}',
  ].filter(Boolean).join('\n')
}

function buildGradePrompt(plan, lesson, question, userAnswer, hintsUsed) {
  const revealOk = hintsUsed >= 3
  return [
    '你是学习教练的阅卷老师，正在批改学员在「互动验收室」提交的一道主观/计算/迁移题。',
    '',
    `科目：${plan.title}（${plan.subject}）`,
    `小节：${lesson.id} ${lesson.title}`,
    `题目：${question.prompt}`,
    question.code?.code ? `附带代码（${question.code.lang}）：\n${question.code.code}` : '',
    `评分要点（Rubric）：\n${(question.rubric || []).map((r, i) => `${i + 1}. ${r}`).join('\n')}`,
    `参考答案（仅供你内部对照，不要整段抄给学员）：${question.reference || question.explanation || ''}`,
    `学员当前已解锁提示级数：${hintsUsed}/3`,
    '',
    `学员作答：\n${userAnswer}`,
    '',
    '批改原则：',
    '1. 看核心理解和推理是否到位，不要苛求与参考答案逐字一致；换种正确表述、等价推导或合理例子都算答到要点。',
    '2. matchedPoints 放学员已经体现出的 rubric 要点（逐条对应上面的 rubric 措辞）；missedPoints 放明显缺失或答错的要点。',
    '3. 当所有关键要点都答到（或得分 >= 0.7 且无原则性概念错误）时，passed 为 true；敷衍、空白、乱答、只复述题干或核心概念相反时 passed 必须为 false。',
    `4. feedback 写 1-2 句具体点评（最多 160 字）：先肯定答对的部分，再指出还缺什么；${revealOk ? '学员已看满 3 级提示，可以点明完整思路。' : '未通过时不要直接贴出完整标准答案，给一个明确的补全方向即可。'}`,
    '5. 不用 emoji。',
    '',
    '严格输出如下 JSON 对象：',
    '{',
    '  "passed": true,',
    '  "score": 0.9,',
    '  "matchedPoints": ["要点1"],',
    '  "missedPoints": [],',
    '  "feedback": "简明具体的批改反馈"',
    '}',
  ].filter(Boolean).join('\n')
}

function buildAutoHintPrompt(plan, lesson, output, level) {
  const clipped = String(output || '').slice(-3000)
  return [
    '你是编程学习教练。学员在面板里运行自动验收脚本未通过，请你给出一条聚焦的引导提示。',
    '',
    `科目：${plan.title}（${plan.subject}）`,
    `小节：${lesson.id} ${lesson.title}`,
    `小节大纲：${lesson.outline || ''}`,
    `验收命令：${lesson.acceptance?.command || ''}`,
    `提示级别：第 ${level} 级（1=定位方向，2=指出关键点与排查切口，3=给出最小修复思路但不贴整文件答案）`,
    '',
    `验收输出（节选）：\n${clipped || '（无输出）'}`,
    '',
    '严格输出 JSON：{"hint": "2-3句具体引导（最多220字），不用emoji", "focus": "一句话指出最核心的报错原因（最多60字）"}',
  ].join('\n')
}

function isInteractiveReadyToComplete(session) {
  const questions = Array.isArray(session?.questions) ? session.questions : []
  if (questions.length === 0) return false
  const answers = session.answers || {}
  return questions.every((q) => Boolean(answers[q.id]?.passed))
}

function summarizeSessionForClient(plan, lesson, session, config) {
  const mode = lesson.acceptance ? 'auto' : 'interactive'
  const currentKey = structureKey(lesson)
  const stale = Boolean(session && session.structureKey && session.structureKey !== currentKey)
  const activeSession = stale ? null : session
  const next = nextLessonOf(plan, lesson.id)
  const summary = {
    ok: true,
    subject: plan.subject,
    subjectTitle: plan.title,
    lesson: {
      id: lesson.id,
      title: lesson.title,
      outline: lesson.outline || '',
      points: lesson.points || [],
      status: lesson.status,
      learnedPoints: lesson.progress?.learnedPoints || [],
    },
    mode,
    completed: lesson.status === 'done',
    nextLesson: next ? { id: next.lesson.id, title: next.lesson.title } : null,
    stale,
  }

  if (mode === 'auto') {
    const relativeCwd = lesson.acceptance.cwd || `exercises/${lesson.id}`
    let resolvedCwd = relativeCwd
    try {
      resolvedCwd = resolveInsideSubject(config.dataDir, plan.subject, relativeCwd)
    } catch { /* keep relative */ }
    const verifyValid = Boolean(lesson.lastVerify?.pass && lesson.lastVerify.structureKey === currentKey)
    summary.auto = {
      command: lesson.acceptance.command,
      cwd: relativeCwd,
      resolvedCwd,
      hasSelfTest: Boolean(lesson.acceptance.selfTest),
      selfTestFresh: lesson.acceptance.selfTest ? selfTestFresh(lesson, exerciseKey(plan, lesson)) : true,
      lastVerify: lesson.lastVerify || null,
      lastRun: activeSession?.lastRun || null,
      hints: activeSession?.autoHints || [],
      canComplete: verifyValid,
    }
    return summary
  }

  if (!activeSession) {
    summary.session = null
    return summary
  }

  const answers = activeSession.answers || {}
  const questions = (activeSession.questions || []).map((q) => {
    const state = answers[q.id] || {}
    const hintsUsed = clampInt(state.hintsUsed, 0, (q.hints || []).length, 0)
    const revealedHints = (q.hints || []).slice(0, hintsUsed)
    const showAnswer = Boolean(state.passed || hintsUsed >= (q.hints || []).length)
    return {
      id: q.id,
      type: q.type,
      pointIndices: q.pointIndices || [],
      prompt: q.prompt,
      ...(q.code ? { code: q.code } : {}),
      ...(q.options ? { options: q.options } : {}),
      ...(q.rubric ? { rubric: q.rubric } : {}),
      totalHints: (q.hints || []).length,
      revealedHints,
      state: {
        answered: Boolean(state.answered),
        passed: Boolean(state.passed),
        everWrong: Boolean(state.everWrong),
        attempts: Number(state.attempts || 0),
        hintsUsed,
        selected: state.selected ?? null,
        answerText: state.answerText ?? '',
        score: typeof state.score === 'number' ? state.score : null,
        matchedPoints: Array.isArray(state.matchedPoints) ? state.matchedPoints : [],
        missedPoints: Array.isArray(state.missedPoints) ? state.missedPoints : [],
        feedback: state.feedback || '',
      },
      ...(showAnswer ? {
        explanation: q.explanation || '',
        ...(q.type === 'short' ? { reference: q.reference || '' } : { answer: q.answer }),
      } : {}),
    }
  })
  const passedCount = questions.filter((q) => q.state.passed).length
  const answeredCount = questions.filter((q) => q.state.answered).length

  summary.session = {
    title: activeSession.title || '本节通关验收',
    intro: activeSession.intro || '',
    generatedAt: activeSession.generatedAt,
    questions,
    totalCount: questions.length,
    answeredCount,
    passedCount,
    canComplete: isInteractiveReadyToComplete(activeSession),
    completedEvidence: activeSession.completedEvidence || null,
  }
  return summary
}

/** Generate (or regenerate) a verification quiz for a lesson. */
export async function generateVerifyQuiz(ctx, config, input) {
  const subject = assertSubject(input?.subject || '')
  const lessonId = assertLessonId(input?.lessonId || '')
  const regenerate = input?.regenerate === true

  const plan = await readPlan(config.dataDir, subject)
  if (!plan) throw new Error(`科目 "${subject}" 还没有计划`)
  const found = findLesson(plan, lessonId)
  if (!found) throw new Error(`找不到小节 "${lessonId}"`)
  const { lesson } = found
  if (lesson.acceptance) {
    return summarizeSessionForClient(plan, lesson, await readVerifySession(config.dataDir, subject, lessonId), config)
  }

  const currentKey = structureKey(lesson)
  if (!regenerate) {
    const existing = await readVerifySession(config.dataDir, subject, lessonId)
    if (existing && existing.structureKey === currentKey && Array.isArray(existing.questions) && existing.questions.length > 0) {
      return summarizeSessionForClient(plan, lesson, existing, config)
    }
  }

  const deck = await readLecture(config.dataDir, subject, lessonId)
  const recentTail = await readLogTail(config.dataDir, subject, 40)
  const recentMistakes = recentTail
    .filter((entry) => (entry.event === 'mistake' || entry.kind === 'mistake') && entry.lessonId === lesson.id)
    .map((entry) => optionalText(entry.text, 160))
    .filter(Boolean)
    .slice(-5)

  const parsed = await streamJsonFromLlm(ctx, config, {
    system: '你是学习教练的命题专家，只输出严格 JSON 对象，不输出 Markdown 代码围栏或额外说明。',
    prompt: buildGeneratePrompt(plan, lesson, deck, recentMistakes),
    temperature: 0.35,
    maxTokens: 4500,
    label: '验收试卷',
  })

  const questions = normalizeQuizQuestions(parsed?.questions, lesson.points?.length ?? 0)
  const session = {
    version: 1,
    subject,
    lessonId,
    structureKey: currentKey,
    title: optionalText(parsed?.title, 100) || `${lesson.id} 通关验收`,
    intro: optionalText(parsed?.intro, 240) || '完成以下题目检验本节核心学习点的掌握情况。',
    generatedAt: new Date().toISOString(),
    questions,
    answers: {},
  }

  await withLock(subject, async () => {
    await saveVerifySession(config.dataDir, subject, lessonId, session)
  })
  return summarizeSessionForClient(plan, lesson, session, config)
}

/** Submit an answer or unlock the next progressive hint for one question. */
export async function submitVerifyAnswer(ctx, config, input) {
  const subject = assertSubject(input?.subject || '')
  const lessonId = assertLessonId(input?.lessonId || '')
  const questionId = requiredText(input?.questionId, 'questionId', 40)
  const action = input?.action === 'hint' ? 'hint' : 'answer'

  const plan = await readPlan(config.dataDir, subject)
  if (!plan) throw new Error(`科目 "${subject}" 还没有计划`)
  const found = findLesson(plan, lessonId)
  if (!found) throw new Error(`找不到小节 "${lessonId}"`)
  const { lesson } = found

  const existing = await readVerifySession(config.dataDir, subject, lessonId)
  if (!existing || !Array.isArray(existing.questions)) {
    throw new Error('还没有生成本节验收试卷，请先生成题目')
  }
  const question = existing.questions.find((q) => q.id === questionId)
  if (!question) throw new Error(`找不到题目 "${questionId}"`)

  if (action === 'hint') {
    const updated = await withLock(subject, async () => {
      const latest = (await readVerifySession(config.dataDir, subject, lessonId)) || existing
      latest.answers = latest.answers || {}
      const prev = latest.answers[questionId] || {}
      const maxHints = (question.hints || []).length
      const nextHintsUsed = Math.min(maxHints, Number(prev.hintsUsed || 0) + 1)
      latest.answers[questionId] = {
        ...prev,
        hintsUsed: nextHintsUsed,
        updatedAt: new Date().toISOString(),
      }
      await saveVerifySession(config.dataDir, subject, lessonId, latest)
      return latest
    })
    return summarizeSessionForClient(plan, lesson, updated, config)
  }

  // Objective questions are graded immediately on the server without calling the LLM.
  if (question.type === 'single' || question.type === 'judge' || question.type === 'multi') {
    let passed = false
    let selected
    if (question.type === 'multi') {
      const rawSelected = Array.isArray(input?.selected) ? input.selected : []
      const cleaned = [...new Set(rawSelected.map((s) => optionalText(String(s ?? ''), 300)).filter(Boolean))]
      if (cleaned.length === 0) throw new Error('请至少选择一个选项')
      selected = cleaned
      const expected = [...new Set(question.answer || [])].sort()
      const actual = [...cleaned].sort()
      passed = expected.length === actual.length && expected.every((v, i) => v === actual[i])
    } else {
      const picked = requiredText(String(input?.selected ?? ''), 'selected', 300)
      selected = picked
      passed = picked === question.answer
    }

    const updated = await withLock(subject, async () => {
      const latest = (await readVerifySession(config.dataDir, subject, lessonId)) || existing
      latest.answers = latest.answers || {}
      const prev = latest.answers[questionId] || {}
      latest.answers[questionId] = {
        ...prev,
        answered: true,
        passed,
        everWrong: Boolean(prev.everWrong || !passed),
        attempts: Number(prev.attempts || 0) + 1,
        selected,
        score: passed ? 1 : 0,
        feedback: passed
          ? (question.explanation || '回答正确。')
          : '这个选项不太对，看看提示或再仔细辨析一下。',
        updatedAt: new Date().toISOString(),
      }
      await saveVerifySession(config.dataDir, subject, lessonId, latest)
      return latest
    })
    return summarizeSessionForClient(plan, lesson, updated, config)
  }

  // Short-answer / application question: rubric grading via ctx.llm.
  const answerText = requiredText(input?.answerText, 'answerText', 3000)
  const prevHints = Number(existing.answers?.[questionId]?.hintsUsed || 0)
  const graded = await streamJsonFromLlm(ctx, config, {
    system: '你是学习教练的阅卷老师，只输出严格 JSON 对象，不输出 Markdown 围栏。',
    prompt: buildGradePrompt(plan, lesson, question, answerText, prevHints),
    temperature: 0.15,
    maxTokens: 1600,
    label: '批改',
  })

  const rawScore = Number(graded?.score)
  const score = Number.isFinite(rawScore) ? Math.max(0, Math.min(1, rawScore)) : (graded?.passed ? 1 : 0.3)
  const matchedPoints = Array.isArray(graded?.matchedPoints)
    ? graded.matchedPoints.map((s) => optionalText(s, 200)).filter(Boolean)
    : []
  const missedPoints = Array.isArray(graded?.missedPoints)
    ? graded.missedPoints.map((s) => optionalText(s, 200)).filter(Boolean)
    : []
  const passed = graded?.passed === true || (score >= 0.7 && missedPoints.length === 0)
  const feedback = optionalText(graded?.feedback, 400) || (passed ? '关键要点已经答到，做得很好。' : '核心要点还不完整，可以参考提示再补充一下。')

  const updated = await withLock(subject, async () => {
    const latest = (await readVerifySession(config.dataDir, subject, lessonId)) || existing
    latest.answers = latest.answers || {}
    const prev = latest.answers[questionId] || {}
    latest.answers[questionId] = {
      ...prev,
      answered: true,
      passed,
      everWrong: Boolean(prev.everWrong || !passed),
      attempts: Number(prev.attempts || 0) + 1,
      answerText,
      score,
      matchedPoints,
      missedPoints,
      feedback,
      updatedAt: new Date().toISOString(),
    }
    await saveVerifySession(config.dataDir, subject, lessonId, latest)
    return latest
  })
  return summarizeSessionForClient(plan, lesson, updated, config)
}

/** Run the acceptance command for a coding lesson, or request a coaching hint on failure. */
export async function runAutoVerify(ctx, config, input) {
  const subject = assertSubject(input?.subject || '')
  const lessonId = assertLessonId(input?.lessonId || '')
  const action = input?.action === 'hint' ? 'hint' : 'run'

  const plan = await readPlan(config.dataDir, subject)
  if (!plan) throw new Error(`科目 "${subject}" 还没有计划`)
  const found = findLesson(plan, lessonId)
  if (!found) throw new Error(`找不到小节 "${lessonId}"`)
  const { lesson } = found
  if (!lesson.acceptance) throw new Error(`小节 "${lessonId}" 没有配置自动验收命令`)

  if (action === 'hint') {
    const existing = (await readVerifySession(config.dataDir, subject, lessonId)) || {
      version: 1,
      subject,
      lessonId,
      structureKey: structureKey(lesson),
      autoHints: [],
    }
    const lastOutput = existing.lastRun?.output || ''
    const nextLevel = Math.min(3, (existing.autoHints?.length || 0) + 1)
    const parsed = await streamJsonFromLlm(ctx, config, {
      system: '你是编程学习教练，只输出严格 JSON 对象。',
      prompt: buildAutoHintPrompt(plan, lesson, lastOutput, nextLevel),
      temperature: 0.25,
      maxTokens: 1200,
      label: '引导提示',
    })
    const hintText = optionalText(parsed?.hint, 500) || '请对照上方失败用例的期望值与实际输出，逐项排查。'
    const focus = optionalText(parsed?.focus, 120)
    const updated = await withLock(subject, async () => {
      const latest = (await readVerifySession(config.dataDir, subject, lessonId)) || existing
      const hints = Array.isArray(latest.autoHints) ? [...latest.autoHints] : []
      hints.push({ level: nextLevel, focus, hint: hintText, at: new Date().toISOString() })
      latest.autoHints = hints.slice(-3)
      latest.structureKey = structureKey(lesson)
      await saveVerifySession(config.dataDir, subject, lessonId, latest)
      return latest
    })
    return summarizeSessionForClient(plan, lesson, updated, config)
  }

  // Preflight self-test if configured and stale.
  const currentExerciseKey = exerciseKey(plan, lesson)
  if (lesson.acceptance.selfTest && !selfTestFresh(lesson, currentExerciseKey)) {
    const selfSpec = lesson.acceptance.selfTest
    const allowedSelf = commandAllowed(selfSpec.command, config.verifyAllow)
    if (!allowedSelf.ok) throw new Error(`自测命令被拒绝：${allowedSelf.reason}`)
    const selfRelCwd = selfSpec.cwd ?? lesson.acceptance.cwd ?? `exercises/${lesson.id}`
    const selfCwd = resolveInsideSubject(config.dataDir, subject, selfRelCwd)
    const selfRes = await runCommand(selfSpec.command, {
      cwd: selfCwd,
      timeoutMs: clampInt(selfSpec.timeoutMs, 1_000, 600_000, config.defaultTimeoutMs),
      tailChars: config.tailChars,
    })
    await withLock(subject, async () => {
      const latestPlan = await readPlan(config.dataDir, subject)
      const target = latestPlan ? findLesson(latestPlan, lesson.id) : null
      if (latestPlan && target) {
        target.lesson.lastSelfTest = {
          pass: selfRes.pass,
          at: new Date().toISOString(),
          exitCode: selfRes.exitCode ?? -1,
          timedOut: selfRes.timedOut,
          exerciseKey: currentExerciseKey,
        }
        latestPlan.revision += 1
        latestPlan.updatedAt = new Date().toISOString()
        await savePlan(config.dataDir, latestPlan)
      }
      await appendLog(config.dataDir, subject, {
        event: 'self_test',
        lessonId: lesson.id,
        pass: selfRes.pass,
        exitCode: selfRes.exitCode,
        timedOut: selfRes.timedOut,
        durationMs: selfRes.durationMs,
        command: selfSpec.command,
        cwd: selfRelCwd,
      })
    })
    if (!selfRes.pass) {
      throw new Error(`验收脚本自测未通过（exit ${selfRes.exitCode}），请先在对话中让教练修复验收脚本：\n${selfRes.output.slice(0, 600)}`)
    }
  } else if (!lesson.acceptance.selfTest && !legacyAcceptanceExempt(lesson, lesson)) {
    throw new Error(`小节 "${lesson.id}" 缺少 acceptance.selfTest，无法直接运行验收`)
  }

  const allowed = commandAllowed(lesson.acceptance.command, config.verifyAllow)
  if (!allowed.ok) throw new Error(`验收命令被拒绝：${allowed.reason}`)
  const relativeCwd = lesson.acceptance.cwd ?? `exercises/${lesson.id}`
  const cwd = resolveInsideSubject(config.dataDir, subject, relativeCwd)
  let stat = null
  try { stat = await fs.stat(cwd) } catch { stat = null }
  if (!stat?.isDirectory()) {
    throw new Error(`验收目录不存在：${cwd}（请先在练习目录中创建代码文件）`)
  }

  const result = await runCommand(lesson.acceptance.command, {
    cwd,
    timeoutMs: clampInt(lesson.acceptance.timeoutMs, 1_000, 600_000, config.defaultTimeoutMs),
    tailChars: config.tailChars,
  })

  const { updatedPlan, updatedLesson, session } = await withLock(subject, async () => {
    const latestPlan = await readPlan(config.dataDir, subject)
    const target = latestPlan ? findLesson(latestPlan, lesson.id) : null
    if (!latestPlan || !target) throw new Error(`找不到小节 "${lesson.id}"`)
    const now = new Date().toISOString()
    target.lesson.lastVerify = {
      pass: result.pass,
      at: now,
      exitCode: result.exitCode ?? -1,
      timedOut: result.timedOut,
      structureKey: structureKey(target.lesson),
    }
    latestPlan.revision += 1
    latestPlan.updatedAt = now
    await savePlan(config.dataDir, latestPlan)
    await appendLog(config.dataDir, subject, {
      event: 'verify',
      lessonId: lesson.id,
      pass: result.pass,
      exitCode: result.exitCode,
      timedOut: result.timedOut,
      durationMs: result.durationMs,
      command: lesson.acceptance.command,
      cwd: relativeCwd,
    })

    const prevSession = (await readVerifySession(config.dataDir, subject, lessonId)) || {
      version: 1,
      subject,
      lessonId,
    }
    const nextSession = {
      ...prevSession,
      structureKey: structureKey(target.lesson),
      lastRun: {
        pass: result.pass,
        exitCode: result.exitCode,
        timedOut: result.timedOut,
        durationMs: result.durationMs,
        output: result.output || '',
        at: now,
      },
      autoHints: result.pass ? [] : (prevSession.autoHints || []),
    }
    await saveVerifySession(config.dataDir, subject, lessonId, nextSession)
    return { updatedPlan: latestPlan, updatedLesson: target.lesson, session: nextSession }
  })

  return summarizeSessionForClient(updatedPlan, updatedLesson, session, config)
}

function buildInteractiveEvidence(session) {
  const questions = session.questions || []
  const answers = session.answers || {}
  const parts = questions.map((q, idx) => {
    const state = answers[q.id] || {}
    const hintNote = state.hintsUsed > 0 ? `（用${state.hintsUsed}级提示）` : ''
    const retryNote = state.everWrong ? '（订正后通过）' : '（一次通过）'
    if (q.type === 'short') {
      const hits = (state.matchedPoints || []).slice(0, 3).join('、')
      return `题${idx + 1}[简答]${retryNote}${hintNote}：${hits || optionalText(state.answerText, 60)}`
    }
    return `题${idx + 1}[${q.type}]${retryNote}${hintNote}：${optionalText(q.prompt, 36)}`
  })
  return `面板互动验收通过（${questions.length}/${questions.length}）：${parts.join('；')}`.slice(0, 3900)
}

/** Complete the lesson after verifying passing conditions and sync review cards. */
export async function completeVerifyLesson(config, input) {
  const subject = assertSubject(input?.subject || '')
  const lessonId = assertLessonId(input?.lessonId || '')

  return withLock(subject, async () => {
    const plan = await readPlan(config.dataDir, subject)
    if (!plan) throw new Error(`科目 "${subject}" 还没有计划`)
    const found = findLesson(plan, lessonId)
    if (!found) throw new Error(`找不到小节 "${lessonId}"`)
    const { lesson } = found
    const session = await readVerifySession(config.dataDir, subject, lessonId)

    if (lesson.status === 'done') {
      return {
        ...summarizeSessionForClient(plan, lesson, session, config),
        alreadyDone: true,
        progress: progress(plan),
      }
    }
    if (lesson.status !== 'todo') {
      throw new Error(`小节 "${lesson.id}" 当前状态是 ${lesson.status}，无法标记完成`)
    }

    const now = new Date()
    const currentKey = structureKey(lesson)
    let evidence = ''

    if (lesson.acceptance) {
      const verify = lesson.lastVerify
      if (!verify?.pass) throw new Error('自动验收还没有通过，请先运行验收并通过后再确认通关')
      if (verify.structureKey !== currentKey) {
        throw new Error('小节内容在验收后有变更，请重新运行验收')
      }
      lesson.status = 'done'
      plan.revision += 1
      plan.updatedAt = now.toISOString()
      const totalPoints = lesson.points?.length ?? 0
      for (let p = 1; p <= totalPoints; p += 1) {
        recordReview(lesson, p, { mastery: 0.8 }, now)
      }
      await savePlan(config.dataDir, plan)
      await appendLog(config.dataDir, subject, {
        event: 'complete',
        lessonId: lesson.id,
        skipped: false,
      })
    } else {
      if (!session || session.structureKey !== currentKey) {
        throw new Error('还没有有效的验收记录，请先完成本节验收题')
      }
      if (!isInteractiveReadyToComplete(session)) {
        throw new Error('还有未通过的验收题，请把每道题都答对或订正通过后再确认通关')
      }
      evidence = buildInteractiveEvidence(session)
      lesson.status = 'done'
      plan.revision += 1
      plan.updatedAt = now.toISOString()

      // Update spaced-repetition mastery per covered learning point based on performance.
      const totalPoints = lesson.points?.length ?? 0
      const pointScores = new Map()
      const mistakesToLog = []
      for (const q of session.questions || []) {
        const st = session.answers?.[q.id] || {}
        let qMastery = 0.85
        if (st.everWrong) qMastery -= 0.25
        if (st.hintsUsed >= 2) qMastery -= 0.15
        else if (st.hintsUsed === 1) qMastery -= 0.08
        if (typeof st.score === 'number' && st.score < 0.85) qMastery = Math.min(qMastery, st.score)
        qMastery = Math.max(0.25, Math.min(0.95, Number(qMastery.toFixed(2))))

        const targets = (q.pointIndices || []).filter((p) => p >= 1 && p <= totalPoints)
        for (const p of targets) {
          const prev = pointScores.get(p)
          pointScores.set(p, prev === undefined ? qMastery : Math.min(prev, qMastery))
        }
        if (st.everWrong) {
          mistakesToLog.push({
            lessonId: lesson.id,
            points: targets,
            text: `验收室曾答错：${optionalText(q.prompt, 120)}`,
            errorType: 'concept',
            evidence: {
              error: q.type === 'short' ? (st.missedPoints?.join('；') || st.feedback || '初答未完整覆盖要点') : '初答选错，订正后通过',
              answer: q.type === 'short' ? optionalText(st.answerText, 240) : JSON.stringify(st.selected ?? ''),
              reference: q.type === 'short' ? optionalText(q.reference || q.explanation, 240) : JSON.stringify(q.answer ?? ''),
            },
          })
        }
      }

      for (let p = 1; p <= totalPoints; p += 1) {
        const mastery = pointScores.get(p) ?? 0.8
        recordReview(lesson, p, { mastery }, now)
      }

      await savePlan(config.dataDir, plan)
      for (const mistake of mistakesToLog) {
        await appendLog(config.dataDir, subject, {
          event: 'mistake',
          kind: 'mistake',
          ...mistake,
        })
      }
      await appendLog(config.dataDir, subject, {
        event: 'complete',
        lessonId: lesson.id,
        skipped: false,
        evidence,
      })

      session.completedAt = now.toISOString()
      session.completedEvidence = evidence
      await saveVerifySession(config.dataDir, subject, lessonId, session)
    }

    const next = currentLesson(plan)
    return {
      ...summarizeSessionForClient(plan, lesson, session, config),
      alreadyDone: false,
      evidence,
      progress: progress(plan),
      nextCurrent: next ? { id: next.lesson.id, title: next.lesson.title } : null,
    }
  })
}

export function createVerifyGetHandler(config) {
  return async (request, response) => {
    if (request.method !== 'GET') return methodNotAllowed(response, 'GET')
    try {
      const url = new URL(request.url || '/', 'http://localhost')
      const subject = assertSubject(url.searchParams.get('subject') || '')
      const lessonId = assertLessonId(url.searchParams.get('lessonId') || '')
      const plan = await readPlan(config.dataDir, subject)
      if (!plan) return sendJson(response, 404, { ok: false, error: `科目 "${subject}" 还没有计划` })
      const found = findLesson(plan, lessonId)
      if (!found) return sendJson(response, 404, { ok: false, error: `找不到小节 "${lessonId}"` })
      const session = await readVerifySession(config.dataDir, subject, lessonId)
      sendJson(response, 200, summarizeSessionForClient(plan, found.lesson, session, config))
    } catch (error) {
      sendJson(response, 400, { ok: false, error: error instanceof Error ? error.message : String(error) })
    }
  }
}

export function createVerifyGenerateHandler(ctx, config) {
  return async (request, response) => {
    if (request.method !== 'POST') return methodNotAllowed(response, 'POST')
    try {
      const body = await readJson(request)
      const result = await generateVerifyQuiz(ctx, config, body)
      sendJson(response, 200, result)
    } catch (error) {
      sendJson(response, Number(error?.status) || 400, { ok: false, error: error instanceof Error ? error.message : String(error) })
    }
  }
}

export function createVerifyAnswerHandler(ctx, config) {
  return async (request, response) => {
    if (request.method !== 'POST') return methodNotAllowed(response, 'POST')
    try {
      const body = await readJson(request)
      const result = await submitVerifyAnswer(ctx, config, body)
      sendJson(response, 200, result)
    } catch (error) {
      sendJson(response, Number(error?.status) || 400, { ok: false, error: error instanceof Error ? error.message : String(error) })
    }
  }
}

export function createVerifyRunHandler(ctx, config) {
  return async (request, response) => {
    if (request.method !== 'POST') return methodNotAllowed(response, 'POST')
    try {
      const body = await readJson(request)
      const result = await runAutoVerify(ctx, config, body)
      sendJson(response, 200, result)
    } catch (error) {
      sendJson(response, Number(error?.status) || 400, { ok: false, error: error instanceof Error ? error.message : String(error) })
    }
  }
}

export function createVerifyCompleteHandler(config) {
  return async (request, response) => {
    if (request.method !== 'POST') return methodNotAllowed(response, 'POST')
    try {
      const body = await readJson(request)
      const result = await completeVerifyLesson(config, body)
      sendJson(response, 200, result)
    } catch (error) {
      sendJson(response, 400, { ok: false, error: error instanceof Error ? error.message : String(error) })
    }
  }
}

/** Register all in-panel verification routes behind the host access guard. */
export function registerVerifyRoutes(ctx, config) {
  if (typeof ctx.inject !== 'function') return
  ctx.inject(['webServer', 'connection'], (host) => {
    if (!host?.webServer?.register) return
    host.effect(() => {
      host.webServer.register({ auth: 'required', kind: 'exact', path: VERIFY_ROUTE, handler: guardRoute(host, createVerifyGetHandler(config)) })
      host.webServer.register({ auth: 'required', kind: 'exact', path: VERIFY_GENERATE_ROUTE, handler: guardRoute(host, createVerifyGenerateHandler(ctx, config)) })
      host.webServer.register({ auth: 'required', kind: 'exact', path: VERIFY_ANSWER_ROUTE, handler: guardRoute(host, createVerifyAnswerHandler(ctx, config)) })
      host.webServer.register({ auth: 'required', kind: 'exact', path: VERIFY_RUN_ROUTE, handler: guardRoute(host, createVerifyRunHandler(ctx, config)) })
      host.webServer.register({ auth: 'required', kind: 'exact', path: VERIFY_COMPLETE_ROUTE, handler: guardRoute(host, createVerifyCompleteHandler(config)) })
    }, 'learning-coach: verify routes')
  })
}
