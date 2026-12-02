import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import test from 'node:test'

import { highlightTokens } from '../lib/syntax.js'

const CLIENT = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')

/**
 * The highlighter exists twice: `lib/syntax.js` (module, used by tests and any
 * future server-side caller) and an inline copy inside the panel bundle, which
 * the host's module-loader sandbox cannot import from. Nothing in the product
 * compares them, so a one-sided edit would silently make the on-screen colors
 * disagree with the tested implementation.
 *
 * This test lifts the inline copy out of client.js and walks both over the same
 * inputs, asserting identical token streams.
 */

/** Slice from `marker` up to (exclusive) `nextMarker`. */
function sliceBetween(marker, nextMarker) {
  const start = CLIENT.indexOf(marker)
  assert.notEqual(start, -1, `client.js is missing ${marker}`)
  const end = CLIENT.indexOf(nextMarker, start + marker.length)
  assert.notEqual(end, -1, `client.js is missing the boundary after ${marker} (${nextMarker})`)
  return CLIENT.slice(start, end)
}

function inlineTokenize() {
  const parts = [
    sliceBetween('const LANG_KEYWORDS =', 'const JAVA_TYPES ='),
    sliceBetween('const JAVA_TYPES =', 'const CANONICAL_LANG ='),
    sliceBetween('const CANONICAL_LANG =', 'function tokenizeCode('),
    sliceBetween('function tokenizeCode(', 'function narrationParagraphs('),
  ]
  const source = `${parts.join('\n')}\nreturn tokenizeCode;`
  // eslint-disable-next-line no-new-func
  return new Function(source)()
}

/** Every shape the tokenizer branches on. */
const CASES = [
  ['java', 'public static boolean isBalanced(String s) { return stack.isEmpty(); }'],
  ['java', "if (c == '{') { stack.push(c); } else { pop(); }"],
  ['java', '// line comment\nint x = 1;'],
  ['java', '/* block comment */ a = 0x1F; b = 3.14e-2;'],
  ['java', 'Deque<Character> stack = new ArrayDeque<>();'],
  ['java', '    stack.push(c);'],
  ['javascript', 'const n = 42; let s = "text"; var b = true;'],
  ['javascript', 'const s = `hi ${n}`;'],
  ['javascript', 'const re = /ab+c/gi;'],
  ['javascript', 'function f(a) { return a; } // trailing'],
  ['typescript', 'interface X { readonly id: string }'],
  ['python', '@decorator\ndef f(): pass'],
  ['python', '"""docstring"""\nx = 1'],
  ["python", "x = f'hello {name}'"],
  ['python', 'if True: pass  # comment'],
  ['py', 'return None'],
  ['js', 'const x = 1'],
  ['ts', 'type A = string'],
  ['haskell', 'main = putStrLn "hi"'],
  ['text', 'plain text here'],
  ['', 'empty language falls back to plain'],
  ['java', ''],
  ['java', 'public'],
  ['java', '//'],
]

test('the inline tokenizer in client.js matches lib/syntax.js on every shape', () => {
  const clientTokenize = inlineTokenize()
  for (const [lang, code] of CASES) {
    const expected = highlightTokens(lang, code).tokens
    const actual = clientTokenize(lang, code)
    assert.deepEqual(actual, expected, `token streams diverge for lang=${JSON.stringify(lang)}`)
  }
})

test('both copies reconstruct the original source exactly (no dropped characters)', () => {
  const clientTokenize = inlineTokenize()
  for (const [lang, code] of CASES) {
    const joined = highlightTokens(lang, code).tokens.map((t) => t.text).join('')
    assert.equal(joined, code, `module lost characters for lang=${JSON.stringify(lang)}`)
    const inlineJoined = clientTokenize(lang, code).map((t) => t.text).join('')
    assert.equal(inlineJoined, code, `inline copy lost characters for lang=${JSON.stringify(lang)}`)
  }
})

test('both copies use the same token-kind vocabulary', () => {
  const clientTokenize = inlineTokenize()
  const kinds = new Set()
  for (const [lang, code] of CASES) {
    for (const t of highlightTokens(lang, code).tokens) kinds.add(t.kind)
    for (const t of clientTokenize(lang, code)) kinds.add(t.kind)
  }
  const allowed = new Set(['plain', 'keyword', 'type', 'string', 'number', 'comment', 'regex', 'decorator', 'punct'])
  for (const kind of kinds) {
    assert.equal(allowed.has(kind), true, `unexpected token kind: ${kind}`)
  }
})
