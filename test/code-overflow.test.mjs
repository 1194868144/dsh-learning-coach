import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import test from 'node:test'

const SOURCE = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')

/**
 * The code card must never be pinned to a fixed pixel height.
 *
 * Root cause found after the previous "fix" failed in the browser: the board
 * node is an absolutely positioned <article style={{ height: node.h }}>, and
 * an inline style outranks every class selector. So no matter what the CSS
 * said, the card stayed exactly node.h tall and .dlc-bnode{overflow:hidden}
 * clipped whatever did not fit.
 *
 * Invariant: for code nodes the inline height must not be a fixed px value —
 * it has to be `auto` (or omitted) so the card can grow, and the scroll
 * container gets a viewport-relative cap so a very long snippet still scrolls.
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

test('the code card is not pinned to a fixed inline height', () => {
  const from = SOURCE.indexOf("if (node.kind === 'code') {")
  assert.notEqual(from, -1, 'code branch missing')
  const body = balancedBlock(SOURCE, from)

  // The card must override the board-node inline height for code nodes:
  // either inline in the JSX style object, or via a style variable that spreads
  // `...style` and overrides height to 'auto'. Both spellings are accepted.
  const inlineOverride = /height:\s*'auto'/.test(body)
  assert.equal(inlineOverride, true,
    "the code node must set height:'auto' so the inline node.h cannot pin it")

  // ...and no bare `height:` may be a number/px (minHeight is allowed — it is
  // a floor, not a clamp). Check height: and max-height: only.
  assert.equal(/(^|[{,\s])height:\s*\d+/.test(body), false,
    'the code branch must not hard-code a pixel height')
  assert.equal(/max-height:\s*\d+(?!\s*vh)/.test(body), false,
    'the code branch must not cap with a fixed pixel max-height')
})

test('the scroll container caps against the viewport, not a fixed 640px', () => {
  const rule = SOURCE.match(/\.dlc-codeScroll\{[^}]*\}/)
  assert.ok(rule, '.dlc-codeScroll rule missing')
  assert.equal(/max-height\s*:\s*\d+vh/.test(rule[0]), true,
    'a viewport-relative cap keeps the card usable on short windows instead of a fixed 640px')
  assert.equal(/overflow-y\s*:\s*auto/.test(rule[0]), true, 'must scroll vertically')
})

test('the scroll container is always laid out (so the scrollbar can appear)', () => {
  const rule = SOURCE.match(/\.dlc-codeScroll\{[^}]*\}/)
  assert.ok(rule, '.dlc-codeScroll rule missing')
  // A block-level, full-width element guarantees Chrome/Edge paint the bar.
  assert.equal(/display\s*:\s*block/.test(rule[0]), true, 'scroll container must be a block box')
  assert.equal(/overflow-x\s*:\s*auto/.test(rule[0]), true, 'long lines must be reachable horizontally too')
})

test('the base board node no longer clips code content', () => {
  // .dlc-bnode{overflow:hidden} plus an inline fixed height was the pair that
  // truncated the snippet. The code variant must defeat both.
  const codeRule = SOURCE.match(/\.dlc-bnode\.is-code\{[^}]*\}/)
  assert.ok(codeRule, '.dlc-bnode.is-code rule missing')
  assert.equal(/overflow\s*:\s*visible/.test(codeRule[0]), true,
    'code nodes must not clip their children')
  assert.equal(/height\s*:\s*auto\s*!important/.test(codeRule[0]), true,
    'code nodes must defeat the inline height with !important')
})
