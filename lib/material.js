/**
 * User-owned study materials for `dsh-learning-coach`.
 *
 * Importing is deliberately local and model-free: the file is parsed, indexed
 * and stored under the subject directory. Text only reaches a model when the
 * learner explicitly searches or reads a small bounded window, and every such
 * window is charged against a per-lesson context budget.
 *
 * On-disk layout:
 *   <subject>/materials/<materialId>/meta.json
 *   <subject>/materials/<materialId>/content.json
 *   <subject>/materials/<materialId>/source.<ext>
 *   <subject>/materials/.contexts.json
 */

import { createHash } from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'

import { DOMParser } from '@xmldom/xmldom'
import { unzipSync } from 'fflate'

import { assertSubject, subjectDir, withLock } from './store.js'
import { guardRoute } from './route-access.js'

export const MATERIAL_ROUTE = '/dsh-learning-coach/api/material'
export const MAX_MATERIAL_BYTES = 25 * 1024 * 1024
export const MATERIAL_BUDGET = 6000
export const MATERIAL_CONTEXT_TTL_MS = 30 * 60 * 1000
export const MATERIAL_ROLLING_WINDOW_MS = 10 * 60 * 1000
export const MATERIAL_ROLLING_BUDGET = 12000
export const MATERIAL_SEARCH_MAX_HITS = 8
export const MATERIAL_SEARCH_DEFAULT_HITS = 5
export const MATERIAL_SNIPPET_CHARS = 160
export const MATERIAL_READ_DEFAULT_CHARS = 1200
export const MATERIAL_READ_MAX_CHARS = 2000
export const MATERIAL_TABLE_DEFAULT_CHARS = 1500
export const MATERIAL_TABLE_DEFAULT_ROWS = 20
export const MATERIAL_TABLE_MAX_ROWS = 50
export const MATERIAL_CITATION_MAX_QUOTE = 240
export const MATERIAL_CITATION_MAX_PER_SLIDE = 3
export const MATERIAL_FORMATS = new Set(['markdown', 'docx', 'pdf'])

const MATERIAL_ID_RE = /^m-[a-f0-9]{16}$/
const CONTEXT_ID_RE = /^c-[a-z0-9-]{6,80}$/
const MAX_DOCUMENT_CHARS = 4_000_000
const MAX_PDF_PAGES = 1000
const MAX_DOCX_XML_CHARS = 30_000_000
const MAX_STORED_CONTEXTS = 40
const MAX_WARNINGS = 80

/** An error whose `status` is safe to forward to a local HTTP caller. */
function materialError(message, status = 400) {
  const error = new Error(message)
  error.status = status
  return error
}

function nowMs(options) {
  return Number.isFinite(options?.now) ? options.now : Date.now()
}

function sha256(value) {
  return createHash('sha256').update(value).digest('hex')
}

function materialIdFor(buffer) {
  return `m-${sha256(buffer).slice(0, 16)}`
}

function assertMaterialId(value) {
  if (typeof value !== 'string' || !MATERIAL_ID_RE.test(value)) {
    throw materialError('materialId 格式不正确')
  }
  return value
}

function materialsDir(dataDir, subject) {
  return path.join(subjectDir(dataDir, subject), 'materials')
}

function materialDir(dataDir, subject, materialId) {
  return path.join(materialsDir(dataDir, subject), assertMaterialId(materialId))
}

function contextsPath(dataDir, subject) {
  return path.join(materialsDir(dataDir, subject), '.contexts.json')
}

function lockKey(subject) {
  return `materials:${subject}`
}

async function readJsonFile(file, fallback = null) {
  let raw
  try {
    raw = await fs.readFile(file, 'utf8')
  } catch (error) {
    if (error?.code === 'ENOENT') return fallback
    throw error
  }
  return JSON.parse(raw)
}

async function writeJsonAtomic(file, value, mode = 0o600) {
  await fs.mkdir(path.dirname(file), { recursive: true })
  const temporary = `${file}.tmp-${process.pid}-${Date.now()}-${Math.random().toString(16).slice(2)}`
  await fs.writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`, { encoding: 'utf8', mode })
  await fs.rename(temporary, file)
}

async function readMeta(dataDir, subject, materialId) {
  const file = path.join(materialDir(dataDir, subject, materialId), 'meta.json')
  let meta
  try {
    meta = await readJsonFile(file)
  } catch (error) {
    throw materialError(`资料 ${materialId} 的元数据损坏：${error instanceof Error ? error.message : String(error)}`)
  }
  if (!meta || meta.id !== materialId) throw materialError(`找不到资料 ${materialId}`, 404)
  return meta
}

async function readContent(dataDir, subject, materialId) {
  const file = path.join(materialDir(dataDir, subject, materialId), 'content.json')
  let content
  try {
    content = await readJsonFile(file)
  } catch (error) {
    throw materialError(`资料 ${materialId} 的正文索引损坏：${error instanceof Error ? error.message : String(error)}`)
  }
  if (!content || !Array.isArray(content.units)) throw materialError(`资料 ${materialId} 的正文索引损坏`)
  return content
}

/** Metadata safe to show in the panel and to return from list/outline. */
function publicMaterial(meta) {
  return {
    id: meta.id,
    name: meta.name,
    format: meta.format,
    size: meta.size,
    sha256: meta.sha256,
    createdAt: meta.createdAt,
    unitCount: meta.unitCount,
    citableCount: meta.citableCount,
    pageCount: meta.pageCount ?? null,
    warnings: Array.isArray(meta.warnings) ? meta.warnings : [],
  }
}

/**
 * List a subject's materials without ever reading or returning their text.
 * @returns {Promise<object[]>}
 */
export async function listMaterials(dataDir, subject) {
  const dir = materialsDir(dataDir, assertSubject(subject))
  let entries
  try {
    entries = await fs.readdir(dir, { withFileTypes: true })
  } catch (error) {
    if (error?.code === 'ENOENT') return []
    throw error
  }
  const materials = []
  for (const entry of entries) {
    if (!entry.isDirectory() || !MATERIAL_ID_RE.test(entry.name)) continue
    try {
      materials.push(publicMaterial(await readMeta(dataDir, subject, entry.name)))
    } catch {
      // A half-written directory from a crash is not a material; leave it
      // visible on disk instead of making the whole list unusable.
    }
  }
  return materials.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)) || a.id.localeCompare(b.id))
}

/** Metadata plus the citable outline (still no unit text). */
export async function outlineMaterial(dataDir, subject, materialId) {
  const meta = await readMeta(dataDir, subject, assertMaterialId(materialId))
  const content = await readContent(dataDir, subject, materialId)
  return {
    material: publicMaterial(meta),
    outline: content.outline,
    units: content.units.map((unit) => ({
      id: unit.id,
      order: unit.order,
      kind: unit.kind,
      label: unit.label,
      chapter: unit.chapter || '',
      page: unit.page ?? null,
      citable: unit.citable === true,
      reviewReason: unit.reviewReason || '',
      chars: unit.text.length,
    })),
  }
}

/* ------------------------------------------------------------------ */
/* Context budget                                                     */
/* ------------------------------------------------------------------ */

function emptyContextState() {
  return { version: 1, contexts: [], spending: [] }
}

function pruneContexts(state, now) {
  if (!Array.isArray(state.spending)) state.spending = []
  if (!Array.isArray(state.contexts)) state.contexts = []
  state.spending = state.spending.filter((item) => Number.isFinite(item?.at) && item.at > now - MATERIAL_ROLLING_WINDOW_MS)
  for (const ctx of state.contexts) {
    if (!ctx.closedAt && Number.isFinite(ctx.expiresAt) && ctx.expiresAt <= now) {
      ctx.closedAt = now
      ctx.closeReason = 'expired'
    }
  }
  // Keep closed history small: list views only need recent context ids.
  const active = state.contexts.filter((ctx) => !ctx.closedAt)
  const closed = state.contexts
    .filter((ctx) => ctx.closedAt)
    .sort((a, b) => (b.closedAt ?? 0) - (a.closedAt ?? 0))
    .slice(0, MAX_STORED_CONTEXTS)
  state.contexts = [...active, ...closed]
}

function spentInWindow(state, now) {
  return state.spending
    .filter((item) => item.at > now - MATERIAL_ROLLING_WINDOW_MS)
    .reduce((sum, item) => sum + (Number(item.chars) || 0), 0)
}

function contextView(ctx, state, now) {
  const remainingWindow = Math.max(0, MATERIAL_ROLLING_BUDGET - spentInWindow(state, now))
  const remainingContext = Math.max(0, ctx.budgetChars - ctx.usedChars)
  const remainingChars = Math.min(remainingContext, remainingWindow)
  return {
    contextId: ctx.id,
    budgetChars: ctx.budgetChars,
    usedChars: ctx.usedChars,
    remainingChars,
    exhausted: remainingChars <= 0,
    windowRemainingChars: remainingWindow,
    expiresAt: new Date(ctx.expiresAt).toISOString(),
  }
}

function requireOpenContext(state, contextId, now) {
  if (typeof contextId !== 'string' || !CONTEXT_ID_RE.test(contextId)) {
    throw materialError('缺少有效的资料上下文；先调用 learn_material action:"begin"')
  }
  const ctx = state.contexts.find((item) => item.id === contextId)
  if (!ctx) throw materialError('找不到这次资料上下文；重新调用 learn_material action:"begin"')
  if (ctx.closedAt) throw materialError('这次资料上下文已关闭（讲义已保存或超时）；重新生成时请先 begin 一个新上下文')
  if (ctx.expiresAt <= now) {
    ctx.closedAt = now
    ctx.closeReason = 'expired'
    throw materialError('这次资料上下文已过期；请先 begin 一个新上下文')
  }
  return ctx
}

function chargeContext(state, ctx, chars, now) {
  const amount = Math.max(0, Math.floor(chars))
  if (amount <= 0) return
  ctx.usedChars += amount
  state.spending.push({ at: now, chars: amount })
}

/**
 * Start (or reuse) the single live material-reading context of a subject.
 * Repeating begin never resets a budget: only saving a deck or expiry closes
 * it. Used by both the model tool and the lecture generator.
 */
export async function beginMaterialContext(dataDir, subject, options = {}) {
  const cleanSubject = assertSubject(subject)
  const lessonId = typeof options.lessonId === 'string' ? options.lessonId.trim().slice(0, 64) : ''
  return withLock(lockKey(cleanSubject), async () => {
    const file = contextsPath(dataDir, cleanSubject)
    const state = await readJsonFile(file, emptyContextState())
    const now = nowMs(options)
    pruneContexts(state, now)
    const active = state.contexts.find((ctx) => !ctx.closedAt && ctx.expiresAt > now)
    if (active) {
      return { reused: true, ...contextView(active, state, now) }
    }
    const ctx = {
      id: `c-${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      lessonId,
      createdAt: now,
      expiresAt: now + MATERIAL_CONTEXT_TTL_MS,
      closedAt: null,
      closeReason: '',
      budgetChars: MATERIAL_BUDGET,
      usedChars: 0,
    }
    state.contexts.push(ctx)
    await writeJsonAtomic(file, state)
    return { reused: false, ...contextView(ctx, state, now) }
  })
}

/** Close a context (idempotent). New material reads then need a fresh begin. */
export async function closeMaterialContext(dataDir, subject, contextId, reason = 'finished', options = {}) {
  if (typeof contextId !== 'string' || !CONTEXT_ID_RE.test(contextId)) return false
  const cleanSubject = assertSubject(subject)
  return withLock(lockKey(cleanSubject), async () => {
    const file = contextsPath(dataDir, cleanSubject)
    const state = await readJsonFile(file, emptyContextState())
    const now = nowMs(options)
    pruneContexts(state, now)
    const ctx = state.contexts.find((item) => item.id === contextId)
    let changed = false
    if (ctx && !ctx.closedAt) {
      ctx.closedAt = now
      ctx.closeReason = reason || 'finished'
      changed = true
    }
    if (changed || Number.isFinite(options.now)) await writeJsonAtomic(file, state)
    return changed
  })
}

/* ------------------------------------------------------------------ */
/* Query tokens, scoring and snippets                                 */
/* ------------------------------------------------------------------ */

const CJK_RE = /[\u3400-\u9fff\uf900-\ufaff]/u
const QUERY_TOKEN_RE = /[\p{Script=Han}]+|[A-Za-z0-9_]+/gu

function queryTerms(query) {
  const tokens = String(query || '').toLowerCase().match(QUERY_TOKEN_RE) || []
  const terms = new Set()
  for (const token of tokens) {
    if (CJK_RE.test(token)) {
      if (token.length <= 2) terms.add(token)
      else for (let i = 0; i < token.length - 1; i += 1) terms.add(token.slice(i, i + 2))
    } else if (token.length >= 2) {
      terms.add(token)
    }
  }
  return [...terms]
}

function countOccurrences(haystack, needle) {
  if (!needle) return 0
  let count = 0
  let from = 0
  for (;;) {
    const index = haystack.indexOf(needle, from)
    if (index < 0) return count
    count += 1
    from = index + needle.length
  }
}

function scoreText(text, query) {
  const terms = queryTerms(query)
  if (terms.length === 0) return { score: 0, terms }
  const lower = String(text || '').toLowerCase()
  let score = 0
  for (const term of terms) {
    const count = countOccurrences(lower, term)
    if (count > 0) score += count * Math.max(2, term.length)
  }
  const compact = String(query || '').toLowerCase().replace(/\s+/g, '')
  if (compact.length >= 2 && lower.replace(/\s+/g, '').includes(compact)) score += 30
  return { score, terms }
}

function flattenForSnippet(text) {
  return String(text || '').replace(/\s+/g, ' ').trim()
}

function snippetAround(flat, terms, maxChars = MATERIAL_SNIPPET_CHARS) {
  if (!flat) return ''
  if (flat.length <= maxChars) return flat
  const lower = flat.toLowerCase()
  let first = -1
  for (const term of terms) {
    const index = lower.indexOf(term)
    if (index >= 0 && (first < 0 || index < first)) first = index
  }
  if (first < 0) first = 0
  const prefix = first > 0 ? '…' : ''
  const contentBudget = Math.max(1, maxChars - prefix.length - 1)
  let start = Math.max(0, first - Math.floor(contentBudget / 3))
  start = Math.min(start, Math.max(0, flat.length - contentBudget))
  start = Math.max(0, start)
  let end = Math.min(flat.length, start + contentBudget)
  let suffix = end < flat.length ? '…' : ''
  // Keep the hard cap when a caller passed a tiny remaining allowance.
  if (prefix.length + (end - start) + suffix.length > maxChars) {
    end = start + Math.max(0, maxChars - prefix.length - 1)
    suffix = end < flat.length && maxChars - prefix.length - (end - start) > 0 ? '…' : ''
  }
  return `${prefix}${flat.slice(start, end)}${suffix}`
}

function inSelection(unit, scope) {
  if (!scope) return true
  if (scope.pageFrom !== null && (unit.page === null || unit.page < scope.pageFrom || unit.page > scope.pageTo)) return false
  return unit.order >= scope.from && unit.order <= scope.to
}

function formatBudgetLine(budget) {
  return `资料上下文预算：已用 ${budget.usedChars}/${budget.budgetChars} 字；剩余 ${budget.remainingChars} 字${budget.exhausted ? '（已耗尽）' : ''}`
}

export { formatBudgetLine, snippetAround, contextView, materialError }

/* ------------------------------------------------------------------ */
/* Markdown parser                                                    */
/* ------------------------------------------------------------------ */

function cleanInlineMarkdown(value) {
  return String(value || '')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\*\*\*([^*]+)\*\*\*/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/(^|[\s(])_([^_\n]+)_(?=$|[\s).,;:!?])/g, '$1$2')
    .replace(/<[^>]+>/g, '')
    .replace(/\\([\\`*_{}\[\]()#+\-.!|>])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

function cleanMarkdownLine(line) {
  let value = String(line || '')
  value = value.replace(/^\s{0,3}>\s?/, '')
  value = value.replace(/^\s{0,3}(?:[-*+]|\d+[.)])\s+/, '')
  return cleanInlineMarkdown(value)
}

function splitMarkdownRow(line) {
  let value = String(line || '').trim()
  if (value.startsWith('|')) value = value.slice(1)
  if (value.endsWith('|') && !value.endsWith('\\|')) value = value.slice(0, -1)
  return value
    .split(/(?<!\\)\|/)
    .map((cell) => cleanInlineMarkdown(cell.replace(/\\\|/g, '|')))
}

const MD_FENCE_RE = /^ {0,3}(`{3,}|~{3,})(.*)$/
const MD_HEADING_RE = /^ {0,3}(#{1,6})[ \t]+(.+?)[ \t]*#*[ \t]*$/
const MD_TABLE_SEPARATOR_RE = /^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?\s*$/

function finishMarkdown(units, headingOutline, tableOutline) {
  const ordered = units.map((unit, index) => ({ ...unit, order: index, id: `u${index + 1}` }))
  const headingEntries = headingOutline
    .map((entry) => {
      const index = ordered.findIndex((unit) => unit._outlineRef === entry.ref)
      return { ...entry, order: index }
    })
    .filter((entry) => entry.order >= 0)
  for (const entry of headingEntries) {
    const next = headingEntries.find((other) => other.order > entry.order && other.level <= entry.level)
    entry.to = next ? next.order - 1 : ordered.length - 1
    entry.from = entry.order
  }
  const tables = tableOutline
    .map((entry) => {
      const index = ordered.findIndex((unit) => unit._outlineRef === entry.ref)
      return { ...entry, order: index }
    })
    .filter((entry) => entry.order >= 0)
    .map((entry) => ({ ...entry, from: entry.order, to: entry.order }))
  const outline = [...headingEntries, ...tables]
    .sort((a, b) => a.from - b.from || a.level - b.level)
    .map(({ order, ref, ...entry }) => entry)
  for (const unit of ordered) delete unit._outlineRef
  return { units: ordered, outline }
}

function parseMarkdownDocument(text) {
  const lines = text.replace(/^\ufeff/, '').replace(/\r\n?/g, '\n').split('\n')
  const units = []
  const headingOutline = []
  const tableOutline = []
  let paragraph = []
  let chapter = ''
  let tableCount = 0
  let headingRef = 0
  let tableRef = 0
  let ref = 0

  const addUnit = (unit) => {
    units.push(unit)
    return ref++
  }
  const flushParagraph = () => {
    if (paragraph.length === 0) return
    const textValue = cleanMarkdownLine(paragraph.join(' '))
    paragraph = []
    if (!textValue) return
    addUnit({
      kind: 'paragraph',
      label: '正文',
      chapter,
      page: null,
      text: textValue,
      citable: true,
      _outlineRef: -1,
    })
  }

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    const fence = line.match(MD_FENCE_RE)
    if (fence) {
      flushParagraph()
      const marker = fence[1]
      const code = []
      index += 1
      while (index < lines.length) {
        const closing = lines[index].match(MD_FENCE_RE)
        if (closing && closing[1][0] === marker[0] && closing[1].length >= marker.length && closing[2].trim() === '') break
        code.push(lines[index])
        index += 1
      }
      const codeText = code.join('\n').replace(/\s+$/, '')
      if (codeText.trim()) {
        addUnit({
          kind: 'code',
          label: '代码',
          chapter,
          page: null,
          text: codeText,
          citable: true,
          _outlineRef: -1,
        })
      }
      continue
    }

    const heading = line.match(MD_HEADING_RE)
    if (heading) {
      flushParagraph()
      const headingText = cleanInlineMarkdown(heading[2])
      if (!headingText) continue
      chapter = headingText
      const outlineRef = `h${headingRef++}`
      addUnit({
        kind: 'heading',
        label: headingText,
        chapter: headingText,
        page: null,
        text: headingText,
        level: heading[1].length,
        citable: true,
        _outlineRef: outlineRef,
      })
      headingOutline.push({
        label: headingText,
        level: heading[1].length,
        kind: 'heading',
        from: 0,
        to: 0,
        page: null,
        available: true,
        ref: outlineRef,
      })
      continue
    }

    // A pipe table needs a delimiter row directly underneath. The delimiter
    // row decides whether the lines belong to a table, not a coincidental pipe
    // in prose.
    if (line.includes('|') && index + 1 < lines.length && MD_TABLE_SEPARATOR_RE.test(lines[index + 1])) {
      flushParagraph()
      const rows = [splitMarkdownRow(line)]
      index += 2
      while (index < lines.length && lines[index].trim() !== '' && lines[index].includes('|')) {
        // Another heading / fence starts a new block, not another table row.
        if (MD_HEADING_RE.test(lines[index]) || MD_FENCE_RE.test(lines[index])) break
        rows.push(splitMarkdownRow(lines[index]))
        index += 1
      }
      index -= 1
      if (rows.length > 0 && rows.some((row) => row.some((cell) => cell !== ''))) {
        const columns = rows[0].length
        const regular = columns >= 2 && rows.every((row) => row.length === columns)
        const unitRef = `t${tableRef++}`
        tableCount += 1
        const label = `表格 ${tableCount}`
        addUnit({
          kind: 'table',
          label,
          chapter,
          page: null,
          text: rows.map((row) => row.join(' | ')).join('\n'),
          rows,
          rowCount: rows.length,
          citable: regular,
          reviewReason: regular ? '' : '表格列数不一致，请复核后再引用',
          _outlineRef: unitRef,
        })
        tableOutline.push({
          label,
          level: 2,
          kind: 'table',
          from: 0,
          to: 0,
          page: null,
          available: regular,
          ref: unitRef,
        })
      }
      continue
    }

    if (line.trim() === '') {
      flushParagraph()
      continue
    }
    paragraph.push(line)
  }
  flushParagraph()
  return finishMarkdown(units, headingOutline, tableOutline)
}

/* ------------------------------------------------------------------ */
/* DOCX parser                                                        */
/* ------------------------------------------------------------------ */

function localName(node) {
  if (!node) return ''
  const value = node.localName || node.nodeName || ''
  return String(value).includes(':') ? String(value).split(':').pop() : String(value)
}

function elementChildren(node) {
  if (!node || !node.childNodes) return []
  return Array.from(node.childNodes).filter((child) => child.nodeType === 1)
}

function childElements(node, name) {
  return elementChildren(node).filter((child) => localName(child) === name)
}

function firstChild(node, name) {
  return childElements(node, name)[0] || null
}

function descendants(node, name, out = []) {
  for (const child of elementChildren(node)) {
    if (localName(child) === name) out.push(child)
    descendants(child, name, out)
  }
  return out
}

function elementAttr(node, name) {
  if (!node || !node.attributes) return ''
  for (let index = 0; index < node.attributes.length; index += 1) {
    const attribute = node.attributes[index]
    const attrName = attribute.localName || attribute.name.split(':').pop()
    if (attrName === name) return attribute.value
  }
  return ''
}

function parseXml(text, label) {
  try {
    return new DOMParser().parseFromString(text, 'text/xml')
  } catch (error) {
    throw materialError(`${label} 无法解析：${error instanceof Error ? error.message : String(error)}`)
  }
}

function parseDocxStyles(stylesXml) {
  const levels = new Map()
  if (!stylesXml) return levels
  const dom = parseXml(stylesXml, 'DOCX 样式')
  const root = dom.documentElement
  if (!root) return levels
  const styles = descendants(root, 'style')
  const raw = []
  for (const style of styles) {
    const id = elementAttr(style, 'styleId')
    if (!id) continue
    const nameNode = firstChild(style, 'name')
    const name = elementAttr(nameNode, 'val')
    const basedOn = elementAttr(firstChild(style, 'basedOn'), 'val')
    const outlineNode = firstChild(firstChild(style, 'pPr'), 'outlineLvl')
    const outline = outlineNode ? Number(elementAttr(outlineNode, 'val')) : NaN
    let level = 0
    const named = name.match(/^heading\s*([1-6])$/i)
    if (named) level = Number(named[1])
    else if (/^title$/i.test(name) || /^标题$/i.test(name)) level = 1
    else if (Number.isInteger(outline) && outline >= 0 && outline <= 8) level = outline + 1
    level = Math.min(6, Math.max(0, level))
    raw.push({ id, basedOn, level })
  }
  for (const item of raw) if (item.level > 0) levels.set(item.id, item.level)
  // Some templates define "Heading 2" through a based-on chain rather than a
  // direct outline level. Resolve one inheritance hop at a time.
  for (let pass = 0; pass < 4; pass += 1) {
    for (const item of raw) {
      if (levels.has(item.id)) continue
      if (item.basedOn && levels.has(item.basedOn)) levels.set(item.id, levels.get(item.basedOn))
    }
  }
  return levels
}

function docxParagraphText(node) {
  let out = ''
  const visit = (current) => {
    for (const child of elementChildren(current)) {
      const name = localName(child)
      if (name === 't') out += child.textContent || ''
      else if (name === 'tab') out += '\t'
      else if (name === 'br' || name === 'cr') out += '\n'
      else if (name === 'noBreakHyphen') out += '-'
      else if (name === 'softHyphen') { /* invisible */ }
      else if (name === 'delText' || name === 'instrText') { /* not document text */ }
      else visit(child)
    }
  }
  visit(node)
  return out
}

function parseDocxTable(tbl, chapter) {
  const flagReasons = []
  const rows = []
  for (const rowElement of childElements(tbl, 'tr')) {
    const cells = []
    for (const cellElement of childElements(rowElement, 'tc')) {
      const props = firstChild(cellElement, 'tcPr')
      const gridSpan = Number(elementAttr(firstChild(props, 'gridSpan'), 'val') || 1)
      const vMerge = firstChild(props, 'vMerge')
      if (gridSpan > 1) flagReasons.push('存在合并单元格（横向跨度）')
      if (vMerge) flagReasons.push('存在纵向合并单元格')
      if (descendants(cellElement, 'tbl').length > 0) flagReasons.push('存在嵌套表格')
      const paragraphs = descendants(cellElement, 'p')
      const value = paragraphs
        .map((paragraph) => docxParagraphText(paragraph).replace(/\s+/g, ' ').trim())
        .filter(Boolean)
        .join(' ')
      cells.push(value)
    }
    rows.push(cells)
  }
  if (rows.length === 0) return null
  const columns = rows[0].length
  if (columns < 2) flagReasons.push('不是清晰的多列表格')
  if (rows.some((row) => row.length !== columns)) flagReasons.push('各行列数不一致')
  if (rows.some((row) => row.some((cell) => cell === ''))) { /* empty cells are normal */ }
  const reasons = [...new Set(flagReasons)]
  const cleanRows = rows.map((row) => row.map((cell) => cleanInlineMarkdown(cell)))
  const textValue = cleanRows.map((row) => row.join(' | ')).join('\n')
  if (!textValue.trim()) return null
  return {
    kind: 'table',
    chapter,
    page: null,
    text: textValue,
    rows: cleanRows,
    rowCount: cleanRows.length,
    citable: reasons.length === 0,
    reviewReason: reasons.join('；'),
  }
}

function parseDocxDocument(documentXml, stylesXml) {
  const dom = parseXml(documentXml, 'DOCX 正文')
  const root = dom.documentElement
  if (!root) throw materialError('DOCX 正文为空')
  const body = descendants(root, 'body')[0] || root
  const styleLevels = parseDocxStyles(stylesXml)
  const units = []
  const headingOutline = []
  const tableOutline = []
  let chapter = ''
  let headingRef = 0
  let tableRef = 0
  let tableCount = 0

  const addUnit = (unit, outlineRef = -1) => {
    units.push({ ...unit, _outlineRef: outlineRef })
  }

  const walkBlocks = (container) => {
    for (const child of elementChildren(container)) {
      const name = localName(child)
      if (name === 'p') {
        const textValue = docxParagraphText(child)
          .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
          .replace(/[ \t]+/g, ' ')
          .replace(/ *\n */g, '\n')
          .trim()
        const hasMath = descendants(child, 'oMath').length > 0 || descendants(child, 'oMathPara').length > 0
        const pPr = firstChild(child, 'pPr')
        const pStyle = elementAttr(firstChild(pPr, 'pStyle'), 'val')
        const directOutline = firstChild(pPr, 'outlineLvl')
        let level = pStyle ? (styleLevels.get(pStyle) || 0) : 0
        if (!level && directOutline) {
          const value = Number(elementAttr(directOutline, 'val'))
          if (Number.isInteger(value) && value >= 0 && value <= 8) level = value + 1
        }
        level = Math.min(6, Math.max(0, level))
        if (!textValue && !hasMath) continue
        if (level > 0 && !hasMath) {
          const headingText = textValue.replace(/\s+/g, ' ').trim()
          if (!headingText) continue
          chapter = headingText
          const ref = `h${headingRef++}`
          addUnit({
            kind: 'heading',
            label: headingText,
            chapter: headingText,
            page: null,
            text: headingText,
            level,
            citable: true,
          }, ref)
          headingOutline.push({ label: headingText, level, kind: 'heading', from: 0, to: 0, page: null, available: true, ref })
        } else if (hasMath) {
          addUnit({
            kind: 'formula',
            label: '公式',
            chapter,
            page: null,
            text: textValue || '（公式）',
            citable: false,
            reviewReason: '包含公式或特殊符号，无法仅凭纯文本核验；请回原文档核对',
          })
        } else {
          addUnit({
            kind: 'paragraph',
            label: '正文',
            chapter,
            page: null,
            text: textValue,
            citable: true,
          })
        }
      } else if (name === 'tbl') {
        const table = parseDocxTable(child, chapter)
        if (!table) continue
        tableCount += 1
        const label = `表格 ${tableCount}`
        const ref = `t${tableRef++}`
        addUnit({ ...table, label }, ref)
        tableOutline.push({
          label,
          level: 2,
          kind: 'table',
          from: 0,
          to: 0,
          page: null,
          available: table.citable,
          ref,
        })
      } else if (name === 'sdt') {
        const content = firstChild(child, 'sdtContent')
        if (content) walkBlocks(content)
      }
    }
  }
  walkBlocks(body)
  if (units.length === 0) throw materialError('DOCX 中没有可提取的文字')
  return finishMarkdown(units, headingOutline, tableOutline)
}

/* ------------------------------------------------------------------ */
/* PDF text-layer parser                                              */
/* ------------------------------------------------------------------ */

const PDF_MATH_RE = /[\u2200-\u22ff\u27c0-\u27ef\u27f0-\u27ff\u2980-\u29ff\u2a00-\u2aff]/u
const PDF_LATEX_RE = /\\(?:frac|sqrt|sum|int|lim|alpha|beta|gamma|theta|lambda|mu|sigma|phi|omega)\b|\\[A-Za-z]+\{[^}]*\}/i

function isPdfFormulaLine(textValue) {
  const value = String(textValue || '')
  return PDF_MATH_RE.test(value) || PDF_LATEX_RE.test(value)
}

function pdfItemHeight(item) {
  const explicit = Number(item?.height)
  if (Number.isFinite(explicit) && explicit > 0) return explicit
  const transform = item?.transform
  if (Array.isArray(transform)) {
    const fromMatrix = Math.hypot(Number(transform[2]) || 0, Number(transform[3]) || 0)
    if (Number.isFinite(fromMatrix) && fromMatrix > 0) return fromMatrix
  }
  return 10
}

function pageTextItems(items) {
  const out = []
  for (const item of Array.isArray(items) ? items : []) {
    const str = typeof item?.str === 'string' ? item.str : ''
    if (!str.trim()) continue
    const transform = Array.isArray(item.transform) ? item.transform : []
    const x = Number(transform[4]) || 0
    const y = Number(transform[5]) || 0
    const h = pdfItemHeight(item)
    let width = Number(item.width)
    if (!Number.isFinite(width) || width <= 0) width = str.length * h * 0.5
    out.push({ str, x, y, w: width, h })
  }
  return out
}

function detectPdfTwoColumns(items, viewport) {
  if (items.length < 4) return false
  const pageWidth = Number(viewport?.width) || Math.max(...items.map((item) => item.x + item.w)) + 1
  const pageHeight = Number(viewport?.height) || Math.max(...items.map((item) => item.y + item.h)) + 1
  const mid = pageWidth / 2
  let leftChars = 0
  let rightChars = 0
  let crossingChars = 0
  for (const item of items) {
    if (item.y < pageHeight * 0.12 || item.y > pageHeight * 0.9) continue
    const chars = item.str.trim().length
    if (item.x + item.w <= mid + 2) leftChars += chars
    else if (item.x >= mid - 2) rightChars += chars
    else crossingChars += chars
  }
  return leftChars >= 120 && rightChars >= 120 && crossingChars <= Math.min(leftChars, rightChars) * 0.2
}

function groupPdfLines(items, chunkId) {
  const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x)
  const rawLines = []
  for (const item of sorted) {
    let line = null
    for (let back = rawLines.length - 1; back >= Math.max(0, rawLines.length - 4); back -= 1) {
      const candidate = rawLines[back]
      const tolerance = Math.max(2, Math.min(6, Math.min(item.h, candidate.h) * 0.35))
      if (Math.abs(candidate.y - item.y) <= tolerance) { line = candidate; break }
      if (candidate.y - item.y > tolerance) break
    }
    if (!line) {
      line = { y: item.y, h: item.h, items: [], chunk: chunkId }
      rawLines.push(line)
    }
    line.items.push(item)
    line.h = Math.max(line.h, item.h)
  }
  return rawLines.map((line) => {
    const lineItems = line.items.sort((a, b) => a.x - b.x)
    const cells = []
    let current = ''
    let previousEnd = null
    const averageHeight = Math.max(1, lineItems.reduce((sum, item) => sum + item.h, 0) / Math.max(1, lineItems.length))
    const cellGap = Math.max(18, averageHeight * 1.6)
    for (const item of lineItems) {
      const parts = item.str.replace(/\t+/g, '   ').split(/ {2,}/).map((part) => part.replace(/[ \u00a0]+/g, ' ')).filter((part) => part.trim() !== '')
      if (parts.length === 0) continue
      for (let p = 0; p < parts.length; p += 1) {
        const part = parts[p]
        if (p > 0) {
          if (current.trim()) cells.push(current.trim())
          current = ''
          previousEnd = null
        }
        if (current && previousEnd !== null) {
          const gap = item.x - previousEnd
          if (gap > cellGap) {
            cells.push(current.trim())
            current = ''
          } else if (gap > Math.max(1.2, averageHeight * 0.16) && !/\s$/.test(current) && !/^\s/.test(part)) {
            current += ' '
          }
        }
        current += part
        if (p === parts.length - 1) previousEnd = item.x + item.w
      }
    }
    if (current.trim()) cells.push(current.trim())
    return {
      y: line.y,
      h: line.h,
      chunk: line.chunk,
      cells: cells.length > 0 ? cells : [lineItems.map((item) => item.str).join(' ').trim()],
      text: (cells.length > 0 ? cells : [lineItems.map((item) => item.str).join(' ').trim()]).join(' ').replace(/\s+/g, ' ').trim(),
    }
  }).filter((line) => line.text !== '')
}

function orderPdfItems(items, viewport) {
  if (!detectPdfTwoColumns(items, viewport)) {
    return [items.map((item) => ({ ...item, _chunk: 0 }))]
  }
  const pageWidth = Number(viewport?.width) || Math.max(...items.map((item) => item.x + item.w)) + 1
  const pageHeight = Number(viewport?.height) || Math.max(...items.map((item) => item.y + item.h)) + 1
  const mid = pageWidth / 2
  const topFull = []
  const left = []
  const right = []
  const restFull = []
  for (const item of items) {
    const center = item.x + item.w / 2
    const crosses = item.x < mid && item.x + item.w > mid
    if (crosses || Math.abs(center - mid) < 4) {
      if (item.y >= pageHeight * 0.78) topFull.push(item)
      else restFull.push(item)
    } else if (center < mid) left.push(item)
    else right.push(item)
  }
  const byPosition = (a, b) => b.y - a.y || a.x - b.x
  const chunks = []
  const push = (list) => {
    const chunkIndex = chunks.length
    chunks.push(list.map((item) => ({ ...item, _chunk: chunkIndex })))
  }
  if (topFull.length > 0) push(topFull.sort(byPosition))
  if (left.length > 0) push(left.sort(byPosition))
  if (right.length > 0) push(right.sort(byPosition))
  if (restFull.length > 0) push(restFull.sort(byPosition))
  return chunks
}

function buildPdfUnits(pageEntries) {
  const rawUnits = []
  const outline = []
  const warnings = []
  let tableCount = 0
  for (const entry of pageEntries) {
    const pageStart = rawUnits.length
    if (entry.lines.length === 0) {
      rawUnits.push({
        kind: 'unavailable',
        label: `第 ${entry.page} 页（无文字层）`,
        chapter: '',
        page: entry.page,
        text: '',
        citable: false,
        reviewReason: '该页没有可提取的文字层，可能是扫描图片；本版本不支持 OCR',
      })
      warnings.push(`第 ${entry.page} 页没有可提取文字（可能是扫描图片）`)
    } else {
      const lines = entry.lines
      let prose = []
      let formula = []
      const flushProse = () => {
        if (prose.length === 0) return
        const textValue = prose.join('\n').trim()
        prose = []
        if (!textValue) return
        rawUnits.push({
          kind: 'paragraph',
          label: '正文',
          chapter: '',
          page: entry.page,
          text: textValue,
          citable: true,
        })
      }
      const flushFormula = () => {
        if (formula.length === 0) return
        const textValue = formula.join('\n').trim()
        formula = []
        if (!textValue) return
        rawUnits.push({
          kind: 'formula',
          label: '公式',
          chapter: '',
          page: entry.page,
          text: textValue,
          citable: false,
          reviewReason: '包含公式或特殊符号，无法仅凭纯文本核验；请回 PDF 原页核对',
        })
      }
      let index = 0
      while (index < lines.length) {
        const line = lines[index]
        // A table is at least two adjacent lines with the same multi-cell
        // shape in the same column chunk.
        if (line.cells.length >= 2) {
          let end = index + 1
          while (end < lines.length && lines[end].chunk === line.chunk && lines[end].cells.length >= 2) end += 1
          if (end - index >= 2) {
            flushProse()
            flushFormula()
            const rows = lines.slice(index, end).map((row) => row.cells)
            const columns = rows[0].length
            const regular = columns >= 2 && rows.every((row) => row.length === columns)
            const hasFormula = rows.some((row) => row.some((cell) => isPdfFormulaLine(cell)))
            tableCount += 1
            const reasons = []
            if (!regular) reasons.push('列数不一致，请复核后再引用')
            if (hasFormula) reasons.push('表格中含公式或特殊符号，请回原页核对')
            rawUnits.push({
              kind: 'table',
              label: `表格 ${tableCount}`,
              chapter: '',
              page: entry.page,
              text: rows.map((row) => row.join(' | ')).join('\n'),
              rows,
              rowCount: rows.length,
              citable: regular && !hasFormula,
              reviewReason: reasons.join('；'),
            })
            index = end
            continue
          }
        }
        if (isPdfFormulaLine(line.text)) {
          flushProse()
          formula.push(line.text)
        } else {
          flushFormula()
          prose.push(line.text)
        }
        index += 1
      }
      flushFormula()
      flushProse()
    }
    const pageEnd = rawUnits.length - 1
    outline.push({
      label: `第 ${entry.page} 页`,
      level: 1,
      kind: 'page',
      from: pageStart,
      to: pageEnd,
      page: entry.page,
      available: entry.lines.length > 0,
    })
  }
  const units = rawUnits.map((unit, index) => ({ ...unit, order: index, id: `u${index + 1}` }))
  if (warnings.length > MAX_WARNINGS) {
    const omitted = warnings.length - MAX_WARNINGS
    warnings.length = MAX_WARNINGS
    warnings.push(`另有 ${omitted} 页没有可提取文字，已省略提示`)
  }
  return { units, outline, warnings }
}

async function parsePdfDocument(buffer) {
  let pdfjs
  try {
    pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
  } catch (error) {
    throw materialError(`PDF 解析器加载失败：${error instanceof Error ? error.message : String(error)}`)
  }
  let doc
  try {
    const task = pdfjs.getDocument({
      data: new Uint8Array(buffer),
      useSystemFonts: false,
      isEvalSupported: false,
      disableFontFace: true,
      verbosity: 0,
    })
    doc = await task.promise
    const pageCount = Number(doc.numPages) || 0
    if (pageCount <= 0) throw materialError('PDF 没有任何页面')
    if (pageCount > MAX_PDF_PAGES) throw materialError(`PDF 超过 ${MAX_PDF_PAGES} 页，请拆分后再导入`)
    const pageEntries = []
    let totalItems = 0
    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
      const page = await doc.getPage(pageNumber)
      const viewport = page.getViewport({ scale: 1 })
      const textContent = await page.getTextContent()
      const items = pageTextItems(textContent?.items)
      totalItems += items.length
      let lines = []
      if (items.length > 0) {
        const chunks = orderPdfItems(items, viewport)
        let chunkId = 0
        for (const chunk of chunks) {
          const tagged = chunk.map((item) => ({ ...item, _chunk: chunkId }))
          lines.push(...groupPdfLines(tagged, chunkId))
          chunkId += 1
        }
      }
      pageEntries.push({ page: pageNumber, lines })
      if (typeof page.cleanup === 'function') page.cleanup()
    }
    if (totalItems === 0) {
      throw materialError('这个 PDF 没有可提取的文字层（可能是扫描件）；本版本不支持 OCR 或图片识别')
    }
    const built = buildPdfUnits(pageEntries)
    return { ...built, pageCount }
  } catch (error) {
    if (error?.status) throw error
    const message = error instanceof Error ? error.message : String(error)
    if (/password|encrypted/i.test(message)) throw materialError('这个 PDF 有密码或已加密，无法读取；请先解除密码保护')
    throw materialError(`PDF 解析失败：${message.slice(0, 300)}`)
  } finally {
    if (doc) {
      try { await doc.destroy() } catch { /* already closed */ }
    }
  }
}

/* ------------------------------------------------------------------ */
/* Import                                                             */
/* ------------------------------------------------------------------ */

function basenameOf(name) {
  const raw = String(name || '').replace(/\\/g, '/')
  const base = raw.split('/').pop() || ''
  return base.replace(/[\u0000-\u001f<>:"|?*]/g, '').trim().slice(0, 255)
}

function formatAndExt(name) {
  const lower = name.toLowerCase()
  if (lower.endsWith('.md') || lower.endsWith('.markdown')) return { format: 'markdown', ext: lower.endsWith('.markdown') ? '.markdown' : '.md' }
  if (lower.endsWith('.docx')) return { format: 'docx', ext: '.docx' }
  if (lower.endsWith('.pdf')) return { format: 'pdf', ext: '.pdf' }
  return null
}

function titleOfName(name) {
  return name.replace(/\.(?:markdown|md|docx|pdf)$/i, '').trim() || name
}

function decodeUploadPayload(data) {
  if (typeof data !== 'string' || data.trim() === '') throw materialError('缺少文件内容 data（base64）')
  const raw = data.replace(/^data:[^,]*;base64,/i, '').replace(/\s+/g, '')
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(raw) || raw.length % 4 !== 0) throw materialError('上传的文件内容不是有效 base64')
  let buffer
  try {
    buffer = Buffer.from(raw, 'base64')
  } catch {
    throw materialError('上传的文件内容不是有效 base64')
  }
  if (buffer.length === 0) throw materialError('文件是空的')
  if (buffer.length > MAX_MATERIAL_BYTES) throw materialError(`文件超过 ${Math.round(MAX_MATERIAL_BYTES / 1024 / 1024)} MB 上限`)
  return buffer
}

function extractDocxXml(files, wanted) {
  const entry = files[wanted]
  if (!entry) return ''
  if (entry.length > MAX_DOCX_XML_CHARS) throw materialError(`DOCX 内部文件 ${wanted} 过大，无法安全解析`)
  return new TextDecoder('utf-8').decode(entry)
}

/**
 * Import and index one user-owned document. This never calls a model and only
 * returns metadata; the parsed text stays on disk.
 */
export async function importMaterial(dataDir, subject, input = {}, options = {}) {
  const cleanSubject = assertSubject(subject)
  const name = basenameOf(input?.name)
  if (!name) throw materialError('缺少文件名 name')
  const kind = formatAndExt(name)
  if (!kind) throw materialError('目前只支持 Markdown（.md/.markdown）、Word（.docx）和带文字层的 PDF（.pdf）')
  const buffer = decodeUploadPayload(input?.data)
  const id = materialIdFor(buffer)
  const now = nowMs(options)

  const existing = await readMeta(dataDir, cleanSubject, id).catch(() => null)
  if (existing) return { material: publicMaterial(existing), duplicate: true }

  let parsed
  if (kind.format === 'markdown') {
    const textValue = new TextDecoder('utf-8').decode(buffer).replace(/^\ufeff/, '')
    if (textValue.length > MAX_DOCUMENT_CHARS) throw materialError('Markdown 文档过大，请先按章节拆分后再导入')
    if (!textValue.trim()) throw materialError('Markdown 文件没有可提取的文字')
    parsed = { ...parseMarkdownDocument(textValue), warnings: [] }
  } else if (kind.format === 'docx') {
    let files
    try {
      files = unzipSync(new Uint8Array(buffer), {
        filter: (file) => file.name === 'word/document.xml' || file.name === 'word/styles.xml',
      })
    } catch (error) {
      throw materialError(`DOCX 文件损坏或不是有效的 Word 文档：${error instanceof Error ? error.message : String(error)}`)
    }
    const documentXml = extractDocxXml(files, 'word/document.xml')
    if (!documentXml) throw materialError('DOCX 缺少正文（word/document.xml）')
    const stylesXml = extractDocxXml(files, 'word/styles.xml')
    parsed = { ...parseDocxDocument(documentXml, stylesXml), warnings: [] }
  } else {
    if (buffer.subarray(0, 5).toString('latin1') !== '%PDF-') throw materialError('这个文件不是有效的 PDF（缺少 %PDF- 文件头）')
    parsed = await parsePdfDocument(buffer)
  }

  if (!parsed || !Array.isArray(parsed.units) || parsed.units.length === 0) throw materialError('文件里没有可提取的文字')
  const content = {
    version: 1,
    format: kind.format,
    units: parsed.units,
    outline: parsed.outline,
  }
  const contentHash = sha256(JSON.stringify(content))
  const citableCount = content.units.filter((unit) => unit.citable === true && typeof unit.text === 'string' && unit.text.trim() !== '').length
  const meta = {
    id,
    subject: cleanSubject,
    name,
    format: kind.format,
    size: buffer.length,
    sha256: sha256(buffer),
    contentHash,
    createdAt: new Date(now).toISOString(),
    sourceFile: `source${kind.ext}`,
    unitCount: content.units.length,
    citableCount,
    pageCount: parsed.pageCount ?? null,
    warnings: Array.isArray(parsed.warnings) ? parsed.warnings : [],
  }

  return withLock(lockKey(cleanSubject), async () => {
    // Another upload with the same bytes may have won the race while this one
    // was parsing. Idempotence by content hash keeps both callers happy.
    const raced = await readMeta(dataDir, cleanSubject, id).catch(() => null)
    if (raced) return { material: publicMaterial(raced), duplicate: true }
    const dir = materialDir(dataDir, cleanSubject, id)
    await fs.mkdir(dir, { recursive: true })
    const sourceFile = path.join(dir, meta.sourceFile)
    await fs.writeFile(sourceFile, buffer, { mode: 0o600 })
    await writeJsonAtomic(path.join(dir, 'content.json'), content)
    // meta is written last: listMaterials treats a directory without it as a
    // half-finished import, never as a usable material.
    await writeJsonAtomic(path.join(dir, 'meta.json'), meta)
    return { material: publicMaterial(meta), duplicate: false }
  })
}

/* ------------------------------------------------------------------ */
/* Bounded, budgeted retrieval                                        */
/* ------------------------------------------------------------------ */

function clampInt(value, fallback, min, max) {
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.max(min, Math.min(max, Math.trunc(number)))
}

function readScopeFromParams(params, unitCount, pageCount) {
  const hasUnitRange = params.from !== undefined || params.to !== undefined
  const hasPageRange = params.pageFrom !== undefined || params.pageTo !== undefined
  if (!hasUnitRange && !hasPageRange) return null
  if (hasPageRange) {
    const pageFrom = clampInt(params.pageFrom ?? 1, 1, 1, Math.max(1, pageCount || 1))
    const pageTo = clampInt(params.pageTo ?? pageCount ?? pageFrom, pageFrom, pageFrom, Math.max(1, pageCount || 1))
    return { from: 0, to: Math.max(0, unitCount - 1), pageFrom, pageTo }
  }
  const from = clampInt(params.from ?? 0, 0, 0, Math.max(0, unitCount - 1))
  const to = clampInt(params.to ?? unitCount - 1, unitCount - 1, from, Math.max(0, unitCount - 1))
  return { from, to, pageFrom: null, pageTo: null }
}

/**
 * Search one material (or all materials of a subject) and return bounded
 * snippets. Each returned character is charged to the active context.
 */
export async function searchMaterials(dataDir, subject, params = {}, options = {}) {
  const cleanSubject = assertSubject(subject)
  const query = typeof params.query === 'string' ? params.query.trim() : ''
  if (!query) throw materialError('search 需要非空的 query')
  const limit = clampInt(params.limit, MATERIAL_SEARCH_DEFAULT_HITS, 1, MATERIAL_SEARCH_MAX_HITS)
  const materialId = params.materialId === undefined || params.materialId === null || params.materialId === ''
    ? null
    : assertMaterialId(params.materialId)
  if (!materialId && (params.from !== undefined || params.to !== undefined || params.pageFrom !== undefined || params.pageTo !== undefined)) {
    throw materialError('按范围检索时需要指定 materialId')
  }
  return withLock(lockKey(cleanSubject), async () => {
    const file = contextsPath(dataDir, cleanSubject)
    const state = await readJsonFile(file, emptyContextState())
    const now = nowMs(options)
    pruneContexts(state, now)
    const ctx = requireOpenContext(state, params.contextId, now)
    let beforeBudget = contextView(ctx, state, now)
    const targets = materialId ? [materialId] : (await listMaterials(dataDir, cleanSubject)).map((item) => item.id)
    const candidates = []
    for (const id of targets) {
      let meta
      let content
      try {
        meta = await readMeta(dataDir, cleanSubject, id)
        content = await readContent(dataDir, cleanSubject, id)
      } catch (error) {
        if (materialId) throw error
        continue
      }
      const scope = materialId ? readScopeFromParams(params, content.units.length, meta.pageCount) : null
      for (const unit of content.units) {
        if (unit.citable !== true || typeof unit.text !== 'string' || unit.text.trim() === '') continue
        if (scope && !inSelection(unit, { ...scope, pageCount: meta.pageCount })) continue
        const scored = scoreText(unit.text, query)
        if (scored.score <= 0) continue
        candidates.push({
          materialId: id,
          materialTitle: meta.name,
          materialName: meta.name,
          unitId: unit.id,
          unitLabel: unit.label,
          chapter: unit.chapter || '',
          page: unit.page ?? null,
          order: unit.order,
          score: scored.score,
          terms: scored.terms,
          text: unit.text,
        })
      }
    }
    candidates.sort((a, b) => b.score - a.score || a.materialTitle.localeCompare(b.materialTitle) || a.order - b.order || a.unitId.localeCompare(b.unitId))
    const chosen = candidates.slice(0, limit)
    let remaining = beforeBudget.remainingChars
    let spent = 0
    const hits = []
    let metadataOnly = remaining <= 0
    if (chosen.length === 0) {
      const budget = contextView(ctx, state, now)
      return {
        ok: true,
        query,
        totalMatched: 0,
        hits: [],
        metadataOnly: false,
        message: `没有找到与「${query}」匹配的可引用内容；换一个更具体的关键词，或先用 outline 查看目录。`,
        budget,
      }
    }
    for (const candidate of chosen) {
      const base = {
        materialId: candidate.materialId,
        materialTitle: candidate.materialTitle,
        materialName: candidate.materialName,
        unitId: candidate.unitId,
        unitLabel: candidate.unitLabel,
        chapter: candidate.chapter,
        page: candidate.page,
        citable: true,
      }
      if (remaining <= 0) {
        hits.push(base)
        metadataOnly = true
        continue
      }
      const fullSnippet = snippetAround(flattenForSnippet(candidate.text), candidate.terms, MATERIAL_SNIPPET_CHARS)
      const take = Math.min(remaining, fullSnippet.length)
      if (take > 0) {
        const snippet = take === fullSnippet.length ? fullSnippet : fullSnippet.slice(0, take)
        hits.push({ ...base, snippet, snippetTruncated: take < fullSnippet.length })
        remaining -= take
        spent += take
      }
    }
    if (spent > 0) chargeContext(state, ctx, spent, now)
    const budget = contextView(ctx, state, now)
    if (spent > 0) await writeJsonAtomic(file, state)
    let message = ''
    if (budget.exhausted) message = '本次资料上下文预算已耗尽；不要继续检索/读取资料。先用已有证据完成，或停止并告诉用户预算已用完。'
    else if (metadataOnly || hits.some((hit) => !hit.snippet)) message = '剩余预算不足，部分结果只返回了位置元数据；请收窄范围或用已有证据。'
    else if (spent < chosen.reduce((sum, candidate) => sum + snippetAround(flattenForSnippet(candidate.text), candidate.terms, MATERIAL_SNIPPET_CHARS).length, 0)) {
      message = '剩余预算只够返回部分片段；请用更具体的关键词。'
    }
    return {
      ok: true,
      query,
      totalMatched: candidates.length,
      hits,
      metadataOnly,
      message,
      budget,
    }
  })
}

/**
 * Read one unit window (or table rows) from a material. Never returns more
 * than the active budget allows. OCR/scan pages are returned without text and
 * with `citable: false`.
 */
export async function readMaterialUnit(dataDir, subject, params = {}, options = {}) {
  const cleanSubject = assertSubject(subject)
  const materialId = assertMaterialId(params.materialId)
  const unitId = typeof params.unitId === 'string' ? params.unitId.trim() : ''
  if (!unitId) throw materialError('read 需要 unitId')
  return withLock(lockKey(cleanSubject), async () => {
    const file = contextsPath(dataDir, cleanSubject)
    const state = await readJsonFile(file, emptyContextState())
    const now = nowMs(options)
    pruneContexts(state, now)
    const ctx = requireOpenContext(state, params.contextId, now)
    const meta = await readMeta(dataDir, cleanSubject, materialId)
    const content = await readContent(dataDir, cleanSubject, materialId)
    const unit = content.units.find((item) => item.id === unitId)
    if (!unit) throw materialError(`资料 ${materialId} 没有单元 ${unitId}`)
    const before = contextView(ctx, state, now)
    const base = {
      ok: true,
      materialId,
      materialTitle: meta.name,
      materialName: meta.name,
      unitId: unit.id,
      unitLabel: unit.label,
      chapter: unit.chapter || '',
      page: unit.page ?? null,
      kind: unit.kind,
      citable: unit.citable === true,
      reviewReason: unit.reviewReason || '',
      totalChars: typeof unit.text === 'string' ? unit.text.length : 0,
    }
    const noBudgetResponse = (message) => ({
      ...base,
      text: '',
      metadataOnly: true,
      message,
      budget: before,
      ...(unit.kind === 'table' ? { rowCount: unit.rows?.length ?? 0 } : {}),
    })
    const warning = unit.citable === true ? '' : `提示：该单元不可作为核验引文${unit.reviewReason ? `（${unit.reviewReason}）` : ''}。`
    if (unit.kind === 'unavailable' || typeof unit.text !== 'string' || unit.text === '') {
      return { ...noBudgetResponse(unit.reviewReason || '这个单元没有可读取的正文'), warning }
    }
    if (before.remainingChars <= 0) {
      return noBudgetResponse('本次资料上下文预算已耗尽；不能再读取正文。请用已有证据，或停止并告诉用户。')
    }
    if (unit.kind === 'table' && Array.isArray(unit.rows)) {
      const rows = unit.rows
      const rowOffset = Math.max(0, Math.trunc(Number(params.rowOffset) || 0))
      const maxRows = clampInt(params.rows, MATERIAL_TABLE_DEFAULT_ROWS, 1, MATERIAL_TABLE_MAX_ROWS)
      const charLimit = clampInt(params.limit, MATERIAL_TABLE_DEFAULT_CHARS, 1, MATERIAL_READ_MAX_CHARS)
      if (rowOffset >= rows.length) {
        return {
          ...base,
          text: '',
          metadataOnly: false,
          rowOffset,
          nextRow: rows.length,
          rowsReturned: 0,
          rowCount: rows.length,
          hasMore: false,
          warning,
          budget: before,
        }
      }
      const allowance = Math.min(before.remainingChars, charLimit)
      const selected = []
      let used = 0
      let nextRow = rowOffset
      for (let rowIndex = rowOffset; rowIndex < rows.length && selected.length < maxRows; rowIndex += 1) {
        const line = rows[rowIndex].join(' | ')
        const separator = selected.length > 0 ? 1 : 0
        if (used + separator + line.length <= allowance) {
          selected.push(line)
          used += separator + line.length
          nextRow = rowIndex + 1
          continue
        }
        if (selected.length === 0) {
          // Never split a table row across reads: a partial row would lose the
          // continuation cursor, since table reads resume by whole row.
          const needed = line.length
          const message = before.remainingChars < needed
            ? `剩余预算不足以读完下一整行（本行 ${needed} 字，剩余 ${before.remainingChars} 字）；请使用已读内容并停止读取。`
            : `本次字符上限不足以读完下一整行（本行 ${needed} 字）；可将 limit 调大后重试。`
          return {
            ...base,
            text: '',
            metadataOnly: true,
            rowOffset,
            nextRow: rowIndex,
            rowsReturned: 0,
            rowCount: rows.length,
            hasMore: true,
            truncated: true,
            warning,
            budget: before,
            message: `${warning}${warning ? ' ' : ''}${message}`,
          }
        }
        break
      }
      const textValue = selected.join('\n')
      if (textValue.length > 0) chargeContext(state, ctx, textValue.length, now)
      const budget = contextView(ctx, state, now)
      if (textValue.length > 0) await writeJsonAtomic(file, state)
      const hasMore = nextRow < rows.length
      let message = warning
      if (budget.exhausted && hasMore) message = `${warning}${warning ? ' ' : ''}本次资料上下文预算已耗尽；先使用已读内容，不要再继续读取。`
      return {
        ...base,
        text: textValue,
        metadataOnly: false,
        rowOffset,
        nextRow,
        rowsReturned: selected.length,
        rowCount: rows.length,
        hasMore,
        truncated: hasMore,
        budget,
        message,
      }
    }
    const offsetRaw = Number(params.offset)
    const offset = Number.isFinite(offsetRaw) && offsetRaw > 0 ? Math.floor(offsetRaw) : 0
    const charLimit = clampInt(params.limit, MATERIAL_READ_DEFAULT_CHARS, 1, MATERIAL_READ_MAX_CHARS)
    if (offset >= unit.text.length) {
      return {
        ...base,
        text: '',
        metadataOnly: false,
        offset,
        nextOffset: unit.text.length,
        hasMore: false,
        truncated: false,
        warning,
        budget: before,
      }
    }
    const allowance = Math.min(before.remainingChars, charLimit, unit.text.length - offset)
    if (allowance <= 0) {
      return { ...noBudgetResponse('本次资料上下文预算已耗尽；不能再读取正文。请用已有证据，或停止并告诉用户。'), offset }
    }
    const textValue = unit.text.slice(offset, offset + allowance)
    chargeContext(state, ctx, textValue.length, now)
    await writeJsonAtomic(file, state)
    const budget = contextView(ctx, state, now)
    const nextOffset = offset + textValue.length
    const hasMore = nextOffset < unit.text.length
    let message = warning
    if (budget.exhausted && hasMore) {
      message = `${warning}${warning ? ' ' : ''}本次资料上下文预算已耗尽；先使用已读内容，不要再继续读取。`
    }
    return {
      ...base,
      text: textValue,
      metadataOnly: false,
      offset,
      nextOffset,
      hasMore,
      truncated: hasMore,
      budget,
      message,
    }
  })
}

/* ------------------------------------------------------------------ */
/* Selection, evidence packs and citation verification                */
/* ------------------------------------------------------------------ */

function optionalNonNegativeInt(value, label) {
  if (value === undefined || value === null || value === '') return null
  const number = Number(value)
  if (!Number.isInteger(number) || number < 0) throw materialError(`${label} 必须是非负整数`)
  return number
}

function optionalPositiveInt(value, label) {
  if (value === undefined || value === null || value === '') return null
  const number = Number(value)
  if (!Number.isInteger(number) || number < 1) throw materialError(`${label} 必须是正整数`)
  return number
}

/**
 * Accept the few shapes the panel, the generator and the tool may send, and
 * reduce them to an explicit per-material selection.
 *
 * `{items:[{materialId,pageFrom,pageTo}]}`, `{materialIds:[...]}` or a bare
 * array of ids are all valid. Ranges are optional and inclusive.
 */
export function normalizeMaterialSelection(raw) {
  if (raw === undefined || raw === null) return []
  let entries = []
  if (typeof raw === 'string') {
    entries = [{ materialId: raw }]
  } else if (Array.isArray(raw)) {
    entries = raw.map((entry) => (typeof entry === 'string' ? { materialId: entry } : entry))
  } else if (typeof raw === 'object') {
    const list = raw.items ?? raw.selections ?? raw.materials
    if (Array.isArray(list)) {
      entries = list.map((entry) => (typeof entry === 'string' ? { materialId: entry } : entry))
    } else if (Array.isArray(raw.materialIds)) {
      entries = raw.materialIds.map((materialId) => ({
        materialId,
        from: raw.from,
        to: raw.to,
        pageFrom: raw.pageFrom,
        pageTo: raw.pageTo,
      }))
    } else if (raw.materialId !== undefined || raw.id !== undefined) {
      entries = [raw]
    } else {
      entries = []
    }
  } else {
    throw materialError('selection 格式不正确')
  }
  if (entries.length > 20) throw materialError('一次最多选择 20 份资料')
  const seen = new Set()
  const items = []
  for (const [index, entry] of entries.entries()) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) throw materialError(`selection[${index}] 必须是资料对象`)
    const materialId = assertMaterialId(entry.materialId ?? entry.id)
    if (seen.has(materialId)) throw materialError(`selection 重复选择了资料 ${materialId}`)
    seen.add(materialId)
    const pageFrom = optionalPositiveInt(entry.pageFrom, 'pageFrom')
    const pageTo = optionalPositiveInt(entry.pageTo, 'pageTo')
    const from = optionalNonNegativeInt(entry.from, 'from')
    const to = optionalNonNegativeInt(entry.to, 'to')
    const hasPage = pageFrom !== null || pageTo !== null
    const hasUnit = from !== null || to !== null
    if (hasPage && hasUnit) throw materialError('同一份资料不能同时选择页码范围和单元范围')
    if (pageFrom !== null && pageTo !== null && pageFrom > pageTo) throw materialError('pageFrom 不能大于 pageTo')
    if (from !== null && to !== null && from > to) throw materialError('from 不能大于 to')
    const item = { materialId }
    if (pageFrom !== null) item.pageFrom = pageFrom
    if (pageTo !== null) item.pageTo = pageTo
    if (from !== null) item.from = from
    if (to !== null) item.to = to
    items.push(item)
  }
  return items
}

function effectiveScope(item, units, pageCount) {
  const from = item.from ?? 0
  const to = item.to ?? Math.max(0, units.length - 1)
  const pageFrom = item.pageFrom ?? 1
  const pageTo = item.pageTo ?? (Number.isFinite(pageCount) && pageCount > 0 ? pageCount : Math.max(1, pageFrom))
  if (from >= units.length || to < from) return null
  if (item.pageFrom !== undefined || item.pageTo !== undefined) {
    const lastPage = Number.isFinite(pageCount) && pageCount > 0 ? pageCount : 1
    if (pageFrom > lastPage) return null
    return { from: 0, to: units.length - 1, pageFrom, pageTo: Math.min(pageTo, lastPage) }
  }
  return { from, to: Math.min(to, units.length - 1), pageFrom: null, pageTo: null }
}

function selectionLabel(items, metas) {
  return items.map((item) => {
    const meta = metas.get(item.materialId)
    const name = `《${meta?.name || item.materialId}》`
    if (item.pageFrom !== undefined || item.pageTo !== undefined) {
      const from = item.pageFrom ?? 1
      const to = item.pageTo ?? meta?.pageCount ?? from
      return `${name}第 ${from}${to !== from ? `–${to}` : ''} 页`
    }
    if (item.from !== undefined || item.to !== undefined) {
      const from = item.from ?? 0
      const to = item.to ?? 0
      return `${name}第 ${from + 1}${to !== from ? `–${to + 1}` : ''} 个单元`
    }
    return `${name}全文`
  }).join('；')
}

/**
 * Create/reuse the live context and assemble a bounded evidence pack for a
 * material-backed lecture. This is the only generation path that reads
 * material text. It stops at the context budget and never resets it.
 */
export async function buildMaterialEvidence(dataDir, subject, input = {}, options = {}) {
  const cleanSubject = assertSubject(subject)
  const items = normalizeMaterialSelection(input.selection ?? input.materialSelection)
  if (items.length === 0) throw materialError('请先选择至少一份要用的资料')
  const lessonId = typeof input.lessonId === 'string' ? input.lessonId.trim().slice(0, 64) : ''
  const query = typeof input.query === 'string' ? input.query.trim().slice(0, 240) : ''
  const metas = new Map()
  const plans = []
  for (const item of items) {
    const meta = await readMeta(dataDir, cleanSubject, item.materialId)
    const content = await readContent(dataDir, cleanSubject, item.materialId)
    const scope = effectiveScope(item, content.units, meta.pageCount)
    metas.set(item.materialId, meta)
    let candidates = content.units
      .filter((unit) => unit.citable === true && typeof unit.text === 'string' && unit.text.trim() !== '')
      .filter((unit) => !scope || inSelection(unit, { ...scope, pageCount: meta.pageCount }))
    if (query) {
      candidates = candidates
        .map((unit, index) => ({ unit, index, score: scoreText(unit.text, query).score }))
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score || a.index - b.index)
        .map((entry) => entry.unit)
    }
    plans.push({
      materialId: item.materialId,
      meta,
      content,
      queue: candidates.map((unit) => ({ unit, offset: 0, rowOffset: 0 })),
    })
  }
  if (plans.every((plan) => plan.queue.length === 0)) {
    throw materialError(query
      ? `所选资料范围内没有可引用内容匹配「${query}」`
      : '所选资料范围内没有可引用的内容；请调整章节/页码范围，或先处理需复核的表格')
  }
  const begun = await beginMaterialContext(dataDir, cleanSubject, { ...options, lessonId })
  if (begun.exhausted) {
    throw materialError('本次资料上下文预算已耗尽。请先保存/结束当前资料会话，或等它过期后再生成', 429)
  }
  const contextId = begun.contextId
  const evidence = []
  let budget = begun
  let progress = true
  while (progress && !budget.exhausted) {
    progress = false
    for (const plan of plans) {
      if (budget.exhausted) break
      const next = plan.queue[0]
      if (!next) continue
      const result = await readMaterialUnit(dataDir, cleanSubject, {
        contextId,
        materialId: plan.materialId,
        unitId: next.unit.id,
        ...(next.offset > 0 ? { offset: next.offset } : {}),
        ...(next.rowOffset > 0 ? { rowOffset: next.rowOffset } : {}),
        limit: Math.min(
          next.unit.kind === 'table' ? MATERIAL_TABLE_DEFAULT_CHARS : MATERIAL_READ_DEFAULT_CHARS,
          budget.remainingChars,
        ),
      }, options)
      budget = result.budget
      if (result.text) progress = true
      if (result.citable === true && result.text) {
        evidence.push({
          materialId: plan.materialId,
          materialTitle: plan.meta.name,
          materialName: plan.meta.name,
          materialFormat: plan.meta.format,
          unitId: result.unitId,
          unitLabel: result.unitLabel,
          chapter: result.chapter || '',
          page: result.page ?? null,
          kind: result.kind,
          text: result.text,
          materialContentHash: plan.meta.contentHash,
          ...(result.offset !== undefined ? { offset: result.offset } : {}),
          ...(result.rowOffset !== undefined ? { rowOffset: result.rowOffset, nextRow: result.nextRow } : {}),
        })
      }
      if (result.hasMore && result.text) {
        if (result.nextOffset !== undefined) next.offset = result.nextOffset
        if (result.nextRow !== undefined) next.rowOffset = result.nextRow
        // Leave it at the front so the same unit continues in the next round.
      } else {
        plan.queue.shift()
      }
    }
  }
  if (evidence.length === 0) {
    throw materialError('所选资料范围内没有读出可引用的内容；请缩小范围或检查资料是否为扫描件')
  }
  return {
    ok: true,
    contextId,
    reused: begun.reused === true,
    lessonId,
    scopeLabel: selectionLabel(items, metas),
    selection: items,
    materials: items.map((item) => publicMaterial(metas.get(item.materialId))),
    evidence,
    budget,
    exhausted: budget.exhausted === true,
    message: budget.exhausted
      ? '资料上下文预算已耗尽；请只依据上面已读到的证据作答，缺少的部分要如实说明，不要继续读取或编造。'
      : '',
  }
}

function normalizedCitationText(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim()
}

async function loadCitationMaterial(dataDir, subject, materialId, cache) {
  if (cache.has(materialId)) return cache.get(materialId)
  let value
  try {
    const meta = await readMeta(dataDir, subject, materialId)
    const content = await readContent(dataDir, subject, materialId)
    value = { meta, content }
  } catch (error) {
    if (error?.status === 404) value = null
    else throw error
  }
  cache.set(materialId, value)
  return value
}

/**
 * Resolve model-supplied citations against the stored original text. Throws on
 * any mismatch, so callers must run this BEFORE writing a lecture. The
 * previous deck stays untouched when verification fails.
 */
export async function resolveLectureCitations(dataDir, subject, slides, options = {}) {
  const cleanSubject = assertSubject(subject)
  if (!Array.isArray(slides)) return slides
  const cache = new Map()
  const nowIso = new Date(Number.isFinite(options.now) ? options.now : Date.now()).toISOString()
  const resolvedSlides = []
  for (const [slideIndex, slide] of slides.entries()) {
    const rawCitations = Array.isArray(slide?.citations) ? slide.citations : []
    const resolved = []
    for (const [citationIndex, raw] of rawCitations.entries()) {
      const where = `slides[${slideIndex}].citations[${citationIndex}]`
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw materialError(`${where} 必须是对象`)
      let materialId
      try {
        materialId = assertMaterialId(raw.materialId)
      } catch {
        throw materialError(`${where}.materialId 格式不正确`)
      }
      const unitId = typeof raw.unitId === 'string' ? raw.unitId.trim() : ''
      if (!unitId) throw materialError(`${where}.unitId 不能为空`)
      const quote = normalizedCitationText(raw.quote)
      if (!quote) throw materialError(`${where}.quote 不能为空`)
      if (quote.length > MATERIAL_CITATION_MAX_QUOTE) {
        throw materialError(`${where}.quote 最多 ${MATERIAL_CITATION_MAX_QUOTE} 字`)
      }
      if (rawCitations.length > MATERIAL_CITATION_MAX_PER_SLIDE) {
        throw materialError(`slides[${slideIndex}] 的引用最多 ${MATERIAL_CITATION_MAX_PER_SLIDE} 条`)
      }
      const material = await loadCitationMaterial(dataDir, cleanSubject, materialId, cache)
      if (!material) throw materialError(`${where}：找不到资料 ${materialId}`)
      const { meta, content } = material
      const unit = content.units.find((item) => item.id === unitId)
      if (!unit) throw materialError(`${where}：资料《${meta.name}》没有单元 ${unitId}`)
      if (unit.citable !== true) {
        throw materialError(`${where}：资料《${meta.name}》${unit.label || unitId} 标记为需复核/不可引用，不能作核验引文`)
      }
      const unitPage = unit.page ?? null
      if (meta.format === 'pdf') {
        if (!Number.isInteger(raw.page)) throw materialError(`${where}.page 必填：PDF 资料按物理页引用`)
        if (raw.page !== unitPage) {
          throw materialError(`${where}.page=${raw.page} 与资料原文页码 ${unitPage} 不一致（引文位于第 ${unitPage} 页）`)
        }
      } else if (raw.page !== undefined && raw.page !== null && raw.page !== unitPage) {
        throw materialError(`${where}.page=${raw.page} 与资料原文页码不一致（该资料不按页编号，请省略 page）`)
      }
      if (!normalizedCitationText(unit.text).includes(quote)) {
        throw materialError(`${where}.quote 与资料原文指定单元不逐字匹配（只允许空白和换行归一化），请从原文重新摘取短引文`)
      }
      resolved.push({
        materialId,
        materialTitle: meta.name,
        materialName: meta.name,
        materialFormat: meta.format,
        unitId: unit.id,
        unitLabel: unit.label || unit.id,
        chapter: unit.chapter || '',
        page: unitPage,
        quote,
        materialContentHash: meta.contentHash,
        status: 'verified',
        verifiedAt: nowIso,
      })
    }
    resolvedSlides.push({ ...slide, citations: resolved })
  }
  return resolvedSlides
}

/**
 * Re-check saved citations against the current material store for display.
 * Never trusts a stored `status`: the result reflects the current files.
 */
export async function decorateLectureCitations(dataDir, subject, deck) {
  if (!deck || typeof deck !== 'object') return deck
  const copy = JSON.parse(JSON.stringify(deck))
  const slides = Array.isArray(copy.slides) ? copy.slides : []
  let cleanSubject
  try {
    cleanSubject = assertSubject(subject || copy.subject)
  } catch {
    return copy
  }
  const cache = new Map()
  const summary = { total: 0, verified: 0, stale: 0, missing: 0, invalid: 0 }
  for (const slide of slides) {
    const citations = Array.isArray(slide?.citations) ? slide.citations : []
    for (const citation of citations) {
      summary.total += 1
      let status = 'invalid'
      let reason = ''
      try {
        const materialId = assertMaterialId(citation?.materialId)
        const material = await loadCitationMaterial(dataDir, cleanSubject, materialId, cache)
        if (!material) {
          status = 'missing'
          reason = '资料已不存在，请重新导入并核对'
        } else if (material.meta.contentHash !== citation.materialContentHash) {
          status = 'stale'
          reason = '资料内容已变化，请重新核对出处'
        } else {
          const unit = material.content.units.find((item) => item.id === citation.unitId)
          const quote = normalizedCitationText(citation.quote)
          if (!unit || unit.citable !== true) {
            status = 'stale'
            reason = '原引文所在单元已不可引用，请重新核对'
          } else if (unit.page !== undefined && unit.page !== null && unit.page !== citation.page) {
            status = 'stale'
            reason = '原引文位置已变化，请重新核对'
          } else if (!quote || !normalizedCitationText(unit.text).includes(quote)) {
            status = 'stale'
            reason = '原引文与当前资料不再逐字一致，请重新核对'
          } else {
            status = 'verified'
            reason = ''
          }
        }
      } catch {
        status = 'invalid'
        reason = '引用数据损坏或资料无法读取'
      }
      citation.status = status
      citation.statusReason = reason
      citation.statusLabel = status === 'verified' ? '已核验' : status === 'missing' ? '资料已删除' : status === 'stale' ? '已失效/需核对' : '引用无效'
      if (status in summary) summary[status] += 1
    }
  }
  copy.citationSummary = summary
  if (slides.some((slide) => Array.isArray(slide?.citations) && slide.citations.length > 0)) {
    copy.origin = 'material'
  }
  return copy
}

/**
 * Delete a material only when no lecture cites it. The check is conservative:
 * an unreadable lecture blocks deletion rather than risking a dangling source.
 */
export async function deleteMaterial(dataDir, subject, materialId) {
  const cleanSubject = assertSubject(subject)
  const id = assertMaterialId(materialId)
  return withLock(lockKey(cleanSubject), async () => {
    await readMeta(dataDir, cleanSubject, id)
    const lecturesDir = path.join(subjectDir(dataDir, cleanSubject), 'lectures')
    const references = []
    let files = []
    try {
      files = await fs.readdir(lecturesDir)
    } catch (error) {
      if (error?.code !== 'ENOENT') throw error
    }
    for (const name of files) {
      if (!name.endsWith('.json') || name.startsWith('.')) continue
      const file = path.join(lecturesDir, name)
      let deck
      try {
        deck = JSON.parse(await fs.readFile(file, 'utf8'))
      } catch (error) {
        throw materialError(`无法确认讲义 ${name} 是否引用这份资料，暂不删除（${error instanceof Error ? error.message : String(error)}）`, 409)
      }
      const uses = Array.isArray(deck?.slides)
        && deck.slides.some((slide) => Array.isArray(slide?.citations) && slide.citations.some((citation) => citation?.materialId === id))
      if (uses) references.push(name.replace(/\.json$/i, ''))
    }
    if (references.length > 0) {
      throw materialError(`资料仍被 ${references.length} 份讲义引用（${references.join('、')}），不能删除；请先更换那些讲义的出处`, 409)
    }
    await fs.rm(materialDir(dataDir, cleanSubject, id), { recursive: true, force: true })
    return { ok: true, deleted: true, materialId: id }
  })
}

/* ------------------------------------------------------------------ */
/* HTTP route                                                         */
/* ------------------------------------------------------------------ */

function sendJson(response, status, body, extra = {}) {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    ...extra,
  })
  response.end(JSON.stringify(body))
}

async function readRequestJson(request, limit) {
  const chunks = []
  let size = 0
  for await (const chunk of request) {
    size += chunk.length
    if (size > limit) throw materialError('请求体太大', 413)
    chunks.push(chunk)
  }
  const body = Buffer.concat(chunks).toString('utf8')
  if (body.trim() === '') return {}
  try {
    return JSON.parse(body)
  } catch {
    throw materialError('请求体不是合法 JSON')
  }
}

export function createMaterialHandler(config) {
  return async (request, response) => {
    try {
      if (request.method === 'GET') {
        const url = new URL(request.url ?? MATERIAL_ROUTE, 'http://localhost')
        const subject = assertSubject(url.searchParams.get('subject') || '')
        const materialId = url.searchParams.get('materialId')
        if (!materialId) {
          sendJson(response, 200, { ok: true, materials: await listMaterials(config.dataDir, subject) })
          return
        }
        const detail = await outlineMaterial(config.dataDir, subject, materialId)
        sendJson(response, 200, { ok: true, ...detail })
        return
      }
      if (request.method === 'POST') {
        const body = await readRequestJson(request, Math.ceil(MAX_MATERIAL_BYTES * 4 / 3) + 1024 * 1024)
        const subject = assertSubject(body?.subject || '')
        const result = await importMaterial(config.dataDir, subject, body)
        sendJson(response, 200, { ok: true, ...result })
        return
      }
      if (request.method === 'DELETE') {
        const url = new URL(request.url ?? MATERIAL_ROUTE, 'http://localhost')
        const subject = assertSubject(url.searchParams.get('subject') || '')
        const materialId = url.searchParams.get('materialId') || ''
        const result = await deleteMaterial(config.dataDir, subject, materialId)
        sendJson(response, 200, result)
        return
      }
      sendJson(response, 405, { ok: false, error: 'Method not allowed' }, { allow: 'GET, POST, DELETE' })
    } catch (error) {
      sendJson(response, Number(error?.status) || 400, { ok: false, error: error instanceof Error ? error.message : String(error) })
    }
  }
}

export function registerMaterialRoutes(ctx, config) {
  if (typeof ctx.inject !== 'function') return
  ctx.inject(['webServer', 'connection'], (host) => {
    host.effect(() => {
      host.webServer.register({
        auth: 'required',
        kind: 'exact',
        path: MATERIAL_ROUTE,
        handler: guardRoute(host, createMaterialHandler(config)),
      })
    })
  })
}
