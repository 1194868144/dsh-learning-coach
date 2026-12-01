import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import vm from 'node:vm'

/**
 * Regression coverage for the lecture-model settings card.
 *
 * Reported defect: the card showed the raw JS error
 * `Failed to execute 'json' on 'Response': Unexpected end of JSON input`.
 * ModelSettings called response.json() without a guard, so any non-JSON
 * answer (empty body, 404 page, proxy error) surfaced as that opaque
 * TypeError instead of "读取模型列表失败".
 *
 * The fix routes the two MODEL_ROUTE requests through readJsonResponse(),
 * which turns an unparseable body into a readable error.
 *
 * Second defect covered here: the server sends `errors` for every provider
 * whose model list could not be read, and the card never displayed it — the
 * panel looked empty with no hint why.
 */

async function loadClient() {
  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  let definition
  const context = {
    console,
    AbortController,
    setTimeout,
    clearTimeout,
    window: { __ModuleLoader__: { load(value) { definition = value } } },
  }
  vm.runInNewContext(source, context, { filename: 'client.js' })
  return definition.factory(() => ({ createElement: () => null }))
}

test('client exports the tolerant json response reader', async () => {
  const exported = await loadClient()
  assert.equal(typeof exported.__model?.readJsonResponse, 'function',
    '__model.readJsonResponse must be exported for regression tests')
})

test('an empty response body becomes a readable error, not a JSON parse TypeError', async () => {
  const exported = await loadClient()
  const readJsonResponse = exported.__model.readJsonResponse

  // Exactly what a missed route / killed request hands back: no body.
  const emptyResponse = {
    status: 404,
    ok: false,
    async text() { return '' },
    async json() { throw new SyntaxError("Unexpected end of JSON input") },
  }
  await assert.rejects(
    () => readJsonResponse(emptyResponse, '读取模型列表失败'),
    (error) => {
      assert.ok(!/Unexpected end of JSON input/.test(error.message),
        `raw parse error leaked: ${error.message}`)
      assert.match(error.message, /读取模型列表失败/)
      return true
    },
  )
})

test('a non-json body keeps the server status in the message', async () => {
  const exported = await loadClient()
  const readJsonResponse = exported.__model.readJsonResponse

  const htmlResponse = {
    status: 502,
    ok: false,
    async text() { return '<html><body>Bad Gateway</body></html>' },
    async json() { throw new SyntaxError("Unexpected token '<'") },
  }
  await assert.rejects(
    () => readJsonResponse(htmlResponse, '读取模型列表失败'),
    (error) => {
      assert.match(error.message, /502/)
      return true
    },
  )
})

test('a valid json body is returned as-is', async () => {
  const exported = await loadClient()
  const readJsonResponse = exported.__model.readJsonResponse

  const payload = { ok: true, providers: [{ id: 'p1', models: [{ id: 'm1' }] }], errors: [] }
  const goodResponse = {
    status: 200,
    ok: true,
    async text() { return JSON.stringify(payload) },
    async json() { return payload },
  }
  const body = await readJsonResponse(goodResponse, '读取模型列表失败')
  // Compare serialized form: the reader runs inside a vm realm, so a strict
  // deepEqual would fail on differing object prototypes rather than content.
  assert.equal(JSON.stringify(body), JSON.stringify(payload))
})

test('the model card surfaces per-provider catalog errors', async () => {
  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  // The server has always returned `errors`; before the fix nothing read it,
  // so an unreachable provider produced a silently empty picker.
  assert.match(source, /form\.errors/, 'ModelSettings must keep the server-reported errors')
  assert.match(source, /lectureModelProviderErrors/, 'the card must render those errors with a label')
})
