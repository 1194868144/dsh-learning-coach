#!/usr/bin/env node
/**
 * Zero-dependency bundler for `lib/client.js`.
 *
 * DSH loads `lib/client.js` as a single browser bundle inside
 * `window.__ModuleLoader__.load(...)` and cannot resolve relative ESM imports.
 * This script stitches the modular sources under `lib/client/`, the shared
 * geometry engine (`lib/figure-geometry.js`), the stylesheet
 * (`lib/client/styles.css`), and the UI dictionaries (`locale/zh.json`,
 * `locale/en.json`) into `lib/client.js`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const CLIENT_MODULES = [
  'lib/figure-geometry.js',
  'lib/client/api.js',
  'lib/client/syntax.js',
  'lib/client/tts.js',
  'lib/client/classroom.js',
  'lib/client/clipboard.js',
  'lib/client/components.js',
  'lib/client/board.js',
  'lib/client/session-target.js',
  'lib/client/pages/home.js',
  'lib/client/pages/plan.js',
  'lib/client/pages/map.js',
  'lib/client/pages/notes.js',
  'lib/client/pages/materials.js',
  'lib/client/pages/lecture.js',
  'lib/client/pages/verify.js',
  'lib/client/pages/settings.js',
  'lib/client/index.js',
];

function jsString(value) {
  return `'${String(value)
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')}'`;
}

function serializeDict(name, dict) {
  const entries = Object.entries(dict).map(([key, value]) => {
    if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key)) {
      throw new Error(`Invalid locale key "${key}" in ${name}`);
    }
    if (typeof value !== 'string') {
      throw new Error(`Locale key "${name}.${key}" must be a string`);
    }
    return `  ${key}: ${jsString(value)},`;
  });
  return [`const ${name} = {`, ...entries, '};'].join('\n');
}

export function loadLocales(root = ROOT) {
  const zh = JSON.parse(fs.readFileSync(path.join(root, 'locale/zh.json'), 'utf8'));
  const en = JSON.parse(fs.readFileSync(path.join(root, 'locale/en.json'), 'utf8'));
  const zhPanel = zh?.panel;
  const enPanel = en?.panel;
  if (!zhPanel || typeof zhPanel !== 'object' || Array.isArray(zhPanel)) {
    throw new Error('locale/zh.json must define a "panel" object');
  }
  if (!enPanel || typeof enPanel !== 'object' || Array.isArray(enPanel)) {
    throw new Error('locale/en.json must define a "panel" object');
  }
  const zhKeys = Object.keys(zhPanel);
  const enKeys = Object.keys(enPanel);
  const missingInEn = zhKeys.filter((key) => !(key in enPanel));
  const missingInZh = enKeys.filter((key) => !(key in zhPanel));
  if (missingInEn.length || missingInZh.length) {
    throw new Error(`Locale key mismatch: missingInEn=[${missingInEn.join(',')}], missingInZh=[${missingInZh.join(',')}]`);
  }
  return { zh: zhPanel, en: enPanel };
}

function stripEsmBoilerplate(source) {
  let out = source.replace(/\r\n/g, '\n');
  // Drop leading module-header JSDoc and /* global ... */ pragmas.
  out = out.replace(/^\s*\/\*\*[\s\S]*?\*\/\s*/u, '');
  out = out.replace(/^\s*\/\*\s*global\b[\s\S]*?\*\/\s*/gm, '');
  // Drop single-line and multi-line ESM import statements.
  out = out.replace(/^import\s+(?:[\s\S]*?)\s+from\s+['"][^'"]+['"];?\s*\n?/gm, '');
  out = out.replace(/^import\s+['"][^'"]+['"];?\s*\n?/gm, '');
  // Drop standalone re-export blocks (`export { ... };`).
  out = out.replace(/^export\s+\{[^}]*\};?\s*\n?/gm, '');
  // Turn exported declarations into local declarations inside the factory closure.
  out = out.replace(/^export\s+(?=(?:async\s+)?(?:function|const|let|var|class)\b)/gm, '');
  return out.trim();
}

function indent(block, spaces = 4) {
  const pad = ' '.repeat(spaces);
  return block
    .split('\n')
    .map((line) => (line === '' ? '' : `${pad}${line}`))
    .join('\n');
}

export function buildClientSource(root = ROOT) {
  const { zh, en } = loadLocales(root);
  const css = fs.readFileSync(path.join(root, 'lib/client/styles.css'), 'utf8').replace(/\r\n/g, '\n').trimEnd();
  if (css.includes('`') || css.includes('${')) {
    throw new Error('lib/client/styles.css cannot contain raw backticks or ${} interpolation');
  }

  const parts = CLIENT_MODULES.map((relPath) => {
    const raw = fs.readFileSync(path.join(root, relPath), 'utf8');
    const body = stripEsmBoilerplate(raw);
    return `    // --- ${relPath} ---\n${indent(body, 4)}`;
  });

  const dictBlock = indent(`${serializeDict('zh', zh)}\n${serializeDict('en', en)}`, 4);
  const styleBlock = `    const STYLE = \`\n${css}\n\`;`;

  return [
    '/* Browser half of dsh-learning-coach. The panel is intentionally read-only. */',
    '/* GENERATED FILE — edit lib/client/*, lib/figure-geometry.js, or locale/*.json, then run `node scripts/build-client.mjs`. */',
    'window.__ModuleLoader__.load({',
    "  id: 'dsh-learning-coach',",
    '  factory: (require) => {',
    '    var module = { exports: {} };',
    '    var exports = module.exports;',
    "    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });",
    '',
    "    const React = require('react');",
    '    const h = React.createElement;',
    '',
    dictBlock,
    '',
    parts.slice(0, -1).join('\n\n'),
    '',
    styleBlock,
    '',
    parts[parts.length - 1],
    '    return module.exports;',
    '  },',
    '});',
    '',
  ].join('\n');
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const outPath = path.join(ROOT, 'lib/client.js');
  const output = buildClientSource(ROOT);
  fs.writeFileSync(outPath, output, 'utf8');
  console.log(`Built ${path.relative(ROOT, outPath)} (${output.length} bytes)`);
}
