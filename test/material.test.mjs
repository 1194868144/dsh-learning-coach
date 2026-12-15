import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import { strToU8, zipSync } from 'fflate'

import {
  MATERIAL_BUDGET,
  MATERIAL_CONTEXT_TTL_MS,
  MATERIAL_ROLLING_BUDGET,
  MATERIAL_ROLLING_WINDOW_MS,
  MATERIAL_ROUTE,
  beginMaterialContext,
  buildMaterialEvidence,
  closeMaterialContext,
  createMaterialHandler,
  decorateLectureCitations,
  deleteMaterial,
  importMaterial,
  listMaterials,
  normalizeMaterialSelection,
  outlineMaterial,
  readMaterialUnit,
  resolveLectureCitations,
  searchMaterials,
} from '../lib/material.js'
import {
  LECTURE_ROUTE,
  createLectureHandler,
  generateLectureDeck,
  normalizeLecture,
  readLecture,
  saveLecture,
} from '../lib/lecture.js'
import { normalizePlan, savePlan } from '../lib/store.js'

const NOW = 1_900_000_000_000

const MARKDOWN_TEXT = [
  '# 导数的运算法则',
  '',
  '导数描述函数在某一点的瞬时变化率。The derivative describes how a function changes at a point.',
  '',
  '## 加法法则',
  '',
  '两个函数和的导数，等于它们各自导数的和。',
  '',
  '| 函数 | 导数 |',
  '| --- | --- |',
  '| x^2 | 2x |',
  '| x^3 | 3x^2 |',
  '',
  '## 乘积法则',
  '',
  '两个函数乘积的导数：前导后不导，加前不导后导。',
  '',
].join('\n')

function base64(value) {
  return Buffer.from(value).toString('base64')
}

async function fixture(t) {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'lc-material-'))
  t.after(() => fs.rm(dataDir, { recursive: true, force: true }))
  const { plan } = normalizePlan('vue', {
    title: 'Material fixture',
    goal: { summary: 'Learn derivatives', level: 'beginner', timeBudget: '1h/day', success: ['cite'] },
    stages: [{
      id: 's1',
      title: 'Basics',
      lessons: [{ id: 'l1', title: '导数的运算法则', points: ['变化率', '加法法则', '乘积法则', '表格数据'] }],
    }],
  })
  await savePlan(dataDir, plan)
  return dataDir
}

async function importText(dataDir, { name = 'derivatives.md', text = MARKDOWN_TEXT, now = NOW } = {}) {
  const result = await importMaterial(dataDir, 'vue', { name, data: base64(text) }, { now })
  return result
}

async function unitBy(dataDir, materialId, predicate) {
  const detail = await outlineMaterial(dataDir, 'vue', materialId)
  const unit = detail.units.find(predicate)
  assert.ok(unit, 'expected a matching material unit')
  return unit
}

function deckInput(overrides = {}) {
  return {
    subject: 'vue',
    lessonId: 'l1',
    title: 'Computed in practice',
    slides: [
      {
        id: 's1',
        title: '派生状态',
        body: 'computed 用来表达由其他状态算出来的值。',
        narration: '这一页讲派生状态。computed 只负责算，不负责改。',
      },
      {
        id: 's2',
        title: '小练习',
        body: '先判断这段逻辑是算出一个值，还是做一件事。',
        narration: '请听题：算出未完成数量，优先用 computed 还是 watch？',
      },
    ],
    ...overrides,
  }
}

function citedDeckInput(materialId, unitId, quote, extraCitation = {}) {
  const deck = deckInput()
  deck.origin = 'material'
  deck.slides[0].citations = [{ materialId, unitId, quote, ...extraCitation }]
  return deck
}

function response() {
  return {
    status: null,
    headers: null,
    body: '',
    writeHead(status, headers) { this.status = status; this.headers = headers },
    end(body = '') { this.body += String(body) },
    json() { return JSON.parse(this.body) },
  }
}

function httpRequest(method, url, body) {
  const chunks = body === undefined ? [] : [Buffer.from(typeof body === 'string' ? body : JSON.stringify(body))]
  return {
    method,
    url,
    async *[Symbol.asyncIterator]() { yield* chunks },
  }
}

function escapePdfText(value) {
  return value.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
}

function pdfTextLine(textValue, x, y, size = 12) {
  return `BT /F1 ${size} Tf 1 0 0 1 ${x} ${y} Tm (${escapePdfText(textValue)}) Tj ET`
}

function buildPdf(pages) {
  const objects = []
  const pageIds = pages.map((_, index) => 5 + 2 * index)
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>'
  objects[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>`
  objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
  pages.forEach((content, index) => {
    const contentId = 4 + 2 * index
    objects[contentId] = `<< /Length ${Buffer.byteLength(content, 'latin1')} >>\nstream\n${content}\nendstream`
    objects[pageIds[index]] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentId} 0 R >>`
  })
  let pdf = '%PDF-1.4\n'
  const offsets = []
  for (let id = 1; id < objects.length; id += 1) {
    offsets[id] = Buffer.byteLength(pdf, 'latin1')
    pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`
  }
  const xref = Buffer.byteLength(pdf, 'latin1')
  pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`
  for (let id = 1; id < objects.length; id += 1) {
    pdf += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`
  }
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
  return Buffer.from(pdf, 'latin1')
}

function pageFromLines(lines) {
  return lines.map((line) => (
    typeof line === 'string' ? pdfTextLine(line, 72, 700 - lines.indexOf(line) * 18) : line
  )).join('\n')
}

function buildDocx(documentXml, stylesXml) {
  const files = {
    'word/document.xml': strToU8(documentXml),
  }
  if (stylesXml) files['word/styles.xml'] = strToU8(stylesXml)
  return Buffer.from(zipSync(files))
}

test('imports Markdown as metadata-only outline and deduplicates identical bytes', async (t) => {
  const dataDir = await fixture(t)
  const { material, duplicate } = await importText(dataDir)
  assert.equal(duplicate, false)
  assert.equal(material.format, 'markdown')
  assert.equal(material.name, 'derivatives.md')
  assert.equal(material.unitCount > 5, true)
  assert.equal(material.citableCount > 0, true)
  assert.match(material.id, /^m-[a-f0-9]{16}$/)

  const again = await importText(dataDir, { name: 'renamed.md' })
  assert.equal(again.duplicate, true)
  assert.equal(again.material.id, material.id)
  assert.equal(again.material.name, 'derivatives.md')
  assert.equal((await listMaterials(dataDir, 'vue')).length, 1)

  const detail = await outlineMaterial(dataDir, 'vue', material.id)
  assert.equal(JSON.stringify(detail).includes('导数描述函数在'), false)
  const paragraph = detail.units.find((unit) => unit.kind === 'paragraph' && unit.chapter === '加法法则')
  assert.ok(paragraph)
  assert.equal(paragraph.citable, true)
  assert.equal(JSON.stringify(paragraph).includes('"text"'), false)

  const table = detail.units.find((unit) => unit.kind === 'table')
  assert.ok(table)
  assert.equal(table.citable, true)

  await assert.rejects(
    () => importMaterial(dataDir, 'vue', { name: 'slides.pptx', data: base64('x') }, { now: NOW }),
    /目前只支持 Markdown/,
  )
})

test('search and read spend the shared context budget and readers clamp their window', async (t) => {
  const dataDir = await fixture(t)
  const longText = ['# 长文', '', '甲'.repeat(2500), '', '乙'.repeat(2500), '', '丙'.repeat(2500)].join('\n')
  const { material } = await importText(dataDir, { name: 'long.md', text: longText })
  const detail = await outlineMaterial(dataDir, 'vue', material.id)
  const unit = detail.units[1]
  assert.equal(unit.kind, 'paragraph')

  let context = await beginMaterialContext(dataDir, 'vue', { lessonId: 'l1', now: NOW })
  assert.equal(context.budgetChars, MATERIAL_BUDGET)
  assert.equal(context.usedChars, 0)
  assert.equal(context.reused, false)
  const contextId = context.contextId

  // Repeated begin reuses the same live context; it never resets the budget.
  const reused = await beginMaterialContext(dataDir, 'vue', { lessonId: 'l1', now: NOW + 5000 })
  assert.equal(reused.reused, true)
  assert.equal(reused.contextId, contextId)
  assert.equal(reused.usedChars, 0)

  const first = await readMaterialUnit(dataDir, 'vue', {
    contextId, materialId: material.id, unitId: unit.id, limit: 2000,
  }, { now: NOW + 1 })
  assert.equal(first.text.length, 2000)
  assert.equal(first.budget.usedChars, 2000)
  assert.equal(first.offset, 0)
  assert.equal(first.nextOffset, 2000)
  assert.equal(first.hasMore, true)

  // A caller-supplied limit is clamped to 2000, and a paragraph continuation
  // only returns the remaining 500 characters of that unit.
  const second = await readMaterialUnit(dataDir, 'vue', {
    contextId, materialId: material.id, unitId: unit.id, offset: first.nextOffset, limit: 999999,
  }, { now: NOW + 2 })
  assert.equal(second.text.length, 500)
  assert.equal(second.hasMore, false)
  assert.equal(second.budget.usedChars, 2500)

  const third = await readMaterialUnit(dataDir, 'vue', {
    contextId, materialId: material.id, unitId: detail.units[2].id, limit: 2000,
  }, { now: NOW + 3 })
  assert.equal(third.text.length, 2000)
  const fourth = await readMaterialUnit(dataDir, 'vue', {
    contextId, materialId: material.id, unitId: detail.units[3].id, limit: 2000,
  }, { now: NOW + 4 })
  assert.equal(fourth.text.length, 1500)
  assert.equal(fourth.budget.usedChars, 6000)
  assert.equal(fourth.budget.remainingChars, 0)
  assert.equal(fourth.budget.exhausted, true)

  const blocked = await readMaterialUnit(dataDir, 'vue', {
    contextId, materialId: material.id, unitId: detail.units[3].id,
  }, { now: NOW + 5 })
  assert.equal(blocked.text, '')
  assert.equal(blocked.metadataOnly, true)
  assert.equal(blocked.budget.usedChars, 6000)

  const exhaustedBegin = await beginMaterialContext(dataDir, 'vue', { lessonId: 'l1', now: NOW + 6 })
  assert.equal(exhaustedBegin.reused, true)
  assert.equal(exhaustedBegin.contextId, contextId)
  assert.equal(exhaustedBegin.exhausted, true)
  assert.equal((await listMaterials(dataDir, 'vue'))[0].id, material.id)

  // Search still returns locations, but after the budget is gone it must not
  // include (or charge for) another snippet.
  const noTextSearch = await searchMaterials(dataDir, 'vue', {
    contextId, query: '甲', limit: 50,
  }, { now: NOW + 7 })
  assert.equal(noTextSearch.metadataOnly, true)
  assert.equal(noTextSearch.hits.length > 0, true)
  assert.equal(noTextSearch.hits.every((hit) => hit.snippet === undefined), true)
  assert.equal(noTextSearch.budget.usedChars, 6000)

  await closeMaterialContext(dataDir, 'vue', contextId, 'test', { now: NOW + 8 })
  await assert.rejects(
    () => readMaterialUnit(dataDir, 'vue', {
      contextId, materialId: material.id, unitId: unit.id,
    }, { now: NOW + 9 }),
    /已关闭/,
  )
})

test('search returns short, charged snippets and enforces the rolling window and TTL', async (t) => {
  const dataDir = await fixture(t)
  const longText = ['# 长文', '', '甲'.repeat(3000), '', '乙'.repeat(3000)].join('\n')
  const { material } = await importText(dataDir, { name: 'long.md', text: longText })
  const detail = await outlineMaterial(dataDir, 'vue', material.id)
  const context = await beginMaterialContext(dataDir, 'vue', { lessonId: 'l1', now: NOW })
  const contextId = context.contextId

  const found = await searchMaterials(dataDir, 'vue', {
    contextId, query: '甲', limit: 999,
  }, { now: NOW + 1 })
  assert.equal(found.ok, true)
  assert.equal(found.totalMatched > 0, true)
  assert.equal(found.hits.length <= 8, true)
  assert.equal(found.hits.every((hit) => typeof hit.snippet === 'string' && hit.snippet.length <= 160), true)
  const snippetChars = found.hits.reduce((sum, hit) => sum + hit.snippet.length, 0)
  assert.equal(found.budget.usedChars, snippetChars)
  assert.equal(found.hits.every((hit) => !('text' in hit)), true)

  const drain = async (cid, now) => {
    let total = 0
    for (const unit of detail.units.filter((item) => item.kind === 'paragraph')) {
      let offset = 0
      while (offset < unit.chars) {
        const chunk = await readMaterialUnit(dataDir, 'vue', {
          contextId: cid, materialId: material.id, unitId: unit.id, offset, limit: 2000,
        }, { now })
        if (!chunk.text) return total
        total += chunk.text.length
        offset = chunk.nextOffset
        if (chunk.budget.exhausted) return total
      }
    }
    return total
  }

  // First context had one snippet charged; finish its budget and close it.
  const firstRest = await drain(contextId, NOW + 2)
  assert.equal(snippetChars + firstRest, MATERIAL_BUDGET)
  await closeMaterialContext(dataDir, 'vue', contextId, 'test', { now: NOW + 3 })

  const second = await beginMaterialContext(dataDir, 'vue', { lessonId: 'l1', now: NOW + 4 })
  assert.equal(second.reused, false)
  assert.equal(second.usedChars, 0)
  // The new context has its own 6000-char budget; the rolling window is the
  // tighter limit here because the first context already spent 6000 chars.
  assert.equal(second.remainingChars, MATERIAL_BUDGET)
  assert.equal(second.windowRemainingChars, MATERIAL_ROLLING_BUDGET - MATERIAL_BUDGET)
  const secondSpent = await drain(second.contextId, NOW + 5)
  assert.equal(MATERIAL_BUDGET + secondSpent, MATERIAL_ROLLING_BUDGET)
  await closeMaterialContext(dataDir, 'vue', second.contextId, 'test', { now: NOW + 6 })

  const throttled = await beginMaterialContext(dataDir, 'vue', { lessonId: 'l1', now: NOW + 7 })
  assert.equal(throttled.exhausted, true)
  assert.equal(throttled.remainingChars, 0)
  const noRead = await readMaterialUnit(dataDir, 'vue', {
    contextId: throttled.contextId, materialId: material.id, unitId: detail.units[1].id,
  }, { now: NOW + 8 })
  assert.equal(noRead.text, '')
  assert.equal(noRead.metadataOnly, true)
  const noSnippets = await searchMaterials(dataDir, 'vue', {
    contextId: throttled.contextId, query: '乙',
  }, { now: NOW + 9 })
  assert.equal(noSnippets.metadataOnly, true)
  assert.equal(noSnippets.hits.every((hit) => hit.snippet === undefined), true)
  await closeMaterialContext(dataDir, 'vue', throttled.contextId, 'test', { now: NOW + 10 })

  // After the ten-minute rolling window has passed, a fresh context regains
  // the full budget.
  const afterWindow = await beginMaterialContext(dataDir, 'vue', {
    lessonId: 'l1', now: NOW + MATERIAL_ROLLING_WINDOW_MS + 20000,
  })
  assert.equal(afterWindow.reused, false)
  assert.equal(afterWindow.remainingChars, MATERIAL_BUDGET)

  // An untouched context expires after its TTL and cannot be read anymore.
  await assert.rejects(
    () => readMaterialUnit(dataDir, 'vue', {
      contextId: afterWindow.contextId, materialId: material.id, unitId: detail.units[1].id,
    }, { now: NOW + MATERIAL_ROLLING_WINDOW_MS + 20000 + MATERIAL_CONTEXT_TTL_MS + 1 }),
    /已关闭|已过期/,
  )
  const freshAfterExpiry = await beginMaterialContext(dataDir, 'vue', {
    lessonId: 'l1', now: NOW + MATERIAL_ROLLING_WINDOW_MS + 20000 + MATERIAL_CONTEXT_TTL_MS + 2,
  })
  assert.equal(freshAfterExpiry.reused, false)
  assert.equal(freshAfterExpiry.remainingChars, MATERIAL_BUDGET)
})

test('material evidence is scoped, bounded, and repeated calls reuse the budget', async (t) => {
  const dataDir = await fixture(t)
  const { material } = await importText(dataDir)
  const paragraph = await unitBy(dataDir, material.id, (unit) => unit.kind === 'paragraph' && unit.chapter === '加法法则')
  const selection = [{ materialId: material.id, from: paragraph.order, to: paragraph.order }]

  const first = await buildMaterialEvidence(dataDir, 'vue', {
    selection, lessonId: 'l1',
  }, { now: NOW })
  assert.equal(first.evidence.length, 1)
  assert.equal(first.evidence[0].unitId, paragraph.id)
  assert.equal(first.evidence[0].text.includes('加法法则'), false)
  assert.equal(first.evidence[0].text.includes('乘积法则'), false)
  assert.equal(first.evidence[0].text, '两个函数和的导数，等于它们各自导数的和。')
  assert.equal(first.budget.usedChars, first.evidence[0].text.length)

  const second = await buildMaterialEvidence(dataDir, 'vue', {
    selection, lessonId: 'l1',
  }, { now: NOW + 1 })
  assert.equal(second.reused, true)
  assert.equal(second.contextId, first.contextId)
  assert.equal(second.budget.usedChars, first.budget.usedChars * 2)
  assert.equal(second.evidence[0].text, first.evidence[0].text)

  await assert.rejects(
    () => buildMaterialEvidence(dataDir, 'vue', {
      selection, lessonId: 'l1', query: 'no-such-topic-xyz',
    }, { now: NOW + 2 }),
    /没有可引用内容匹配/,
  )
})

test('DOCX import extracts headings, paragraphs, tables and formulas, and flags merged tables', async (t) => {
  const dataDir = await fixture(t)
  const ns = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"'
  const run = (value) => `<w:r><w:t>${value}</w:t></w:r>`
  const cell = (value) => `<w:tc><w:p>${run(value)}</w:p></w:tc>`
  const row = (...cells) => `<w:tr>${cells.map(cell).join('')}</w:tr>`
  const documentXml = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    `<w:document ${ns}><w:body>`,
    '<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr>',
    '<w:r><w:t>导数 DOCX</w:t></w:r></w:p>',
    '<w:p><w:r><w:t>两个函数和的导数，等于它们各自导数的和。</w:t></w:r></w:p>',
    '<w:tbl>',
    row('x', 'x^2'),
    row('2', '4'),
    row('3', '9'),
    '</w:tbl>',
    '<w:p><w:r><w:t>公式 E=mc^2</w:t></w:r>',
    '<m:oMath><m:r><m:t>E=mc^2</m:t></m:r></m:oMath></w:p>',
    '<w:p><w:pPr><w:outlineLvl w:val="1"/></w:pPr>',
    '<w:r><w:t>乘积法则</w:t></w:r></w:p>',
    '<w:p><w:r><w:t>两个函数乘积的导数：前导后不导，加前不导后导。</w:t></w:r></w:p>',
    '<w:tbl>',
    '<w:tr><w:tc><w:tcPr><w:gridSpan w:val="2"/></w:tcPr><w:p><w:r><w:t>合并表头</w:t></w:r></w:p></w:tc></w:tr>',
    row('f', 'f prime'),
    row('g', 'g prime'),
    '</w:tbl>',
    '</w:body></w:document>',
  ].join('')
  const stylesXml = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">',
    '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/></w:style>',
    '</w:styles>',
  ].join('')
  const { material } = await importMaterial(dataDir, 'vue', {
    name: 'derivatives.docx',
    data: buildDocx(documentXml, stylesXml).toString('base64'),
  }, { now: NOW })
  assert.equal(material.format, 'docx')
  assert.equal(material.pageCount, null)
  const detail = await outlineMaterial(dataDir, 'vue', material.id)
  const heading = detail.units.find((unit) => unit.kind === 'heading' && unit.label === '导数 DOCX')
  assert.ok(heading)
  const paragraph = detail.units.find((unit) => unit.kind === 'paragraph' && unit.chapter === '导数 DOCX')
  assert.equal(paragraph.chapter, '导数 DOCX')
  const tables = detail.units.filter((unit) => unit.kind === 'table')
  assert.equal(tables.length, 2)
  const clean = tables.find((unit) => unit.label === '表格 1')
  assert.equal(clean.citable, true)
  assert.equal(clean.chapter, '导数 DOCX')
  const fancy = tables.find((unit) => unit.label === '表格 2')
  assert.equal(fancy.citable, false)
  assert.match(fancy.reviewReason, /合并单元格/)
  const formula = detail.units.find((unit) => unit.kind === 'formula')
  assert.ok(formula)
  assert.equal(formula.citable, false)
  assert.match(formula.reviewReason, /公式/)
  const later = detail.units.find((unit) => unit.kind === 'paragraph' && unit.chapter === '乘积法则')
  assert.ok(later)
  assert.equal(JSON.stringify(detail).includes('两个函数和的导数'), false)
})

test('PDF import reads the text layer, page numbers, tables and unavailable scan pages', async (t) => {
  const dataDir = await fixture(t)
  const pageOne = [
    pdfTextLine('Derivative rules', 72, 720, 16),
    pdfTextLine('The derivative describes a rate of change.', 72, 690),
    pdfTextLine('x', 72, 660),
    pdfTextLine('square', 300, 660),
    pdfTextLine('2', 72, 642),
    pdfTextLine('4', 300, 642),
  ].join('\n')
  const { material } = await importMaterial(dataDir, 'vue', {
    name: 'notes.pdf',
    data: buildPdf([pageOne, '']).toString('base64'),
  }, { now: NOW })
  assert.equal(material.format, 'pdf')
  assert.equal(material.pageCount, 2)
  assert.equal(material.warnings.some((warning) => warning.includes('第 2 页')), true)
  const detail = await outlineMaterial(dataDir, 'vue', material.id)
  const paragraph = detail.units.find((unit) => unit.kind === 'paragraph')
  assert.ok(paragraph)
  assert.equal(paragraph.page, 1)
  assert.equal(paragraph.citable, true)
  const table = detail.units.find((unit) => unit.kind === 'table')
  assert.ok(table)
  assert.equal(table.page, 1)
  assert.equal(table.citable, true)
  const unavailable = detail.units.find((unit) => unit.kind === 'unavailable')
  assert.ok(unavailable)
  assert.equal(unavailable.page, 2)
  assert.equal(unavailable.citable, false)
  assert.match(unavailable.reviewReason, /OCR|扫描/)
  assert.equal(detail.outline.some((entry) => entry.kind === 'page' && entry.page === 2), true)

  const context = await beginMaterialContext(dataDir, 'vue', { lessonId: 'l1', now: NOW })
  const read = await readMaterialUnit(dataDir, 'vue', {
    contextId: context.contextId, materialId: material.id, unitId: paragraph.id,
  }, { now: NOW + 1 })
  assert.match(read.text, /Derivative rules|derivative describes/)
  assert.equal(read.page, 1)

  await assert.rejects(
    () => importMaterial(dataDir, 'vue', {
      name: 'scan.pdf', data: buildPdf(['']).toString('base64'),
    }, { now: NOW + 2 }),
    /没有可提取的文字层/,
  )
})

test('table reads never split a row or lose the continuation cursor', async (t) => {
  const dataDir = await fixture(t)
  const { material } = await importText(dataDir)
  const detail = await outlineMaterial(dataDir, 'vue', material.id)
  const table = detail.units.find((unit) => unit.kind === 'table')
  assert.ok(table)
  const rows = ['函数 | 导数', 'x^2 | 2x', 'x^3 | 3x^2']
  const context = await beginMaterialContext(dataDir, 'vue', { lessonId: 'l1', now: NOW })

  const tiny = await readMaterialUnit(dataDir, 'vue', {
    contextId: context.contextId, materialId: material.id, unitId: table.id, limit: 2,
  }, { now: NOW + 1 })
  assert.equal(tiny.text, '')
  assert.equal(tiny.rowsReturned, 0)
  assert.equal(tiny.nextRow, 0)
  assert.equal(tiny.hasMore, true)
  assert.equal(tiny.metadataOnly, true)
  assert.match(tiny.message, /调大/)
  assert.equal(tiny.budget.usedChars, 0)

  const first = await readMaterialUnit(dataDir, 'vue', {
    contextId: context.contextId,
    materialId: material.id,
    unitId: table.id,
    rowOffset: 0,
    rows: 5,
    limit: rows[0].length,
  }, { now: NOW + 2 })
  assert.equal(first.text, rows[0])
  assert.equal(first.rowsReturned, 1)
  assert.equal(first.nextRow, 1)
  assert.equal(first.hasMore, true)
  assert.equal(first.budget.usedChars, rows[0].length)

  const rest = await readMaterialUnit(dataDir, 'vue', {
    contextId: context.contextId,
    materialId: material.id,
    unitId: table.id,
    rowOffset: first.nextRow,
    rows: 5,
    limit: 2000,
  }, { now: NOW + 3 })
  assert.equal(rest.text, rows.slice(1).join('\n'))
  assert.equal(rest.rowsReturned, 2)
  assert.equal(rest.hasMore, false)
  assert.equal(first.budget.usedChars, rows[0].length)
  assert.equal(rest.budget.usedChars - first.budget.usedChars, rest.text.length)
  assert.equal(rest.text, rows.slice(1).join('\n'))
})

test('material citations are verified before saving, survive a read, and turn stale on tamper', async (t) => {
  const dataDir = await fixture(t)
  const { material } = await importText(dataDir)
  const unit = await unitBy(dataDir, material.id, (item) => item.kind === 'paragraph' && item.chapter === '加法法则')
  const context = await beginMaterialContext(dataDir, 'vue', { lessonId: 'l1', now: NOW })
  const input = citedDeckInput(material.id, unit.id, '两个函数和的导数')
  input.contextId = context.contextId

  const saved = await saveLecture(dataDir, input)
  assert.equal(saved.revision, 1)
  assert.equal(saved.origin, 'material')
  const citation = saved.slides[0].citations[0]
  assert.equal(citation.status, 'verified')
  assert.equal(citation.materialId, material.id)
  assert.equal(citation.unitId, unit.id)
  assert.equal(citation.quote, '两个函数和的导数')
  assert.match(citation.materialContentHash, /^[a-f0-9]{64}$/)
  assert.equal(citation.page, null)

  // Saving the deck closes the evidence context that paid for its excerpts.
  await assert.rejects(
    () => readMaterialUnit(dataDir, 'vue', {
      contextId: context.contextId, materialId: material.id, unitId: unit.id,
    }, { now: NOW + 5 }),
    /已关闭/,
  )

  const handler = createLectureHandler({ dataDir })
  const load = async () => {
    const res = response()
    await handler(httpRequest('GET', `${LECTURE_ROUTE}?subject=vue&lesson=l1`), res)
    assert.equal(res.status, 200)
    return res.json().lecture
  }

  let deck = await load()
  assert.deepEqual(deck.citationSummary, { total: 1, verified: 1, stale: 0, missing: 0, invalid: 0 })
  assert.equal(deck.slides[0].citations[0].statusLabel, '已核验')

  // Tamper with the stored source while leaving the saved hash untouched.
  const contentFile = path.join(dataDir, 'vue', 'materials', material.id, 'content.json')
  const content = JSON.parse(await fs.readFile(contentFile, 'utf8'))
  const stored = content.units.find((item) => item.id === unit.id)
  stored.text = stored.text.replace('两个函数和的导数', '两个函数之和的导数')
  await fs.writeFile(contentFile, JSON.stringify(content))

  deck = await load()
  assert.equal(deck.slides[0].citations[0].status, 'stale')
  assert.equal(deck.slides[0].citations[0].statusLabel, '已失效/需核对')
  assert.equal(deck.slides[0].citations[0].statusReason, '原引文与当前资料不再逐字一致，请重新核对')
  assert.equal(deck.citationSummary.stale, 1)
  assert.equal(deck.citationSummary.verified, 0)
})

test('mixed origins are rejected and a failed citation check leaves the previous lecture untouched', async (t) => {
  const dataDir = await fixture(t)
  const { material } = await importText(dataDir)
  const unit = await unitBy(dataDir, material.id, (item) => item.kind === 'paragraph' && item.chapter === '加法法则')

  const webAndMaterial = deckInput()
  webAndMaterial.origin = 'web'
  webAndMaterial.slides[0].citations = [{ materialId: material.id, unitId: unit.id, quote: '两个函数和的导数' }]
  assert.throws(() => normalizeLecture(webAndMaterial), /不能同时包含资料 citations/)

  const webSourceInMaterial = citedDeckInput(material.id, unit.id, '两个函数和的导数')
  webSourceInMaterial.slides[0].source = { title: 'Example web source' }
  assert.throws(() => normalizeLecture(webSourceInMaterial), /不能填写 source 网页出处/)

  const original = await saveLecture(dataDir, deckInput())
  assert.equal(original.revision, 1)
  const wrongQuote = citedDeckInput(material.id, unit.id, '这句并不在原文里')
  await assert.rejects(() => saveLecture(dataDir, wrongQuote), /与资料原文指定单元不逐字匹配/)

  const afterFailure = await readLecture(dataDir, 'vue', 'l1')
  assert.equal(afterFailure.revision, 1)
  assert.equal(afterFailure.origin, undefined)
  assert.deepEqual(afterFailure.slides[0].citations, [])

  const cited = await saveLecture(dataDir, citedDeckInput(material.id, unit.id, '两个函数和的导数'))
  assert.equal(cited.revision, 2)
  assert.equal(cited.slides[0].citations[0].status, 'verified')
  await assert.rejects(() => deleteMaterial(dataDir, 'vue', material.id), /不能删除|仍被/)

  await fs.rm(path.join(dataDir, 'vue', 'lectures', 'l1.json'))
  const deleted = await deleteMaterial(dataDir, 'vue', material.id)
  assert.equal(deleted.deleted, true)
  assert.equal((await listMaterials(dataDir, 'vue')).length, 0)

  const ghost = await decorateLectureCitations(dataDir, 'vue', cited)
  assert.equal(ghost.citationSummary.missing, 1)
  assert.equal(ghost.slides[0].citations[0].statusLabel, '资料已删除')
})

test('material generation reads only selected evidence, verifies citations, and closes the context', async (t) => {
  const dataDir = await fixture(t)
  const { material } = await importText(dataDir, { now: Date.now() })
  const unit = await unitBy(dataDir, material.id, (item) => item.kind === 'paragraph' && item.chapter === '加法法则')
  let seen = null
  const generated = citedDeckInput(material.id, unit.id, '两个函数和的导数')
  const ctx = {
    get(name) {
      if (name === 'llm') {
        return {
          async *stream(options) {
            seen = options
            yield { type: 'text-delta', text: JSON.stringify(generated) }
          },
        }
      }
      if (name === 'agentDefaultModel') {
        return { currentSelection: () => ({ provider: 'material-provider', model: 'material-model', reasoningEffort: 'high' }) }
      }
      return null
    },
  }

  const deck = await generateLectureDeck(ctx, { dataDir }, { subject: 'vue', lessonId: 'l1', materialId: material.id })
  assert.equal(seen.provider, 'material-provider')
  assert.equal(seen.model, 'material-model')
  assert.equal(seen.messages[0].content[0].type, 'text')
  const prompt = seen.messages[0].content[0].text
  assert.match(prompt, /【资料模式：用户选定的资料证据/)
  assert.match(prompt, /唯一允许引用的资料原文/)
  assert.equal(prompt.includes(material.id), true)
  assert.equal(prompt.includes(unit.id), true)
  assert.match(prompt, /两个函数和的导数/)
  assert.equal(deck.origin, 'material')
  assert.equal(deck.slides[0].citations[0].status, 'verified')
  assert.equal(deck.citationSummary.verified, 1)

  // The successful save closed the evidence context, so a new call is not reused.
  const next = await beginMaterialContext(dataDir, 'vue', { lessonId: 'l1' })
  assert.equal(next.reused, false)
  assert.equal(next.usedChars, 0)
})

test('the material HTTP handler lists, imports, outlines and guards deletes', async (t) => {
  const dataDir = await fixture(t)
  const handler = createMaterialHandler({ dataDir })
  const call = async (method, url, body) => {
    const res = response()
    await handler(httpRequest(method, url, body), res)
    return res
  }
  const base = `${MATERIAL_ROUTE}?subject=vue`

  let res = await call('GET', base)
  assert.equal(res.status, 200)
  assert.deepEqual(res.json(), { ok: true, materials: [] })

  res = await call('POST', MATERIAL_ROUTE, {
    subject: 'vue', name: 'derivatives.md', data: base64(MARKDOWN_TEXT),
  })
  assert.equal(res.status, 200)
  const imported = res.json()
  assert.equal(imported.ok, true)
  assert.equal(imported.duplicate, false)
  const material = imported.material

  res = await call('POST', MATERIAL_ROUTE, {
    subject: 'vue', name: 'derivatives.md', data: base64(MARKDOWN_TEXT),
  })
  assert.equal(res.json().duplicate, true)
  assert.equal(res.json().material.id, material.id)

  res = await call('GET', `${base}&materialId=${material.id}`)
  assert.equal(res.status, 200)
  const detail = res.json()
  assert.equal(detail.material.id, material.id)
  assert.ok(detail.units.length > 0)
  assert.equal('text' in detail.units[0], false)
  assert.ok(Array.isArray(detail.outline))

  const unit = detail.units.find((item) => item.kind === 'paragraph' && item.chapter === '加法法则')
  assert.ok(unit)
  await saveLecture(dataDir, citedDeckInput(material.id, unit.id, '两个函数和的导数'))
  res = await call('DELETE', `${base}&materialId=${material.id}`)
  assert.equal(res.status, 409)
  assert.match(res.json().error, /不能删除|仍被/)

  await fs.rm(path.join(dataDir, 'vue', 'lectures', 'l1.json'))
  res = await call('DELETE', `${base}&materialId=${material.id}`)
  assert.equal(res.status, 200)
  assert.equal(res.json().deleted, true)

  res = await call('PUT', MATERIAL_ROUTE, {})
  assert.equal(res.status, 405)
})

test('the material drawer copy exists in both locales', async () => {
  const source = await fs.readFile(new URL('../lib/client/pages/materials.js', import.meta.url), 'utf8')
  const keys = new Set([...source.matchAll(/\bt\('([^']+)'/g)].map((match) => match[1]))
  assert.ok(keys.size > 0)
  for (const locale of ['zh', 'en']) {
    const data = JSON.parse(await fs.readFile(new URL(`../locale/${locale}.json`, import.meta.url), 'utf8'))
    const panel = data?.panel ?? {}
    const missing = [...keys].filter((key) => typeof panel[key] !== 'string' || panel[key].trim() === '')
    assert.deepEqual(missing, [], `${locale} is missing material drawer copy: ${missing.join(', ')}`)
  }
})

test('the material drawer warns when the full range is selected', async () => {
  const drawer = await fs.readFile(new URL('../lib/client/pages/materials.js', import.meta.url), 'utf8')
  assert.ok(drawer.includes('const coversWholeDocument'), 'the warning should cover all-unit, whole custom-range, and whole chapter selections')
  assert.ok(drawer.includes("(unitFrom === null && unitTo === null)"), 'blank custom limits mean the whole document')
  assert.ok(drawer.includes('(unitFrom === 1 && unitTo === totalUnits)'), 'a custom range spanning the whole document is still the full range')
  assert.ok(drawer.includes('coversWholeDocument && citableCount > 0'), 'all-unit selection should show the range warning')
  assert.ok(drawer.includes("t('materialsAllRangeWarning', { count: citableCount })"), 'the warning should include the selected unit count')
  assert.ok(drawer.includes("t('materialsUnboundedPagesWarning', { count: pageCount })"), 'an unlimited PDF page range should show the range warning')

  const lecture = await fs.readFile(new URL('../lib/client/pages/lecture.js', import.meta.url), 'utf8')
  assert.ok(lecture.includes("startError && materialSelectionRef.current && startError.includes('模型没有返回内容')"), 'empty model replies should point back to narrowing the material range')
  const built = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  assert.ok(built.includes('materialsAllRangeWarning'), 'the warning ships in the built client')

  for (const locale of ['zh', 'en']) {
    const panel = JSON.parse(await fs.readFile(new URL(`../locale/${locale}.json`, import.meta.url), 'utf8')).panel
    assert.match(panel.materialsAllRangeWarning, /\{count\}/)
    assert.match(panel.materialsUnboundedPagesWarning, /\{count\}/)
    assert.equal(typeof panel.lectureStartRangeHint, 'string')
  }
})
