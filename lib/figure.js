/**
 * Diagram primitive for lecture slides.
 *
 * The product rule for this module: a picture earns its place only when it is
 * clearer than the sentence it replaces. So the deck carries a small set of
 * geometric primitives that compose into the usual pictures:
 *
 *   region   — a labelled zone on the canvas (the "stack area", the "heap area")
 *   boxes    — a column or row of cells inside a region (stack frames, array)
 *   nodes    — a loose shape inside a region (heap object, tree node)
 *   shapes   — free geometry anchored on the canvas itself (line, arrow,
 *              rect, text, brace, polyline) for the cases the other three
 *              cannot say
 *   links    — an arrow between any two of the above (reference, next, flow)
 *
 * The coordinates are written down explicitly so the writer (an LLM) and the
 * two renderers (SVG in the browser, canvas for the JPEG export) cannot drift:
 *
 *   - origin is the top-left corner of the board canvas; x grows right, y grows down
 *   - the canvas is BOARD_COL (600) wide and at most maxHeight (520) tall, in board
 *     units; there is no separate pixel/mm unit to convert
 *   - region / box / shape coordinates are absolute on that canvas
 *   - node coordinates are relative to their region (region.x + node.x)
 *   - a stack region stacks its boxes bottom-up: row 0 sits on the bottom edge
 *   - text is 13 units tall, centred unless `align` says otherwise
 *
 * A stack is one region + a vertical `boxes` column + a `top` marker. A heap is
 * one region + loose `nodes` + arrows from stack cells. A binary tree is nodes
 * placed by level plus links. A timeline is a `line` with `text` labels. A
 * layered box model (margin / border / padding / content) is nested `rect`s with
 * `tone`, dimension `arrow`s with `double`, and `brace`s under the spans.
 *
 * Only three extra knobs exist, and each one exists because a real diagram
 * needed it: `tone` (five theme colours, no arbitrary hex), `dash` (lines are
 * dashed by default, solid for structural edges) and `double` (two-headed
 * arrows for measurements).
 *
 * Animation is `frames`: each frame names the ids that are visible (and may
 * restyle them). `figureFrameAt` maps the page's 0..1 narration progress onto
 * one of those frames, so the picture moves in step with the voice instead of
 * looping on its own clock.
 *
 * @module dsh-learning-coach/figure
 */

import { FIGURE_LIMITS, FIGURE_NODE_SIZE, figureFrameAt, layoutFigure } from './figure-geometry.js'

export { FIGURE_LIMITS, figureFrameAt }

/** Free-geometry primitives. Unknown types are rejected at save time. */
export const SHAPE_TYPES = Object.freeze(['line', 'arrow', 'rect', 'text', 'brace', 'polyline'])
export const SHAPE_TONES = Object.freeze(['brand', 'success', 'warn', 'danger', 'neutral'])

const ALIGNMENTS = ['left', 'center', 'right']
const MAX_POLYLINE_POINTS = 8
const MAX_TEXT_LINES = 3
const MIN_POLYLINE_POINTS = 2

const ID_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$/

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function reqText(value, field, max) {
  if (typeof value !== 'string') throw new Error(`${field} 必须是字符串`)
  const trimmed = value.trim()
  if (trimmed === '') throw new Error(`${field} 不能为空`)
  if (trimmed.length > max) throw new Error(`${field} 太长（最多 ${max} 字符）`)
  return trimmed
}

function optText(value, field, max) {
  if (value === undefined || value === null) return ''
  // A saved deck keeps every optional text as `''`, so an empty string means
  // "absent" and must survive a round-trip instead of failing validation.
  if (typeof value !== 'string') throw new Error(`${field} 必须是字符串`)
  const trimmed = value.trim()
  if (trimmed === '') return ''
  if (trimmed.length > max) throw new Error(`${field} 太长（最多 ${max} 字符）`)
  return trimmed
}

function reqId(value, field) {
  if (typeof value !== 'string' || !ID_RE.test(value)) {
    throw new Error(`${field} 必须是 1-32 位字母/数字/下划线/连字符，且以字母或数字开头`)
  }
  return value
}

function reqNumber(value, field) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`${field} 必须是数字`)
  }
  return value
}

function checkCanvasPoint(x, y, field) {
  if (x < 0) throw new Error(`${field} 的 x 必须在 0..${FIGURE_LIMITS.maxWidth} 之间`)
  if (x > FIGURE_LIMITS.maxWidth) throw new Error(`${field} 超出画布宽度 ${FIGURE_LIMITS.maxWidth}`)
  if (y < 0) throw new Error(`${field} 的 y 必须在 0..${FIGURE_LIMITS.maxHeight} 之间`)
  if (y > FIGURE_LIMITS.maxHeight) throw new Error(`${field} 超出画布高度 ${FIGURE_LIMITS.maxHeight}`)
}

function normalizeRegion(raw, index, seen) {
  const field = `figure.regions[${index}]`
  if (!isPlainObject(raw)) throw new Error(`${field} 必须是对象`)
  const id = reqId(raw.id, `${field}.id`)
  if (seen.has(id)) throw new Error(`${field}.id 重复：${id}`)
  seen.add(id)
  const w = reqNumber(raw.w, `${field}.w`)
  const h = reqNumber(raw.h, `${field}.h`)
  if (w <= 0) throw new Error(`${field}.w 宽度必须大于 0`)
  if (h <= 0) throw new Error(`${field}.h 高度必须大于 0`)
  const x = reqNumber(raw.x ?? 0, `${field}.x`)
  const y = reqNumber(raw.y ?? 0, `${field}.y`)
  if (x < 0 || y < 0) throw new Error(`${field} 坐标必须非负`)
  if (x + w > FIGURE_LIMITS.maxWidth) throw new Error(`${field} 超出画布宽度 ${FIGURE_LIMITS.maxWidth}`)
  if (y + h > FIGURE_LIMITS.maxHeight) throw new Error(`${field} 超出画布高度 ${FIGURE_LIMITS.maxHeight}`)
  return {
    id,
    label: optText(raw.label, `${field}.label`, FIGURE_LIMITS.maxLabelChars),
    x, y, w, h,
  }
}

function normalizeBox(raw, index, seen, regionById) {
  const field = `figure.boxes[${index}]`
  if (!isPlainObject(raw)) throw new Error(`${field} 必须是对象`)
  const id = reqId(raw.id, `${field}.id`)
  if (seen.has(id)) throw new Error(`${field}.id 重复：${id}`)
  seen.add(id)
  const region = reqId(raw.region, `${field}.region`)
  const regionObj = regionById.get(region)
  if (!regionObj) throw new Error(`${field}.region 指向未知区域：${region}`)
  const row = raw.row === undefined ? index : reqNumber(raw.row, `${field}.row`)
  let w
  if (raw.w !== undefined && raw.w !== null) {
    w = reqNumber(raw.w, `${field}.w`)
    if (w <= 0) throw new Error(`${field}.w 宽度必须大于 0`)
    if (regionObj.x + 14 + w > FIGURE_LIMITS.maxWidth) {
      throw new Error(`${field} 超出画布宽度 ${FIGURE_LIMITS.maxWidth}`)
    }
  }
  return {
    id,
    region,
    row,
    ...(w !== undefined ? { w } : {}),
    value: optText(raw.value, `${field}.value`, FIGURE_LIMITS.maxValueChars),
    // A stack cell can be marked as the moving head/top pointer.
    marker: optText(raw.marker, `${field}.marker`, FIGURE_LIMITS.maxLabelChars),
  }
}

function normalizeNode(raw, index, seen, regionById) {
  const field = `figure.nodes[${index}]`
  if (!isPlainObject(raw)) throw new Error(`${field} 必须是对象`)
  const id = reqId(raw.id, `${field}.id`)
  if (seen.has(id)) throw new Error(`${field}.id 重复：${id}`)
  seen.add(id)
  const region = reqId(raw.region, `${field}.region`)
  const regionObj = regionById.get(region)
  if (!regionObj) throw new Error(`${field}.region 指向未知区域：${region}`)
  const x = reqNumber(raw.x ?? 0, `${field}.x`)
  const y = reqNumber(raw.y ?? 0, `${field}.y`)
  if (x < 0 || y < 0) throw new Error(`${field} 坐标必须非负`)
  let w
  let h
  if (raw.w !== undefined && raw.w !== null) {
    w = reqNumber(raw.w, `${field}.w`)
    if (w <= 0) throw new Error(`${field}.w 宽度必须大于 0`)
  }
  if (raw.h !== undefined && raw.h !== null) {
    h = reqNumber(raw.h, `${field}.h`)
    if (h <= 0) throw new Error(`${field}.h 高度必须大于 0`)
  }
  const checkW = w ?? FIGURE_NODE_SIZE
  const checkH = h ?? FIGURE_NODE_SIZE
  if (regionObj.x + x + checkW > FIGURE_LIMITS.maxWidth) {
    throw new Error(`${field} 超出画布宽度 ${FIGURE_LIMITS.maxWidth}`)
  }
  if (regionObj.y + y + checkH > FIGURE_LIMITS.maxHeight) {
    throw new Error(`${field} 超出画布高度 ${FIGURE_LIMITS.maxHeight}`)
  }
  return {
    id,
    region,
    x,
    y,
    ...(w !== undefined ? { w } : {}),
    ...(h !== undefined ? { h } : {}),
    label: optText(raw.label, `${field}.label`, FIGURE_LIMITS.maxValueChars),
    shape: raw.shape === 'circle' ? 'circle' : 'box',
  }
}

/**
 * A free shape: `{ id, type, x, y, w, h, text, size, align, points }`.
 *
 * `x/y` is the anchor. For `line` / `arrow` the second point is `x+w, y+h`, so
 * negative `w`/`h` point left/up; for `polyline` `points` are offsets from the
 * anchor; for `rect` `w/h` are the size; for `text` the anchor is the text
 * baseline start.
 */
function normalizeShape(raw, index, seen) {
  const field = `figure.shapes[${index}]`
  if (!isPlainObject(raw)) throw new Error(`${field} 必须是对象`)
  const id = reqId(raw.id, `${field}.id`)
  if (seen.has(id)) throw new Error(`${field}.id 重复：${id}`)
  seen.add(id)
  const type = raw.type
  if (!SHAPE_TYPES.includes(type)) {
    throw new Error(`${field}.type 必须是 ${SHAPE_TYPES.join(' / ')} 之一`)
  }
  const x = reqNumber(raw.x ?? 0, `${field}.x`)
  const y = reqNumber(raw.y ?? 0, `${field}.y`)
  checkCanvasPoint(x, y, `${field} 起点`)
  const tone = raw.tone === undefined || raw.tone === '' ? '' : String(raw.tone)
  if (tone !== '' && !SHAPE_TONES.includes(tone)) {
    throw new Error(`${field}.tone 必须是 ${SHAPE_TONES.join(' / ')} 之一`)
  }
  // 线条默认是虚线（表示"关系/推导"），要实线就显式 dash:false。
  const dash = raw.dash === undefined ? true : raw.dash === true

  const base = {
    id,
    type,
    x,
    y,
    w: 0,
    h: 0,
    text: type === 'text' ? '' : optText(raw.text, `${field}.text`, FIGURE_LIMITS.maxValueChars),
    size: FIGURE_LIMITS.defaultTextSize,
    align: 'left',
    points: [],
    tone,
    dash,
    fill: raw.fill !== false,
    double: false,
    side: 'bottom',
    label: optText(raw.label, `${field}.label`, FIGURE_LIMITS.maxLabelChars),
  }

  if (type === 'line' || type === 'arrow') {
    const w = reqNumber(raw.w ?? 0, `${field}.w`)
    const h = reqNumber(raw.h ?? 0, `${field}.h`)
    if (w === 0 && h === 0) throw new Error(`${field} 的终点不能和起点重合`)
    checkCanvasPoint(x + w, y + h, `${field} 终点`)
    return { ...base, w, h, double: type === 'arrow' && raw.double === true }
  }

  if (type === 'rect') {
    const w = reqNumber(raw.w, `${field}.w`)
    const h = reqNumber(raw.h, `${field}.h`)
    if (w <= 0) throw new Error(`${field}.w 宽度必须大于 0`)
    if (h <= 0) throw new Error(`${field}.h 高度必须大于 0`)
    if (x + w > FIGURE_LIMITS.maxWidth) throw new Error(`${field} 超出画布宽度 ${FIGURE_LIMITS.maxWidth}`)
    if (y + h > FIGURE_LIMITS.maxHeight) throw new Error(`${field} 超出画布高度 ${FIGURE_LIMITS.maxHeight}`)
    return {
      ...base,
      w,
      h,
      align: ALIGNMENTS.includes(raw.align) ? raw.align : 'center',
    }
  }

  if (type === 'text') {
    const rawLines = typeof raw.text === 'string' ? raw.text.split('\n') : []
    const lines = rawLines.map((line) => line.trimEnd())
    if (lines.length === 0 || lines.every((line) => line.trim() === '')) {
      throw new Error(`${field}.text 不能为空（text 形状必须有文字）`)
    }
    if (lines.length > MAX_TEXT_LINES) {
      throw new Error(`${field}.text 最多 ${MAX_TEXT_LINES} 行（用 \\n 换行）`)
    }
    for (const line of lines) {
      if (line.length > FIGURE_LIMITS.maxValueChars) {
        throw new Error(`${field}.text 每一行最多 ${FIGURE_LIMITS.maxValueChars} 个字`)
      }
    }
    const size = raw.size === undefined
      ? FIGURE_LIMITS.defaultTextSize
      : reqNumber(raw.size, `${field}.size`)
    if (size < FIGURE_LIMITS.minTextSize || size > FIGURE_LIMITS.maxTextSize) {
      throw new Error(`${field}.size 必须在 ${FIGURE_LIMITS.minTextSize}..${FIGURE_LIMITS.maxTextSize} 之间`)
    }
    const bottom = y + (lines.length - 1) * size * 1.35 + size
    if (bottom > FIGURE_LIMITS.maxHeight) {
      throw new Error(`${field} 超出画布高度 ${FIGURE_LIMITS.maxHeight}`)
    }
    return {
      ...base,
      text: lines.join('\n'),
      lines,
      size,
      align: ALIGNMENTS.includes(raw.align) ? raw.align : 'left',
    }
  }

  if (type === 'brace') {
    const w = reqNumber(raw.w, `${field}.w`)
    if (w <= 0) throw new Error(`${field}.w 宽度必须大于 0`)
    if (x + w > FIGURE_LIMITS.maxWidth) throw new Error(`${field} 超出画布宽度 ${FIGURE_LIMITS.maxWidth}`)
    const h = raw.h === undefined ? 12 : reqNumber(raw.h, `${field}.h`)
    if (h < 6 || h > 40) throw new Error(`${field}.h 必须在 6..40 之间`)
    const side = raw.side === 'top' ? 'top' : 'bottom'
    const label = optText(raw.label, `${field}.label`, FIGURE_LIMITS.maxLabelChars)
    const reach = y + (side === 'bottom' ? h + 26 : 0)
    if (reach > FIGURE_LIMITS.maxHeight) {
      throw new Error(`${field} 超出画布高度 ${FIGURE_LIMITS.maxHeight}（花括号加标签要留出空间）`)
    }
    return { ...base, w, h, side, label }
  }

  // polyline
  if (!Array.isArray(raw.points)) throw new Error(`${field}.points 必须是 [dx, dy] 数组的数组`)
  if (raw.points.length < MIN_POLYLINE_POINTS || raw.points.length > MAX_POLYLINE_POINTS) {
    throw new Error(`${field}.points 需要 ${MIN_POLYLINE_POINTS}-${MAX_POLYLINE_POINTS} 个点`)
  }
  const points = raw.points.map((pair, i) => {
    if (!Array.isArray(pair) || pair.length !== 2) {
      throw new Error(`${field}.points[${i}] 必须是 [dx, dy] 两个数字`)
    }
    const dx = reqNumber(pair[0], `${field}.points[${i}][0]`)
    const dy = reqNumber(pair[1], `${field}.points[${i}][1]`)
    checkCanvasPoint(x + dx, y + dy, `${field}.points[${i}]`)
    return [dx, dy]
  })
  return { ...base, points }
}

function normalizeLink(raw, index, knownIds) {
  const field = `figure.links[${index}]`
  if (!isPlainObject(raw)) throw new Error(`${field} 必须是对象`)
  const from = reqId(raw.from, `${field}.from`)
  const to = reqId(raw.to, `${field}.to`)
  if (!knownIds.has(from)) throw new Error(`${field}.from 指向未知节点：${from}`)
  if (!knownIds.has(to)) throw new Error(`${field}.to 指向未知节点：${to}`)
  const kind = raw.kind === 'reference' ? 'reference' : 'link'
  return {
    from,
    to,
    kind,
    label: optText(raw.label, `${field}.label`, FIGURE_LIMITS.maxLabelChars),
  }
}

function normalizeFrame(raw, index, allIds) {
  const field = `figure.frames[${index}]`
  if (!isPlainObject(raw)) throw new Error(`${field} 必须是对象`)
  if (!Array.isArray(raw.show)) throw new Error(`${field}.show 必须是 id 数组`)
  const show = raw.show.map((id, i) => {
    const value = reqId(id, `${field}.show[${i}]`)
    if (!allIds.has(value)) throw new Error(`${field}.show 指向未知节点：${value}`)
    return value
  })
  // Highlight one id (the cell the narration is talking about right now).
  let focus = ''
  if (raw.focus !== undefined && raw.focus !== '') {
    focus = reqId(raw.focus, `${field}.focus`)
    if (!allIds.has(focus)) throw new Error(`${field}.focus 指向未知节点：${focus}`)
  }
  return {
    show,
    focus,
    note: optText(raw.note, `${field}.note`, FIGURE_LIMITS.maxLabelChars),
  }
}

/**
 * Validate one slide's `figure`. Throws with a field path on bad input so the
 * coach (an LLM writing the deck) can correct itself from the message.
 *
 * A figure needs at least one drawn thing — a box, a node or a shape. Regions
 * are only required when boxes or nodes point at them, so a bare `line` + `text`
 * timeline is legal on its own.
 *
 * @param {unknown} raw
 * @param {string} [field]
 */
export function normalizeFigure(raw, field = 'figure') {
  if (!isPlainObject(raw)) throw new Error(`${field} 必须是对象`)
  const rawRegions = raw.regions === undefined ? [] : raw.regions
  if (!Array.isArray(rawRegions)) throw new Error(`${field}.regions 必须是数组`)
  if (rawRegions.length > FIGURE_LIMITS.maxRegions) {
    throw new Error(`${field}.regions 最多 ${FIGURE_LIMITS.maxRegions} 个`)
  }
  const regionSeen = new Set()
  const regions = rawRegions.map((item, i) => normalizeRegion(item, i, regionSeen))
  const regionById = new Map(regions.map((region) => [region.id, region]))

  const rawBoxes = raw.boxes === undefined ? [] : raw.boxes
  const rawNodes = raw.nodes === undefined ? [] : raw.nodes
  const rawShapes = raw.shapes === undefined ? [] : raw.shapes
  const rawLinks = raw.links === undefined ? [] : raw.links
  const rawFrames = raw.frames === undefined ? null : raw.frames
  if (!Array.isArray(rawBoxes)) throw new Error(`${field}.boxes 必须是数组`)
  if (!Array.isArray(rawNodes)) throw new Error(`${field}.nodes 必须是数组`)
  if (!Array.isArray(rawShapes)) throw new Error(`${field}.shapes 必须是数组`)
  if (!Array.isArray(rawLinks)) throw new Error(`${field}.links 必须是数组`)
  if (rawBoxes.length > FIGURE_LIMITS.maxBoxes) {
    throw new Error(`${field}.boxes 最多 ${FIGURE_LIMITS.maxBoxes} 个格子`)
  }
  if (rawNodes.length > FIGURE_LIMITS.maxNodes) {
    throw new Error(`${field}.nodes 最多 ${FIGURE_LIMITS.maxNodes} 个节点`)
  }
  if (rawShapes.length > FIGURE_LIMITS.maxShapes) {
    throw new Error(`${field}.shapes 最多 ${FIGURE_LIMITS.maxShapes} 个形状`)
  }
  if (rawLinks.length > FIGURE_LIMITS.maxLinks) {
    throw new Error(`${field}.links 最多 ${FIGURE_LIMITS.maxLinks} 条连线`)
  }
  if (rawBoxes.length + rawNodes.length > 0 && regions.length === 0) {
    throw new Error(`${field}.boxes/nodes 必须有 regions：格子或节点要放在一个区域里`)
  }

  const itemSeen = new Set()
  const boxes = rawBoxes.map((item, i) => normalizeBox(item, i, itemSeen, regionById))
  const nodes = rawNodes.map((item, i) => normalizeNode(item, i, itemSeen, regionById))
  const shapes = rawShapes.map((item, i) => normalizeShape(item, i, itemSeen))
  if (boxes.length === 0 && nodes.length === 0 && shapes.length === 0) {
    throw new Error(`${field} 至少要有一个格子、节点或形状；空图等于没有图`)
  }
  const allIds = new Set([
    ...boxes.map((b) => b.id),
    ...nodes.map((n) => n.id),
    ...shapes.map((s) => s.id),
  ])

  const links = rawLinks.map((item, i) => normalizeLink(item, i, allIds))

  // Check geometric sanity after layout: reject colliding nodes, colliding
  // box+node pairs that could not be separated, and links whose endpoints overlap.
  const layout = layoutFigure({ regions, boxes, nodes, shapes, links }, 0)
  const overlapAmount = (a, b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 2
    && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 2
  for (let i = 0; i < layout.nodes.length; i += 1) {
    for (let j = i + 1; j < layout.nodes.length; j += 1) {
      if (overlapAmount(layout.nodes[i].rect, layout.nodes[j].rect)) {
        throw new Error(`${field} 中的节点 ${layout.nodes[i].id} 与 ${layout.nodes[j].id} 位置重叠，请拉开间距`)
      }
    }
    for (const box of layout.boxes) {
      if (overlapAmount(box.rect, layout.nodes[i].rect)) {
        throw new Error(`${field} 中的格子 ${box.id} 与节点 ${layout.nodes[i].id} 重叠；请把节点放到右侧或放进另一个 region`)
      }
    }
  }
  for (const link of links) {
    const from = layout.byId.get(link.from)
    const to = layout.byId.get(link.to)
    if (from && to && overlapAmount(from.rect, to.rect)) {
      throw new Error(`${field} 中的连线 ${link.from} -> ${link.to} 两端图形重叠，请拉开距离`)
    }
  }

  let frames
  if (rawFrames === null) {
    // A static figure shows everything. Frames are opt-in.
    frames = [{ show: [...allIds], focus: '', note: '' }]
  } else {
    if (!Array.isArray(rawFrames) || rawFrames.length === 0) {
      throw new Error(`${field}.frames 必须是非空数组，或省略表示静态图`)
    }
    if (rawFrames.length > FIGURE_LIMITS.maxFrames) {
      throw new Error(`${field}.frames 最多 ${FIGURE_LIMITS.maxFrames} 帧`)
    }
    frames = rawFrames.map((item, i) => normalizeFrame(item, i, allIds))
  }

  return {
    kind: 'figure',
    caption: optText(raw.caption, `${field}.caption`, FIGURE_LIMITS.maxLabelChars),
    // The narration slice that talks about this picture. Kept on the figure so
    // the board can keep voice and drawing in the same beat.
    say: optText(raw.say, `${field}.say`, FIGURE_LIMITS.maxSayChars),
    regions,
    boxes,
    nodes,
    shapes,
    links,
    frames,
  }
}
