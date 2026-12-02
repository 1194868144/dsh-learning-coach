import assert from 'node:assert/strict'
import test from 'node:test'

import { highlightTokens, supportedLanguages } from '../lib/syntax.js'

test('supportedLanguages covers java, js/ts and python', () => {
  for (const lang of ['java', 'javascript', 'typescript', 'python', 'js', 'py']) {
    assert.equal(supportedLanguages.includes(lang), true, `missing ${lang}`)
  }
})

test('java keywords/types/numbers/strings/comments become tokens', () => {
  const { tokens } = highlightTokens('java', 'public static boolean isBalanced(String s) { // check\n  return stack.isEmpty();\n}')
  const texts = tokens.map((t) => [t.kind, t.text])
  assert.deepEqual(texts.find(([, t]) => t === 'public'), ['keyword', 'public'])
  assert.deepEqual(texts.find(([, t]) => t === 'boolean'), ['keyword', 'boolean'])
  assert.deepEqual(texts.find(([, t]) => t === 'String'), ['type', 'String'])
  assert.deepEqual(texts.find(([, t]) => t === 'return'), ['keyword', 'return'])
  const comment = tokens.find((t) => t.kind === 'comment')
  assert.equal(comment.text.trim().startsWith('//'), true)
})

test('js keywords, numbers, template strings and regex are tokenized', () => {
  const { tokens } = highlightTokens('javascript', 'const n = 42; const s = `hi ${n}`; const re = /ab+c/g;')
  assert.ok(tokens.some((t) => t.kind === 'keyword' && t.text === 'const'))
  assert.ok(tokens.some((t) => t.kind === 'string' && t.text === '42') === false, '42 should be number')
  assert.ok(tokens.some((t) => t.kind === 'number' && t.text === '42'))
  assert.ok(tokens.some((t) => t.kind === 'string' && t.text.includes('hi ${n}')))
  assert.ok(tokens.some((t) => t.kind === 'regex' && t.text === '/ab+c/g'))
})

test('python triple-quoted strings, f-strings and decorators', () => {
  const { tokens } = highlightTokens('python', '@decorator\n"""doc"""\nx = f"hello {name}"\nif True: pass')
  assert.ok(tokens.some((t) => t.kind === 'decorator' && t.text === '@decorator'))
  assert.ok(tokens.some((t) => t.kind === 'string' && t.text === '"""doc"""'))
  assert.ok(tokens.some((t) => t.kind === 'string' && t.text.includes('name')))
  assert.ok(tokens.some((t) => t.kind === 'keyword' && t.text === 'if'))
  assert.ok(tokens.some((t) => t.kind === 'keyword' && t.text === 'True'))
})

test('unknown language falls through to plain token (no highlighting)', () => {
  const { tokens } = highlightTokens('haskell', 'main = putStrLn "hi"')
  assert.deepEqual(tokens, [{ kind: 'plain', text: 'main = putStrLn "hi"' }])
})

test('plain text without keywords keeps words as plain tokens', () => {
  const { tokens } = highlightTokens('java', '    stack.push(c);')
  // Identifiers, parens and dots are plain; stack/push are not keywords.
  const texts = tokens.map((t) => t.text).join('')
  assert.equal(texts, '    stack.push(c);')
  assert.ok(tokens.every((t) => t.kind === 'plain' || t.kind === 'punct'))
})
