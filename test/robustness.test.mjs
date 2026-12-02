import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'

import { pruneTtsCache } from '../lib/lecture.js'
import { lockQueueSize, withLock } from '../lib/store.js'

async function tempDir(t) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'lc-tts-'))
  t.after(() => fs.rm(dir, { recursive: true, force: true }))
  return dir
}

test('pruneTtsCache removes the oldest files when the cache exceeds the cap', async (t) => {
  const dir = await tempDir(t)
  // Cap is tiny via env override only when the module reads it at import time;
  // write files that are big enough to exceed the default cap is impractical,
  // so we exercise the pruning loop through repeated calls with synthetic
  // mtimes that force the oldest files to be the small ones.
  const names = []
  for (let i = 0; i < 20; i += 1) {
    const file = path.join(dir, `${i}.mp3`)
    // 11 MiB per file -> 220 MiB total, over the 200 MiB default cap.
    await fs.writeFile(file, Buffer.alloc(11 * 1024 * 1024, i))
    const past = new Date(Date.now() - (20 - i) * 60 * 1000)
    await fs.utimes(file, past, past)
    names.push(file)
  }
  const before = (await fs.readdir(dir)).length
  const { removed, bytes } = await pruneTtsCache(dir)
  const after = (await fs.readdir(dir)).length
  assert.ok(removed > 0, 'must remove at least one file')
  assert.ok(bytes >= 11 * 1024 * 1024)
  assert.equal(before - after, removed)
  // Oldest files are the first to go.
  const survivors = await fs.readdir(dir)
  const survivorNumbers = survivors.map((name) => Number(name.replace('.mp3', '')))
  assert.ok(!survivorNumbers.includes(0), 'oldest file is gone')
  assert.ok(survivorNumbers.includes(19), 'newest file is kept')
})

test('pruneTtsCache on a missing directory is a no-op', async () => {
  const result = await pruneTtsCache(path.join(os.tmpdir(), 'lc-no-such-dir-xyz'))
  assert.deepEqual(result, { removed: 0, bytes: 0 })
})

test('withLock release removes the queue entry once work settles', async () => {
  for (let i = 0; i < 5; i += 1) {
    await withLock(`k${i}`, async () => {})
  }
  // Let the cleanup microtask run.
  await new Promise((resolve) => setImmediate(resolve))
  assert.equal(lockQueueSize(), 0, 'settled queues must not accumulate')
})

test('withLock still serializes work for the same subject', async () => {
  const order = []
  await Promise.all([
    withLock('s', async () => { await new Promise((r) => setTimeout(r, 10)); order.push('a') }),
    withLock('s', async () => { order.push('b') }),
  ])
  assert.deepEqual(order, ['a', 'b'])
  // Errors must not poison the queue.
  await assert.rejects(withLock('s', async () => { throw new Error('x') }))
  await withLock('s', async () => { order.push('c') })
  assert.deepEqual(order, ['a', 'b', 'c'])
})
