import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'

/**
 * Regression coverage for the lecture "这一节讲完了" completion card.
 *
 * Reported defect (customer, v0.13.1): the card showed
 *
 *   [重播本节(primary)] [返回面板] [导出 JPG]
 *   [生成讲义 · s1-l2(primary)]
 *
 * The 生成讲义 button lived outside the flex row, so it dropped onto a second
 * line and clung to the left edge. Both it and 重播本节 were painted primary,
 * so the card offered two competing primary actions and no reading order.
 *
 * Fix contract: the card leads with ONE primary action — the one that moves the
 * learner forward (生成讲义 · <next lesson>) — on its own full-width row, and
 * keeps 重播本节 / 返回面板 / 导出 JPG as secondaries in a wrapping row.
 *
 * These assertions read the source because the card is a plain render function
 * inside the browser bundle; the repo's other client tests do the same.
 */

const SOURCE = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')

/**
 * Slice one render call with its children by walking parentheses from the
 * call's opening paren. Parentheses inside string/template literals are
 * balanced relative to each other (e.g. `${t('boardReplay')}`), so a plain
 * depth counter lands on the call's own closing paren.
 */
function balancedCall(source, fromIndex) {
  const open = source.indexOf('(', fromIndex)
  assert.ok(open >= 0, 'expected an opening paren for the call')
  let depth = 0
  for (let index = open; index < source.length; index += 1) {
    const char = source[index]
    if (char === '(') depth += 1
    else if (char === ')') {
      depth -= 1
      if (depth === 0) return { start: open, end: index, text: source.slice(open, index + 1) }
    }
  }
  throw new Error('unbalanced parentheses while slicing a render call')
}

/** The completion overlay: from the COMPLETE kicker to the next overlay branch. */
function completionOverlay() {
  const kicker = SOURCE.indexOf("'COMPLETE'")
  assert.ok(kicker > 0, 'the completion card must still render a COMPLETE kicker')
  const nextBranch = SOURCE.indexOf('deck && started && !ended', kicker)
  assert.ok(nextBranch > kicker, 'could not find the end of the completion overlay')
  return SOURCE.slice(kicker, nextBranch)
}

/** The dlc-startActions render call inside the completion card. */
function actionsCall() {
  const overlay = completionOverlay()
  const actionsAt = overlay.indexOf("className: 'dlc-startActions'")
  assert.ok(actionsAt > 0, 'the completion card must keep a dlc-startActions row')
  // Walk back to the row's own h('div', …) — searching forward from the
  // className would land on the first child button instead.
  const callAt = overlay.lastIndexOf("h('div'", actionsAt)
  assert.ok(callAt >= 0, 'dlc-startActions must be rendered by an h(div) call')
  return balancedCall(overlay, callAt).text
}

test('the practice/verify chat button is the card primary and sits on its own full-width row', () => {
  const overlay = completionOverlay()
  const nextAt = overlay.indexOf('dlc-startNext')
  assert.ok(nextAt > 0, 'the primary CTA must render its own full-width call-to-action')

  const call = balancedCall(overlay, overlay.lastIndexOf('h(', nextAt)).text
  assert.match(call, /boardGoVerify/, 'the call-to-action must be the practice/verify chat button')
  assert.match(call, /onPracticeChat/, 'the primary CTA must open chat prefilled for the current lesson')
  assert.match(call, /dlc-primary/, 'practice & verify in chat is the action that closes the loop')

  assert.doesNotMatch(
    actionsCall(),
    /boardGoVerify/,
    'the primary CTA must stay out of the secondary wrapping row',
  )
})

test('the secondary row carries only secondary buttons', () => {
  const row = actionsCall()
  const labels = {
    boardReplay: "t('boardReplay')",
    back: "t('back')",
    boardExport: "t('boardExport')",
    generateLecture: "t('generateLecture')",
  }
  for (const [name, needle] of Object.entries(labels)) {
    assert.ok(row.includes(needle), `${name} must stay reachable from the completion card`)
  }
  const primaries = (row.match(/dlc-primary/g) || []).length
  assert.equal(primaries, 0, `the secondary row must not offer a competing primary action, found ${primaries}`)
  assert.match(row, /dlc-secondary/, 'secondary actions share the secondary style')
})

test('the completion card offers exactly one primary action overall', () => {
  const overlay = completionOverlay()
  const primaries = (overlay.match(/dlc-primary/g) || []).length
  assert.equal(
    primaries,
    1,
    `the completion card must present a single primary action, found ${primaries}`,
  )
})

test('completion actions wrap instead of overflowing the card', () => {
  const rule = /\.dlc-startActions\{([^}]*)\}/.exec(SOURCE)
  assert.ok(rule, '.dlc-startActions must keep a CSS rule')
  assert.match(rule[1], /flex-wrap:\s*wrap/, 'the secondary row must wrap instead of overflowing')
  assert.match(rule[1], /gap:/, 'the action row needs a gap between buttons')
})

test('the primary call-to-action spans the card width', () => {
  const rule = /\.dlc-startNext\{([^}]*)\}/.exec(SOURCE)
  assert.ok(rule, '.dlc-startNext needs a CSS rule')
  assert.match(rule[1], /width:\s*100%|flex:\s*1(\s|;|$)/, 'the call-to-action should span the row')
  assert.match(rule[1], /min-height/, 'a full-width call-to-action needs a comfortable hit target')
})

test('when the next lesson already has a lecture, the secondary CTA opens it instead of regenerating', () => {
  const row = actionsCall()
  assert.match(row, /nextHasLecture/, 'completion card must branch on whether the next lesson already has a lecture')
  assert.match(row, /openNextLecture/, 'existing next lecture must offer play/open action')
  assert.match(row, /onOpenLesson/, 'existing next lecture must open directly without calling GENERATE_ROUTE')
  assert.match(row, /generatingLecture/, 'generating state must use generatingLecture copy instead of boardExporting')
})
