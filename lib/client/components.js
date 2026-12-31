/**
 * Shared UI primitives, cards, dialogs, and formatting helpers for the panel.
 */

/* global React, h */

export function Icon({ name, size = 18, className = '' }) {
  const paths = {
    book: ['M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5z', 'M20 5.5A2.5 2.5 0 0 0 17.5 3H13v16h4.5a2.5 2.5 0 0 1 2.5 2.5z'],
    refresh: ['M20 11a8 8 0 1 0-2.34 5.66', 'M20 4v7h-7'],
    arrow: ['M5 12h14', 'm14 7 5 5-5 5'],
    check: ['m5 12 4 4L19 6'],
    clock: ['M12 7v5l3 2', 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0'],
    close: ['m6 6 12 12', 'M18 6 6 18'],
    route: ['M6 5h12', 'M6 12h12', 'M6 19h12', 'M4 5h.01', 'M4 12h.01', 'M4 19h.01'],
    map: ['M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z', 'M9 4v14', 'M15 6v14'],
    play: ['m8 5 11 7-11 7z'], pause: ['M8 5v14', 'M16 5v14'], next: ['m5 5 8 7-8 7z', 'M19 5v14'],
    prev: ['m19 5-8 7 8 7z', 'M5 5v14'], volume: ['M11 5 6 9H3v6h3l5 4z', 'M15.5 8.5a5 5 0 0 1 0 7', 'M18.5 5.5a9 9 0 0 1 0 13'],
    download: ['M12 3v12', 'm7 10 5 5 5-5', 'M5 21h14'],
    copy: ['M9 9h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z', 'M5 15V5a2 2 0 0 1 2-2h10'],
    spark: ['M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z', 'M19 16l.7 2.1L22 19l-2.3.9L19 22l-.7-2.1L16 19l2.3-.9z'],
    help: ['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0', 'M9.4 9a2.8 2.8 0 1 1 4.5 2.3c-1 .7-1.9 1.3-1.9 2.7', 'M12 17.2h.01'],
    settings: ['M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1.08-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z'],
    folder: ['M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],
    chevron: ['m6 9 6 6 6-6'],
    plus: ['M12 5v14', 'M5 12h14'],
    minus: ['M5 12h14'],
    palette: ['M12 2a10 10 0 0 0 0 20c1.4 0 2.5-1.1 2.5-2.5 0-.6-.2-1.2-.6-1.6-.4-.4-.6-1-.6-1.6 0-1.4 1.1-2.5 2.5-2.5H18a4 4 0 0 0 4-4c0-4.4-4.5-7.8-10-7.8z', 'M7.5 11.5h.01', 'M10 7.5h.01', 'M14.5 7.5h.01', 'M17 11h.01'],
    search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'm20 20-4.35-4.35'],
    maximize: ['M8 3H5a2 2 0 0 0-2 2v3', 'M21 8V5a2 2 0 0 0-2-2h-3', 'M3 16v3a2 2 0 0 0 2 2h3', 'M16 21h3a2 2 0 0 0 2-2v-3'],
    minimize: ['M4 14h6v6', 'M20 10h-6V4', 'm14 10 7-7', 'm3 21 7-7'],
    sidebar: ['M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z', 'M9 4v16'],
  };
  return h('svg', {
    className: `dlc-icon ${className}`, width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
    stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
  }, ...(paths[name] || paths.book).map((d, index) => h('path', { d, key: index })));
}

/**
 * A select whose popup belongs to this panel.
 *
 * The native `<select>` popup is drawn by the operating system, so it cannot
 * follow the palette or the type scale: it arrives as a system-blue list on top
 * of a paper-white page. This component keeps the trigger and the menu on the
 * panel's own tokens, and pays for it with the keyboard handling that a native
 * control gets for free.
 *
 * @param {{label: string, value: string, options: {value: string, label: string}[],
 *   disabled?: boolean, onChange: (value: string) => void}} props
 */
export function Select({ label, value, options, disabled = false, onChange }) {
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef(null);
  const triggerRef = React.useRef(null);
  const itemRefs = React.useRef([]);
  const list = Array.isArray(options) ? options : [];
  const selectedIndex = Math.max(0, list.findIndex((item) => item.value === value));
  const selected = list[selectedIndex];

  React.useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!rootRef.current || rootRef.current.contains(event.target)) return;
      setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => document.removeEventListener('pointerdown', onPointerDown, true);
  }, [open]);

  React.useEffect(() => {
    if (open) itemRefs.current[selectedIndex]?.focus();
  }, [open, selectedIndex]);

  const close = (refocus) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };

  const onTriggerKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setOpen(true);
    } else if (event.key === 'Escape') {
      close(false);
    }
  };

  const onItemKeyDown = (event, index) => {
    const last = list.length - 1;
    let next = -1;
    if (event.key === 'ArrowDown') next = Math.min(last, index + 1);
    else if (event.key === 'ArrowUp') next = Math.max(0, index - 1);
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = last;
    else if (event.key === 'Escape') {
      event.preventDefault();
      close(true);
      return;
    }
    if (next >= 0) {
      event.preventDefault();
      itemRefs.current[next]?.focus();
    }
  };

  return h('div', { className: 'dlc-select', ref: rootRef },
    h('button', {
      type: 'button',
      className: 'dlc-selectTrigger',
      ref: triggerRef,
      disabled,
      'aria-haspopup': 'listbox',
      'aria-expanded': open ? 'true' : 'false',
      'aria-label': label,
      onClick: () => setOpen((old) => !old),
      onKeyDown: onTriggerKeyDown,
    },
      h('span', { className: 'dlc-selectValue' }, selected?.label ?? value ?? ''),
      h(Icon, { name: 'chevron', size: 15, className: 'dlc-selectChev' }),
    ),
    h('div', {
      className: 'dlc-selectMenu',
      role: 'listbox',
      'aria-label': label,
      hidden: !open,
    },
      ...list.map((option, index) => h('button', {
        key: option.value,
        type: 'button',
        role: 'option',
        'aria-selected': option.value === value ? 'true' : 'false',
        className: `dlc-selectOption${option.value === value ? ' is-selected' : ''}`,
        ref: (element) => { itemRefs.current[index] = element; },
        tabIndex: -1,
        onClick: () => {
          onChange?.(option.value);
          close(true);
        },
        onKeyDown: (event) => onItemKeyDown(event, index),
      },
        h('span', { className: 'dlc-selectOptionText' }, option.label),
        h(Icon, { name: 'check', size: 14, className: 'dlc-selectCheck' }),
      )),
    ),
  );
}

export function formatTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  const language = typeof document !== 'undefined' ? document.documentElement.lang : undefined;
  return new Intl.DateTimeFormat(language || undefined, { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).format(date);
}

export function shortDate(value, dateOnly = false) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (number) => String(number).padStart(2, '0');
  const day = `${pad(date.getMonth() + 1)}.${pad(date.getDate())}`;
  return dateOnly ? day : `${date.getFullYear()}.${day}`;
}

export function formatSeconds(value) {
  const seconds = Math.max(0, Math.round(Number(value) || 0));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export function lessonTitle(plan, id) {
  if (!plan || !id) return '';
  for (const stage of plan.stages) {
    const lesson = stage.lessons.find((item) => item.id === id);
    if (lesson) return lesson.title;
  }
  return '';
}

export function answerInk(text, highlight) {
  const value = String(text || '');
  if (!highlight) return value;
  const at = value.indexOf(highlight);
  if (at < 0) return value;
  return [
    value.slice(0, at),
    h('mark', { key: 'ink', className: 'dlc-askMark' }, highlight),
    value.slice(at + highlight.length),
  ];
}

export function LearningMark({ size = 30 }) {
  return h('svg', { width: size, height: size, viewBox: '0 0 32 32', fill: 'none', 'aria-hidden': true },
    h('path', { d: 'M16 2c0 8.5-5.5 14-14 14 8.5 0 14 5.5 14 14 0-8.5 5.5-14 14-14-8.5 0-14-5.5-14-14Z', fill: 'currentColor' }));
}

export function WorkspaceFooter({ plan, t }) {
  return h('footer', { className: 'dlc-workspaceFooter' },
    h('span', null, t('planSource')),
    h('span', null, t('updatedPlan', { time: shortDate(plan?.updatedAt) || '—' })));
}

export class PanelBoundary extends (React.Component || class {}) {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error('learning-coach: panel crashed', error, info);
  }
  render() {
    if (this.state.error) {
      const message = this.state.error?.stack || this.state.error?.message || String(this.state.error);
      return h('div', { className: 'dlc-crash', role: 'alert' },
        h('h2', null, '学习面板渲染失败'),
        h('pre', null, message),
        h('button', { type: 'button', onClick: () => this.setState({ error: null }) }, '重试'));
    }
    return this.props.children;
  }
}

export function ProgressRing({ progress, t }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress.percent / 100);
  return h('div', {
    className: 'dlc-progress', role: 'group',
    'aria-label': `${t('lessonsDone')} ${progress.done}/${progress.total} · ${t('remaining', { count: progress.remaining })} · ${t('weekDays', { count: progress.weekActiveDays || 0 })}`,
  },
    h('svg', { viewBox: '0 0 132 132', className: 'dlc-ring' },
      h('circle', { className: 'dlc-ringTrack', cx: 66, cy: 66, r: radius }),
      h('circle', {
        className: 'dlc-ringValue', cx: 66, cy: 66, r: radius,
        strokeDasharray: circumference, strokeDashoffset: offset,
      }),
    ),
    h('div', { className: 'dlc-ringText' },
      h('strong', null, `${progress.percent}%`),
      h('span', null, `${progress.done}/${progress.total} ${t('lessonsDone')}`),
    ),
    h('div', { className: 'dlc-progressMeta' },
      h('span', null, t('remaining', { count: progress.remaining })),
      h('span', null, t('weekDays', { count: progress.weekActiveDays })),
    ),
  );
}

export function Hero({ data, t, onContinue, onPlan }) {
  const { plan, current, progress } = data;
  const stageIndex = current ? current.stageIndex + 1 : plan.stages.length;
  const action = current
    ? t('continueLesson', { id: current.lesson.id, title: current.lesson.title })
    : t('completedPlan');
  return h('section', { className: 'dlc-card dlc-hero' },
    h('div', { className: 'dlc-heroMain' },
      h('div', { className: 'dlc-eyebrow' },
        h('span', { className: `dlc-statusDot ${current ? '' : 'is-done'}` }),
        current ? t('currentPlan') : t('completedPlan'),
        h('span', { className: 'dlc-separator' }, '·'),
        t('stage', { index: stageIndex }),
      ),
      h('h1', null, plan.title),
      h('p', { className: 'dlc-goal' }, plan.goal.summary),
      h('div', { className: 'dlc-chips' },
        h('span', null, `${t('level')} · ${plan.goal.level || '—'}`),
        h('span', null, `${t('timeBudget')} · ${plan.goal.timeBudget || '—'}`),
        plan.goal.baseline ? h('span', {
          className: 'dlc-baselineChip',
          title: plan.goal.baseline.summary || '',
        }, `${t('baseline')} · ${plan.goal.baseline.skipped ? t('baselineSkipped') : plan.goal.baseline.summary}`) : null,
      ),
      h('div', { className: 'dlc-actions' },
        h('button', { className: 'dlc-button dlc-primary', type: 'button', onClick: onContinue, disabled: !current, title: current ? t('openSessionHint') : undefined },
          action, current ? h(Icon, { name: 'arrow', size: 16 }) : h(Icon, { name: 'check', size: 16 })),
        h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: onPlan }, t('viewPlan')),
      ),
    ),
    h(ProgressRing, { progress: { ...progress, weekActiveDays: data.weekActiveDays }, t }),
  );
}

export function CurrentLesson({ current, t, onContinue }) {
  if (!current) return h('section', { className: 'dlc-card dlc-current' },
    h('div', { className: 'dlc-cardHead' }, h('h2', null, t('currentLesson'))),
    h('div', { className: 'dlc-complete' }, h(Icon, { name: 'check', size: 28 }), h('h3', null, t('allDoneTitle')), h('p', null, t('allDone'))),
  );
  const lesson = current.lesson;
  const learned = new Set(lesson.learnedPoints);
  const nextIndex = lesson.points.findIndex((_, index) => !learned.has(index + 1));
  const nextPoint = lesson.points.length === 0
    ? { label: t('noPointsShort'), text: t('noPointsHint'), tone: 'warn' }
    : nextIndex < 0
      ? { label: t('pointsDone'), text: t('pointsDoneHint'), tone: 'ok' }
      : { label: t('nextPoint', { index: nextIndex + 1, total: lesson.points.length }), text: lesson.points[nextIndex], tone: 'brand' };
  const staleSelfTest = !current.selfTestFresh && lesson.lastSelfTest?.pass
    ? t('selfTestStale', { time: formatTime(lesson.lastSelfTest.at) })
    : null;
  return h('section', { className: 'dlc-card dlc-current' },
    h('div', { className: 'dlc-cardHead' },
      h('div', null, h('span', { className: 'dlc-kicker' }, current.stageTitle), h('h2', null, t('currentLesson'))),
      h('span', { className: 'dlc-lessonId' }, lesson.id),
    ),
    h('h3', { className: 'dlc-currentTitle' }, lesson.title),
    h('p', { className: 'dlc-outline' }, lesson.outline),
    h('div', { className: `dlc-nextPoint is-${nextPoint.tone}` },
      h(Icon, { name: nextPoint.tone === 'ok' ? 'check' : nextPoint.tone === 'warn' ? 'clock' : 'route', size: 17 }),
      h('div', null,
        h('span', null, nextPoint.label),
        h('strong', null, nextPoint.text),
      ),
    ),
    lesson.acceptance ? h('div', { className: 'dlc-command' },
      h('span', null, t('acceptance')),
      h('code', null, lesson.acceptance.command),
    ) : null,
    h('div', { className: 'dlc-currentFoot' },
      h('span', { className: current.selfTestFresh ? 'dlc-ok' : 'dlc-warn', title: staleSelfTest ? t('selfTestStaleHint') : undefined },
        h(Icon, { name: current.selfTestFresh ? 'check' : 'clock', size: 15 }),
        current.selfTestFresh ? t('selfTestPass') : staleSelfTest || t('selfTestPending'),
      ),
      h('button', { className: 'dlc-textButton', type: 'button', onClick: onContinue, title: t('openSessionHint') }, t('startLesson'), h(Icon, { name: 'arrow', size: 15 })),
    ),
  );
}

export function LearningPoints({ current, t }) {
  const lesson = current?.lesson;
  const learned = new Set(lesson?.learnedPoints || []);
  return h('section', { className: 'dlc-card dlc-points' },
    h('div', { className: 'dlc-cardHead' },
      h('h2', null, t('learningPoints')),
      lesson ? h('span', { className: 'dlc-count' }, t('learnedCount', { done: learned.size, total: lesson.points.length })) : null,
    ),
    !lesson ? h('p', { className: 'dlc-muted' }, t('allDone'))
      : lesson.points.length === 0 ? h('p', { className: 'dlc-emptyInline' }, t('noPoints'))
        : h('ol', { className: 'dlc-pointList' }, ...lesson.points.map((point, index) => {
            const isDone = learned.has(index + 1);
            const isNext = !isDone && index === lesson.points.findIndex((_, i) => !learned.has(i + 1));
            return h('li', { key: index, className: `${isDone ? 'is-done' : ''} ${isNext ? 'is-next' : ''}` },
              h('span', { className: 'dlc-pointIndex' }, isDone ? h(Icon, { name: 'check', size: 13 }) : index + 1),
              h('span', null, point),
            );
          })),
  );
}

export function Roadmap({ data, t, selectedStage, onStage, onPlan }) {
  const { plan, current, pendingPoints } = data;
  const activeStage = current?.stageId || plan.stages[plan.stages.length - 1]?.id;
  const stage = plan.stages.find((item) => item.id === selectedStage) || plan.stages.find((item) => item.id === activeStage) || plan.stages[0];
  return h('section', { className: 'dlc-card dlc-roadmap' },
    h('div', { className: 'dlc-cardHead' },
      h('div', { className: 'dlc-titleWithBadge' }, h('h2', null, t('roadmap')),
        pendingPoints.length ? h('span', { className: 'dlc-badge' }, t('pendingPoints', { count: pendingPoints.length })) : null),
      h('button', { className: 'dlc-textButton', type: 'button', onClick: onPlan }, t('fullPlan'), h(Icon, { name: 'arrow', size: 14 })),
    ),
    h('div', { className: 'dlc-stageBar' }, ...plan.stages.map((item, index) => {
      const done = item.lessons.filter((lesson) => lesson.status === 'done').length;
      const total = item.lessons.length;
      const isActive = item.id === activeStage;
      return h('button', {
        key: item.id, type: 'button', className: `${isActive ? 'is-active' : ''} ${stage?.id === item.id ? 'is-selected' : ''}`,
        onClick: () => onStage(item.id), title: item.title, 'aria-current': isActive ? 'step' : undefined,
      },
        h('span', { className: 'dlc-stageTrack' }, h('span', { style: { width: `${total ? (done / total) * 100 : 0}%` } })),
        h('span', { className: 'dlc-stageLabel' }, `${String(index + 1).padStart(2, '0')} ${item.title}`),
        h('small', null, t('lessonCount', { done, total })),
      );
    })),
    stage ? h('div', { className: 'dlc-stageBody' },
      h('div', { className: 'dlc-stageNote' }, `${t('stage', { index: plan.stages.indexOf(stage) + 1 })} · ${stage.title}`),
      h('div', { className: 'dlc-stageLessons' }, ...stage.lessons.map((lesson) => h('article', { key: lesson.id, className: `dlc-stageLesson is-${lesson.status}` },
        h('div', { className: 'dlc-stageLessonTop' },
          h('span', { className: 'dlc-lessonId' }, lesson.id),
          h('span', { className: `dlc-lessonStatus is-${lesson.status}` }, t(lesson.status)),
        ),
        h('h3', null, lesson.title),
        h('p', null, lesson.points.length ? t('learnedCount', { done: lesson.learnedPoints.length, total: lesson.points.length }) : t('noPoints')),
      ))),
    ) : null,
  );
}

export function Recent({ data, t }) {
  const entries = [...data.recent].reverse();
  const titleFor = (entry) => {
    const vars = { id: entry.lessonId || '', title: lessonTitle(data.plan, entry.lessonId), revision: entry.revision || '—' };
    if (entry.event === 'self_test') return `${entry.lessonId || ''} · ${t(entry.pass ? 'selfTest' : 'selfTestFailed')}`;
    if (entry.event === 'verify') return `${entry.lessonId || ''} · ${t(entry.pass ? 'verify' : 'verifyFailed')}`;
    if (entry.event === 'complete') return t('lessonComplete', vars);
    if (entry.event === 'skip') return t('lessonSkip', vars);
    if (entry.event === 'plan_set') return t('planSet', vars);
    if (entry.event === 'probe') return t('probeLog');
    if (entry.event === 'point_learned') return t('pointLearned');
    if (entry.event === 'extend') return t('extension');
    if (entry.event === 'note') return t(entry.kind === 'mistake' || entry.kind === 'blocker' || entry.kind === 'idea' ? entry.kind : 'note');
    return t('logFallback');
  };
  return h('section', { className: 'dlc-card dlc-recent' },
    h('div', { className: 'dlc-cardHead' }, h('h2', null, t('recent')), h(Icon, { name: 'clock', size: 16 })),
    entries.length === 0 ? h('p', { className: 'dlc-muted' }, t('noRecent'))
      : h('div', { className: 'dlc-timeline' }, ...entries.slice(0, 5).map((entry, index) => h('article', { className: `dlc-log is-${entry.event}`, key: `${entry.ts}-${index}` },
          h('span', { className: 'dlc-logDot' }),
          h('div', null,
            h('strong', null, titleFor(entry)),
            h('time', null, formatTime(entry.ts)),
            entry.text ? h('p', null, entry.text) : null,
          ),
        ))),
    h('div', { className: 'dlc-readonlyNote' }, t('readOnly')),
  );
}

export function PlanDialog({ data, t, onClose }) {
  const dialog = React.useRef(null);
  React.useEffect(() => {
    const previous = document.activeElement;
    const node = dialog.current;
    const focusables = () => Array.from(node?.querySelectorAll('button:not([disabled]),[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])') || []);
    focusables()[0]?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') { onClose(); return; }
      if (event.key !== 'Tab') return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (!node?.contains(document.activeElement)) { event.preventDefault(); first.focus(); return; }
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, [onClose]);
  const { plan } = data;
  return h('div', { className: 'dlc-dialogBackdrop', onMouseDown: (event) => { if (event.target === event.currentTarget) onClose(); } },
    h('section', { ref: dialog, tabIndex: -1, className: 'dlc-dialog', role: 'dialog', 'aria-modal': true, 'aria-label': t('fullPlan') },
      h('header', null,
        h('div', null, h('span', { className: 'dlc-kicker' }, t('planRevision', { revision: plan.revision })), h('h2', null, plan.title)),
        h('button', { className: 'dlc-iconButton', type: 'button', onClick: onClose, 'aria-label': t('close') }, h(Icon, { name: 'close' })),
      ),
      h('div', { className: 'dlc-dialogBody' },
        h('section', { className: 'dlc-goalSheet' },
          h('h3', null, t('goal')), h('p', null, plan.goal.summary),
          h('dl', null,
            h('div', null, h('dt', null, t('level')), h('dd', null, plan.goal.level || '—')),
            h('div', null, h('dt', null, t('timeBudget')), h('dd', null, plan.goal.timeBudget || '—')),
          ),
          plan.goal.baseline ? h('div', { className: 'dlc-goalBaseline' },
            h('h3', null, t('baseline')),
            h('p', null, plan.goal.baseline.skipped ? t('baselineSkipped') : plan.goal.baseline.summary),
            plan.goal.baseline.held?.length ? h('p', null, `${t('baselineHeld')}：${plan.goal.baseline.held.join(' · ')}`) : null,
            plan.goal.baseline.gaps?.length ? h('p', null, `${t('baselineGaps')}：${plan.goal.baseline.gaps.join(' · ')}`) : null,
          ) : null,
          plan.goal.success.length ? h('div', null, h('h3', null, t('success')), h('ul', null, ...plan.goal.success.map((item, index) => h('li', { key: index }, item)))) : null,
        ),
        ...plan.stages.map((stage, stageIndex) => h('section', { className: 'dlc-planStage', key: stage.id },
          h('h3', null, `${String(stageIndex + 1).padStart(2, '0')} · ${stage.title}`),
          h('div', null, ...stage.lessons.map((lesson) => h('article', { key: lesson.id },
            h('span', { className: `dlc-lessonStatus is-${lesson.status}` }, t(lesson.status)),
            h('div', null, h('strong', null, `${lesson.id} · ${lesson.title}`), h('p', null, lesson.outline)),
          ))),
        )),
      ),
    ),
  );
}

export function Empty({ t, onCreate }) {
  return h('div', { className: 'dlc-card dlc-empty' },
    h('div', { className: 'dlc-emptyIcon' }, h(Icon, { name: 'book', size: 34 })),
    h('h1', null, t('emptyTitle')), h('p', null, t('emptyDesc')),
    h('button', { className: 'dlc-button dlc-primary', type: 'button', onClick: onCreate }, t('createPlan'), h(Icon, { name: 'arrow', size: 16 })),
  );
}

export function PracticeBlock({ practice, state, t, onChoose, onSubmit, onSkip }) {
  const submitted = Boolean(state?.submitted);
  const skipped = Boolean(state?.skipped);
  const chosen = state?.choice ?? null;
  const correct = chosen === practice.answer;
  return h('section', { className: 'dlc-practice', onClick: (event) => event.stopPropagation() },
    h('div', { className: 'dlc-practiceHead' },
      h('span', { className: 'dlc-slideKicker' }, t('practice')),
      h('span', { className: 'dlc-practiceHint' }, t('practiceHint')),
    ),
    h('p', { className: 'dlc-practiceQ' }, practice.question),
    h('div', { className: 'dlc-practiceOptions' },
      ...practice.options.map((option) => h('button', {
        key: option,
        type: 'button',
        disabled: submitted,
        className: [
          'dlc-practiceOption',
          chosen === option ? 'is-chosen' : '',
          submitted && option === practice.answer ? 'is-correct' : '',
          submitted && chosen === option && option !== practice.answer ? 'is-wrong' : '',
        ].filter(Boolean).join(' '),
        onClick: () => onChoose(option),
        'aria-pressed': chosen === option,
      }, h('span', { className: 'dlc-practiceDot' }), option)),
    ),
    submitted ? h('div', { className: 'dlc-practiceResult', role: 'status', 'aria-live': 'polite' },
      h('strong', { className: correct ? 'is-correct' : skipped ? 'is-skipped' : 'is-wrong' },
        correct ? t('practiceCorrect') : skipped ? t('practiceSkipped') : t('practiceWrong')),
      !correct ? h('p', { className: 'dlc-practiceAnswer' }, t('answerIs', { answer: practice.answer })) : null,
      h('p', { className: 'dlc-practiceExplanation' }, h('b', null, t('explanation')), practice.explanation),
    ) : h('div', { className: 'dlc-practiceActions' },
      h('button', { className: 'dlc-button dlc-primary', type: 'button', disabled: chosen === null, onClick: onSubmit }, t('submitAnswer')),
      h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: onSkip }, t('skipQuestion')),
    ),
  );
}

export const PALETTE_STORAGE_KEY = 'dsh-learning-coach:palette';
export const PALETTE_CHANGE_EVENT = 'dsh-learning-coach:palette-change';
export const DEFAULT_PALETTE = 'oatmeal';
export const PALETTE_LIST = [
  { id: 'oatmeal', labelKey: 'paletteOatmeal', descKey: 'paletteOatmealDesc', swatch: '#9a5b3e', paper: '#f5f1ea', darkSwatch: '#dfa07c' },
  { id: 'sage', labelKey: 'paletteSage', descKey: 'paletteSageDesc', swatch: '#2f5d56', paper: '#f4f1ea', darkSwatch: '#95c9b4' },
  { id: 'slate', labelKey: 'paletteSlate', descKey: 'paletteSlateDesc', swatch: '#3a5a78', paper: '#f2f3f4', darkSwatch: '#95bde0' },
];

export function normalizePalette(value) {
  return PALETTE_LIST.some((item) => item.id === value) ? value : DEFAULT_PALETTE;
}

export function readPalette() {
  try {
    return normalizePalette(window.localStorage.getItem(PALETTE_STORAGE_KEY));
  } catch {
    return DEFAULT_PALETTE;
  }
}

export function writePalette(next) {
  const normalized = normalizePalette(next);
  try {
    window.localStorage.setItem(PALETTE_STORAGE_KEY, normalized);
  } catch { /* ignore storage restrictions */ }
  try {
    window.dispatchEvent(new CustomEvent(PALETTE_CHANGE_EVENT, { detail: normalized }));
  } catch { /* ignore in non-DOM test environments */ }
  return normalized;
}

export function usePalette() {
  const [palette, setPaletteState] = React.useState(readPalette);
  React.useEffect(() => {
    const onCustom = (event) => setPaletteState(normalizePalette(event?.detail));
    const onStorage = (event) => {
      if (event.key === PALETTE_STORAGE_KEY) setPaletteState(normalizePalette(event.newValue));
    };
    window.addEventListener(PALETTE_CHANGE_EVENT, onCustom);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(PALETTE_CHANGE_EVENT, onCustom);
      window.removeEventListener('storage', onStorage);
    };
  }, []);
  const setPalette = React.useCallback((next) => {
    setPaletteState(writePalette(next));
  }, []);
  return [palette, setPalette];
}

export function PalettePicker({ palette, onChange, t }) {
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef(null);
  const current = PALETTE_LIST.find((item) => item.id === palette) || PALETTE_LIST[0];

  React.useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!rootRef.current || rootRef.current.contains(event.target)) return;
      setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return h('div', { className: 'dlc-popoverWrap dlc-paletteWrap', ref: rootRef },
    h('button', {
      type: 'button',
      className: `dlc-iconButton dlc-paletteTrigger${open ? ' is-open' : ''}`,
      onClick: () => setOpen((old) => !old),
      'aria-haspopup': 'listbox',
      'aria-expanded': open ? 'true' : 'false',
      'aria-label': `${t('paletteLabel')} · ${t(current.labelKey)}`,
      title: `${t('paletteLabel')} · ${t(current.labelKey)}`,
    },
      h('span', { className: 'dlc-paletteDot', style: { background: current.swatch }, 'aria-hidden': true }),
    ),
    h('div', {
      className: `dlc-floatPopover dlc-palettePopover${open ? ' is-open' : ''}`,
      role: 'listbox',
      'aria-label': t('paletteLabel'),
      'aria-hidden': open ? 'false' : 'true',
    },
      h('div', { className: 'dlc-popoverHead' }, t('paletteLabel')),
      ...PALETTE_LIST.map((item) => {
        const selected = item.id === current.id;
        return h('button', {
          key: item.id,
          type: 'button',
          role: 'option',
          'aria-selected': selected ? 'true' : 'false',
          className: `dlc-paletteOption${selected ? ' is-selected' : ''}`,
          tabIndex: open ? 0 : -1,
          onClick: () => {
            onChange?.(item.id);
            setOpen(false);
          },
        },
          h('span', { className: 'dlc-paletteSwatch', style: { background: item.paper, borderColor: item.swatch }, 'aria-hidden': true },
            h('i', { style: { background: item.swatch } }),
          ),
          h('span', { className: 'dlc-paletteOptionText' },
            h('strong', null, t(item.labelKey)),
            h('small', null, t(item.descKey)),
          ),
          h(Icon, { name: 'check', size: 14, className: 'dlc-popoverCheck' }),
        );
      }),
    ),
  );
}

export function SubjectPicker({ subjects, activeSubject, value, disabled = false, onChange, getMark, getMeta, title, ariaLabel, t }) {
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef(null);
  const list = Array.isArray(subjects) ? subjects : [];
  const current = activeSubject || list.find((item) => item.subject === value) || list[0] || null;

  React.useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!rootRef.current || rootRef.current.contains(event.target)) return;
      setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (!current) return null;
  const mark = getMark ? getMark(current.subject) : String(current.subject || 'ST').slice(0, 3).toUpperCase();
  // The trigger shows the route's short name (the part before its colon);
  // the full title stays in the tooltip, accessible name and option list.
  const shortTitle = String(current.title || '').split(/[：:]/)[0].trim() || String(current.title || '');

  return h('div', { className: 'dlc-popoverWrap dlc-subjectWrap', ref: rootRef },
    h('button', {
      type: 'button',
      className: `dlc-subjectTrigger${open ? ' is-open' : ''}`,
      disabled,
      onClick: () => setOpen((old) => !old),
      'aria-haspopup': 'listbox',
      'aria-expanded': open ? 'true' : 'false',
      'aria-label': ariaLabel || `${t('studyData')} · ${mark} · ${current.title}`,
      title: title || `${mark} · ${current.title}`,
    },
      h('span', { className: 'dlc-subjectTriggerBadge', 'aria-hidden': true }, mark),
      h('span', { className: 'dlc-subjectTriggerText' }, shortTitle),
      h(Icon, { name: 'chevron', size: 14, className: 'dlc-subjectTriggerChev' }),
    ),
    h('div', {
      className: `dlc-floatPopover dlc-subjectPopover${open ? ' is-open' : ''}`,
      role: 'listbox',
      'aria-label': t('subjectPickerTitle'),
      'aria-hidden': open ? 'false' : 'true',
    },
      h('div', { className: 'dlc-popoverHead' }, t('subjectPickerTitle')),
      ...list.map((item) => {
        const selected = item.subject === value;
        const itemMark = getMark ? getMark(item.subject) : String(item.subject || 'ST').slice(0, 3).toUpperCase();
        const meta = getMeta ? getMeta(item.subject) : null;
        return h('button', {
          key: item.subject,
          type: 'button',
          role: 'option',
          'aria-selected': selected ? 'true' : 'false',
          className: `dlc-subjectOption${selected ? ' is-selected' : ''}`,
          tabIndex: open ? 0 : -1,
          onClick: () => {
            setOpen(false);
            if (item.subject !== value) onChange?.(item.subject);
          },
        },
          h('span', { className: 'dlc-subjectTriggerBadge', 'aria-hidden': true }, itemMark),
          h('span', { className: 'dlc-subjectOptionBody' },
            h('strong', null, item.title),
            meta?.subtitle ? h('span', null, meta.subtitle) : null,
            meta && typeof meta.percent === 'number'
              ? h('span', { className: 'dlc-subjectOptionTrack', 'aria-hidden': true }, h('i', { style: { width: `${meta.percent}%` } }))
              : null,
          ),
          meta && typeof meta.percent === 'number'
            ? h('span', { className: 'dlc-subjectOptionPct' }, `${meta.percent}%`)
            : h(Icon, { name: 'check', size: 14, className: 'dlc-popoverCheck' }),
        );
      }),
    ),
  );
}

export function SlideCard({ slide, position, index, total, t, onSelect, practiceState, onPracticeChoose, onPracticeSubmit, onPracticeSkip }) {
  const paragraphs = String(slide.body || '').split(/\n\s*\n/).map((item) => item.trim()).filter(Boolean);
  return h('article', {
    className: `dlc-slide is-${position}`,
    onClick: position === 'current' ? undefined : onSelect,
    'aria-current': position === 'current' ? 'true' : undefined,
  },
    h('div', { className: 'dlc-slideCard' },
      h('div', { className: 'dlc-slideTop' },
        h('span', { className: 'dlc-slideKicker' }, slide.kicker || `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`),
        h('span', { className: 'dlc-slideTime' }, formatSeconds(slide.estimatedSeconds)),
      ),
      h('h2', null, slide.title),
      slide.practice && position === 'current' ? h(PracticeBlock, {
        practice: slide.practice,
        state: practiceState,
        t,
        onChoose: onPracticeChoose,
        onSubmit: onPracticeSubmit,
        onSkip: onPracticeSkip,
      }) : null,
      h('div', { className: 'dlc-slideBody' }, ...paragraphs.map((paragraph, paragraphIndex) => h('p', { key: paragraphIndex }, paragraph))),
      slide.bullets?.length ? h('ul', { className: 'dlc-slideBullets' }, ...slide.bullets.map((bullet, bulletIndex) => h('li', { key: bulletIndex }, bullet))) : null,
      slide.code ? h('pre', { className: 'dlc-slideCode' }, h('code', null, slide.code.code)) : null,
    ),
  );
}
