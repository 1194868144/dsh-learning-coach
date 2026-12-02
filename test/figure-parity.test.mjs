import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import test from 'node:test'

import { figureFrameAt, normalizeFigure } from '../lib/figure.js'

const CLIENT = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')

/**
 * The panel bundle runs inside the host's module-loader sandbox and cannot
 * import lib/figure.js, so the frame picker exists twice. This test evaluates
 * the inline copy and walks both implementations over the same inputs — the
 * only reliable way to catch drift between them.
 */
function inlineFrameAt() {
  const start = CLIENT.indexOf('function figureFrameAt(figure, ratio) {')
  assert.notEqual(start, -1, 'inline figureFrameAt missing from client.js')
  let depth = 0
  let end = start
  for (let i = CLIENT.indexOf('{', start); i < CLIENT.length; i += 1) {
    if (CLIENT[i] === '{') depth += 1
    else if (CLIENT[i] === '}') {
      depth -= 1
      if (depth === 0) { end = i + 1; break }
    }
  }
  const source = CLIENT.slice(start, end)
  // eslint-disable-next-line no-new-func
  return new Function(`${source}; return figureFrameAt;`)()
}

const FIGURE = normalizeFigure({
  kind: 'figure',
  regions: [{ id: 'stack', label: '栈', x: 0, y: 0, w: 220, h: 320 }],
  boxes: [
    { id: 's0', region: 'stack', row: 0, value: 'main()' },
    { id: 's1', region: 'stack', row: 1, value: 'obj' },
  ],
  frames: [
    { show: ['s0'], note: '只有 main 帧' },
    { show: ['s0', 's1'], note: '压入引用' },
    { show: ['s0', 's1'], focus: 's1', note: '指出这个格子' },
  ],
}, 'x')

test('the inline frame picker agrees with lib/figure.js on every input', () => {
  const clientFrameAt = inlineFrameAt()
  const inputs = [-5, -0.001, 0, 0.1, 0.333, 0.34, 0.5, 0.667, 0.99, 1, 1.5, 999, Number.NaN, Number.POSITIVE_INFINITY]
  for (const ratio of inputs) {
    assert.deepEqual(
      clientFrameAt(FIGURE, ratio),
      figureFrameAt(FIGURE, ratio),
      `divergence at ratio=${ratio}`,
    )
  }
})

test('a figure without frames behaves the same in both copies', () => {
  const staticFigure = normalizeFigure({
    kind: 'figure',
    regions: [{ id: 'r', label: 'R', x: 0, y: 0, w: 200, h: 200 }],
    boxes: [{ id: 'b', region: 'r', row: 0, value: 'x' }],
  }, 'x')
  const clientFrameAt = inlineFrameAt()
  for (const ratio of [0, 0.5, 1]) {
    assert.deepEqual(clientFrameAt(staticFigure, ratio), figureFrameAt(staticFigure, ratio))
  }
})
