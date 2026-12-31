/**
 * Mistakes & Notes page component and log formatting helpers.
 */

/* global React, h */

import { Icon, lessonTitle, shortDate } from '../components.js';
import { lessonMark, nextLearningPoint } from './home.js';
import { PANEL_LOG_ROUTE } from '../api.js';

export function logTitle(entry, t) {
  if (entry.event === 'lesson_progress') return t('pointLearned');
  if (entry.event === 'probe') return t('baseline');
  return t(entry.event === 'mistake' || entry.kind === 'mistake' ? 'mistake' : (entry.kind || entry.event || 'logFallback'));
}

export function logText(entry, t) {
  return entry.text || entry.summary || entry.covered || logTitle(entry, t);
}

export function richLogText(value) {
  return String(value || '').split(/(`[^`\n]+`)/g).filter(Boolean).map((part, index) =>
    part.startsWith('`') && part.endsWith('`')
      ? h('code', { key: index }, part.slice(1, -1))
      : h(React.Fragment, { key: index }, part));
}

export function LearningNotes({ data, t, onContinue, onNavigate, onRefresh }) {
  const plan = data.plan;
  const current = data.current?.lesson;
  const baseline = plan.goal?.baseline || {};
  const gaps = baseline.gaps || [];
  const held = baseline.held || [];
  // Baseline gaps also list lessons that have not been taught yet. Only the
  // first two are current review topics; the rest belong to the plan.
  const reviewGaps = gaps.slice(0, 2);
  const next = nextLearningPoint(current);
  const currentPoint = current && next.index >= 0 ? next.index + 1 : null;
  const principleTitle = String(t('principleTitle') || '');
  const principleComma = principleTitle.search(/[，,]/);
  const [captureExpanded, setCaptureExpanded] = React.useState(false);
  const [captureKind, setCaptureKind] = React.useState('note');
  const [captureText, setCaptureText] = React.useState('');
  const [captureBusy, setCaptureBusy] = React.useState(false);
  const [captureNotice, setCaptureNotice] = React.useState('');
  const [captureError, setCaptureError] = React.useState('');
  const [mistakeFilter, setMistakeFilter] = React.useState('all');
  const [expandAllEvidence, setExpandAllEvidence] = React.useState(false);
  const [journalLimit, setJournalLimit] = React.useState(6);
  const captureInputRef = React.useRef(null);
  const captureBarRef = React.useRef(null);
  const expandCapture = () => {
    if (captureExpanded) return;
    setCaptureExpanded(true);
    setTimeout(() => captureInputRef.current?.focus(), 40);
  };
  const collapseCapture = () => {
    setCaptureExpanded(false);
    setTimeout(() => captureBarRef.current?.focus(), 40);
  };
  const submitCapture = async (event) => {
    if (event && event.preventDefault) event.preventDefault();
    const text = captureText.trim();
    if (!text) { setCaptureError(t('quickLogEmpty')); return; }
    if (captureBusy) return;
    setCaptureBusy(true);
    setCaptureError('');
    setCaptureNotice('');
    try {
      const response = await fetch(PANEL_LOG_ROUTE, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({
          subject: data.subject,
          kind: captureKind,
          text,
          ...(current?.id ? { lessonId: current.id } : {}),
          ...(captureKind === 'mistake' && currentPoint ? { points: [currentPoint] } : {}),
        }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok || !body.ok) throw new Error(body.error || `${response.status}`);
      setCaptureText('');
      setCaptureNotice(t('quickLogSaved'));
      if (onRefresh) await onRefresh();
    } catch (failure) {
      setCaptureError(failure?.message || String(failure));
    } finally {
      setCaptureBusy(false);
    }
  };
  const journal = data.journal || data.recent || [];
  const allMistakes = (Array.isArray(data.mistakes)
    ? data.mistakes
    : journal.filter((entry) => entry.event === 'mistake' || entry.kind === 'mistake')).slice().reverse();
  const mistakeTypesPresent = Array.from(new Set(allMistakes.map((item) => item.errorType).filter(Boolean)));
  const mistakes = mistakeFilter === 'all'
    ? allMistakes
    : allMistakes.filter((item) => item.errorType === mistakeFilter);
  const allNotes = journal.filter((entry) => entry.event !== 'mistake' && entry.kind !== 'mistake' && (entry.text || entry.summary || entry.covered)).slice().reverse();
  const notes = allNotes.slice(0, journalLimit);
  const mistakeTypeLabel = (type) => t({
    concept: 'errorTypeConcept', method: 'errorTypeMethod', practice: 'errorTypePractice',
    attention: 'errorTypeAttention', environment: 'errorTypeEnvironment',
  }[type] || 'mistake');
  return h('div', { className: 'dlc-page dlc-notesPage' },
    h('section', { className: 'dlc-pageHeading dlc-notesHeading' },
      h('div', null, h('div', { className: 'dlc-overline' }, `REVIEW & NOTES / ${lessonMark(data.subject)}`),
        h('h1', null, t('notesNav')), h('p', null, t('notesIntro'))),
      h('aside', { className: 'dlc-notesCurrent' }, h('span', null, t('currentLearning')),
        h('strong', null, current ? `${current.id} · ${current.title}` : t('completedRoute')),
        current ? h('p', null, t('pointsCompleted', { done: next.done, total: next.points.length })) : null,
        h('button', { className: 'dlc-inlineLink', type: 'button', onClick: () => onNavigate('panel') }, current ? t('viewCurrent') : t('homeNav'), h(Icon, { name: 'arrow', size: 12 }))),
    ),
    h('section', {
      className: `dlc-quickLog${captureExpanded ? ' is-expanded' : ' is-collapsed'}`,
      'aria-labelledby': 'dlc-quicklog-title',
      onKeyDown: (event) => {
        if (captureExpanded && event.key === 'Escape') {
          event.preventDefault();
          collapseCapture();
        }
      },
    },
      h('div', {
        ref: captureBarRef,
        className: 'dlc-quickLogBar',
        onClick: expandCapture,
        role: captureExpanded ? undefined : 'button',
        tabIndex: captureExpanded ? undefined : 0,
        'aria-expanded': captureExpanded ? 'true' : 'false',
        'aria-controls': 'dlc-quickLogDrawer',
        onKeyDown: captureExpanded ? undefined : (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            expandCapture();
          }
        },
      },
        h('span', { className: 'dlc-quickLogPlus', 'aria-hidden': true }, h(Icon, { name: 'plus', size: 14 })),
        !captureExpanded
          ? h('span', { className: 'dlc-quickLogBarPrompt' }, t('quickLogExpandPlaceholder'))
          : h('strong', { id: 'dlc-quicklog-title', className: 'dlc-quickLogBarTitle' }, t('noteRecordingTitle')),
        captureExpanded
          ? h('button', {
            type: 'button',
            className: 'dlc-ghostButton dlc-quickLogCollapse',
            onClick: (event) => { event.stopPropagation(); collapseCapture(); },
          }, t('quickLogCollapse'))
          : h('span', { className: 'dlc-quickLogBarPill' }, `${t('quickLogNote')} / ${t('quickLogMistake')}`),
      ),
      h('div', { className: 'dlc-quickLogDrawer', id: 'dlc-quickLogDrawer', 'aria-hidden': captureExpanded ? 'false' : 'true' },
        h('div', { className: 'dlc-quickLogDrawerInner' },
          h('aside', { className: 'dlc-recordHint', role: 'note' },
            h(Icon, { name: 'help', size: 15 }),
            h('div', null, h('strong', { id: captureExpanded ? undefined : 'dlc-quicklog-title' }, t('noteRecordingTitle')), h('p', null, t('noteRecordingHint'))),
          ),
          h('form', { className: 'dlc-quickLogForm', onSubmit: submitCapture },
            h('div', { className: 'dlc-quickLogTop' },
              h('div', { className: 'dlc-quickLogKinds', role: 'group', 'aria-label': t('quickLogTitle') },
                h('button', { type: 'button', className: captureKind === 'note' ? 'is-active' : '', 'aria-pressed': captureKind === 'note', onClick: () => setCaptureKind('note') }, t('quickLogNote')),
                h('button', { type: 'button', className: captureKind === 'mistake' ? 'is-active' : '', 'aria-pressed': captureKind === 'mistake', onClick: () => setCaptureKind('mistake') }, t('quickLogMistake')),
              ),
              h('span', { className: 'dlc-quickLogMeta' },
                current
                  ? t(currentPoint ? 'quickLogCurrent' : 'quickLogLessonOnly', { lesson: current.id, index: String(currentPoint ?? '') })
                  : t('quickLogNoLesson')),
            ),
            h('textarea', {
              ref: captureInputRef,
              className: 'dlc-quickLogInput', rows: 3, value: captureText,
              placeholder: t('quickLogPlaceholder'), 'aria-label': t('quickLogPlaceholder'),
              maxLength: 4000, disabled: captureBusy,
              onChange: (event) => { setCaptureText(event.target.value); if (captureError) setCaptureError(''); if (captureNotice) setCaptureNotice(''); },
            }),
            h('div', { className: 'dlc-quickLogActions' },
              h('button', { className: 'dlc-button dlc-primary', type: 'submit', disabled: captureBusy }, captureBusy ? t('quickLogSaving') : t('quickLogSubmit')),
              captureNotice ? h('p', { className: 'dlc-quickLogNotice', role: 'status' }, captureNotice) : null,
              captureError ? h('p', { className: 'dlc-quickLogError', role: 'alert' }, t('quickLogFailed', { error: captureError })) : null,
            ),
          ),
        ),
      ),
    ),
    h('div', { className: 'dlc-notesFocus' },
      h('section', { className: 'dlc-reviewSection', 'aria-labelledby': 'dlc-review-title' },
        h('div', { className: 'dlc-sectionHeading' }, h('h2', { id: 'dlc-review-title' }, t('mapNeedsWork')), h('span', null, h('em', null, t('reviewTopics', { count: reviewGaps.length })), ` · ${t('relatedCurrent')}`)),
        (reviewGaps.length || held.length)
          ? h('div', { className: `dlc-reviewGroups ${reviewGaps.length && held.length ? '' : 'is-single'}` },
            reviewGaps.length ? h('div', { className: 'dlc-reviewGroup' },
              h('div', { className: 'dlc-reviewGroupHead' }, h('small', null, t('gapLabel')), h('span', null, reviewGaps.length)),
              h('ul', { className: 'dlc-reviewListItems' },
                ...reviewGaps.map((gap, index) => h('li', { className: 'dlc-reviewGapCard', key: `gap-${index}-${gap}` },
                  h('span', { className: 'dlc-reviewNumber' }, String(index + 1).padStart(2, '0')),
                  h('p', null, gap),
                )),
              ),
            ) : null,
            held.length ? h('div', { className: 'dlc-reviewGroup is-held' },
              h('div', { className: 'dlc-reviewGroupHead' }, h('small', null, t('anchorLabel')), h('span', null, held.length)),
              h('ul', { className: 'dlc-reviewListItems' },
                ...held.map((anchor, index) => h('li', { className: 'dlc-reviewAnchorCard', key: `held-${index}-${anchor}` },
                  h('span', { className: 'dlc-reviewNumber' }, String(index + 1).padStart(2, '0')),
                  h('p', null, anchor),
                )),
              ),
            ) : null,
          )
          : h('p', { className: 'dlc-emptyCopy' }, t('noReview'))),
      h('aside', { className: 'dlc-principle' },
        h('span', { className: 'dlc-principleLabel' }, 'ONE RULE TO KEEP'),
        h('h2', null, principleComma >= 0
          ? h(React.Fragment, null, principleTitle.slice(0, principleComma + 1), h('br', null), principleTitle.slice(principleComma + 1).trim())
          : principleTitle),
        h('p', null, baseline.summary || t('principleIntro')),
        h('div', { className: 'dlc-principleRule' }, h('span', null, t('currentLearning')), h('strong', null, current?.id || t('completedRoute'))),
        h('div', { className: 'dlc-principleRule' }, h('span', null, t('planRhythm')), h('strong', null, plan.goal?.timeBudget || '—')),
        h('div', { className: 'dlc-principleNext' }, h('small', null, t('currentPoint')), h('strong', null, next.text || t('noNextPoint')),
          current ? h('button', { className: 'dlc-inlineLink', type: 'button', onClick: onContinue }, t('returnLesson'), h(Icon, { name: 'arrow', size: 12 })) : null)),
    ),
    h('div', { className: 'dlc-noteRecords' },
      h('section', { 'aria-labelledby': 'dlc-mistakes-title' },
        h('div', { className: 'dlc-sectionHeading' },
          h('h2', { id: 'dlc-mistakes-title' }, t('mistakeArchive')),
          h('div', { className: 'dlc-mistakeHeadTools' },
            h('span', null, t('mistakeCount', { count: mistakes.length })),
            allMistakes.some((entry) => entry.evidence && (entry.evidence.error || entry.evidence.answer || entry.evidence.reference))
              ? h('button', {
                type: 'button',
                className: 'dlc-inlineLink',
                onClick: () => setExpandAllEvidence((old) => !old),
              }, expandAllEvidence ? t('mistakeCollapseAll') : t('mistakeExpandAll'))
              : null,
          ),
        ),
        mistakeTypesPresent.length > 0 ? h('div', { className: 'dlc-mistakeFilters', role: 'group', 'aria-label': t('mistakeArchive') },
          h('button', { type: 'button', className: mistakeFilter === 'all' ? 'is-active' : '', onClick: () => setMistakeFilter('all') }, t('mistakeFilterAll')),
          ...mistakeTypesPresent.map((type) => h('button', {
            key: type,
            type: 'button',
            className: mistakeFilter === type ? 'is-active' : '',
            onClick: () => setMistakeFilter(type),
          }, mistakeTypeLabel(type))),
        ) : null,
        mistakes.length ? mistakes.map((entry, index) => h('article', { className: 'dlc-mistake', key: `${entry.ts}-${index}` },
          h('div', { className: 'dlc-entryMeta' }, h('i', null), h('time', { dateTime: entry.ts }, shortDate(entry.ts)), entry.lessonId ? h('b', null, entry.lessonId) : null, h('span', null, t('mistake')),
            entry.errorType ? h('span', { className: 'dlc-errorTag' }, mistakeTypeLabel(entry.errorType)) : null,
            Array.isArray(entry.points) && entry.points.length > 0 ? h('span', { className: 'dlc-mistakePoints' }, t('mistakePoints', { list: entry.points.join(',') })) : null),
          h('h3', null, entry.lessonId ? lessonTitle(plan, entry.lessonId) : t('mistake')),
          h('p', null, richLogText(logText(entry, t))),
          entry.evidence && (entry.evidence.error || entry.evidence.answer || entry.evidence.reference)
            ? h('details', { className: 'dlc-mistakeEvidence', open: expandAllEvidence || undefined, key: `${entry.ts}-${index}-${expandAllEvidence ? 'open' : 'auto'}` },
              h('summary', null, t('mistakeEvidence')),
              entry.evidence.error ? h('p', null, h('strong', null, '│ 错因 '), entry.evidence.error) : null,
              entry.evidence.answer ? h('p', null, h('strong', null, '│ 错误答 '), entry.evidence.answer) : null,
              entry.evidence.reference ? h('p', null, h('strong', null, `│ ${t('mistakeReference')} `), entry.evidence.reference) : null)
            : null)) : h('p', { className: 'dlc-emptyCopy' }, t('noMistakes'))),
      h('section', { 'aria-labelledby': 'dlc-journal-title' },
        h('div', { className: 'dlc-sectionHeading' }, h('h2', { id: 'dlc-journal-title' }, t('recentNotes')), h('span', null, `${lessonMark(data.subject)} · ${t('chronological')}`)),
        h('div', { className: 'dlc-journal' },
          notes.length ? notes.map((entry, index) => h('article', { className: 'dlc-journalEntry', key: `${entry.ts}-${index}` },
            h('time', { className: 'dlc-journalDate', dateTime: entry.ts }, shortDate(entry.ts, true)),
            h('span', { className: 'dlc-journalMark' }, h('i', null)),
            h('div', null, h('h3', null, logTitle(entry, t)), h('p', null, richLogText(logText(entry, t))), entry.lessonId ? h('span', { className: 'dlc-journalTag' }, `${entry.lessonId} · ${t('originalRecord')}`) : null))) : h('p', { className: 'dlc-emptyCopy' }, t('noJournal')),
          allNotes.length > notes.length ? h('div', { className: 'dlc-journalMore' },
            h('button', {
              type: 'button',
              className: 'dlc-ghostButton',
              onClick: () => setJournalLimit((limit) => limit + 6),
            }, t('journalLoadMore', { count: allNotes.length - notes.length })),
          ) : null,
        )),
    ),
    h('footer', { className: 'dlc-workspaceFooter' }, h('span', null, t('localRecords')), h('span', null, `${data.subject} · ${t('readOnly')}`)),
  );
}
