/**
 * Quick note / mistake capture from the learning panel.
 *
 * The same appendLog + per-subject lock used by learn_note, so a write from
 * the panel and a write from the coach can never interleave. The panel form is
 * intentionally narrow: one short text, optional lesson/point association.
 *
 * @module dsh-learning-coach/panel-log
 */

import { guardRoute } from './route-access.js'
import {
  ERROR_TYPES,
  appendLog,
  assertLogKind,
  assertSubject,
  findLesson,
  readPlan,
  withLock,
} from './store.js'

export const PANEL_LOG_ROUTE = '/dsh-learning-coach/api/panel-log'
const MAX_BODY_BYTES = 16 * 1024
const MAX_TEXT = 4000

function send(response, status, body, extraHeaders = {}) {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    ...extraHeaders,
  })
  response.end(JSON.stringify(body))
}

async function readJson(request) {
  const chunks = []
  let size = 0
  for await (const chunk of request) {
    size += chunk.length
    if (size > MAX_BODY_BYTES) {
      const error = new Error('请求内容太大')
      error.status = 413
      throw error
    }
    chunks.push(chunk)
  }
  if (size === 0) return {}
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('not an object')
    return value
  } catch {
    const error = new Error('请求不是有效的 JSON')
    error.status = 400
    throw error
  }
}

export async function recordPanelLog(config, body) {
  const subject = assertSubject(body?.subject)
  const kind = assertLogKind(body?.kind)
  const text = typeof body?.text === 'string' ? body.text.trim() : ''
  if (!text) throw new Error('text 不能为空')
  if (text.length > MAX_TEXT) throw new Error(`text 不能超过 ${MAX_TEXT} 字`)
  const lessonId = typeof body?.lessonId === 'string' && body.lessonId.trim() !== ''
    ? body.lessonId.trim()
    : undefined
  return withLock(subject, async () => {
    const plan = await readPlan(config.dataDir, subject)
    if (!plan) throw new Error(`科目 "${subject}" 还没有计划；先 learn_plan_set`)
    let lesson = null
    if (lessonId) lesson = findLesson(plan, lessonId).lesson
    const structured = {}
    if (kind === 'mistake') {
      if (body.errorType !== undefined && body.errorType !== null && body.errorType !== '') {
        if (!ERROR_TYPES.includes(body.errorType)) {
          throw new Error(`errorType 必须是 ${ERROR_TYPES.join('/')} 之一`)
        }
        structured.errorType = body.errorType
      }
      if (Array.isArray(body.points) && body.points.length > 0) {
        if (!lesson) throw new Error('记录学习点时必须同时给 lessonId')
        const total = lesson.points?.length ?? 0
        const points = [...new Set(body.points.filter((n) => Number.isInteger(n)))]
        for (const point of points) {
          if (point < 1 || point > total) {
            throw new Error(`point ${point} 超出 ${lessonId} 的学习点范围 1-${total}`)
          }
        }
        structured.points = points.sort((a, b) => a - b)
      }
    }
    const entry = {
      event: kind,
      kind,
      lessonId,
      text,
      ...structured,
    }
    await appendLog(config.dataDir, subject, entry)
    return { ok: true, entry }
  })
}

export function createPanelLogHandler(config) {
  return async (request, response) => {
    if (request.method !== 'POST') {
      send(response, 405, { ok: false, error: 'Method not allowed' }, { allow: 'POST' })
      return
    }
    try {
      send(response, 200, await recordPanelLog(config, await readJson(request)))
    } catch (error) {
      const status = error?.status ?? (error instanceof Error && /还没有计划/.test(error.message) ? 409 : 400)
      send(response, status, { ok: false, error: error instanceof Error ? error.message : String(error) })
    }
  }
}

export function registerPanelLogRoute(ctx, config) {
  if (typeof ctx.inject !== 'function') return
  ctx.inject(['webServer', 'connection'], (host) => {
    host.effect(() => host.webServer.register({
      auth: 'required',
      kind: 'exact',
      path: PANEL_LOG_ROUTE,
      handler: guardRoute(host, createPanelLogHandler(config)),
    }))
  })
}
