/**
 * The lecture code cards depend on tokenizeCodeLines: one token list per source
 * line, with the original characters preserved exactly. These tests pin the
 * parts a learner can actually see — colours for common languages, and the
 * multi-line state that per-line tokenization used to lose.
 */

import assert from 'node:assert/strict'
import test from 'node:test'

import { CANONICAL_LANG, tokenizeCode, tokenizeCodeLines } from '../lib/client/syntax.js'

const kindsOf = (tokens, text) => tokens
  .filter((token) => token.text === text)
  .map((token) => token.kind)

function assertLines(lang, code) {
  const lines = tokenizeCodeLines(lang, code)
  const source = code.split('\n')
  assert.equal(lines.length, source.length, `${lang}: line count`)
  lines.forEach((tokens, index) => {
    assert.equal(tokens.map((token) => token.text).join(''), source[index], `${lang}: line ${index} reconstructs`)
  })
  return lines
}

test('tokenizeCodeLines keeps every character on the line it came from', () => {
  const samples = [
    ['typescript', 'export function describeSelf(personName: string): string {\n  return `你好 ${personName}`;\n}\n\nconsole.log(describeSelf("小明", 18));'],
    ['bash', 'node check.mjs --verbose # check\nprintf "%s\\n" "$HOME"'],
    ['json', '{\n  "name": "ts",\n  "ok": true\n}'],
    ['html', '<div class="box" data-x=\'1\'>hi</div>'],
    ['css', '.box { color: #fff; margin: 4px; }'],
    ['python', 'def foo(x: int):\n    """hi\nthere"""\n    return x'],
    ['text', 'const x: string = "not highlighted"'],
  ]
  for (const [lang, code] of samples) assertLines(lang, code)
})

test('TypeScript keywords, built-in types, functions and members are distinct', () => {
  const code = 'export function describeSelf(personName: string, n: number): string {\n  return console.log(describeSelf(personName, 18));\n}'
  const lines = tokenizeCodeLines('ts', code)
  assertOK(lines, 'export', 'keyword')
  assertOK(lines, 'function', 'keyword')
  assertOK(lines, 'describeSelf', 'function')
  assertOK(lines, 'string', 'type')
  assertOK(lines, 'number', 'type')
  assertOK(lines, 'log', 'function')
  assert.equal(kindsOf(lines.flat(), 'console').every((kind) => kind === 'plain'), true)
})

function assertOK(lines, text, kind) {
  const kinds = kindsOf(lines.flat(), text)
  assert.ok(kinds.includes(kind), `expected ${JSON.stringify(text)} as ${kind}, got ${JSON.stringify(kinds)}`)
}

test('a block comment stays a comment on every line it spans', () => {
  const lines = tokenizeCodeLines('ts', '/* line one\n * line two\n */\nconst a = 1;')
  assert.equal(kindsOf(lines[0], '/* line one')[0], 'comment')
  assert.equal(kindsOf(lines[1], ' * line two')[0], 'comment')
  assert.equal(kindsOf(lines[2], ' */')[0], 'comment')
  assert.equal(kindsOf(lines[3], 'const')[0], 'keyword')
})

test('the multi-line tokenizer tracks template literals and Python triple quotes', () => {
  const ts = tokenizeCodeLines('ts', 'const s = `line one\nline two`;\nconst n = 1;')
  assert.equal(ts[0].some((token) => token.kind === 'string' && token.text === '`line one'), true)
  assert.equal(ts[1].some((token) => token.kind === 'string' && token.text === 'line two`'), true)
  assert.equal(ts[1].some((token) => token.kind === 'keyword'), false)

  const py = tokenizeCodeLines('python', '"""one\ntwo"""\nx = 2')
  assert.equal(py[0].some((token) => token.kind === 'string'), true)
  assert.equal(py[1].some((token) => token.kind === 'string' && token.text === 'two"""'), true)
})

test('bash, JSON, HTML and CSS get language-specific colours', () => {
  const bash = tokenizeCodeLines('bash', 'node check.mjs --verbose # check\nif [ "$HOME" = "x" ]; then echo $HOME; fi')
  assert.equal(kindsOf(bash.flat(), 'node')[0], 'function')
  assert.equal(kindsOf(bash.flat(), '--verbose')[0], 'attribute')
  assert.equal(bash[0].some((token) => token.kind === 'comment'), true)
  assert.equal(kindsOf(bash.flat(), 'if')[0], 'keyword')

  const json = tokenizeCodeLines('json', '{\n  "name": "ts",\n  "ok": true\n}')
  assert.equal(json[1].filter((token) => token.kind === 'property').length, 1)
  assert.equal(json[2].some((token) => token.kind === 'keyword' && token.text === 'true'), true)

  const html = tokenizeCodeLines('html', '<div class="box">hi</div>')
  assert.equal(kindsOf(html.flat(), 'div')[0], 'tag')
  assert.equal(kindsOf(html.flat(), 'class')[0], 'attribute')
  assert.equal(html[0].some((token) => token.kind === 'string'), true)

  const css = tokenizeCodeLines('css', '.box { color: #fff; margin: 4px; }')
  assert.equal(kindsOf(css.flat(), 'color')[0], 'property')
  assert.equal(css[0].some((token) => token.kind === 'number' && token.text === '#fff'), true)
})

test('unknown languages and empty snippets degrade to plain text without changing line count', () => {
  assert.equal(CANONICAL_LANG('text'), null)
  assert.deepEqual(tokenizeCodeLines('text', 'a < b\n# not a comment').map((line) => line.map((t) => t.text).join('')), ['a < b', '# not a comment'])
  assert.deepEqual(tokenizeCodeLines('text', ''), [[]])
  assert.equal(tokenizeCodeLines('text', 'a\nb').length, 2)
})

test('tokenizeCode remains a flat token stream for the legacy streaming renderer', () => {
  const tokens = tokenizeCode('ts', 'const x: string = "a";')
  assert.equal(tokens.map((token) => token.text).join(''), 'const x: string = "a";')
  assert.ok(tokens.some((token) => token.kind === 'keyword'))
  assert.ok(tokens.some((token) => token.kind === 'type'))
  assert.ok(tokens.some((token) => token.kind === 'string'))
})

test('a regex literal after return is a regex, while division stays punctuation', () => {
  const literal = tokenizeCodeLines('ts', 'return /x/.test(s);')[0]
  assert.equal(literal.some((token) => token.kind === 'regex' && token.text === '/x/'), true)
  const division = tokenizeCodeLines('ts', 'const x = 1 / 2;')[0]
  assert.equal(division.find((token) => token.text === '/').kind, 'punct')
})
