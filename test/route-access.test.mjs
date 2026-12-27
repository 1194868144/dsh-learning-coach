/**
 * Access control on the plugin's HTTP routes.
 *
 * DSH fences every registered route itself on 0.3 (`auth: 'required'` by
 * default, enforced by `webServer.authorize` before the handler) and publishes
 * `connection.admit` for that line; the 0.2 line published only
 * `connection.requestRejection`. These tests pin the split: a Host with `admit`
 * already decided and the guard must not re-run a hand-built verdict (doing so
 * is what turned the settings panel into "Route admission unavailable"), a 0.2
 * Host is asked directly, every route registers under an explicit required
 * fence, and a Host with no usable check fails closed instead of running
 * unguarded.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { KNOWLEDGE_ROUTE, registerKnowledgeRoutes } from '../lib/knowledge.js'
import { DATA_DIR_ROUTE, registerDataDirRoute } from '../lib/data-dir.js'
import { OVERVIEW_ROUTE, registerOverviewRoute } from '../lib/overview.js'
import {
  LECTURE_ROUTE, PROGRESS_ROUTE, GENERATE_ROUTE, PLAY_ROUTE, MODEL_ROUTE,
  ASK_ROUTE, TTS_CONFIG_ROUTE, TTS_ROUTE, TTS_STREAM_ROUTE, TTS_TEST_ROUTE, registerLectureRoutes,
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

test('a host that publishes connection.admit already fenced the request', async () => {
  // Re-running the verdict from an IncomingMessage is what refused real users on
  // DSH 0.3, so the guard must not consult `admit` at all when it exists.
  const host = { connection: { admit() { assert.fail('admit must not run twice') } } }
  const handler = guardRoute(host, (request, reply) => {
    reply.writeHead(200, { 'content-type': 'text/plain' })
    reply.end('ran')
    return 'handled'
  })
  const reply = response()
  const request = { method: 'GET', headers: { host: '127.0.0.1:50537' } }
  const result = await handler(request, reply)
  assert.equal(result, 'handled')
  assert.equal(reply.state.status, 200)
  assert.equal(reply.state.body, 'ran')
  assert.equal(routeRejection(host, request), undefined)
})

test('a 0.2 host is asked through requestRejection', async () => {
  const seen = []
  const allowed = {
    connection: {
      requestRejection(request) { seen.push(request); return undefined },
    },
  }
  const request = { method: 'GET', headers: { cookie: 'dsh-session=x' } }
  const reply = response()
  assert.equal(await guardRoute(allowed, () => 'handled')(request, reply), 'handled')
  assert.equal(reply.state.status, 0)
  assert.deepEqual(seen, [request])

  let ran = false
  const refusedReply = response()
  const refusedRequest = { method: 'POST', headers: {} }
  await guardRoute({ connection: { requestRejection: () => 403 } }, () => { ran = true })(refusedRequest, refusedReply)
  assert.equal(ran, false)
  assert.equal(refusedReply.state.status, 403)
  assert.equal(refusedReply.state.headers['cache-control'], 'no-store')
  assert.deepEqual(JSON.parse(refusedReply.state.body), { ok: false, error: 'Unauthorized' })
})

test('a host without any admission primitive fails closed', async () => {
  assert.equal(routeRejection(undefined, { headers: {} }), ROUTES_UNAVAILABLE)
  assert.equal(routeRejection({}, { headers: {} }), ROUTES_UNAVAILABLE)
  assert.equal(routeRejection({ connection: {} }, { headers: {} }), ROUTES_UNAVAILABLE)

  let ran = false
  const reply = response()
  await guardRoute({ connection: {} }, () => { ran = true })({ headers: {} }, reply)
  assert.equal(ran, false)
  assert.equal(reply.state.status, 503)
  assert.deepEqual(JSON.parse(reply.state.body), { ok: false, error: 'Route admission unavailable' })
})

test('a 0.2 check that throws is a refusal, not an unhandled route error', async () => {
  const reply = response()
  const host = { connection: { requestRejection() { throw new Error('boom') } } }
  await guardRoute(host, () => assert.fail('handler must not run'))({ headers: {} }, reply)
  assert.equal(reply.state.status, 503)
})

test('every route registers under an explicit required fence', async () => {
  const routes = new Map()
  const host = {
    effect(run) { run() },
    webServer: { register(route) { routes.set(route.path, route) } },
    // A Host whose fence cannot be re-checked here: the guard must fail closed.
    connection: {},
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
    ASK_ROUTE, TTS_CONFIG_ROUTE, TTS_ROUTE, TTS_STREAM_ROUTE, TTS_TEST_ROUTE,
    KNOWLEDGE_ROUTE, OVERVIEW_ROUTE, DATA_DIR_ROUTE, PANEL_COMMAND_ROUTE,
  ]
  assert.deepEqual([...routes.keys()].sort(), [...expected].sort())

  // The Web server's own fence stays on for every route, and the guard refuses
  // before touching the data directory, so a missing data dir cannot turn a
  // cross-site call into a 500.
  for (const [path, route] of routes) {
    assert.equal(route.auth, 'required', path)
    const reply = response()
    await route.handler({ method: 'GET', headers: {} }, reply)
    assert.equal(reply.state.status, 503, path)
  }
})

test('routes stay unregistered when the host has a web server but no connection service', () => {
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
