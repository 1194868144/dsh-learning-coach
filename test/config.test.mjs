import assert from 'node:assert/strict'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import { settings } from '../lib/index.js'

test('dataDir defaults to the portable home directory', () => {
  assert.equal(settings({}).dataDir, path.resolve(path.join(os.homedir(), 'study', 'learning')))
})

test('dataDir expands a leading ~', () => {
  assert.equal(settings({ dataDir: '~/lc-data' }).dataDir, path.resolve(path.join(os.homedir(), 'lc-data')))
  assert.equal(settings({ dataDir: '~' }).dataDir, path.resolve(os.homedir()))
})

test('dataDir keeps an absolute path', () => {
  const dir = path.join(os.tmpdir(), 'lc-data')
  assert.equal(settings({ dataDir: dir }).dataDir, path.resolve(dir))
})

test('dataDir rejects empty values', () => {
  assert.throws(() => settings({ dataDir: '   ' }), /dataDir must be a non-empty path/)
})
