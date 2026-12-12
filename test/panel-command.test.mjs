/**
 * The one-shot classroom command channel.
 *
 * An agent turn could not open the panel, so "开始" left the user in the chat
 * while the classroom never appeared. The bridge is a single JSON file the tool
 * writes and the open page consumes. These tests pin the two properties that
 * make it safe: reading consumes exactly once, and a stale or corrupt command is
 * dropped instead of jumping the user into a class minutes later.
 */

import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import {
  PANEL_COMMAND_ROUTE,
  PANEL_COMMAND_TTL_MS,
  clearPanelCommand,
  createPanelCommandHandler,
  panelCommandPath,
  readAndConsumePanelCommand,
  registerPanelCommandRoute,
  writePanelCommand,
} from '../lib/panel-command.js'

async function dataDir(t, prefix = 'lc-panel-command-') {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), prefix))
  t.after(() => fs.rm(dir, { recursive: true, force: true }))
  return dir
}

function reply() {
  return {
    state: { status: null, headers: null, body: '' },
    writeHead(status, headers) {
      this.state.status = status
      this.state.headers = headers
    },
    end(body) {
      this.state.body = body || ''
    },
  }
}

test('a written command is read once and then gone', async (t) => {
  const dir = await dataDir(t)
  const written = await writePanelCommand(dir, { subject: 'typescript', lessonId: 's1-l1' })
  assert.equal(written.action, 'open-lecture')
  assert.equal(written.subject, 'typescript')
  assert.equal(written.lessonId, 's1-l1')
  assert.equal(typeof written.id, 'string')

  const first = await readAndConsumePanelCommand(dir)
  assert.equal(first.id, written.id)
  assert.equal(first.lessonId, 's1-l1')

  // Reading is consuming: a second poller cannot replay the same jump.
  assert.equal(await readAndConsumePanelCommand(dir), null)
  await assert.rejects(fs.readFile(panelCommandPath(dir), 'utf8'), { code: 'ENOENT' })
})

test('a command nobody picked up expires instead of firing later', async (t) => {
  const dir = await dataDir(t)
  const written = await writePanelCommand(dir, { subject: 'typescript', lessonId: 's1-l1' })
  const later = Date.parse(written.createdAt) + PANEL_COMMAND_TTL_MS + 1000
  assert.equal(await readAndConsumePanelCommand(dir, later), null)
  // The stale command is dropped, so the next poll does not see it either.
  assert.equal(await readAndConsumePanelCommand(dir), null)
})

test('a corrupt or foreign command file is dropped quietly', async (t) => {
  const dir = await dataDir(t)
  await fs.writeFile(panelCommandPath(dir), '{ not json', 'utf8')
  assert.equal(await readAndConsumePanelCommand(dir), null)

  await fs.writeFile(panelCommandPath(dir), JSON.stringify({ action: 'self-destruct' }), 'utf8')
  assert.equal(await readAndConsumePanelCommand(dir), null)

  await fs.writeFile(panelCommandPath(dir), JSON.stringify({ action: 'open-lecture', createdAt: 'nope' }), 'utf8')
  assert.equal(await readAndConsumePanelCommand(dir), null)
})

test('writing leaves no temporary file behind', async (t) => {
  const dir = await dataDir(t)
  await writePanelCommand(dir, { subject: 'typescript', lessonId: 's1-l1' })
  const entries = await fs.readdir(dir)
  assert.deepEqual(entries, ['.panel-command.json'])
})

test('clearing drops a command the caller decided not to use', async (t) => {
  const dir = await dataDir(t)
  await writePanelCommand(dir, { subject: 'typescript', lessonId: 's1-l1' })
  await clearPanelCommand(dir)
  assert.equal(await readAndConsumePanelCommand(dir), null)
})

test('the polling route hands over the command and answers 405 for anything else', async (t) => {
  const dir = await dataDir(t)
  const handler = createPanelCommandHandler({ dataDir: dir })

  const idle = reply()
  await handler({ method: 'GET', headers: {} }, idle)
  assert.equal(idle.state.status, 200)
  assert.deepEqual(JSON.parse(idle.state.body), { ok: true, command: null })

  await writePanelCommand(dir, { subject: 'typescript', lessonId: 's2-l3' })
  const loaded = reply()
  await handler({ method: 'GET', headers: {} }, loaded)
  const body = JSON.parse(loaded.state.body)
  assert.equal(body.ok, true)
  assert.equal(body.command.lessonId, 's2-l3')
  assert.equal(loaded.state.headers['cache-control'], 'no-store')

  const refused = reply()
  await handler({ method: 'POST', headers: {} }, refused)
  assert.equal(refused.state.status, 405)
  assert.equal(refused.state.headers.allow, 'GET')
})

test('the route is registered as an exact path once the host has both services', () => {
  const routes = []
  const host = {
    effect(run) { run() },
    connection: { requestRejection: () => undefined },
    webServer: { register(route) { routes.push(route) } },
  }
  const ctx = { inject(names, run) { run(host) } }
  registerPanelCommandRoute(ctx, { dataDir: 'unused' })
  assert.equal(routes.length, 1)
  assert.equal(routes[0].kind, 'exact')
  assert.equal(routes[0].path, PANEL_COMMAND_ROUTE)
})
