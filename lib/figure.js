/**
 * Diagram primitive for lecture slides.
 *
 * The product rule for this module: a picture earns its place only when it is
 * clearer than the sentence it replaces. So instead of a shape zoo (stack /
 * tree / queue / graph), the deck carries four geometric primitives that
 * compose into all of them:
 *
 *   region — a labelled zone on the canvas (the "stack area", the "heap area")
 *   boxes  — a column or row of cells inside a region (stack frames, array)
 *   nodes  — a loose shape inside a region (heap object, tree node)
 *   links  — an arrow between any two of the above (reference, next, flow)
 *
 * A stack is one region + a vertical `boxes` column + a `top` marker. A heap is
 * one region + loose `nodes` + arrows from stack cells. A binary tree is nodes
 * placed by level plus links. Nothing else needs a new primitive.
 *
 * Animation is `frames`: each frame names the ids that are visible (and may
 * restyle them). `figureFrameAt` maps the page's 0..1 narration progress onto
 * one of those frames, so the picture moves in step with the voice instead of
 * looping on its own clock.
 *
 * @module dsh-learning-coach/figure
 */

export const FIGURE_LIMITS = Object.freeze({
  maxRegions: 4,
  maxBoxes: 24,
  maxNodes: 16,
  maxLinks: 32,
  maxFrames: 12,
  maxValueChars: 40,
  maxLabelChars: 40,
  maxSayChars: 600,
  /** Canvas is measured in board units, matching BOARD_COL (600). */
  maxWidth: 600,
  maxHeight: 520,
})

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
  return reqText(value, field, max)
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

function normalizeBox(raw, index, seen, regionIds) {
  const field = `figure.boxes[${index}]`
  if (!isPlainObject(raw)) throw new Error(`${field} 必须是对象`)
  const id = reqId(raw.id, `${field}.id`)
  if (seen.has(id)) throw new Error(`${field}.id 重复：${id}`)
  seen.add(id)
  const region = reqId(raw.region, `${field}.region`)
  if (!regionIds.has(region)) throw new Error(`${field}.region 指向未知区域：${region}`)
  const row = raw.row === undefined ? index : reqNumber(raw.row, `${field}.row`)
  return {
    id,
    region,
    row,
    value: optText(raw.value, `${field}.value`, FIGURE_LIMITS.maxValueChars),
    // A stack cell can be marked as the moving head/top pointer.
    marker: optText(raw.marker, `${field}.marker`, FIGURE_LIMITS.maxLabelChars),
  }
}

function normalizeNode(raw, index, seen, regionIds) {
  const field = `figure.nodes[${index}]`
  if (!isPlainObject(raw)) throw new Error(`${field} 必须是对象`)
  const id = reqId(raw.id, `${field}.id`)
  if (seen.has(id)) throw new Error(`${field}.id 重复：${id}`)
  seen.add(id)
  const region = reqId(raw.region, `${field}.region`)
  if (!regionIds.has(region)) throw new Error(`${field}.region 指向未知区域：${region}`)
  const x = reqNumber(raw.x ?? 0, `${field}.x`)
  const y = reqNumber(raw.y ?? 0, `${field}.y`)
  if (x < 0 || y < 0) throw new Error(`${field} 坐标必须非负`)
  return {
    id,
    region,
    x,
    y,
    label: optText(raw.label, `${field}.label`, FIGURE_LIMITS.maxValueChars),
    shape: raw.shape === 'circle' ? 'circle' : 'box',
  }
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
 * @param {unknown} raw
 * @param {string} [field]
 */
export function normalizeFigure(raw, field = 'figure') {
  if (!isPlainObject(raw)) throw new Error(`${field} 必须是对象`)
  if (!Array.isArray(raw.regions) || raw.regions.length === 0) {
    throw new Error(`${field}.regions 至少要有 1 个区域（region）`)
  }
  if (raw.regions.length > FIGURE_LIMITS.maxRegions) {
    throw new Error(`${field}.regions 最多 ${FIGURE_LIMITS.maxRegions} 个`)
  }
  const regionSeen = new Set()
  const regions = raw.regions.map((item, i) => normalizeRegion(item, i, regionSeen))

  const rawBoxes = raw.boxes === undefined ? [] : raw.boxes
  const rawNodes = raw.nodes === undefined ? [] : raw.nodes
  const rawLinks = raw.links === undefined ? [] : raw.links
  const rawFrames = raw.frames === undefined ? null : raw.frames
  if (!Array.isArray(rawBoxes)) throw new Error(`${field}.boxes 必须是数组`)
  if (!Array.isArray(rawNodes)) throw new Error(`${field}.nodes 必须是数组`)
  if (!Array.isArray(rawLinks)) throw new Error(`${field}.links 必须是数组`)
  if (rawBoxes.length > FIGURE_LIMITS.maxBoxes) {
    throw new Error(`${field}.boxes 最多 ${FIGURE_LIMITS.maxBoxes} 个格子`)
  }
  if (rawNodes.length > FIGURE_LIMITS.maxNodes) {
    throw new Error(`${field}.nodes 最多 ${FIGURE_LIMITS.maxNodes} 个节点`)
  }
  if (rawLinks.length > FIGURE_LIMITS.maxLinks) {
    throw new Error(`${field}.links 最多 ${FIGURE_LIMITS.maxLinks} 条连线`)
  }

  const itemSeen = new Set()
  const boxes = rawBoxes.map((item, i) => normalizeBox(item, i, itemSeen, regionSeen))
  const nodes = rawNodes.map((item, i) => normalizeNode(item, i, itemSeen, regionSeen))
  if (boxes.length === 0 && nodes.length === 0) {
    throw new Error(`${field} 至少要有一个格子或节点；空图等于没有图`)
  }
  const allIds = new Set([...boxes.map((b) => b.id), ...nodes.map((n) => n.id)])

  const links = rawLinks.map((item, i) => normalizeLink(item, i, allIds))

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
    links,
    frames,
  }
}

/**
 * Pick the frame that matches a 0..1 position in the page's narration.
 * Frames are evenly distributed; the last one holds to 1.0.
 *
 * @param {object} figure a normalized figure
 * @param {number} ratio
 * @returns {{show: string[], focus: string, note: string}}
 */
export function figureFrameAt(figure, ratio) {
  const frames = Array.isArray(figure?.frames) && figure.frames.length > 0
    ? figure.frames
    : [{ show: [], focus: '', note: '' }]
  const raw = Number.isFinite(ratio) ? ratio : 0
  const clamped = Math.min(0.999999, Math.max(0, raw))
  const index = Math.min(frames.length - 1, Math.floor(clamped * frames.length))
  return frames[index]
}
