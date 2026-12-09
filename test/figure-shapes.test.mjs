import assert from 'node:assert/strict'
import test from 'node:test'

import { FIGURE_LIMITS, SHAPE_TYPES, figureFrameAt, normalizeFigure } from '../lib/figure.js'

function shapesOnly(shapes, extra = {}) {
  return normalizeFigure({ caption: '示意图', shapes, ...extra })
}

test('a figure made only of shapes needs no region', () => {
  const figure = shapesOnly([
    { id: 'rule', type: 'line', x: 20, y: 60, w: 360, h: 0 },
    { id: 'note', type: 'text', x: 20, y: 40, text: '一条分隔线' },
  ])
  assert.equal(figure.kind, 'figure')
  assert.deepEqual(figure.regions, [])
  assert.deepEqual(figure.shapes.map((item) => item.type), ['line', 'text'])
  assert.deepEqual(figure.frames[0].show, ['rule', 'note'])
})

test('shape types are the documented six', () => {
  assert.deepEqual([...SHAPE_TYPES], ['line', 'arrow', 'rect', 'text', 'brace', 'polyline'])
  assert.throws(
    () => shapesOnly([{ id: 'x', type: 'circle', x: 0, y: 0 }]),
    /必须是 line \/ arrow \/ rect \/ text \/ brace \/ polyline 之一/,
  )
})

test('lines take an end point and may point backwards', () => {
  const line = shapesOnly([{ id: 'back', type: 'line', x: 500, y: 100, w: -400, h: 0 }]).shapes[0]
  assert.equal(line.x, 500)
  assert.equal(line.w, -400)
  assert.throws(
    () => shapesOnly([{ id: 'dot', type: 'line', x: 10, y: 10 }]),
    /终点不能和起点重合/,
  )
  assert.throws(
    () => shapesOnly([{ id: 'long', type: 'line', x: 0, y: 0, w: 601, h: 0 }]),
    /超出画布宽度 600/,
  )
})

test('rects must fit the board and stay positive', () => {
  const rect = shapesOnly([{ id: 'box', type: 'rect', x: 40, y: 120, w: 160, h: 24, text: '命令行' }])
  assert.equal(rect.shapes[0].align, 'center')
  assert.throws(
    () => shapesOnly([{ id: 'wide', type: 'rect', x: 500, y: 0, w: 200, h: 20 }]),
    /超出画布宽度/,
  )
  assert.throws(
    () => shapesOnly([{ id: 'flat', type: 'rect', x: 0, y: 0, w: 0, h: 20 }]),
    /宽度必须大于 0/,
  )
})

test('text shapes need text and a sane size', () => {
  const text = shapesOnly([{ id: 't', type: 'text', x: 10, y: 10, text: '标签', size: 18, align: 'right' }])
  assert.equal(text.shapes[0].size, 18)
  assert.equal(text.shapes[0].align, 'right')
  assert.equal(shapesOnly([{ id: 't2', type: 'text', x: 10, y: 10, text: 'x', align: 'weird' }]).shapes[0].align, 'left')
  assert.throws(
    () => shapesOnly([{ id: 't3', type: 'text', x: 10, y: 10 }]),
    /text 不能为空/,
  )
  assert.throws(
    () => shapesOnly([{ id: 't4', type: 'text', x: 10, y: 10, text: 'x', size: 40 }]),
    /size 必须在 10\.\.24 之间/,
  )
})

test('polylines need two to eight points inside the board', () => {
  const poly = shapesOnly([{ id: 'p', type: 'polyline', x: 100, y: 100, points: [[0, 0], [60, -40], [120, 0]] }])
  assert.equal(poly.shapes[0].points.length, 3)
  assert.throws(
    () => shapesOnly([{ id: 'p1', type: 'polyline', x: 10, y: 10, points: [[0, 0]] }]),
    /需要 2-8 个点/,
  )
  assert.throws(
    () => shapesOnly([{ id: 'p2', type: 'polyline', x: 500, y: 10, points: [[0, 0], [200, 0]] }]),
    /超出画布宽度/,
  )
})

test('shapes live alongside regions, boxes and nodes', () => {
  const figure = normalizeFigure({
    caption: '混排',
    regions: [{ id: 'heap', x: 0, y: 200, w: 600, h: 200 }],
    boxes: [{ id: 'cell', region: 'heap', value: 'a' }],
    shapes: [{ id: 'scope', type: 'rect', x: 10, y: 10, w: 200, h: 80 }],
  })
  assert.equal(figure.boxes.length, 1)
  assert.deepEqual(figure.frames[0].show, ['cell', 'scope'])
})

test('a shape can be the focus of a frame', () => {
  const figure = normalizeFigure({
    shapes: [
      { id: 'a', type: 'line', x: 0, y: 10, w: 100, h: 0 },
      { id: 'b', type: 'arrow', x: 0, y: 20, w: 100, h: 0 },
    ],
    frames: [
      { show: ['a'], focus: 'a', note: '先看这条线' },
      { show: ['a', 'b'], focus: 'b', note: '再加箭头' },
    ],
  })
  assert.equal(figureFrameAt(figure, 0).focus, 'a')
  assert.equal(figureFrameAt(figure, 0.9).focus, 'b')
  assert.throws(
    () => normalizeFigure({ shapes: [{ id: 'a', type: 'line', x: 0, y: 0, w: 10, h: 0 }], frames: [{ show: ['ghost'] }] }),
    /ghost/,
  )
})

test('tone, dash, fill and double are validated and defaulted', () => {
  const [box, arrow, hollow] = shapesOnly([
    { id: 'box', type: 'rect', x: 10, y: 10, w: 100, h: 40, tone: 'warn' },
    { id: 'arrow', type: 'arrow', x: 10, y: 60, w: 100, h: 0, double: true, dash: false, tone: 'danger' },
    { id: 'hollow', type: 'rect', x: 10, y: 100, w: 100, h: 40, tone: 'brand', fill: false },
  ]).shapes
  assert.equal(box.tone, 'warn')
  assert.equal(box.dash, true)
  assert.equal(box.fill, true)
  assert.equal(arrow.double, true)
  assert.equal(arrow.dash, false)
  assert.equal(hollow.fill, false)
  // tone is opt-in and constrained to the theme palette (no arbitrary colours)
  assert.equal(shapesOnly([{ id: 'plain', type: 'rect', x: 0, y: 0, w: 10, h: 10 }]).shapes[0].tone, '')
  assert.throws(
    () => shapesOnly([{ id: 'bad', type: 'rect', x: 0, y: 0, w: 10, h: 10, tone: '#ff0000' }]),
    /tone 必须是 brand \/ success \/ warn \/ danger \/ neutral 之一/,
  )
  // `double` only means something on an arrow
  assert.equal(shapesOnly([{ id: 'l', type: 'line', x: 0, y: 0, w: 10, h: 0, double: true }]).shapes[0].double, false)
})

test('line, arrow and brace all keep their own label', () => {
  const shapes = shapesOnly([
    { id: 'a', type: 'arrow', x: 40, y: 100, w: 200, h: 0, double: true, label: 'content 宽度' },
    { id: 'd', type: 'arrow', x: 40, y: 40, w: 120, h: 120, label: '启动时读' },
    { id: 'l', type: 'line', x: 40, y: 160, w: 200, h: 0, label: '基线' },
  ]).shapes
  assert.equal(shapes[0].label, 'content 宽度')
  assert.equal(shapes[1].label, '启动时读')
  assert.equal(shapes[2].label, '基线')
  // An arrow without a label stays empty instead of inheriting its text.
  assert.equal(shapesOnly([{ id: 'a', type: 'arrow', x: 0, y: 0, w: 40, h: 0 }]).shapes[0].label, '')
  assert.throws(
    () => shapesOnly([{ id: 'a', type: 'arrow', x: 0, y: 0, w: 40, h: 0, label: 'x'.repeat(41) }]),
    /最多 40 字符/,
  )
})

test('braces annotate a span and keep their label inside the board', () => {
  const brace = shapesOnly([{ id: 'w', type: 'brace', x: 100, y: 200, w: 300, label: 'content-box 宽度范围' }]).shapes[0]
  assert.equal(brace.type, 'brace')
  assert.equal(brace.side, 'bottom')
  assert.equal(brace.h, 12)
  assert.equal(brace.label, 'content-box 宽度范围')
  const top = shapesOnly([{ id: 't', type: 'brace', x: 100, y: 200, w: 300, h: 20, side: 'top' }]).shapes[0]
  assert.equal(top.side, 'top')
  assert.equal(top.h, 20)
  assert.throws(
    () => shapesOnly([{ id: 'w', type: 'brace', x: 100, y: 200, w: 0 }]),
    /宽度必须大于 0/,
  )
  assert.throws(
    () => shapesOnly([{ id: 'w', type: 'brace', x: 100, y: 200, w: 300, h: 100 }]),
    /h 必须在 6\.\.40 之间/,
  )
  assert.throws(
    () => shapesOnly([{ id: 'w', type: 'brace', x: 100, y: 505, w: 300 }]),
    /花括号加标签要留出空间/,
  )
})

test('text shapes wrap onto at most three lines', () => {
  const two = shapesOnly([{ id: 't', type: 'text', x: 20, y: 40, text: 'width = Content\n+ Pad + Border', size: 12 }]).shapes[0]
  assert.deepEqual(two.lines, ['width = Content', '+ Pad + Border'])
  assert.equal(two.text, 'width = Content\n+ Pad + Border')
  assert.throws(
    () => shapesOnly([{ id: 't', type: 'text', x: 20, y: 40, text: 'a\nb\nc\nd' }]),
    /最多 3 行/,
  )
  assert.throws(
    () => shapesOnly([{ id: 't', type: 'text', x: 20, y: 40, text: 'x'.repeat(41) }]),
    /每一行最多 40 个字/,
  )
  assert.throws(
    () => shapesOnly([{ id: 't', type: 'text', x: 20, y: 40, text: '  ' }]),
    /不能为空/,
  )
})

test('shapes are capped and an empty figure still fails', () => {
  const many = Array.from({ length: FIGURE_LIMITS.maxShapes + 1 }, (_, index) => ({
    id: `s${index}`,
    type: 'line',
    x: 0,
    y: index,
    w: 10,
    h: 0,
  }))
  assert.throws(() => shapesOnly(many), new RegExp(`最多 ${FIGURE_LIMITS.maxShapes} 个形状`))
  assert.throws(() => normalizeFigure({ caption: '空' }), /至少要有一个格子、节点或形状/)
  assert.throws(
    () => normalizeFigure({ boxes: [{ id: 'b', value: 'x' }] }),
    /必须有 regions/,
  )
})

test('boxes and right-hand nodes in the same region auto-fit without overlap, while colliding nodes are rejected', () => {
  const hashChain = normalizeFigure({
    caption: '链地址法',
    regions: [{ id: 'ch', label: '桶数组', x: 30, y: 20, w: 540, h: 220 }],
    boxes: [
      { id: 'b0', region: 'ch', row: 2, value: '桶 0：空' },
      { id: 'b1', region: 'ch', row: 1, value: '桶 1：alice' },
      { id: 'b2', region: 'ch', row: 0, value: '桶 2：bob' },
    ],
    nodes: [
      { id: 'n1', region: 'ch', x: 380, y: 120, label: 'carol（同落桶 1）', shape: 'box' },
    ],
    links: [{ from: 'b1', to: 'n1', kind: 'link', label: '冲突挂链表' }],
  })
  assert.equal(hashChain.boxes.length, 3)

  assert.throws(
    () => normalizeFigure({
      caption: '重叠节点',
      regions: [{ id: 'r', x: 0, y: 0, w: 400, h: 200 }],
      nodes: [
        { id: 'a', region: 'r', x: 40, y: 40, label: 'A' },
        { id: 'b', region: 'r', x: 60, y: 50, label: 'B' },
      ],
    }),
    /位置重叠/,
  )

  assert.throws(
    () => normalizeFigure({
      caption: '格子节点重叠',
      regions: [{ id: 'r', x: 0, y: 0, w: 400, h: 200 }],
      boxes: [{ id: 'box0', region: 'r', row: 0, value: '0' }],
      nodes: [{ id: 'n0', region: 'r', x: 20, y: 140, label: '撞到格子' }],
    }),
    /重叠/,
  )

  assert.throws(
    () => normalizeFigure({
      caption: '节点越界',
      regions: [{ id: 'r', x: 500, y: 0, w: 100, h: 120 }],
      nodes: [{ id: 'n0', region: 'r', x: 60, y: 20, label: 'out' }],
    }),
    /超出画布宽度/,
  )
})

test('boxes accept optional width and nodes accept optional width/height', () => {
  const fig = normalizeFigure({
    caption: '显式尺寸',
    regions: [{ id: 'r', x: 20, y: 20, w: 500, h: 200 }],
    boxes: [{ id: 'b0', region: 'r', row: 0, w: 160, value: 'bucket 0' }],
    nodes: [{ id: 'n0', region: 'r', x: 240, y: 100, w: 140, h: 64, label: '自定义宽节点' }],
    links: [{ from: 'b0', to: 'n0', kind: 'link' }],
  })
  assert.equal(fig.boxes[0].w, 160)
  assert.equal(fig.nodes[0].w, 140)
  assert.equal(fig.nodes[0].h, 64)
})
