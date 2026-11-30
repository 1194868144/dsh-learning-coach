import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import {
  DataDirError,
  changeDataDir,
  createDataDirHandler,
  displayPath,
  normalizeDataDir,
  readDataDirStatus,
} from '../lib/data-dir.js'
import { normalizePlan, savePlan } from '../lib/store.js'

async function makePlan(dir, title = 'Data dir fixture') {
  const { plan } = normalizePlan('vue', {
    title,
    goal: { summary: 'Keep data movable', level: 'Beginner', timeBudget: '1h/day', success: ['finish'] },
    stages: [{ id: 's1', title: 'Basics', lessons: [{ id: 'l1', title: 'First lesson', points: ['a', 'b', 'c', 'd'] }] }],
  })
  await savePlan(dir, plan)
  return plan
}

function fakeEditor() {
  const calls = []
  return {
    calls,
    async edit(entry, change) {
      const next = change({}, {})
      calls.push({ entry, next })
      return next
    },
  }
}

function fakeContext(editor) {
  return {
    fiber: { entry: { options: { id: 'learning-coach', config: {} } } },
    get(name) { return name === 'configEditor' ? editor : undefined },
  }
}

async function tempDir(t, prefix) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), prefix))
  t.after(() => fs.rm(dir, { recursive: true, force: true }))
  return dir
}

test('normalizeDataDir expands ~ and rejects roots, home and empty values', () => {
  assert.equal(normalizeDataDir('~/lc-data'), path.resolve(path.join(os.homedir(), 'lc-data')))
  assert.throws(() => normalizeDataDir('  '), /不能为空/)
  assert.throws(() => normalizeDataDir(path.parse(os.homedir()).root), /根目录/)
  assert.throws(() => normalizeDataDir(os.homedir()), /主目录/)
})

test('changing dataDir copies plans and keys but skips the speech cache', async (t) => {
  const source = await tempDir(t, 'lc-data-source-')
  const parent = await tempDir(t, 'lc-data-target-')
  const target = path.join(parent, 'learning')
  await makePlan(source)
  await fs.writeFile(path.join(source, '.tts-config.json'), JSON.stringify({ apiKey: 'secret' }))
  await fs.mkdir(path.join(source, '.tts-cache'))
  await fs.writeFile(path.join(source, '.tts-cache', 'old.wav'), 'cache')
  await fs.mkdir(path.join(source, 'lectures'))
  await fs.writeFile(path.join(source, 'lectures', 'l1.json'), '{}')

  const editor = fakeEditor()
  const config = { dataDir: source }
  const result = await changeDataDir(fakeContext(editor), config, { dataDir: target })

  assert.equal(result.ok, true)
  assert.equal(result.mode, 'copy')
  assert.equal(result.dataDir, displayPath(target))
  assert.equal(editor.calls.length, 1)
  assert.equal(editor.calls[0].next.dataDir, target)
  await fs.access(path.join(target, 'vue', 'plan.json'))
  await fs.access(path.join(target, '.tts-config.json'))
  await fs.access(path.join(target, 'lectures', 'l1.json'))
  await assert.rejects(fs.access(path.join(target, '.tts-cache')))
  await fs.access(path.join(source, 'vue', 'plan.json'))
})

test('an existing data directory requires confirmation and is adopted without overwrite', async (t) => {
  const source = await tempDir(t, 'lc-data-source-')
  const target = await tempDir(t, 'lc-data-existing-')
  await makePlan(source, 'Source plan')
  await makePlan(target, 'Existing plan')

  const editor = fakeEditor()
  const ctx = fakeContext(editor)
  const config = { dataDir: source }
  const first = await changeDataDir(ctx, config, { dataDir: target })

  assert.equal(first.needsConfirmation, true)
  assert.deepEqual(first.subjects, ['vue'])
  assert.equal(editor.calls.length, 0)
  assert.equal(JSON.parse(await fs.readFile(path.join(target, 'vue', 'plan.json'), 'utf8')).title, 'Existing plan')

  const second = await changeDataDir(ctx, config, { dataDir: target, adopt: true })
  assert.equal(second.mode, 'adopt')
  assert.equal(editor.calls.length, 1)
  assert.equal(JSON.parse(await fs.readFile(path.join(target, 'vue', 'plan.json'), 'utf8')).title, 'Existing plan')
})

test('a non-empty directory without a plan is refused', async (t) => {
  const source = await tempDir(t, 'lc-data-source-')
  const target = await tempDir(t, 'lc-data-notes-')
  await makePlan(source)
  await fs.writeFile(path.join(target, 'notes.txt'), 'not learning data')

  const editor = fakeEditor()
  await assert.rejects(
    changeDataDir(fakeContext(editor), { dataDir: source }, { dataDir: target }),
    (error) => error instanceof DataDirError && error.details.code === 'TARGET_NOT_EMPTY',
  )
  assert.equal(editor.calls.length, 0)
})

test('nested targets and missing config editing are refused before copying', async (t) => {
  const source = await tempDir(t, 'lc-data-source-')
  await makePlan(source)

  await assert.rejects(
    changeDataDir(fakeContext(fakeEditor()), { dataDir: source }, { dataDir: path.join(source, 'nested') }),
    /不能放在当前学习目录里面/,
  )
  await assert.rejects(
    changeDataDir(fakeContext(null), { dataDir: source }, { dataDir: path.join(path.dirname(source), 'other') }),
    (error) => error instanceof DataDirError && error.details.code === 'READ_ONLY',
  )
})

test('status reports the current folder and editability', async (t) => {
  const source = await tempDir(t, 'lc-data-status-')
  await makePlan(source)
  const status = await readDataDirStatus(fakeContext(fakeEditor()), { dataDir: source })
  assert.equal(status.ok, true)
  assert.equal(status.current, displayPath(source))
  assert.equal(status.editable, true)
  assert.deepEqual(status.subjects, ['vue'])
})

function response() {
  return {
    status: null,
    body: '',
    writeHead(status) { this.status = status },
    end(body = '') { this.body += body },
    json() { return JSON.parse(this.body) },
  }
}

function request(method, body) {
  return {
    method,
    async *[Symbol.asyncIterator]() { if (body !== undefined) yield Buffer.from(body) },
  }
}

test('settings route is GET/POST only and returns JSON', async (t) => {
  const source = await tempDir(t, 'lc-data-route-')
  const parent = await tempDir(t, 'lc-data-route-target-')
  const target = path.join(parent, 'learning')
  await makePlan(source)
  const editor = fakeEditor()
  const handler = createDataDirHandler(fakeContext(editor), { dataDir: source })

  const getResponse = response()
  await handler(request('GET'), getResponse)
  assert.equal(getResponse.status, 200)
  assert.equal(getResponse.json().ok, true)

  const postResponse = response()
  await handler(request('POST', JSON.stringify({ dataDir: target })), postResponse)
  assert.equal(postResponse.status, 200)
  assert.equal(postResponse.json().mode, 'copy')
  assert.equal(editor.calls[0].next.dataDir, target)

  const putResponse = response()
  await handler(request('PUT'), putResponse)
  assert.equal(putResponse.status, 405)
})
