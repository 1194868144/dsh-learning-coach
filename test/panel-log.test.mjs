import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import { PANEL_LOG_ROUTE, createPanelLogHandler, registerPanelLogRoute } from '../lib/panel-log.js'
import { normalizePlan, savePlan, logPath } from '../lib/store.js'

async function fixture(t) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'lc-panel-log-'))
  t.after(() => fs.rm(dir, { recursive: true, force: true }))
  const { plan } = normalizePlan('vue', {
    title: 'Panel log fixture',
    goal: { summary: 'Keep notes', level: 'Beginner', timeBudget: '1h/day', success: ['finish'] },
    stages: [{ id: 's1', title: 'Basics', lessons: [
      { id: 'l1', title: 'First lesson', points: ['a', 'b', 'c', 'd'] },
    ] }],
  })
  await savePlan(dir, plan)
  return { dir, plan }
}

function request(method, body) {
  const chunks = body === undefined ? [] : [Buffer.from(typeof body === 'string' ? body : JSON.stringify(body))]
  return {
    method,
    headers: {},
    async *[Symbol.asyncIterator]() {
      for (const chunk of chunks) yield chunk
    },
  }
}

function reply() {
  return {
    status: null,
    headers: null,
    body: '',
    writeHead(status, headers) { this.status = status; this.headers = headers },
    end(body = '') { this.body += body },
    json() { return JSON.parse(this.body) },
  }
}

test('panel quick log appends notes and mistakes with lesson and point associations', async (t) => {
  const { dir } = await fixture(t)
  const handler = createPanelLogHandler({ dataDir: dir })

  const note = reply()
  await handler(request('POST', { subject: 'vue', kind: 'note', text: '  router 的 history 模式  ', lessonId: 'l1' }), note)
  assert.equal(note.status, 200)
  assert.equal(note.json().ok, true)
  assert.equal(note.json().entry.text, 'router 的 history 模式')
  assert.equal(note.json().entry.lessonId, 'l1')
  assert.equal(note.headers['cache-control'], 'no-store')

  const mistake = reply()
  await handler(request('POST', {
    subject: 'vue', kind: 'mistake', text: '以为 v-if 会保留组件状态', lessonId: 'l1',
    points: [2, 2, 1], errorType: 'concept',
  }), mistake)
  assert.equal(mistake.status, 200)
  assert.deepEqual(mistake.json().entry.points, [1, 2])
  assert.equal(mistake.json().entry.errorType, 'concept')

  const lines = (await fs.readFile(logPath(dir, 'vue'), 'utf8')).trim().split('\n').map((line) => JSON.parse(line))
  assert.equal(lines.length, 2)
  assert.equal(lines[0].event, 'note')
  assert.equal(lines[1].event, 'mistake')
  assert.deepEqual(lines[1].points, [1, 2])
})

test('panel quick log rejects bad input and only allows POST', async (t) => {
  const { dir } = await fixture(t)
  const handler = createPanelLogHandler({ dataDir: dir })

  for (const [body, expected] of [
    [{ subject: 'vue', kind: 'note', text: '   ' }, 400],
    [{ subject: 'vue', kind: 'wrong', text: 'x' }, 400],
    [{ subject: 'vue', kind: 'mistake', text: 'x', lessonId: 'l1', points: [9] }, 400],
    [{ subject: 'vue', kind: 'mistake', text: 'x', points: [1] }, 400],
    ['{ not json', 400],
  ]) {
    const response = reply()
    await handler(request('POST', body), response)
    assert.equal(response.status, expected, JSON.stringify(body))
    assert.equal(response.json().ok, false)
  }

  const wrongMethod = reply()
  await handler(request('GET'), wrongMethod)
  assert.equal(wrongMethod.status, 405)
  assert.equal(wrongMethod.headers.allow, 'POST')
})

test('panel quick log returns a conflict when the subject has no plan', async (t) => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'lc-panel-log-empty-'))
  t.after(() => fs.rm(dir, { recursive: true, force: true }))
  const handler = createPanelLogHandler({ dataDir: dir })
  const response = reply()
  await handler(request('POST', { subject: 'vue', kind: 'note', text: 'x' }), response)
  assert.equal(response.status, 409)
  assert.match(response.json().error, /还没有计划/)
})

test('panel quick log registers as an exact authenticated route', () => {
  const routes = []
  const host = {
    effect(run) { run() },
    connection: { admit: () => ({ peer: {} }) },
    webServer: { register(route) { routes.push(route) } },
  }
  const ctx = { inject(names, run) { run(host) } }
  registerPanelLogRoute(ctx, { dataDir: 'unused' })
  assert.equal(routes.length, 1)
  assert.equal(routes[0].kind, 'exact')
  assert.equal(routes[0].path, PANEL_LOG_ROUTE)
  assert.equal(routes[0].auth, 'required')
})

test('notes page renders the quick log form and refreshes after a save', async () => {
  const source = await fs.readFile(new URL('../lib/client/pages/notes.js', import.meta.url), 'utf8')
  assert.match(source, /PANEL_LOG_ROUTE/)
  assert.match(source, /dlc-quickLogForm/)
  assert.match(source, /onRefresh/)
  assert.match(source, /points: \[currentPoint\]/)
})
