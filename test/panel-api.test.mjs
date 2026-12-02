import assert from 'node:assert/strict'
import test from 'node:test'

import { createPanelApi, jsonHeaders } from '../lib/panel-api.js'

function fakeFetch(routes) {
  const calls = []
  const fetchImpl = async (url, init = {}) => {
    calls.push({ url, init })
    const handler = routes.find((r) => url.startsWith(r.match))
    if (!handler) {
      return { ok: false, status: 404, async json() { return { ok: false, error: 'not found' } } }
    }
    const body = typeof handler.body === 'function' ? handler.body(url, init) : handler.body
    return {
      ok: handler.status ? handler.status < 400 : true,
      status: handler.status ?? 200,
      async json() { return body },
      async text() { return typeof body === 'string' ? body : JSON.stringify(body) },
    }
  }
  return { fetchImpl, calls }
}

test('jsonHeaders carries accept+credentials+optional body content-type', () => {
  assert.deepEqual(jsonHeaders(), { accept: 'application/json' })
  assert.deepEqual(jsonHeaders({ body: {} }), { accept: 'application/json', 'content-type': 'application/json' })
})

test('get returns parsed JSON and throws on non-ok', async () => {
  const { fetchImpl, calls } = fakeFetch([
    { match: '/dsh-learning-coach/api/overview', body: { ok: true, subject: 'vue', data: { subject: 'vue' } } },
    { match: '/dsh-learning-coach/api/bad', status: 500, body: { ok: false, error: 'boom' } },
  ])
  const api = createPanelApi({ fetchImpl })
  const good = await api.get('/dsh-learning-coach/api/overview')
  assert.equal(good.subject, 'vue')
  assert.equal(calls[0].init.credentials, 'same-origin')
  await assert.rejects(api.get('/dsh-learning-coach/api/bad'), /boom/)
})

test('post serializes JSON body and sends content-type', async () => {
  const { fetchImpl, calls } = fakeFetch([
    { match: '/dsh-learning-coach/api/progress', body: { ok: true } },
  ])
  const api = createPanelApi({ fetchImpl })
  await api.post('/dsh-learning-coach/api/progress', { lessonId: 'l1', point: 3 })
  assert.equal(calls[0].init.method, 'POST')
  assert.equal(calls[0].init.headers['content-type'], 'application/json')
  assert.equal(calls[0].init.body, '{"lessonId":"l1","point":3}')
})

test('dedicated endpoint helpers keep the panel call-sites one-liners', async () => {
  const { fetchImpl } = fakeFetch([
    { match: '/dsh-learning-coach/api/overview', body: { ok: true, subject: 'vue' } },
    { match: '/dsh-learning-coach/api/knowledge', body: { ok: true, subject: 'vue' } },
    { match: '/dsh-learning-coach/api/lecture/progress', body: { ok: true } },
  ])
  const api = createPanelApi({ fetchImpl })
  assert.equal((await api.overview('vue')).subject, 'vue')
  assert.equal((await api.knowledge('vue')).subject, 'vue')
  await api.progress({ subject: 'vue', lessonId: 'l1', point: 1, mastered: true })
})
