import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import test from 'node:test'

const SOURCE = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')

/**
 * Pull one balanced `{ ... }` block starting at the first `{` at or after
 * `fromIndex`. String-literal aware enough for our CSS/JS sources: braces
 * inside quotes and backticks are ignored so a rule body is returned whole.
 */
function balancedBlock(text, fromIndex) {
  const open = text.indexOf('{', fromIndex)
  assert.notEqual(open, -1, 'no opening brace found')
  let depth = 0
  let quote = null
  for (let i = open; i < text.length; i += 1) {
    const ch = text[i]
    if (quote) {
      if (ch === '\\') { i += 1; continue }
      if (ch === quote) quote = null
      continue
    }
    if (ch === '"' || ch === "'" || ch === '`') { quote = ch; continue }
    if (ch === '{') depth += 1
    else if (ch === '}') {
      depth -= 1
      if (depth === 0) return text.slice(open, i + 1)
    }
  }
  throw new Error('unbalanced block')
}

// ---------------------------------------------------------------------------
// Issue 1 — code card used to clip everything past the fixed node height.
// ---------------------------------------------------------------------------

test('code card never clips: no rule targeting the code <pre> sets overflow:hidden', () => {
  const codePreRules = SOURCE.match(/\.dlc-bnode\.is-code[^{]*pre[^{]*\{[^}]*\}/g) || []
  assert.ok(codePreRules.length > 0, 'the code pre rule must still exist')
  for (const rule of codePreRules) {
    assert.equal(/overflow\s*:\s*hidden/.test(rule), false, `code pre must not clip: ${rule}`)
  }
})

test('the code scroll container keeps a height cap and vertical scrolling', () => {
  const found = SOURCE.match(/\.dlc-codeScroll\{[^}]*\}/)
  assert.ok(found, '.dlc-codeScroll rule missing')
  assert.equal(/max-height\s*:/.test(found[0]), true, 'scroll container needs a height cap')
  assert.equal(/overflow-y\s*:\s*auto/.test(found[0]), true, 'scroll container must scroll vertically')
  assert.equal(/overflow\s*:\s*hidden/.test(found[0]), false, 'scroll container must not clip')
})

test('long code nodes are allowed to grow past the old 340px pin', () => {
  const match = SOURCE.match(/function codeNodeHeight\(code\)\s*\{[\s\S]*?\n    \}/)
  assert.ok(match, 'codeNodeHeight missing')
  const cap = match[0].match(/Math\.min\(\s*(\d+)/)
  assert.ok(cap, 'codeNodeHeight should clamp with Math.min')
  assert.ok(Number(cap[1]) >= 700, `cap ${cap[1]} is too small; long snippets get truncated again`)
})

// ---------------------------------------------------------------------------
// Issue 2 + 3 — opening a finished lesson must not demand a replay, and the
// completion overlay (the only JPG export entry point) must appear.
//
// These assert on the real branch body, not on a bare `status === 'done'`
// string: that literal occurs 7x elsewhere in the file, so a string check
// would stay green even with the whole fix deleted. Verified by stripping the
// branch and watching these tests fail.
// ---------------------------------------------------------------------------

test('the deck hydration branches on a finished lesson', () => {
  const from = SOURCE.indexOf('const resume = readLectureResume(')
  assert.notEqual(from, -1, 'resume hydration block missing')
  const region = SOURCE.slice(from, from + 2200)
  assert.equal(
    /if \(finishedLesson\)\s*\{/.test(region),
    true,
    'hydration must branch on a finishedLesson flag',
  )
  assert.equal(
    /const finishedLesson = current\?\.status === 'done'/.test(region),
    true,
    'finishedLesson must come from the lesson status the panel actually carries',
  )
})

test('the finished-lesson branch reveals everything and marks the lecture ended', () => {
  const from = SOURCE.indexOf('if (finishedLesson) {')
  assert.notEqual(from, -1, 'finished-lesson branch missing')
  const body = balancedBlock(SOURCE, from)
  // Ended -> the completion overlay (and its JPG export) becomes reachable.
  assert.equal(/setEnded\(true\)/.test(body), true, 'must set the lecture ended so the overlay renders')
  // Started -> the player skips the "start the lecture" gate.
  assert.equal(/setStarted\(true\)/.test(body), true, 'must skip the start gate')
  // Full reveal -> the whole board is visible without playback.
  assert.equal(
    /setRevealed\(new Set\(finishedBoard\.nodes\.map\(\(node\) => node\.id\)\)\)/.test(body),
    true,
    'must reveal every board node',
  )
  // Landing page is the last slide, fully drawn.
  assert.equal(/setIndex\(lastPage\)/.test(body), true, 'must land on the last page')
  assert.equal(/setRatio\(1\)/.test(body), true, 'must draw that page completely')
  // A stale resume point would contradict the full view.
  assert.equal(/clearLectureResume\(/.test(body), true, 'must drop the stale resume point')
})

test('the completion overlay still carries the JPG export control', () => {
  const from = SOURCE.indexOf('deck && ended ?')
  assert.notEqual(from, -1, 'completion overlay keyed on `ended` is missing')
  const block = SOURCE.slice(from, from + 1600)
  assert.equal(block.includes('exportJpeg'), true, 'export must be reachable from the completion overlay')
  assert.equal(block.includes("t('boardExport')"), true, 'the export button must be labelled for the learner')
})
