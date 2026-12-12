/**
 * Host admission on the plugin's HTTP routes.
 *
 * The marketplace added a disclosure to this plugin's catalog description
 * because its routes were reachable without DSH's access check. These tests
 * pin the fix: every route asks `connection.requestRejection` first, refuses
 * with the status it returns, and fails closed when the host has no usable
 * check.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { KNOWLEDGE_ROUTE, registerKnowledgeRoutes } from '../lib/knowledge.js'
import { DATA_DIR_ROUTE, registerDataDirRoute } from '../lib/data-dir.js'
import { OVERVIEW_ROUTE, registerOverviewRoute } from '../lib/overview.js'
import {
  LECTURE_ROUTE, PROGRESS_ROUTE, GENERATE_ROUTE, PLAY_ROUTE, MODEL_ROUTE,
  ASK_ROUTE, TTS_CONFIG_ROUTE, TTS_ROUTE, TTS_STREAM_ROUTE, registerLectureRoutes,
} from '../lib/lecture.js'
import { ROUTES_UNAVAILABLE, guardRoute, routeRejection } from '../lib/route-access.js'
import { PANEL_COMMAND_ROUTE, registerPanelCommandRoute } from '../lib/panel-command.js'

/** Minimal ServerResponse recorder: status, headers and body. */
function response() {
  const state = { status: 0, headers: {}, body: '' }
  return {
    state,
    writeHead(status, headers) { state.status = status; state.headers = headers },
    end(body) { state.body = body || '' },
  }
}

test('an admitted request reaches the handler untouched', async () => {
  const seen = []
  const host = { connection: { requestRejection: (request) => {
    seen.push(request)
    return undefined
  } } }
  const handler = guardRoute(host, (request, reply) => {
    reply.writeHead(200, { 'content-type': 'text/plain' })
    reply.end('ran')
    return 'handled'
  })
  const reply = response()
  const result = await handler({ method: 'GET', headers: { host: '127.0.0.1:60697' } }, reply)
  assert.equal(result, 'handled')
  assert.equal(reply.state.status, 200)
  assert.equal(reply.state.body, 'ran')
  assert.deepEqual(seen, [{ headers: { host: '127.0.0.1:60697' } }])
})

test('a rejected request never runs the handler', async () => {
  for (const rejection of [401, 403]) {
    let ran = false
    const host = { connection: { requestRejection: () => rejection } }
    const handler = guardRoute(host, () => { ran = true })
    const reply = response()
    await handler({ method: 'POST', headers: {} }, reply)
    assert.equal(ran, false)
    assert.equal(reply.state.status, rejection)
    assert.equal(reply.state.headers['cache-control'], 'no-store')
    assert.deepEqual(JSON.parse(reply.state.body), { ok: false, error: 'Unauthorized' })
  }
})

test('a host without the connection service fails closed', async () => {
  assert.equal(routeRejection({}, { headers: {} }), ROUTES_UNAVAILABLE)
  assert.equal(routeRejection({ connection: {} }, { headers: {} }), ROUTES_UNAVAILABLE)

  let ran = false
  const reply = response()
  await guardRoute({}, () => { ran = true })({ headers: {} }, reply)
  assert.equal(ran, false)
  assert.equal(reply.state.status, 503)
  assert.deepEqual(JSON.parse(reply.state.body), { ok: false, error: 'Route admission unavailable' })
})

test('a check that throws is a refusal, not an unhandled route error', async () => {
  const host = { connection: { requestRejection() { throw new Error('boom') } } }
  const reply = response()
  await guardRoute(host, () => assert.fail('handler must not run'))({ headers: {} }, reply)
  assert.equal(reply.state.status, 503)
})

test('every route this plugin registers is guarded', async () => {
  const routes = new Map()
  const host = {
    effect(run) { run() },
    webServer: { register(route) { routes.set(route.path, route) } },
    connection: { requestRejection: () => 403 },
  }
  const ctx = { inject(names, run) { run(host) } }
  const config = { dataDir: 'unused' }
  registerLectureRoutes(ctx, config)
  registerKnowledgeRoutes(ctx, config)
  registerOverviewRoute(ctx, config)
  registerDataDirRoute(ctx, config)
  registerPanelCommandRoute(ctx, config)

  const expected = [
    LECTURE_ROUTE, PROGRESS_ROUTE, GENERATE_ROUTE, PLAY_ROUTE, MODEL_ROUTE,
    ASK_ROUTE, TTS_CONFIG_ROUTE, TTS_ROUTE, TTS_STREAM_ROUTE,
    KNOWLEDGE_ROUTE, OVERVIEW_ROUTE, DATA_DIR_ROUTE, PANEL_COMMAND_ROUTE,
  ]
  assert.deepEqual([...routes.keys()].sort(), [...expected].sort())

  // Every one of them refuses before touching the data directory, so a data dir
  // that does not exist cannot turn a cross-site call into a 500.
  for (const [path, route] of routes) {
    const reply = response()
    await route.handler({ method: 'GET', headers: {} }, reply)
    assert.equal(reply.state.status, 403, path)
  }
})

test('routes stay unregistered when the host has a web server but no admission check', () => {
  const routes = []
  const host = { effect(run) { run() }, webServer: { register(route) { routes.push(route) } } }
  const ctx = {
    inject(names, run) {
      assert.deepEqual(names, ['webServer', 'connection'])
      // Cordis runs the callback only when every injected service is present.
      if (names.every((name) => name in host)) run(host)
    },
  }
  const config = { dataDir: 'unused' }
  registerLectureRoutes(ctx, config)
  registerKnowledgeRoutes(ctx, config)
  registerOverviewRoute(ctx, config)
  registerDataDirRoute(ctx, config)
  registerPanelCommandRoute(ctx, config)
  assert.deepEqual(routes, [])
})
