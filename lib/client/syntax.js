/**
 * Inline mini tokenizer for Java, JavaScript, TypeScript, and Python code cards.
 */

export const LANG_KEYWORDS = {
  java: ['abstract','assert','boolean','break','byte','case','catch','char','class','const','continue','default','do','double','else','enum','extends','final','finally','float','for','if','implements','import','instanceof','int','interface','long','native','new','package','private','protected','public','return','short','static','strictfp','super','switch','synchronized','this','throw','throws','transient','try','void','volatile','while','true','false','null','var'],
  javascript: ['async','await','break','case','catch','class','const','continue','debugger','default','delete','do','else','export','extends','finally','for','function','if','import','in','instanceof','let','new','of','return','static','super','switch','this','throw','try','typeof','var','void','while','with','yield','true','false','null','undefined','interface','type','enum','readonly','public','private','protected'],
  typescript: ['async','await','break','case','catch','class','const','continue','debugger','default','delete','do','else','export','extends','finally','for','function','if','import','in','instanceof','let','new','of','return','static','super','switch','this','throw','try','typeof','var','void','while','with','yield','true','false','null','undefined','interface','type','enum','readonly','public','private','protected'],
  python: ['and','as','assert','async','await','break','class','continue','def','del','elif','else','except','finally','for','from','global','if','import','in','is','lambda','nonlocal','not','or','pass','raise','return','try','while','with','yield','True','False','None','__init__','__name__','self'],
};

export const JAVA_TYPES = new Set(['String','Integer','Long','Character','Boolean','Double','Float','List','Set','Map','ArrayList','HashMap','HashSet','Deque','ArrayDeque','Queue','Stack','Optional','Object','Number','Override']);

export const CANONICAL_LANG = (lang) => {
  const key = String(lang || '').toLowerCase();
  if (key === 'js' || key === 'jsx') return 'javascript';
  if (key === 'ts' || key === 'tsx') return 'typescript';
  if (key === 'py') return 'python';
  return LANG_KEYWORDS[key] ? key : null;
};

export function tokenizeCode(lang, code) {
  const canonical = CANONICAL_LANG(lang);
  const text = String(code ?? '');
  if (!canonical) return [{ kind: 'plain', text }];
  const keywords = new Set(LANG_KEYWORDS[canonical]);
  const tokens = [];
  let buffer = '';
  const flush = () => {
    if (!buffer) return;
    const kind = keywords.has(buffer) ? 'keyword'
      : canonical === 'java' && JAVA_TYPES.has(buffer) ? 'type' : 'plain';
    tokens.push({ kind, text: buffer });
    buffer = '';
  };
  const push = (kind, value) => { flush(); if (value) tokens.push({ kind, text: value }); };
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    const next2 = text.slice(i, i + 2);
    const next3 = text.slice(i, i + 3);
    if (canonical !== 'python' && next2 === '/*') {
      const end = text.indexOf('*/', i + 2);
      const stop = end === -1 ? text.length : end + 2;
      push('comment', text.slice(i, stop));
      i = stop;
      continue;
    }
    const single = canonical === 'python' ? '#' : '//';
    if (next2.startsWith(single)) {
      const nl = text.indexOf('\n', i);
      const stop = nl === -1 ? text.length : nl;
      push('comment', text.slice(i, stop));
      i = stop;
      continue;
    }
    if (canonical === 'python' && (next3 === '"""' || next3 === "'''")) {
      const open = next3;
      const end = text.indexOf(open, i + 3);
      const stop = end === -1 ? text.length : end + 3;
      push('string', text.slice(i, stop));
      i = stop;
      continue;
    }
    if (ch === '"' || ch === "'" || ((canonical === 'javascript' || canonical === 'typescript') && ch === '`')) {
      let cursor = i + 1;
      while (cursor < text.length) {
        if (text[cursor] === '\\') { cursor += 2; continue; }
        if (text[cursor] === ch) { cursor += 1; break; }
        cursor += 1;
      }
      push('string', text.slice(i, cursor));
      i = cursor;
      continue;
    }
    if (canonical === 'python' && ch === '@' && /[A-Za-z_]/.test(text[i + 1] || '')) {
      let cursor = i + 1;
      while (cursor < text.length && /[A-Za-z0-9_]/.test(text[cursor])) cursor += 1;
      push('decorator', text.slice(i, cursor));
      i = cursor;
      continue;
    }
    if (/[0-9]/.test(ch) && !/[A-Za-z0-9_]/.test(buffer)) {
      const match = text.slice(i).match(/^(0[xXbB][0-9a-fA-F_]+|\d[\d_]*(\.\d[\d_]*)?([eE][+-]?\d+)?)/);
      if (match) {
        push('number', match[0]);
        i += match[0].length;
        continue;
      }
    }
    if ((canonical === 'javascript' || canonical === 'typescript') && ch === '/') {
      let prev = i - 1;
      while (prev >= 0 && (text[prev] === ' ' || text[prev] === '\t')) prev -= 1;
      const prevChar = prev < 0 ? '' : text[prev];
      if (!prevChar || /[=(,:[&|;!+?*\-{}\n]/.test(prevChar)) {
        const match = text.slice(i + 1).match(/^((?:\\.|[^/\\\n])+)(\/[a-z]*)/i);
        if (match) {
          push('regex', '/' + match[1] + match[2]);
          i += 1 + match[0].length;
          continue;
        }
      }
    }
    if (/[A-Za-z_$]/.test(ch)) {
      buffer += ch;
      i += 1;
      continue;
    }
    flush();
    tokens.push({ kind: 'punct', text: ch });
    i += 1;
  }
  flush();
  return tokens;
}
