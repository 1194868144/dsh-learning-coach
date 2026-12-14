/**
 * One-shot classroom commands: host writes, the open panel consumes.
 *
 * An agent turn cannot move the user's UI. No tool, route, or event lets the
 * coach switch the side panel, so "开始" used to leave the user reading a chat
 * while the classroom never opened. This module is the smallest bridge that
 * closes it: a tool writes one command, the client module polls for it, and
 * reading the command deletes it, so it is acted on exactly once.
 *
 * Deliberately narrow: one action (`open-lecture`), a 120s lifetime, and no
 * queue. A command nobody picked up is stale, not a backlog.
 *
 * @module dsh-learning-coach/panel-command
 */

import { randomBytes } from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'

import { guardRoute } from './route-access.js'
import { withLock, writeFileAtomic } from './store.js'

export const PANEL_COMMAND_ROUTE = '/dsh-learning-coach/api/panel-command'
/** A command that nobody consumed within this window is stale. */
export const PANEL_COMMAND_TTL_MS = 120_000

/** Resident beside the other per-install settings, not inside a subject. */
export function panelCommandPath(dataDir) {
  return path.join(path.resolve(String(dataDir)), '.panel-command.json')
}

/**
 * Write the command the panel will pick up on its next poll.
 * @param {string} dataDir
 * @param {{subject: string, lessonId?: string, action?: string}} input
 */
export async function writePanelCommand(dataDir, { subject, lessonId, action = 'open-lecture' }) {
  const command = {
    id: randomBytes(8).toString('hex'),
    action,
    subject,
    lessonId: lessonId || null,
    createdAt: new Date().toISOString(),
  }
  const dir = path.resolve(String(dataDir))
  await fs.mkdir(dir, { recursive: true })
  await writeFileAtomic(panelCommandPath(dir), `${JSON.stringify(command, null, 2)}\n`)
  return command
}

/** Drop whatever is pending (used when the caller decides not to act on it). */
export async function clearPanelCommand(dataDir) {
  await fs.rm(panelCommandPath(dataDir), { force: true }).catch(() => {})
}

/**
 * Read the pending command and delete it in the same step.
 *
 * Reading is consuming: two windows polling at the same moment would otherwise
 * both switch and the second one would jump on top of the first. Unreadable or
 * expired commands are dropped instead of thrown, so a corrupt file cannot
 * wedge the panel.
 *
 * @param {string} dataDir
 * @param {number} [now]
 * @returns {Promise<object | null>}
 */
export async function readAndConsumePanelCommand(dataDir, now = Date.now()) {
  const file = panelCommandPath(dataDir)
  let raw
  try {
    raw = await fs.readFile(file, 'utf8')
  } catch (error) {
    if (error?.code === 'ENOENT') return null
    throw error
  }
  await fs.rm(file, { force: true }).catch(() => {})
  let command
  try {
    command = JSON.parse(raw)
  } catch {
    return null
  }
  if (!command || typeof command !== 'object' || command.action !== 'open-lecture') return null
  const createdAt = Date.parse(command.createdAt)
  if (!Number.isFinite(createdAt) || now - createdAt > PANEL_COMMAND_TTL_MS) return null
  return command
}

function send(response, status, body, extraHeaders = {}) {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    ...extraHeaders,
  })
  response.end(body === undefined ? '' : JSON.stringify(body))
}

export function createPanelCommandHandler(config) {
  return async (request, response) => {
    if (request.method !== 'GET') {
      send(response, 405, { ok: false, error: 'Method not allowed' }, { allow: 'GET' })
      return
    }
    try {
      const command = await withLock('panel-command', () => readAndConsumePanelCommand(config.dataDir))
      send(response, 200, { ok: true, command })
    } catch (error) {
      send(response, 400, { ok: false, error: error instanceof Error ? error.message : String(error) })
    }
  }
}

/**
 * Register the polling route once the host exposes a web server and the
 * Connection service that guards every request.
 */
export function registerPanelCommandRoute(ctx, config) {
  if (typeof ctx.inject !== 'function') return
  ctx.inject(['webServer', 'connection'], (host) => {
    host.effect(() => host.webServer.register({
      auth: 'required',
      kind: 'exact',
      path: PANEL_COMMAND_ROUTE,
      handler: guardRoute(host, createPanelCommandHandler(config)),
    }))
  })
}
