/**
 * Source-material drawer and classroom source panel.
 *
 * The drawer is the only place that uploads, selects and deletes learning
 * materials. Selection is translated into the same bounded range object the
 * material tools accept; no source text is ever read by this UI.
 */

/* global React, h, FileReader */

import { MATERIAL_ROUTE, readJsonResponse } from '../api.js';
import { Icon } from '../components.js';

const MATERIAL_UI_ACCEPT = '.md,.markdown,.docx,.pdf';
const MATERIAL_UI_FORMAT = { markdown: 'Markdown', docx: 'DOCX', pdf: 'PDF' };

function materialUiError(error, fallback) {
  const detail = error instanceof Error ? error.message : String(error || '');
  return detail ? `${fallback}：${detail}` : fallback;
}

function materialUiBytes(size) {
  const value = Number(size);
  if (!Number.isFinite(value) || value <= 0) return '';
  if (value >= 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(value >= 10 * 1024 * 1024 ? 0 : 1)} MB`;
  if (value >= 1024) return `${Math.max(1, Math.round(value / 1024))} KB`;
  return `${Math.round(value)} B`;
}

function materialUiMeta(material, t) {
  const bits = [MATERIAL_UI_FORMAT[material.format] || material.format || ''];
  if (Number.isFinite(Number(material.unitCount))) bits.push(t('materialsUnitTotal', { count: material.unitCount }));
  if (material.format === 'pdf' && Number.isFinite(Number(material.pageCount))) bits.push(t('materialsPageTotal', { count: material.pageCount }));
  const bytes = materialUiBytes(material.size);
  if (bytes) bits.push(bytes);
  return bits.filter(Boolean).join(' · ');
}

function materialUiChapters(outline) {
  const entries = Array.isArray(outline) ? outline : [];
  return entries.filter((entry) => (
    entry
    && entry.kind === 'heading'
    && entry.available !== false
    && Number.isInteger(entry.from)
    && Number.isInteger(entry.to)
    && entry.from <= entry.to
  ));
}

function materialUiNumber(value) {
  if (value === '' || value === null || value === undefined) return null;
  const number = Number(value);
  return Number.isInteger(number) ? number : Number.NaN;
}

function materialUiBuildSelection(materials, chosen, t) {
  const items = [];
  for (const material of materials) {
    const range = chosen[material.id];
    if (!range) continue;
    if (material.format === 'pdf') {
      let from = materialUiNumber(range.pageFrom);
      let to = materialUiNumber(range.pageTo);
      if (Number.isNaN(from) || Number.isNaN(to)) throw new Error(t('materialsRangeInvalid'));
      if ((from !== null && from < 1) || (to !== null && to < 1)) throw new Error(t('materialsRangeInvalid'));
      if (Number.isFinite(Number(material.pageCount))) {
        if (from !== null && from > material.pageCount) throw new Error(t('materialsRangeInvalid'));
        if (to !== null && to > material.pageCount) throw new Error(t('materialsRangeInvalid'));
      }
      if (from !== null && to !== null && from > to) throw new Error(t('materialsRangeInvalid'));
      const item = { materialId: material.id };
      if (from !== null) item.pageFrom = from;
      if (to !== null) item.pageTo = to;
      items.push(item);
      continue;
    }
    if (range.unitMode === 'chapter') {
      const parts = String(range.chapterKey || '').split(':').map(Number);
      if (parts.length !== 2 || !Number.isInteger(parts[0]) || !Number.isInteger(parts[1]) || parts[0] > parts[1]) {
        throw new Error(t('materialsRangeInvalid'));
      }
      items.push({ materialId: material.id, from: parts[0], to: parts[1] });
      continue;
    }
    if (range.unitMode === 'custom') {
      const from = materialUiNumber(range.unitFrom);
      const to = materialUiNumber(range.unitTo);
      if (Number.isNaN(from) || Number.isNaN(to)) throw new Error(t('materialsRangeInvalid'));
      if (from === null && to === null) {
        items.push({ materialId: material.id });
        continue;
      }
      if (from === null || to === null || from < 1 || to < 1 || from > to) throw new Error(t('materialsRangeInvalid'));
      if (Number.isFinite(Number(material.unitCount)) && to > material.unitCount) throw new Error(t('materialsRangeInvalid'));
      items.push({ materialId: material.id, from: from - 1, to: to - 1 });
      continue;
    }
    items.push({ materialId: material.id });
  }
  if (!items.length) throw new Error(t('materialsSelectFirst'));
  return { items };
}

function materialUiDefaultRange() {
  return { pageFrom: '', pageTo: '', unitMode: 'all', chapterKey: '', unitFrom: '', unitTo: '' };
}

function materialFileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(reader.error || new Error('FileReader failed'));
    reader.readAsDataURL(file);
  });
}

/**
 * @param {{subject: string, current: object|null, t: Function, onClose: Function,
 *   onGenerate: (selection: {items: object[]}) => void}} props
 */
export function MaterialDrawer({ subject, current, t, onClose, onGenerate }) {
  const [materials, setMaterials] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [uploading, setUploading] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState('');
  const [error, setError] = React.useState('');
  const [notice, setNotice] = React.useState('');
  const [chosen, setChosen] = React.useState({});
  const [outlines, setOutlines] = React.useState({});
  const [outlineErrors, setOutlineErrors] = React.useState({});
  const fileRef = React.useRef(null);
  const requestRef = React.useRef(0);
  const mountedRef = React.useRef(true);

  React.useEffect(() => () => { mountedRef.current = false; }, []);

  const loadMaterials = React.useCallback(async () => {
    const ticket = ++requestRef.current;
    setLoading(true);
    try {
      const response = await fetch(`${MATERIAL_ROUTE}?subject=${encodeURIComponent(subject)}`, {
        headers: { accept: 'application/json' },
        credentials: 'same-origin',
      });
      const body = await readJsonResponse(response, t('materialsLoadFailed'));
      if (!response.ok || body?.ok === false) throw new Error(body?.error || t('materialsLoadFailed'));
      if (!mountedRef.current || ticket !== requestRef.current) return;
      const list = Array.isArray(body.materials) ? body.materials : [];
      setMaterials(list);
      setChosen((previous) => {
        const ids = new Set(list.map((item) => item.id));
        let changed = false;
        const next = {};
        for (const [id, range] of Object.entries(previous)) {
          if (ids.has(id)) next[id] = range;
          else changed = true;
        }
        return changed ? next : previous;
      });
    } catch (loadError) {
      if (mountedRef.current && ticket === requestRef.current) {
        setError(materialUiError(loadError, t('materialsLoadFailed')));
      }
    } finally {
      if (mountedRef.current && ticket === requestRef.current) setLoading(false);
    }
  }, [subject, t]);

  React.useEffect(() => {
    mountedRef.current = true;
    setError('');
    loadMaterials();
    return () => { mountedRef.current = false; };
  }, [loadMaterials]);

  const loadOutline = async (materialId) => {
    try {
      const response = await fetch(`${MATERIAL_ROUTE}?subject=${encodeURIComponent(subject)}&materialId=${encodeURIComponent(materialId)}`, {
        headers: { accept: 'application/json' },
        credentials: 'same-origin',
      });
      const body = await readJsonResponse(response, t('materialsLoadOutlineFailed'));
      if (!response.ok || body?.ok === false) throw new Error(body?.error || t('materialsLoadOutlineFailed'));
      if (!mountedRef.current) return;
      setOutlines((previous) => ({ ...previous, [materialId]: Array.isArray(body.outline) ? body.outline : [] }));
      setOutlineErrors((previous) => {
        if (!(materialId in previous)) return previous;
        const next = { ...previous };
        delete next[materialId];
        return next;
      });
    } catch (outlineError) {
      if (!mountedRef.current) return;
      setOutlineErrors((previous) => ({
        ...previous,
        [materialId]: materialUiError(outlineError, t('materialsLoadOutlineFailed')),
      }));
    }
  };

  const toggleMaterial = (material) => {
    setError('');
    setNotice('');
    const selecting = !chosen[material.id];
    setChosen((previous) => {
      if (previous[material.id]) {
        const next = { ...previous };
        delete next[material.id];
        return next;
      }
      return { ...previous, [material.id]: materialUiDefaultRange() };
    });
    if (selecting && material.format !== 'pdf' && !outlines[material.id] && !outlineErrors[material.id]) {
      loadOutline(material.id);
    }
  };

  const updateRange = (materialId, patch) => {
    setChosen((previous) => (
      previous[materialId] ? { ...previous, [materialId]: { ...previous[materialId], ...patch } } : previous
    ));
    setError('');
  };

  const uploadFile = async (event) => {
    const file = event.target.files && event.target.files[0];
    try { event.target.value = ''; } catch { /* some browsers lock the value */ }
    if (!file) return;
    setUploading(true);
    setError('');
    setNotice('');
    try {
      const data = await materialFileToBase64(file);
      const response = await fetch(MATERIAL_ROUTE, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ subject, name: file.name, data }),
      });
      const body = await readJsonResponse(response, t('materialsUploadFailed'));
      if (!response.ok || body?.ok === false) throw new Error(body?.error || t('materialsUploadFailed'));
      await loadMaterials();
      const uploaded = body?.material;
      if (!mountedRef.current) return;
      if (uploaded?.id) {
        setChosen((previous) => (previous[uploaded.id] ? previous : { ...previous, [uploaded.id]: materialUiDefaultRange() }));
        if (uploaded.format !== 'pdf' && !outlines[uploaded.id]) loadOutline(uploaded.id);
      }
      const name = uploaded?.name || file.name;
      setNotice(body?.duplicate ? t('materialsDuplicate', { name }) : t('materialsImported', { name }));
    } catch (uploadError) {
      if (mountedRef.current) setError(materialUiError(uploadError, t('materialsUploadFailed')));
    } finally {
      if (mountedRef.current) setUploading(false);
    }
  };

  const removeMaterial = async (material) => {
    if (deletingId) return;
    if (typeof window !== 'undefined' && typeof window.confirm === 'function'
      && !window.confirm(t('materialsDeleteConfirm', { name: material.name }))) return;
    setDeletingId(material.id);
    setError('');
    setNotice('');
    try {
      const query = `subject=${encodeURIComponent(subject)}&materialId=${encodeURIComponent(material.id)}`;
      const response = await fetch(`${MATERIAL_ROUTE}?${query}`, {
        method: 'DELETE',
        headers: { accept: 'application/json' },
        credentials: 'same-origin',
      });
      const body = await readJsonResponse(response, t('materialsDeleteFailed'));
      if (!response.ok || body?.ok === false) throw new Error(body?.error || t('materialsDeleteFailed'));
      if (!mountedRef.current) return;
      setMaterials((previous) => previous.filter((item) => item.id !== material.id));
      setChosen((previous) => {
        if (!(material.id in previous)) return previous;
        const next = { ...previous };
        delete next[material.id];
        return next;
      });
      setOutlines((previous) => {
        if (!(material.id in previous)) return previous;
        const next = { ...previous };
        delete next[material.id];
        return next;
      });
      setOutlineErrors((previous) => {
        if (!(material.id in previous)) return previous;
        const next = { ...previous };
        delete next[material.id];
        return next;
      });
      setNotice(t('materialsDeleted', { name: material.name }));
    } catch (deleteError) {
      if (mountedRef.current) setError(materialUiError(deleteError, t('materialsDeleteFailed')));
    } finally {
      if (mountedRef.current) setDeletingId('');
    }
  };

  const confirmGenerate = () => {
    setError('');
    setNotice('');
    try {
      onGenerate(materialUiBuildSelection(materials, chosen, t));
    } catch (selectionError) {
      setError(selectionError instanceof Error ? selectionError.message : String(selectionError));
    }
  };

  const renderRange = (material) => {
    const range = chosen[material.id];
    if (!range) return null;
    if (material.format === 'pdf') {
      const pageFrom = materialUiNumber(range.pageFrom);
      const pageTo = materialUiNumber(range.pageTo);
      const unboundedPages = pageFrom === null && pageTo === null;
      const pageCount = Number(material.pageCount);
      const coversWholePdf = pageCount > 0
        && (pageFrom === null || pageFrom === 1)
        && (pageTo === null || pageTo === pageCount);
      return h('div', { className: 'dlc-materialRange' },
        h('div', { className: 'dlc-materialRangeFields' },
          h('label', { className: 'dlc-materialField' },
            h('span', null, t('materialsPageFrom')),
            h('input', {
              type: 'number', min: 1, max: Number(material.pageCount) > 0 ? material.pageCount : undefined,
              value: range.pageFrom, placeholder: '1', inputMode: 'numeric',
              onChange: (event) => updateRange(material.id, { pageFrom: event.target.value }),
            }),
          ),
          h('span', { className: 'dlc-materialRangeDash' }, '–'),
          h('label', { className: 'dlc-materialField' },
            h('span', null, t('materialsPageTo')),
            h('input', {
              type: 'number', min: 1, max: Number(material.pageCount) > 0 ? material.pageCount : undefined,
              value: range.pageTo, placeholder: String(material.pageCount || ''), inputMode: 'numeric',
              onChange: (event) => updateRange(material.id, { pageTo: event.target.value }),
            }),
          ),
        ),
        h('p', { className: 'dlc-materialRangeHint' }, t('materialsPageRangeHint')),
        coversWholePdf
          ? h('p', { className: 'dlc-materialRangeHint is-warning' }, t('materialsUnboundedPagesWarning', { count: pageCount }))
          : null,
      );
    }
    const outline = outlines[material.id];
    const chapters = materialUiChapters(outline);
    const outlineError = outlineErrors[material.id];
    const citableCount = Number(material.citableCount) || Number(material.unitCount) || 0;
    const totalUnits = Number(material.unitCount) || citableCount;
    const unitFrom = materialUiNumber(range.unitFrom);
    const unitTo = materialUiNumber(range.unitTo);
    const chapterParts = String(range.chapterKey || '').split(':').map(Number);
    const coversWholeDocument = range.unitMode === 'all'
      || (range.unitMode === 'custom' && totalUnits > 0 && (
        (unitFrom === null && unitTo === null)
        || (unitFrom === 1 && unitTo === totalUnits)
      ))
      || (range.unitMode === 'chapter' && citableCount > 0
        && chapterParts[0] === 0 && chapterParts[1] >= totalUnits - 1);
    const selectValue = range.unitMode === 'custom' ? '__custom' : range.unitMode === 'chapter' ? range.chapterKey : '';
    const chapterOptions = chapters.map((entry) => {
      const value = `${entry.from}:${entry.to}`;
      return h('option', { key: value, value }, t('materialsChapterOption', {
        label: entry.label || t('materialsUntitledChapter'),
        from: entry.from + 1,
        to: entry.to + 1,
      }));
    });
    return h('div', { className: 'dlc-materialRange' },
      h('label', { className: 'dlc-materialField dlc-materialFieldWide' },
        h('span', null, t('materialsChapterLabel')),
        h('select', {
          value: selectValue,
          disabled: !outline && !outlineError,
          onChange: (event) => {
            const value = event.target.value;
            if (value === '__custom') updateRange(material.id, { unitMode: 'custom', chapterKey: '' });
            else if (value === '') updateRange(material.id, { unitMode: 'all', chapterKey: '' });
            else updateRange(material.id, { unitMode: 'chapter', chapterKey: value });
          },
        },
          h('option', { value: '' }, t('materialsAllUnits')),
          ...chapterOptions,
          h('option', { value: '__custom' }, t('materialsCustomUnits')),
        ),
      ),
      !outline && !outlineError ? h('p', { className: 'dlc-materialRangeHint' }, t('materialsLoadingOutline')) : null,
      outlineError ? h('p', { className: 'dlc-materialRangeHint is-error' }, outlineError) : null,
      outline && !chapters.length ? h('p', { className: 'dlc-materialRangeHint' }, t('materialsNoChapters')) : null,
      coversWholeDocument && citableCount > 0
        ? h('p', { className: 'dlc-materialRangeHint is-warning' }, t('materialsAllRangeWarning', { count: citableCount }))
        : null,
      range.unitMode === 'custom' ? h('div', { className: 'dlc-materialRangeFields' },
        h('label', { className: 'dlc-materialField' },
          h('span', null, t('materialsFromUnit')),
          h('input', {
            type: 'number', min: 1, max: Number(material.unitCount) > 0 ? material.unitCount : undefined,
            value: range.unitFrom, placeholder: '1', inputMode: 'numeric',
            onChange: (event) => updateRange(material.id, { unitFrom: event.target.value }),
          }),
        ),
        h('span', { className: 'dlc-materialRangeDash' }, '–'),
        h('label', { className: 'dlc-materialField' },
          h('span', null, t('materialsToUnit')),
          h('input', {
            type: 'number', min: 1, max: Number(material.unitCount) > 0 ? material.unitCount : undefined,
            value: range.unitTo, placeholder: String(material.unitCount || ''), inputMode: 'numeric',
            onChange: (event) => updateRange(material.id, { unitTo: event.target.value }),
          }),
        ),
      ) : null,
    );
  };

  const selectedCount = Object.keys(chosen).length;
  const busy = uploading || Boolean(deletingId);

  return h('div', {
    className: 'dlc-materialBackdrop',
    onMouseDown: (event) => { if (event.target === event.currentTarget) onClose(); },
  },
    h('aside', {
      className: 'dlc-materialDrawer',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': t('materialsTitle'),
      onMouseDown: (event) => event.stopPropagation(),
    },
      h('header', { className: 'dlc-materialDrawerHead' },
        h('div', null,
          h('span', { className: 'dlc-materialKicker' }, t('materialsKicker')),
          h('h2', null, t('materialsTitle')),
          h('p', null, t('materialsLead', { title: current?.title || '' })),
        ),
        h('button', {
          className: 'dlc-askClose',
          type: 'button',
          onClick: onClose,
          'aria-label': t('close'),
          autoFocus: true,
        }, h(Icon, { name: 'close', size: 16 })),
      ),
      h('div', { className: 'dlc-materialDrawerBody' },
        h('div', { className: 'dlc-materialUploadRow' },
          h('button', {
            className: 'dlc-button dlc-secondary dlc-materialUploadBtn',
            type: 'button',
            disabled: uploading,
            onClick: () => fileRef.current?.click(),
          }, h(Icon, { name: uploading ? 'clock' : 'plus', size: 16 }), uploading ? t('materialsUploading') : t('materialsUpload')),
          h('input', {
            ref: fileRef,
            className: 'dlc-materialFile',
            type: 'file',
            accept: MATERIAL_UI_ACCEPT,
            tabIndex: -1,
            'aria-hidden': 'true',
            onChange: uploadFile,
          }),
          h('p', { className: 'dlc-materialUploadHint' }, t('materialsUploadHint')),
        ),
        h('p', { className: 'dlc-materialSelectHint' }, t('materialsSelectHint')),
        loading ? h('div', { className: 'dlc-materialLoading', role: 'status' }, h('span', { className: 'dlc-spinner' }), t('loading')) : null,
        !loading && !materials.length && !error ? h('div', { className: 'dlc-materialEmpty' },
          h(Icon, { name: 'folder', size: 26 }),
          h('p', null, t('materialsEmpty')),
        ) : null,
        ...materials.map((material) => {
          const range = chosen[material.id];
          const selected = Boolean(range);
          const inactive = material.citableCount === 0;
          const warning = Array.isArray(material.warnings) && material.warnings.length ? material.warnings.join('；') : '';
          return h('section', {
            key: material.id,
            className: `dlc-materialItem ${selected ? 'is-selected' : ''} ${inactive ? 'is-inactive' : ''}`,
          },
            h('div', { className: 'dlc-materialItemHead' },
              h('label', { className: 'dlc-materialCheck' },
                h('input', {
                  type: 'checkbox',
                  checked: selected,
                  disabled: busy || inactive,
                  onChange: () => toggleMaterial(material),
                  'aria-label': t('materialsSelectLabel', { name: material.name }),
                }),
              ),
              h('div', { className: 'dlc-materialItemText' },
                h('strong', { title: material.name }, material.name),
                h('span', { className: 'dlc-materialMeta' }, materialUiMeta(material, t)),
                warning ? h('span', { className: 'dlc-materialWarning' }, t('materialsWarnings', { text: warning })) : null,
                inactive ? h('span', { className: 'dlc-materialWarning' }, t('materialsNotCitable')) : null,
              ),
              h('button', {
                className: 'dlc-materialDelete',
                type: 'button',
                disabled: busy,
                onClick: () => removeMaterial(material),
                title: t('materialsDelete'),
                'aria-label': `${t('materialsDelete')} ${material.name}`,
              }, deletingId === material.id ? t('materialsDeleting') : t('materialsDelete')),
            ),
            selected ? renderRange(material) : null,
          );
        }),
        error ? h('p', { className: 'dlc-materialError', role: 'alert' }, error) : null,
        !error && notice ? h('p', { className: 'dlc-materialNotice', role: 'status' }, notice) : null,
        h('p', { className: 'dlc-materialManageHint' }, t('materialsManageHint')),
      ),
      h('footer', { className: 'dlc-materialDrawerFoot' },
        h('span', { className: 'dlc-materialFootCount' }, selectedCount > 0 ? t('materialsChosenCount', { count: selectedCount }) : t('materialsSelectFirst')),
        h('div', { className: 'dlc-materialFootActions' },
          h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: onClose }, t('materialsCancel')),
          h('button', {
            className: 'dlc-button dlc-primary',
            type: 'button',
            disabled: busy,
            onClick: confirmGenerate,
          }, h(Icon, { name: 'spark', size: 15 }), t('materialsGenerate')),
        ),
      ),
    ),
  );
}

const MATERIAL_CITATION_STATUS_KEYS = {
  verified: 'citationVerified',
  stale: 'citationStale',
  missing: 'citationMissing',
  invalid: 'citationInvalid',
};

function materialUiIsHttpUrl(value) {
  return typeof value === 'string' && /^https?:\/\//i.test(value.trim());
}

function materialUiCitationWhere(citation, t) {
  const bits = [];
  if (Number.isInteger(citation.page)) bits.push(t('materialCitePage', { page: citation.page }));
  if (citation.chapter) bits.push(citation.chapter);
  if (citation.unitLabel) bits.push(citation.unitLabel);
  return bits.join(' · ');
}

/**
 * In-class source panel. Web sources and material citations share the same
 * "where did this come from" place, but keep their own fields.
 */
export function SourcesPanel({ slide, t, onClose }) {
  const citations = Array.isArray(slide?.citations) ? slide.citations : [];
  const source = slide?.source && typeof slide.source === 'object' ? slide.source : null;
  const hasSource = Boolean(source && (source.title || source.url || source.note));
  const verifiedCount = citations.filter((citation) => citation.status === 'verified').length;
  const safeUrl = hasSource && materialUiIsHttpUrl(source.url) ? source.url.trim() : '';
  return h('aside', {
    className: 'dlc-materialSources',
    role: 'dialog',
    'aria-label': t('lectureSourcesTitle'),
  },
    h('header', { className: 'dlc-materialSourcesHead' },
      h('div', null,
        h('span', { className: 'dlc-materialKicker' }, t('lectureSourcesKicker')),
        h('h3', null, t('lectureSourcesTitle')),
      ),
      h('button', {
        className: 'dlc-askClose',
        type: 'button',
        onClick: onClose,
        'aria-label': t('close'),
      }, h(Icon, { name: 'close', size: 16 })),
    ),
    h('div', { className: 'dlc-materialSourcesBody' },
      citations.length ? h('p', { className: 'dlc-materialSourcesSummary' },
        t('lectureSourcesReview', { total: citations.length, verified: verifiedCount })) : null,
      ...citations.map((citation, citationIndex) => {
        const status = MATERIAL_CITATION_STATUS_KEYS[citation.status] ? citation.status : 'invalid';
        const where = materialUiCitationWhere(citation, t);
        return h('article', {
          key: `${citation.materialId || 'm'}:${citation.unitId || citationIndex}:${citationIndex}`,
          className: `dlc-citation is-${status}`,
        },
          h('div', { className: 'dlc-citationHead' },
            h('strong', null, citation.materialName || citation.materialTitle || citation.materialId || '—'),
            h('span', { className: `dlc-citationStatus is-${status}` }, t(MATERIAL_CITATION_STATUS_KEYS[status])),
          ),
          where ? h('p', { className: 'dlc-citationWhere' }, where) : null,
          h('blockquote', { className: 'dlc-citationQuote' }, citation.quote || ''),
          citation.status !== 'verified' && citation.statusReason
            ? h('p', { className: 'dlc-citationReason' }, citation.statusReason)
            : null,
        );
      }),
      hasSource ? h('article', { className: 'dlc-citation is-web' },
        h('div', { className: 'dlc-citationHead' },
          h('strong', null, source.title || t('lectureSourceWeb')),
        ),
        source.note ? h('p', { className: 'dlc-citationWhere' }, source.note) : null,
        safeUrl
          ? h('a', {
            className: 'dlc-citationLink',
            href: source.url.trim(),
            target: '_blank',
            rel: 'noopener noreferrer',
          }, source.url.trim())
          : null,
      ) : null,
    ),
  );
}
