/**
 * Concept board layout engine, SVG BoardNode renderer, and Canvas JPEG exporter.
 */

/* global React, h */

import {
  BOARD_COL,
  estimateTextWidth,
  figureFrameAt,
  figureLabelAnchor,
  figureNodeHeight,
  figureRevealDelays,
  layoutFigure,
} from '../figure-geometry.js';
import { clamp } from './api.js';
import { copyText } from './clipboard.js';
import { Icon } from './components.js';
import { tokenizeCode, tokenizeCodeLines } from './syntax.js';

/* The lecture is a growing concept board: every learning point becomes a
   node cluster, nodes stay on the canvas, and the camera follows the beat
   that is currently being spoken. */
export const BOARD_LEFT = 112;
export const BOARD_TOP = 86;
/** Text, code and practice cards use the wider board; figures keep 600. */
export const BOARD_WIDE = 900;
export const BOARD_GAP = 92;
export const BOARD_ROW_GAP = 108;
export const BOARD_COLS = 2;
export const BOARD_SHEET_PAD = 24;

/** SVG elements for one free shape; returns a list (rect/brace + optional text). */
export function renderFigureShape(shape, hot, markerId) {
  const key = `sh-${shape.id}`;
  const tone = shape.tone ? ` is-tone-${shape.tone}` : '';
  if (shape.type === 'line' || shape.type === 'polyline' || shape.type === 'arrow') {
    const solid = shape.dash === false ? ' is-solid' : '';
    const props = {
      key,
      d: shape.d,
      className: `${hot ? 'dlc-figLine is-focus' : 'dlc-figLine'}${solid}${tone}`,
    };
    if (shape.type === 'arrow') {
      props['marker-end'] = `url(#${markerId})`;
      if (shape.double) props['marker-start'] = `url(#${markerId})`;
    }
    const out = [h('path', props)];
    if (shape.label) {
      const at = figureLabelAnchor(shape);
      out.push(h('text', {
        key: `${key}-t`,
        x: at.x,
        y: at.y,
        'text-anchor': at.align === 'center' ? 'middle' : 'start',
        className: `dlc-figBraceText${tone}`,
      }, shape.label));
    }
    return out;
  }
  if (shape.type === 'brace') {
    const solid = shape.dash === false ? ' is-solid' : '';
    return [
      h('path', { key: `${key}-p`, d: shape.d, className: `${hot ? 'dlc-figBrace is-focus' : 'dlc-figBrace'}${solid}${tone}` }),
      shape.label
        ? h('text', {
          key: `${key}-l`,
          x: shape.labelX, y: shape.labelY,
          'text-anchor': 'middle',
          className: `dlc-figBraceText${tone}`,
        }, shape.label)
        : null,
    ].filter(Boolean);
  }
  const anchor = shape.align === 'center' ? 'middle' : shape.align === 'right' ? 'end' : 'start';
  if (shape.type === 'rect') {
    const tx = shape.align === 'center'
      ? shape.rect.x + shape.rect.w / 2
      : shape.align === 'right' ? shape.rect.x + shape.rect.w - 8 : shape.rect.x + 8;
    const lines = shape.lines && shape.lines.length ? shape.lines : (shape.text ? [shape.text] : []);
    const lineHeight = 16;
    const firstY = shape.rect.y + shape.rect.h / 2 - ((lines.length - 1) * lineHeight) / 2 + 4;
    return [
      h('rect', {
        key: `${key}-r`,
        x: shape.rect.x, y: shape.rect.y, width: shape.rect.w, height: shape.rect.h,
        rx: 6,
        className: `${hot ? 'dlc-figShape is-focus' : 'dlc-figShape'}${tone}${shape.fill === false ? ' is-hollow' : ''}`,
      }),
      lines.length
        ? h('text', {
          key: `${key}-t`,
          x: tx, y: firstY,
          'text-anchor': anchor, className: `dlc-figShapeText${tone}`,
        }, lines.map((line, index) => h('tspan', {
          key: `${key}-l-${index}`,
          x: tx,
          dy: index === 0 ? 0 : lineHeight,
        }, line)))
        : null,
    ].filter(Boolean);
  }
  // text: each `\n` line becomes a tspan, so long labels can wrap.
  const lineHeight = shape.size * 1.35;
  const chunks = (shape.lines || []).map((line, index) => h('tspan', {
    key: `${key}-${index}`,
    x: shape.rect.x,
    dy: index === 0 ? 0 : lineHeight,
  }, line));
  return [h('text', {
    key,
    x: shape.rect.x, y: shape.rect.y,
    'text-anchor': anchor,
    style: { fontSize: `${shape.size}px` },
    className: `${hot ? 'dlc-figText is-focus' : 'dlc-figText'}${tone}`,
  }, chunks)];
}

/**
 * Which board nodes are already written, given where the learner stopped.
 * Pure so it can be tested: a page only counts once it has been spoken, and
 * nothing beyond the resume point may be revealed.
 * @param {{nodes: object[]}} board
 * @param {number} resumePage
 * @param {number} resumeRatio
 */
export function taughtNodeIds(board, resumePage, resumeRatio) {
  const taught = new Set();
  for (const node of board?.nodes || []) {
    if (node.slideIndex < resumePage) taught.add(node.id);
    else if (node.slideIndex === resumePage && node.at <= resumeRatio + 0.015) taught.add(node.id);
  }
  return taught;
}

export function paragraphsOf(body) {
  return String(body || '')
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 3);
}

// Build coarse speech windows from the actual narration. Each visible node
// owns one slice of the narration timeline, so a paragraph is written while
// its idea is being spoken instead of arriving at an arbitrary percentage.
export function narrationWindows(narration, count) {
  if (count <= 0) return [];
  if (count === 1) return [{ start: 0, end: 1 }];
  const text = String(narration || '').trim();
  const clauses = (text.match(/[^，。！？；,!?;]+[，。！？；,!?;]?/g) || [text])
    .map((part) => part.trim()).filter(Boolean);
  if (clauses.length < count || !text) {
    return Array.from({ length: count }, (_, index) => ({ start: index / count, end: (index + 1) / count }));
  }
  const total = clauses.reduce((sum, part) => sum + part.length, 0) || 1;
  const groups = Array.from({ length: count }, () => []);
  let cursor = 0;
  let consumed = 0;
  for (let group = 0; group < count; group += 1) {
    const remaining = count - group - 1;
    const target = (total * (group + 1)) / count;
    while (cursor < clauses.length - remaining) {
      const part = clauses[cursor];
      groups[group].push(part);
      consumed += part.length;
      cursor += 1;
      if (consumed >= target) break;
    }
  }
  let elapsed = 0;
  return groups.map((group) => {
    const length = group.reduce((sum, part) => sum + part.length, 0);
    const start = elapsed / total;
    elapsed += length;
    return { start, end: Math.max(start + 0.005, elapsed / total) };
  });
}

// The board should read like the page the teacher is speaking, not like a
// separate summary. Split the narration at sentence boundaries, then merge
// the clauses into 2-4 readable paragraphs. The returned windows let each
// paragraph appear while that part of the audio is playing.
export function narrationParagraphs(narration) {
  const text = String(narration || '').trim();
  if (!text) return [];
  const clauses = (text.match(/[^，。！？；,!?;]+[，。！？；,!?;]?\s*/g) || [text])
    .filter((part) => part.trim());
  if (!clauses.length) return [{ text, start: 0, end: 1 }];
  const total = clauses.reduce((sum, part) => sum + part.trim().length, 0) || 1;
  const count = Math.min(4, clauses.length, Math.max(1, Math.ceil(text.length / 80)));
  if (count <= 1) return [{ text, start: 0, end: 1 }];
  const groups = Array.from({ length: count }, () => []);
  let cursor = 0;
  let consumed = 0;
  for (let group = 0; group < count; group += 1) {
    const remaining = count - group - 1;
    const target = (total * (group + 1)) / count;
    while (cursor < clauses.length - remaining) {
      const part = clauses[cursor];
      groups[group].push(part);
      consumed += part.trim().length;
      cursor += 1;
      if (consumed >= target) break;
    }
  }
  let elapsed = 0;
  return groups.map((group, index) => {
    const body = group.join('').trim();
    const length = group.reduce((sum, part) => sum + part.trim().length, 0);
    const start = elapsed / total;
    elapsed += length;
    const end = index === groups.length - 1 ? 1 : Math.max(start + 0.005, elapsed / total);
    return { text: body, start, end };
  }).filter((part) => part.text);
}

// The dock is a subtitle, not a transcript. Map the page ratio back onto
// the spoken clauses so only the sentence being said at this instant is on
// screen; the previous sentence disappears instead of stacking up.
export function narrationCaption(narration, ratio) {
  const text = String(narration || '').trim();
  if (!text) return '';
  const clauses = (text.match(/[^，。！？；,!?;]+[，。！？；,!?;]?/g) || [text])
    .map((part) => part.trim()).filter(Boolean);
  if (!clauses.length) return '';
  const total = clauses.reduce((sum, part) => sum + part.length, 0) || 1;
  let target = clamp(Number(ratio) || 0, 0, 1) * total;
  let elapsed = 0;
  for (const clause of clauses) {
    elapsed += clause.length;
    if (target < elapsed) return clause;
  }
  return clauses[clauses.length - 1];
}

// Pausing for a question must not replay the whole page. Speak from the
// clause under the playhead to the end; the board resumes from the same
// ratio, so written lines stay put.
export function narrationSuffix(narration, ratio) {
  const text = String(narration || '').trim();
  if (!text) return '';
  const clauses = (text.match(/[^，。！？；,!?;]+[，。！？；,!?;]?/g) || [text])
    .map((part) => part.trim()).filter(Boolean);
  if (!clauses.length) return '';
  const total = clauses.reduce((sum, part) => sum + part.length, 0) || 1;
  const target = clamp(Number(ratio) || 0, 0, 1) * total;
  let elapsed = 0;
  for (let index = 0; index < clauses.length; index += 1) {
    elapsed += clauses[index].length;
    if (target < elapsed) return clauses.slice(index).join('');
  }
  return clauses[clauses.length - 1];
}

export function textNodeHeight(text, width = BOARD_WIDE) {
  // The estimate is calibrated on the 900-wide strip; a wide page fits more
  // characters per line, so the node must not reserve strip-sized height.
  const perLine = Math.max(8, Math.round(44 * (width / BOARD_WIDE)));
  const lines = Math.max(2, Math.min(12, Math.ceil(String(text || '').length / perLine)));
  // 14px/23px text plus 18px padding above and below.
  return 40 + lines * 23;
}

export function codeNodeHeight(code) {
  const lines = Math.max(3, String(code || '').split('\n').length);
  // Head (15) + gap above the listing (10) + card padding (28) + border (2), then
  // the real line box: 12.5px at line-height 1.7 is 21.25px, and the old 20px
  // estimate undercut it — every card scrolled by a few pixels even when the
  // snippet fit. Long snippets still stay scrollable inside this fixed card.
  return Math.min(680, Math.max(120, 57 + lines * 22));
}

export function titleNodeHeight(title, width = BOARD_COL) {
  const perLine = width >= 800 ? Math.round(width / 28) : 20;
  const lines = Math.max(1, Math.ceil(Array.from(String(title || '')).length / perLine));
  // 9px kicker (hidden on board sheets) + 25/33 title + 17px padding.
  return 42 + lines * 33;
}

export function practiceNodeHeight(practice, width = BOARD_COL) {
  const perLine = width >= 700 ? 66 : width >= 420 ? 46 : 30;
  const explanationPerLine = width >= 700 ? 88 : width >= 420 ? 62 : 40;
  const optionPerLine = width >= 700 ? 56 : width >= 420 ? 36 : 22;
  const questionLines = Math.max(1, Math.ceil(String(practice?.question || '').length / perLine));
  const options = Array.isArray(practice?.options) && practice.options.length > 0 ? practice.options : [''];
  const explanationLines = Math.max(1, Math.ceil(String(practice?.explanation || '').length / explanationPerLine));
  // Kicker (16) + question margin (11) + question + list margin (12).
  const question = 16 + 11 + questionLines * 24 + 12;
  // Each row is 9px padding twice + a 1px border around `line-height: 19`.
  const choices = options.reduce((sum, option) => (
    sum + 20 + 19 * Math.max(1, Math.ceil(String(option).length / optionPerLine))
  ), 0) + Math.max(0, options.length - 1) * 6;
  // The card is one fixed box: the board is absolutely laid out, so an answer
  // cannot make it taller. Reserve the taller state up front — otherwise the
  // reply (result line, correct answer, explanation, continue) paints outside
  // the card and over whatever sits below, which is the voice strip.
  const answered = 15 + 13 + 19 + 25 + 7 + explanationLines * 19 + 47;
  const unanswered = 14 + 34;
  return Math.max(304, question + choices + Math.max(unanswered, answered) + 8);
}

// A teaching step is one spoken move plus the mark it leaves on the board.
// The board should read like a teacher working through an idea, not like a
// document card that happens to reveal itself.
export function stepNodeHeight(step, width = BOARD_COL) {
  const kind = step?.kind || 'explain';
  const metrics = {
    question: { size: 24, lineHeight: 1.44, perLine: 18, min: 54 },
    check: { size: 19, lineHeight: 1.55, perLine: 26, min: 46 },
    conclusion: { size: 20, lineHeight: 1.52, perLine: 25, min: 50 },
    example: { size: 19, lineHeight: 1.58, perLine: 25, min: 48 },
    compare: { size: 18, lineHeight: 1.62, perLine: 26, min: 48 },
    answer: { size: 19, lineHeight: 1.55, perLine: 26, min: 48 },
    explain: { size: 17, lineHeight: 1.64, perLine: 29, min: 46 },
  }[kind] || { size: 17, lineHeight: 1.64, perLine: 29, min: 46 };
  const perLine = Math.max(8, Math.round(metrics.perLine * (width / BOARD_COL)));
  const lines = String(step?.say || '').split('\n').reduce(
    (sum, line) => sum + Math.max(1, Math.ceil(Array.from(line).length / perLine)),
    0,
  );
  return Math.max(metrics.min, Math.ceil(16 + lines * metrics.size * metrics.lineHeight));
}

export function stepWindows(steps) {
  const lengths = steps.map((step) => Array.from(String(step?.say || '')).length);
  const total = lengths.reduce((sum, length) => sum + length, 0) || 1;
  let elapsed = 0;
  return lengths.map((length) => {
    const start = elapsed / total;
    elapsed += length;
    return { start, end: elapsed / total };
  });
}

// A board page is replayed by hand: the cursor says how many steps are on
// the board, and everything else on the page is derived from those steps so
// the renderer and the resume restore cannot disagree. Steps are cumulative
// — `codeLines` only ever adds lines — which is why the derived state is a
// union instead of a per-step replacement.
export function boardStateAt(slide, cursor) {
  const steps = Array.isArray(slide?.steps) ? slide.steps : [];
  // `Infinity` is the "this page is already taught, show everything" sentinel
  // used by the renderer and by boardNodeIds. `Number.isInteger(Infinity)`
  // is false, and the old guard treated the sentinel as -1, so every finished
  // page came back empty: its step lines were never revealed, its code read
  // 0/N lines, and its figure stayed on the first frame. That is the board
  // the learner had just watched turning blank as soon as the next page
  // started.
  const settled = cursor === Infinity;
  const last = Math.min(
    Math.max(-1, settled ? steps.length - 1 : Number.isInteger(cursor) ? cursor : -1),
    steps.length - 1,
  );
  const shown = steps.slice(0, last + 1);
  const codeLines = [];
  let figureFrame = 0;
  for (const step of shown) {
    for (const line of step.codeLines || []) if (!codeLines.includes(line)) codeLines.push(line);
    if (Number.isInteger(step.figureFrame)) figureFrame = step.figureFrame;
  }
  const done = last >= steps.length - 1;
  // A listing that no step ever names would stay blank for the whole page: the
  // card reserves the rows, but every row renders as `is-blank`, so the learner
  // stares at an empty box that reads 0/N. The author clearly meant the code to
  // be read, so treat it as context that is on the board from the first step.
  // This is a property of the whole page, not of the steps shown so far: a page
  // whose first step has not written a line yet must still start empty, or the
  // code would appear and then shrink as the walk advances.
  const authoredLines = steps.some((step) => Array.isArray(step.codeLines) && step.codeLines.length > 0)
  if (!authoredLines && slide?.code?.code) {
    const totalLines = String(slide.code.code).split('\n').length;
    for (let line = 1; line <= totalLines; line += 1) codeLines.push(line);
  }
  return {
    steps,
    cursor: last,
    shown,
    codeLines,
    figureFrame,
    done,
    // Every mark belongs to the step that owns its phrase. Because the step
    // nodes are cumulative, all marks from steps already spoken stay visible;
    // there is no separate "only the latest mark" state.
    marks: steps[last]?.marks || [],
  };
}

// Node ids that are on the board when the cursor sits at `cursor`. Past
// pages are fully written, the page being replayed only up to its cursor.
export function boardNodeIds(board, deck, pageIndex, cursor) {
  const ids = new Set();
  (deck?.slides || []).forEach((item, itemIndex) => {
    const state = boardStateAt(item, itemIndex < pageIndex ? Infinity : cursor);
    ids.add(`${item.id}:title`);
    state.shown.forEach((step, stepIndex) => ids.add(`${item.id}:step-${stepIndex + 1}`));
    if (state.codeLines.length || state.done || itemIndex < pageIndex) ids.add(`${item.id}:code`);
    if (item.figure && (itemIndex < pageIndex || state.shown.length)) ids.add(`${item.id}:figure`);
    // A practice card is interactive and the player keeps a single answer
    // state, so it only belongs to the page being walked: re-showing an old
    // question on a finished page would let that answer drive the current one.
    if (state.done && itemIndex === pageIndex && item.practice) ids.add(`${item.id}:practice`);
  });
  return ids;
}

/** Sheets the learner has reached: the current page and the ones behind it. */
export function boardSheetsAt(sheets, pageIndex) {
  return (sheets || []).filter((sheet) => sheet.slideIndex <= pageIndex);
}

/* ── Wide (landscape) page composition ─────────────────────────────────────
   A full page used to be one fixed 900-wide strip, so fitting it to the screen
   meant zooming out until the text shrank to 8px. In wide mode a page becomes a
   landscape block instead: the teaching column on the left, supporting material
   (code, figure, the closing prompt) on the right. The camera then frames a
   page that is already the shape of the viewport. */
export const BOARD_GUTTER = 28;
/** Main column when the page has no supporting column. */
export const PAGE_MAIN_WIDE = 1048;
/** Main column beside a code listing / beside a figure (the figure is rigid). */
export const PAGE_MAIN_CODE = 760;
export const PAGE_MAIN_FIGURE = 660;
export const SIDE_CODE = 440;
export const SIDE_FIGURE = BOARD_COL;

/** Below this viewport width a landscape page would be unreadable, so the
    player keeps the single-column strip it always had. */
export const WIDE_LAYOUT_MIN = 1240;

export const PAGE_MARGIN_X = 64;
export const PAGE_MARGIN_Y = 72;
export const ZOOM_MIN = 0.5;
export const ZOOM_MAX_WIDE = 1.3;
export const ZOOM_MAX_TALL = 1.08;

/**
 * Column widths a page needs, before anything is placed. Cheap and pure, so the
 * board can size its uniform columns before laying out the first row.
 * @param {object} slide @param {object} deck @param {boolean} wide
 */
export function pageShape(slide, deck, wide) {
  const teaching = Array.isArray(slide.steps) && slide.steps.length > 0;
  const hasCode = Boolean(slide.code?.code) && (!teaching || deck.presentation === 'board');
  const hasFigure = Boolean(slide.figure);
  if (!wide) {
    return {
      teaching, hasCode, hasFigure, wide: false,
      mainW: BOARD_WIDE, sideW: 0, contentW: BOARD_WIDE, pageW: BOARD_WIDE,
    };
  }
  const sideW = hasFigure ? SIDE_FIGURE : hasCode ? SIDE_CODE : 0;
  const mainW = hasFigure ? PAGE_MAIN_FIGURE : hasCode ? PAGE_MAIN_CODE : PAGE_MAIN_WIDE;
  const contentW = sideW > 0 ? mainW + BOARD_GUTTER + sideW : mainW;
  return {
    teaching, hasCode, hasFigure, wide: true,
    mainW, sideW, contentW, pageW: BOARD_SHEET_PAD * 2 + contentW,
  };
}

/**
 * Camera that frames one page. Pure so the fit can be tested without a DOM.
 * @param {{x: number, y: number, w: number, h: number}} bounds
 * @param {{width: number, height: number}} viewport
 * @param {{wide?: boolean, minZoom?: number}} [options]
 */
export function fitPageCamera(bounds, viewport, options = {}) {
  const wide = options.wide === true;
  const width = Math.max(1, Number(viewport?.width) || 0);
  const height = Math.max(1, Number(viewport?.height) || 0);
  const zMax = wide ? ZOOM_MAX_WIDE : ZOOM_MAX_TALL;
  const zMin = Number(options.minZoom) > 0 ? Number(options.minZoom) : ZOOM_MIN;
  const boxW = Math.max(1, Number(bounds?.w) || 0);
  const boxH = Math.max(1, Number(bounds?.h) || 0);
  const z = clamp(Math.min((width - PAGE_MARGIN_X) / boxW, (height - PAGE_MARGIN_Y) / boxH, zMax), zMin, zMax);
  const boxX = Number(bounds?.x) || 0;
  const boxY = Number(bounds?.y) || 0;
  return { z, x: width / 2 - (boxX + boxW / 2) * z, y: height / 2 - (boxY + boxH / 2) * z };
}

/**
 * Camera that follows one teaching step while the voice reads it. The step is
 * centred at a comfortable reading zoom, but the camera stays inside the page
 * sheet so the previous and next lines never fly off into empty canvas.
 * Pure so the follow contract can be tested without a DOM.
 *
 * @param {{x: number, y: number, w: number, h: number}} node
 * @param {{x: number, y: number, w: number, h: number}} sheet
 * @param {{width: number, height: number}} viewport
 * @param {{maxZoom?: number}} [options]
 */
export function followStepCamera(node, sheet, viewport, options = {}) {
  const width = Math.max(1, Number(viewport?.width) || 0);
  const height = Math.max(1, Number(viewport?.height) || 0);
  const zMax = Math.max(ZOOM_MIN, Number(options?.maxZoom) || 1.22);
  const marginX = 64;
  const marginY = 80;
  const nodeW = Math.max(1, Number(node?.w) || 0);
  const nodeH = Math.max(1, Number(node?.h) || 0);
  const z = clamp(
    Math.min((width - marginX * 2) / nodeW, (height - marginY * 2) / nodeH, zMax),
    ZOOM_MIN,
    zMax,
  );
  let x = width / 2 - (Number(node?.x) + nodeW / 2) * z;
  let y = height / 2 - (Number(node?.y) + nodeH / 2) * z;
  const page = sheet && Number(sheet.w) > 0 && Number(sheet.h) > 0 ? sheet : null;
  if (page) {
    const pad = 32;
    const left = Number(page.x) * z;
    const right = (Number(page.x) + Number(page.w)) * z;
    const top = Number(page.y) * z;
    const bottom = (Number(page.y) + Number(page.h)) * z;
    const lowX = width - pad - right;
    const highX = pad - left;
    x = lowX <= highX ? clamp(x, lowX, highX) : width / 2 - ((Number(page.x) + Number(page.w) / 2) * z);
    const lowY = height - pad - bottom;
    const highY = pad - top;
    y = lowY <= highY ? clamp(y, lowY, highY) : height / 2 - ((Number(page.y) + Number(page.h) / 2) * z);
  }
  return { z, x, y };
}

/**
 * Nodes for one page, with the width each will have but no position yet.
 * Widths differ per mode, which is why this cannot live in the placement step.
 */
function pageContent(slide, deck, shape) {
  const { teaching, mainW, sideW, contentW, wide } = shape;
  const content = [];
  // A legacy narration page gets at most one underline when the author named
  // the exact phrase. Board pages use step-level `marks` instead.
  const focus = (slide.presentation || deck.presentation) === 'board' ? '' : String(slide.highlight || '').trim();
  let inkUsed = false;
  const inkFor = (value) => {
    if (inkUsed || !focus || !String(value || '').includes(focus)) return '';
    inkUsed = true;
    return focus;
  };
  // Supporting material sits in the narrow side column of a wide page.
  const codeWidth = wide && sideW > 0 ? sideW : mainW;
  if (teaching) {
    // The page is the sequence of moves, not a summary paragraph. Every
    // written line is tied to the sentence that explains it.
    slide.steps.forEach((step, stepIndex) => {
      content.push({
        kind: 'step',
        stepKind: step.kind || 'explain',
        // The spoken sentence is the board text: what is heard is what is
        // written, with no second "summary" track.
        text: step.say,
        marks: Array.isArray(step.marks) ? step.marks : [],
        w: mainW,
        h: stepNodeHeight(step, mainW),
        id: `${slide.id}:step-${stepIndex + 1}`,
        highlight: inkFor(step.say),
      });
    });
    // A board page keeps its code on the same board: the steps point at lines
    // of it, so it cannot live in a card that only appears after the page is
    // over. Lines are revealed by the steps' `codeLines`.
    if (deck.presentation === 'board' && slide.code?.code) {
      content.push({
        kind: 'code', lang: slide.code.lang || 'text', code: slide.code.code, w: codeWidth,
        h: codeNodeHeight(slide.code.code), id: `${slide.id}:code`, highlight: '',
      });
    }
  } else {
    // What the learner sees is what the learner hears. The narration is the
    // page text; `body` and `bullets` remain in the deck for export and
    // compatibility but are no longer drawn as a second summary.
    const spoken = narrationParagraphs(slide.narration);
    if (spoken.length) {
      spoken.forEach((part, partIndex) => {
        content.push({
          kind: 'text', text: part.text, w: mainW, h: textNodeHeight(part.text, mainW),
          id: `${slide.id}:say-${partIndex + 1}`, highlight: inkFor(part.text),
          speechWindow: { start: part.start, end: part.end },
        });
      });
      if (slide.code?.code) {
        content.push({
          kind: 'code', lang: slide.code.lang || 'text', code: slide.code.code, w: codeWidth,
          h: codeNodeHeight(slide.code.code), id: `${slide.id}:code`, highlight: inkFor(slide.code.code),
        });
      }
    } else {
      // Older or hand-written decks may not have narration. Keep the previous
      // body rendering as a fallback rather than a blank page.
      paragraphsOf(slide.body).forEach((text, partIndex) => {
        content.push({
          kind: 'text', text, w: mainW, h: textNodeHeight(text, mainW),
          id: `${slide.id}:body-${partIndex + 1}`, highlight: inkFor(text),
        });
      });
      (slide.bullets || []).forEach((text, bulletIndex) => {
        content.push({
          kind: 'bullet', text, w: mainW - 22, h: 58,
          id: `${slide.id}:bullet-${bulletIndex + 1}`, highlight: inkFor(text),
        });
      });
      if (slide.code?.code) {
        content.push({
          kind: 'code', lang: slide.code.lang || 'text', code: slide.code.code, w: codeWidth,
          h: codeNodeHeight(slide.code.code), id: `${slide.id}:code`, highlight: inkFor(slide.code.code),
        });
      }
    }
  }
  if (slide.figure) {
    content.push({
      kind: 'figure', figure: slide.figure, w: BOARD_COL, h: figureNodeHeight(slide.figure),
      id: `${slide.id}:figure`, highlight: '',
    });
  }
  if (slide.practice) {
    content.push({
      kind: 'practice', practice: slide.practice, w: contentW,
      h: practiceNodeHeight(slide.practice, contentW), id: `${slide.id}:practice`, highlight: '',
    });
  }
  return content;
}

/**
 * Speaking windows: which node is written while which sentence plays. Shared by
 * both compositions — the layout must never change what is revealed or when.
 */
function assignWindows(content, slide, teaching) {
  // The practice card is an end-of-page prompt, not a paragraph in the
  // narration timeline. Keep it out of the speech windows; otherwise it takes
  // one quarter of the page and steals time from the explanation.
  const timeline = content.filter((node) => node.kind !== 'practice' && node.kind !== 'figure');
  const hasSpeech = content.some((node) => node.speechWindow);
  const windows = teaching
    ? stepWindows(slide.steps)
    : hasSpeech
      ? []
      : narrationWindows(slide.narration, timeline.length);
  let timelineIndex = 0;
  for (const node of content) {
    let window;
    if (node.kind === 'practice') {
      window = { start: 0.985, end: 0.995 };
    } else if (node.speechWindow) {
      window = node.speechWindow;
    } else if (hasSpeech && (node.kind === 'code' || node.kind === 'figure')) {
      // Code is supporting material, not a spoken paragraph: bring it in near
      // the end instead of cutting a hole in the speech timeline.
      window = { start: 0.88, end: 0.96 };
    } else {
      window = windows[timelineIndex++] || { start: 0, end: 1 };
    }
    node.at = 0.045 + window.start * 0.90;
    node.until = Math.max(node.at + 0.035, 0.045 + window.end * 0.90);
  }
}

/** The single-column strip: the layout every existing deck already has. */
function placeTall(ctx) {
  const { content, slide, deck, slideIndex, pageX, rowTop, titleH, teaching, titleId, nodes, links } = ctx;
  const codePart = content.find((node) => node.kind === 'code');
  const practicePart = content.find((node) => node.kind === 'practice');
  // A code listing and its prompt are one closing beat: side by side they keep
  // the board landscape instead of stacking the page into a strip.
  const sidePair = deck.presentation === 'board' && teaching && !!codePart && !!practicePart && !slide.figure;
  if (sidePair) {
    codePart.w = 500;
    codePart.h = codeNodeHeight(codePart.code);
    practicePart.w = 380;
    practicePart.h = Math.max(300, practiceNodeHeight(practicePart.practice, 380));
  }
  let pairTop = 0;
  let y = rowTop + titleH + 24;
  for (const node of content) {
    node.x = pageX + (node.kind === 'bullet' ? 22 : node.kind === 'figure' ? (BOARD_WIDE - BOARD_COL) / 2 : 0);
    node.y = y;
    if (sidePair && node === codePart) pairTop = y;
    node.slideIndex = slideIndex;
    node.teaching = teaching;
    nodes.push(node);
    // A diagram wire between every sentence makes the board look like a mind
    // map. A teaching page is a vertical chalk trace; let the lines appear in
    // order without wiring them into cards.
    if (!teaching) {
      links.push({ id: `${titleId}->${node.id}`, from: titleId, to: node.id, kind: 'branch' });
    }
    y += node.h + 12;
  }
  if (sidePair) {
    codePart.y = pairTop;
    practicePart.y = pairTop;
    practicePart.x = pageX + 520;
    y = pairTop + Math.max(codePart.h, practicePart.h) + 12;
  }
  return { y };
}

/** The landscape page: teaching column left, supporting column right. */
function placeWide(ctx) {
  const { content, slide, slideIndex, pageX, rowTop, titleH, teaching, shape, titleId, nodes, links } = ctx;
  const hasFigure = content.some((node) => node.kind === 'figure');
  const practice = content.find((node) => node.kind === 'practice') || null;
  const supporting = content.filter((node) => node.kind === 'code' || node.kind === 'figure');
  // Stacking the figure and its code listing in one column makes the page taller
  // than the teaching column and undoes the point of a landscape page. The
  // figure keeps the right column; the code listing rejoins the teaching column
  // underneath the steps, so both sides end at roughly the same height.
  const rightSide = new Set((hasFigure ? supporting.filter((node) => node.kind === 'figure') : supporting)
    .map((node) => node.id));
  const sideX = pageX + shape.mainW + BOARD_GUTTER;
  let mainY = rowTop + titleH + 24;
  let sideY = mainY;
  for (const node of content) {
    if (node === practice) continue;
    const inSide = node.kind === 'code' || node.kind === 'figure';
    const toRight = inSide && rightSide.has(node.id);
    // A code listing that stays on the left takes the teaching column's width.
    if (inSide && !toRight) node.w = shape.mainW;
    node.x = toRight ? sideX : pageX + (node.kind === 'bullet' ? 22 : 0);
    node.y = toRight ? sideY : mainY;
    if (toRight) sideY += node.h + 12;
    else mainY += node.h + 12;
    node.slideIndex = slideIndex;
    node.teaching = teaching;
    nodes.push(node);
    if (!teaching) {
      links.push({ id: `${titleId}->${node.id}`, from: titleId, to: node.id, kind: 'branch' });
    }
  }
  const bottom = Math.max(mainY, sideY) - 12;
  let y = bottom + 12;
  // The prompt is the closing beat: full page width under both columns, so the
  // options get the whole board instead of a 380px strip.
  if (practice) {
    practice.x = pageX;
    practice.y = bottom + 24;
    practice.slideIndex = slideIndex;
    practice.teaching = teaching;
    nodes.push(practice);
    if (!teaching) {
      links.push({ id: `${titleId}->${practice.id}`, from: titleId, to: practice.id, kind: 'branch' });
    }
    y = practice.y + practice.h + 12;
  }
  return { y };
}

export function buildBoard(deck, options = {}) {
  const wide = options.wide === true;
  const nodes = [];
  const columns = [];
  const links = [];
  const sheets = [];
  const cols = deck.slides.length <= 1 ? 1 : BOARD_COLS;
  const shapes = deck.slides.map((slide) => pageShape(slide, deck, wide));
  // Columns are uniform so every row lines up; a narrower page is centred in
  // its column instead of stretching to it.
  const colWidth = shapes.reduce((max, item) => Math.max(max, item.pageW), BOARD_WIDE);
  const rowGutterY = [];
  let rowTop = BOARD_TOP;
  let maxBottom = 0;

  for (let rowStart = 0; rowStart < deck.slides.length; rowStart += cols) {
    const rowIndex = Math.floor(rowStart / cols);
    let rowMaxSheetBottom = rowTop - 44 + 58;
    for (let col = 0; col < cols && rowStart + col < deck.slides.length; col += 1) {
      const slideIndex = rowStart + col;
      const slide = deck.slides[slideIndex];
      const shape = shapes[slideIndex];
      const columnX = BOARD_LEFT + col * (colWidth + BOARD_GAP);
      const pageX = columnX + (colWidth - shape.pageW) / 2;
      const titleH = titleNodeHeight(slide.title, shape.pageW);
      const titleId = `${slide.id}:title`;
      const content = pageContent(slide, deck, shape);
      assignWindows(content, slide, shape.teaching);
      nodes.push({
        id: titleId, slideIndex, kind: 'title', x: pageX, y: rowTop, w: shape.pageW, h: titleH,
        kicker: slide.kicker || `0${slideIndex + 1}`, title: slide.title, teaching: shape.teaching, at: 0.02,
      });
      const placed = shape.wide
        ? placeWide({ content, slide, slideIndex, pageX, rowTop, titleH, teaching: shape.teaching, shape, titleId, nodes, links })
        : placeTall({ content, slide, deck, slideIndex, pageX, rowTop, titleH, teaching: shape.teaching, titleId, nodes, links });
      const y = placed.y;
      const sheetTop = rowTop - 44;
      const pageBottom = Math.max(y - 12, sheetTop + 58);
      const sheetH = pageBottom - sheetTop + 58;
      sheets.push({
        id: `${slide.id}:sheet`,
        slideIndex,
        x: pageX - BOARD_SHEET_PAD,
        y: sheetTop,
        w: shape.pageW + BOARD_SHEET_PAD * 2,
        h: sheetH,
        title: slide.title,
        page: slideIndex + 1,
        total: deck.slides.length,
        lessonTitle: deck.title || '',
      });
      columns.push({ x: columnX, width: shape.pageW, slideIndex, row: rowIndex, col, bottom: y });
      rowMaxSheetBottom = Math.max(rowMaxSheetBottom, sheetTop + sheetH);
      maxBottom = Math.max(maxBottom, y);
    }
    rowGutterY[rowIndex] = rowMaxSheetBottom + BOARD_ROW_GAP / 2;
    rowTop = rowMaxSheetBottom + BOARD_ROW_GAP + 44;
  }

  for (let index = 0; index < deck.slides.length - 1; index += 1) {
    const row = Math.floor(index / cols);
    const nextRow = Math.floor((index + 1) / cols);
    links.push({
      id: `${deck.slides[index].id}:chain`,
      from: `${deck.slides[index].id}:title`,
      to: `${deck.slides[index + 1].id}:title`,
      kind: 'chain',
      ...(nextRow > row ? { viaY: rowGutterY[row] } : {}),
    });
  }
  const lastSheetBottom = sheets.reduce((limit, sheet) => Math.max(limit, sheet.y + sheet.h), 0);
  return {
    nodes,
    links,
    columns,
    sheets,
    cols,
    wide,
    colWidth,
    width: BOARD_LEFT + cols * colWidth + Math.max(0, cols - 1) * BOARD_GAP + 120,
    height: Math.max(760, maxBottom + 170, lastSheetBottom + 80),
  };
}

export function wirePath(link, byId) {
  const from = byId.get(link.from);
  const to = byId.get(link.to);
  if (!from || !to) return '';
  if (link.kind === 'chain') {
    if (Number.isFinite(link.viaY)) {
      const fx = from.x + from.w;
      const fy = from.y + 58;
      const ty = to.y + 58;
      return `M ${fx} ${fy} H ${fx + 42} V ${link.viaY} H ${to.x - 42} V ${ty} H ${to.x}`;
    }
    return `M ${from.x + from.w} ${from.y + 58} H ${from.x + from.w + 82} V ${to.y + 58} H ${to.x}`;
  }
  return `M ${from.x} ${from.y + 46} H ${from.x - 34} V ${to.y + 24} H ${to.x}`;
}

/**
 * Copy the full listing behind a code card. Separate component so BoardNode's
 * many early returns never guard a hook.
 */
function CodeCopyButton({ code, t }) {
  const [status, setStatus] = React.useState('idle');
  const timerRef = React.useRef(null);
  React.useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);
  const onCopy = async (event) => {
    event?.stopPropagation?.();
    const ok = await copyText(code);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setStatus(ok ? 'copied' : 'failed');
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setStatus('idle');
    }, 1600);
  };
  const label = status === 'copied' ? t('codeCopied')
    : status === 'failed' ? t('codeCopyFailed')
      : t('copyCode');
  return h('button', {
    type: 'button',
    className: `dlc-codeCopy ${status === 'idle' ? '' : `is-${status}`}`.trim(),
    'aria-label': label,
    title: label,
    onClick: onCopy,
  }, h(Icon, { name: status === 'copied' ? 'check' : 'copy', size: 12 }), h('span', { 'aria-live': 'polite' }, label));
}

export function BoardNode({ node, visible, active, speaking = false, dimmed, write = 1, t, practiceState, onPracticeChoose, onPracticeSubmit, onPracticeSkip, onPracticeContinue, onSpeak = null, codeLines = null, figureFrame = null }) {
  const writing = visible && write < 1;
  const className = `dlc-bnode is-${node.kind} ${node.kind === 'step' ? `is-${node.stepKind || 'explain'}` : ''} ${node.teaching && node.kind === 'title' ? 'is-teachingTitle' : ''} ${dimmed ? 'is-dim' : ''} ${visible ? 'is-in' : ''} ${active ? 'is-active' : ''} ${speaking ? 'is-speaking' : ''} ${writing ? 'is-writing' : ''}`;
  const style = { left: node.x, top: node.y, width: node.w, height: node.h, boxSizing: 'border-box' };
  const streamText = (text) => {
    const value = String(text || '');
    return value.slice(0, Math.max(0, Math.ceil(value.length * write)));
  };
  const caret = writing ? h('span', { className: 'dlc-streamCaret', 'aria-hidden': true }) : null;
  // Marks are anchored by text, never by pixel coordinates: each phrase is
  // wrapped in its own inline mark whose decoration follows the glyphs across
  // line wraps and zoom. A step's marks stay visible once that step is on the
  // board — only the latest step's marks would make the board forget.
  const inkText = (value) => {
    const content = write >= 1 ? String(value || '') : streamText(value);
    if (write < 1) return content;
    const rawMarks = node.kind === 'step'
      ? [
          ...(Array.isArray(node.marks) ? node.marks : []),
          ...(node.highlight ? [{ text: node.highlight, style: 'underline' }] : []),
        ]
      : (node.highlight ? [{ text: node.highlight, style: 'underline' }] : []);
    const marks = rawMarks
      .filter((mark) => mark && typeof mark.text === 'string' && mark.text)
      .map((mark, order) => ({ ...mark, order, at: content.indexOf(mark.text) }))
      .filter((mark) => mark.at >= 0)
      .sort((a, b) => a.at - b.at || a.order - b.order);
    if (!marks.length) return content;
    const out = [];
    let cursor = 0;
    for (const mark of marks) {
      if (mark.at < cursor) continue;
      if (mark.at > cursor) out.push(content.slice(cursor, mark.at));
      out.push(h('mark', {
        key: `ink-${mark.order}`,
        className: `dlc-inkMark is-${mark.style || 'underline'}`,
      }, mark.text));
      cursor = mark.at + mark.text.length;
    }
    if (cursor < content.length) out.push(content.slice(cursor));
    return out;
  };
  if (node.kind === 'title') {
    return h('article', { className, style },
      h('div', { className: 'dlc-bnodeKicker' }, node.kicker),
      h('h3', null, node.title),
    );
  }
  if (node.kind === 'text') {
    return h('article', { className, style }, h('p', null, inkText(node.text), caret));
  }
  if (node.kind === 'step') {
    const readable = visible && typeof onSpeak === 'function';
    return h('article', {
      className, style,
      'aria-current': active ? 'step' : undefined,
      'data-step': node.stepKind || 'explain',
    },
      h('span', { className: 'dlc-stepTick', 'aria-hidden': true }),
      readable
        ? h('button', {
          className: 'dlc-stepSpeak',
          type: 'button',
          title: t('boardSentencePlayHint'),
          'aria-label': `${t('boardSentencePlay')}：${node.text}`,
          onClick: () => onSpeak(node),
        }, h('span', { className: 'dlc-stepText' }, inkText(node.text)), h('span', { className: 'dlc-stepReadCue', 'aria-hidden': true }, t('boardSentencePlay')))
        : h('p', { className: 'dlc-stepText' }, inkText(node.text), caret),
    );
  }
  if (node.kind === 'bullet') {
    return h('article', { className, style },
      h('p', { className: 'dlc-bnodeBullet' }, h('span', { className: 'dlc-bnodeDot' }), h('span', null, inkText(node.text), caret)),
    );
  }
  if (node.kind === 'code') {
    // Board mode: the steps' `codeLines` say which lines exist, so nothing
    // streams character by character. Unwritten lines stay blank instead of
    // disappearing, so the snippet keeps its real line numbers.
    if (Array.isArray(codeLines)) {
      const shown = new Set(codeLines);
      // Tokenize the whole snippet once so a block comment or template literal
      // can stay open across a line break; the renderer only picks which rows
      // are revealed.
      const tokenLines = tokenizeCodeLines(node.lang, node.code);
      const rows = String(node.code || '').split('\n').map((line, lineIndex) => {
        const live = shown.has(lineIndex + 1);
        const children = live
          ? (tokenLines[lineIndex] || []).map((tk, i) => h('span', { key: `tk-${i}`, className: `dlc-tok-${tk.kind}` }, tk.text))
          : ['\u00a0'];
        return h('div', {
          key: `code-${lineIndex}`,
          className: live ? 'dlc-codeLine' : 'dlc-codeLine is-blank',
          'aria-hidden': live ? undefined : true,
        }, ...children);
      });
      return h('article', { className, style },
        h('div', { className: 'dlc-bnodeCodeHead' },
          h('span', null, 'CODE'),
          h('div', { className: 'dlc-bnodeCodeMeta' },
            h('small', null, `${node.lang} · ${codeLines.length}/${rows.length} 行`),
            h(CodeCopyButton, { code: String(node.code || ''), t }))),
        h('pre', { className: 'dlc-codeScroll' }, h('code', null, ...rows)),
      );
    }
    const fullCode = String(node.code || '');
    const lines = fullCode.split('\n');
    const totalChars = fullCode.length;
    const visibleChars = Math.max(0, Math.ceil(totalChars * write));
    const writing = write < 1;
    let budget = visibleChars;
    const rendered = [];
    for (let lineIndex = 0; lineIndex < lines.length && budget > 0; lineIndex += 1) {
      const line = lines[lineIndex];
      const lineBudget = Math.min(line.length + 1, budget);
      budget -= lineBudget;
      const shownChars = Math.min(line.length, lineBudget);
      const tokens = tokenizeCode(node.lang, line.slice(0, shownChars));
      const isMarked = !writing && node.highlight && line.includes(node.highlight);
      rendered.push(h('div', {
        key: `code-${lineIndex}`,
        className: isMarked ? 'dlc-codeLine is-marked is-pulsing' : 'dlc-codeLine',
      }, ...tokens.map((tk, i) => h('span', { key: `tk-${i}`, className: `dlc-tok-${tk.kind}` }, tk.text))));
    }
    const preRef = writing ? (el) => { if (el) el.scrollTop = el.scrollHeight; } : undefined;
    // Keep the exact statically laid-out `node.h` box so code cards scroll
    // internally instead of growing past their reserved slot and overlapping.
    return h('article', { className, style },
      h('div', { className: 'dlc-bnodeCodeHead' },
        h('span', null, 'CODE'),
        h('small', null, `${node.lang}${writing ? ' · writing' : ''}`)),
      h('pre', { className: 'dlc-codeScroll', ref: preRef },
        h('code', null, rendered, caret)),
    );
  }
  if (node.kind === 'figure') {
    const fig = node.figure || {};
    const frames = Array.isArray(fig.frames) ? fig.frames : [];
    // Board mode names the frame outright; the ratio-driven picker is only
    // for decks that still reveal their diagram with the narration.
    const frame = Number.isInteger(figureFrame)
      ? frames[figureFrame] || { show: frames.flatMap((item) => item.show || []), focus: '' }
      : figureFrameAt(fig, write);
    const shown = new Set(frame.show || []);
    const focus = frame.focus || '';
    const layout = layoutFigure(fig, Math.max(120, (node.h || 256) - 76));
    const markerId = `dlc-fig-arrow-${node.id}`;
    const reveal = figureRevealDelays(frame, layout);
    const revealStyle = (key) => ({ animationDelay: `${reveal.get(key) ?? 0}ms` });
    const parts = [h('defs', null,
      h('marker', {
        id: markerId,
        viewBox: '0 0 10 10', refX: 9, refY: 5,
        markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse',
      }, h('path', { d: 'M 0 0 L 10 5 L 0 10 z', className: 'dlc-figArrow' })))];
    for (const region of layout.regions) {
      parts.push(h('rect', {
        key: `r-${region.id}`,
        x: region.x, y: region.y, width: region.w, height: region.h,
        rx: 12, className: 'dlc-figRegion',
      }));
      if (region.label) {
        parts.push(h('text', {
          key: `rl-${region.id}`,
          x: region.x + 10, y: region.y + 20, className: 'dlc-figRegionLabel',
        }, region.label));
      }
    }
    for (const shape of layout.shapes) {
      if (!shown.has(shape.id)) continue;
      parts.push(h('g', {
        key: `s-${shape.id}`,
        className: 'dlc-figShapeUnit',
        style: revealStyle(shape.id),
      }, ...renderFigureShape(shape, shape.id === focus, markerId)));
    }
    for (const box of layout.boxes) {
      if (!shown.has(box.id)) continue;
      const hot = box.id === focus;
      parts.push(h('g', {
        key: `b-${box.id}`,
        className: hot ? 'dlc-figBox is-focus' : 'dlc-figBox',
        style: revealStyle(box.id),
      },
        h('rect', { x: box.rect.x, y: box.rect.y, width: box.rect.w, height: box.rect.h, rx: 6 }),
        h('text', {
          x: box.rect.x + box.rect.w / 2,
          y: box.rect.y + box.rect.h / 2 + 4,
          'text-anchor': 'middle',
          className: 'dlc-figBoxText',
        }, box.value),
        box.marker
          ? (() => {
            const inside = box.rect.x + box.rect.w + 6 + estimateTextWidth(box.marker, 11) > BOARD_COL - 4;
            return h('text', {
              x: inside ? box.rect.x + box.rect.w - 8 : box.rect.x + box.rect.w + 6,
              y: box.rect.y + box.rect.h / 2 + 4,
              'text-anchor': inside ? 'end' : 'start',
              className: 'dlc-figMarker',
            }, box.marker);
          })()
          : null));
    }
    for (const item of layout.nodes) {
      if (!shown.has(item.id)) continue;
      const hot = item.id === focus;
      const lines = item.lines && item.lines.length ? item.lines : (item.label ? [item.label] : []);
      const lineHeight = item.shape === 'circle' ? 14 : 15;
      const cx = item.rect.x + item.rect.w / 2;
      const firstY = item.rect.y + item.rect.h / 2 - ((lines.length - 1) * lineHeight) / 2 + 4;
      parts.push(h('g', {
        key: `n-${item.id}`,
        className: hot ? 'dlc-figNode is-focus' : 'dlc-figNode',
        style: revealStyle(item.id),
      },
        item.shape === 'circle'
          ? h('circle', {
            cx,
            cy: item.rect.y + item.rect.h / 2,
            r: item.rect.w / 2,
          })
          : h('rect', {
            x: item.rect.x, y: item.rect.y,
            width: item.rect.w, height: item.rect.h, rx: 10,
          }),
        lines.length
          ? h('text', {
            x: cx,
            y: firstY,
            'text-anchor': 'middle',
            className: 'dlc-figNodeText',
          }, lines.map((line, index) => h('tspan', {
            key: `nl-${item.id}-${index}`,
            x: cx,
            dy: index === 0 ? 0 : lineHeight,
          }, line)))
          : null));
    }
    for (const [linkIndex, link] of layout.links.entries()) {
      // A reference arrow is drawn only once both ends exist, so push/pop
      // frames do not leave a dangling line pointing at nothing.
      if (!shown.has(link.from) || !shown.has(link.to)) continue;
      const hot = link.from === focus || link.to === focus;
      const labelAnchor = link.geom.labelAlign === 'center'
        ? 'middle'
        : link.geom.labelAlign === 'right' ? 'end' : 'start';
      parts.push(h('g', {
        key: `l-${linkIndex}`,
        className: 'dlc-figEdge',
        style: revealStyle(`edge:${linkIndex}`),
      },
        h('path', {
          key: `l-${linkIndex}-p`,
          d: link.geom.d,
          className: `${hot ? 'dlc-figLink is-focus' : 'dlc-figLink'} ${link.kind === 'reference' ? 'is-reference' : 'is-solid'}`,
          'marker-end': `url(#${markerId})`,
        }),
        link.label
          ? h('text', {
            key: `l-${linkIndex}-l`,
            x: link.geom.labelX, y: link.geom.labelY,
            'text-anchor': labelAnchor,
            className: 'dlc-figLinkLabel',
          }, link.label)
          : null));
    }
    return h('article', { className, style },
      h('div', { className: 'dlc-bnodeCodeHead' },
        h('span', null, fig.caption || 'FIGURE'),
        frame.note ? h('small', null, frame.note) : null),
      h('svg', {
        className: 'dlc-figure',
        viewBox: `0 0 ${layout.width} ${layout.height}`,
        preserveAspectRatio: 'xMidYMin meet',
        width: '100%',
        role: 'img',
        'aria-label': fig.caption || '图解',
      }, ...parts),
    );
  }
  const practice = node.practice || {};
  const submitted = Boolean(practiceState?.submitted);
  const skipped = Boolean(practiceState?.skipped);
  const chosen = practiceState?.choice ?? null;
  const correct = chosen === practice.answer;
  const options = practice.options || [];
  return h('article', { className: `${className} dlc-practiceInline`, style },
    h('div', { className: 'dlc-practiceMark' }, h('span', null, t('practice')), h('small', null, t('boardAnswer'))),
    h('h4', null, practice.question),
    h('div', { className: 'dlc-practiceChoices' },
      ...options.map((option, optionIndex) => {
        const isAnswer = option === practice.answer;
        const isChosen = chosen === option;
        const tone = submitted
          ? (isAnswer ? 'is-correct' : isChosen ? 'is-wrong' : '')
          : (isChosen ? 'is-chosen' : '');
        return h('button', {
          key: optionIndex,
          type: 'button',
          disabled: submitted,
          className: `dlc-practiceChoice ${tone}`,
          'aria-pressed': isChosen,
          onClick: () => onPracticeChoose?.(option),
        },
          h('span', { className: 'dlc-practiceLetter' }, String.fromCharCode(65 + optionIndex)),
          h('span', { className: 'dlc-practiceOptionText' }, option),
        );
      }),
    ),
    submitted ? h('div', { className: 'dlc-practiceReply', role: 'status', 'aria-live': 'polite' },
      h('strong', { className: skipped ? 'is-skipped' : correct ? 'is-correct' : 'is-wrong' },
        skipped ? t('practiceSkipped') : correct ? t('boardCorrect') : t('boardWrong')),
      !correct ? h('p', { className: 'dlc-practiceAnswer' }, t('answerIs', { answer: practice.answer })) : null,
      h('p', { className: 'dlc-practiceExplanation' }, h('b', null, t('explanation')), practice.explanation),
      h('button', { className: 'dlc-practiceContinue', type: 'button', onClick: () => onPracticeContinue?.() }, t('boardContinue'), h(Icon, { name: 'arrow', size: 15 })),
    ) : h('div', { className: 'dlc-practiceActions' },
      h('button', { className: 'dlc-practiceSubmit', type: 'button', disabled: chosen === null, onClick: () => onPracticeSubmit?.() }, t('submitAnswer')),
      h('button', { className: 'dlc-practiceSkip', type: 'button', onClick: () => onPracticeSkip?.() }, t('skipQuestion')),
    ),
  );
}

export function wrapCanvas(ctx, text, maxWidth, maxLines = 8) {
  const chars = Array.from(String(text || ''));
  const lines = [];
  let line = '';
  for (const char of chars) {
    if (char === '\n') {
      lines.push(line);
      line = '';
      if (lines.length >= maxLines) break;
      continue;
    }
    const next = line + char;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = char;
      if (lines.length >= maxLines) break;
    } else {
      line = next;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  if (lines.length === maxLines && chars.length > lines.join('').length) {
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/…$/, '')}…`;
  }
  return lines;
}

export function canvasRoundRect(ctx, x, y, w, h, radius) {
  const r = Math.min(radius, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Export the same text-anchored marks the live board draws. `lines` must be
 * the wrapped lines already rendered for this node, so positions come from the
 * measured text itself instead of guessed coordinates.
 */
function paintStepMarks(ctx, node, lines, x, baseline, lineHeight, fontSize, markColor, highlightColor, phase = 'all') {
  const marks = [
    ...(Array.isArray(node.marks) ? node.marks : []),
    ...(node.highlight ? [{ text: node.highlight, style: 'underline' }] : []),
  ];
  if (!marks.length) return;
  const joined = lines.join('');
  const starts = [];
  let offset = 0;
  for (const line of lines) {
    starts.push(offset);
    offset += line.length;
  }
  for (const mark of marks) {
    if (!mark || typeof mark.text !== 'string' || !mark.text) continue;
    const style = mark.style || 'underline';
    if (phase === 'highlight' && style !== 'highlight') continue;
    if (phase === 'ink' && style === 'highlight') continue;
    const at = joined.indexOf(mark.text);
    if (at < 0) continue;
    const end = at + mark.text.length;
    for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
      const lineStart = starts[lineIndex];
      const lineEnd = lineStart + lines[lineIndex].length;
      const from = Math.max(at, lineStart);
      const to = Math.min(end, lineEnd);
      if (to <= from) continue;
      const line = lines[lineIndex];
      const prefix = line.slice(0, from - lineStart);
      const segment = line.slice(from - lineStart, to - lineStart);
      const sx = x + ctx.measureText(prefix).width;
      const w = ctx.measureText(segment).width;
      const y = baseline + lineIndex * lineHeight;
      if (style === 'highlight') {
        ctx.save();
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = highlightColor;
        ctx.fillRect(sx - 2, y - fontSize * 0.84, w + 4, fontSize * 1.04);
        ctx.restore();
      } else if (style === 'circle') {
        ctx.save();
        ctx.strokeStyle = markColor;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.ellipse(sx + w / 2, y - fontSize * 0.34, w / 2 + 6, fontSize * 0.78, -0.04, 0.12, Math.PI * 2 + 0.12);
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.save();
        ctx.strokeStyle = markColor;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sx - 1, y + 3);
        ctx.bezierCurveTo(sx + w * 0.35, y + 1, sx + w * 0.68, y + 5, sx + w + 1, y + 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  }
}

export function cssColor(scope, name, fallback) {
  const value = scope ? getComputedStyle(scope).getPropertyValue(name).trim() : '';
  return value && !value.startsWith('color-mix') && !value.startsWith('var(') ? value : fallback;
}

let lightExportPaletteCache = null;

/**
 * The exported sheet is a study card, not a screenshot of the panel: it
 * always keeps the warm-paper light palette, even while DSH (and the live
 * panel) is in its dark theme. Read that palette from a probe `.dlc-panel`
 * parked directly under <html>, outside <body>: the dark overrides are scoped
 * to `body[data-ds-dark-theme] .dlc-panel`, so the probe receives only the
 * light token block. Keeping the lookup in CSS means the export follows any
 * tweak to the light tokens without a second JS colour table.
 */
export function lightExportPalette(scope) {
  if (lightExportPaletteCache) return lightExportPaletteCache;
  const doc = scope?.ownerDocument || document;
  const probe = doc.createElement('div');
  probe.className = 'dlc-panel';
  probe.setAttribute('aria-hidden', 'true');
  probe.style.cssText = 'position:fixed;left:-10000px;top:0;width:1px;height:1px;visibility:hidden;pointer-events:none;';
  doc.documentElement.appendChild(probe);
  try {
    const cs = getComputedStyle(probe);
    const token = (name, fallback) => cs.getPropertyValue(name).trim() || fallback;
    lightExportPaletteCache = {
      bg: token('--dlc-board-bg', '#faf8f3'),
      card: token('--dlc-bg-surface', '#fcfbf7'),
      code: token('--dlc-bg-subtle', '#efece3'),
      region: token('--dlc-board-fig-fill', 'rgba(239,236,227,.55)'),
      label: token('--dlc-ink', '#262b29'),
      muted: token('--dlc-muted', '#666e69'),
      border: token('--dlc-border', '#e2ddd0'),
      brand: token('--dlc-accent', '#355c5a'),
      warn: token('--dlc-amber-ink', '#8f652e'),
      markInk: '#b8863b',
      markHighlight: '#ffd666',
      syntax: {
        keyword: token('--dlc-code-keyword', '#2f5b52'),
        type: token('--dlc-code-type', '#7a3e9c'),
        function: token('--dlc-code-function', '#315f9e'),
        property: token('--dlc-code-property', '#6d5a2f'),
        string: token('--dlc-code-string', '#b34732'),
        number: token('--dlc-code-number', '#2a5ea8'),
        comment: token('--dlc-code-comment', '#626f68'),
        regex: token('--dlc-code-regex', '#8a6416'),
        decorator: token('--dlc-code-decorator', '#7048a6'),
        tag: token('--dlc-code-tag', '#1f5d73'),
        attribute: token('--dlc-code-attribute', '#8a5a1e'),
        plain: token('--dlc-board-body', '#38403c'),
      },
      tone: {
        success: token('--dlc-learned-border', '#8fb59b'),
        warn: token('--dlc-amber-ink', '#8f652e'),
        danger: token('--dlc-danger', '#b44b4b'),
        neutral: token('--dlc-muted', '#666e69'),
      },
    };
  } finally {
    probe.remove();
  }
  return lightExportPaletteCache;
}

export function paintArrowHead(ctx, x1, y1, x2, y2, color) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const size = 7;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - size * Math.cos(angle - 0.4), y2 - size * Math.sin(angle - 0.4));
  ctx.lineTo(x2 - size * Math.cos(angle + 0.4), y2 - size * Math.sin(angle + 0.4));
  ctx.closePath();
  ctx.fill();
}

/**
 * Paint one figure node onto the export canvas. Positions come from
 * layoutFigure(), the same function the SVG board uses, so the JPEG cannot
 * show a different picture from the screen. Colors use the same alias tokens.
 */
export function paintFigure(ctx, node, colors) {
  const figure = node.figure || {};
  const layout = layoutFigure(figure, Math.max(120, (node.h || 256) - 76));
  const focus = figureFrameAt(figure, 1).focus || '';
  const shown = new Set((figureFrameAt(figure, 1).show) || []);
  ctx.save();
  ctx.translate(node.x + 16, node.y + 44);
  ctx.beginPath();
  ctx.rect(0, 0, layout.width, layout.height);
  ctx.clip();

  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = colors.border;
  for (const region of layout.regions) {
    ctx.fillStyle = colors.region;
    ctx.globalAlpha = 0.7;
    canvasRoundRect(ctx, region.x, region.y, region.w, region.h, 12);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.stroke();
    if (region.label) {
      ctx.fillStyle = colors.muted;
      ctx.font = '700 11px "Segoe UI","Microsoft YaHei",sans-serif';
      ctx.fillText(region.label, region.x + 10, region.y + 18);
    }
  }
  ctx.setLineDash([]);

  const toneColor = (tone) => {
    if (!tone || tone === 'brand') return colors.brand;
    if (colors.tone && colors.tone[tone]) return colors.tone[tone];
    const tokens = {
      success: ['--dsw-alias-state-success-primary', '#297a4b'],
      warn: ['--dsw-alias-state-warn-primary', '#9a6700'],
      danger: ['--dsw-alias-state-error-primary', '#c62828'],
      neutral: ['--dsw-alias-label-secondary', '#5c6570'],
    };
    const hit = tokens[tone];
    return hit ? cssColor(colors.scope, hit[0], hit[1]) : colors.brand;
  };

  for (const shape of layout.shapes) {
    if (!shown.has(shape.id)) continue;
    const stroke = toneColor(shape.tone);
    if (shape.type === 'line' || shape.type === 'arrow' || shape.type === 'polyline') {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.setLineDash(shape.dash === false ? [] : [6, 4]);
      ctx.beginPath();
      if (shape.type === 'polyline') {
        shape.points.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      } else {
        ctx.moveTo(shape.x1, shape.y1);
        ctx.lineTo(shape.x2, shape.y2);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      if (shape.type === 'arrow') {
        paintArrowHead(ctx, shape.x1, shape.y1, shape.x2, shape.y2, stroke);
        if (shape.double) paintArrowHead(ctx, shape.x2, shape.y2, shape.x1, shape.y1, stroke);
      }
      if (shape.label) {
        const at = figureLabelAnchor(shape);
        ctx.font = '500 11px "Segoe UI","Microsoft YaHei",sans-serif';
        ctx.textAlign = at.align;
        ctx.lineJoin = 'round';
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = colors.card;
        ctx.strokeText(shape.label, at.x, at.y);
        ctx.fillStyle = stroke;
        ctx.fillText(shape.label, at.x, at.y);
      }
    } else if (shape.type === 'brace') {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.5;
      ctx.stroke(new Path2D(shape.d));
      if (shape.label) {
        ctx.font = '500 12px "Segoe UI","Microsoft YaHei",sans-serif';
        ctx.textAlign = 'center';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = colors.card;
        ctx.strokeText(shape.label, shape.labelX, shape.labelY);
        ctx.fillStyle = stroke;
        ctx.fillText(shape.label, shape.labelX, shape.labelY);
        ctx.textAlign = 'left';
      }
    } else if (shape.type === 'rect') {
      canvasRoundRect(ctx, shape.rect.x, shape.rect.y, shape.rect.w, shape.rect.h, 6);
      if (shape.tone && shape.fill !== false) {
        ctx.fillStyle = stroke;
        ctx.globalAlpha = 0.1;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.strokeStyle = shape.tone ? stroke : colors.border;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      const lines = shape.lines && shape.lines.length ? shape.lines : (shape.text ? [shape.text] : []);
      if (lines.length) {
        const align = shape.align === 'center' ? 'center' : shape.align === 'right' ? 'right' : 'left';
        const tx = align === 'center'
          ? shape.rect.x + shape.rect.w / 2
          : align === 'right' ? shape.rect.x + shape.rect.w - 8 : shape.rect.x + 8;
        ctx.fillStyle = shape.tone ? stroke : colors.label;
        ctx.font = '500 13px "Segoe UI","Microsoft YaHei",sans-serif';
        ctx.textAlign = align;
        ctx.textBaseline = 'middle';
        const lineHeight = 16;
        const startY = shape.rect.y + shape.rect.h / 2 - ((lines.length - 1) * lineHeight) / 2;
        lines.forEach((line, lineIndex) => {
          ctx.fillText(line, tx, startY + lineIndex * lineHeight);
        });
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
      }
    } else {
      ctx.fillStyle = shape.tone ? stroke : colors.label;
      ctx.font = `600 ${shape.size}px "Segoe UI","Microsoft YaHei",sans-serif`;
      ctx.textAlign = shape.align === 'center' ? 'center' : shape.align === 'right' ? 'right' : 'left';
      const lines = shape.lines && shape.lines.length ? shape.lines : [shape.text];
      lines.forEach((line, index) => {
        ctx.fillText(line, shape.rect.x, shape.rect.y + index * shape.size * 1.35);
      });
      ctx.textAlign = 'left';
    }
  }

  for (const box of layout.boxes) {
    if (!shown.has(box.id)) continue;
    ctx.fillStyle = colors.card;
    ctx.strokeStyle = box.id === focus ? colors.brand : colors.border;
    ctx.lineWidth = box.id === focus ? 2 : 1.5;
    canvasRoundRect(ctx, box.rect.x, box.rect.y, box.rect.w, box.rect.h, 6);
    ctx.fill();
    ctx.stroke();
    if (box.value) {
      ctx.fillStyle = colors.label;
      ctx.font = '13px Consolas,"Courier New",monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(box.value, box.rect.x + box.rect.w / 2, box.rect.y + box.rect.h / 2);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    }
    if (box.marker) {
      const inside = box.rect.x + box.rect.w + 6 + estimateTextWidth(box.marker, 11) > BOARD_COL - 4;
      ctx.fillStyle = colors.brand;
      ctx.font = '700 11px "Segoe UI","Microsoft YaHei",sans-serif';
      ctx.textAlign = inside ? 'right' : 'left';
      ctx.fillText(
        box.marker,
        inside ? box.rect.x + box.rect.w - 8 : box.rect.x + box.rect.w + 6,
        box.rect.y + box.rect.h / 2 + 4,
      );
      ctx.textAlign = 'left';
    }
  }

  for (const item of layout.nodes) {
    if (!shown.has(item.id)) continue;
    ctx.fillStyle = colors.card;
    ctx.strokeStyle = item.id === focus ? colors.brand : colors.border;
    ctx.lineWidth = item.id === focus ? 2 : 1.5;
    if (item.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(item.rect.x + item.rect.w / 2, item.rect.y + item.rect.h / 2, item.rect.w / 2, 0, Math.PI * 2);
    } else {
      canvasRoundRect(ctx, item.rect.x, item.rect.y, item.rect.w, item.rect.h, 10);
    }
    ctx.fill();
    ctx.stroke();
    const lines = item.lines && item.lines.length ? item.lines : (item.label ? [item.label] : []);
    if (lines.length) {
      ctx.fillStyle = colors.label;
      ctx.font = '500 12px "Segoe UI","Microsoft YaHei",sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lineHeight = item.shape === 'circle' ? 14 : 15;
      const startY = item.rect.y + item.rect.h / 2 - ((lines.length - 1) * lineHeight) / 2;
      lines.forEach((line, lineIndex) => {
        ctx.fillText(line, item.rect.x + item.rect.w / 2, startY + lineIndex * lineHeight);
      });
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    }
  }

  for (const link of layout.links) {
    if (!shown.has(link.from) || !shown.has(link.to)) continue;
    ctx.strokeStyle = colors.brand;
    ctx.lineWidth = 2;
    ctx.setLineDash(link.kind === 'reference' ? [6, 4] : []);
    ctx.beginPath();
    ctx.moveTo(link.geom.x1, link.geom.y1);
    ctx.bezierCurveTo(link.geom.c1x, link.geom.c1y, link.geom.c2x, link.geom.c2y, link.geom.x2, link.geom.y2);
    ctx.stroke();
    ctx.setLineDash([]);
    paintArrowHead(ctx, link.geom.c2x, link.geom.c2y, link.geom.x2, link.geom.y2, colors.brand);
    if (link.label) {
      ctx.font = '11px "Segoe UI","Microsoft YaHei",sans-serif';
      ctx.textAlign = link.geom.labelAlign === 'center' ? 'center' : link.geom.labelAlign === 'right' ? 'right' : 'left';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = colors.card;
      ctx.strokeText(link.label, link.geom.labelX, link.geom.labelY);
      ctx.fillStyle = colors.brand;
      ctx.fillText(link.label, link.geom.labelX, link.geom.labelY);
      ctx.textAlign = 'left';
    }
  }
  ctx.restore();
}

export function exportScaleForBoard(board) {
  const w = Math.max(1, Number(board?.width) || 1);
  const h = Math.max(1, Number(board?.height) || 1);
  // Keep single-image export sharp (up to 2x) while staying safely below
  // Chromium Canvas dimension (16384) and total-pixel limits.
  const maxDim = 16000;
  const maxPixels = 120_000_000;
  const pixelScale = Math.sqrt(maxPixels / (w * h));
  return Math.min(2, maxDim / w, maxDim / h, pixelScale);
}

export function exportBoardJpeg(board, deck, scope) {
  const scale = exportScaleForBoard(board);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(board.width * scale));
  canvas.height = Math.max(1, Math.round(board.height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('浏览器不支持 Canvas 导出');
  ctx.scale(scale, scale);
  const palette = lightExportPalette(scope);
  const { bg, card, label, muted, border, brand, warn, markInk, markHighlight, code: codeBg, syntax } = palette;
  const byId = new Map(board.nodes.map((node) => [node.id, node]));

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, board.width, board.height);
  ctx.fillStyle = label;
  ctx.font = '700 30px "Segoe UI","Microsoft YaHei",sans-serif';
  ctx.fillText(deck.title, 48, 66);
  ctx.fillStyle = muted;
  ctx.font = '500 14px "Segoe UI","Microsoft YaHei",sans-serif';
  ctx.fillText(`${deck.subject} · ${deck.lessonId} · ${new Date().toLocaleDateString()}`, 48, 92);

  ctx.lineWidth = 2;
  ctx.strokeStyle = border;
  for (const link of board.links) {
    const from = byId.get(link.from);
    const to = byId.get(link.to);
    if (!from || !to) continue;
    ctx.beginPath();
    if (link.kind === 'chain') {
      if (Number.isFinite(link.viaY)) {
        const fx = from.x + from.w;
        const fy = from.y + 58;
        const ty = to.y + 58;
        ctx.moveTo(fx, fy);
        ctx.lineTo(fx + 42, fy);
        ctx.lineTo(fx + 42, link.viaY);
        ctx.lineTo(to.x - 42, link.viaY);
        ctx.lineTo(to.x - 42, ty);
        ctx.lineTo(to.x, ty);
      } else {
        ctx.moveTo(from.x + from.w, from.y + 58);
        ctx.lineTo(from.x + from.w + 82, from.y + 58);
        ctx.lineTo(from.x + from.w + 82, to.y + 58);
        ctx.lineTo(to.x, to.y + 58);
      }
    } else {
      ctx.moveTo(from.x, from.y + 46);
      ctx.lineTo(from.x - 34, from.y + 46);
      ctx.lineTo(from.x - 34, to.y + 24);
      ctx.lineTo(to.x, to.y + 24);
    }
    ctx.stroke();
  }

  for (const node of board.nodes) {
    const isCode = node.kind === 'code';
    const cardless = node.kind === 'step' || node.kind === 'practice' || node.kind === 'figure' || (node.kind === 'title' && node.teaching);
    if (!cardless) {
      ctx.save();
      ctx.shadowColor = 'rgba(15,23,42,.10)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 7;
      ctx.fillStyle = isCode ? codeBg : card;
      canvasRoundRect(ctx, node.x, node.y, node.w, node.h, node.kind === 'bullet' ? 12 : 16);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = border;
      ctx.lineWidth = 1;
      canvasRoundRect(ctx, node.x, node.y, node.w, node.h, node.kind === 'bullet' ? 12 : 16);
      ctx.stroke();
    } else if (node.kind === 'title' && node.teaching) {
      ctx.strokeStyle = border;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(node.x, node.y + node.h - 2);
      ctx.lineTo(node.x + node.w, node.y + node.h - 2);
      ctx.stroke();
    }

    if (node.kind === 'figure') {
      // Figures used to be a blank card in the export. Same layout as the
      // SVG board now paints them here too.
      paintFigure(ctx, node, {
        card, label, muted, border, brand,
        region: palette.region,
        tone: palette.tone,
      });
    } else if (node.kind === 'title') {
      ctx.fillStyle = brand;
      ctx.font = '700 12px "Segoe UI","Microsoft YaHei",sans-serif';
      ctx.fillText(node.kicker, node.x + 24, node.y + 31);
      ctx.fillStyle = label;
      ctx.font = '700 23px "Segoe UI","Microsoft YaHei",sans-serif';
      wrapCanvas(ctx, node.title, node.w - 48, 2).forEach((line, index) => {
        ctx.fillText(line, node.x + 24, node.y + 65 + index * 28);
      });
    } else if (node.kind === 'text') {
      ctx.fillStyle = muted;
      ctx.font = '400 14px "Segoe UI","Microsoft YaHei",sans-serif';
      wrapCanvas(ctx, node.text, node.w - 48, 4).forEach((line, index) => {
        ctx.fillText(line, node.x + 24, node.y + 33 + index * 23);
      });
    } else if (node.kind === 'bullet') {
      ctx.fillStyle = brand;
      ctx.beginPath();
      ctx.arc(node.x + 22, node.y + 28, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = label;
      ctx.font = '500 13px "Segoe UI","Microsoft YaHei",sans-serif';
      wrapCanvas(ctx, node.text, node.w - 52, 2).forEach((line, index) => {
        ctx.fillText(line, node.x + 36, node.y + 32 + index * 19);
      });
    } else if (node.kind === 'step') {
      const tone = node.stepKind === 'check' || node.stepKind === 'question'
        ? warn
        : node.stepKind === 'answer'
          ? palette.tone.success
          : brand;
      const size = node.stepKind === 'question' ? 26 : node.stepKind === 'conclusion' ? 23 : 20;
      ctx.fillStyle = tone;
      ctx.globalAlpha = node.stepKind === 'explain' ? 0.24 : 0.9;
      ctx.fillRect(node.x + 16, node.y + 14, 2, node.h - 28);
      ctx.globalAlpha = 1;
      ctx.fillStyle = node.stepKind === 'conclusion' || node.stepKind === 'answer' ? tone : label;
      ctx.font = `600 ${size}px "Segoe UI","Microsoft YaHei",sans-serif`;
      const stepLines = wrapCanvas(ctx, String(node.text).replace(/\n/g, ' '), node.w - 76, 6);
      paintStepMarks(ctx, node, stepLines, node.x + 44, node.y + 34, size + 10, size, markInk, markHighlight, 'highlight');
      stepLines.forEach((line, index) => {
        ctx.fillText(line, node.x + 44, node.y + 34 + index * (size + 10));
      });
      paintStepMarks(ctx, node, stepLines, node.x + 44, node.y + 34, size + 10, size, markInk, markHighlight, 'ink');
    } else if (node.kind === 'code') {
      ctx.fillStyle = brand;
      ctx.font = '700 11px "Segoe UI","Microsoft YaHei",sans-serif';
      ctx.fillText(`CODE · ${node.lang}`, node.x + 22, node.y + 28);
      ctx.font = '400 12px Consolas,"Courier New",monospace';
      // The JPG uses the same tokens as the DOM: highlight never disappears
      // just because the page was exported.
      const codeLines = tokenizeCodeLines(node.lang, node.code);
      String(node.code).split('\n').slice(0, 12).forEach((line, index) => {
        const y = node.y + 54 + index * 15;
        let used = 0;
        let x = node.x + 22;
        for (const token of codeLines[index] || []) {
          if (used >= 62) break;
          const text = used + token.text.length > 62 ? token.text.slice(0, 62 - used) : token.text;
          used += text.length;
          if (!text) continue;
          ctx.fillStyle = syntax[token.kind] || label;
          ctx.fillText(text, x, y);
          x += ctx.measureText(text).width;
        }
      });
    } else if (node.kind === 'practice') {
      ctx.fillStyle = warn;
      ctx.font = '700 11px "Segoe UI","Microsoft YaHei",sans-serif';
      ctx.fillText('QUICK CHECK', node.x + 22, node.y + 28);
      ctx.fillStyle = label;
      ctx.font = '600 15px "Segoe UI","Microsoft YaHei",sans-serif';
      wrapCanvas(ctx, node.practice.question, node.w - 44, 3).forEach((line, index) => {
        ctx.fillText(line, node.x + 22, node.y + 56 + index * 22);
      });
      ctx.fillStyle = muted;
      ctx.font = '400 11px "Segoe UI","Microsoft YaHei",sans-serif';
      ctx.fillText(node.practice.options.join('   /   ').slice(0, 80), node.x + 22, node.y + node.h - 20);
    }
    if (node.highlight && node.kind !== 'practice' && node.kind !== 'step') {
      // Legacy page highlight in export: a single ink stroke under the phrase,
      // never a box around the whole card.
      ctx.strokeStyle = brand;
      ctx.lineWidth = 2.5;
      ctx.globalAlpha = 0.55;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(node.x + 26, node.y + node.h - 12);
      ctx.bezierCurveTo(node.x + node.w * 0.35, node.y + node.h - 16, node.x + node.w * 0.68, node.y + node.h - 8, node.x + node.w - 24, node.y + node.h - 13);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) { reject(new Error('导出失败：Canvas 没有生成图片')); return; }
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `${deck.subject}-${deck.lessonId}-board.jpg`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 2000);
      resolve(blob);
    }, 'image/jpeg', 0.92);
  });
}
