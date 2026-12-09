/**
 * Shared diagram geometry engine for `dsh-learning-coach`.
 *
 * Consumed directly by `lib/figure.js` on the Node host and bundled into
 * `lib/client.js` for both SVG rendering and Canvas JPEG export. Keeping the
 * limits, frame picker and coordinate geometry in one module prevents host
 * validation and client rendering from drifting apart.
 *
 * @module dsh-learning-coach/figure-geometry
 */

export const FIGURE_LIMITS = Object.freeze({
  maxRegions: 4,
  maxBoxes: 24,
  maxNodes: 16,
  maxShapes: 32,
  maxLinks: 32,
  maxFrames: 12,
  maxValueChars: 40,
  maxLabelChars: 40,
  maxSayChars: 600,
  /** Canvas is measured in board units, matching BOARD_COL (600). */
  maxWidth: 600,
  maxHeight: 520,
  /** Standalone text sizes, in board units. */
  minTextSize: 10,
  maxTextSize: 24,
  defaultTextSize: 13,
});

export const BOARD_COL = FIGURE_LIMITS.maxWidth;
/** Size of one loose figure node (heap object / tree node). */
export const FIGURE_NODE_SIZE = 56;
export const FIGURE_BOX_H = 34;
export const FIGURE_BOX_GAP = 4;
export const FIGURE_PAD = 14;
export const FIGURE_LINK_SOURCE_GAP = 3;
// Both SVG (`refX="9"`) and Canvas (`paintArrowHead`) anchor the arrowhead tip
// at `(x2, y2)` and draw the triangle backwards along the shaft, so a small
// clearance keeps the tip crisp outside the target without inverting short links.
export const FIGURE_LINK_TARGET_GAP = 5;

/** Estimate pixel width of a single line in board units. */
export function estimateTextWidth(text, fontSize = 12) {
  let width = 0;
  for (const ch of String(text || '')) {
    const code = ch.codePointAt(0) || 0;
    if (code >= 0x2e80) width += fontSize;
    else if (ch === ' ' || ch === 'i' || ch === 'l' || ch === '1' || ch === '.' || ch === ':' || ch === '|' || ch === ',' || ch === "'") {
      width += fontSize * 0.44;
    } else if ((code >= 65 && code <= 90) || ch === 'W' || ch === 'M' || ch === '%' || ch === '@' || ch === '#') {
      width += fontSize * 0.72;
    } else {
      width += fontSize * 0.6;
    }
  }
  return width;
}

/** Wrap text by explicit `\n` and estimated pixel width, shared by SVG and Canvas. */
export function wrapFigureText(text, maxWidth, fontSize = 12, maxLines = 3) {
  const raw = String(text || '');
  if (!raw) return [];
  const paragraphs = raw.split('\n');
  const lines = [];
  let truncated = false;
  for (const para of paragraphs) {
    if (lines.length >= maxLines) {
      truncated = true;
      break;
    }
    const chars = Array.from(para);
    if (chars.length === 0) {
      lines.push('');
      continue;
    }
    let current = '';
    for (let i = 0; i < chars.length; i += 1) {
      const ch = chars[i];
      const next = current + ch;
      if (estimateTextWidth(next, fontSize) > maxWidth && current) {
        lines.push(current);
        current = ch;
        if (lines.length >= maxLines) {
          truncated = true;
          current = '';
          break;
        }
      } else {
        current = next;
      }
    }
    if (current) {
      if (lines.length < maxLines) lines.push(current);
      else truncated = true;
    }
  }
  if (truncated && lines.length > 0) {
    lines[lines.length - 1] = `${lines[lines.length - 1].replace(/…$/, '')}…`;
  }
  return lines;
}

/**
 * Pick the frame that matches a 0..1 position in the page's narration.
 * Frames are evenly distributed; the last one holds to 1.0.
 *
 * @param {object} figure a normalized figure
 * @param {number} ratio
 * @returns {{show: string[], focus: string, note: string}}
 */
export function figureFrameAt(figure, ratio) {
  const frames = Array.isArray(figure?.frames) && figure.frames.length > 0
    ? figure.frames
    : [{ show: [], focus: '', note: '' }];
  const raw = Number.isFinite(ratio) ? ratio : 0;
  const clamped = Math.min(0.999999, Math.max(0, raw));
  const index = Math.min(frames.length - 1, Math.floor(clamped * frames.length));
  return frames[index];
}

export function figureBoxRect(region, row, widthOverride = null) {
  const maxW = Math.max(40, region.w - FIGURE_PAD * 2);
  const w = Number.isFinite(widthOverride) && widthOverride > 0
    ? Math.min(maxW, widthOverride)
    : maxW;
  return {
    x: region.x + FIGURE_PAD,
    y: region.y + region.h - FIGURE_PAD - (row + 1) * (FIGURE_BOX_H + FIGURE_BOX_GAP) + FIGURE_BOX_GAP,
    w,
    h: FIGURE_BOX_H,
  };
}

function rayBorderDistance(rect, dx, dy) {
  const tx = Math.abs(dx) < 1e-9 ? Infinity : (rect.w / 2) / Math.abs(dx);
  const ty = Math.abs(dy) < 1e-9 ? Infinity : (rect.h / 2) / Math.abs(dy);
  return Math.min(tx, ty);
}

export function figureLinkAnchor(rect, dx, dy, gap) {
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  const tx = Math.abs(dx) < 1e-9 ? Infinity : (rect.w / 2 + gap) / Math.abs(dx);
  const ty = Math.abs(dy) < 1e-9 ? Infinity : (rect.h / 2 + gap) / Math.abs(dy);
  const distance = Math.min(tx, ty);
  return { x: cx + dx * distance, y: cy + dy * distance };
}

export function figureLinkPath(from, to, options = {}) {
  const fromX = from.x + from.w / 2;
  const fromY = from.y + from.h / 2;
  const toX = to.x + to.w / 2;
  const toY = to.y + to.h / 2;
  const centerDistance = Math.hypot(toX - fromX, toY - fromY);
  const dx = centerDistance > 1e-9 ? (toX - fromX) / centerDistance : 1;
  const dy = centerDistance > 1e-9 ? (toY - fromY) / centerDistance : 0;
  const exitDist = rayBorderDistance(from, dx, dy);
  const enterDist = rayBorderDistance(to, -dx, -dy);
  const clearDistance = centerDistance - exitDist - enterDist;

  let start;
  let end;
  const wantedGap = FIGURE_LINK_SOURCE_GAP + FIGURE_LINK_TARGET_GAP;
  if (clearDistance >= wantedGap) {
    start = figureLinkAnchor(from, dx, dy, FIGURE_LINK_SOURCE_GAP);
    end = figureLinkAnchor(to, -dx, -dy, FIGURE_LINK_TARGET_GAP);
  } else if (clearDistance > 4) {
    const scale = (clearDistance - 4) / wantedGap;
    start = figureLinkAnchor(from, dx, dy, FIGURE_LINK_SOURCE_GAP * scale);
    end = figureLinkAnchor(to, -dx, -dy, FIGURE_LINK_TARGET_GAP * scale);
  } else if (centerDistance > 12) {
    // Overlapping or touching rects: stay on the center-to-center segment so
    // the arrow never flips backwards through a wide neighbor.
    const inset = Math.min(centerDistance * 0.28, Math.max(4, centerDistance / 4));
    start = { x: fromX + dx * inset, y: fromY + dy * inset };
    end = { x: toX - dx * inset, y: toY - dy * inset };
  } else {
    start = { x: fromX - dx * 6, y: fromY - dy * 6 };
    end = { x: fromX + dx * 6, y: fromY + dy * 6 };
  }

  const { x: x1, y: y1 } = start;
  const { x: x2, y: y2 } = end;
  const curveOffset = Number.isFinite(options.curveOffset) ? options.curveOffset : 0;
  const nx = -dy;
  const ny = dx;
  // Keep a cubic for both renderers, with controls along the center ray (or
  // bowed symmetrically by `curveOffset` for parallel/bidirectional links).
  const c1x = x1 + (x2 - x1) / 3 + nx * curveOffset;
  const c1y = y1 + (y2 - y1) / 3 + ny * curveOffset;
  const c2x = x1 + (x2 - x1) * 2 / 3 + nx * curveOffset;
  const c2y = y1 + (y2 - y1) * 2 / 3 + ny * curveOffset;
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  let label;
  if (Math.abs(curveOffset) > 1e-6) {
    const sign = curveOffset >= 0 ? 1 : -1;
    const apexX = midX + nx * curveOffset * 0.75;
    const apexY = midY + ny * curveOffset * 0.75;
    const outX = nx * sign;
    const outY = ny * sign;
    const labelAlign = Math.abs(outX) > 0.35 ? (outX > 0 ? 'left' : 'right') : 'center';
    label = {
      x: apexX + outX * 10,
      y: apexY + outY * 12 + (outY > 0.2 ? 4 : 0),
      align: labelAlign,
    };
  } else {
    label = figureLabelAnchor({ x1, y1, x2, y2 });
  }
  return {
    x1, y1, x2, y2, midX, c1x, c1y, c2x, c2y,
    labelX: label.x, labelY: label.y, labelAlign: label.align,
    d: `M ${x1} ${y1} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${x2} ${y2}`,
  };
}

/** Curly brace under (or above) a span: `width range` annotations. */
export function figureBracePath(shape) {
  const x1 = shape.x;
  const x2 = shape.x + (shape.w || 0);
  const y = shape.y;
  const down = shape.side !== 'top';
  const depth = shape.h || 12;
  const hook = Math.max(6, depth * 0.5);
  const mid = (x1 + x2) / 2;
  const e = Math.min(10, (x2 - x1) / 8);
  const sign = down ? 1 : -1;
  const yb = y + sign * depth;
  const yt = y + sign * (depth + hook);
  const d = `M ${x1} ${y} Q ${x1} ${yb} ${x1 + e} ${yb} L ${mid - e} ${yb} `
    + `Q ${mid} ${yb} ${mid} ${yt} Q ${mid} ${yb} ${mid + e} ${yb} L ${x2 - e} ${yb} `
    + `Q ${x2} ${yb} ${x2} ${y}`;
  return {
    type: 'brace',
    d,
    x1, y1: Math.min(y, yt), x2, y2: Math.max(y, yt),
    labelX: mid,
    labelY: down ? yt + 15 : yt - 6,
    rect: { x: x1, y: Math.min(y, yt), w: x2 - x1, h: Math.abs(yt - y) },
    bottom: down ? yt + 21 : y,
  };
}

// Where a line/arrow's own `label` sits: above a horizontal run, beside a
// vertical one, and off to one side of a diagonal — the places a dimension
// label can actually be read without the stroke running through it.
export function figureLabelAnchor(shape) {
  const x1 = Number.isFinite(shape.x1) ? shape.x1 : shape.rect.x;
  const y1 = Number.isFinite(shape.y1) ? shape.y1 : shape.rect.y;
  const x2 = Number.isFinite(shape.x2) ? shape.x2 : shape.rect.x + shape.rect.w;
  const y2 = Number.isFinite(shape.y2) ? shape.y2 : shape.rect.y + shape.rect.h;
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (Math.abs(dy) <= Math.abs(dx) * 0.2) return { x: midX, y: midY - 10, align: 'center' };
  if (Math.abs(dx) <= Math.abs(dy) * 0.2) return { x: midX + 10, y: midY + 4, align: 'left' };
  const length = Math.hypot(dx, dy) || 1;
  const offY = (dx / length) * 16;
  return {
    x: midX - (dy / length) * 16,
    y: midY + offY + (offY > 0 ? 4 : 0),
    align: 'center',
  };
}

export function figureShapeGeometry(shape) {
  const type = shape.type;
  const common = {
    type,
    tone: shape.tone || '',
    dash: shape.dash !== false,
    fill: shape.fill !== false,
    align: shape.align || (type === 'text' ? 'left' : 'center'),
    size: shape.size || FIGURE_LIMITS.defaultTextSize,
    text: shape.text || '',
    label: shape.label || '',
    lines: shape.lines && shape.lines.length ? shape.lines : (shape.text ? [shape.text] : []),
  };
  if (type === 'line' || type === 'arrow') {
    const x1 = shape.x;
    const y1 = shape.y;
    const x2 = shape.x + (shape.w || 0);
    const y2 = shape.y + (shape.h || 0);
    return {
      ...common,
      x1, y1, x2, y2,
      double: shape.double === true,
      d: `M ${x1} ${y1} L ${x2} ${y2}`,
      rect: { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1) },
      bottom: Math.max(y1, y2) + 4,
    };
  }
  if (type === 'brace') {
    return { ...common, ...figureBracePath(shape), label: shape.label || '' };
  }
  if (type === 'polyline') {
    const points = (shape.points || []).map(([dx, dy]) => [shape.x + dx, shape.y + dy]);
    const xs = points.map((point) => point[0]);
    const ys = points.map((point) => point[1]);
    return {
      ...common,
      points,
      d: points.map(([px, py], i) => `${i === 0 ? 'M' : 'L'} ${px} ${py}`).join(' '),
      rect: {
        x: Math.min(...xs), y: Math.min(...ys),
        w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys),
      },
      bottom: Math.max(...ys) + 4,
    };
  }
  const rect = { x: shape.x, y: shape.y };
  if (type === 'rect') {
    rect.w = shape.w || 0;
    rect.h = shape.h || 0;
    const maxLines = Math.max(1, Math.min(4, Math.floor((rect.h - 8) / 16)));
    const lines = common.text
      ? wrapFigureText(common.text, Math.max(32, rect.w - 14), 13, maxLines)
      : [];
    return { ...common, lines, rect, bottom: rect.y + rect.h + 4 };
  }
  // text: the baseline is the anchor, so descenders hang below it.
  const lineHeight = common.size * 1.35;
  return {
    ...common,
    rect: { ...rect, w: 0, h: 0 },
    bottom: rect.y + (common.lines.length - 1) * lineHeight + common.size * 0.4,
  };
}

/**
 * Delays that make one figure frame read as a sentence rather than a
 * flash: objects arrive in the order the author listed them, and a link
 * waits for both of its endpoints plus half a beat. Pure, so the renderer
 * and the tests agree about the order without needing a DOM.
 */
export function figureRevealDelays(frame, layout) {
  const shown = new Set(frame?.show || []);
  const order = new Map();
  const visible = [];
  for (const id of frame?.show || []) {
    if (!layout?.byId?.has(id) || order.has(id)) continue;
    order.set(id, visible.length);
    visible.push(id);
  }
  const stagger = visible.length > 10 ? 55 : 90;
  for (const [id, index] of order) order.set(id, index * stagger);
  let edge = 0;
  for (const [linkIndex, link] of (layout?.links || []).entries()) {
    if (!shown.has(link.from) || !shown.has(link.to)) continue;
    const base = Math.max(order.get(link.from) ?? 0, order.get(link.to) ?? 0);
    order.set(`edge:${linkIndex}`, base + stagger + Math.round(stagger * 0.5) + edge * 30);
    edge += 1;
  }
  return order;
}

/**
 * Turn a figure into absolute geometry. Pure; used by the SVG board and by
 * the canvas export. `height` defaults to the canvas maximum.
 */
export function layoutFigure(figure, height) {
  const fig = figure || {};
  const regions = (fig.regions || []).map((region) => ({
    id: region.id, label: region.label || '',
    x: region.x, y: region.y, w: region.w, h: region.h,
  }));
  const regionById = new Map(regions.map((region) => [region.id, region]));
  const boxesByRegion = new Map();
  for (const box of fig.boxes || []) {
    if (!boxesByRegion.has(box.region)) boxesByRegion.set(box.region, []);
    boxesByRegion.get(box.region).push(box);
  }
  const nodesByRegion = new Map();
  for (const item of fig.nodes || []) {
    if (!nodesByRegion.has(item.region)) nodesByRegion.set(item.region, []);
    nodesByRegion.get(item.region).push(item);
  }

  // Size loose nodes first (while clamping horizontal growth so siblings don't
  // collide), then check if any region mixes boxes and nodes on the same band.
  const rawNodes = (fig.nodes || []).map((item) => {
    const region = regionById.get(item.region);
    const absX = (region ? region.x : 0) + (item.x || 0);
    const absY = (region ? region.y : 0) + (item.y || 0);
    const shape = item.shape === 'circle' ? 'circle' : 'box';
    return { item, region, absX, absY, shape };
  });

  const byId = new Map();
  const nodes = rawNodes.map((entry, idx) => {
    const { item, region, absX, absY, shape } = entry;
    let w = Number.isFinite(item.w) && item.w > 0 ? item.w : FIGURE_NODE_SIZE;
    let h = Number.isFinite(item.h) && item.h > 0 ? item.h : FIGURE_NODE_SIZE;
    const label = item.label || '';
    let lines;

    if (shape === 'box' && !Number.isFinite(item.w)) {
      const rawLines = label ? label.split('\n') : [''];
      const maxRawW = Math.max(0, ...rawLines.map((line) => estimateTextWidth(line, 12)));
      if (maxRawW > FIGURE_NODE_SIZE - 12 || rawLines.length > 2) {
        let availRight = BOARD_COL - 8 - absX;
        if (region) {
          availRight = Math.min(availRight, Math.max(FIGURE_NODE_SIZE, region.x + region.w - FIGURE_PAD - absX));
        }
        for (let otherIdx = 0; otherIdx < rawNodes.length; otherIdx += 1) {
          if (otherIdx === idx) continue;
          const other = rawNodes[otherIdx];
          if (other.absX > absX && Math.abs(other.absY - absY) < FIGURE_NODE_SIZE + 8) {
            availRight = Math.min(availRight, other.absX - absX - 24);
          }
        }
        const idealW = Math.min(184, Math.max(FIGURE_NODE_SIZE, Math.ceil(maxRawW + 22)));
        w = Math.max(FIGURE_NODE_SIZE, Math.min(idealW, Math.max(FIGURE_NODE_SIZE, availRight)));
      }
    }

    const fontSize = shape === 'circle' ? 11 : 12;
    const textBudget = Math.max(36, w - (shape === 'circle' ? 10 : 14));
    lines = label ? wrapFigureText(label, textBudget, fontSize, 3) : [];
    if (shape === 'box' && !Number.isFinite(item.h) && lines.length > 0) {
      h = Math.max(h, Math.ceil(lines.length * 15 + 18));
    }

    const out = {
      id: item.id,
      region: item.region,
      label,
      lines,
      shape,
      rect: { x: absX, y: absY, w, h },
    };
    byId.set(item.id, out);
    return out;
  });

  // When a region holds both stacked boxes (left) and loose nodes (right) on
  // overlapping rows, cap the default box width so they sit side by side cleanly.
  const regionBoxWidth = new Map();
  for (const [regionId, list] of boxesByRegion) {
    const region = regionById.get(regionId);
    if (!region) continue;
    const fullW = region.w - FIGURE_PAD * 2;
    let minBoxY = Infinity;
    let maxBoxBottom = -Infinity;
    for (const box of list) {
      const row = Number.isFinite(box.row) ? box.row : list.indexOf(box);
      const r = figureBoxRect(region, row);
      minBoxY = Math.min(minBoxY, r.y);
      maxBoxBottom = Math.max(maxBoxBottom, r.y + r.h);
    }
    const rightNodes = nodes.filter((node) => {
      if (node.region !== regionId) return false;
      const relX = node.rect.x - region.x;
      if (relX < FIGURE_PAD + 80) return false;
      return node.rect.y < maxBoxBottom + 12 && node.rect.y + node.rect.h > minBoxY - 12;
    });
    if (rightNodes.length > 0) {
      const minNodeRelX = Math.min(...rightNodes.map((node) => node.rect.x - region.x));
      const maxTextW = Math.max(0, ...list.map((box) => estimateTextWidth(box.value || '', 13)));
      const fitW = Math.max(120, Math.ceil(maxTextW + 44));
      const maxSafeW = Math.max(80, minNodeRelX - FIGURE_PAD - 32);
      regionBoxWidth.set(regionId, Math.min(fullW, fitW, maxSafeW));
    }
  }

  const boxes = [];
  for (const box of fig.boxes || []) {
    const region = regionById.get(box.region);
    if (!region) continue;
    const list = boxesByRegion.get(box.region) || [];
    const row = Number.isFinite(box.row) ? box.row : list.indexOf(box);
    const widthOverride = Number.isFinite(box.w) && box.w > 0
      ? box.w
      : (regionBoxWidth.get(box.region) ?? null);
    const entry = {
      id: box.id,
      region: box.region,
      rect: figureBoxRect(region, row, widthOverride),
      value: box.value || '',
      marker: box.marker || '',
    };
    boxes.push(entry);
    byId.set(box.id, entry);
  }

  // Gently expand region borders if a child node or box pokes slightly out
  // (e.g. a bottom-level tree node off by 1px), staying inside canvas limits.
  for (const node of nodes) {
    const region = regionById.get(node.region);
    if (!region) continue;
    if (node.rect.x + node.rect.w + FIGURE_PAD > region.x + region.w) {
      region.w = Math.min(FIGURE_LIMITS.maxWidth - region.x, node.rect.x + node.rect.w + FIGURE_PAD - region.x);
    }
    if (node.rect.y + node.rect.h + FIGURE_PAD > region.y + region.h) {
      region.h = Math.min(FIGURE_LIMITS.maxHeight - region.y, node.rect.y + node.rect.h + FIGURE_PAD - region.y);
    }
  }

  const shapes = (fig.shapes || []).map((shape) => {
    const entry = { id: shape.id, ...figureShapeGeometry(shape) };
    byId.set(shape.id, entry);
    return entry;
  });

  const rawLinks = (fig.links || []).filter((link) => byId.has(link.from) && byId.has(link.to));
  const pairGroups = new Map();
  for (const [idx, link] of rawLinks.entries()) {
    const pairKey = link.from <= link.to ? `${link.from}\u0000${link.to}` : `${link.to}\u0000${link.from}`;
    if (!pairGroups.has(pairKey)) pairGroups.set(pairKey, []);
    pairGroups.get(pairKey).push(idx);
  }

  const links = rawLinks.map((link, idx) => {
    const from = byId.get(link.from);
    const to = byId.get(link.to);
    const pairKey = link.from <= link.to ? `${link.from}\u0000${link.to}` : `${link.to}\u0000${link.from}`;
    const group = pairGroups.get(pairKey) || [idx];
    let curveOffset = 0;
    if (group.length > 1) {
      const pos = group.indexOf(idx);
      const isReverse = link.from > link.to;
      const forwardGroup = group.filter((i) => rawLinks[i].from === link.from);
      if (group.length === 2 && forwardGroup.length === 1) {
        // Bidirectional pair: both edges bow +28 along their own right-hand normal,
        // so they curve symmetrically to opposite sides of the chord.
        curveOffset = 28;
      } else {
        const centered = pos - (group.length - 1) / 2;
        curveOffset = centered * 32 * (isReverse ? -1 : 1);
      }
    }
    return {
      from: link.from,
      to: link.to,
      kind: link.kind || 'link',
      label: link.label || '',
      geom: figureLinkPath(from.rect, to.rect, { curveOffset }),
    };
  });
  // A figure is never clipped: the canvas grows to the lowest thing it has
  // to draw. `height` (the board node's own height) is a starting point,
  // not a cap, and the canvas maximum still wins.
  let bottom = 0;
  for (const region of regions) bottom = Math.max(bottom, region.y + region.h);
  for (const box of boxes) bottom = Math.max(bottom, box.rect.y + box.rect.h);
  for (const node of nodes) bottom = Math.max(bottom, node.rect.y + node.rect.h);
  for (const shape of shapes) {
    bottom = Math.max(bottom, shape.bottom || 0);
  }
  return {
    width: BOARD_COL,
    height: Math.min(FIGURE_LIMITS.maxHeight, Math.max(120, Math.round(height || 0), Math.round(bottom + 12))),
    regions, boxes, nodes, shapes, links, byId,
  };
}

/**
 * Board height for a figure node: strictly synchronized with layoutFigure()
 * plus card header, padding and margin so the SVG never overflows or
 * collides with nodes below.
 */
export function figureNodeHeight(figure) {
  const layout = layoutFigure(figure, 0);
  return Math.max(180, layout.height + 76);
}
