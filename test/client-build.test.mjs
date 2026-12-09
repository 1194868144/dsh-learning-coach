import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

import { FIGURE_LIMITS, figureFrameAt } from '../lib/figure.js'
import * as figureGeometry from '../lib/figure-geometry.js'
import { CLIENT_MODULES, buildClientSource, loadLocales } from '../scripts/build-client.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

test('locale/zh.json and locale/en.json keep meta and identical panel dictionary keys', () => {
  const { zh, en } = loadLocales(ROOT)
  assert.deepEqual(Object.keys(zh).sort(), Object.keys(en).sort())
  assert.ok(Object.keys(zh).length >= 150, 'panel dictionary should carry all UI strings')
  for (const [key, value] of Object.entries(zh)) {
    assert.equal(typeof value, 'string', `zh.panel.${key} must be a string`)
    assert.ok(value.length > 0, `zh.panel.${key} must not be empty`)
  }
  for (const [key, value] of Object.entries(en)) {
    assert.equal(typeof value, 'string', `en.panel.${key} must be a string`)
    assert.ok(value.length > 0, `en.panel.${key} must not be empty`)
  }
})

test('lib/figure.js and client bundle share the exact geometry engine', async () => {
  assert.equal(FIGURE_LIMITS, figureGeometry.FIGURE_LIMITS)
  assert.equal(figureFrameAt, figureGeometry.figureFrameAt)

  const source = await fs.readFile(path.join(ROOT, 'lib/client.js'), 'utf8')
  let definition
  vm.runInNewContext(source, { console, window: { __ModuleLoader__: { load(value) { definition = value } } } }, { filename: 'client.js' })
  const client = definition.factory(() => ({ createElement: () => null }))

  const figure = {
    regions: [{ id: 'r1', label: 'Stack', x: 20, y: 20, w: 200, h: 200 }],
    boxes: [{ id: 'b1', region: 'r1', row: 0, value: 'x = 1', marker: 'top' }],
    nodes: [],
    shapes: [{ id: 's1', type: 'brace', x: 20, y: 230, w: 200, h: 12, label: 'span' }],
    links: [],
    frames: [{ show: ['b1', 's1'], focus: 'b1', note: '' }],
  }
  assert.equal(JSON.stringify(client.__board.layoutFigure(figure, 0)), JSON.stringify(figureGeometry.layoutFigure(figure, 0)))
  assert.equal(client.__board.figureNodeHeight(figure), figureGeometry.figureNodeHeight(figure))
})

test('all modular client files pass syntax checks and match lib/client.js', async () => {
  for (const rel of CLIENT_MODULES) {
    execFileSync(process.execPath, ['--check', path.join(ROOT, rel)], { stdio: 'pipe' })
  }
  execFileSync(process.execPath, ['--check', path.join(ROOT, 'lib/client.js')], { stdio: 'pipe' })

  const built = buildClientSource(ROOT).replace(/\r\n/g, '\n')
  const actual = (await fs.readFile(path.join(ROOT, 'lib/client.js'), 'utf8')).replace(/\r\n/g, '\n')
  assert.equal(actual, built, 'lib/client.js is out of sync with modular sources; run `npm run build:client`')
})
