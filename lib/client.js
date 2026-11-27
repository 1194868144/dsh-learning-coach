/* Browser half of dsh-learning-coach. The panel is intentionally read-only. */
window.__ModuleLoader__.load({
  id: 'dsh-learning-coach',
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });

    const React = require('react');
    const h = React.createElement;
    const NS = 'learning-coach';
    const PANEL_ID = 'dsh-learning-coach';
    const ROUTE = '/dsh-learning-coach/api/overview';

    const zh = {
      nav: '学习面板', title: '学习面板', subtitle: '看清进度，也知道下一步', refresh: '刷新',
      loading: '正在读取学习计划…', errorTitle: '暂时无法读取学习计划', retry: '重试',
      emptyTitle: '还没有学习计划', emptyDesc: '告诉学习教练你想学什么、当前基础和可投入时间，它会先和你确认一份可验收的计划。',
      createPlan: '去对话里创建计划', readOnly: '本地只读', currentPlan: '进行中', completedPlan: '计划已完成',
      stage: '第 {index} 阶段', lessonsDone: '小节完成', remaining: '还剩 {count} 节', weekDays: '本周 {count} 天',
      continueLesson: '继续 {id} · {title}', viewPlan: '查看完整计划', currentLesson: '当前小节',
      nextPoint: '下一步：学习点 {index}/{total}', acceptance: '验收命令', selfTestPass: '验收脚本自测已过',
      selfTestPending: '自测未运行或已失效', selfTestStale: '上次自测 {time} 通过 · 记录已失效', selfTestStaleHint: '重新运行一次自测即可刷新', startLesson: '开始本节', learningPoints: '本节学习点',
      learnedCount: '{done}/{total}', noPoints: '本节尚未配置学习点，请在对话里让教练补齐计划。',
      noPointsShort: '本节尚未配置学习点', noPointsHint: '在对话里让教练补齐学习点', pointsDone: '本节学习点已学完', pointsDoneHint: '可以做练习或验收，准备进入下一节',
      refreshFailed: '刷新失败，显示的是上次数据',
      roadmap: '学习路线', pendingPoints: '{count} 处待补', fullPlan: '完整计划', recent: '最近记录',
      noRecent: '还没有学习记录。', allDone: '所有小节都已完成，可以在对话里复习、拓展或创建下一份计划。',
      allDoneTitle: '这份计划已经走完', done: '已完成', skipped: '已跳过', todo: '待学习',
      goal: '学习目标', level: '当前基础', timeBudget: '学习节奏', success: '学成标准', close: '关闭',
      planRevision: '计划 revision {revision}', updatedAt: '更新于 {time}', openSession: '打开新会话',
      continuePrompt: '我要继续学习 {subject} 的 {id}「{title}」。请按学习计划接着来。',
      createPrompt: '我想制定一份学习计划，先帮我确认学习目标、当前基础和可投入的时间。',
      openSessionHint: '打开新会话，并预填这句话',
      selfTest: '自测通过', selfTestFailed: '自测未通过', verify: '验收通过', verifyFailed: '验收未通过',
      lessonComplete: '完成 {id} · {title}', lessonSkip: '跳过 {id} · {title}', planSet: '计划更新 · revision {revision}',
      pointLearned: '学习点已记录', extension: '新增课程拓展', mistake: '记录了一条错题', blocker: '记录了一个卡点',
      idea: '记录了一个想法', note: '学习笔记', logFallback: '学习记录',
      studyData: '学习数据', unknownSubject: '未知科目', lessonCount: '{done}/{total} 节',
    };
    const en = {
      nav: 'Learning', title: 'Learning panel', subtitle: 'Know your progress and your next step', refresh: 'Refresh',
      loading: 'Reading your learning plan…', errorTitle: 'The learning plan is unavailable', retry: 'Retry',
      emptyTitle: 'No learning plan yet', emptyDesc: 'Tell the learning coach what you want to learn, your current level and available time. It will confirm a verifiable plan with you first.',
      createPlan: 'Create a plan in chat', readOnly: 'Local · read-only', currentPlan: 'In progress', completedPlan: 'Completed',
      stage: 'Stage {index}', lessonsDone: 'lessons done', remaining: '{count} remaining', weekDays: '{count} days this week',
      continueLesson: 'Continue {id} · {title}', viewPlan: 'View full plan', currentLesson: 'Current lesson',
      nextPoint: 'Next: point {index}/{total}', acceptance: 'Acceptance command', selfTestPass: 'Acceptance self-test passed',
      selfTestPending: 'Self-test is missing or stale', selfTestStale: 'Last self-test passed {time} · record expired', selfTestStaleHint: 'Run the self-test again to refresh it', startLesson: 'Start this lesson', learningPoints: 'Learning points',
      learnedCount: '{done}/{total}', noPoints: 'This lesson has no learning points. Ask the coach to complete the plan in chat.',
      noPointsShort: 'This lesson has no learning points', noPointsHint: 'Ask the coach to add them in chat', pointsDone: 'All learning points for this lesson are done', pointsDoneHint: 'Practice or verify, then move to the next lesson',
      refreshFailed: 'Refresh failed; showing the previous data',
      roadmap: 'Learning roadmap', pendingPoints: '{count} need details', fullPlan: 'Full plan', recent: 'Recent activity',
      noRecent: 'No learning activity yet.', allDone: 'Every lesson is complete. Review, extend or start another plan in chat.',
      allDoneTitle: 'You finished this plan', done: 'Done', skipped: 'Skipped', todo: 'To do',
      goal: 'Goal', level: 'Current level', timeBudget: 'Time budget', success: 'Success criteria', close: 'Close',
      planRevision: 'Plan revision {revision}', updatedAt: 'Updated {time}', openSession: 'Open a new session',
      continuePrompt: 'I want to continue {subject}, lesson {id} “{title}”. Please pick up from my learning plan.',
      createPrompt: 'I want to create a learning plan. First confirm my goal, current level and available time with me.',
      openSessionHint: 'Opens a new session with this message prefilled',
      selfTest: 'Self-test passed', selfTestFailed: 'Self-test failed', verify: 'Acceptance passed', verifyFailed: 'Acceptance failed',
      lessonComplete: 'Completed {id} · {title}', lessonSkip: 'Skipped {id} · {title}', planSet: 'Plan updated · revision {revision}',
      pointLearned: 'Learning point recorded', extension: 'Course extension added', mistake: 'Mistake recorded', blocker: 'Blocker recorded',
      idea: 'Idea recorded', note: 'Learning note', logFallback: 'Learning activity',
      studyData: 'Learning data', unknownSubject: 'Unknown subject', lessonCount: '{done}/{total} lessons',
    };

    function Icon({ name, size = 18, className = '' }) {
      const paths = {
        book: ['M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5z', 'M20 5.5A2.5 2.5 0 0 0 17.5 3H13v16h4.5a2.5 2.5 0 0 1 2.5 2.5z'],
        refresh: ['M20 11a8 8 0 1 0-2.34 5.66', 'M20 4v7h-7'],
        arrow: ['M5 12h14', 'm14 7 5 5-5 5'],
        check: ['m5 12 4 4L19 6'],
        clock: ['M12 7v5l3 2', 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0'],
        close: ['m6 6 12 12', 'M18 6 6 18'],
        route: ['M6 5h12', 'M6 12h12', 'M6 19h12', 'M4 5h.01', 'M4 12h.01', 'M4 19h.01'],
      };
      return h('svg', {
        className: `dlc-icon ${className}`, width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, ...(paths[name] || paths.book).map((d, index) => h('path', { d, key: index })));
    }

    function formatTime(value) {
      if (!value) return '—';
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return '—';
      const language = typeof document !== 'undefined' ? document.documentElement.lang : undefined;
      return new Intl.DateTimeFormat(language || undefined, { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).format(date);
    }

    function lessonTitle(plan, id) {
      if (!plan || !id) return '';
      for (const stage of plan.stages) {
        const lesson = stage.lessons.find((item) => item.id === id);
        if (lesson) return lesson.title;
      }
      return '';
    }

    function ProgressRing({ progress, t }) {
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

    function Hero({ data, t, onContinue, onPlan }) {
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

    function CurrentLesson({ current, t, onContinue }) {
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

    function LearningPoints({ current, t }) {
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

    function Roadmap({ data, t, selectedStage, onStage, onPlan }) {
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

    function Recent({ data, t }) {
      const entries = [...data.recent].reverse();
      const titleFor = (entry) => {
        const vars = { id: entry.lessonId || '', title: lessonTitle(data.plan, entry.lessonId), revision: entry.revision || '—' };
        if (entry.event === 'self_test') return `${entry.lessonId || ''} · ${t(entry.pass ? 'selfTest' : 'selfTestFailed')}`;
        if (entry.event === 'verify') return `${entry.lessonId || ''} · ${t(entry.pass ? 'verify' : 'verifyFailed')}`;
        if (entry.event === 'complete') return t('lessonComplete', vars);
        if (entry.event === 'skip') return t('lessonSkip', vars);
        if (entry.event === 'plan_set') return t('planSet', vars);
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

    function PlanDialog({ data, t, onClose }) {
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

    function Empty({ t, onCreate }) {
      return h('div', { className: 'dlc-card dlc-empty' },
        h('div', { className: 'dlc-emptyIcon' }, h(Icon, { name: 'book', size: 34 })),
        h('h1', null, t('emptyTitle')), h('p', null, t('emptyDesc')),
        h('button', { className: 'dlc-button dlc-primary', type: 'button', onClick: onCreate }, t('createPlan'), h(Icon, { name: 'arrow', size: 16 })),
      );
    }

    function useOverview() {
      const [state, setState] = React.useState({ data: null, loading: true, error: null });
      const request = React.useRef(0);
      const load = React.useCallback(async (subject, quiet = false) => {
        const serial = ++request.current;
        if (!quiet) setState((old) => ({ ...old, loading: true, error: null }));
        try {
          const url = subject ? `${ROUTE}?subject=${encodeURIComponent(subject)}` : ROUTE;
          const response = await fetch(url, { headers: { accept: 'application/json' }, credentials: 'same-origin' });
          const body = await response.json();
          if (!response.ok || !body.ok) throw new Error(body.error || `${response.status}`);
          if (serial === request.current) setState({ data: body, loading: false, error: null });
        } catch (error) {
          if (serial === request.current) setState((old) => ({ ...old, loading: false, error: error.message || String(error) }));
        }
      }, []);
      React.useEffect(() => { load(); }, [load]);
      return { ...state, load };
    }

    function App({ ctx, t }) {
      const { data, loading, error, load } = useOverview();
      const [selectedStage, setSelectedStage] = React.useState(null);
      const [showPlan, setShowPlan] = React.useState(false);
      React.useEffect(() => { setSelectedStage(data?.current?.stageId || null); }, [data?.subject, data?.current?.stageId]);
      const openChat = React.useCallback((prompt) => {
        const layout = ctx.get('layout');
        if (typeof layout?.selectPanel === 'function') layout.selectPanel(null);
        const workspace = ctx.get('uiWorkspace');
        if (typeof workspace?.startSession !== 'function') return;
        try {
          workspace.startSession(undefined, { prompt, whenDraftExists: 'append' });
        } catch {
          workspace.startSession();
        }
      }, [ctx]);
      const current = data?.current?.lesson;
      const continuePrompt = current
        ? t('continuePrompt', { subject: data.subject, id: current.id, title: current.title })
        : null;
      const openSession = React.useCallback(() => openChat(continuePrompt), [openChat, continuePrompt]);
      const createPlan = React.useCallback(() => openChat(t('createPrompt')), [openChat, t]);
      const closePlan = React.useCallback(() => setShowPlan(false), []);
      const refreshError = data?.plan && (error || data.error) ? (error || data.error) : null;
      return h('div', { className: 'dlc-panel', 'data-panel': PANEL_ID },
        h('header', { className: 'dlc-topbar' },
          h('div', { className: 'dlc-heading' },
            h('div', { className: 'dlc-mark' }, h(Icon, { name: 'book', size: 21 })),
            h('div', null, h('div', { className: 'dlc-titleRow' }, h('h1', null, t('title')), h('span', { className: 'dlc-readonly' }, t('readOnly'))), h('p', null, t('subtitle'))),
          ),
          h('div', { className: 'dlc-topActions' },
            data && data.subjects.length ? h('select', {
              className: 'dlc-subject', value: data.subject || '', onChange: (event) => load(event.target.value), 'aria-label': t('studyData'),
            }, ...data.subjects.map((item) => h('option', { key: item.subject, value: item.subject }, `${item.subject} · ${item.title}`))) : null,
            h('button', { className: 'dlc-button dlc-secondary dlc-refresh', type: 'button', onClick: () => load(data?.subject), disabled: loading }, h(Icon, { name: 'refresh', size: 15 }), t('refresh')),
          ),
        ),
        h('main', { className: 'dlc-content' },
          refreshError ? h('div', { className: 'dlc-inlineError', role: 'alert' },
            h(Icon, { name: 'clock', size: 15 }),
            h('span', null, `${t('refreshFailed')} · ${refreshError}`),
            h('button', { className: 'dlc-textButton', type: 'button', onClick: () => load(data?.subject) }, t('retry')),
          ) : null,
          loading && !data ? h('div', { className: 'dlc-loading', role: 'status' }, h('span', { className: 'dlc-spinner' }), t('loading')) : null,
          error && !data ? h('div', { className: 'dlc-card dlc-error', role: 'alert' }, h('h2', null, t('errorTitle')), h('p', null, error), h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: () => load(data?.subject) }, t('retry'))) : null,
          data?.error && !data.plan ? h('div', { className: 'dlc-card dlc-error', role: 'alert' }, h('h2', null, t('errorTitle')), h('p', null, data.error), h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: () => load(data.subject) }, t('retry'))) : null,
          data && !data.plan && !data.error && !loading ? h(Empty, { t, onCreate: createPlan }) : null,
          data?.plan ? h(React.Fragment, null,
            h(Hero, { data, t, onContinue: openSession, onPlan: () => setShowPlan(true) }),
            h('div', { className: 'dlc-row dlc-rowA' }, h(CurrentLesson, { current: data.current, t, onContinue: openSession }), h(LearningPoints, { current: data.current, t })),
            h('div', { className: 'dlc-row dlc-rowB' }, h(Roadmap, { data, t, selectedStage, onStage: setSelectedStage, onPlan: () => setShowPlan(true) }), h(Recent, { data, t })),
            h('footer', { className: 'dlc-footer' }, `${t('studyData')} · ${data.dataDir}`),
          ) : null,
        ),
        showPlan && data?.plan ? h(PlanDialog, { data, t, onClose: closePlan }) : null,
      );
    }

    const STYLE = `
.dlc-host,.dlc-panel{height:100%;min-height:0}.dlc-panel{position:relative;display:flex;flex-direction:column;background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,#1f2328);font-family:inherit;overflow:hidden}
.dlc-panel *{box-sizing:border-box}.dlc-panel button,.dlc-panel select{font:inherit}.dlc-panel button{cursor:pointer}.dlc-panel button:disabled{cursor:default;opacity:.55}
.dlc-topbar{flex:none;min-height:82px;padding:16px 26px;display:flex;align-items:center;justify-content:space-between;gap:20px;border-bottom:1px solid var(--dsw-alias-border-l2,#e5e7eb);background:var(--dsw-alias-bg-layer-1,#fff)}
.dlc-heading,.dlc-titleRow,.dlc-topActions,.dlc-actions,.dlc-cardHead,.dlc-titleWithBadge,.dlc-currentFoot,.dlc-eyebrow,.dlc-chips,.dlc-progressMeta{display:flex;align-items:center}.dlc-heading{gap:12px;min-width:0}.dlc-mark{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;color:var(--dsw-alias-brand-primary,#4f6ef7);background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 12%,transparent)}
.dlc-titleRow{gap:10px}.dlc-heading h1{font-size:20px;line-height:26px;margin:0;font-weight:650}.dlc-heading p{margin:2px 0 0;color:var(--dsw-alias-label-secondary,#5c6570);font-size:12px}.dlc-readonly,.dlc-count,.dlc-badge,.dlc-lessonId{font-size:11px;line-height:18px;padding:0 7px;border-radius:5px;color:var(--dsw-alias-label-secondary,#5c6570);background:var(--dsw-alias-bg-layer-2,#f6f8fa);border:1px solid var(--dsw-alias-border-l2,#e5e7eb)}
.dlc-topActions{gap:10px}.dlc-subject{max-width:min(380px,42vw);height:34px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:8px;padding:0 30px 0 10px;color:var(--dsw-alias-label-primary,#1f2328);background:var(--dsw-alias-bg-layer-2,#f6f8fa)}
.dlc-button{border-radius:8px;min-height:34px;padding:7px 13px;display:inline-flex;align-items:center;justify-content:center;gap:7px;border:1px solid transparent;font-size:12px;font-weight:600}.dlc-primary{color:var(--dsw-alias-label-primary-foreground,#fff);background:var(--dsw-alias-button-primary-fill,var(--dsw-alias-brand-primary,#4f6ef7));border-color:var(--dsw-alias-button-primary-fill,var(--dsw-alias-brand-primary,#4f6ef7))}.dlc-primary:hover:not(:disabled){filter:brightness(1.06)}
.dlc-secondary{color:var(--dsw-alias-label-primary,#1f2328);background:var(--dsw-alias-bg-layer-2,#f6f8fa);border-color:var(--dsw-alias-border-l2,#e5e7eb)}.dlc-secondary:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,#f0f2f5)}
.dlc-content{flex:1;min-height:0;overflow:auto;padding:22px 26px 16px;background:var(--dsw-alias-bg-layer-2,#f6f8fa)}.dlc-card{border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:14px;background:var(--dsw-alias-bg-layer-1,#fff);box-shadow:0 1px 2px color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 3%,transparent)}
.dlc-hero{min-height:218px;padding:26px 28px;display:flex;align-items:center;justify-content:space-between;gap:28px;background:linear-gradient(120deg,color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 8%,var(--dsw-alias-bg-layer-1,#fff)),var(--dsw-alias-bg-layer-1,#fff) 65%)}
.dlc-heroMain{min-width:0;flex:1}.dlc-eyebrow{gap:7px;color:var(--dsw-alias-brand-primary,#4f6ef7);font-size:11px;font-weight:650}.dlc-statusDot{width:7px;height:7px;border-radius:50%;background:var(--dsw-alias-brand-primary,#4f6ef7)}.dlc-statusDot.is-done{background:var(--dsw-alias-state-success-primary,#297a4b)}.dlc-separator{color:var(--dsw-alias-label-tertiary,#8b93a1)}
.dlc-hero h1{font-size:26px;line-height:34px;letter-spacing:-.4px;margin:9px 0 8px;font-weight:680}.dlc-goal{margin:0;max-width:760px;color:var(--dsw-alias-label-secondary,#5c6570);font-size:13px;line-height:21px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.dlc-chips{gap:8px;flex-wrap:wrap;margin-top:12px}.dlc-chips span{font-size:11px;line-height:22px;padding:0 8px;border-radius:5px;color:var(--dsw-alias-label-secondary,#5c6570);background:color-mix(in srgb,var(--dsw-alias-bg-layer-2,#f6f8fa) 78%,transparent)}.dlc-actions{gap:9px;margin-top:17px;flex-wrap:wrap}
.dlc-progress{position:relative;flex:none;width:166px;text-align:center}.dlc-ring{width:132px;height:132px;display:block;margin:auto;transform:rotate(-90deg)}.dlc-ring circle{fill:none;stroke-width:9}.dlc-ringTrack{stroke:var(--dsw-alias-border-l2,#e5e7eb)}.dlc-ringValue{stroke:var(--dsw-alias-brand-primary,#4f6ef7);stroke-linecap:round;transition:stroke-dashoffset .3s}.dlc-ringText{position:absolute;top:34px;left:0;right:0;display:flex;flex-direction:column;align-items:center}.dlc-ringText strong{font-size:28px;line-height:34px;color:var(--dsw-alias-brand-primary,#4f6ef7)}.dlc-ringText span{font-size:10px;color:var(--dsw-alias-label-secondary,#5c6570)}.dlc-progressMeta{justify-content:center;gap:10px;font-size:10px;color:var(--dsw-alias-label-secondary,#5c6570);margin-top:2px}
.dlc-row{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(310px,.9fr);gap:16px;margin-top:16px}.dlc-rowA>.dlc-card{min-height:300px}.dlc-rowB>.dlc-card{min-height:300px}.dlc-current,.dlc-points,.dlc-roadmap,.dlc-recent{padding:19px 20px}.dlc-current{display:flex;flex-direction:column}.dlc-cardHead{justify-content:space-between;gap:10px}.dlc-cardHead h2{font-size:14px;line-height:20px;margin:0;font-weight:650}.dlc-kicker{display:block;color:var(--dsw-alias-brand-primary,#4f6ef7);font-size:10px;line-height:16px;text-transform:uppercase;letter-spacing:.4px}.dlc-currentTitle{font-size:19px;margin:17px 0 7px}.dlc-outline{font-size:12px;line-height:19px;color:var(--dsw-alias-label-secondary,#5c6570);margin:0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.dlc-nextPoint{display:flex;align-items:flex-start;gap:10px;margin-top:15px;padding:12px;border-radius:9px;color:var(--dsw-alias-brand-primary,#4f6ef7);background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 7%,var(--dsw-alias-bg-layer-1,#fff))}.dlc-nextPoint.is-ok{color:var(--dsw-alias-state-success-primary,#297a4b);background:color-mix(in srgb,var(--dsw-alias-state-success-primary,#297a4b) 8%,var(--dsw-alias-bg-layer-1,#fff))}.dlc-nextPoint.is-warn{color:var(--dsw-alias-state-warn-primary,#9a6700);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary,#9a6700) 9%,var(--dsw-alias-bg-layer-1,#fff))}.dlc-nextPoint>div{min-width:0}.dlc-nextPoint span{display:block;font-size:10px;margin-bottom:3px}.dlc-nextPoint strong{display:block;font-size:12px;line-height:18px;color:var(--dsw-alias-label-primary,#1f2328);font-weight:600}.dlc-command{display:flex;align-items:center;gap:10px;margin-top:11px;color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:10px}.dlc-command code{color:var(--dsw-alias-label-secondary,#5c6570);background:var(--dsw-alias-bg-layer-2,#f6f8fa);border-radius:5px;padding:3px 7px;font-size:11px;overflow-wrap:anywhere}.dlc-currentFoot{justify-content:space-between;gap:8px;margin-top:auto;padding-top:15px;font-size:11px}.dlc-currentFoot>span{display:inline-flex;gap:5px;align-items:center}.dlc-ok{color:var(--dsw-alias-state-success-primary,#297a4b)}.dlc-warn{color:var(--dsw-alias-state-warn-primary,#9a6700)}
.dlc-textButton{border:0;background:transparent;padding:2px;color:var(--dsw-alias-brand-primary,#4f6ef7);display:inline-flex;align-items:center;gap:4px;font-size:11px}.dlc-textButton:hover{text-decoration:underline}.dlc-pointList{list-style:none;padding:0;margin:13px 0 0}.dlc-pointList li{display:flex;align-items:flex-start;gap:10px;padding:9px 6px;border-bottom:1px solid var(--dsw-alias-border-l2,#e5e7eb);font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary,#5c6570)}.dlc-pointList li:last-child{border-bottom:0}.dlc-pointList li.is-next{color:var(--dsw-alias-label-primary,#1f2328);font-weight:600}.dlc-pointList li.is-done{color:var(--dsw-alias-label-tertiary,#8b93a1)}.dlc-pointIndex{flex:none;width:21px;height:21px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:6px;display:grid;place-items:center;font-size:10px}.is-next .dlc-pointIndex{color:var(--dsw-alias-brand-primary,#4f6ef7);border-color:var(--dsw-alias-brand-primary,#4f6ef7)}.is-done .dlc-pointIndex{color:var(--dsw-alias-state-success-primary,#297a4b);border-color:var(--dsw-alias-state-success-primary,#297a4b)}
.dlc-badge{color:var(--dsw-alias-state-warn-primary,#9a6700);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary,#9a6700) 9%,transparent);border:0}.dlc-titleWithBadge{gap:8px}.dlc-stageBar{display:grid;grid-template-columns:repeat(auto-fit,minmax(76px,1fr));gap:8px;margin-top:17px}.dlc-stageBar button{border:0;background:transparent;text-align:left;padding:0;color:var(--dsw-alias-label-tertiary,#8b93a1);min-width:0}.dlc-stageTrack{height:4px;border-radius:4px;background:var(--dsw-alias-border-l2,#e5e7eb);display:block;overflow:hidden;margin-bottom:7px}.dlc-stageTrack>span{display:block;height:100%;background:var(--dsw-alias-state-success-primary,#297a4b)}.dlc-stageBar .is-active .dlc-stageTrack{background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 55%,var(--dsw-alias-bg-layer-2,#f6f8fa))}.dlc-stageBar .is-active .dlc-stageTrack>span{background:var(--dsw-alias-brand-primary,#4f6ef7)}.dlc-stageBar .is-active small{color:var(--dsw-alias-brand-primary,#4f6ef7)}.dlc-stageLabel{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:10px}.dlc-stageBar .is-active .dlc-stageLabel{color:var(--dsw-alias-brand-primary,#4f6ef7);font-weight:650}.dlc-stageBar small{font-size:9px}.dlc-stageNote{margin-top:13px;padding:7px 10px;border-radius:6px;background:var(--dsw-alias-bg-layer-2,#f6f8fa);font-size:10px;color:var(--dsw-alias-label-secondary,#5c6570)}
.dlc-stageLessons{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin-top:10px}.dlc-stageLesson{min-width:0;padding:11px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:9px;background:var(--dsw-alias-bg-layer-1,#fff)}.dlc-stageLesson.is-todo:first-child{border-color:var(--dsw-alias-brand-primary,#4f6ef7)}.dlc-stageLessonTop{display:flex;justify-content:space-between;gap:5px;align-items:center}.dlc-stageLesson h3{font-size:12px;line-height:18px;margin:9px 0 7px;font-weight:600}.dlc-stageLesson p{font-size:9px;color:var(--dsw-alias-label-tertiary,#8b93a1);margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dlc-lessonStatus{font-size:9px;color:var(--dsw-alias-label-tertiary,#8b93a1)}.dlc-lessonStatus.is-done{color:var(--dsw-alias-state-success-primary,#297a4b)}.dlc-lessonStatus.is-todo{color:var(--dsw-alias-brand-primary,#4f6ef7)}
.dlc-timeline{margin-top:11px}.dlc-log{position:relative;display:flex;gap:11px;padding:6px 0 10px}.dlc-log:not(:last-child):before{content:'';position:absolute;left:4px;top:16px;bottom:-3px;width:1px;background:var(--dsw-alias-border-l2,#e5e7eb)}.dlc-logDot{flex:none;width:9px;height:9px;border-radius:50%;margin-top:4px;background:var(--dsw-alias-brand-primary,#4f6ef7);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 10%,transparent)}.dlc-log.is-complete .dlc-logDot,.dlc-log.is-verify .dlc-logDot{background:var(--dsw-alias-state-success-primary,#297a4b)}.dlc-log.is-note .dlc-logDot{background:var(--dsw-alias-state-warn-primary,#9a6700)}.dlc-log>div{min-width:0}.dlc-log strong{display:block;font-size:11px;line-height:17px;font-weight:600}.dlc-log time{display:block;font-size:9px;color:var(--dsw-alias-label-tertiary,#8b93a1);margin-top:1px}.dlc-log p{font-size:10px;line-height:15px;color:var(--dsw-alias-label-secondary,#5c6570);margin:4px 0 0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.dlc-readonlyNote{text-align:right;color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:9px;margin-top:1px}.dlc-footer{text-align:center;color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:10px;padding:14px 0 0;overflow-wrap:anywhere}
.dlc-inlineError{display:flex;align-items:center;gap:9px;margin:0 0 12px;padding:10px 12px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary,#cf222e) 35%,var(--dsw-alias-border-l2,#e5e7eb));border-radius:9px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#cf222e) 7%,var(--dsw-alias-bg-layer-1,#fff));color:var(--dsw-alias-state-error-primary,#cf222e);font-size:11px}.dlc-inlineError>span{flex:1;min-width:0;overflow-wrap:anywhere}.dlc-inlineError .dlc-textButton{color:inherit}.dlc-loading{min-height:300px;display:flex;align-items:center;justify-content:center;gap:10px;color:var(--dsw-alias-label-secondary,#5c6570);font-size:13px}.dlc-spinner{width:18px;height:18px;border:2px solid var(--dsw-alias-border-l2,#e5e7eb);border-top-color:var(--dsw-alias-brand-primary,#4f6ef7);border-radius:50%;animation:dlc-spin .8s linear infinite}@keyframes dlc-spin{to{transform:rotate(360deg)}}
.dlc-empty,.dlc-error{max-width:620px;margin:60px auto;padding:46px;text-align:center}.dlc-emptyIcon{width:68px;height:68px;border-radius:20px;margin:0 auto 18px;display:grid;place-items:center;color:var(--dsw-alias-brand-primary,#4f6ef7);background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 10%,transparent)}.dlc-empty h1,.dlc-error h2{font-size:22px;margin:0 0 10px}.dlc-empty p,.dlc-error p{color:var(--dsw-alias-label-secondary,#5c6570);font-size:13px;line-height:21px;max-width:460px;margin:0 auto 22px}.dlc-error{border-color:var(--dsw-alias-state-error-primary,#cf222e)}.dlc-muted,.dlc-emptyInline{color:var(--dsw-alias-label-secondary,#5c6570);font-size:12px;line-height:20px}.dlc-complete{text-align:center;padding:36px 10px;color:var(--dsw-alias-state-success-primary,#297a4b)}.dlc-complete h3{color:var(--dsw-alias-label-primary,#1f2328);margin:12px 0 6px}.dlc-complete p{color:var(--dsw-alias-label-secondary,#5c6570);font-size:12px;line-height:20px}
.dlc-dialogBackdrop{position:absolute;inset:0;z-index:20;display:grid;place-items:center;padding:30px;background:var(--dsw-alias-bg-mask-1,rgba(0,0,0,.32))}.dlc-dialog{width:min(820px,100%);max-height:100%;display:flex;flex-direction:column;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:16px;background:var(--dsw-alias-bg-layer-1,#fff);box-shadow:0 20px 50px var(--dsw-alias-bg-mask-3,rgba(0,0,0,.24));overflow:hidden}.dlc-dialog>header{display:flex;justify-content:space-between;align-items:center;padding:20px 24px;border-bottom:1px solid var(--dsw-alias-border-l2,#e5e7eb)}.dlc-dialog>header h2{margin:3px 0 0;font-size:19px}.dlc-iconButton{width:32px;height:32px;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary,#5c6570);display:grid;place-items:center}.dlc-iconButton:hover{background:var(--dsw-alias-interactive-bg-hover,#f0f2f5)}.dlc-dialogBody{overflow:auto;padding:22px 24px}.dlc-goalSheet{padding:17px;border-radius:10px;background:var(--dsw-alias-bg-layer-2,#f6f8fa)}.dlc-goalSheet h3{font-size:12px;margin:0 0 7px}.dlc-goalSheet p,.dlc-goalSheet li{font-size:12px;line-height:20px;color:var(--dsw-alias-label-secondary,#5c6570)}.dlc-goalSheet p{margin:0}.dlc-goalSheet dl{display:flex;gap:35px;margin:13px 0}.dlc-goalSheet dl div{display:flex;gap:8px;font-size:11px}.dlc-goalSheet dt{color:var(--dsw-alias-label-tertiary,#8b93a1)}.dlc-goalSheet dd{margin:0}.dlc-planStage{margin-top:22px}.dlc-planStage>h3{font-size:14px;margin:0 0 9px}.dlc-planStage article{display:flex;align-items:flex-start;gap:12px;padding:11px 0;border-bottom:1px solid var(--dsw-alias-border-l2,#e5e7eb)}.dlc-planStage article>span{flex:none;margin-top:3px}.dlc-planStage strong{font-size:12px}.dlc-planStage p{margin:4px 0 0;color:var(--dsw-alias-label-secondary,#5c6570);font-size:11px;line-height:18px}
@media(max-width:1050px){.dlc-row{grid-template-columns:1fr}.dlc-hero{padding:22px}.dlc-stageLessons{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:700px){.dlc-topbar{align-items:flex-start;padding:14px;flex-direction:column}.dlc-topActions{width:100%}.dlc-subject{flex:1;min-width:0}.dlc-content{padding:14px}.dlc-hero{flex-direction:column;align-items:flex-start}.dlc-progress{align-self:center}.dlc-stageBar{grid-template-columns:1fr}.dlc-stageTrack{margin-bottom:3px}.dlc-stageLessons{grid-template-columns:1fr}.dlc-dialogBackdrop{padding:12px}}
`;

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'learning-coach: dictionaries');
      const t = ctx.locale.bind(NS);
      ctx.effect(() => {
        const style = document.createElement('style');
        style.id = 'dsh-learning-coach/panel';
        style.textContent = STYLE;
        (document.head || document.documentElement).append(style);
        return () => style.remove();
      }, 'learning-coach: panel styles');

      const register = (slot, options, component) => {
        try {
          ctx.slots.inject(slot, () => ctx.slots.register({ name: slot, ...options }, component));
        } catch (error) {
          console.warn(`learning-coach: registering ${slot} failed`, error);
        }
      };
      register('main', { key: PANEL_ID, locale: NS }, () => h('div', { className: 'dlc-host' }, h(App, { ctx, t })));
      register('sidebar.panellist', { id: PANEL_ID, order: 2, label: () => t('nav'), locale: NS }, (owner = {}) => h(Icon, { name: 'book', size: owner.size || 17 }));
    }

    exports.inject = ['slots', 'locale'];
    exports.apply = apply;
    return module.exports;
  },
});
