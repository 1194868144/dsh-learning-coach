/**
 * Dependency-free syntax highlighter for the lecture's CODE cards.
 *
 * The tokenizer is deliberately small and deterministic: it colours keywords,
 * types, function names, strings, numbers, comments and a few language-specific
 * shapes. It is not a parser. Every character of the input ends up in exactly
 * one token, so the renderer can keep the original spacing.
 *
 * IMPORTANT: tokenizeCodeLines() scans the whole snippet and splits the tokens
 * by newline afterwards. Tokenizing a single line in isolation cannot know that
 * a block comment, a template literal or a Python triple-quoted string is still
 * open from the previous line.
 */

export const LANG_KEYWORDS = {
  java: ['abstract','assert','boolean','break','byte','case','catch','char','class','const','continue','default','do','double','else','enum','extends','final','finally','float','for','if','implements','import','instanceof','int','interface','long','native','new','package','private','protected','public','return','short','static','strictfp','super','switch','synchronized','this','throw','throws','transient','try','void','volatile','while','true','false','null','var'],
  javascript: ['async','await','break','case','catch','class','const','continue','debugger','default','delete','do','else','export','extends','finally','for','from','function','get','if','import','in','instanceof','let','new','of','return','set','static','super','switch','this','throw','try','typeof','var','void','while','with','yield','true','false','null','undefined','interface','type','enum','readonly','public','private','protected','as'],
  typescript: ['abstract','as','async','await','break','case','catch','class','const','continue','debugger','declare','default','delete','do','else','enum','export','extends','finally','for','from','function','get','if','implements','import','in','instanceof','interface','is','keyof','let','namespace','new','of','private','protected','public','readonly','return','satisfies','set','static','super','switch','this','throw','try','type','typeof','undefined','unique','var','void','while','with','yield','true','false','null','override'],
  python: ['and','as','assert','async','await','break','class','continue','def','del','elif','else','except','finally','for','from','global','if','import','in','is','lambda','nonlocal','not','or','pass','raise','return','try','while','with','yield','True','False','None','self'],
};

export const JAVA_TYPES = new Set(['String','Integer','Long','Character','Boolean','Double','Float','List','Set','Map','ArrayList','HashMap','HashSet','Deque','ArrayDeque','Queue','Stack','Optional','Object','Number','Override','StringBuilder','Scanner','Exception','RuntimeException','Throwable']);

/** TypeScript keywords looking like types are a separate colour from keywords. */
export const TS_TYPES = new Set([
  'any','unknown','never','void','object','string','number','boolean','symbol','bigint','undefined','null',
  'Array','ReadonlyArray','Record','Partial','Required','Readonly','Pick','Omit','Exclude','Extract',
  'NonNullable','Parameters','ReturnType','InstanceType','Promise','Map','Set','WeakMap','WeakSet',
  'Date','RegExp','Error','Awaited',
]);

export const PY_TYPES = new Set(['int','float','str','bool','bytes','list','dict','set','tuple','object','type','Optional','List','Dict','Set','Tuple','Any','Union','Callable','Iterable','Iterator','Sequence']);

export const BASH_KEYWORDS = ['if','then','else','elif','fi','for','in','do','done','while','until','case','esac','function','select','time','return','exit','local','export','readonly','declare','unset','echo','printf','cd','set','source','true','false'];

const BASH_KEYWORD_SET = new Set(BASH_KEYWORDS);
const IDENT_RE = /^[A-Za-z_$][A-Za-z0-9_$]*/;
const WORD_RE = /^[A-Za-z_][A-Za-z0-9_]*/;
const NUMBER_RE = /^(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?)/;
const REGEX_RE = /^\/(?:\\.|[^/\\\n])+\/[a-z]*/i;

const LANGUAGE_ALIASES = {
  js: 'javascript', jsx: 'javascript', ts: 'typescript', tsx: 'typescript', py: 'python',
  sh: 'bash', zsh: 'bash', shell: 'bash',
  html: 'markup', htm: 'markup', xhtml: 'markup', xml: 'markup', svg: 'markup',
  scss: 'css', less: 'css',
};

/** Canonical language name, or null for plain text. */
export const CANONICAL_LANG = (lang) => {
  const key = String(lang || '').toLowerCase();
  const canonical = LANGUAGE_ALIASES[key] || key;
  return ['java', 'javascript', 'typescript', 'python', 'bash', 'json', 'markup', 'css'].includes(canonical) ? canonical : null;
};

/** Languages that share the C-like scanner. */
const C_LIKE = new Set(['java', 'javascript', 'typescript']);
const TYPE_SETS = { java: JAVA_TYPES, javascript: TS_TYPES, typescript: TS_TYPES, python: PY_TYPES };
const KEYWORD_SETS = Object.fromEntries(Object.entries(LANG_KEYWORDS).map(([key, list]) => [key, new Set(list)]));
const REGEX_PREFIX_KEYWORDS = new Set(['return', 'case', 'throw', 'else', 'do', 'typeof', 'delete', 'void', 'in', 'of', 'yield', 'await']);
const CLASS_CONTEXT = new Set(['class', 'interface', 'type', 'enum', 'extends', 'implements', 'new', 'instanceof']);

function pushToken(tokens, kind, text) {
  if (!text) return;
  const last = tokens[tokens.length - 1];
  if (last && last.kind === kind && (kind === 'plain' || kind === 'punct')) {
    last.text += text;
    return;
  }
  tokens.push({ kind, text });
}

function readQuoted(text, start, quote, { multiline = false, escape = true, template = false } = {}) {
  let i = start + 1;
  while (i < text.length) {
    const ch = text[i];
    if (escape && ch === '\\') { i += 2; continue; }
    if (ch === quote) return i + 1;
    if (!multiline && !template && ch === '\n') return i;
    i += 1;
  }
  return text.length;
}

function previousSignificant(tokens, index) {
  for (let i = index - 1; i >= 0; i -= 1) {
    const token = tokens[i];
    if (token.kind === 'plain' && token.text.trim() === '') continue;
    return token;
  }
  return null;
}

function nextSignificant(tokens, index) {
  for (let i = index + 1; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (token.kind === 'plain' && token.text.trim() === '') continue;
    return token;
  }
  return null;
}

function canStartRegex(tokens) {
  const prev = previousSignificant(tokens, tokens.length);
  if (!prev) return true;
  if (prev.kind === 'keyword' || prev.kind === 'ident') return REGEX_PREFIX_KEYWORDS.has(prev.text);
  if (prev.kind !== 'punct') return false;
  const last = prev.text.slice(-1);
  return /[=(,:[&|;!+?*\-{}]/.test(last);
}

function scanCLike(text, canonical, tokens) {
  const js = canonical === 'javascript' || canonical === 'typescript';
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (/\s/.test(ch)) {
      let j = i + 1;
      while (j < text.length && /\s/.test(text[j])) j += 1;
      pushToken(tokens, 'plain', text.slice(i, j));
      i = j;
      continue;
    }
    if (text.startsWith('//', i)) {
      let j = text.indexOf('\n', i);
      if (j === -1) j = text.length;
      pushToken(tokens, 'comment', text.slice(i, j));
      i = j;
      continue;
    }
    if (text.startsWith('/*', i)) {
      const end = text.indexOf('*/', i + 2);
      const j = end === -1 ? text.length : end + 2;
      pushToken(tokens, 'comment', text.slice(i, j));
      i = j;
      continue;
    }
    if (ch === '"' || ch === "'" || (js && ch === '`')) {
      const template = ch === '`';
      const j = readQuoted(text, i, ch, { multiline: template, template });
      pushToken(tokens, 'string', text.slice(i, j));
      i = j;
      continue;
    }
    if (/\d/.test(ch)) {
      const match = NUMBER_RE.exec(text.slice(i));
      if (match) {
        pushToken(tokens, 'number', match[0]);
        i += match[0].length;
        continue;
      }
    }
    if (js && ch === '/' && canStartRegex(tokens)) {
      const match = REGEX_RE.exec(text.slice(i));
      if (match) {
        pushToken(tokens, 'regex', match[0]);
        i += match[0].length;
        continue;
      }
    }
    if (ch === '@' && (canonical === 'java' || js)) {
      const match = /^@[A-Za-z_$][A-Za-z0-9_$.]*/.exec(text.slice(i));
      if (match) {
        pushToken(tokens, 'decorator', match[0]);
        i += match[0].length;
        continue;
      }
    }
    if (/[A-Za-z_$]/.test(ch)) {
      const match = IDENT_RE.exec(text.slice(i));
      if (match) {
        pushToken(tokens, 'ident', match[0]);
        i += match[0].length;
        continue;
      }
    }
    pushToken(tokens, 'punct', ch);
    i += 1;
  }
}

function classifyIdentifiers(tokens, canonical) {
  const keywords = KEYWORD_SETS[canonical] || new Set();
  const types = TYPE_SETS[canonical] || new Set();
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (token.kind !== 'ident') continue;
    const word = token.text;
    if (keywords.has(word)) {
      token.kind = 'keyword';
      continue;
    }
    if (types.has(word)) {
      token.kind = 'type';
      continue;
    }
    const prev = previousSignificant(tokens, i);
    const next = nextSignificant(tokens, i);
    const prevWord = prev && (prev.kind === 'keyword' || prev.kind === 'ident') ? prev.text : '';
    if (prevWord === 'function' || prevWord === 'def' || prevWord === 'fn') {
      token.kind = 'function';
      continue;
    }
    if (CLASS_CONTEXT.has(prevWord)) {
      token.kind = 'type';
      continue;
    }
    if (next && next.kind === 'punct' && next.text.startsWith('(')) {
      token.kind = 'function';
      continue;
    }
    if (prev && prev.text.endsWith('.')) {
      token.kind = 'property';
      continue;
    }
    if (canonical === 'java' && /^[A-Z][A-Za-z0-9_$]*$/.test(word) && !/^[A-Z0-9_]+$/.test(word)) {
      token.kind = 'type';
    }
  }
  for (const token of tokens) if (token.kind === 'ident') token.kind = 'plain';
}

function scanPython(text, tokens) {
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (/\s/.test(ch)) {
      let j = i + 1;
      while (j < text.length && /\s/.test(text[j])) j += 1;
      pushToken(tokens, 'plain', text.slice(i, j));
      i = j;
      continue;
    }
    if (ch === '#') {
      let j = text.indexOf('\n', i);
      if (j === -1) j = text.length;
      pushToken(tokens, 'comment', text.slice(i, j));
      i = j;
      continue;
    }
    if (text.startsWith('"""', i) || text.startsWith("'''", i)) {
      const open = text.slice(i, i + 3);
      const end = text.indexOf(open, i + 3);
      const j = end === -1 ? text.length : end + 3;
      pushToken(tokens, 'string', text.slice(i, j));
      i = j;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const j = readQuoted(text, i, ch);
      pushToken(tokens, 'string', text.slice(i, j));
      i = j;
      continue;
    }
    if (ch === '@') {
      const match = /^@[A-Za-z_][A-Za-z0-9_.]*/.exec(text.slice(i));
      if (match) {
        pushToken(tokens, 'decorator', match[0]);
        i += match[0].length;
        continue;
      }
    }
    if (/\d/.test(ch)) {
      const match = NUMBER_RE.exec(text.slice(i));
      if (match) {
        pushToken(tokens, 'number', match[0]);
        i += match[0].length;
        continue;
      }
    }
    if (WORD_RE.test(text.slice(i))) {
      const match = WORD_RE.exec(text.slice(i));
      if (match) {
        pushToken(tokens, 'ident', match[0]);
        i += match[0].length;
        continue;
      }
    }
    pushToken(tokens, 'punct', ch);
    i += 1;
  }
  classifyIdentifiers(tokens, 'python');
}

function scanBash(text, tokens) {
  let i = 0;
  let commandPosition = true;
  while (i < text.length) {
    const ch = text[i];
    if (/\s/.test(ch)) {
      let j = i + 1;
      while (j < text.length && /\s/.test(text[j])) j += 1;
      const chunk = text.slice(i, j);
      pushToken(tokens, 'plain', chunk);
      if (chunk.includes('\n')) commandPosition = true;
      i = j;
      continue;
    }
    if (ch === '#' && (i === 0 || /\s/.test(text[i - 1]))) {
      let j = text.indexOf('\n', i);
      if (j === -1) j = text.length;
      pushToken(tokens, 'comment', text.slice(i, j));
      i = j;
      continue;
    }
    if (ch === "'") {
      let j = i + 1;
      while (j < text.length && text[j] !== "'") j += 1;
      if (j < text.length) j += 1;
      pushToken(tokens, 'string', text.slice(i, j));
      i = j;
      commandPosition = false;
      continue;
    }
    if (ch === '"') {
      const j = readQuoted(text, i, '"', { escape: true });
      pushToken(tokens, 'string', text.slice(i, j));
      i = j;
      commandPosition = false;
      continue;
    }
    if (ch === '$') {
      const match = /^\$(?:\{[^}\n]*\}|[A-Za-z_][A-Za-z0-9_]*|[0-9@#?$!*\-])/.exec(text.slice(i));
      if (match) {
        pushToken(tokens, 'property', match[0]);
        i += match[0].length;
        commandPosition = false;
        continue;
      }
    }
    if (ch === '-' && /[A-Za-z-]/.test(text[i + 1] || '') && (i === 0 || /\s/.test(text[i - 1]))) {
      const match = /^--?[A-Za-z0-9][A-Za-z0-9_-]*/.exec(text.slice(i));
      if (match) {
        pushToken(tokens, 'attribute', match[0]);
        i += match[0].length;
        commandPosition = false;
        continue;
      }
    }
    if (/\d/.test(ch) && !/[A-Za-z_]/.test(text[i - 1] || '')) {
      const match = NUMBER_RE.exec(text.slice(i));
      if (match) {
        pushToken(tokens, 'number', match[0]);
        i += match[0].length;
        commandPosition = false;
        continue;
      }
    }
    if (/[A-Za-z_]/.test(ch)) {
      const match = commandPosition ? /^[A-Za-z_][A-Za-z0-9_.-]*/.exec(text.slice(i)) : WORD_RE.exec(text.slice(i));
      if (match) {
        const word = match[0];
        const around = text.slice(i + word.length, i + word.length + 2);
        if (BASH_KEYWORD_SET.has(word)) {
          pushToken(tokens, 'keyword', word);
        } else if (around.startsWith('=')) {
          pushToken(tokens, 'property', word);
        } else if (commandPosition) {
          pushToken(tokens, 'function', word);
        } else {
          pushToken(tokens, 'plain', word);
        }
        i += word.length;
        commandPosition = false;
        continue;
      }
    }
    if (';|&'.includes(ch)) {
      pushToken(tokens, 'punct', ch);
      commandPosition = true;
      i += 1;
      continue;
    }
    pushToken(tokens, 'punct', ch);
    i += 1;
  }
}

function scanJson(text, tokens) {
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (/\s/.test(ch)) {
      let j = i + 1;
      while (j < text.length && /\s/.test(text[j])) j += 1;
      pushToken(tokens, 'plain', text.slice(i, j));
      i = j;
      continue;
    }
    if (ch === '"') {
      const j = readQuoted(text, i, '"', { escape: true });
      const after = text.slice(j).match(/^\s*:/);
      pushToken(tokens, after ? 'property' : 'string', text.slice(i, j));
      i = j;
      continue;
    }
    if (ch === '-' || /\d/.test(ch)) {
      const match = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(text.slice(i));
      if (match) {
        pushToken(tokens, 'number', match[0]);
        i += match[0].length;
        continue;
      }
    }
    if (/[A-Za-z_]/.test(ch)) {
      const match = WORD_RE.exec(text.slice(i));
      if (match) {
        pushToken(tokens, ['true', 'false', 'null'].includes(match[0]) ? 'keyword' : 'plain', match[0]);
        i += match[0].length;
        continue;
      }
    }
    pushToken(tokens, 'punct', ch);
    i += 1;
  }
}

function scanMarkup(text, tokens) {
  let i = 0;
  while (i < text.length) {
    if (text.startsWith('<!--', i)) {
      const end = text.indexOf('-->', i + 4);
      const j = end === -1 ? text.length : end + 3;
      pushToken(tokens, 'comment', text.slice(i, j));
      i = j;
      continue;
    }
    if (text[i] === '<') {
      const doctype = /^<!DOCTYPE\b[^>]*>/i.exec(text.slice(i));
      if (doctype) {
        pushToken(tokens, 'keyword', doctype[0]);
        i += doctype[0].length;
        continue;
      }
      const match = /^<\/?([A-Za-z][A-Za-z0-9:_-]*)/.exec(text.slice(i));
      if (match) {
        pushToken(tokens, 'punct', match[0].startsWith('</') ? '</' : '<');
        pushToken(tokens, 'tag', match[1]);
        i += match[0].length;
        while (i < text.length) {
          const ch = text[i];
          if (ch === '>') {
            pushToken(tokens, 'punct', '>');
            i += 1;
            break;
          }
          if (ch === '/' && text[i + 1] === '>') {
            pushToken(tokens, 'punct', '/>');
            i += 2;
            break;
          }
          if (/\s/.test(ch)) {
            let j = i + 1;
            while (j < text.length && /\s/.test(text[j])) j += 1;
            pushToken(tokens, 'plain', text.slice(i, j));
            i = j;
            continue;
          }
          if (ch === '"' || ch === "'") {
            const j = readQuoted(text, i, ch, { escape: false });
            pushToken(tokens, 'string', text.slice(i, j));
            i = j;
            continue;
          }
          if (ch === '=') {
            pushToken(tokens, 'punct', '=');
            i += 1;
            continue;
          }
          const attr = /^[^\s=/>'"<]+/.exec(text.slice(i));
          if (attr) {
            pushToken(tokens, 'attribute', attr[0]);
            i += attr[0].length;
            continue;
          }
          pushToken(tokens, 'punct', ch);
          i += 1;
        }
        continue;
      }
    }
    let j = text.indexOf('<', i + 1);
    if (j === -1) j = text.length;
    pushToken(tokens, 'plain', text.slice(i, j));
    i = j;
  }
}

const CSS_KEYWORDS = new Set(['auto', 'none', 'block', 'inline', 'inline-block', 'flex', 'grid', 'absolute', 'relative', 'fixed', 'sticky', 'inherit', 'initial', 'unset', 'important', 'transparent', 'solid', 'dashed', 'dotted']);

function scanCss(text, tokens) {
  let i = 0;
  let depth = 0;
  while (i < text.length) {
    const ch = text[i];
    if (/\s/.test(ch)) {
      let j = i + 1;
      while (j < text.length && /\s/.test(text[j])) j += 1;
      pushToken(tokens, 'plain', text.slice(i, j));
      i = j;
      continue;
    }
    if (text.startsWith('/*', i)) {
      const end = text.indexOf('*/', i + 2);
      const j = end === -1 ? text.length : end + 2;
      pushToken(tokens, 'comment', text.slice(i, j));
      i = j;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const j = readQuoted(text, i, ch);
      pushToken(tokens, 'string', text.slice(i, j));
      i = j;
      continue;
    }
    if (ch === '@' && /[A-Za-z_-]/.test(text[i + 1] || '')) {
      const match = /^@[A-Za-z_-][A-Za-z0-9_-]*/.exec(text.slice(i));
      pushToken(tokens, 'decorator', match[0]);
      i += match[0].length;
      continue;
    }
    if (ch === '#' && /[0-9a-fA-F]/.test(text[i + 1] || '')) {
      const match = /^#[0-9a-fA-F]{3,8}/.exec(text.slice(i));
      if (match) {
        pushToken(tokens, 'number', match[0]);
        i += match[0].length;
        continue;
      }
    }
    if (/\d/.test(ch) || (ch === '.' && /\d/.test(text[i + 1] || ''))) {
      const match = /^(?:\d+\.?\d*|\.\d+)(?:[a-zA-Z%]+)?/.exec(text.slice(i));
      if (match) {
        pushToken(tokens, 'number', match[0]);
        i += match[0].length;
        continue;
      }
    }
    if (ch === '{') {
      depth += 1;
      pushToken(tokens, 'punct', ch);
      i += 1;
      continue;
    }
    if (ch === '}') {
      depth = Math.max(0, depth - 1);
      pushToken(tokens, 'punct', ch);
      i += 1;
      continue;
    }
    if (/[A-Za-z_-]/.test(ch)) {
      const match = /^[A-Za-z_-][A-Za-z0-9_-]*/.exec(text.slice(i));
      const word = match[0];
      const after = text.slice(i + word.length).match(/^\s*[:(]/);
      if (CSS_KEYWORDS.has(word.toLowerCase())) {
        pushToken(tokens, 'keyword', word);
      } else if (depth > 0 && after && after[0].trim().startsWith(':')) {
        pushToken(tokens, 'property', word);
      } else if (after && after[0].trim().startsWith('(')) {
        pushToken(tokens, 'function', word);
      } else {
        pushToken(tokens, 'plain', word);
      }
      i += word.length;
      continue;
    }
    pushToken(tokens, 'punct', ch);
    i += 1;
  }
}

function lexCode(canonical, text) {
  const tokens = [];
  if (C_LIKE.has(canonical)) {
    scanCLike(text, canonical, tokens);
    classifyIdentifiers(tokens, canonical);
  } else if (canonical === 'python') {
    scanPython(text, tokens);
  } else if (canonical === 'bash') {
    scanBash(text, tokens);
  } else if (canonical === 'json') {
    scanJson(text, tokens);
  } else if (canonical === 'markup') {
    scanMarkup(text, tokens);
  } else if (canonical === 'css') {
    scanCss(text, tokens);
  }
  return tokens;
}

/** Split a flat token list into one token list per source line. */
function splitTokensByLine(tokens) {
  const lines = [[]];
  for (const token of tokens) {
    const parts = token.text.split('\n');
    parts.forEach((part, index) => {
      if (index > 0) lines.push([]);
      if (part) lines[lines.length - 1].push({ kind: token.kind, text: part });
    });
  }
  return lines;
}

/**
 * Tokenize code for an inline one-line renderer (legacy slide streaming).
 * For a whole snippet, prefer tokenizeCodeLines so multi-line state is kept.
 */
export function tokenizeCode(lang, code) {
  const canonical = CANONICAL_LANG(lang);
  const text = String(code ?? '');
  if (!canonical) return [{ kind: 'plain', text }];
  return lexCode(canonical, text);
}

/**
 * Tokenize a whole snippet and return one token array per line.
 * @param {string} lang
 * @param {string} code
 * @returns {{kind: string, text: string}[][]}
 */
export function tokenizeCodeLines(lang, code) {
  const text = String(code ?? '');
  const canonical = CANONICAL_LANG(lang);
  if (!canonical) {
    return text.split('\n').map((line) => (line ? [{ kind: 'plain', text: line }] : []));
  }
  const tokens = lexCode(canonical, text);
  const lines = splitTokensByLine(tokens);
  // Defensive: a tokenizer bug must not shift the reveal window. Make the
  // number of lines match the source even if an odd token spans newlines.
  const expected = text.split('\n').length;
  while (lines.length < expected) lines.push([]);
  if (lines.length > expected) lines.length = expected;
  return lines;
}
