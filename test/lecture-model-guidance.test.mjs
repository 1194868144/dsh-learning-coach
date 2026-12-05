import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import { resolveConfiguredModel } from '../lib/lecture.js'

/**
 * Regression for the stale error message that told the learner to click a
 * "更换模型" button. That button vanished when the setting moved into DSH's
 * "学习面板设置" page (14ea843). The only way to pick a model now is that
 * page's lecture-model card, so the error has to send the learner there.
 */

/** An empty host: no saved model, no DSH default available. */
function emptyHostContext(dataDir) {
  return {
    get(name) {
      if (name === 'llm') return { stream() {} }
      if (name === 'agentDefaultModel') return { currentSelection: () => null }
      return undefined
    },
  }
}

test('a missing lecture model sends the learner to the settings page, not a gone button', async (t) => {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'lc-model-guidance-'))
  t.after(() => fs.rm(dataDir, { recursive: true, force: true }))
  const source = await fs.readFile(new URL('../lib/lecture.js', import.meta.url), 'utf8')

  await assert.rejects(
    () => resolveConfiguredModel(emptyHostContext(dataDir), { dataDir }),
    (error) => {
      assert.ok(!/更换模型/.test(error.message),
        `stale button reference still present: ${error.message}`)
      assert.match(error.message, /学习面板设置/,
        'the message must point at the DSH "学习面板设置" page')
      return true
    },
  )
  assert.ok(!/更换模型/.test(source),
    'no code path may still reference the removed "更换模型" button')
})

test('the settings card explains which two actions use the lecture model', async () => {
  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  // Generate (learn_lecture_generate) and in-class Q&A (lecture/ask) both go
  // through resolveConfiguredModel; the card only mentioned generation.
  // Match the actual settingsModelDesc string so no other 答疑 text passes.
  const zh = source.match(/settingsModelDesc:\s*'([^']+)'/)
  const en = source.match(/settingsModelDesc:\s*'([^']+)'[^}]*settingsModelTitle/)
  assert.ok(zh, 'settingsModelDesc key must be readable in the zh block')
  assert.match(zh[1], /生成讲义/, 'the zh card names generation')
  assert.match(zh[1], /举手答疑/, 'the zh card also names in-class Q&A')
})

test('the card separates plugin-only model choice from the DSH agent model', async () => {
  const source = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  // Planning and chat run on the DSH session model; that contrast has to be in
  // the card copy itself, not hidden in comments.
  const zh = source.match(/settingsModelDesc:\s*'([^']+)'/)
  assert.ok(zh)
  assert.match(zh[1], /主对话/, 'the zh card names the main DSH chat')
  assert.match(zh[1], /DSH 会话/, 'the zh card ties that chat model to the DSH session')
})
