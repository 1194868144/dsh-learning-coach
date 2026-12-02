import assert from 'node:assert/strict'
import test from 'node:test'

import {
  FIGURE_LIMITS,
  normalizeFigure,
  figureFrameAt,
} from '../lib/figure.js'

/** Minimal valid figure: two regions, a stack, a heap, one pointer. */
function baseFigure(extra = {}) {
  return {
    kind: 'figure',
    caption: '栈与堆',
    regions: [
      { id: 'stack', label: '栈', x: 0, y: 0, w: 220, h: 320 },
      { id: 'heap', label: '堆', x: 280, y: 0, w: 260, h: 320 },
    ],
    boxes: [
      { id: 's0', region: 'stack', row: 0, value: 'main()' },
      { id: 's1', region: 'stack', row: 1, value: 'obj:0x1' },
    ],
    nodes: [
      { id: 'o1', region: 'heap', label: 'Object', x: 40, y: 40 },
    ],
    links: [
      { from: 's1', to: 'o1', kind: 'reference', label: '指向' },
    ],
    ...extra,
  }
}

test('a well-formed figure normalizes without loss', () => {
  const fig = normalizeFigure(baseFigure(), 'slides[0].figure')
  assert.equal(fig.regions.length, 2)
  assert.equal(fig.boxes.length, 2)
  assert.equal(fig.nodes.length, 1)
  assert.equal(fig.links.length, 1)
  assert.equal(fig.regions[0].label, '栈')
  // Frames default to one static frame so callers do not need to branch.
  assert.equal(fig.frames.length, 1)
  assert.deepEqual(fig.frames[0].show, ['s0', 's1', 'o1'])
})

test('four primitives cover the stack/heap lesson without new shapes', () => {
  // The acceptance criterion the product owner set: a picture beats prose only
  // when the picture is clear. Stack/heap is the canonical case — a vertical
  // box column, a loose node, and an arrow between them.
  const fig = normalizeFigure(baseFigure(), 'x')
  const kinds = new Set([
    ...fig.regions.map(() => 'region'),
    ...fig.boxes.map(() => 'boxes'),
    ...fig.nodes.map(() => 'nodes'),
    ...fig.links.map(() => 'links'),
  ])
  assert.deepEqual([...kinds].sort(), ['boxes', 'links', 'nodes', 'region'])
})

test('frames advance the picture, so push/pop can animate', () => {
  const fig = normalizeFigure(baseFigure({
    frames: [
      { show: ['s0'], note: '只有 main 帧' },
      { show: ['s0', 's1'], note: '压入一个引用' },
      { show: ['s0', 's1', 'o1'], note: '堆上出现对象' },
      { show: ['s0'], note: '弹出' },
    ],
  }), 'x')
  assert.equal(fig.frames.length, 4)
  // Frames are evenly distributed over 0..1: with 4 frames each owns a quarter.
  assert.deepEqual(figureFrameAt(fig, 0).show, ['s0'])
  assert.deepEqual(figureFrameAt(fig, 0.25).show, ['s0', 's1'])
  assert.deepEqual(figureFrameAt(fig, 0.5).show, ['s0', 's1', 'o1'])
  assert.deepEqual(figureFrameAt(fig, 0.75).show, ['s0'])
  assert.deepEqual(figureFrameAt(fig, 0.99).show, ['s0'])
  // Out-of-range and NaN must not throw; they clamp.
  assert.deepEqual(figureFrameAt(fig, -1).show, ['s0'])
  assert.deepEqual(figureFrameAt(fig, 2).show, ['s0'])
  assert.deepEqual(figureFrameAt(fig, Number.NaN).show, ['s0'])
})

test('every referenced id must exist in the same figure', () => {
  assert.throws(() => normalizeFigure(baseFigure({
    links: [{ from: 's1', to: 'ghost' }],
  }), 'f'), /未知节点/)
  assert.throws(() => normalizeFigure(baseFigure({
    boxes: [{ id: 'bad', region: 'nope', row: 0, value: 'x' }],
  }), 'f'), /未知区域/)
  assert.throws(() => normalizeFigure(baseFigure({
    frames: [{ show: ['s0', 'ghost'] }],
  }), 'f'), /未知节点/)
})

test('limits are enforced so one page cannot blow up the board', () => {
  const tooMany = { ...baseFigure(), boxes: [] }
  for (let i = 0; i < FIGURE_LIMITS.maxBoxes + 1; i += 1) {
    tooMany.boxes.push({ id: `b${i}`, region: 'stack', row: i, value: 'x' })
  }
  assert.throws(() => normalizeFigure(tooMany, 'f'), /格子/)
  assert.throws(() => normalizeFigure(baseFigure({ regions: [] }), 'f'), /region/i)
  assert.throws(() => normalizeFigure(baseFigure({ caption: '' , regions: [] }), 'f'), /region/i)
})

test('coordinates must be numbers and stay inside their region', () => {
  assert.throws(() => normalizeFigure(baseFigure({
    regions: [{ id: 'stack', label: '栈', x: 0, y: 0, w: 0, h: 320 }],
  }), 'f'), /宽/)
  assert.throws(() => normalizeFigure(baseFigure({
    nodes: [{ id: 'o1', region: 'heap', label: 'x', x: -1, y: 0 }],
  }), 'f'), /坐标/)
})

test('link labels and kinds are optional with sane defaults', () => {
  const fig = normalizeFigure(baseFigure({
    links: [{ from: 's1', to: 'o1' }],
  }), 'f')
  assert.equal(fig.links[0].kind, 'link')
  assert.equal(fig.links[0].label, '')
})

test('a figure carries its own narration slice so TTS can talk about it', () => {
  // The learner must hear what the picture shows; otherwise the figure is a
  // silent decoration.
  const fig = normalizeFigure(baseFigure({ say: '栈里存的是引用，堆里才是对象本体。' }), 'f')
  assert.equal(fig.say.length > 0, true)
})
