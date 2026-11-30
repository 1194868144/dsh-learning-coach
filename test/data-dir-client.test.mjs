import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import vm from 'node:vm'

/**
 * Regression coverage for the settings "move learning data" form.
 *
 * Original defect: the three fetches in DataDirSettings had no timeout.
 * Saving dataDir restarts the plugin, and the webServer can swallow the
 * request without ever resolving or rejecting it. `submitting.current`
 * stayed true forever, so the migrate button remained disabled and the
 * form never became usable again.
 *
 * These tests drive the request helper directly with a fetch stub that
 * never settles. The helper must reject within its deadline, abort the
 * underlying request, and free the caller's finally-blocked busy flag.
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

test('client exports the data-dir request helper for regression tests', async () => {
  const exported = await loadClient()
  assert.equal(typeof exported.__dataDir?.request, 'function', '__dataDir.request must be exported')
})

test('a hanging data-dir request is aborted and rejects before the caller gives up', async () => {
  const exported = await loadClient()
  const request = exported.__dataDir.request

  let signalUsed = null
  let aborted = false
  // A server that accepts the request and never answers, exactly like the
  // plugin-restart window that froze the settings form.
  const hangingFetch = (_url, options = {}) => new Promise((_resolve, reject) => {
    signalUsed = options.signal ?? null
    if (options.signal) {
      options.signal.addEventListener('abort', () => {
        aborted = true
        const error = new Error('The operation was aborted')
        error.name = 'AbortError'
        reject(error)
      })
    }
  })

  let settled = false
  let busy = true
  const started = Date.now()
  const attempt = (async () => {
    try {
      await request(hangingFetch, { timeoutMs: 50 })
    } finally {
      // Mirror DataDirSettings.submit(): the busy flag only clears when
      // the request promise settles.
      busy = false
    }
    settled = true
  })()
  // Watchdog: without the fix the request never settles. Turn that hang into
  // a bounded assertion failure instead of a stuck test process.
  const watchdog = new Promise((_, reject) => {
    setTimeout(() => reject(new Error('request was never aborted: it hung past the watchdog')), 1000)
  })
  watchdog.catch(() => {}) // avoid unhandled rejection if the request wins
  await assert.rejects(
    Promise.race([attempt, watchdog]),
    (error) => error instanceof Error,
  )
  const elapsed = Date.now() - started
  assert.ok(signalUsed, 'the fetch must receive an abort signal')
  assert.ok(aborted, 'the hanging request must be aborted, not left pending')
  assert.equal(busy, false, 'the busy flag must be released')
  assert.ok(elapsed < 5000, `expected rejection near the 50ms deadline, took ${elapsed}ms`)
})

test('every data-dir caller goes through the abortable helper', async () => {
  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  const bareCalls = source.match(/fetch\(DATA_DIR_ROUTE/g) || []
  assert.equal(bareCalls.length, 0,
    `no raw fetch(DATA_DIR_ROUTE) may remain; found ${bareCalls.length}`)
})
