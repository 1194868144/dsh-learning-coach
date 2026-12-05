import assert from 'node:assert/strict'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import { apply, settings } from '../lib/index.js'
import { assertWindows } from '../lib/platform.js'
import { runCommand } from '../lib/verify.js'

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

test('platform guard accepts Windows and rejects unsupported hosts', () => {
  assert.doesNotThrow(() => assertWindows('win32'))
  for (const platform of ['linux', 'darwin', 'freebsd']) {
    assert.throws(() => assertWindows(platform), (error) => {
      assert.equal(error.code, 'ERR_UNSUPPORTED_PLATFORM')
      assert.match(error.message, /仅支持 Windows/)
      assert.ok(error.message.includes(platform))
      return true
    })
  }
})

test('unsupported hosts fail before registration or command setup', () => {
  const descriptor = Object.getOwnPropertyDescriptor(process, 'platform')
  Object.defineProperty(process, 'platform', { value: 'linux', configurable: true })
  try {
    // Empty arguments would fail later for unrelated reasons if the guard moved.
    assert.throws(() => apply({}, {}), { code: 'ERR_UNSUPPORTED_PLATFORM' })
    assert.throws(() => runCommand('node --version', {}), { code: 'ERR_UNSUPPORTED_PLATFORM' })
  } finally {
    Object.defineProperty(process, 'platform', descriptor)
  }
})
