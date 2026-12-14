/**
 * Browser-facing settings for the learning data directory.
 *
 * The directory is persisted through DSH's config editor, never by rewriting
 * the profile YAML from plugin code. Moving data is deliberately conservative:
 * the old directory is copied (not renamed), an existing data directory is
 * only adopted after the learner confirms it, and a failed save leaves the old
 * data in place.
 *
 * @module dsh-learning-coach/data-dir
 */

import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { guardRoute } from './route-access.js'

export const DATA_DIR_ROUTE = '/dsh-learning-coach/api/settings/data-dir'
export const DEFAULT_DATA_DIR = path.join(os.homedir(), 'study', 'learning')

const MAX_BODY_BYTES = 16 * 1024
const activeCopies = new Set()

/** @param {string} target */
function copyKey(target) {
  return process.platform === 'win32' ? path.resolve(target).toLowerCase() : path.resolve(target)
}

/** @param {string} value */
export function expandHome(value) {
  if (value === '~') return os.homedir()
  if (value.startsWith('~/') || value.startsWith('~\\')) {
    return path.join(os.homedir(), value.slice(2))
  }
  return value
}

/** @param {string} value */
export function displayPath(value) {
  return process.platform === 'win32' ? value.replace(/\\/g, '/') : value
}

/** @param {string} left @param {string} right */
function samePath(left, right) {
  const a = path.resolve(left)
  const b = path.resolve(right)
  return process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b
}

/** @param {string} parent @param {string} child */
function isInside(parent, child) {
  const from = process.platform === 'win32' ? path.resolve(parent).toLowerCase() : path.resolve(parent)
  const to = process.platform === 'win32' ? path.resolve(child).toLowerCase() : path.resolve(child)
  const relative = path.relative(from, to)
  return relative !== '' && !relative.startsWith('..') && !path.isAbsolute(relative)
}

/**
 * Resolve and validate a user-entered data directory.
 * @param {unknown} value
 */
export function normalizeDataDir(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new DataDirError('学习数据位置不能为空')
  }
  let resolved
  try {
    resolved = path.resolve(expandHome(value.trim()))
  } catch {
    throw new DataDirError('这个路径无法解析，请填绝对路径')
  }
  const home = path.resolve(os.homedir())
  const root = path.parse(resolved).root
  if (samePath(resolved, root)) throw new DataDirError('不能把学习数据放在磁盘根目录')
  if (samePath(resolved, home)) throw new DataDirError('不能把学习数据直接放在用户主目录')
  return resolved
}

/**
 * An expected, user-facing failure carrying an HTTP status and extra fields.
 */
export class DataDirError extends Error {
  /** @param {string} message @param {number} status @param {Record<string, unknown>} details */
  constructor(message, status = 400, details = {}) {
    super(message)
    this.name = 'DataDirError'
    this.status = status
    this.details = details
  }
}

/** @param {string} dir */
async function inspectDir(dir) {
  let entries
  try {
    entries = await fs.readdir(dir, { withFileTypes: true })
  } catch (error) {
    if (error?.code === 'ENOENT') {
      return { exists: false, empty: true, entries: 0, subjects: [], files: 0 }
    }
    if (error?.code === 'ENOTDIR') {
      return { exists: true, empty: false, entries: 1, subjects: [], files: 1, kind: 'file' }
    }
    throw new DataDirError(`无法读取这个目录：${error instanceof Error ? error.message : String(error)}`, 400)
  }
  const subjects = []
  let files = 0
  for (const entry of entries) {
    if (!entry.isDirectory()) {
      files += 1
      continue
    }
    try {
      await fs.access(path.join(dir, entry.name, 'plan.json'))
      subjects.push(entry.name)
    } catch {
      // A directory without plan.json is not a subject; it still makes the
      // target non-empty, which the caller treats as unsafe to overwrite.
    }
  }
  return {
    exists: true,
    empty: entries.length === 0,
    entries: entries.length,
    subjects,
    files,
    kind: entries.length === 0 ? 'empty' : 'directory',
  }
}

/** @param {unknown} ctx */
function editorFor(ctx) {
  try {
    const entry = ctx?.fiber?.entry
    const editor = typeof ctx?.get === 'function' ? ctx.get('configEditor') : undefined
    if (!entry || !editor || typeof editor.edit !== 'function') return null
    return { entry, editor }
  } catch {
    return null
  }
}

/** @param {Record<string, unknown>} config */
export async function readDataDirStatus(ctx, config) {
  const current = path.resolve(config.dataDir)
  const info = await inspectDir(current)
  return {
    ok: true,
    current: displayPath(current),
    default: displayPath(DEFAULT_DATA_DIR),
    isDefault: samePath(current, DEFAULT_DATA_DIR),
    editable: editorFor(ctx) !== null,
    subjects: info.subjects,
    hasData: info.subjects.length > 0,
    exists: info.exists,
  }
}

/**
 * Validate an existing target or create it (including missing parents).
 *
 * Recursive mkdir on the target is deliberate: calling mkdir on its parent
 * separately fails with EPERM on Windows when the target is directly under a
 * drive root, for example E:\学习. The drive root exists but cannot be created.
 *
 * @param {string} target
 */
export async function prepareTargetDirectory(target) {
  const existing = await fs.stat(target).catch((error) => {
    if (error?.code === 'ENOENT') return null
    throw error
  })
  if (existing) {
    if (!existing.isDirectory()) throw new DataDirError('目标路径已经是一个文件，请换一个目录', 409)
    const left = await fs.readdir(target)
    if (left.length > 0) throw new DataDirError('目标目录在复制过程中变得非空，已停止，旧数据未改动', 409)
    return { existed: true }
  }
  await fs.mkdir(target, { recursive: true })
  return { existed: false }
}

/**
 * Copy a learning directory without its regenerable speech cache.
 * @param {string} source
 * @param {string} target
 */
async function copyLearningData(source, target) {
  const key = copyKey(target)
  if (activeCopies.has(key)) {
    throw new DataDirError('这个位置正在迁移，请稍候再试', 409, { code: 'BUSY', dataDir: displayPath(target) })
  }
  activeCopies.add(key)
  try {
    await prepareTargetDirectory(target)
    try {
      // Copy each top-level entry instead of copying `source` into `target`.
      // Node 24.21 (the runtime DSH ships) throws ERR_FS_CP_EEXIST when the
      // destination root already exists, even if it is empty and errorOnExist
      // is the only collision guard. Copying child by child keeps the guard
      // useful without tripping over the destination root we just validated.
      for (const entry of await fs.readdir(source)) {
        if (entry === '.tts-cache') continue
        await fs.cp(path.join(source, entry), path.join(target, entry), {
          recursive: true,
          force: false,
          errorOnExist: true,
          filter: (value) => path.basename(value) !== '.tts-cache',
        })
      }
      // A copied TTS key should keep its owner-only mode on POSIX systems.
      if (process.platform !== 'win32') {
        await fs.chmod(path.join(target, '.tts-config.json'), 0o600).catch(() => {})
      }
    } catch (error) {
      // The destination was empty before this attempt, so partial output is ours
      // to clean up. The old directory is never touched.
      await fs.rm(target, { recursive: true, force: true }).catch(() => {})
      throw error
    }
  } finally {
    activeCopies.delete(key)
  }
}

/**
 * Change the configured learning directory, optionally migrating existing data.
 * @param {object} ctx
 * @param {Record<string, unknown>} config
 * @param {{ dataDir?: unknown, adopt?: unknown, reset?: unknown }} body
 */
export async function changeDataDir(ctx, config, body) {
  const current = path.resolve(config.dataDir)
  const target = body?.reset === true
    ? path.resolve(DEFAULT_DATA_DIR)
    : normalizeDataDir(body?.dataDir)

  if (samePath(current, target)) {
    return { ok: true, unchanged: true, dataDir: displayPath(target) }
  }
  if (isInside(current, target) || isInside(target, current)) {
    throw new DataDirError('新位置不能放在当前学习目录里面，也不能包含当前学习目录', 400)
  }

  const editor = editorFor(ctx)
  if (!editor) {
    throw new DataDirError('当前运行方式不允许从面板保存设置；请编辑 profile 配置里的 dataDir', 409, { code: 'READ_ONLY' })
  }

  const targetInfo = await inspectDir(target)
  if (targetInfo.kind === 'file') {
    throw new DataDirError('目标路径已经是一个文件，请换一个目录', 409)
  }

  if (targetInfo.subjects.length > 0 && body?.adopt !== true) {
    return {
      ok: true,
      needsConfirmation: true,
      code: 'TARGET_HAS_DATA',
      dataDir: displayPath(target),
      subjects: targetInfo.subjects,
    }
  }

  if (targetInfo.subjects.length === 0 && targetInfo.exists && !targetInfo.empty) {
    throw new DataDirError('这个目录不是空的，但里面没有学习计划。请换一个空目录，或选择已有学习数据的目录。', 409, { code: 'TARGET_NOT_EMPTY' })
  }

  const sourceInfo = await inspectDir(current)
  let mode = 'create'
  if (targetInfo.subjects.length > 0) {
    mode = 'adopt'
  } else if (sourceInfo.exists && !sourceInfo.empty) {
    mode = 'copy'
    try {
      await copyLearningData(current, target)
    } catch (error) {
      if (error instanceof DataDirError) throw error
      throw new DataDirError(`复制学习数据失败，旧目录没有改动：${error instanceof Error ? error.message : String(error)}`, 500, {
        code: 'COPY_FAILED',
        dataDir: displayPath(target),
        previous: displayPath(current),
      })
    }
  } else {
    await fs.mkdir(target, { recursive: true })
  }

  try {
    await editor.editor.edit(editor.entry, (existing) => ({ ...existing, dataDir: target }))
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error)
    throw new DataDirError(`学习数据${mode === 'adopt' ? '位置' : '已复制到新位置，但保存设置失败'}：${detail}。旧目录仍然保留。`, 500, {
      code: 'SAVE_FAILED',
      dataDir: displayPath(target),
      previous: displayPath(current),
      copied: mode === 'copy',
      saved: false,
    })
  }

  return {
    ok: true,
    changed: true,
    mode,
    dataDir: displayPath(target),
    previous: displayPath(current),
  }
}

/** @param {import('node:http').IncomingMessage} request */
async function readJson(request) {
  const chunks = []
  let size = 0
  for await (const chunk of request) {
    size += chunk.length
    if (size > MAX_BODY_BYTES) throw new DataDirError('请求内容太大', 413)
    chunks.push(chunk)
  }
  if (size === 0) return {}
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('not an object')
    return value
  } catch {
    throw new DataDirError('请求不是有效的 JSON', 400)
  }
}

/** @param {import('node:http').ServerResponse} response */
function send(response, status, body) {
  const payload = JSON.stringify(body)
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  })
  response.end(payload)
}

/**
 * @param {object} ctx
 * @param {Record<string, unknown>} config
 */
export function createDataDirHandler(ctx, config) {
  return async (request, response) => {
    try {
      if (request.method === 'GET') {
        send(response, 200, await readDataDirStatus(ctx, config))
        return
      }
      if (request.method === 'POST') {
        send(response, 200, await changeDataDir(ctx, config, await readJson(request)))
        return
      }
      send(response, 405, { ok: false, error: 'Method not allowed' })
    } catch (error) {
      if (error instanceof DataDirError) {
        send(response, error.status, { ok: false, error: error.message, ...error.details })
        return
      }
      send(response, 500, { ok: false, error: error instanceof Error ? error.message : String(error) })
    }
  }
}

/**
 * Register the settings route once the host exposes a web server and the
 * Connection service that guards every request.
 */
export function registerDataDirRoute(ctx, config) {
  if (typeof ctx.inject !== 'function') return
  ctx.inject(['webServer', 'connection'], (host) => {
    host.effect(() => host.webServer.register({
      auth: 'required',
      kind: 'exact',
      path: DATA_DIR_ROUTE,
      handler: guardRoute(host, createDataDirHandler(ctx, config)),
    }))
  })
}
