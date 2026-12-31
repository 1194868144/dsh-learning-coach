/**
 * Client entry module: overview hook, top-level App router, plugin registration,
 * and test exports.
 */

/* global React, h, exports, zh, en, STYLE */

import {
  figureBoxRect,
  figureLabelAnchor,
  figureLinkPath,
  figureNodeHeight,
  figureRevealDelays,
  figureShapeGeometry,
  layoutFigure,
} from '../figure-geometry.js';
import {
  GENERATE_ROUTE,
  NS,
  PANEL_ID,
  ROUTE,
  lastOverviewSurface,
  loadModelCatalog,
  overviewNeedsFallback,
  pendingLectureWrites,
  postLecturePosition,
  readJsonResponse,
  requestDataDir,
} from './api.js';
import {
  audioCompletion,
  nextBoardRatio,
} from './tts.js';
import {
  startClassroomWatch,
  subscribeClassroom,
  takePendingClassroomCommand,
} from './classroom.js';
import {
  boardNodeIds,
  boardSheetsAt,
  boardStateAt,
  buildBoard,
  codeNodeHeight,
  exportScaleForBoard,
  fitPageCamera,
  followStepCamera,
  narrationCaption,
  narrationParagraphs,
  narrationSuffix,
  narrationWindows,
  pageShape,
  practiceNodeHeight,
  stepNodeHeight,
  stepWindows,
  taughtNodeIds,
  textNodeHeight,
  wirePath,
} from './board.js';
import {
  deliverPromptToSession,
  targetWorkspaceId,
} from './session-target.js';
import {
  Empty,
  Icon,
  LearningMark,
  PalettePicker,
  PanelBoundary,
  SubjectPicker,
  WorkspaceFooter,
  usePalette,
} from './components.js';
import {
  LearningHome,
  allPlanLessons,
  currentPlanLesson,
  heroTitleParts,
  homeConsolidation,
  isReviewCardDue,
  lessonBrief,
  lessonMark,
  nextLearningPoint,
  planProgress,
  collectDueReview,
  sourceChip,
} from './pages/home.js';
import { LearningPlan } from './pages/plan.js';
import { KnowledgeMap, useKnowledge } from './pages/map.js';
import { LearningNotes, logText } from './pages/notes.js';
import { LectureView, pinnedLessonId } from './pages/lecture.js';
import { VerifyView, renderVerifyMathExpr, renderVerifyRichText } from './pages/verify.js';
import { LearningSettings } from './pages/settings.js';

let lectureViewMemory = false;
let lectureSessionMemory = null;
let lectureLessonMemory = null;
let verifyViewMemory = false;
let verifyLessonMemory = null;
let deskViewMemory = 'panel';
let layoutService = null;

export function useOverview() {
  // Keep the last rendered desk in memory so closing and reopening the panel
  // does not blank the page or fall back to a different subject while the
  // refresh is in flight. The cached copy is shown first, then silently
  // revalidated.
  // A cached selection that has no plan may belong to a subject that was
  // removed; don't paint an empty desk from it while the fresh read runs.
  const [state, setState] = React.useState(() => (
    lastOverviewSurface.data?.plan
      ? { data: lastOverviewSurface.data, loading: false, error: null }
      : { data: null, loading: true, error: null }
  ));
  const request = React.useRef(0);
  const load = React.useCallback(async (subject, quiet = false) => {
    const serial = ++request.current;
    if (!quiet) setState((old) => ({ ...old, loading: true, error: null }));
    try {
      const url = subject ? `${ROUTE}?subject=${encodeURIComponent(subject)}` : ROUTE;
      const response = await fetch(url, { headers: { accept: 'application/json' }, credentials: 'same-origin' });
      const body = await response.json();
      if (!response.ok || !body.ok) throw new Error(body.error || `${response.status}`);
      if (overviewNeedsFallback(body, subject)) {
        if (serial === request.current) {
          // Drop the removed subject from the remount cache, then re-read the
          // default desk (normally the first real subject with a plan).
          lastOverviewSurface.subject = null;
          lastOverviewSurface.data = null;
          setState({ data: null, loading: true, error: null });
          await load(undefined, quiet);
        }
        return;
      }
      if (serial === request.current) {
        const hasPlan = Boolean(body.plan);
        lastOverviewSurface.subject = hasPlan ? (body.subject || subject || null) : null;
        lastOverviewSurface.data = hasPlan ? body : null;
        setState({ data: body, loading: false, error: null });
      }
    } catch (error) {
      if (serial === request.current) setState((old) => ({ ...old, loading: false, error: error.message || String(error) }));
    }
  }, []);
  React.useEffect(() => {
    let alive = true;
    (async () => {
      // The panel may have just been closed from the player. Let that
      // keepalive write land before the overview re-reads the plan.
      if (pendingLectureWrites.size) {
        await Promise.allSettled([...pendingLectureWrites]);
      }
      if (alive) await load(lastOverviewSurface.subject || undefined);
    })();
    return () => { alive = false; };
  }, [load]);
  return { ...state, load };
}

export function App({ ctx, t }) {
  const { data, loading, error, load } = useOverview();
  const knowledge = useKnowledge();
  const [palette, setPalette] = usePalette();
  const [view, setView] = React.useState(deskViewMemory);
  const navRef = React.useRef(null);
  const mainRef = React.useRef(null);
  const [navSlider, setNavSlider] = React.useState({ left: 0, width: 0, ready: false });
  const [mapDueOnly, setMapDueOnly] = React.useState(false);
  const [switchingGenLessonId, setSwitchingGenLessonId] = React.useState(null);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [subjectLoading, setSubjectLoading] = React.useState(false);
  const [actionError, setActionError] = React.useState('');
  const [lectureOpen, setLectureOpenState] = React.useState(lectureViewMemory);
  // Which lesson the player shows. The 讲义 buttons snapshot the plan's
  // current lesson when they open the player instead of passing null: a
  // null used to mean "follow the plan", and the write-back that completes
  // a board then advanced the plan and swapped the finished board for the
  // next lesson's deck. Null only survives for a player that has not
  // resolved its lesson yet.
  const [lectureLessonId, setLectureLessonIdState] = React.useState(lectureLessonMemory);
  const [verifyOpen, setVerifyOpenState] = React.useState(verifyViewMemory);
  const [verifyLessonId, setVerifyLessonIdState] = React.useState(verifyLessonMemory);
  // Set when the coach calls the class: the player starts the deck by itself
  // instead of waiting for a click on the start card.
  const [autoStart, setAutoStart] = React.useState(false);
  const setLectureLessonId = React.useCallback((lessonId) => {
    lectureLessonMemory = lessonId;
    setLectureLessonIdState(lessonId);
  }, []);
  const setLectureOpen = React.useCallback((value) => {
    lectureViewMemory = value;
    setLectureOpenState(value);
  }, []);
  const setVerifyLessonId = React.useCallback((lessonId) => {
    verifyLessonMemory = lessonId;
    setVerifyLessonIdState(lessonId);
  }, []);
  const setVerifyOpen = React.useCallback((value) => {
    verifyViewMemory = value;
    setVerifyOpenState(value);
  }, []);
  const generationSession = React.useRef(lectureSessionMemory);
  // A pinned lesson stays viewable when the plan runs out of current
  // lessons — that is exactly the moment a board finishes and used to be
  // closed/blanked. Only an unpinned player closes on "no current lesson".
  React.useEffect(() => {
    if (data && !data.current && !lectureLessonId) setLectureOpen(false);
  }, [data, data?.current?.lesson?.id, lectureLessonId, setLectureOpen]);
  React.useEffect(() => { setMenuOpen(false); }, [view]);
  // Reopening the panel should land on the same desk page (home / map /
  // plan / notes), not reset to the home tab.
  React.useEffect(() => { deskViewMemory = view; }, [view]);
  // Each desk page and each subject is its own reading context: carry the
  // reader back to the top instead of inheriting the previous scroll offset.
  React.useLayoutEffect(() => {
    const main = mainRef.current;
    if (main) main.scrollTop = 0;
  }, [view, data?.subject, lectureOpen, verifyOpen, lectureLessonId, verifyLessonId]);
  React.useEffect(() => {
    if (view === 'map' && data?.subject) knowledge.load(data.subject);
  }, [view, data?.subject, knowledge.load]);
  const openChat = React.useCallback((prompt) => {
    setActionError('');
    try {
      const workspace = ctx.get('uiWorkspace');
      const workspaces = ctx.get('workspaces');
      const sessions = ctx.get('sessions');
      const workspaceId = targetWorkspaceId(
        workspaces?.list?.getSnapshot?.(),
        sessions?.list?.getSnapshot?.(),
      );
      if (workspaceId && typeof workspace?.openWorkspace === 'function'
        && (typeof sessions?.scope === 'function' || typeof sessions?.binding === 'function')) {
        // openWorkspace reveals the conversation and closes this panel. The
        // beforeOpen callback runs with the new session's mainView retained,
        // so the scoped conversation service can submit the prompt directly.
        const opening = workspace.openWorkspace(workspaceId, (sessionId) => {
          void deliverPromptToSession(ctx, sessionId, prompt).catch((error) => {
            console.warn('learning-coach: could not deliver prompt', error);
          });
        });
        if (opening && typeof opening.catch === 'function') {
          opening.catch((error) => {
            console.warn('learning-coach: could not open workspace session', error);
            setActionError(t('sessionStartFailed'));
          });
        }
        return;
      }
      if (typeof workspace?.startSession !== 'function') {
        setActionError(t('sessionStartFailed'));
        return;
      }
      // startSession's replaceMain(..., 'reveal') closes the panel atomically.
      // Closing it first would abort the navigation started here.
      workspace.startSession(undefined, { prompt, whenDraftExists: 'append' });
    } catch (error) {
      console.warn('learning-coach: could not start chat', error);
      setActionError(t('sessionStartFailed'));
    }
  }, [ctx, t]);
  const openChatPanel = React.useCallback(() => {
    setActionError('');
    const workspace = ctx.get('uiWorkspace');
    const sessionId = generationSession.current;
    if (sessionId && typeof workspace?.openSession === 'function') {
      try {
        // openSession also uses reveal and closes this panel itself.
        workspace.openSession(sessionId);
        return;
      } catch (error) {
        console.warn('learning-coach: could not open session', error);
        setActionError(t('sessionStartFailed'));
        return;
      }
    }
    // No specific session to open: reveal the current conversation instead.
    const layout = layoutService || ctx.get('layout');
    if (typeof layout?.selectPanel === 'function') layout.selectPanel(null);
  }, [ctx]);
  const current = data?.current?.lesson;
  const continuePrompt = current
    ? t('continuePrompt', { subject: data?.subject, id: current.id, title: current.title })
    : null;
  // "Continue learning" and the knowledge map both used to open a brand-new
  // chat session, which turned every lesson into a Q&A round trip. Lectures
  // are the intended path now, so these entry points open the player and
  // only fall back to chat when the plan has no lesson to play.
  const openLessonLecture = React.useCallback((lessonId) => {
    if (!lessonId) return;
    setActionError('');
    setVerifyOpen(false);
    setLectureLessonId(lessonId);
    setLectureOpen(true);
  }, [setLectureOpen, setVerifyOpen]);
  // A classroom command names its lesson. Falling back to the plan's current
  // lesson keeps an older command from opening a blank player.
  const dataRef = React.useRef(data);
  dataRef.current = data;
  const enterClassroom = React.useCallback((command) => {
    const lessonId = command?.lessonId || dataRef.current?.current?.lesson?.id || null;
    if (lessonId) openLessonLecture(lessonId);
    setAutoStart(Boolean(lessonId));
  }, [openLessonLecture]);
  React.useEffect(() => {
    // A command that landed before this panel existed is claimed on mount;
    // afterwards the module-level watcher delivers straight through.
    const queued = takePendingClassroomCommand();
    if (queued) enterClassroom(queued);
    return subscribeClassroom(enterClassroom);
  }, [enterClassroom]);
  // The top-bar and home 讲义 buttons used to pass null ("follow the plan"),
  // which let an overview refresh re-target an open player. Resolve the
  // lesson at click time; the player never re-targets by itself.
  const openLecture = React.useCallback(() => {
    if (!current?.id) return;
    openLessonLecture(current.id);
  }, [current?.id, openLessonLecture]);
  // "Continue" resumes the lecture, matching the home page's promise and the
  // 0.12.0 behaviour. Chat is only the fallback when the plan has no lesson.
  const openSession = React.useCallback(() => {
    if (current?.id) {
      openLessonLecture(current.id);
      return;
    }
    openChat(continuePrompt);
  }, [current?.id, openLessonLecture, openChat, continuePrompt]);
  const openLearnPoint = React.useCallback((item) => {
    if (!item?.lesson?.id) return;
    openChat(t('pointPrompt', {
      subject: data?.subject,
      id: item.lesson.id,
      title: item.lesson.title || item.lesson.id,
      index: item.point,
      point: item.text || '',
    }));
  }, [data?.subject, openChat, t]);
  const createPlan = React.useCallback(() => openChat(t('createPrompt')), [openChat, t]);
  const openLesson = React.useCallback((lessonId) => {
    const lesson = data?.plan?.stages?.flatMap((stage) => stage.lessons).find((item) => item.id === lessonId);
    if (!lesson) return;
    openLessonLecture(lesson.id);
  }, [data?.plan, openLessonLecture]);
  const startProbe = React.useCallback(() => {
    openChat(t('probePrompt', { subject: data?.subject }));
  }, [data?.subject, openChat, t]);
  const openVerifyChat = React.useCallback((lessonItem) => {
    const target = lessonItem || current;
    if (!target?.id) return;
    openChat(t('lectureVerifyPrompt', { subject: data?.subject, id: target.id, title: target.title || target.id }));
  }, [current, data?.subject, openChat, t]);
  const openVerifyRoom = React.useCallback((lessonItem) => {
    const target = lessonItem || current;
    if (!target?.id) return;
    setActionError('');
    setAutoStart(false);
    setLectureOpen(false);
    setVerifyLessonId(target.id);
    setVerifyOpen(true);
  }, [current, setLectureOpen, setVerifyLessonId, setVerifyOpen]);
  const openReview = React.useCallback((item) => {
    if (!item?.lessonId) return;
    openChat(t('reviewPointPrompt', {
      subject: data?.subject,
      id: item.lessonId,
      title: item.lessonTitle || item.lessonId,
      point: item.point,
      pointLabel: item.pointLabel || `#${item.point}`,
    }));
  }, [data?.subject, openChat, t]);
  const refresh = React.useCallback(() => {
    load(data?.subject);
    if (view === 'map') knowledge.load(data?.subject);
  }, [data?.subject, knowledge.load, load, view]);

  // After finishing a lesson, "Generate next" needs to know which lesson
  // we just came from, so the new generation can bridge from it.
  const switchLessonForNext = React.useCallback(async (nextLessonId) => {
    if (!nextLessonId) return;
    const previousId = lectureLessonId || data?.current?.lesson?.id || null;
    if (previousId === nextLessonId) return;
    // Move the player to the new lesson. LectureView checks PROGRESS_ROUTE
    // on 404 and switches straight into generating progress polling.
    setSwitchingGenLessonId(nextLessonId);
    setLectureLessonId(nextLessonId);
    try {
      await fetch(GENERATE_ROUTE, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ subject: data?.subject, lessonId: nextLessonId, fromLessonId: previousId }),
      }).catch(() => {});
      await load(data?.subject, true);
    } catch { /* LectureView shows progress error + retry if it failed */ }
    finally {
      setSwitchingGenLessonId((active) => (active === nextLessonId ? null : active));
    }
  }, [lectureLessonId, data?.subject, data?.current?.lesson?.id, load]);
  const navigate = React.useCallback((nextView, options) => {
    setView(nextView);
    if (nextView === 'map') {
      setMapDueOnly(Boolean(options?.dueOnly));
      if (data?.subject) knowledge.load(data.subject);
    }
  }, [data?.subject, knowledge.load]);
  const selectSubject = React.useCallback(async (subject) => {
    if (!subject || subject === data?.subject) return;
    setSubjectLoading(true);
    setActionError('');
    try {
      await load(subject);
      if (view === 'map') await knowledge.load(subject);
    } catch (failure) {
      console.warn('learning-coach: could not switch subject', failure);
      setActionError(t('refreshFailed'));
    } finally {
      setSubjectLoading(false);
    }
  }, [data?.subject, knowledge.load, load, t, view]);
  const refreshError = data?.plan && (error || data.error) ? (error || data.error) : null;
  const knowledgeForSubject = knowledge.data && knowledge.data.subject === data?.subject ? knowledge.data : null;
  const mapView = view !== 'map' ? null
    : knowledge.error && !knowledgeForSubject ? h('div', { className: 'dlc-card dlc-error', role: 'alert' },
      h('h2', null, t('knowledgeError')), h('p', null, knowledge.error),
      h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: () => knowledge.load(data?.subject) }, t('retry')))
      : knowledgeForSubject?.graph ? h(KnowledgeMap, {
          data: knowledgeForSubject, overview: data, t, onProbe: startProbe, onOpenLesson: openLesson,
          onReviewPoint: openReview, dueOnly: mapDueOnly, onToggleDueOnly: () => setMapDueOnly((value) => !value),
        })
        : knowledge.loading || data?.subject ? h('div', { className: 'dlc-loading', role: 'status' }, h('span', { className: 'dlc-spinner' }), t('knowledgeLoading'))
          : h('section', { className: 'dlc-card dlc-mapEmpty' }, h('h2', null, t('knowledgeEmpty')));
  const navItems = [
    { id: 'panel', label: t('homeNav'), icon: 'book' },
    { id: 'map', label: t('viewMap'), icon: 'map' },
    { id: 'plan', label: t('planNav'), icon: 'route' },
    { id: 'notes', label: t('notesNav'), icon: 'check' },
  ];
  const activeSubject = data?.subjects?.find((item) => item.subject === data?.subject) || null;
  const planBySubject = React.useMemo(() => {
    const map = new Map();
    for (const item of data?.plans || []) {
      if (item?.subject) map.set(item.subject, item);
    }
    return map;
  }, [data?.plans]);
  const subjectMeta = React.useCallback((subject) => {
    const planItem = planBySubject.get(subject);
    if (!planItem) return null;
    const stats = planProgress(planItem);
    const cur = currentPlanLesson(planItem)?.lesson;
    return {
      percent: stats.percent,
      subtitle: cur ? `${t('currentPrefix')} · ${cur.title}` : t('completedRoute'),
    };
  }, [planBySubject, t]);
  React.useEffect(() => {
    const measure = () => {
      const nav = navRef.current;
      if (!nav) return;
      const activeButton = nav.querySelector('button.is-active');
      if (!activeButton || activeButton.offsetWidth <= 0) {
        setNavSlider((old) => (old.ready ? { left: 0, width: 0, ready: false } : old));
        return;
      }
      const nextLeft = activeButton.offsetLeft;
      const nextWidth = activeButton.offsetWidth;
      setNavSlider((old) => (
        old.ready && old.left === nextLeft && old.width === nextWidth
          ? old
          : { left: nextLeft, width: nextWidth, ready: true }
      ));
    };
    const raf = typeof requestAnimationFrame === 'function' ? requestAnimationFrame(measure) : null;
    window.addEventListener('resize', measure);
    let observer = null;
    if (typeof ResizeObserver === 'function' && navRef.current) {
      observer = new ResizeObserver(measure);
      observer.observe(navRef.current);
      if (navRef.current.parentElement) observer.observe(navRef.current.parentElement);
    }
    return () => {
      if (raf != null && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
      observer?.disconnect();
    };
  }, [view, Boolean(data?.plan), lectureOpen]);
  const renderNav = (className, toggleAttribute = false, withSlider = false) => h('nav', {
    className,
    role: 'group',
    'aria-label': t('learningDesk'),
    ref: withSlider ? navRef : undefined,
  },
    withSlider && navSlider.ready
      ? h('span', {
        className: 'dlc-navSlider',
        'aria-hidden': true,
        style: { width: `${navSlider.width}px`, transform: `translateX(${navSlider.left}px)` },
      })
      : null,
    ...navItems.map((item) => h('button', {
      key: item.id, className: view === item.id ? 'is-active' : '', type: 'button', onClick: () => navigate(item.id),
      'aria-pressed': view === item.id,
      ...(toggleAttribute && item.id === 'panel' ? { 'data-nav': 'panel' } : {}),
    }, h(Icon, { name: item.icon, size: 14 }), h('span', null, item.label))));
  return h('div', { className: 'dlc-panel', 'data-panel': PANEL_ID, 'data-dlc-palette': palette },
    !lectureOpen && !verifyOpen ? h('header', { className: 'dlc-topbar' },
      h('div', { className: 'dlc-brand' },
        h('span', { className: 'dlc-brandMark' }, h(LearningMark, { size: 26 })),
        h('div', { className: 'dlc-brandCopy' }, h('strong', null, t('learningDesk')), h('span', null, t('subjectCount', { count: data?.plans?.length || 0 }))),
      ),
      data?.plan ? h(React.Fragment, null,
        renderNav('dlc-mainNav dlc-viewSwitch', false, true),
        h('div', { className: 'dlc-topActions' },
          data?.subjects?.length ? h(SubjectPicker, {
            subjects: data.subjects,
            activeSubject,
            value: data?.subject || '',
            disabled: subjectLoading,
            onChange: selectSubject,
            getMark: lessonMark,
            getMeta: subjectMeta,
            'aria-label': activeSubject ? `${t('studyData')} · ${lessonMark(activeSubject.subject)} · ${activeSubject.title}` : t('studyData'),
            ariaLabel: activeSubject ? `${t('studyData')} · ${lessonMark(activeSubject.subject)} · ${activeSubject.title}` : t('studyData'),
            title: activeSubject ? `${lessonMark(activeSubject.subject)} · ${activeSubject.title}` : undefined,
            t,
          }) : null,
          view === 'panel' && current ? h('button', { className: 'dlc-iconButton dlc-lectureButton', type: 'button', onClick: openLecture }, h(Icon, { name: 'play', size: 14 }), t('lecture')) : null,
          h(PalettePicker, { palette, onChange: setPalette, t }),
          h('button', { className: 'dlc-iconButton dlc-refreshButton', type: 'button', onClick: refresh, disabled: loading || knowledge.loading, title: t('refresh'), 'aria-label': t('refresh') }, h(Icon, { name: 'refresh', size: 16 })),
          h('button', { className: 'dlc-menuButton', type: 'button', onClick: () => setMenuOpen((open) => !open), 'aria-expanded': menuOpen, 'aria-label': t('menu') }, menuOpen ? '×' : '☰', h('span', null, t('menu'))),
        ),
      ) : h('div', { className: 'dlc-topActions' },
        h(PalettePicker, { palette, onChange: setPalette, t }),
      ),
      menuOpen && data?.plan ? h('div', { className: 'dlc-mobileMenu' }, renderNav('dlc-mobileNav')) : null,
    ) : null,
    h('main', { ref: mainRef, className: `dlc-content ${lectureOpen || verifyOpen ? 'dlc-contentLecture' : ''}` },
      verifyOpen ? h(VerifyView, {
        data,
        t,
        lessonId: verifyLessonId,
        onBack: () => setVerifyOpen(false),
        onOpenLecture: openLessonLecture,
        onOpenNextLesson: openLessonLecture,
        onChatFallback: openVerifyChat,
        onProgressRefresh: load,
      }) : lectureOpen ? h(LectureView, { data, t, chatError: actionError, onBack: () => { setAutoStart(false); setLectureOpen(false); }, onChat: openChatPanel, onPracticeChat: openVerifyRoom, lessonId: lectureLessonId, onProgressRefresh: load, onSwitchLesson: switchLessonForNext, onOpenLesson: openLessonLecture, switchingGenLessonId, autoStart, onAutoStarted: () => setAutoStart(false) }) : h(React.Fragment, null,
      actionError ? h('div', { className: 'dlc-inlineError', role: 'alert' },
        h(Icon, { name: 'clock', size: 15 }),
        h('span', null, actionError),
        h('button', { className: 'dlc-textButton', type: 'button', onClick: () => setActionError('') }, t('close')),
      ) : null,
      refreshError ? h('div', { className: 'dlc-inlineError', role: 'alert' },
        h(Icon, { name: 'clock', size: 15 }),
        h('span', null, `${t('refreshFailed')} · ${refreshError}`),
        h('button', { className: 'dlc-textButton', type: 'button', onClick: () => load(data?.subject) }, t('retry')),
      ) : null,
      loading && !data ? h('div', { className: 'dlc-loading', role: 'status' }, h('span', { className: 'dlc-spinner' }), t('loading')) : null,
      error && !data ? h('div', { className: 'dlc-card dlc-error', role: 'alert' }, h('h2', null, t('errorTitle')), h('p', null, error), h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: () => load(data?.subject) }, t('retry'))) : null,
      data?.error && !data.plan ? h('div', { className: 'dlc-card dlc-error', role: 'alert' }, h('h2', null, t('errorTitle')), h('p', null, data.error), h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: () => load(data?.subject) }, t('retry'))) : null,
      data && !data.plan && !data.error && !loading ? h(Empty, { t, onCreate: createPlan }) : null,
      data?.plan && view !== 'map' ? h(React.Fragment, null,
      view === 'panel' ? h(LearningHome, { data, plans: data.plans || [], t, onLecture: openLecture, onLearnPoint: openLearnPoint, onNavigate: navigate, onSubject: selectSubject, onReviewLesson: openReview })
          : view === 'plan' ? h(LearningPlan, { data, plans: data.plans || [], t, onSubject: selectSubject, onNavigate: navigate, onOpenLesson: openLesson })
        : h(LearningNotes, { data, t, onContinue: openSession, onNavigate: navigate, onRefresh: () => load(data.subject, true) }),
      ) : null,
      data?.plan && view === 'map' ? h('div', { className: 'dlc-page dlc-mapPage' },
        knowledge.error && knowledge.data ? h('div', { className: 'dlc-inlineError', role: 'alert' },
          h(Icon, { name: 'clock', size: 15 }), h('span', null, `${t('knowledgeError')} · ${knowledge.error}`),
          h('button', { className: 'dlc-textButton', type: 'button', onClick: () => knowledge.load(data?.subject) }, t('retry'))) : null,
        mapView,
        h(WorkspaceFooter, { plan: data.plan, t }),
      ) : null,
      ),
    ),
  );
}

export function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'learning-coach: dictionaries');
  const t = ctx.locale.bind(NS);
  layoutService = null;
  try {
    ctx.inject(['layout'], (scoped) => { layoutService = scoped.layout; });
  } catch { /* older hosts expose layout through ctx.get only */ }
  // Module-level, not panel-level: the coach usually calls the class while the
  // user is reading the conversation and the panel is not mounted.
  startClassroomWatch(ctx, { layout: () => layoutService || ctx.get('layout') });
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
  register('main', { key: PANEL_ID, locale: NS }, () => h('div', { className: 'dlc-host' }, h(PanelBoundary, null, h(App, { ctx, t }))));  register('sidebar.panellist', { id: PANEL_ID, order: 2, label: () => t('nav'), locale: NS }, (owner = {}) => h(Icon, { name: 'book', size: owner.size || 17 }));
  register('settings.section', { id: 'learning-panel', order: 30, label: () => t('settingsNav'), locale: NS }, () => h(LearningSettings, { t }));
  register('settings.section.icon', { id: 'learning-panel', order: 30, label: () => t('settingsNav'), locale: NS }, (owner = {}) => h(Icon, { name: 'book', size: owner.size || 18 }));
}

exports.inject = ['slots', 'locale'];
exports.apply = apply;
// Pure layout helpers are exported for regression tests only; the host
// ignores unknown client exports.
exports.__overview = { lastOverviewSurface, overviewNeedsFallback, useOverview };
exports.__dataDir = { request: requestDataDir };
// The tolerant response reader is exported for the model-card regression tests.
exports.__model = { readJsonResponse, loadModelCatalog };
exports.__board = { buildBoard, pageShape, fitPageCamera, followStepCamera, wirePath, exportScaleForBoard, boardSheetsAt, narrationParagraphs, narrationWindows, narrationCaption, narrationSuffix, textNodeHeight, codeNodeHeight, practiceNodeHeight, stepNodeHeight, stepWindows, nextBoardRatio, audioCompletion, layoutFigure, figureRevealDelays, figureNodeHeight, figureBoxRect, figureLinkPath, figureShapeGeometry, figureLabelAnchor, boardStateAt, boardNodeIds };
// Read-only view models behind the workspace pages, exported for tests.
  exports.__ui = { allPlanLessons, currentPlanLesson, planProgress, nextLearningPoint, heroTitleParts, lessonBrief, lessonMark, sourceChip, logText, taughtNodeIds, pinnedLessonId, isReviewCardDue, collectDueReview, homeConsolidation };
// Lecture position flush, exported so the remount/persistence contract can
// be tested without rendering the player.
exports.__progress = { postLecturePosition };
// Exported for the LectureView render regression test.
exports.__lecture = { LectureView };
exports.__verify = { renderVerifyMathExpr, renderVerifyRichText };
