/**
 * Lightweight syntax tokenizer for lecture code nodes.
 *
 * We intentionally avoid a real parser: the deck-format only carries `lang`
 * and a few dozen lines of code per slide, and we want zero new runtime deps
 * in the browser bundle. Each supported language has a tiny rule set covering
 * keywords, strings/comments, numbers and (JS only) regex/template literals.
 *
 * The client inlines this exact algorithm so the host webview's sandbox does
 * not have to resolve cross-file imports. Keep the two implementations in sync
 * by running test/syntax.test.mjs — it round-trips both this module and the
 * inline copy.
 *
 * @module dsh-learning-coach/syntax
 */

export const supportedLanguages = [
  'java', 'javascript', 'typescript', 'python', 'js', 'ts', 'py', 'jsx', 'tsx',
]

const JAVA_KEYWORDS = new Set([
  'abstract', 'assert', 'boolean', 'break', 'byte', 'case', 'catch', 'char', 'class',
  'const', 'continue', 'default', 'do', 'double', 'else', 'enum', 'extends', 'final',
  'finally', 'float', 'for', 'if', 'implements', 'import', 'instanceof', 'int',
  'interface', 'long', 'native', 'new', 'package', 'private', 'protected', 'public',
  'return', 'short', 'static', 'strictfp', 'super', 'switch', 'synchronized', 'this',
  'throw', 'throws', 'transient', 'try', 'void', 'volatile', 'while',
  'true', 'false', 'null', 'var',
])

const JAVA_TYPES = new Set([
  'String', 'Integer', 'Long', 'Character', 'Boolean', 'Double', 'Float',
  'List', 'Set', 'Map', 'ArrayList', 'HashMap', 'HashSet', 'Deque', 'ArrayDeque',
  'Queue', 'Stack', 'Optional', 'Object', 'Number', 'Override',
])

const JS_KEYWORDS = new Set([
  'async', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue',
  'debugger', 'default', 'delete', 'do', 'else', 'export', 'extends', 'finally',
  'for', 'function', 'if', 'import', 'in', 'instanceof', 'let', 'new', 'of',
  'return', 'static', 'super', 'switch', 'this', 'throw', 'try', 'typeof', 'var',
  'void', 'while', 'with', 'yield', 'true', 'false', 'null', 'undefined',
  'interface', 'type', 'enum', 'readonly', 'public', 'private', 'protected',
])

const PY_KEYWORDS = new Set([
  'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue', 'def',
  'del', 'elif', 'else', 'except', 'finally', 'for', 'from', 'global', 'if',
  'import', 'in', 'is', 'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise',
  'return', 'try', 'while', 'with', 'yield',
  'True', 'False', 'None', '__init__', '__name__', 'self',
])

/** @type {Readonly<Record<string, {keywords:Set<string>, types?:Set<string>, singleLineComment:string, blockComment?:[string,string], tripleQuote?:boolean, fstring?:boolean, template?:boolean, regex?:boolean, decorator?:boolean}>>} */
const LANG_RULES = {
  java: {
    keywords: JAVA_KEYWORDS, types: JAVA_TYPES,
    singleLineComment: '//', blockComment: ['/*', '*/'],
  },
  javascript: {
    keywords: JS_KEYWORDS,
    singleLineComment: '//', blockComment: ['/*', '*/'],
    template: true, regex: true,
  },
  typescript: {
    keywords: JS_KEYWORDS,
    singleLineComment: '//', blockComment: ['/*', '*/'],
    template: true, regex: true,
  },
  python: {
    keywords: PY_KEYWORDS,
    singleLineComment: '#',
    tripleQuote: true, fstring: true, decorator: true,
  },
}

const CANONICAL = (lang) => {
  const key = String(lang || '').toLowerCase()
  if (key === 'js' || key === 'jsx') return 'javascript'
  if (key === 'ts' || key === 'tsx') return 'typescript'
  if (key === 'py') return 'python'
  if (LANG_RULES[key]) return key
  return null
}

/**
 * Tokenize one code snippet. Always returns a token array whose concatenated
 * `text` equals the original code; unknown languages degrade to one plain
 * token so the caller can still render the code without surrounding styling.
 *
 * @param {string} lang
 * @param {string} code
 * @returns {{tokens: Array<{kind: 'plain'|'keyword'|'type'|'string'|'number'|'comment'|'regex'|'decorator'|'punct', text: string}>}}
 */
export function highlightTokens(lang, code) {
  const canonical = CANONICAL(lang)
  if (!canonical) return { tokens: [{ kind: 'plain', text: String(code ?? '') }] }
  const rules = LANG_RULES[canonical]
  const text = String(code ?? '')
  const tokens = []
  let buffer = ''

  const flush = () => {
    if (buffer) {
      tokens.push(classifyWord(buffer, rules))
      buffer = ''
    }
  }
  const push = (kind, value) => {
    flush()
    if (value) tokens.push({ kind, text: value })
  }

  let index = 0
  const length = text.length
  while (index < length) {
    const ch = text[index]
    const nextTwo = text.slice(index, index + 2)
    const nextThree = text.slice(index, index + 3)

    // block comments
    if (rules.blockComment && nextTwo === rules.blockComment[0]) {
      const end = text.indexOf(rules.blockComment[1], index + 2)
      const stop = end === -1 ? length : end + 2
      push('comment', text.slice(index, stop))
      index = stop
      continue
    }
    // single-line comments
    if (rules.singleLineComment && nextTwo.startsWith(rules.singleLineComment)) {
      const newline = text.indexOf('\n', index)
      const stop = newline === -1 ? length : newline
      push('comment', text.slice(index, stop))
      index = stop
      continue
    }
    // python triple-quoted strings
    if (rules.tripleQuote && (nextThree === '"""' || nextThree === "'''")) {
      const open = nextThree
      const end = text.indexOf(open, index + 3)
      const stop = end === -1 ? length : end + 3
      const fPrefix = index > 0 && text[index - 1] === 'f'
      push('string', text.slice(index, stop))
      index = stop
      continue
    }
    // quoted strings (single / double / template)
    if (ch === '"' || ch === "'" || (rules.template && ch === '`')) {
      const open = ch
      let cursor = index + 1
      while (cursor < length) {
        if (text[cursor] === '\\') { cursor += 2; continue }
        if (text[cursor] === open) { cursor += 1; break }
        cursor += 1
      }
      push('string', text.slice(index, cursor))
      index = cursor
      continue
    }
    // python decorators
    if (rules.decorator && ch === '@' && /[A-Za-z_]/.test(text[index + 1] || '')) {
      let cursor = index + 1
      while (cursor < length && /[A-Za-z0-9_]/.test(text[cursor])) cursor += 1
      push('decorator', text.slice(index, cursor))
      index = cursor
      continue
    }
    // numbers (int/float/scientific/hex/bin)
    if (/[0-9]/.test(ch) && !/[A-Za-z0-9_]/.test(buffer)) {
      const match = text.slice(index).match(/^(0[xXbB][0-9a-fA-F_]+|\d[\d_]*(\.\d[\d_]*)?([eE][+-]?\d+)?)/)
      if (match) {
        push('number', match[0])
        index += match[0].length
        continue
      }
    }
    // javascript regex literals: division is parsed only when preceded by an
    // expression-terminating char; we approximate by previous non-space char.
    if (rules.regex && ch === '/') {
      const previous = previousNonSpace(text, index)
      const prevChar = previous === -1 ? '' : text[previous]
      if (!prevChar || /[=(,:[&|;!+?*\-{}\n]/.test(prevChar)) {
        const match = text.slice(index + 1).match(/^((?:\\.|[^/\\\n])+)((?:\/[a-z]*))/i)
        if (match) {
          push('regex', `/${match[1]}${match[2]}`)
          index += 1 + match[0].length
          continue
        }
      }
    }
    // identifiers / keywords / types
    if (/[A-Za-z_$]/.test(ch)) {
      buffer += ch
      index += 1
      continue
    }
    // punctuation
    flush()
    push('punct', ch)
    index += 1
  }
  flush()
  return { tokens }
}

function previousNonSpace(text, index) {
  for (let i = index - 1; i >= 0; i -= 1) {
    if (text[i] !== ' ' && text[i] !== '\t') return i
  }
  return -1
}

function classifyWord(word, rules) {
  if (rules.keywords.has(word)) return { kind: 'keyword', text: word }
  if (rules.types && rules.types.has(word)) return { kind: 'type', text: word }
  return { kind: 'plain', text: word }
}
