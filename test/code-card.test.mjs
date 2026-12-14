/**
 * Contract for the CODE card UI: whole-snippet tokenization, the copy button
 * and the export path agreeing with the same syntax palette.
 */

import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import test from 'node:test'

const board = await fs.readFile(new URL('../lib/client/board.js', import.meta.url), 'utf8')
const css = await fs.readFile(new URL('../lib/client/styles.css', import.meta.url), 'utf8')

test('CODE cards tokenize the whole snippet, once, and keep hidden rows blank', () => {
  assert.match(board, /const tokenLines = tokenizeCodeLines\(node\.lang, node\.code\)/)
  assert.match(board, /tokenLines\[lineIndex\] \|\| \[\]/)
  assert.match(board, /className: `dlc-tok-\$\{tk\.kind\}`/)
  assert.match(board, /className: live \? 'dlc-codeLine' : 'dlc-codeLine is-blank'/)
  // The per-line call was the old state-losing path; it belongs only to the
  // legacy streaming branch now.
  assert.match(board, /const tokenLines = tokenizeCodeLines\(node\.lang, node\.code\)/)
})

test('the copy action sits in the header without changing its height', () => {
  assert.match(board, /function CodeCopyButton\(\{ code, t \}\)/)
  assert.match(board, /h\(CodeCopyButton, \{ code: String\(node\.code \|\| ''\), t \}\)/)
  assert.match(board, /aria-label': label/)
  assert.match(board, /stopPropagation/)
  assert.match(css, /\.dlc-codeCopy\{[^}]*height:15px/)
  assert.match(css, /\.dlc-codeCopy\{[^}]*line-height:1/)
  assert.match(css, /\.dlc-bnodeCodeMeta\{[^}]*display:flex/)
  assert.match(css, /\.dlc-codeCopy:focus-visible\{outline:2px solid var\(--dlc-focus-ring\)/)
})

test('syntax colours come from the paired light/dark tokens', () => {
  assert.match(css, /\.dlc-tok-keyword\{color:var\(--dlc-code-keyword\)/)
  assert.match(css, /--dlc-code-keyword:#2f5b52/)
  assert.match(css, /body\[data-ds-dark-theme\] \.dlc-panel,[\s\S]*?--dlc-code-keyword:#a6d5c0/)
  assert.equal(css.includes('body[data-ds-dark-theme] .dlc-tok-keyword'), false, 'each token owns its own night value')
})

test('JPG export uses the same token stream and the light syntax palette', () => {
  assert.match(board, /syntax: \{\s*keyword: token\('--dlc-code-keyword'/)
  assert.match(board, /const \{ bg, card, label, muted, border, brand, warn, markInk, markHighlight, code: codeBg, syntax \} = palette/)
  assert.match(board, /const codeLines = tokenizeCodeLines\(node\.lang, node\.code\)/)
  assert.match(board, /ctx\.fillStyle = syntax\[token\.kind\] \|\| label/)
  assert.doesNotMatch(board, /footer.*--dsw-/i)
})
