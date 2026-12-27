import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

test('package manifest keeps the tested DSH host lines in engines.dsh', async () => {
  const manifest = JSON.parse(await readFile(path.join(ROOT, 'package.json'), 'utf8'))
  const ranges = manifest.engines.dsh.split('||').map((range) => range.trim())

  assert.deepEqual(ranges, [
    '>=0.2.0 <0.3.0-0',
    '>=0.3.0-rc.1 <0.4.0-0',
    '>=0.4.0-rc.1 <0.5.0-0',
  ])
})
