/**
 * Knowledge Map page component and data hook.
 */

/* global React, h */

import {
  KNOWLEDGE_ROUTE,
  lastKnowledgeSurface,
  lastOverviewSurface,
} from '../api.js';
import { Icon, formatTime } from '../components.js';
import { isReviewCardDue } from './home.js';

export function useKnowledge() {
  const [state, setState] = React.useState(() => (
    lastKnowledgeSurface.data && lastKnowledgeSurface.subject === lastOverviewSurface.subject
      ? { data: lastKnowledgeSurface.data, loading: false, error: null }
      : { data: null, loading: false, error: null }
  ));
  const request = React.useRef(0);
  const load = React.useCallback(async (subject, quiet = false) => {
    if (!subject) return;
    const serial = ++request.current;
    if (!quiet) {
      setState((old) => (
        old.data && lastKnowledgeSurface.subject === subject
          ? { ...old, loading: true, error: null }
          : { data: null, loading: true, error: null }
      ));
    }
    try {
      const response = await fetch(`${KNOWLEDGE_ROUTE}?subject=${encodeURIComponent(subject)}`, {
        headers: { accept: 'application/json' }, credentials: 'same-origin',
      });
      const body = await response.json();
      if (!response.ok || !body.ok) throw new Error(body.error || `${response.status}`);
      if (serial === request.current) {
        lastKnowledgeSurface.subject = subject;
        lastKnowledgeSurface.data = body;
        setState({ data: body, loading: false, error: null });
      }
    } catch (error) {
      if (serial === request.current) setState((old) => ({ ...old, loading: false, error: error.message || String(error) }));
    }
  }, []);
  return { ...state, load };
}

export function KnowledgeMap({ data, overview, t, onProbe, onOpenLesson, onReviewPoint, dueOnly = false, onToggleDueOnly }) {
  const [selectedId, setSelectedId] = React.useState(null);
  const [statusFilter, setStatusFilter] = React.useState(() => (dueOnly ? 'due' : 'all'));
  const [searchQuery, setSearchQuery] = React.useState('');
  const [inspectorOpen, setInspectorOpen] = React.useState(true);
  const [collapsedStages, setCollapsedStages] = React.useState(() => new Set());
  const selectedRef = React.useRef(null);
  const canvasRef = React.useRef(null);
  React.useEffect(() => {
    setStatusFilter((current) => (dueOnly ? 'due' : (current === 'due' ? 'all' : current)));
  }, [dueOnly]);
  const effectiveFilter = dueOnly ? 'due' : statusFilter;
  const setFilter = (next) => {
    setStatusFilter(next);
    if (next === 'due' && !dueOnly && onToggleDueOnly) onToggleDueOnly();
    if (next !== 'due' && dueOnly && onToggleDueOnly) onToggleDueOnly();
  };
  const toggleStageCollapse = (stageId) => {
    setCollapsedStages((old) => {
      const next = new Set(old);
      if (next.has(stageId)) next.delete(stageId);
      else next.add(stageId);
      return next;
    });
  };
  const graph = data?.graph;
  const byId = React.useMemo(() => new Map((graph?.nodes || []).map((node) => [node.id, node])), [graph]);
  const overviewReviews = React.useMemo(() => {
    const map = new Map();
    for (const stage of overview?.plan?.stages || []) {
      for (const lesson of stage.lessons || []) {
        if (lesson?.review) map.set(lesson.id, lesson.review);
      }
    }
    return map;
  }, [overview?.plan]);
  const reviewInfo = React.useMemo(() => {
    const all = new Map();
    const due = new Map();
    const nowMs = Date.now();
    for (const node of graph?.nodes || []) {
      if (node.type !== 'point') continue;
      const card = node.review || overviewReviews.get(node.lessonId)?.[String(node.index)] || null;
      if (!card) continue;
      all.set(node.id, card);
      if (isReviewCardDue(card, nowMs)) {
        const dueMs = Date.parse(card.nextReviewAt);
        due.set(node.id, {
          card,
          overdueDays: Math.max(0, Math.floor((nowMs - dueMs) / 86400000)),
        });
      }
    }
    return { all, due };
  }, [graph, overviewReviews]);
  const dueMap = reviewInfo.due;
  const pointReviews = reviewInfo.all;
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filterCounts = React.useMemo(() => {
    const counts = { all: 0, todo: 0, learned: 0, verified: 0, due: 0 };
    for (const node of graph?.nodes || []) {
      if (node.type !== 'point') continue;
      counts.all += 1;
      if (node.status === 'todo') counts.todo += 1;
      else if (node.status === 'learned') counts.learned += 1;
      else if (node.status === 'verified') counts.verified += 1;
      if (dueMap.has(node.id) || node.status === 'needs-work') counts.due += 1;
    }
    return counts;
  }, [graph, dueMap]);
  const pointMatchesFilter = React.useCallback((lesson, pointIndex) => {
    const nodeId = `point:${lesson.id}:${pointIndex + 1}`;
    const node = byId.get(nodeId);
    const status = node?.status || (lesson.learnedPoints?.includes(pointIndex + 1) ? 'learned' : 'todo');
    if (effectiveFilter === 'due' && !dueMap.has(nodeId) && status !== 'needs-work') return false;
    if (effectiveFilter === 'todo' && status !== 'todo') return false;
    if (effectiveFilter === 'learned' && status !== 'learned') return false;
    if (effectiveFilter === 'verified' && status !== 'verified') return false;
    if (normalizedQuery) {
      const text = String(lesson.points?.[pointIndex] || '').toLowerCase();
      const lessonTitleText = String(lesson.title || '').toLowerCase();
      if (!text.includes(normalizedQuery) && !lessonTitleText.includes(normalizedQuery)) return false;
    }
    return true;
  }, [byId, dueMap, effectiveFilter, normalizedQuery]);
  const visibleStages = React.useMemo(() => {
    const stages = overview?.plan?.stages || [];
    if (effectiveFilter === 'all' && !normalizedQuery) return stages;
    const filtered = [];
    for (const stage of stages) {
      const lessons = [];
      for (const lesson of stage.lessons || []) {
        const matchedIndices = [];
        (lesson.points || []).forEach((_, pointIndex) => {
          if (pointMatchesFilter(lesson, pointIndex)) matchedIndices.push(pointIndex);
        });
        if (matchedIndices.length > 0) lessons.push({ ...lesson, _dueIndices: matchedIndices });
        else if (lesson.points.length === 0 && effectiveFilter === 'all' && (!normalizedQuery || String(lesson.title || '').toLowerCase().includes(normalizedQuery))) {
          lessons.push(lesson);
        }
      }
      if (lessons.length > 0) filtered.push({ ...stage, lessons });
    }
    return filtered;
  }, [overview?.plan?.stages, effectiveFilter, normalizedQuery, pointMatchesFilter]);
  const fallback = React.useMemo(() => {
    if (!graph) return null;
    const currentId = overview?.current?.lesson?.id;
    const points = graph.nodes.filter((node) => node.type === 'point');
    if (effectiveFilter === 'due') {
      return points.find((node) => (dueMap.has(node.id) || node.status === 'needs-work') && node.lessonId === currentId)
        || points.find((node) => dueMap.has(node.id) || node.status === 'needs-work')
        || null;
    }
    return points.find((node) => node.lessonId === currentId && node.status === 'todo')
      || points.find((node) => node.lessonId === currentId)
      || points.find((node) => node.status === 'todo')
      || points[0]
      || null;
  }, [graph, overview?.current?.lesson?.id, effectiveFilter, dueMap]);
  const picked = selectedId ? byId.get(selectedId) : null;
  const pickedVisible = picked && (effectiveFilter === 'all' && !normalizedQuery ? true : (
    picked.type === 'point'
      ? visibleStages.some((stage) => stage.lessons.some((lesson) => lesson.id === picked.lessonId && (!Array.isArray(lesson._dueIndices) || lesson._dueIndices.includes(picked.index - 1))))
      : visibleStages.some((stage) => stage.lessons.some((lesson) => `lesson:${lesson.id}` === picked.id))
  ));
  const selected = pickedVisible ? picked : fallback;
  const owner = selected?.lessonId ? byId.get(`lesson:${selected.lessonId}`) : null;
  React.useEffect(() => {
    const canvas = canvasRef.current;
    const node = selectedRef.current;
    if (!canvas || !node) return;
    const canvasRect = canvas.getBoundingClientRect();
    const nodeRect = node.getBoundingClientRect();
    const delta = nodeRect.left - canvasRect.left - (canvas.clientWidth - nodeRect.width) / 2;
    canvas.scrollLeft = Math.max(0, canvas.scrollLeft + delta);
  }, [selected?.id]);
  const baseline = data?.baseline ?? overview?.plan?.goal?.baseline ?? null;
  const statusText = {
    learned: t('mapStatusLearned'), verified: t('mapStatusVerified'), 'needs-work': t('mapNeedsWork'), todo: t('todo'),
  };
  if (!graph) {
    return h('section', { className: 'dlc-card dlc-mapEmpty' },
      h('div', { className: 'dlc-emptyIcon' }, h(Icon, { name: 'map', size: 30 })),
      h('h2', null, t('knowledgeEmpty')),
      h('p', null, t('mapDetailHint')),
    );
  }
  const summary = graph.summary;
  const missingPoints = (overview?.plan?.stages || [])
    .reduce((total, stage) => total + stage.lessons.filter((lesson) => lesson.points.length === 0).length, 0);
  const stat = (label, value, tone) => h('div', { className: `dlc-mapStat ${tone ? `is-${tone}` : ''}` },
    h('strong', null, value), h('span', null, label));
  const evidence = owner?.evidence;
  const selectedReview = selected?.type === 'point' ? pointReviews.get(selected.id) || null : null;
  const selectedDue = selected?.type === 'point' ? dueMap.get(selected.id) || null : null;
  const selectedMastery = selectedReview?.mastery == null ? null : Math.max(0, Math.min(100, Math.round(selectedReview.mastery * 100)));
  return h('div', { className: 'dlc-mapView' },
    h('section', { className: 'dlc-card dlc-mapHero' },
      h('div', null,
        h('div', { className: 'dlc-eyebrow' }, h('span', { className: 'dlc-statusDot' }), t('knowledgeTitle'),
          h('span', { className: 'dlc-separator' }, '·'), t('planRevision', { revision: data.revision })),
        h('h2', null, data.title || overview?.plan?.title),
        h('p', { className: 'dlc-mapIntro' }, t('knowledgeIntro')),
        h('div', { className: 'dlc-mapStats' },
          stat(t('mapLessons'), `${summary.doneLessons}/${summary.lessons}`),
          stat(t('mapPoints'), summary.points),
          stat(t('mapLearned'), summary.learned, 'ok'),
          stat(t('mapVerified'), summary.verified, 'brand'),
          summary.needsWork ? stat(t('mapNeedsWork'), summary.needsWork, 'warn') : null,
          dueMap.size ? stat(t('mapDueReview'), dueMap.size, 'warn') : null,
        ),
        h('div', { className: 'dlc-mapFilterBar' },
          h('div', { className: 'dlc-mapFilterPills', role: 'group', 'aria-label': t('mapFilterDueOnly') },
            ...[
              { id: 'all', label: t('mapFilterAll'), count: filterCounts.all },
              { id: 'todo', label: t('mapFilterTodo'), count: filterCounts.todo },
              { id: 'learned', label: t('mapFilterLearned'), count: filterCounts.learned },
              { id: 'verified', label: t('mapFilterVerified'), count: filterCounts.verified },
              { id: 'due', label: t('mapFilterNeeds'), count: filterCounts.due },
            ].map((pill) => h('button', {
              key: pill.id,
              type: 'button',
              className: `dlc-mapFilterBtn ${effectiveFilter === pill.id ? 'is-active' : ''}`,
              'aria-pressed': effectiveFilter === pill.id,
              onClick: () => setFilter(pill.id),
            },
              h('span', null, pill.label),
              h('em', null, String(pill.count)),
            )),
          ),
          h('div', { className: 'dlc-mapToolbarTools' },
            h('label', { className: 'dlc-mapSearch' },
              h(Icon, { name: 'search', size: 14 }),
              h('input', {
                type: 'search',
                value: searchQuery,
                placeholder: t('mapSearchPlaceholder'),
                'aria-label': t('mapSearchPlaceholder'),
                onChange: (event) => setSearchQuery(event.target.value),
              }),
            ),
            h('button', {
              type: 'button',
              className: `dlc-mapInspectorToggle${inspectorOpen ? ' is-open' : ''}`,
              'aria-pressed': inspectorOpen,
              onClick: () => setInspectorOpen((open) => !open),
            }, h(Icon, { name: 'sidebar', size: 14 }), h('span', null, inspectorOpen ? t('mapInspectorHide') : t('mapInspectorShow'))),
          ),
        ),
        h('div', { className: 'dlc-mapLegend', role: 'note', 'aria-label': t('mapLegendLabel') },
          h('span', { className: 'dlc-mapLegendLabel' }, t('mapLegendLabel')),
          h('span', { className: 'dlc-mapLegendItem' }, h('i', { className: 'is-learned' }), t('mapLegendLearned')),
          h('span', { className: 'dlc-mapLegendItem' }, h('i', { className: 'is-verified' }), t('mapLegendVerified')),
          h('span', { className: 'dlc-mapLegendItem' }, h('i', { className: 'is-due' }), t('mapLegendDue')),
          h('span', { className: 'dlc-mapLegendItem' }, h('i', { className: 'is-todo' }), t('mapLegendTodo')),
          h('p', { className: 'dlc-mapLegendNote' }, t('mapLegendNote')),
        ),
      ),
      h('div', { className: `dlc-mapBaseline ${baseline ? '' : 'is-missing'}` },
        h(Icon, { name: baseline ? 'check' : 'help', size: 17 }),
        h('div', null,
          h('strong', null, t('baseline')),
          h('p', null, baseline
            ? baseline.skipped ? t('baselineSkipped') : baseline.summary
            : t('baselineMissing')),
          baseline && (baseline.held?.length || baseline.gaps?.length) ? h('div', { className: 'dlc-baselineTags' },
            ...(baseline.held || []).slice(0, 3).map((item, index) => h('span', { key: `held-${index}`, className: 'is-ok' }, `${t('baselineHeld')} · ${item}`)),
            ...(baseline.gaps || []).slice(0, 3).map((item, index) => h('span', { key: `gap-${index}`, className: 'is-warn' }, `${t('baselineGaps')} · ${item}`)),
          ) : null,
        ),
        !baseline || baseline.skipped ? h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: onProbe, title: t('probeHint') },
          h(Icon, { name: 'help', size: 15 }), t('probeCta')) : null,
      ),
    ),
    missingPoints ? h('p', { className: 'dlc-mapNote' }, t('mapMissingPoints', { count: missingPoints })) : null,
    h('div', { className: `dlc-mapBody${inspectorOpen ? '' : ' is-inspector-hidden'}` },
      h('div', { className: 'dlc-mapCanvas', ref: canvasRef },
        (effectiveFilter !== 'all' || normalizedQuery) && visibleStages.length === 0
          ? h('div', { className: 'dlc-mapFilterEmpty' },
            h('p', null, t('reviewNone')),
            h('button', {
              className: 'dlc-button dlc-secondary',
              type: 'button',
              onClick: () => { setSearchQuery(''); setFilter('all'); },
            }, t('mapShowAllNodes')),
          )
          : visibleStages.map((stage, stageIndex) => {
            const done = stage.lessons.filter((lesson) => lesson.status === 'done').length;
            const collapsed = collapsedStages.has(stage.id);
            return h('section', { className: `dlc-mapStage${collapsed ? ' is-collapsed' : ''}`, key: stage.id },
              h('button', {
                type: 'button',
                className: 'dlc-mapStageHead dlc-mapStageToggle',
                onClick: () => toggleStageCollapse(stage.id),
                'aria-expanded': collapsed ? 'false' : 'true',
                title: t('mapStageToggle'),
              },
                h('span', null, `${String(stageIndex + 1).padStart(2, '0')}`),
                h('div', null, h('strong', null, stage.title), h('small', null, t('lessonCount', { done, total: stage.lessons.length }))),
                h(Icon, { name: 'chevron', size: 14, className: 'dlc-mapStageChev' }),
              ),
              !collapsed ? h('div', { className: 'dlc-mapStageBody' }, ...stage.lessons.map((lesson) => {
                const lessonNode = byId.get(`lesson:${lesson.id}`);
                const pointIndices = Array.isArray(lesson._dueIndices)
                  ? lesson._dueIndices
                  : lesson.points.map((_, pointIndex) => pointIndex);
                return h('article', { className: `dlc-mapLesson is-${lesson.status}`, key: lesson.id },
                  h('button', {
                    className: `dlc-mapLessonHead ${selected?.id === lessonNode?.id ? 'is-selected' : ''}`,
                    type: 'button', onClick: () => { setSelectedId(lessonNode?.id); setInspectorOpen(true); },
                  },
                    h('span', { className: 'dlc-lessonId' }, lesson.id),
                    h('span', { className: `dlc-lessonStatus is-${lesson.status}` }, t(lesson.status)),
                    h('strong', null, lesson.title),
                  ),
                  lesson.points.length === 0 ? h('button', {
                    className: 'dlc-mapNoPoints', type: 'button', onClick: () => { setSelectedId(lessonNode?.id); setInspectorOpen(true); },
                  }, t('mapNoPoints'))
                    : h('div', { className: 'dlc-mapPoints' }, ...pointIndices.map((pointIndex) => {
                      const point = lesson.points[pointIndex];
                      const node = byId.get(`point:${lesson.id}:${pointIndex + 1}`);
                      const status = node?.status || (lesson.learnedPoints.includes(pointIndex + 1) ? 'learned' : 'todo');
                      const dueInfo = node ? dueMap.get(node.id) : null;
                      return h('button', {
                        className: `dlc-mapPoint is-${status} ${dueInfo ? 'is-due' : ''} ${selected?.id === node?.id ? 'is-selected' : ''}`,
                        type: 'button', key: pointIndex, ref: selected?.id === node?.id ? selectedRef : null,
                        onClick: () => { setSelectedId(node?.id); setInspectorOpen(true); }, title: point,
                      },
                        h('span', { className: 'dlc-pointDot' }, status === 'todo' ? pointIndex + 1 : h(Icon, { name: status === 'needs-work' ? 'clock' : 'check', size: 11 })),
                        h('span', { className: 'dlc-mapPointLabel' }, point),
                        dueInfo ? h('span', { className: 'dlc-mapPointFlag is-due' }, dueInfo.overdueDays > 0 ? t('reviewOverdue', { d: dueInfo.overdueDays }) : t('reviewDueToday'))
                          : status === 'needs-work' ? h('span', { className: 'dlc-mapPointFlag' }, statusText[status]) : null,
                      );
                    })),
                );
              })) : null,
            );
          }),
      ),
      h('aside', { className: 'dlc-mapDetail' },
        h('div', { className: 'dlc-cardHead' },
          h('h2', null, t('mapDetail')),
          selected ? h('span', { className: `dlc-mapBadge is-${selected.status || owner?.status || 'todo'}` },
            selected.type === 'point' ? statusText[selected.status] || t('todo') : t(owner?.status || 'todo')) : null,
        ),
        !selected ? h('div', { className: 'dlc-mapDetailEmpty' }, h(Icon, { name: 'route', size: 24 }), h('p', null, t('mapDetailHint')))
          : h(React.Fragment, null,
            h('span', { className: 'dlc-kicker' }, selected.type === 'point'
              ? t('mapPointOf', { id: selected.lessonId, index: selected.index, total: owner?.totalPoints || 0 })
              : t('mapLessonNode')),
            h('h3', { className: 'dlc-mapDetailTitle' }, selected.label),
            selected.type === 'point' ? h('p', { className: 'dlc-mapDetailLesson' }, selected.lessonTitle) : null,
            selected.type === 'point' ? h('div', { className: 'dlc-mapReview' },
              h('div', { className: 'dlc-mapReviewHead' },
                h('strong', null, t('mapDueReview')),
                selectedDue ? h('span', { className: `dlc-reviewDue ${selectedDue.overdueDays > 0 ? 'is-overdue' : ''}` },
                  selectedDue.overdueDays > 0 ? t('reviewOverdue', { d: selectedDue.overdueDays }) : t('reviewDueToday')) : null,
              ),
              selectedReview ? h(React.Fragment, null,
                h('span', null, selectedMastery == null
                  ? t('reviewMastery', { m: '—' })
                  : t('reviewMasteryShort', { m: selectedMastery })),
                h('span', null, t('reviewTimes', { n: selectedReview.reviewCount ?? 0 })),
                h('span', null, t('reviewNext', { at: formatTime(selectedReview.nextReviewAt) })),
              ) : h('span', { className: 'dlc-muted' }, t('reviewNone')),
            ) : null,
            h('div', { className: 'dlc-mapEvidence' },
              h('strong', null, t('mapEvidence')),
              evidence?.verify ? h('span', { className: evidence.verify.pass ? 'is-ok' : 'is-error' },
                t('mapVerifyEvidence', { result: evidence.verify.pass ? t('mapPassed') : t('mapFailed') }) + ` · ${formatTime(evidence.verify.at)}`) : null,
              evidence?.selfTest ? h('span', { className: evidence.selfTest.pass ? 'is-ok' : 'is-error' },
                t('mapSelfTestEvidence', { result: evidence.selfTest.pass ? t('mapPassed') : t('mapFailed') }) + ` · ${formatTime(evidence.selfTest.at)}`) : null,
              !evidence?.verify && !evidence?.selfTest ? h('span', { className: 'dlc-muted' }, t('mapNoEvidence')) : null,
              evidence?.staleVerify ? h('span', { className: 'is-warn' }, t('mapStaleEvidence')) : null,
            ),
            selected.type === 'lesson' && Array.isArray(selected.prerequisites) && selected.prerequisites.length > 0
              ? h('div', { className: 'dlc-mapPrereq' },
                h('strong', null, t('mapPrereqTitle')),
                selected.blocked ? h('p', { className: 'is-warn' }, t('mapBlocked')) : h('p', { className: 'is-ok' }, t('mapPrereqOk')),
                h('ul', null, ...selected.prerequisites.map((ref) => h('li', { key: ref.id, className: ref.satisfied ? 'is-ok' : 'is-warn' },
                  (
                    ref.external
                      ? `${ref.id} · ${t('mapPrereqExternal')}`
                      : `${ref.nodeLabel}${ref.missingPoints ? ` · ${t('mapPrereqPoints', { list: ref.missingPoints })}` : ''}`
                  ),
                  ref.satisfied ? ' ✓' : ' ✗'))),
              )
              : null,
            selectedDue && typeof onReviewPoint === 'function' ? h('button', {
              className: 'dlc-button dlc-primary dlc-mapGo',
              type: 'button',
              onClick: () => onReviewPoint({
                lessonId: selected.lessonId,
                lessonTitle: selected.lessonTitle,
                point: selected.index,
                pointLabel: selected.label,
              }),
            }, h(Icon, { name: 'arrow', size: 15 }), t('mapDueReview')) : null,
            h('button', { className: 'dlc-button dlc-secondary dlc-mapGo', type: 'button', onClick: () => onOpenLesson(selected.lessonId) },
              h(Icon, { name: 'arrow', size: 15 }), t('mapGoLesson')),
          ),
      ),
    ),
    h('p', { className: 'dlc-mapHint' }, t('mapHint')),
  );
}
