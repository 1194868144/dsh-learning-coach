import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import {
  ASK_ROUTE,
  DEFAULT_TTS_STYLE,
  DEFAULT_VOICE,
  LECTURE_ROUTE,
  MODEL_ROUTE,
  PLAY_ROUTE,
  PROGRESS_ROUTE,
  answerLectureQuestion,
  generateLectureDeck,
  listLectureModels,
  saveLectureModelConfig,
  registerLectureRoutes,
  TTS_AUDIO_FORMAT,
  TTS_CONFIG_ROUTE,
  TTS_MODEL,
  MAX_TTS_STYLE,
  XIAOMI_BASE_URL,
  XIAOMI_TOKEN_BASE_URL,
  clearLectureProgress,
  createLectureHandler,
  createLecturePlayHandler,
  pointsCoveredAt,
  relatedContext,
  createLectureProgressHandler,
  createTtsConfigHandler,
  lecturePath,
  lectureProgressPath,
  normalizeLecture,
  publicTtsConfig,
  readLecture,
  readLectureProgress,
  readTtsConfig,
  resolveTtsBaseURL,
  saveLecture,
  saveTtsConfig,
  synthesizeSpeech,
  writeLectureProgress,
} from '../lib/lecture.js'
import { normalizePlan, readLogMistakes, readPlan, savePlan, saveResearch } from '../lib/store.js'
import { buildOverview } from '../lib/overview.js'

async function fixture(t) {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'lc-lecture-'))
  t.after(() => fs.rm(dataDir, { recursive: true, force: true }))
  const { plan } = normalizePlan('vue', {
    title: 'Lecture fixture',
    goal: { summary: 'Learn computed', level: 'beginner', timeBudget: '1h/day', success: ['build'] },
    stages: [{
      id: 's1',
      title: 'Basics',
      lessons: [{ id: 'l1', title: 'Computed', points: ['derived', 'cache', 'watch', 'persist'] }],
    }],
  })
  await savePlan(dataDir, plan)
  return { dataDir }
}

function deckInput(overrides = {}) {
  return {
    subject: 'vue',
    lessonId: 'l1',
    title: 'Computed in practice',
    slides: [
      {
        id: 's1',
        kicker: '学习点 1/2',
        title: '派生状态',
        body: 'computed 用来表达由其他状态算出来的值。\n\n它不负责写回。',
        bullets: ['getter 保持纯函数'],
        code: { lang: 'js', code: 'const left = computed(() => todos.value.filter(...))' },
        highlight: 'computed 用来表达',
        narration: '这一页讲派生状态。computed 只负责算，不负责改。',
      },
      {
        id: 's2',
        kicker: '小练习',
        title: '该用 computed 还是 watch',
        body: '先判断这段逻辑是“算出一个值”，还是“做一件事”。',
        narration: '请听题：根据待办列表算出未完成数量，优先用 computed 还是 watch？选项一，computed。选项二，watch。',
        practice: {
          question: '根据待办列表算出未完成数量，优先用哪个？',
          options: ['computed', 'watch', '两个都必须'],
          answer: 'computed',
          explanation: '它是由现有状态派生出的只读值，没有副作用，应该用 computed。',
        },
      },
    ],
    ...overrides,
  }
}

function fakeResponse(payload, { ok = true, status = 200 } = {}) {
  return {
    ok,
    status,
    async text() { return JSON.stringify(payload) },
  }
}

function request(method, url) {
  return { method, url }
}

function response() {
  return {
    status: null,
    headers: null,
    body: '',
    writeHead(status, headers) { this.status = status; this.headers = headers },
    end(body = '') { this.body += String(body) },
    json() { return JSON.parse(this.body) },
  }
}

test('normalizes a deck with a single-choice practice page', async (t) => {
  const { dataDir } = await fixture(t)
  const deck = normalizeLecture(deckInput())
  assert.equal(deck.slides.length, 2)
  assert.equal(deck.slides[1].practice.answer, 'computed')
  assert.deepEqual(deck.slides[1].practice.options, ['computed', 'watch', '两个都必须'])
  assert.equal(deck.slides[0].highlight, 'computed 用来表达')
  assert.equal(deck.slides[1].highlight, '')
  assert.ok(deck.estimatedMinutes >= 1)

  const saved = await saveLecture(dataDir, deckInput())
  assert.equal(saved.revision, 1)
  assert.equal(saved.lessonTitle, 'Computed')
  assert.equal(lecturePath(dataDir, 'vue', 'l1'), path.join(dataDir, 'vue', 'lectures', 'l1.json'))

  const loaded = await readLecture(dataDir, 'vue', 'l1')
  assert.equal(loaded.title, 'Computed in practice')
  assert.equal(loaded.slides[1].practice.explanation.includes('只读值'), true)
  assert.equal((await fs.stat(lecturePath(dataDir, 'vue', 'l1'))).isFile(), true)
})

test('generation sends typed content blocks and the selected model', async (t) => {
  const { dataDir } = await fixture(t)
  let seen = null
  const ctx = {
    get(name) {
      if (name === 'llm') {
        return {
          async *stream(options) {
            seen = options
            yield { type: 'text-delta', text: JSON.stringify(deckInput()) }
          },
        }
      }
      if (name === 'agentDefaultModel') {
        return {
          currentSelection: () => ({
            provider: 'default-provider',
            model: 'default-model',
            reasoningEffort: 'high',
          }),
        }
      }
      return null
    },
  }

  const deck = await generateLectureDeck(ctx, { dataDir }, { subject: 'vue', lessonId: 'l1' })
  assert.equal(deck.lessonId, 'l1')
  assert.equal(seen.provider, 'default-provider')
  assert.equal(seen.model, 'default-model')
  assert.equal(seen.reasoningEffort, 'high')
  assert.equal(Array.isArray(seen.messages[0].content), true)
  assert.equal(seen.messages[0].content[0].type, 'text')
  assert.match(seen.messages[0].content[0].text, /Computed/)
  assert.match(seen.messages[0].content[0].text, /知心姐姐型老师/)
  assert.match(seen.messages[0].content[0].text, /口播要像知心姐姐坐在学生旁边陪读/)
  assert.equal(typeof seen.messages[0].content[0].text, 'string')
})

test('rejects practice pages that cannot be graded unambiguously', () => {
  const badAnswer = deckInput()
  badAnswer.slides[1].practice.answer = '都不是'
  assert.throws(() => normalizeLecture(badAnswer), /answer 必须是选项之一/)

  const duplicateOptions = deckInput()
  duplicateOptions.slides[1].practice.options = ['computed', 'computed']
  assert.throws(() => normalizeLecture(duplicateOptions), /不能重复/)

  const tooMany = deckInput()
  tooMany.slides[1].practice.options = ['a', 'b', 'c', 'd', 'e']
  assert.throws(() => normalizeLecture(tooMany), /2-4 个选项/)

  const missingExplanation = deckInput()
  delete missingExplanation.slides[1].practice.explanation
  assert.throws(() => normalizeLecture(missingExplanation), /explanation 不能为空/)
})

test('re-saving a deck bumps revision but keeps createdAt', async (t) => {
  const { dataDir } = await fixture(t)
  const first = await saveLecture(dataDir, deckInput())
  const second = await saveLecture(dataDir, {
    ...deckInput(),
    title: 'Computed, revised',
  })
  assert.equal(second.revision, 2)
  assert.equal(second.createdAt, first.createdAt)
  assert.equal((await readLecture(dataDir, 'vue', 'l1')).title, 'Computed, revised')
})

test('a saved deck can be validated again, so one page can be edited in place', async (t) => {
  const { dataDir } = await fixture(t)
  await saveLecture(dataDir, deckInput())
  const stored = await readLecture(dataDir, 'vue', 'l1')
  // Round-trips because saveLecture writes back `steps: []` and empty optional
  // text; validating that output must not reject what the plugin itself saved.
  const again = normalizeLecture(stored)
  assert.deepEqual(
    again.slides.map((slide) => [slide.id, slide.steps.length]),
    stored.slides.map((slide) => [slide.id, slide.steps.length]),
  )
  assert.equal(again.slides[1].practice.answer, stored.slides[1].practice.answer)
})

test('refuses decks for a lesson outside the plan', async (t) => {
  const { dataDir } = await fixture(t)
  await assert.rejects(() => saveLecture(dataDir, deckInput({ lessonId: 'l9' })), /计划里没有小节/)
})

test('TTS config stores the key locally and only exposes a mask boolean', async (t) => {
  const { dataDir } = await fixture(t)
  const empty = await readTtsConfig(dataDir)
  assert.equal(empty.apiKey, '')
  assert.equal(empty.voice, '')
  assert.equal(empty.style, '')

  await saveTtsConfig(dataDir, { apiKey: 'sk-local-secret', voice: '茉莉', style: '  温柔一点，重点处慢下来。  ' })
  const stored = await readTtsConfig(dataDir)
  assert.equal(stored.apiKey, 'sk-local-secret')
  assert.equal(stored.voice, '茉莉')
  assert.equal(stored.style, '温柔一点，重点处慢下来。')

  const publicConfig = publicTtsConfig(stored)
  assert.equal(publicConfig.hasKey, true)
  assert.equal(publicConfig.configured, true)
  assert.equal('apiKey' in publicConfig, false)
  assert.equal('voices' in publicConfig, false)
  assert.equal(publicConfig.defaultVoice, DEFAULT_VOICE)
  assert.equal(publicConfig.audioFormat, TTS_AUDIO_FORMAT)
  assert.equal(publicConfig.style, '温柔一点，重点处慢下来。')
  assert.equal(publicConfig.defaultStyle, DEFAULT_TTS_STYLE)
  assert.equal(publicConfig.maxStyleChars, MAX_TTS_STYLE)
  assert.equal(publicConfig.defaultStyle.includes('知心姐姐'), true)
  assert.equal(JSON.stringify(publicConfig).includes('sk-local-secret'), false)
  assert.equal(publicConfig.resolvedBaseURL, XIAOMI_BASE_URL)

  await saveTtsConfig(dataDir, { voice: '' })
  assert.equal((await readTtsConfig(dataDir)).voice, '')
  await saveTtsConfig(dataDir, { style: '' })
  assert.equal((await readTtsConfig(dataDir)).style, '')
  await assert.rejects(() => saveTtsConfig(dataDir, { style: 'x'.repeat(MAX_TTS_STYLE + 1) }), /style 太长/)
  await assert.rejects(() => saveTtsConfig(dataDir, { style: 42 }), /style 必须是字符串/)

  const stat = await fs.stat(path.join(dataDir, '.tts-config.json'))
  assert.equal(stat.isFile(), true)
})

test('resolves the token-plan endpoint for tp- keys', () => {
  assert.equal(resolveTtsBaseURL('sk-abc'), XIAOMI_BASE_URL)
  assert.equal(resolveTtsBaseURL('tp-abc'), XIAOMI_TOKEN_BASE_URL)
  assert.equal(resolveTtsBaseURL('tp-abc', 'https://example.com/v1/'), 'https://example.com/v1')
  assert.throws(() => resolveTtsBaseURL('sk-abc', 'http://example.com/v1'), /必须使用 https/)
})

test('synthesizes Xiaomi chat-completions audio and caches identical text', async (t) => {
  const { dataDir } = await fixture(t)
  await saveTtsConfig(dataDir, { apiKey: 'sk-test', voice: '冰糖' })
  const audio = Buffer.alloc(128, 7)
  let calls = 0
  const fetchImpl = async (url, init) => {
    calls += 1
    assert.equal(url, `${XIAOMI_BASE_URL}/chat/completions`)
    assert.equal(init.method, 'POST')
    assert.equal(init.headers['api-key'], 'sk-test')
    assert.equal(init.headers.authorization, 'Bearer sk-test')
    const body = JSON.parse(init.body)
    assert.equal(body.model, TTS_MODEL)
    assert.equal(body.audio.voice, '冰糖')
    assert.equal(body.audio.format, TTS_AUDIO_FORMAT)
    assert.equal(body.stream, false)
    assert.equal(body.messages[0].role, 'user')
    assert.equal(body.messages[0].content, DEFAULT_TTS_STYLE)
    assert.match(body.messages[0].content, /知心姐姐/)
    assert.equal(body.messages.at(-1).role, 'assistant')
    assert.equal(body.messages.at(-1).content, '第一页的讲稿。')
    return fakeResponse({ choices: [{ message: { audio: { data: audio.toString('base64') } } }] })
  }

  const first = await synthesizeSpeech({ dataDir }, { text: '第一页的讲稿。' }, { fetchImpl })
  assert.equal(first.cached, false)
  assert.equal(first.audio.length, 128)
  assert.equal(first.voice, '冰糖')
  assert.equal(first.format, TTS_AUDIO_FORMAT)

  const second = await synthesizeSpeech({ dataDir }, { text: '第一页的讲稿。' }, { fetchImpl })
  assert.equal(second.cached, true)
  assert.equal(calls, 1)
  assert.equal(second.audio.length, 128)
})

test('TTS cache and user message follow a configured speaking style', async (t) => {
  const { dataDir } = await fixture(t)
  await saveTtsConfig(dataDir, { apiKey: 'sk-test', voice: '茉莉' })
  let calls = 0
  const bodies = []
  const fetchImpl = async (url, init) => {
    calls += 1
    bodies.push(JSON.parse(init.body))
    return fakeResponse({ choices: [{ message: { audio: { data: Buffer.alloc(65, 3).toString('base64') } } }] })
  }
  const text = '这一步咱们慢慢来。'
  const first = await synthesizeSpeech({ dataDir }, { text }, { fetchImpl })
  assert.equal(first.cached, false)
  assert.equal(bodies[0].messages[0].content, DEFAULT_TTS_STYLE)

  await saveTtsConfig(dataDir, { style: '更轻一点，像姐姐在耳边陪着读。' })
  const styled = await synthesizeSpeech({ dataDir }, { text }, { fetchImpl })
  assert.equal(styled.cached, false)
  assert.equal(calls, 2)
  assert.equal(bodies[1].messages[0].content, '更轻一点，像姐姐在耳边陪着读。')

  const styledAgain = await synthesizeSpeech({ dataDir }, { text }, { fetchImpl })
  assert.equal(styledAgain.cached, true)
  assert.equal(calls, 2)

  // Clearing the style returns to the default cache entry synthesized before.
  await saveTtsConfig(dataDir, { style: '' })
  const restored = await synthesizeSpeech({ dataDir }, { text }, { fetchImpl })
  assert.equal(restored.cached, true)
  assert.equal(calls, 2)
})

test('reports missing keys and upstream TTS errors clearly', async (t) => {
  const { dataDir } = await fixture(t)
  await assert.rejects(() => synthesizeSpeech({ dataDir }, { text: 'hi' }), /API Key/)

  await saveTtsConfig(dataDir, { apiKey: 'sk-test' })
  await assert.rejects(
    () => synthesizeSpeech({ dataDir }, { text: 'hi' }, {
      cache: false,
      retryDelayMs: 0,
      fetchImpl: async () => fakeResponse({ error: { message: 'quota exceeded' } }, { ok: false, status: 429 }),
    }),
    /小米 TTS 返回 429：quota exceeded/,
  )
  await assert.rejects(
    () => synthesizeSpeech({ dataDir }, { text: 'hi' }, {
      cache: false,
      retryDelayMs: 0,
      fetchImpl: async () => fakeResponse({ choices: [] }),
    }),
    /没有返回音频/,
  )
})

test('retries transient upstream TTS failures before giving up', async (t) => {
  const { dataDir } = await fixture(t)
  await saveTtsConfig(dataDir, { apiKey: 'sk-test' })
  let calls = 0
  const audio = Buffer.alloc(96, 7)
  const fetchImpl = async () => {
    calls += 1
    if (calls === 1) throw new TypeError('socket reset')
    if (calls === 2) return fakeResponse({ error: { message: 'upstream unavailable' } }, { ok: false, status: 503 })
    return fakeResponse({ choices: [{ message: { audio: { data: audio.toString('base64') } } }] })
  }
  const waits = []
  const result = await synthesizeSpeech({ dataDir }, { text: '重试后应该能播。' }, {
    fetchImpl,
    sleep: async (ms) => { waits.push(ms) },
  })
  assert.equal(calls, 3)
  assert.deepEqual(waits, [600, 1200])
  assert.equal(result.cached, false)
  assert.deepEqual(result.audio, audio)
})

test('lecture and TTS config routes expose only the intended methods and data', async (t) => {
  const { dataDir } = await fixture(t)
  const lectureHandler = createLectureHandler({ dataDir })
  const configHandler = createTtsConfigHandler({ dataDir })

  const missing = response()
  await lectureHandler(request('GET', `${LECTURE_ROUTE}?subject=vue&lesson=l1`), missing)
  assert.equal(missing.status, 404)
  assert.match(missing.json().error, /还没有讲义/)

  await saveLecture(dataDir, deckInput())
  const found = response()
  await lectureHandler(request('GET', `${LECTURE_ROUTE}?subject=vue&lesson=l1`), found)
  assert.equal(found.status, 200)
  assert.equal(found.headers['cache-control'], 'no-store')
  assert.equal(found.json().lecture.slides[1].practice.answer, 'computed')

  const wrongMethod = response()
  await lectureHandler(request('POST', `${LECTURE_ROUTE}?subject=vue&lesson=l1`), wrongMethod)
  assert.equal(wrongMethod.status, 405)

  const initial = response()
  await configHandler(request('GET', TTS_CONFIG_ROUTE), initial)
  assert.equal(initial.status, 200)
  assert.equal(initial.json().hasKey, false)
  assert.equal(initial.json().model, TTS_MODEL)
  assert.equal(initial.json().defaultVoice, DEFAULT_VOICE)
  assert.equal(initial.json().audioFormat, TTS_AUDIO_FORMAT)
  assert.equal(initial.json().style, '')
  assert.equal(initial.json().defaultStyle, DEFAULT_TTS_STYLE)
  assert.equal(initial.json().maxStyleChars, MAX_TTS_STYLE)
  assert.equal('voices' in initial.json(), false)
})

test('uses mimo_default when no voice override is configured', async (t) => {
  const { dataDir } = await fixture(t)
  await saveTtsConfig(dataDir, { apiKey: 'sk-default' })
  let body = null
  const fetchImpl = async (url, init) => {
    body = JSON.parse(init.body)
    return fakeResponse({ choices: [{ message: { audio: { data: Buffer.alloc(96, 1).toString('base64') } } }] })
  }
  const result = await synthesizeSpeech({ dataDir }, { text: '默认音色。' }, { cache: false, fetchImpl })
  assert.equal(result.voice, DEFAULT_VOICE)
  assert.equal(body.audio.voice, DEFAULT_VOICE)
  assert.equal(body.audio.format, 'wav')
})

test('tracks lecture generation progress and exposes it over the route', async (t) => {
  const { dataDir } = await fixture(t)
  const started = await writeLectureProgress(dataDir, {
    subject: 'vue',
    lessonId: 'l1',
    phase: 'planning',
    message: '正在拆解学习点',
  })
  assert.equal(started.phase, 'planning')
  assert.equal(started.done, 0)
  assert.equal(started.total, 0)
  assert.match(lectureProgressPath(dataDir, 'vue', 'l1'), /\.lecture-progress\.json$/)

  const writing = await writeLectureProgress(dataDir, {
    subject: 'vue',
    lessonId: 'l1',
    phase: 'writing',
    done: 2,
    total: 5,
    message: '正在写第 2 页',
  })
  assert.equal(writing.startedAt, started.startedAt)
  assert.equal(writing.done, 2)
  assert.equal((await readLectureProgress(dataDir, 'vue', 'l1')).message, '正在写第 2 页')

  const handler = createLectureProgressHandler({ dataDir })
  const found = response()
  await handler(request('GET', `${PROGRESS_ROUTE}?subject=vue&lesson=l1`), found)
  assert.equal(found.status, 200)
  assert.equal(found.json().progress.phase, 'writing')

  const wrongMethod = response()
  await handler(request('POST', `${PROGRESS_ROUTE}?subject=vue&lesson=l1`), wrongMethod)
  assert.equal(wrongMethod.status, 405)

  const cleared = response()
  await handler(request('DELETE', `${PROGRESS_ROUTE}?subject=vue&lesson=l1`), cleared)
  assert.equal(cleared.status, 200)
  assert.equal(await readLectureProgress(dataDir, 'vue', 'l1'), null)
  await clearLectureProgress(dataDir, 'vue', 'l1')

  await assert.rejects(
    () => writeLectureProgress(dataDir, { subject: 'vue', lessonId: 'l1', phase: 'nope' }),
    /phase 不正确/,
  )
})

test('teaching steps derive narration and validate say/write', () => {
  const input = deckInput({
    slides: [{
      id: 's1',
      title: '先问值还是动作',
      highlight: 'computed：值',
      steps: [
        { kind: 'question', say: '先问自己：要一个值，还是要做一件事？', write: '先问：\n值，还是动作？' },
        { kind: 'conclusion', say: '所以 computed 算值，watch 做动作。', write: 'computed：值\nwatch：动作' },
      ],
    }],
  })
  const deck = normalizeLecture(input)
  assert.equal(deck.slides[0].narration, '先问自己：要一个值，还是要做一件事？所以 computed 算值，watch 做动作。')
  assert.equal(deck.slides[0].body, '先问：\n值，还是动作？\n\ncomputed：值\nwatch：动作')
  assert.equal(deck.slides[0].steps.length, 2)
  assert.equal(deck.slides[0].steps[0].kind, 'question')

  assert.throws(() => normalizeLecture(deckInput({
    slides: [{ title: 'bad kind', steps: [{ kind: 'lecture', say: '说', write: '写' }] }],
  })), /kind 不是有效的教学步类型/)
  assert.throws(() => normalizeLecture(deckInput({
    slides: [{ title: 'missing write', steps: [{ say: '只说不写' }] }],
  })), /write 不能为空/)
  assert.throws(() => normalizeLecture(deckInput({
    slides: [{ title: 'too many', steps: Array.from({ length: 13 }, () => ({ say: '说', write: '写' })) }],
  })), /1-12 步/)
})

test('board steps accept an optional spoken reading while keeping the written say', () => {
  const deck = normalizeLecture(deckInput({
    presentation: 'board',
    slides: [{
      id: 's1',
      title: '定义域',
      covers: [1],
      steps: [
        {
          kind: 'explain',
          say: '函数 f(x)=1/x 的定义域是 {x | x≠0}。',
          speech: '  函数 f 括号 x 等于 x 分之一，它的定义域是所有不等于零的实数。  ',
        },
        { kind: 'explain', say: '分母不能为零。' },
        { kind: 'explain', say: '所以零不能放在分母的位置。' },
        { kind: 'conclusion', say: '函数的定义域就是所有能合法输入的值。' },
      ],
    }],
  }))
  const steps = deck.slides[0].steps
  assert.equal(steps[0].say, '函数 f(x)=1/x 的定义域是 {x | x≠0}。')
  assert.equal(steps[0].speech, '函数 f 括号 x 等于 x 分之一，它的定义域是所有不等于零的实数。')
  // Older decks have no speech field and must still read their whiteboard say.
  assert.equal(Object.hasOwn(steps[1], 'speech'), false)
  assert.equal(deck.slides[0].narration, steps.map((step) => step.say).join(''))

  assert.throws(() => normalizeLecture(deckInput({
    presentation: 'board',
    slides: [{
      id: 's1',
      title: 'too long',
      covers: [1],
      steps: [
        { say: '第一句。', speech: '口'.repeat(501) },
        { say: '第二句。' },
        { say: '第三句。' },
        { say: '第四句。' },
      ],
    }],
  })), /speech 太长/)
})

function modelCatalogContext({
  defaultSelection = { provider: 'default-provider', model: 'default-model' },
  streamText = () => JSON.stringify(deckInput()),
} = {}) {
  const calls = []
  const ctx = {
    get(name) {
      if (name === 'llm') {
        return {
          listProviders() { return [{ id: 'p1', name: 'Provider One' }] },
          async listModels(provider) {
            assert.equal(provider, 'p1')
            return [
              { provider, id: 'm1', name: 'Model One' },
              { provider, id: 'm2', name: 'Model Two' },
            ]
          },
          async resolveModelInfo(provider, model) {
            return {
              provider, id: model, name: model === 'm1' ? 'Model One' : 'Model Two',
              reasoning: {
                defaultEffort: 'low',
                efforts: [{ id: 'low', name: 'Low' }, { id: 'high', name: 'High' }],
              },
            }
          },
          async *stream(options) {
            calls.push(options)
            yield { type: 'text-delta', text: streamText(options) }
          },
        }
      }
      if (name === 'agentDefaultModel') {
        return { currentSelection: () => defaultSelection }
      }
    },
  }
  return { ctx, calls }
}

test('model catalog persists an explicit model and reasoning effort', async (t) => {
  const { dataDir } = await fixture(t)
  await saveLecture(dataDir, deckInput())
  const { ctx, calls } = modelCatalogContext()
  const config = { dataDir }

  const initial = await listLectureModels(ctx, config)
  assert.equal(initial.source, 'default')
  assert.equal(initial.current.model, 'default-model')
  assert.equal(initial.providers[0].models[0].reasoning[1].name, 'High')

  const saved = await saveLectureModelConfig(ctx, config, { provider: 'p1', model: 'm1', reasoningEffort: 'high' })
  assert.equal(saved.provider, 'p1')
  const stored = JSON.parse(await fs.readFile(path.join(dataDir, '.lecture-model.json'), 'utf8'))
  assert.equal(stored.reasoningEffort, 'high')
  assert.ok(stored.updatedAt)

  const next = await listLectureModels(ctx, config)
  assert.equal(next.source, 'saved')
  assert.equal(next.current.name, 'Model One')
  assert.equal(next.current.reasoningEffort, 'high')

  const result = await generateLectureDeck(ctx, config, { subject: 'vue', lessonId: 'l1' })
  assert.equal(result.lessonId, 'l1')
  assert.equal(calls[0].provider, 'p1')
  assert.equal(calls[0].model, 'm1')
  assert.equal(calls[0].reasoningEffort, 'high')
  assert.equal(Array.isArray(calls[0].messages[0].content), true)

  await assert.rejects(
    () => saveLectureModelConfig(ctx, config, { provider: 'p1', model: 'm1', reasoningEffort: 'extreme' }),
    /不支持推理强度/,
  )
  await assert.rejects(
    () => saveLectureModelConfig(ctx, config, { provider: 'p1', model: 'missing', reasoningEffort: 'high' }),
    /不在 .* 的可用列表中/,
  )
})

test('model route lists, saves and validates explicit model choices', async (t) => {
  const { dataDir } = await fixture(t)
  const { ctx } = modelCatalogContext()
  const routes = new Map()
  ctx.inject = (names, callback) => {
    callback({
      effect(run) { run() },
      webServer: { register(route) { routes.set(route.path, route) } },
      connection: { admit() { return { peer: {} } } },
    })
  }
  registerLectureRoutes(ctx, { dataDir })
  const route = routes.get(MODEL_ROUTE)
  assert.ok(route, 'model route should be registered')
  assert.equal(routes.has('/dsh-learning-coach/api/lecture/ask'), true)

  const getReply = response()
  await route.handler({ method: 'GET' }, getReply)
  assert.equal(getReply.status, 200)
  assert.equal(getReply.json().providers[0].models.length, 2)

  const body = JSON.stringify({ provider: 'p1', model: 'm2', reasoningEffort: 'low' })
  const postReply = response()
  await route.handler({
    method: 'POST',
    async *[Symbol.asyncIterator]() { yield Buffer.from(body) },
  }, postReply)
  assert.equal(postReply.status, 200)
  assert.equal(postReply.json().source, 'saved')
  assert.equal(postReply.json().current.model, 'm2')

  const putReply = response()
  await route.handler({ method: 'PUT' }, putReply)
  assert.equal(putReply.status, 405)
})

function answerPayload() {
  return {
    title: 'computed 为什么能缓存',
    summary: 'computed 的 getter 是纯函数，Vue 会追踪它读到的响应式依赖。依赖没变就直接复用上次结果。',
    bullets: ['getter 只负责算，不负责改', '依赖变化才重新计算'],
    code: { lang: 'js', code: 'const done = computed(() => todos.value.filter((todo) => todo.done))' },
    highlight: '依赖变化才重新计算',
  }
}

test('in-class answers are grounded on the page and sent as typed content', async (t) => {
  const { dataDir } = await fixture(t)
  await saveLecture(dataDir, deckInput())
  const { ctx, calls } = modelCatalogContext({
    streamText: () => '```json\n' + JSON.stringify({ answer: answerPayload() }) + '\n```',
  })
  const answer = await answerLectureQuestion(ctx, { dataDir }, {
    subject: 'vue',
    lessonId: 'l1',
    slideIndex: 1,
    question: 'computed 为什么能缓存？',
  })
  assert.equal(answer.title, 'computed 为什么能缓存')
  assert.equal(answer.bullets.length, 2)
  assert.equal(answer.highlight, '依赖变化才重新计算')
  assert.equal(calls.length, 1)
  assert.equal(Array.isArray(calls[0].messages[0].content), true)
  assert.equal(calls[0].messages[0].content[0].type, 'text')
  assert.match(calls[0].messages[0].content[0].text, /computed 为什么能缓存/)
  assert.match(calls[0].messages[0].content[0].text, /computed 还是 watch/)
  assert.match(calls[0].messages[0].content[0].text, /这一页的练习/)
  assert.match(calls[0].messages[0].content[0].text, /选项：/)
  assert.match(calls[0].messages[0].content[0].text, /两个都必须/)
  assert.match(calls[0].messages[0].content[0].text, /禁止整句复用/)
  assert.match(calls[0].messages[0].content[0].text, /第二句必须给出一个背景中没有的类比、反例或具体场景/)
  assert.match(calls[0].messages[0].content[0].text, /连续照抄背景原文不得超过 12 个字/)
  assert.match(calls[0].messages[0].content[0].text, /至少一个背景中没有的补充/)
  assert.match(calls[0].messages[0].content[0].text, /不要逐句翻译讲义/)
  assert.equal(calls[0].maxTokens >= 3000, true)

  await assert.rejects(
    () => answerLectureQuestion(ctx, { dataDir }, { subject: 'vue', lessonId: 'l1', slideIndex: 9, question: '越界？' }),
    /这一页不存在/,
  )
})

test('ask route answers POST and rejects other methods', async (t) => {
  const { dataDir } = await fixture(t)
  await saveLecture(dataDir, deckInput())
  const { ctx } = modelCatalogContext({
    streamText: () => JSON.stringify({ answer: answerPayload() }),
  })
  const routes = new Map()
  ctx.inject = (names, callback) => {
    callback({
      effect(run) { run() },
      webServer: { register(route) { routes.set(route.path, route) } },
      connection: { admit() { return { peer: {} } } },
    })
  }
  registerLectureRoutes(ctx, { dataDir })
  const route = routes.get(ASK_ROUTE)
  assert.ok(route, 'ask route should be registered')

  const body = JSON.stringify({
    subject: 'vue',
    lessonId: 'l1',
    slideIndex: 0,
    question: '为什么不是 watch？',
  })
  const postReply = response()
  await route.handler({
    method: 'POST',
    async *[Symbol.asyncIterator]() { yield Buffer.from(body) },
  }, postReply)
  assert.equal(postReply.status, 200)
  assert.equal(postReply.json().ok, true)
  assert.equal(postReply.json().answer.title, 'computed 为什么能缓存')

  const getReply = response()
  await route.handler({ method: 'GET' }, getReply)
  assert.equal(getReply.status, 405)
  assert.equal(getReply.headers.allow, 'POST')
})

/** A POST request whose body is the given JSON payload. */
function jsonRequest(payload) {
  const text = JSON.stringify(payload)
  return {
    method: 'POST',
    async *[Symbol.asyncIterator]() { yield Buffer.from(text) },
  }
}

test('playing a slide writes lesson progress back into the plan', async (t) => {
  const { dataDir } = await fixture(t)
  const handler = createLecturePlayHandler({ dataDir })

  // Page 1 of a real deck teaches no point (intro), page 2 teaches point 1.
  const first = response()
  await handler(jsonRequest({ subject: 'vue', lessonId: 'l1', points: [] }), first)
  assert.equal(first.status, 200)
  assert.deepEqual(JSON.parse(first.body).learned, [])
  assert.equal(JSON.parse(first.body).changed, false)

  const second = response()
  await handler(jsonRequest({ subject: 'vue', lessonId: 'l1', points: [1, 2] }), second)
  const body2 = JSON.parse(second.body)
  assert.equal(body2.ok, true)
  assert.equal(body2.changed, true)
  assert.deepEqual(body2.learned, [1, 2])
  assert.equal(body2.completed, false)

  // The plan on disk must carry the coverage the panel reads.
  const plan = await readPlan(dataDir, 'vue')
  assert.deepEqual(plan.stages[0].lessons[0].progress.learnedPoints, [1, 2])
  assert.equal(plan.stages[0].lessons[0].status, 'todo')
})

test('a partly played lesson is not marked done', async (t) => {
  const { dataDir } = await fixture(t)
  const handler = createLecturePlayHandler({ dataDir })

  const partial = response()
  await handler(jsonRequest({ subject: 'vue', lessonId: 'l1', points: [1], done: true }), partial)
  const body = JSON.parse(partial.body)
  assert.equal(body.completed, false, 'half-covered lesson must stay todo')
  assert.equal((await readPlan(dataDir, 'vue')).stages[0].lessons[0].status, 'todo')
})

test('finishing every point advances overview percent without bypassing acceptance', async (t) => {
  const { dataDir } = await fixture(t)
  const handler = createLecturePlayHandler({ dataDir })

  for (const points of [[1], [2], [3], [4]]) {
    const r = response()
    await handler(jsonRequest({ subject: 'vue', lessonId: 'l1', points }), r)
    assert.equal(r.status, 200)
  }
  assert.equal((await readPlan(dataDir, 'vue')).stages[0].lessons[0].status, 'todo')

  const done = response()
  await handler(jsonRequest({ subject: 'vue', lessonId: 'l1', done: true }), done)
  assert.equal(JSON.parse(done.body).completed, false)

  const plan = await readPlan(dataDir, 'vue')
  assert.equal(plan.stages[0].lessons[0].status, 'todo')
  assert.deepEqual(plan.stages[0].lessons[0].progress.learnedPoints, [1, 2, 3, 4])

  const overview = await buildOverview({ dataDir }, 'vue')
  assert.equal(overview.progress.percent, 100)
  assert.equal(overview.progress.done, 0)
})

test('play rejects an out-of-range point without corrupting the plan', async (t) => {
  const { dataDir } = await fixture(t)
  const handler = createLecturePlayHandler({ dataDir })
  const r = response()
  await handler(jsonRequest({ subject: 'vue', lessonId: 'l1', points: [99] }), r)
  const body = JSON.parse(r.body)
  assert.deepEqual(body.unknown, [99])
  assert.deepEqual(body.learned, [])
  assert.equal((await readPlan(dataDir, 'vue')).stages[0].lessons[0].progress, undefined)
})

test('generation prompt tells the model to label point coverage', async (t) => {
  const { dataDir } = await fixture(t)
  let seen = ''
  const ctx = {
    get(name) {
      if (name === 'llm') {
        return {
          async *stream(options) {
            seen = JSON.stringify(options.messages ?? options)
            yield { type: 'text-delta', text: JSON.stringify(deckInput()) }
          },
        }
      }
      if (name === 'agentDefaultModel') {
        return { currentSelection: () => ({ provider: 'p', model: 'm', reasoningEffort: 'high' }) }
      }
      return null
    },
  }
  await generateLectureDeck(ctx, { dataDir }, { subject: 'vue', lessonId: 'l1' })
  assert.ok(seen.includes('covers'), 'prompt must ask for covers so progress can be written back')
})

test('a deck saved without covers leaves progress untouched, not wrong', async (t) => {
  const { dataDir } = await fixture(t)
  const handler = createLecturePlayHandler({ dataDir })
  const r = response()
  await handler(jsonRequest({ subject: 'vue', lessonId: 'l1', points: [], done: true }), r)
  const body = JSON.parse(r.body)
  assert.equal(body.learned.length, 0, 'no covers means no claimed points')
  assert.equal(body.completed, false, 'an unlabeled deck must not complete the lesson')
})

test('coverage is derived from play position, not from model-supplied covers', async (t) => {
  const { dataDir } = await fixture(t)
  // Save a deck whose pages declare nothing — exactly what the model produced
  // in the field, and exactly what used to leave every lesson at 0%.
  const unlabeled = deckInput()
  unlabeled.slides = Array.from({ length: 8 }, (_, index) => ({
    id: `s${index + 1}`,
    title: `page ${index + 1}`,
    body: `第 ${index + 1} 页的摘要。`,
    narration: '这一页讲解一个学习点，内容足够长以便通过校验。',
  }))
  await saveLecture(dataDir, unlabeled)

  const handler = createLecturePlayHandler({ dataDir })
  const play = async (payload) => {
    const r = response()
    await handler(jsonRequest({ subject: 'vue', lessonId: 'l1', ...payload }), r)
    return JSON.parse(r.body)
  }

  // A page still being spoken covers nothing yet.
  const midway = await play({ pageIndex: 3, ratio: 0.4 })
  assert.deepEqual(midway.coveredPoints, [1, 2], '4 of 8 pages done = 2 of 4 points')

  // Finishing page 4 covers the first half.
  const half = await play({ pageIndex: 3, ratio: 1 })
  assert.deepEqual(half.coveredPoints, [1, 2])

  // Finishing the deck covers every point without marking the lesson done.
  const all = await play({ pageIndex: 7, ratio: 1, done: true })
  assert.deepEqual(all.coveredPoints, [1, 2, 3, 4])
  assert.equal(all.completed, false)

  const overview = await buildOverview({ dataDir }, 'vue')
  assert.equal(overview.progress.percent, 100)
  assert.equal(overview.progress.done, 0)
})

test('a lesson with acceptance keeps status todo after playing the whole lecture', async (t) => {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'lc-lecture-acc-'))
  t.after(() => fs.rm(dataDir, { recursive: true, force: true }))
  const { plan } = normalizePlan('vue', {
    title: 'Acceptance fixture',
    goal: { summary: 'Learn computed', level: 'beginner', timeBudget: '1h/day', success: ['build'] },
    stages: [{
      id: 's1',
      title: 'Basics',
      lessons: [{
        id: 'l1',
        title: 'Computed',
        points: ['derived', 'cache', 'watch', 'persist'],
        acceptance: {
          command: 'node check.mjs',
          cwd: 'exercises/l1',
          selfTest: { command: 'node selftest.mjs' },
        },
      }],
    }],
  })
  await savePlan(dataDir, plan)

  const handler = createLecturePlayHandler({ dataDir })
  const res = response()
  await handler(jsonRequest({ subject: 'vue', lessonId: 'l1', points: [1, 2, 3, 4], done: true }), res)
  const body = JSON.parse(res.body)
  assert.equal(body.completed, false)
  assert.deepEqual(body.learned, [1, 2, 3, 4])

  const saved = await readPlan(dataDir, 'vue')
  assert.equal(saved.stages[0].lessons[0].status, 'todo')
})

test('pointsCoveredAt is monotonic and respects explicit covers', () => {
  const deck = { slides: Array.from({ length: 8 }, () => ({})) }
  assert.deepEqual(pointsCoveredAt(deck, 6, 0, 0), [], 'page 1 half-played covers nothing')
  assert.deepEqual(pointsCoveredAt(deck, 6, 0, 1), [1])
  assert.deepEqual(pointsCoveredAt(deck, 6, 3, 1), [1, 2, 3])
  assert.deepEqual(pointsCoveredAt(deck, 6, 7, 1), [1, 2, 3, 4, 5, 6])
  // Never regresses as the player advances.
  for (let page = 1; page < 8; page += 1) {
    const previous = pointsCoveredAt(deck, 6, page - 1, 1)
    const next = pointsCoveredAt(deck, 6, page, 1)
    assert.ok(next.length >= previous.length)
  }
  // An author that did label a page wins over the positional guess.
  assert.deepEqual(pointsCoveredAt({ slides: [{ covers: [5] }] }, 6, 0, 0), [5])
})

test('a half-played lesson is never marked done', async (t) => {
  const { dataDir } = await fixture(t)
  const handler = createLecturePlayHandler({ dataDir })
  const r = response()
  await handler(jsonRequest({ subject: 'vue', lessonId: 'l1', pageIndex: 1, ratio: 1, done: true }), r)
  const body = JSON.parse(r.body)
  assert.equal(body.completed, false)
  assert.equal((await readPlan(dataDir, 'vue')).stages[0].lessons[0].status, 'todo')
})

/* ---------- Next-lesson carry-over ---------- */

test('relatedContext: brief carry-over on stage-adjacent lessons', () => {
  const prev = { id: 's1-l1', points: ['数组连续存放', '随机访问'] }
  const next = { id: 's1-l2', points: ['栈 LIFO', '队列 FIFO'] }
  const deck = { title: '数组与链表', slides: [{ narration: '开场' }, { narration: '收束' }] }
  const r = relatedContext({ previousLesson: prev, previousDeck: deck, nextLesson: next })
  assert.equal(r.tier, 'brief')
  assert.ok(r.prompt.includes('上一节衔接'))
  assert.ok(r.prompt.includes('数组与链表'))
  assert.ok(r.prompt.includes('数组连续存放'))
})

test('relatedContext: escalates to detailed when vocabulary actually overlaps', () => {
  const prev = { id: 's1-l1', points: ['数组与链表的内存代价', '随机访问 O1 的来源', '链表指针关系'] }
  const next = { id: 's1-l2', points: ['链表的内存代价与指针关系比较', '数组与链表的随机访问 O1 差异'] }
  const deck = { title: 't', slides: [{ narration: '开场' }, { narration: '收束总结' }] }
  const r = relatedContext({ previousLesson: prev, previousDeck: deck, nextLesson: next })
  assert.equal(r.tier, 'detailed')
  assert.ok(r.prompt.includes('收束'))
})

test('relatedContext: nothing to carry when previous deck missing', () => {
  const r = relatedContext({ previousLesson: { id: 'a', points: [] }, previousDeck: null, nextLesson: { id: 'b', points: [] } })
  assert.equal(r.tier, 'none')
  assert.equal(r.prompt, '')
})

test('relatedContext: distinct stages without vocabulary tie stay quiet', () => {
  const prev = { id: 's1-l1', points: ['Java 变量与类型'] }
  const next = { id: 's2-l4', points: ['TCP 三次握手'] }
  const deck = { title: 't', slides: [{ narration: 'ok' }] }
  const r = relatedContext({ previousLesson: prev, previousDeck: deck, nextLesson: next })
  assert.equal(r.tier, 'none')
  assert.equal(r.prompt, '')
})

test('generateLectureDeck: forward fromLessonId injects bridging text', async (t) => {
  const { dataDir } = await fixture(t)
  // Add l2 into the fixture's plan on disk so findLesson can locate it. The
  // fixture deliberately keeps l1 minimal; we extend it per-test rather than
  // grow the shared fixture and break old assertions about l2-not-existing.
  const stored = JSON.parse(await fs.readFile(path.join(dataDir, 'vue', 'plan.json'), 'utf8'))
  stored.stages[0].lessons.push({
    id: 'l2', title: 'Computed watch', status: 'todo',
    points: ['derived cache updating', 'watch persistence', 'watch triggers'],
  })
  await fs.writeFile(path.join(dataDir, 'vue', 'plan.json'), JSON.stringify(stored))

  await saveLecture(dataDir, deckInput())
  let captured = ''
  const ctx = {
    get(name) {
      if (name === 'llm') {
        return {
          async *stream(options) {
            captured = JSON.stringify(options.messages)
            yield { type: 'text-delta', text: JSON.stringify({ ...deckInput(), lessonId: 'l2', title: 'Computed watch' }) }
          },
        }
      }
      if (name === 'agentDefaultModel') return { currentSelection: () => ({ provider: 'p', model: 'm' }) }
      return null
    },
  }
  await generateLectureDeck(ctx, { dataDir }, { subject: 'vue', lessonId: 'l2', fromLessonId: 'l1' })
  assert.ok(captured.includes('上一节衔接'), 'bridging block must appear in the prompt')
})

test('generateLectureDeck acquires lock and writes planning progress before model resolution', async (t) => {
  const { dataDir } = await fixture(t)
  let releaseLlm
  const wait = new Promise((resolve) => { releaseLlm = resolve })
  const ctx = {
    get(name) {
      if (name === 'llm') {
        return {
          async *stream() {
            await wait
            yield { type: 'text-delta', text: JSON.stringify(deckInput()) }
          },
        }
      }
      if (name === 'agentDefaultModel') return { currentSelection: () => ({ provider: 'p', model: 'm' }) }
      return null
    },
  }
  const firstRun = generateLectureDeck(ctx, { dataDir }, { subject: 'vue', lessonId: 'l1' })
  await new Promise((resolve) => setTimeout(resolve, 25))
  const progress = await readLectureProgress(dataDir, 'vue', 'l1')
  assert.equal(progress?.phase, 'planning')
  await assert.rejects(
    () => generateLectureDeck(ctx, { dataDir }, { subject: 'vue', lessonId: 'l1' }),
    (error) => error?.status === 409,
  )
  releaseLlm()
  await firstRun
})

test('generateLectureDeck injects goal.baseline and research.json and hints slide.source', async (t) => {
  const { dataDir } = await fixture(t)
  const plan = await readPlan(dataDir, 'vue')
  plan.goal.baseline = {
    probedAt: '2026-12-09T00:00:00.000Z',
    method: 'probe',
    summary: 'Knows ref basics, confuses computed vs method.',
    held: ['ref reactivity'],
    gaps: ['computed caching vs method re-run'],
  }
  await savePlan(dataDir, plan)
  await saveResearch(dataDir, 'vue', {
    queries: ['vue computed caching'],
    findings: [{
      question: 'Why does computed cache?',
      title: 'Vue Computed Properties Guide',
      url: 'https://vuejs.org/guide/essentials/computed.html',
      note: 'Computed properties are cached based on their reactive dependencies.',
    }],
  })
  let captured = ''
  const ctx = {
    get(name) {
      if (name === 'llm') {
        return {
          async *stream(options) {
            captured = JSON.stringify(options.messages)
            yield { type: 'text-delta', text: JSON.stringify(deckInput()) }
          },
        }
      }
      if (name === 'agentDefaultModel') return { currentSelection: () => ({ provider: 'p', model: 'm' }) }
      return null
    },
  }
  await generateLectureDeck(ctx, { dataDir }, { subject: 'vue', lessonId: 'l1' })
  assert.ok(captured.includes('ref reactivity'), 'baseline held anchors must be injected')
  assert.ok(captured.includes('computed caching vs method re-run'), 'baseline gaps must be injected')
  assert.ok(captured.includes('Vue Computed Properties Guide'), 'research findings must be injected')
  assert.ok(captured.includes('slide.source') || captured.includes('source（'), 'prompt must instruct filling slide.source')
})

test('PLAY_ROUTE lowers initial mastery on missed or skipped practice and logs deduplicated mistake', async (t) => {
  const { dataDir } = await fixture(t)
  await saveLecture(dataDir, {
    subject: 'vue',
    lessonId: 'l1',
    title: 'Computed',
    slides: [{
      id: 's1',
      title: 'Cache check',
      covers: [1, 2],
      body: 'computed caches values.',
      narration: 'computed caches values.',
      practice: {
        question: 'computed 会缓存吗？',
        options: ['会', '不会'],
        answer: '会',
        explanation: '依赖不变时复用缓存。',
      },
    }],
  })
  const handler = createLecturePlayHandler({ dataDir })
  const callPlay = async (body) => {
    const state = { status: 0, body: '' }
    const req = {
      method: 'POST',
      async *[Symbol.asyncIterator]() { yield Buffer.from(JSON.stringify(body)) },
    }
    const res = {
      writeHead(status) { state.status = status },
      end(chunk) { state.body = chunk || '' },
    }
    await handler(req, res)
    return { status: state.status, json: JSON.parse(state.body) }
  }

  const first = await callPlay({
    subject: 'vue',
    lessonId: 'l1',
    pageIndex: 0,
    ratio: 1,
    practice: {
      question: 'computed 会缓存吗？',
      choice: '不会',
      answer: '会',
      skipped: false,
      correct: false,
    },
  })
  assert.equal(first.status, 200)
  assert.equal(first.json.changed, true)
  assert.equal(first.json.mistakeLogged, true)

  const plan = await readPlan(dataDir, 'vue')
  assert.equal(plan.stages[0].lessons[0].progress.review['1'].mastery, 0.35)
  assert.equal(plan.stages[0].lessons[0].progress.review['2'].mastery, 0.35)

  // Re-posting the same missed slide practice must not create duplicate mistake entries.
  const second = await callPlay({
    subject: 'vue',
    lessonId: 'l1',
    pageIndex: 0,
    ratio: 1,
    practice: {
      question: 'computed 会缓存吗？',
      choice: '不会',
      answer: '会',
      skipped: false,
      correct: false,
    },
  })
  assert.equal(second.status, 200)
  assert.equal(second.json.mistakeLogged, false)

  const mistakes = await readLogMistakes(dataDir, 'vue')
  assert.equal(mistakes.length, 1)
  assert.equal(mistakes[0].errorType, 'practice')
  assert.deepEqual(mistakes[0].points, [1, 2])
})

test('buildOverview marks lessons with saved lectures via hasLecture while ignoring progress files', async (t) => {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'lc-lecture-has-'))
  t.after(() => fs.rm(dataDir, { recursive: true, force: true }))
  const { plan } = normalizePlan('vue', {
    title: 'Has lecture fixture',
    goal: { summary: 'Learn computed', level: 'beginner', timeBudget: '1h/day', success: ['build'] },
    stages: [{
      id: 's1',
      title: 'Basics',
      lessons: [
        { id: 'l1', title: 'Computed', points: ['derived', 'cache', 'watch', 'persist'] },
        { id: 'l2', title: 'Watch', points: ['source', 'callback', 'flush', 'cleanup'] },
      ],
    }],
  })
  await savePlan(dataDir, plan)

  const base = await buildOverview({ dataDir }, 'vue')
  assert.equal(base.plan.stages[0].lessons[0].hasLecture, false)
  assert.equal(base.plan.stages[0].lessons[1].hasLecture, false)

  await saveLecture(dataDir, deckInput({ lessonId: 'l1' }))
  await writeLectureProgress(dataDir, { subject: 'vue', lessonId: 'l2', phase: 'writing', done: 1, total: 5 })

  const after = await buildOverview({ dataDir }, 'vue')
  assert.equal(after.plan.stages[0].lessons[0].hasLecture, true)
  assert.equal(after.plan.stages[0].lessons[1].hasLecture, false)
  assert.equal(after.current.lesson.hasLecture, true)
})
