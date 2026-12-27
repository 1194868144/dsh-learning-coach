/**
 * Interactive Lecture board player view and lesson-latch helper.
 */

/* global React, h */

import {
  ASK_ROUTE,
  GENERATE_ROUTE,
  LECTURE_ROUTE,
  PROGRESS_ROUTE,
  TTS_CONFIG_ROUTE,
  clamp,
  clearLectureResume,
  postLecturePosition,
  readLectureResume,
  writeLectureResume,
} from '../api.js';
import {
  BoardNode,
  WIDE_LAYOUT_MIN,
  boardNodeIds,
  boardSheetsAt,
  boardStateAt,
  buildBoard,
  exportBoardJpeg,
  fitPageCamera,
  followStepCamera,
  narrationCaption,
  narrationSuffix,
  taughtNodeIds,
  wirePath,
} from '../board.js';
import { Icon, answerInk, formatSeconds } from '../components.js';
import { MaterialDrawer, SourcesPanel } from './materials.js';
import { SpeechSettings } from './settings.js';
import {
  BOARD_VOICE_PREWARM_CLIPS,
  BOARD_VOICE_LOOKAHEAD,
  NARRATION_RATES,
  BoardVoiceStream,
  TTS_SAMPLE_RATE,
  audioCompletion,
  boardVoiceSequence,
  boardVoiceText,
  narrationRateLabel,
  normalizeNarrationRate,
  decodeBoardVoiceClip,
  ensureBoardAudioContext,
  ensurePcmWorklet,
  fetchBoardStepAudio,
  nextBoardVoicePositions,
  nextBoardRatio,
  nextSingleBoardPosition,
  streamPcmSpeech,
  unlockBoardAudio,
} from '../tts.js';

/**
 * The player owns exactly one lesson for as long as it is open.
 *
 * It used to follow the plan's current lesson instead. Finishing a board
 * writes progress back, that write completes the lesson, the plan advances,
 * and the player re-targeted itself at the next lesson mid-class: the board
 * the learner had just walked vanished at the moment the next lesson
 * started. So an explicit request wins, and the first lesson the player
 * resolves is latched rather than re-read from every overview refresh.
 *
 * @param {string|null} requested lesson the caller asked for (map, "next lesson")
 * @param {string|null} latched lesson already pinned by this player
 * @param {string|undefined} currentLessonId the plan's current lesson, only used to latch the first time
 */
export function pinnedLessonId(requested, latched, currentLessonId) {
  if (requested) return requested;
  return latched || currentLessonId || null;
}

export function LectureView({ data, t, chatError, onBack, onChat, onPracticeChat, lessonId, onProgressRefresh, onSwitchLesson, onOpenLesson, switchingGenLessonId, autoStart = false, onAutoStarted }) {
  // Pin the lesson on every render: an explicit `lessonId` (knowledge map,
  // in-player switcher, "generate next lesson") replaces it; otherwise the
  // first one resolved stays put even when the plan moves on.
  const pinnedRef = React.useRef(null);
  pinnedRef.current = pinnedLessonId(lessonId, pinnedRef.current, data?.current?.lesson?.id);
  const pinnedId = pinnedRef.current;
  const planned = pinnedId
    ? (data?.plan?.stages || []).flatMap((stage) => stage.lessons).find((item) => item.id === pinnedId) || null
    : null;
  const current = pinnedId ? planned : data?.current?.lesson;
  const [state, setState] = React.useState({ loading: true, deck: null, error: '' });
  const [config, setConfig] = React.useState(null);
  const [ttsConfigOpen, setTtsConfigOpen] = React.useState(false);
  const ttsReturnFocusRef = React.useRef(null);
  const ttsDialogRef = React.useRef(null);
  const lectureRootRef = React.useRef(null);
  const [index, setIndex] = React.useState(0);
  const indexRef = React.useRef(index);
  const [started, setStarted] = React.useState(false);
  const [playing, setPlaying] = React.useState(false);
  const [narrationRate, setNarrationRate] = React.useState(() => {
    // Normalise loaded values so a stale/edited preference cannot break audio.
    try { return normalizeNarrationRate(window.localStorage.getItem('dsh-learning-coach:narration-rate')); }
    catch { return 1; }
  });
  const [narrationRatePending, setNarrationRatePending] = React.useState(false);
  const [rateMenuOpen, setRateMenuOpen] = React.useState(false);
  const rateMenuRef = React.useRef(null);
  const rateButtonRef = React.useRef(null);
  const rateOptionRefs = React.useRef([]);
  const [ended, setEnded] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [audioError, setAudioError] = React.useState('');
  const [askOpen, setAskOpen] = React.useState(false);
  const [askText, setAskText] = React.useState('');
  const [askBusy, setAskBusy] = React.useState(false);
  const [askError, setAskError] = React.useState('');
  const [askAnswer, setAskAnswer] = React.useState(null);
  const [askHistory, setAskHistory] = React.useState([]);
  const [askHistoryOpen, setAskHistoryOpen] = React.useState(false);
  const [question, setQuestion] = React.useState(false);
  const [answer, setAnswer] = React.useState({ choice: null, submitted: false, skipped: false });
  const [revealed, setRevealed] = React.useState(() => new Set());
  // Board pages are replayed by hand, so the player keeps a step cursor
  // instead of a playhead: -1 is an empty board, 0 the first step.
  const [boardCursor, setBoardCursor] = React.useState(-1);
  const boardCursorRef = React.useRef(boardCursor);
  // Board audio: each step's `say` is synthesized on its own, so the voice
  // and the written line stay on the same step. 'idle' means "nothing
  // loaded yet", 'paused' keeps the loaded clip for 继续.
  const [boardPlaying, setBoardPlaying] = React.useState(false);
  const [boardAudio, setBoardAudio] = React.useState('idle');
  const [outlineOpen, setOutlineOpen] = React.useState(() => (
    typeof window === 'undefined' ? true : window.innerWidth >= 1180
  ));
  const [zenMode, setZenMode] = React.useState(false);
  const [pageOverview, setPageOverview] = React.useState(false);
  const pageOverviewRef = React.useRef(false);
  const [shortcutOpen, setShortcutOpen] = React.useState(false);
  const shortcutRef = React.useRef(null);
  const shortcutBtnRef = React.useRef(null);
  const [activeNode, setActiveNode] = React.useState(null);
  const [ratio, setRatio] = React.useState(0);
  const [camera, setCamera] = React.useState({ x: 70, y: 40, z: 0.78 });
  const [dragging, setDragging] = React.useState(false);
  const [manualView, setManualView] = React.useState(false);
  const [generating, setGenerating] = React.useState(false);
  const [progress, setProgress] = React.useState(null);
  const [startError, setStartError] = React.useState('');
  const [materialOpen, setMaterialOpen] = React.useState(false);
  const [sourcesOpen, setSourcesOpen] = React.useState(false);
  const [exporting, setExporting] = React.useState(false);
  const [now, setNow] = React.useState(() => Date.now());
  // The board has two shapes and the panel can be resized at any time, so the
  // viewport is measured rather than assumed.
  const [viewportSize, setViewportSize] = React.useState({ width: 0, height: 0 });
  const switchingGenRef = React.useRef(null);
  switchingGenRef.current = switchingGenLessonId || null;
  const viewportRef = React.useRef(null);
  const panRef = React.useRef(null);
  // Panning/zooming is an explicit request to look around. Keep the audio
  // and writing clock running, but stop the cinematic camera until the
  // user asks to follow again (double-click or the route button).
  const manualViewRef = React.useRef(false);
  const deckSerial = React.useRef(0);
  const audioCtxRef = React.useRef(null);
  const narrationRateRef = React.useRef(narrationRate);
  narrationRateRef.current = narrationRate;
  React.useEffect(() => {
    try { window.localStorage.setItem('dsh-learning-coach:narration-rate', String(narrationRate)); }
    catch { /* private-mode storage: the current-session value still works */ }
  }, [narrationRate]);
  React.useEffect(() => {
    if (!rateMenuOpen) return undefined;
    const onPointerDown = (event) => {
      if (!rateMenuRef.current?.contains(event.target)) setRateMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => document.removeEventListener('pointerdown', onPointerDown, true);
  }, [rateMenuOpen]);
  React.useEffect(() => {
    if (!rateMenuOpen) return;
    const selected = NARRATION_RATES.indexOf(normalizeNarrationRate(narrationRate));
    rateOptionRefs.current[selected]?.focus();
  }, [rateMenuOpen, narrationRate]);
  const workletNodeRef = React.useRef(null);
  const workletReadyRef = React.useRef(null);
  const sourcesRef = React.useRef([]);
  const materialSelectionRef = React.useRef(null);
  const abortRef = React.useRef(null);
  const tokenRef = React.useRef(0);
  const clockRef = React.useRef(null);
  const playedRef = React.useRef(0);
  const ratioRef = React.useRef(0);
  // Keep the last playhead of every page. Going back should reveal the
  // board as it was left, not erase it and write the same lines again.
  const pageRatioRef = React.useRef(new Map());
  // Throttle for persisting the resume point (see the play clock below).
  const lastResumeWriteRef = React.useRef({ ratio: -1, at: 0 });
  const startedAtRef = React.useRef(0);
  const estimateRef = React.useRef(18);
  const finishRef = React.useRef(null);
  const startSlideRef = React.useRef(null);
  const advanceTimerRef = React.useRef(null);
  const finishedIndexRef = React.useRef(-1);
  // Latest playable position, read by the unmount/pagehide flush paths.
  const positionRef = React.useRef(null);
  const streamStartedAtRef = React.useRef(0);
  const lastChunkAtRef = React.useRef(0);
  const streamDoneRef = React.useRef(false);
  const lastPlayedRef = React.useRef(0);
  const lastPlayedAtRef = React.useRef(0);
  const answerRef = React.useRef(answer);
  const lastFocusRef = React.useRef(0);
  const slideBaseRef = React.useRef(0);
  const askAbortRef = React.useRef(null);
  const askBaseRef = React.useRef({ index: 0, ratio: 0 });
  const askInputRef = React.useRef(null);
  // Board voice: raw clips are cached per lesson:page:step:voice:style, then
  // decoded once into AudioBuffers. boardEngineRef is the live gapless
  // scheduler; boardAutoRef remains the "keep going" switch.
  const boardEngineRef = React.useRef(null);
  const boardVoiceCacheRef = React.useRef(new Map());
  const boardDecodedRef = React.useRef(new Map());
  const boardResumeAfterQuestionRef = React.useRef(false);
  const boardAutoRef = React.useRef(false);
  // True while the current engine was started by clicking one sentence. Such
  // a run stops at the end of that sentence instead of walking the whole deck.
  const boardSingleRef = React.useRef(false);
  const boardStepRef = React.useRef(null);

  answerRef.current = answer;
  indexRef.current = index;
  boardCursorRef.current = boardCursor;

  const clearAdvance = React.useCallback(() => {
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  // A landscape page only pays off on a wide viewport; below the threshold the
  // single-column strip is the layout that stays readable, so the player picks
  // one per width and keeps the reader's own geometry for narrow panels.
  const wideLayout = !viewportSize.width || viewportSize.width >= WIDE_LAYOUT_MIN;
  // Deck loading reads node ids only, so it must not re-run when the width
  // flips; a ref keeps that call correct without adding a dependency.
  const wideRef = React.useRef(true);
  wideRef.current = wideLayout;
  const board = React.useMemo(
    () => (state.deck ? buildBoard(state.deck, { wide: wideLayout }) : null),
    [state.deck, wideLayout],
  );
  const byId = React.useMemo(() => new Map(board?.nodes.map((node) => [node.id, node]) || []), [board]);

  // Measure before the first paint: guessing the width would flash the wrong
  // composition on a narrow panel, and the board has exactly two shapes.
  React.useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return undefined;
    const measure = () => {
      const width = Math.round(viewport.clientWidth);
      const height = Math.round(viewport.clientHeight);
      setViewportSize((old) => (old.width === width && old.height === height ? old : { width, height }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);
  const slide = state.deck?.slides?.[index];
  const total = state.deck?.slides?.length || 0;
  // Every lesson in the plan, so a board that has already been taught stays
  // one click away after the plan moves on to the next lesson.
  const lessonOptions = React.useMemo(
    () => (data?.plan?.stages || []).flatMap((stage) => stage.lessons || []),
    [data?.plan],
  );
  const nextLesson = React.useMemo(() => {
    const hereIndex = lessonOptions.findIndex((item) => item.id === current?.id);
    return hereIndex >= 0 ? lessonOptions[hereIndex + 1] : null;
  }, [lessonOptions, current?.id]);
  const [nextHasLecture, setNextHasLecture] = React.useState(Boolean(nextLesson?.hasLecture));
  React.useEffect(() => {
    setNextHasLecture(Boolean(nextLesson?.hasLecture));
  }, [nextLesson?.id, nextLesson?.hasLecture]);
  React.useEffect(() => {
    if (!ended || !nextLesson?.id || !data?.subject) return undefined;
    let alive = true;
    const url = `${LECTURE_ROUTE}?subject=${encodeURIComponent(data.subject)}&lesson=${encodeURIComponent(nextLesson.id)}`;
    fetch(url, { headers: { accept: 'application/json' }, credentials: 'same-origin' })
      .then((response) => {
        if (!alive) return;
        if (response.ok) setNextHasLecture(true);
        else if (response.status === 404) setNextHasLecture(false);
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [ended, nextLesson?.id, data?.subject]);
  // A board deck is replayed step by step by hand. Slide decks keep the
  // audio clock they were designed around.
  const boardMode = state.deck?.presentation === 'board';
  const pageState = boardMode && slide ? boardStateAt(slide, boardCursor) : null;

  const clearBoardVoiceCache = React.useCallback(() => {
    const cache = boardVoiceCacheRef.current;
    // Raw WAV buffers and their decoded copies are owned by the page, not by
    // revocable blob URLs. Dropping the maps releases both on lesson switch.
    for (const entry of cache.values()) {
      Promise.resolve(entry).catch(() => {});
    }
    cache.clear();
    boardDecodedRef.current.clear();
  }, []);

  const openTtsSettings = React.useCallback(() => {
    ttsReturnFocusRef.current = document.activeElement;
    setRateMenuOpen(false);
    setTtsConfigOpen(true);
  }, []);

  const closeTtsSettings = React.useCallback(() => {
    setTtsConfigOpen(false);
    window.setTimeout(() => {
      const previous = ttsReturnFocusRef.current;
      ttsReturnFocusRef.current = null;
      if (previous?.isConnected) previous.focus?.();
      else lectureRootRef.current?.focus?.({ preventScroll: true });
    }, 0);
  }, []);
  const onTtsDialogKeyDown = React.useCallback((event) => {
    if (event.key !== 'Tab') return;
    const dialog = ttsDialogRef.current;
    if (!dialog) return;
    const focusable = Array.from(dialog.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
      .filter((element) => element.getClientRects?.().length > 0);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || !dialog.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  }, []);

  const loadDeck = React.useCallback(async () => {
    const serial = ++deckSerial.current;
    stopEverything();
    clearBoardVoiceCache();
    setMaterialOpen(false);
    setSourcesOpen(false);
    setStarted(false);
    setEnded(false);
    setQuestion(false);
    askAbortRef.current?.abort();
    askAbortRef.current = null;
    setAskOpen(false);
    setAskBusy(false);
    setAskError('');
    setAskAnswer(null);
    setAskText('');
    setAskHistory([]);
    setAskHistoryOpen(false);
    setAudioError('');
    setRevealed(new Set());
    if (!current) {
      setState({ loading: false, deck: null, error: '' });
      return;
    }
    setState({ loading: true, deck: null, error: '' });
    const url = `${LECTURE_ROUTE}?subject=${encodeURIComponent(data?.subject)}&lesson=${encodeURIComponent(current.id)}`;
    try {
      const response = await fetch(url, { headers: { accept: 'application/json' }, credentials: 'same-origin' });
      const body = await response.json().catch(() => ({}));
      if (serial !== deckSerial.current) return;
      if (response.status === 404) {
        const progressUrl = `${PROGRESS_ROUTE}?subject=${encodeURIComponent(data?.subject)}&lesson=${encodeURIComponent(current.id)}`;
        const progResponse = await fetch(progressUrl, { headers: { accept: 'application/json' }, credentials: 'same-origin' }).catch(() => null);
        if (serial !== deckSerial.current) return;
        const progBody = progResponse && progResponse.ok ? await progResponse.json().catch(() => null) : null;
        if (serial !== deckSerial.current) return;
        const activePhase = progBody?.ok && ['planning', 'writing', 'saving'].includes(progBody?.progress?.phase);
        if (activePhase || switchingGenRef.current === current.id) {
          setProgress(progBody?.progress || { phase: 'planning', done: 0, total: 0, message: t('lectureProgressPlanning') });
          setStartError('');
          setGenerating(true);
          setState({ loading: false, deck: null, error: '' });
          return;
        }
        setGenerating(false);
        setState({ loading: false, deck: null, error: '' });
        return;
      }
      if (!response.ok || !body.ok) throw new Error(body.error || `${response.status}`);
      const deck = body.lecture;
      setState({ loading: false, deck, error: '' });
      pageRatioRef.current.clear();

      // Resume where the learner stopped. Everything before that page was
      // already spoken, so its board content is marked as revealed — the
      // chalkboard comes back the way it was left, without ever painting
      // the pages that are still ahead.
      const resume = readLectureResume(data?.subject, current?.id);
      const lastPage = Math.max(0, (deck?.slides?.length || 1) - 1);
      const resumePage = resume ? Math.min(resume.pageIndex, lastPage) : 0;
      const resumeRatio = resume && resume.pageIndex === resumePage ? resume.pageRatio : 0;
      // A lesson marked done has already been taught end to end. Re-opening
      // it must show the whole board straight away instead of asking the
      // learner to replay a lecture they finished — that replay also hid
      // the completion overlay, which is the only place JPG export lives.
      const finishedLesson = current?.status === 'done';
      if (deck.presentation === 'board') {
        // A board deck has no audio clock to resume from, so its stop point
        // is the step cursor. The resume ratio came from that same cursor,
        // which keeps the two in sync across reloads.
        const builtBoard = buildBoard(deck, { wide: wideRef.current });
        const pageSteps = deck.slides[resumePage]?.steps?.length || 1;
        const resumeCursor = resume && (resume.pageIndex > 0 || resumeRatio > 0)
          ? Math.min(pageSteps - 1, Math.round(resumeRatio * pageSteps) - 1)
          : -1;
        const boardProgress = resumeCursor >= 0 ? (resumeCursor + 1) / pageSteps : 0;
        if (finishedLesson) {
          setRevealed(new Set(builtBoard.nodes.map((node) => node.id)));
          setIndex(lastPage);
          setBoardCursor((deck.slides[lastPage]?.steps?.length || 1) - 1);
          setRatio(1);
          ratioRef.current = 1;
          setStarted(true);
          setEnded(true);
          clearLectureResume(data?.subject, current?.id);
        } else {
          setIndex(resumePage);
          setBoardCursor(resumeCursor);
          // The status bar shows the step ratio next to the cursor, so a
          // restored board must restore its ratio too instead of reporting 0%.
          setRatio(boardProgress);
          ratioRef.current = boardProgress;
          if (resumeCursor >= 0) {
            setStarted(true);
            setRevealed(boardNodeIds(builtBoard, deck, resumePage, resumeCursor));
          }
        }
        return;
      }
      if (finishedLesson) {
        const finishedBoard = buildBoard(deck, { wide: wideRef.current });
        setRevealed(new Set(finishedBoard.nodes.map((node) => node.id)));
        setIndex(lastPage);
        setRatio(1);
        ratioRef.current = 1;
        setStarted(true);
        setEnded(true);
        // Drop any stale resume point: the lesson is over, so resuming
        // mid-way would contradict the full view we just set.
        clearLectureResume(data?.subject, current?.id);
      } else {
        // Build the board from the deck we just fetched. The `board` memo
        // still reflects the previous render's state.deck here (setState has
        // not been committed yet), so using it would silently skip the
        // restore on the very first load — which is every fresh visit.
        if (resumePage > 0 || resumeRatio > 0) {
          setRevealed(taughtNodeIds(buildBoard(deck, { wide: wideRef.current }), resumePage, resumeRatio));
        }
        setIndex(resumePage);
        if (resumePage > 0 || resumeRatio > 0) {
          setRatio(resumeRatio);
          ratioRef.current = resumeRatio;
          setStarted(true);
        }
      }
    } catch (error) {
      if (serial !== deckSerial.current) return;
      setState({ loading: false, deck: null, error: error.message || String(error) });
    }
  }, [current?.id, data?.subject, clearBoardVoiceCache]);

  function stopEverything() {
    tokenRef.current += 1;
    clearAdvance();
    abortRef.current?.abort();
    abortRef.current = null;
    boardStopVoice();
    for (const source of sourcesRef.current) {
      try { source.stop(); } catch { /* already stopped */ }
    }
    sourcesRef.current = [];
    workletNodeRef.current?.port.postMessage({ type: 'clear' });
    clockRef.current = null;
    setBusy(false);
    setPlaying(false);
  }

  // Stop the scheduler and discard every queued source. The shared
  // AudioContext stays alive for the next Play or the legacy PCM player.
  function boardStopVoice() {
    boardAutoRef.current = false;
    boardSingleRef.current = false;
    const engine = boardEngineRef.current;
    boardEngineRef.current = null;
    engine?.stop();
    setBoardPlaying(false);
    setBoardAudio('idle');
  }

  const flushPosition = React.useCallback(() => {
    const position = positionRef.current;
    if (!position) return;
    // Opening a board or landing on a page is not progress. Only flush once
    // the learner has actually played, walked, or answered something.
    if (!(position.ratio > 0.002 || position.boardCursor > 0 || position.submitted)) return;
    postLecturePosition(position);
  }, []);

  React.useEffect(() => {
    loadDeck();
    return () => {
      // Closing the panel unmounts the player without a pause click. Save
      // the last position first so the desk does not fall back to an older
      // overview the next time it opens.
      flushPosition();
      tokenRef.current += 1;
      abortRef.current?.abort();
      askAbortRef.current?.abort();
      boardAutoRef.current = false;
      const engine = boardEngineRef.current;
      boardEngineRef.current = null;
      engine?.stop();
      clearBoardVoiceCache();
      for (const source of sourcesRef.current) {
        try { source.stop(); } catch { /* already stopped */ }
      }
      workletNodeRef.current?.port.postMessage({ type: 'clear' });
      workletNodeRef.current?.disconnect();
      workletNodeRef.current = null;
      workletReadyRef.current = null;
      audioCtxRef.current?.close().catch(() => {});
      audioCtxRef.current = null;
    };
  }, [loadDeck, flushPosition, clearBoardVoiceCache]);

  React.useEffect(() => {
    // A browser tab close or background switch does not unmount React, so
    // the same flush also runs on pagehide/visibilitychange.
    const onPageHide = () => flushPosition();
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushPosition();
    };
    window.addEventListener('pagehide', onPageHide);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', onPageHide);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [flushPosition]);

  React.useEffect(() => {
    let alive = true;
    const loadConfig = () => fetch(TTS_CONFIG_ROUTE, { headers: { accept: 'application/json' }, credentials: 'same-origin' })
      .then((response) => response.json())
      .then((body) => { if (alive) setConfig(body?.ok ? body : { configured: false, readiness: 'unavailable' }); })
      .catch(() => { if (alive) setConfig({ configured: false, readiness: 'unavailable' }); });
    loadConfig();
    // Saving from the in-player dialog (or the settings page) must take effect
    // without closing the lesson. Clips from the previous provider/voice are
    // discarded and the current sentence can be played again with the new one.
    const onConfigChanged = (event) => {
      const body = event.detail;
      if (!alive || !body?.ok) return;
      boardStopVoice();
      clearBoardVoiceCache();
      setAudioError('');
      setConfig(body);
    };
    window.addEventListener('dlc:tts-config-changed', onConfigChanged);
    return () => {
      alive = false;
      window.removeEventListener('dlc:tts-config-changed', onConfigChanged);
    };
  }, [clearBoardVoiceCache]);

  React.useEffect(() => {
    if (!generating) return undefined;
    let alive = true;
    let timer = null;
    const tick = async () => {
      const url = `${PROGRESS_ROUTE}?subject=${encodeURIComponent(data?.subject)}&lesson=${encodeURIComponent(current?.id || '')}`;
      try {
        const response = await fetch(url, { headers: { accept: 'application/json' }, credentials: 'same-origin' });
        const body = response.status === 404 ? null : await response.json().catch(() => ({}));
        if (!alive) return;
        if (body?.ok) setProgress(body.progress);
        if (body?.progress?.phase === 'error') {
          setStartError(body.progress.error || t('lectureProgressFailed'));
          setGenerating(false);
          return;
        }
        if (body?.progress?.phase === 'done') {
          await loadDeck();
          setGenerating(false);
          return;
        }
      } catch { /* keep polling until the request resolves */ }
      if (alive) timer = window.setTimeout(tick, 1200);
    };
    tick();
    return () => { alive = false; if (timer) window.clearTimeout(timer); };
  }, [generating, data?.subject, current?.id, loadDeck, t]);

  React.useEffect(() => {
    if (!generating) return undefined;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [generating]);

  React.useEffect(() => {
    setAnswer({ choice: null, submitted: false, skipped: false });
    setQuestion(false);
    askAbortRef.current?.abort();
    askAbortRef.current = null;
    setAskOpen(false);
    setAskBusy(false);
    setAskError('');
    setAskAnswer(null);
    setAskText('');
    setAskHistoryOpen(false);
    pageOverviewRef.current = false;
    setPageOverview(false);
  }, [index, state.deck]);

  const focusNode = React.useCallback((node, smooth = true, options = {}) => {
    // Guard here as well as in the timer: a focus already queued by a
    // timeout/effect must not move the camera after the user starts a drag.
    if (manualViewRef.current || pageOverviewRef.current) return;
    const viewport = viewportRef.current;
    if (!viewport || !node) return;
    const width = viewport.clientWidth || 900;
    const height = viewport.clientHeight || 620;
    setDragging(!smooth);
    if (options.reading) {
      // Voice-driven reading follows the sentence being spoken. The helper
      // keeps the camera inside the page sheet so previous lines stay close.
      const sheet = board?.sheets?.find((item) => item.slideIndex === node.slideIndex);
      setCamera(followStepCamera(
        { x: node.x, y: node.y, w: node.w, h: node.h },
        sheet ? { x: sheet.x, y: sheet.y, w: sheet.w, h: sheet.h } : null,
        { width, height },
        { maxZoom: 1.22 },
      ));
    } else {
      const z = clamp(Math.min((width - 150) / node.w, (height - 190) / node.h, 1.08), 0.48, 1.08);
      setCamera({
        x: width / 2 - (node.x + node.w / 2) * z,
        y: height / 2 - (node.y + node.h / 2) * z,
        z,
      });
    }
    setActiveNode(node.id);
    lastFocusRef.current = performance.now();
  }, [board]);

  // Fit a whole page: the sheet already carries its header, footer and voice
  // strip, so framing the sheet means the learner never chases the camera.
  const focusPage = React.useCallback((target) => {
    if (manualViewRef.current) return;
    const viewport = viewportRef.current;
    const sheet = board?.sheets?.find((item) => item.slideIndex === target);
    if (!viewport || !sheet) return;
    const width = viewportSize.width || viewport.clientWidth || 900;
    const height = viewportSize.height || viewport.clientHeight || 620;
    setDragging(false);
    setCamera(fitPageCamera(
      { x: sheet.x, y: sheet.y, w: sheet.w, h: sheet.h },
      { width, height },
      { wide: board?.wide === true },
    ));
    lastFocusRef.current = performance.now();
  }, [board, viewportSize]);

  React.useEffect(() => {
    if (!board || started) return;
    focusNode(board.nodes.find((node) => node.slideIndex === 0 && node.kind === 'title'));
  }, [board, started, focusNode]);

  // A board deck never chases the camera: it fits the whole page once, and
  // only when the learner turns to another board. One board at a time, with
  // nothing scrolling underneath the words while they are being read.
  React.useEffect(() => {
    if (!boardMode || !started || !board) return;
    focusPage(index);
  }, [boardMode, started, index, board, focusPage]);

  const beginPan = React.useCallback((event) => {
    if (event.button !== 0) return;
    if (pageOverviewRef.current) return;
    if (event.target.closest('button, a, input, select, textarea, [role="button"]')) return;
    // Clicking the canvas is a pointer interaction on the board, not on the
    // toolbar button that happened to be focused a moment ago. Move focus to
    // the viewport so Space/arrow shortcuts reach the player instead of
    // re-triggering the old button (for example Space activating the zoom-in
    // button after a manual zoom).
    event.currentTarget.focus?.({ preventScroll: true });
    manualViewRef.current = true;
    setManualView(true);
    panRef.current = { startX: event.clientX, startY: event.clientY, x: camera.x, y: camera.y };
    setDragging(true);
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }, [camera.x, camera.y]);
  const movePan = React.useCallback((event) => {
    const origin = panRef.current;
    if (!origin) return;
    event.preventDefault();
    setCamera((old) => ({ ...old, x: origin.x + event.clientX - origin.startX, y: origin.y + event.clientY - origin.startY }));
  }, []);
  const endPan = React.useCallback((event) => {
    const target = event?.currentTarget;
    if (target?.hasPointerCapture?.(event.pointerId)) target.releasePointerCapture(event.pointerId);
    panRef.current = null;
    setDragging(false);
  }, []);
  const zoomCanvas = React.useCallback((event) => {
    event.preventDefault();
    event.stopPropagation();
    if (pageOverviewRef.current) return;
    manualViewRef.current = true;
    setManualView(true);
    const viewport = viewportRef.current;
    if (!viewport) return;
    const rect = viewport.getBoundingClientRect();
    const mx = event.clientX - rect.left;
    const my = event.clientY - rect.top;
    setCamera((old) => {
      const z = clamp(old.z * Math.exp(-event.deltaY * 0.0014), 0.34, 1.55);
      return { z, x: mx - (mx - old.x) * (z / old.z), y: my - (my - old.y) * (z / old.z) };
    });
  }, []);
  const resetCanvas = React.useCallback(() => {
    manualViewRef.current = false;
    setManualView(false);
    pageOverviewRef.current = false;
    setPageOverview(false);
    if (boardMode) {
      const stepNode = started && !ended && boardCursor >= 0
        ? board?.nodes.find((item) => item.id === `${slide?.id}:step-${boardCursor + 1}`)
        : null;
      if (stepNode) {
        focusNode(stepNode, true, { reading: true });
        return;
      }
      if (board?.nodes.some((item) => item.slideIndex === index)) focusPage(index);
      return;
    }
    const node = slide ? byId.get(`${slide.id}:title`) : null;
    if (node) focusNode(node);
  }, [board, boardCursor, boardMode, byId, ended, focusNode, focusPage, index, slide, started]);
  const zoomBy = React.useCallback((factor) => {
    manualViewRef.current = true;
    setManualView(true);
    const viewport = viewportRef.current;
    const mx = (viewport?.clientWidth || 900) / 2;
    const my = (viewport?.clientHeight || 620) / 2;
    setCamera((old) => {
      const z = clamp(old.z * factor, 0.34, 1.55);
      return { z, x: mx - (mx - old.x) * (z / old.z), y: my - (my - old.y) * (z / old.z) };
    });
  }, []);

  // “全览” pins every written/not-yet-written step of the current sheet into
  // one frame so the learner can read the whole page before replaying it. It
  // is deliberately separate from the camera follow: as soon as they take a
  // deliberate step, ask, or jump, the normal camera comes back.
  const toggleOverview = React.useCallback(() => {
    if (pageOverview) {
      resetCanvas();
      return;
    }
    const viewport = viewportRef.current;
    const sheet = board?.sheets?.find((item) => item.slideIndex === index);
    if (!viewport || !sheet) return;
    manualViewRef.current = false;
    setManualView(false);
    setDragging(false);
    setShortcutOpen(false);
    pageOverviewRef.current = true;
    setPageOverview(true);
    setCamera(fitPageCamera(
      { x: sheet.x, y: sheet.y, w: sheet.w, h: sheet.h },
      { width: viewport.clientWidth || 900, height: viewport.clientHeight || 620 },
      { wide: board?.wide === true, minZoom: 0.1 },
    ));
    lastFocusRef.current = performance.now();
  }, [board, index, pageOverview, resetCanvas]);

  const speak = React.useCallback(async (target, token, fromRatio = 0) => {
    if (!config) {
      setBusy(false);
      setPlaying(false);
      return;
    }
    if (!config.configured) {
      setAudioError(t('ttsKeyMissing'));
      setBusy(false);
      setPlaying(false);
      clockRef.current = null;
      startedAtRef.current = performance.now();
      return;
    }
    const player = await ensurePcmWorklet(
      audioCtxRef,
      workletNodeRef,
      workletReadyRef,
      (frames) => { playedRef.current = frames; },
    );
    if (token !== tokenRef.current) return;
    player.port.postMessage({ type: 'clear' });
    const controller = new AbortController();
    abortRef.current = controller;
    streamStartedAtRef.current = performance.now();
    lastChunkAtRef.current = 0;
    streamDoneRef.current = false;
    const spoken = fromRatio > 0.001 ? narrationSuffix(target.narration, fromRatio) : target.narration;
    await streamPcmSpeech({
      text: spoken || target.narration,
      voice: config.voice,
      signal: controller.signal,
      player,
      isCurrent: () => token === tokenRef.current,
      onChunk: (chunkIndex, seconds) => {
        lastChunkAtRef.current = performance.now();
        if (chunkIndex === 0) {
          clockRef.current = { total: seconds, streaming: true };
          lastPlayedAtRef.current = performance.now();
          setBusy(false);
        } else {
          clockRef.current = { total: (clockRef.current?.total || 0) + seconds, streaming: true };
        }
      },
      onDone: () => {
        streamDoneRef.current = true;
        if (clockRef.current) clockRef.current = { ...clockRef.current, streaming: false };
      },
    });
  }, [config, t]);

  // Opening a board page: no audio, no clock. The board starts nearly empty
  // and the learner walks it one step at a time; the resume point is the
  // step cursor, encoded as (cursor + 1) / steps.
  const startBoard = React.useCallback((target, cursor = 0) => {
    const deck = state.deck;
    const next = deck?.slides?.[target];
    if (!next || !board) return;
    stopEverything();
    clearAdvance();
    finishedIndexRef.current = -1;
    tokenRef.current += 1;
    askAbortRef.current?.abort();
    askAbortRef.current = null;
    setAskOpen(false);
    setAskBusy(false);
    setAskAnswer(null);
    setAskError('');
    setAskText('');
    setAskHistoryOpen(false);
    const steps = next.steps?.length || 1;
    const settled = Math.min(Math.max(-1, cursor), steps - 1);
    const progress = settled < 0 ? 0 : (settled + 1) / steps;
    setStarted(true);
    setEnded(false);
    setPlaying(false);
    setBusy(false);
    setQuestion(false);
    setAnswer({ choice: null, submitted: false, skipped: false });
    setAudioError('');
    setIndex(target);
    setBoardCursor(settled);
    setRatio(progress);
    ratioRef.current = progress;
    setRevealed(boardNodeIds(board, deck, target, settled));
    setActiveNode(settled >= 0 ? `${next.id}:step-${settled + 1}` : `${next.id}:title`);
    manualViewRef.current = false;
    setManualView(false);
    pageOverviewRef.current = false;
    setPageOverview(false);
    window.setTimeout(() => focusPage(target), 30);
    writeLectureResume(data?.subject, current?.id, target, progress);
    lastResumeWriteRef.current = { ratio: progress, at: performance.now() };
  }, [state.deck, board, focusPage, clearAdvance, data?.subject, current?.id]);

  // Walk the board forward or back. Running past the last step means "next
  // board", and a practice question holds the walk until it is answered.
  const boardStep = React.useCallback((delta, opts = {}) => {
    const deck = state.deck;
    const next = deck?.slides?.[index];
    if (!next) return;
    if (pageOverview && !opts?.keepOverview) {
      pageOverviewRef.current = false;
      setPageOverview(false);
    }
    const steps = next.steps?.length || 0;
    const target = boardCursor + delta;
    if (target < 0) {
      if (index > 0) {
        const previous = deck.slides[index - 1];
        const lastCursor = Math.max(0, (previous.steps?.length || 1) - 1);
        startBoard(index - 1, lastCursor);
        const node = board?.nodes.find((item) => item.id === `${previous.id}:step-${lastCursor + 1}`);
        if (node) window.setTimeout(() => focusNode(node, true, { reading: true }), 60);
      }
      return;
    }
    if (target < steps) {
      setBoardCursor(target);
      setActiveNode(`${next.id}:step-${target + 1}`);
      setRevealed(boardNodeIds(board, deck, index, target));
      const progress = (target + 1) / Math.max(1, steps);
      setRatio(progress);
      ratioRef.current = progress;
      writeLectureResume(data?.subject, current?.id, index, progress);
      lastResumeWriteRef.current = { ratio: progress, at: performance.now() };
      const node = board?.nodes.find((item) => item.id === `${next.id}:step-${target + 1}`);
      if (node) window.setTimeout(() => focusNode(node, true, { reading: true }), 30);
      return;
    }
    if (next.practice && !answer.submitted) {
      // The practice holds the walk, but if the voice was driving, answering
      // should hand the floor back to the voice on the next board.
      boardResumeAfterQuestionRef.current = boardAutoRef.current;
      boardStopVoice();
      setQuestion(true);
      const practiceNode = board?.nodes.find((item) => item.id === `${next.id}:practice`);
      if (practiceNode) window.setTimeout(() => focusNode(practiceNode), 30);
      return;
    }
    reportRef.current(next, 1);
    if (index < deck.slides.length - 1) {
      // The voice keeps going across boards: startBoard stops audio, so
      // remember the auto switch and rearm it on the fresh board.
      const keepWalking = boardAutoRef.current;
      startBoard(index + 1, 0);
      if (keepWalking) {
        boardAutoRef.current = true;
        setBoardPlaying(true);
        const nextSlide = deck.slides[index + 1];
        const firstNode = board?.nodes.find((item) => item.id === `${nextSlide?.id}:step-1`);
        if (firstNode) window.setTimeout(() => focusNode(firstNode, true, { reading: true }), 60);
      }
    } else {
      boardStopVoice();
      clearLectureResume(data?.subject, current?.id);
      setEnded(true);
    }
  }, [state.deck, index, boardCursor, board, answer.submitted, focusNode, startBoard, data?.subject, current?.id, pageOverview]);

  boardStepRef.current = boardStep;

  // Synthesize one step's line, memoized per lesson:board:step. The server
  // already caches the wav by text, so repeated plays are near-instant. The
  // key also carries voice and style: changing either rebuilds the audio.
  const prepareBoardVoice = React.useCallback(async (target, cursor) => {
    const lessonKey = state.deck?.lessonId || current?.id || '';
    const voice = config?.voice || '';
    const style = config?.style || config?.defaultStyle || '';
    const step = state.deck?.slides?.[target]?.steps?.[cursor];
    const text = boardVoiceText(step);
    const key = boardVoiceCacheKey({
      lessonId: lessonKey, target, cursor, voice, style, text,
      provider: config?.provider, baseURL: config?.resolvedBaseURL || config?.baseURL,
      model: config?.model, format: config?.format || config?.audioFormat,
    });
    const cache = boardVoiceCacheRef.current;
    const hit = cache.get(key);
    if (hit) return hit;
    if (!text) return null;
    // A hung TTS request must not leave the classroom silent forever: it
    // turns into a visible error and the manual 下一步 stays available.
    const job = fetchBoardStepAudio({ text, voice, failedMessage: t('ttsFailed') })
      .then((data) => ({ key, data }));
    cache.set(key, job);
    job.catch(() => { if (cache.get(key) === job) cache.delete(key); });
    return job;
  }, [state.deck, current?.id, config?.provider, config?.resolvedBaseURL, config?.baseURL, config?.model, config?.format, config?.audioFormat, config?.voice, config?.style, config?.defaultStyle, t]);

  // Warm the opening clips as soon as the board is on screen, and keep a
  // rolling window ready while the lesson is open. Raw synthesis is
  // deduplicated here; the scheduler below also prefetches its own window so
  // a pause/resume or a manual step never has to restart the request.
  React.useEffect(() => {
    if (!boardMode || !state.deck || !config?.configured || ended) return;
    const positions = started && boardCursor >= 0
      ? [[index, boardCursor], ...nextBoardVoicePositions(state.deck, index, boardCursor, BOARD_VOICE_LOOKAHEAD)]
      : nextBoardVoicePositions(state.deck, -1, -1, BOARD_VOICE_PREWARM_CLIPS);
    for (const [target, cursor] of positions) {
      prepareBoardVoice(target, cursor).catch(() => {});
    }
  }, [boardMode, state.deck, config?.configured, started, ended, index, boardCursor, prepareBoardVoice]);

  // Auto keeps speaking until a practice question or the last board holds.
  React.useEffect(() => { if (boardPlaying && !boardSingleRef.current) boardAutoRef.current = true; }, [boardPlaying]);

  // The scheduler hands us the next spoken step on the AudioContext clock.
  // This is deliberately a UI-only move: calling startBoard/boardStep here
  // would stop the engine that is already playing the following sentence.
  const showSpokenBoardPosition = React.useCallback((target, cursor) => {
    const deck = state.deck;
    const nextSlide = deck?.slides?.[target];
    if (!nextSlide || !board) return;
    const previousIndex = indexRef.current;
    const samePage = previousIndex === target;
    if (samePage && boardCursorRef.current === cursor) return;
    if (!samePage) {
      reportRef.current(deck.slides[previousIndex], 1);
      finishedIndexRef.current = -1;
      setQuestion(false);
      setAnswer({ choice: null, submitted: false, skipped: false });
      manualViewRef.current = false;
      setManualView(false);
      pageOverviewRef.current = false;
      setPageOverview(false);
    }
    const steps = nextSlide.steps?.length || 1;
    const progress = (cursor + 1) / steps;
    indexRef.current = target;
    boardCursorRef.current = cursor;
    setEnded(false);
    setIndex(target);
    setBoardCursor(cursor);
    setRatio(progress);
    ratioRef.current = progress;
    setRevealed(boardNodeIds(board, deck, target, cursor));
    setActiveNode(`${nextSlide.id}:step-${cursor + 1}`);
    writeLectureResume(data?.subject, current?.id, target, progress);
    lastResumeWriteRef.current = { ratio: progress, at: performance.now() };
  }, [state.deck, board, data?.subject, current?.id]);

  // One engine per Play. It buffers contiguous speech, then queues decoded
  // clips on the shared AudioContext clock (including across pages), so
  // finishing one WAV never schedules the next one by callback latency.
  const startBoardVoice = React.useCallback((target, cursor, options = {}) => {
    const deck = state.deck;
    if (!config?.configured || !deck?.slides?.[target]?.steps?.[cursor]) return;
    const single = Boolean(options.single);
    const positions = single
      ? [[target, cursor]]
      : boardVoiceSequence(deck, target, cursor, {
        submitted: options.submitted ?? Boolean(answerRef.current?.submitted || answerRef.current?.skipped),
      });
    if (!positions.length) return;
    boardSingleRef.current = single;
    // A single read is not an auto-walk: never carry it onto the next board.
    boardAutoRef.current = !single;
    const previous = boardEngineRef.current;
    if (previous) {
      previous.stop();
      boardEngineRef.current = null;
    }
    const ctx = unlockBoardAudio(audioCtxRef);
    const getClip = async ([page, step]) => {
      const entry = await prepareBoardVoice(page, step);
      if (!entry?.data) throw new Error(t('ttsFailed'));
      const cached = boardDecodedRef.current.get(entry.key);
      if (cached) return cached;
      let job;
      job = decodeBoardVoiceClip(ctx, entry.data);
      boardDecodedRef.current.set(entry.key, job);
      job.catch(() => {
        if (boardDecodedRef.current.get(entry.key) === job) boardDecodedRef.current.delete(entry.key);
      });
      return job;
    };
    let engine = null;
    const fail = (error) => {
      if (boardEngineRef.current !== engine) return;
      boardEngineRef.current = null;
      boardAutoRef.current = false;
      setAudioError(error?.message || String(error));
      setBoardAudio('off');
      setBoardPlaying(false);
    };
    engine = new BoardVoiceStream({
      context: ctx,
      positions,
      getClip,
      playbackRate: narrationRateRef.current,
      onStart: (position) => {
        if (boardEngineRef.current !== engine) return;
        setNarrationRatePending(false);
        showSpokenBoardPosition(position[0], position[1]);
        setBoardAudio('speaking');
        // Usually already resumed by the click/start handler. This covers a
        // context the browser suspended while the first clips were fetching.
        if (ctx.state !== 'running') ctx.resume().catch(() => {});
      },
      onPosition: (position) => {
        if (boardEngineRef.current !== engine) return;
        showSpokenBoardPosition(position[0], position[1]);
      },
      onEnded: () => {
        if (boardEngineRef.current !== engine) return;
        boardEngineRef.current = null;
        if (single) {
          boardSingleRef.current = false;
          boardAutoRef.current = false;
          setNarrationRatePending(false);
          setBoardAudio('idle');
          setBoardPlaying(false);
          return;
        }
        // The final clip of this run either finishes the lesson or reaches
        // the practice barrier. Existing walk logic owns those transitions.
        boardStepRef.current?.(1, { keepOverview: true });
      },
      onError: fail,
    });
    boardEngineRef.current = engine;
    engine.start();
  }, [state.deck, config?.configured, prepareBoardVoice, showSpokenBoardPosition, t]);

  const playBoardSentence = React.useCallback((node) => {
    if (!boardMode || !started || ended || !node || node.kind !== 'step') return;
    if (!config?.configured) {
      openTtsSettings();
      return;
    }
    const target = node.slideIndex;
    const match = /:step-(\d+)$/.exec(String(node.id || ''));
    const cursor = match ? Number(match[1]) - 1 : -1;
    if (!state.deck?.slides?.[target]?.steps?.[cursor]) return;
    boardStopVoice();
    showSpokenBoardPosition(target, cursor);
    setAudioError('');
    setBoardAudio('idle');
    setBoardPlaying(true);
    startBoardVoice(target, cursor, { single: true });
  }, [boardMode, started, ended, config?.configured, state.deck, openTtsSettings, showSpokenBoardPosition, startBoardVoice]);

  // Next (and the forward arrows) advances one step, then reads only the newly
  // written sentence when voice is available. The single-position engine ends
  // in idle instead of walking on; Play remains the continuous lecture.
  const advanceBoard = React.useCallback((delta) => {
    boardStopVoice();
    const readNext = delta > 0 && boardMode && started && !ended && !question
      && config?.configured && boardAudio !== 'off';
    const position = readNext ? nextSingleBoardPosition(state.deck, index, boardCursorRef.current, {
      submitted: Boolean(answerRef.current?.submitted || answerRef.current?.skipped),
    }) : null;
    boardStep(delta);
    if (!position) return;
    setAudioError('');
    setBoardAudio('idle');
    setBoardPlaying(true);
    startBoardVoice(position[0], position[1], { single: true });
  }, [boardAudio, boardMode, boardStep, config?.configured, ended, index, question, startBoardVoice, started, state.deck]);

  const playBoard = React.useCallback(() => {
    if (!config?.configured) {
      setAudioError(t('ttsKeyMissing'));
      setBoardAudio('off');
      return;
    }
    // A fresh board shows its first line before the voice starts; from an
    // untouched board the cursor is still -1, so write that first stroke.
    if (boardCursor < 0) boardStepRef.current?.(1, { keepOverview: true });
    else {
      const slideId = state.deck?.slides?.[index]?.id;
      const node = board?.nodes.find((item) => item.id === `${slideId}:step-${boardCursor + 1}`);
        if (node) window.setTimeout(() => focusNode(node, true, { reading: true }), 30);
    }
    setAudioError('');
    boardAutoRef.current = true;
    setBoardAudio('idle');
    setBoardPlaying(true);
    startBoardVoice(index, Math.max(0, boardCursor));
  }, [board, boardCursor, config?.configured, focusNode, index, state.deck, t, startBoardVoice]);

  const retryAudio = React.useCallback(() => {
    if (!boardMode) {
      startSlideRef.current?.(index);
      return;
    }
    const cursor = Math.max(0, boardCursor);
    const single = boardSingleRef.current;
    const lessonKey = state.deck?.lessonId || current?.id || '';
    const voice = config?.voice || '';
    const style = config?.style || config?.defaultStyle || '';
    const step = state.deck?.slides?.[index]?.steps?.[cursor];
    const text = boardVoiceText(step);
    if (text) {
      const key = boardVoiceCacheKey({
        lessonId: lessonKey, target: index, cursor, voice, style, text,
        provider: config?.provider, baseURL: config?.resolvedBaseURL || config?.baseURL,
        model: config?.model, format: config?.format || config?.audioFormat,
      });
      boardVoiceCacheRef.current.delete(key);
      boardDecodedRef.current.delete(key);
    }
    setAudioError('');
    if (single) {
      setBoardAudio('idle');
      setBoardPlaying(true);
      startBoardVoice(index, cursor, { single: true });
    } else {
      playBoard();
    }
  }, [boardMode, boardCursor, config?.defaultStyle, config?.style, config?.voice, config?.provider, config?.resolvedBaseURL, config?.baseURL, config?.model, config?.format, config?.audioFormat, current?.id, index, playBoard, startBoardVoice, state.deck]);

  const pauseBoard = React.useCallback(() => {
    boardAutoRef.current = false;
    setBoardPlaying(false);
    // Pausing is leaving the class mid-way: publish the step-covered share
    // now, otherwise a learner who pauses never gets credit until the board
    // ends (or never, if it is the last one).
    reportRef.current(state.deck?.slides?.[index], ratioRef.current);
    const engine = boardEngineRef.current;
    if (engine) {
      engine.pause();
      setBoardAudio('paused');
    } else setBoardAudio('idle');
  }, [state.deck, index]);

  const resumeBoard = React.useCallback(() => {
    const engine = boardEngineRef.current;
    const single = boardSingleRef.current;
    boardAutoRef.current = !single;
    setBoardPlaying(true);
    setNarrationRatePending(false);
    if (engine && engine.playbackRate !== narrationRateRef.current) {
      // A paused clock cannot be retimed without gaps or a mid-word jump.
      // Rebuild only on Resume: reuse cached audio and repeat the visible step.
      setBoardAudio('idle');
      startBoardVoice(index, Math.max(0, boardCursorRef.current), { single });
    } else if (engine) {
      setBoardAudio(engine.started ? 'speaking' : 'idle');
      engine.resume();
    } else {
      // Defensive recovery for a genuinely lost engine (for example after a
      // device sleep tore down its context): start from the visible step.
      setBoardAudio('idle');
      startBoardVoice(index, Math.max(0, boardCursorRef.current), { single });
    }
  }, [index, startBoardVoice]);

  const chooseNarrationRate = React.useCallback((value) => {
    const rate = normalizeNarrationRate(value);
    setRateMenuOpen(false);
    rateButtonRef.current?.focus();
    // Selecting the current pace is a no-op: never interrupt audio just to
    // confirm a choice the learner already has.
    if (rate === narrationRateRef.current) return;
    // Synchronously update the ref so rapid choices never lose the last value.
    narrationRateRef.current = rate;
    setNarrationRate(rate);
    const restartCurrent = boardPlaying && !ended;
    setNarrationRatePending(!restartCurrent);
    if (restartCurrent) {
      // Retiming a single-sentence read must not silently turn it into an
      // uninterrupted walk through the rest of the lesson.
      startBoardVoice(index, Math.max(0, boardCursorRef.current), { single: boardSingleRef.current });
    }
  }, [boardPlaying, ended, index, startBoardVoice]);

  const onRateOptionKeyDown = (event, optionIndex) => {
    const last = NARRATION_RATES.length - 1;
    let nextIndex = -1;
    // The upward-expanding capsule stacks 1× at the bottom and 2× at the top
    // via flex column-reverse, so ArrowUp moves visually upward to faster pace.
    if (event.key === 'ArrowUp') nextIndex = Math.min(last, optionIndex + 1);
    else if (event.key === 'ArrowDown') nextIndex = Math.max(0, optionIndex - 1);
    else if (event.key === 'Home') nextIndex = last;
    else if (event.key === 'End') nextIndex = 0;
    else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      setRateMenuOpen(false);
      rateButtonRef.current?.focus();
      return;
    } else if (event.key === 'Tab') {
      setRateMenuOpen(false);
      return;
    }
    if (nextIndex >= 0) {
      event.preventDefault();
      event.stopPropagation();
      rateOptionRefs.current[nextIndex]?.focus();
    }
  };

  const narrationRateText = narrationRateLabel(narrationRate);

  // Every time the voice takes a new step, glide to that sentence. Manual
  // zoom/pan flips `manualViewRef`, so a learner who took over the canvas is
  // never yanked away; double-click or the reset button returns to following.
  React.useEffect(() => {
    if (!boardMode || !started || ended || !board || boardAudio !== 'speaking') return;
    const slideId = state.deck?.slides?.[index]?.id;
    const node = board.nodes.find((item) => item.id === `${slideId}:step-${boardCursor + 1}`);
    if (node) focusNode(node, true, { reading: true });
  }, [board, boardAudio, boardCursor, boardMode, ended, focusNode, index, started, state.deck]);

  const startSlide = React.useCallback((target, options = {}) => {
    const deck = state.deck;
    const next = deck?.slides?.[target];
    if (!next) return;
    setRateMenuOpen(false);
    if (deck?.presentation === 'board') {
      startBoard(target, 0);
      // “开始上课” should sound like a class starting: hand the pace to the
      // voice right away when TTS is configured. No key → stay manual.
      if (options.auto && config?.configured) {
        unlockBoardAudio(audioCtxRef);
        boardAutoRef.current = true;
        setBoardAudio('idle');
        setBoardPlaying(true);
        // A new page always starts with a fresh, unanswered practice state.
        startBoardVoice(target, 0, { submitted: false });
      }
      return;
    }
    const fromRatio = clamp(Number(options.fromRatio) || 0, 0, 1);
    stopEverything();
    clearAdvance();
    finishedIndexRef.current = -1;
    streamStartedAtRef.current = performance.now();
    lastChunkAtRef.current = 0;
    streamDoneRef.current = false;
    lastPlayedRef.current = 0;
    lastPlayedAtRef.current = performance.now();
    tokenRef.current += 1;
    const token = tokenRef.current;
    askAbortRef.current?.abort();
    askAbortRef.current = null;
    setAskOpen(false);
    setAskBusy(false);
    setAskAnswer(null);
    setAskError('');
    setAskText('');
    setAskHistoryOpen(false);
    setStarted(true);
    setIndex(target);
    setQuestion(false);
    setAnswer({ choice: null, submitted: false, skipped: false });
    setEnded(false);
    setPlaying(true);
    setBusy(true);
    setRatio(fromRatio);
    ratioRef.current = fromRatio;
    slideBaseRef.current = fromRatio;
    playedRef.current = 0;
    manualViewRef.current = false;
    setManualView(false);
    setAudioError('');
    if (options.reset) {
      setRevealed(new Set());
      pageRatioRef.current.clear();
    }
    const titleId = `${next.id}:title`;
    setRevealed((old) => new Set(old).add(titleId));
    setActiveNode(titleId);
    const speech = fromRatio > 0.001 ? narrationSuffix(next.narration, fromRatio) : next.narration;
    estimateRef.current = fromRatio > 0.001
      ? Math.max(4, speech.length / 6 + 0.8)
      : (next.estimatedSeconds || Math.max(10, Math.round(next.narration.length / 4.2)));
    startedAtRef.current = performance.now();
    clockRef.current = null;
    const titleNode = byId.get(titleId);
    if (titleNode) window.setTimeout(() => focusNode(titleNode), 30);
    speak(next, token, fromRatio).catch((error) => {
      if (token !== tokenRef.current) return;
      clearAdvance();
      setBusy(false);
      setPlaying(false);
      const message = error?.name === 'AbortError' ? t('ttsStalled') : `${t('boardAudioUnavailable')} ${error?.message || String(error)}`;
      setAudioError(message);
      clockRef.current = null;
      startedAtRef.current = performance.now();
    });
  }, [state.deck, byId, focusNode, speak, t, clearAdvance, startBoard, config?.configured, startBoardVoice]);
  startSlideRef.current = startSlide;

  // One action for both replay entry points (the completion card and the
  // dock). It always returns to page 0, writes step 0 before the voice, and
  // resumes automatically only when TTS is configured.
  const replayLesson = React.useCallback(() => {
    startSlide(0, { reset: true, auto: boardMode && Boolean(config?.configured) });
  }, [startSlide, boardMode, config?.configured]);

  // The coach called the class (learn_enter_classroom). Start the deck without
  // waiting for a click on the start card, using the same entry that card uses.
  // A lesson that resumes from a breakpoint already has `started` set, so this
  // never overrides where the learner left off.
  const autoStartedRef = React.useRef(false);
  React.useEffect(() => {
    if (!autoStart) {
      autoStartedRef.current = false;
      return;
    }
    if (autoStartedRef.current) return;
    if (!state.deck || started || ended || generating) return;
    autoStartedRef.current = true;
    startSlide(0, { reset: true, auto: boardMode });
    onAutoStarted?.();
  }, [autoStart, state.deck, started, ended, generating, boardMode, startSlide, onAutoStarted]);

  // Going back is navigation, not playback. Restore the page's last
  // playhead and leave it paused; pressing Play explicitly replays it.
  const showSlide = React.useCallback((target) => {
    const deck = state.deck;
    const next = deck?.slides?.[target];
    if (!next || !board) return;
    stopEverything();
    finishedIndexRef.current = -1;
    streamDoneRef.current = false;
    lastPlayedRef.current = 0;
    lastPlayedAtRef.current = performance.now();
    tokenRef.current += 1;
    askAbortRef.current?.abort();
    askAbortRef.current = null;
    setAskOpen(false);
    setAskBusy(false);
    setAskError('');
    setAskAnswer(null);
    setAskText('');
    setAskHistoryOpen(false);
    const restored = clamp(Number(pageRatioRef.current.get(next.id)) || 0, 0, 1);
    setStarted(true);
    setIndex(target);
    setQuestion(false);
    setAnswer({ choice: null, submitted: false, skipped: false });
    setEnded(false);
    setPlaying(false);
    setBusy(false);
    setRatio(restored);
    ratioRef.current = restored;
    slideBaseRef.current = 0;
    playedRef.current = 0;
    clockRef.current = null;
    setAudioError('');
    manualViewRef.current = false;
    setManualView(false);
    const pageNodes = board.nodes.filter((node) => node.slideIndex === target);
    const visible = pageNodes.filter((node) => node.at <= restored + 0.015);
    setRevealed((old) => {
      const merged = new Set(old);
      for (const node of visible) merged.add(node.id);
      merged.add(`${next.id}:title`);
      return merged;
    });
    const latest = visible[visible.length - 1] || pageNodes[0];
    if (latest) {
      setActiveNode(latest.id);
      const reading = boardMode && latest.kind === 'step';
      window.setTimeout(() => {
        if (restored >= 0.995) focusPage(target);
        else focusNode(latest, true, { reading });
      }, 30);
    }
    writeLectureResume(data?.subject, current?.id, target, restored);
    lastResumeWriteRef.current = { ratio: restored, at: performance.now() };
  }, [state.deck, board, boardMode, focusNode, focusPage, clearAdvance, data?.subject, current?.id]);

  // Progress write-back. The player is the only place learning happens
  // without a chat session, so nothing else would ever call
  // learn_lesson_progress for a lecture-only run.
  //
  // It reports the *position*, not a list of points: coverage is derived
  // server-side from page index and progress, so a deck whose pages never
  // declared `covers` still advances the plan. The server used to trust
  // those declarations, and models that skipped the field silently left
  // every lesson at 0%.
  const reportRef = React.useRef(() => {});
  reportRef.current = (slide, playedRatio) => {
    if (!current?.id || !slide) return;
    const deckSlides = state.deck?.slides || [];
    const pageIndex = deckSlides.findIndex((item) => item.id === slide.id);
    if (pageIndex < 0) return;
    const played = clamp(Number(playedRatio) || 0, 0, 1);
    // The last page only claims completion when it actually finished;
    // pausing halfway there must not mark the lesson done.
    const finishing = pageIndex === deckSlides.length - 1 && played >= 0.999;
    const activeSlide = deckSlides[index];
    const submittedAnswer = answerRef.current;
    const practicePayload = slide.practice && activeSlide?.id === slide.id && submittedAnswer?.submitted
      ? {
          slideId: slide.id,
          question: slide.practice.question || '',
          choice: submittedAnswer.choice ?? '',
          answer: slide.practice.answer || '',
          skipped: Boolean(submittedAnswer.skipped),
          correct: !submittedAnswer.skipped && submittedAnswer.choice === slide.practice.answer,
        }
      : null;
    postLecturePosition({
      subject: data?.subject,
      lessonId: current.id,
      pageIndex,
      ratio: played,
      done: finishing,
      ...(practicePayload ? { practice: practicePayload } : {}),
    }).then(async (response) => {
      // Refresh only after the write lands. quiet=true so the home page
      // does not flash its loading spinner on every page turn.
      if (response?.ok && typeof onProgressRefresh === 'function') {
        // Capture the deck serial before the async hop. If the learner
        // switched lessons while the write was in flight, the data here
        // belongs to a different subject and must not be reported fresh.
        const serialAtPost = deckSerial.current;
        await onProgressRefresh(data?.subject, true).catch(() => {});
        if (serialAtPost !== deckSerial.current) return;
      }

    }).catch(() => { /* progress is best-effort; playback must not stall */ });
  };

  // Everything the unmount/pagehide flush needs, captured for the latest
  // render. `slide` is the page actually on screen, not a stale index.
  const positionSlide = state.deck?.slides?.[index];
  positionRef.current = positionSlide && current?.id ? {
    subject: data?.subject,
    lessonId: current.id,
    pageIndex: index,
    ratio: ratioRef.current,
    boardCursor: boardMode ? boardCursor : -1,
    submitted: Boolean(answer.submitted || answer.skipped),
    done: index === (state.deck?.slides?.length || 0) - 1 && ratioRef.current >= 0.999,
    slide: positionSlide,
  } : null;

  finishRef.current = () => {
    const deck = state.deck;
    if (!deck || !deck.slides[index]) return;
    if (finishedIndexRef.current === index) return;
    finishedIndexRef.current = index;
    const currentSlide = deck.slides[index];
    if (currentSlide.practice && !answerRef.current.submitted) {
      const practiceNode = byId.get(`${currentSlide.id}:practice`);
      if (practiceNode) focusNode(practiceNode);
      setQuestion(true);
      return;
    }
    reportRef.current(currentSlide, 1);
    if (index < deck.slides.length - 1) {
      clearAdvance();
      advanceTimerRef.current = window.setTimeout(() => {
        advanceTimerRef.current = null;
        startSlideRef.current?.(index + 1);
      }, 900);
    } else {
      // The lesson is over: drop the resume point so reopening it starts
      // from the beginning instead of parking on the last page forever.
      clearLectureResume(data?.subject, current?.id);
      setEnded(true);
    }
  };

  React.useEffect(() => {
    if (!playing || !state.deck || !board) return undefined;
    const timer = window.setInterval(() => {
      const clock = clockRef.current;
      const now = performance.now();
      const idleMs = now - (lastChunkAtRef.current || streamStartedAtRef.current || now);
      // A stalled TTS request or a suspended AudioContext used to leave
      // `playing` true forever, with no audio and no way forward. Stop it
      // and make the single retry action explicit instead of lying.
      if (busy && !clock && idleMs > 15_000) {
        clearAdvance();
        abortRef.current?.abort();
        abortRef.current = null;
        clockRef.current = null;
        setBusy(false);
        setPlaying(false);
        setAudioError(t('ttsStalled'));
        return;
      }
      const waiting = busy && !clock;
      const playedSeconds = playedRef.current / TTS_SAMPLE_RATE;
      if (playedRef.current !== lastPlayedRef.current) {
        lastPlayedRef.current = playedRef.current;
        lastPlayedAtRef.current = now;
      }
      // If the AudioContext is suspended or the worklet stops mid-page,
      // played frames stop advancing while `playing` stays true. Give a
      // long grace period for a slow first buffer, then stop honestly.
      if (clock && playedSeconds < clock.total - 0.2 && now - lastPlayedAtRef.current > 12_000) {
        clearAdvance();
        abortRef.current?.abort();
        abortRef.current = null;
        clockRef.current = null;
        setBusy(false);
        setPlaying(false);
        setAudioError(t('ttsStalled'));
        return;
      }
      // While the PCM is still downloading we do not know its final
      // duration. Use a speech-rate estimate (about six Chinese characters
      // per second for this voice) until the exact length is known, then
      // switch to the delivered length. The ratio itself is monotonic.
      const speechEstimate = Math.max(4, String(slide?.narration || '').length / 6 + 0.8);
      const duration = clock ? (clock.streaming ? Math.max(clock.total, speechEstimate) : Math.max(0.1, clock.total)) : 0;
      const live = waiting
        ? 0
        : clock
          ? playedSeconds / duration
          : (now - startedAtRef.current) / (estimateRef.current * 1000);
      const base = slideBaseRef.current;
      const scaled = base + clamp(live, 0, 1) * (1 - base);
      const complete = audioCompletion(clock, playedSeconds, idleMs) || (streamDoneRef.current && clock && playedSeconds >= clock.total - 0.2);
      const nextRatio = complete ? 1 : nextBoardRatio(ratioRef.current, scaled, Boolean(clock?.streaming));
      ratioRef.current = nextRatio;
      if (slide?.id) pageRatioRef.current.set(slide.id, nextRatio);
      // Persist the stop point so leaving mid-lesson resumes here. Writing
      // on every animation frame would thrash localStorage, so only every
      // ~2s (and always on a page boundary).
      const resumeTick = performance.now();
      if (nextRatio - (lastResumeWriteRef.current.ratio ?? -1) > 0.02
        || nextRatio >= 0.999
        || resumeTick - lastResumeWriteRef.current.at > 2000) {
        lastResumeWriteRef.current = { ratio: nextRatio, at: resumeTick };
        writeLectureResume(data?.subject, current?.id, index, nextRatio);
      }
      setRatio(nextRatio);
      const visible = board.nodes.filter((node) => node.slideIndex === index && node.at <= nextRatio + 0.015);
      setRevealed((old) => {
        let changed = false;
        const merged = new Set(old);
        for (const node of visible) if (!merged.has(node.id)) { merged.add(node.id); changed = true; }
        return changed ? merged : old;
      });
      const latest = visible[visible.length - 1];
      if (!manualViewRef.current && latest && latest.kind !== 'title' && performance.now() - lastFocusRef.current > 2200) {
        // Follow every new node, not only code/practice: a paragraph near
        // the bottom of a column would otherwise appear off-screen while
        // the camera stayed on the title.
        focusNode(latest);
      }
      if (nextRatio >= 1) {
        setPlaying(false);
        finishRef.current?.();
      }
    }, 90);
    return () => window.clearInterval(timer);
  }, [playing, state.deck, board, index, focusNode, busy, t, clearAdvance]);

  const toggle = React.useCallback(() => {
    if (ended) { replayLesson(); return; }
    if (playing) {
      // Pausing is the most common way to leave a lesson, so the stop
      // point has to reach the plan. It used to report only on page
      // completion, which is why pausing mid-page never moved anything.
      reportRef.current(state.deck?.slides?.[index], ratioRef.current);
      stopEverything();
      return;
    }
    const here = ratioRef.current;
    if (here >= 0.995) {
      if (index < total - 1) startSlide(index + 1);
      else setEnded(true);
      return;
    }
    startSlide(index, { fromRatio: here > 0.001 ? here : 0 });
  }, [ended, index, playing, replayLesson, startSlide, total]);

  const chooseAnswer = React.useCallback((choice) => {
    if (choice === null || choice === undefined) return;
    setAnswer({ choice, submitted: false, skipped: false });
  }, []);

  const submitAnswer = React.useCallback(() => {
    setAnswer((old) => (old.choice === null || old.submitted ? old : { ...old, submitted: true }));
  }, []);
  const skipAnswer = React.useCallback(() => {
    setAnswer({ choice: null, submitted: true, skipped: true });
  }, []);

  const continueAfterQuestion = React.useCallback(() => {
    setQuestion(false);
    // Answering the practice completes this page, so it reports here too:
    // finishRef returned early to show the question and never reported.
    reportRef.current(state.deck?.slides?.[index], ratioRef.current);
    if (boardMode) {
      // Keep the classroom running if it was the voice that brought the
      // learner here; a manual reader stays manual.
      const keep = boardAutoRef.current || boardResumeAfterQuestionRef.current;
      boardResumeAfterQuestionRef.current = false;
      if (index < total - 1) startSlide(index + 1, { auto: keep && Boolean(config?.configured) });
      else setEnded(true);
      return;
    }
    if (index < total - 1) startSlide(index + 1);
    else setEnded(true);
  }, [index, startSlide, total, state.deck, boardMode, config?.configured]);

  const openAsk = React.useCallback(() => {
    if (!state.deck?.slides?.[index]) return;
    setSourcesOpen(false);
    // Remember where the voice was, then stop it: 继续听 restores the same
    // step and picks the voice back up instead of restarting the board.
    const auto = boardAutoRef.current;
    const cursor = boardCursor;
    stopEverything();
    askBaseRef.current = { index, ratio: ratioRef.current, cursor, auto };
    setAskAnswer(null);
    setAskText('');
    setAskError('');
    setAskHistoryOpen(false);
    setAskOpen(true);
    window.setTimeout(() => askInputRef.current?.focus(), 40);
  }, [state.deck, index, boardCursor]);

  const closeAsk = React.useCallback(() => {
    askAbortRef.current?.abort();
    askAbortRef.current = null;
    setAskOpen(false);
    setAskBusy(false);
    setAskError('');
    setAskAnswer(null);
    setAskText('');
    setAskHistoryOpen(false);
    window.setTimeout(() => focusPage(askBaseRef.current.index), 50);
  }, [focusPage]);

  const askAgain = React.useCallback(() => {
    setAskAnswer(null);
    setAskText('');
    setAskError('');
    setAskHistoryOpen(false);
    window.setTimeout(() => {
      focusPage(askBaseRef.current.index);
      askInputRef.current?.focus();
    }, 50);
  }, [focusPage]);

  const showHistoryEntry = React.useCallback((entry) => {
    if (askBusy) return;
    setAskAnswer({ ...entry.answer, question: entry.question, slideIndex: entry.slideIndex, at: entry.at });
    setAskText(entry.question);
    setAskError('');
    setAskHistoryOpen(false);
  }, [askBusy]);

  const askQuestion = React.useCallback(async () => {
    const text = askText.trim();
    if (text.length < 2) {
      setAskError(t('askEmpty'));
      return;
    }
    const targetIndex = askBaseRef.current.index;
    const target = state.deck?.slides?.[targetIndex];
    if (!target) {
      setAskError(t('askFailed'));
      return;
    }
    askAbortRef.current?.abort();
    const controller = new AbortController();
    askAbortRef.current = controller;
    setAskBusy(true);
    setAskError('');
    try {
      const history = askHistory
        .filter((entry) => entry.slideIndex === targetIndex && entry.answer?.scope === 'in')
        .slice(0, 3)
        .reverse()
        .map((entry) => ({
          question: entry.question,
          title: entry.answer?.title || '',
          summary: entry.answer?.summary || '',
        }));
      const response = await fetch(ASK_ROUTE, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        credentials: 'same-origin',
        signal: controller.signal,
        body: JSON.stringify({
          subject: data?.subject,
          lessonId: current?.id,
          slideIndex: targetIndex,
          currentStep: boardMode ? boardCursor : undefined,
          question: text,
          ...(history.length ? { history } : {}),
        }),
      });
      const body = await response.json().catch(() => ({}));
      if (controller.signal.aborted) return;
      if (!response.ok || !body.ok) throw new Error(body.error || `${response.status}`);
      const entry = {
        id: `${targetIndex}-${Date.now()}`,
        question: text,
        answer: body.answer,
        slideIndex: targetIndex,
        at: Date.now(),
      };
      setAskAnswer({ ...body.answer, question: text, slideIndex: targetIndex, at: entry.at });
      setAskHistory((old) => [entry, ...old].slice(0, 20));
      setAskHistoryOpen(false);
    } catch (error) {
      if (error?.name === 'AbortError' || controller.signal.aborted) return;
      setAskError(error?.message || String(error));
    } finally {
      if (askAbortRef.current === controller) {
        askAbortRef.current = null;
        setAskBusy(false);
      }
    }
  }, [askHistory, askText, current?.id, data?.subject, state.deck, t, boardMode, boardCursor]);

  const continueListening = React.useCallback(() => {
    const base = askBaseRef.current;
    setAskOpen(false);
    setAskBusy(false);
    setAskError('');
    if (state.deck?.presentation === 'board') {
      // Board mode cannot resume by ratio: the stop point is the step
      // cursor, and going back must not rewind the board to the top.
      startBoard(base.index, Number.isInteger(base.cursor) ? base.cursor : 0);
      if (base.auto) {
        boardAutoRef.current = true;
        setBoardPlaying(true);
        // startBoard clears all audio state. Hand the same visible step back
        // to the scheduler directly; there is no longer a boardPlaying effect
        // that would start narration for us.
        startBoardVoice(base.index, Number.isInteger(base.cursor) ? base.cursor : 0);
      }
      return;
    }
    startSlide(base.index, { fromRatio: base.ratio });
    window.setTimeout(() => {
      manualViewRef.current = false;
      setManualView(false);
      focusPage(base.index);
    }, 90);
  }, [startSlide, startBoard, startBoardVoice, focusPage, state.deck]);

  const startLecture = React.useCallback(async (materialSelection) => {
    // Derive which lesson comes right before this one in plan order, so
    // the prompt can bridge. No parent prop plumbing: the retry button
    // path benefits identically to the empty-state one.
    const ordered = (data?.plan?.stages || []).flatMap((stage) => stage.lessons || []);
    const here = ordered.findIndex((item) => item.id === current?.id);
    const fromLessonId = here > 0 ? ordered[here - 1].id : undefined;
    if (!current) return;
    const selection = materialSelection === undefined ? materialSelectionRef.current : materialSelection;
    materialSelectionRef.current = selection || null;
    setGenerating(true);
    setStartError('');
    setProgress({ phase: 'planning', done: 0, total: 0, message: t('lectureProgressPlanning') });
    setNow(Date.now());
    if (startError) {
      await fetch(`${PROGRESS_ROUTE}?subject=${encodeURIComponent(data?.subject)}&lesson=${encodeURIComponent(current.id)}`, {
        method: 'DELETE', headers: { accept: 'application/json' }, credentials: 'same-origin',
      }).catch(() => {});
    }
    try {
      const response = await fetch(GENERATE_ROUTE, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          subject: data?.subject,
          lessonId: current.id,
          fromLessonId,
          ...(selection ? { materialSelection: selection } : {}),
        }),
      });
      if (response.status === 409) {
        // Generation is already in flight on the host; keep polling PROGRESS_ROUTE.
        return;
      }
      const body = await response.json().catch(() => ({}));
      if (!response.ok || !body.ok) throw new Error(body.error || `${response.status}`);
      await loadDeck();
      setGenerating(false);
    } catch (error) {
      if (error?.name === 'AbortError') return;
      setStartError(error?.message || String(error));
      setGenerating(false);
    }
  }, [current?.id, data?.subject, data?.plan, loadDeck, startError, t]);

  const exportJpeg = React.useCallback(async () => {
    if (!board || !state.deck) return;
    setExporting(true);
    try {
      await exportBoardJpeg(board, state.deck, viewportRef.current);
    } catch (error) {
      setAudioError(error?.message || String(error));
    } finally {
      setExporting(false);
    }
  }, [board, state.deck]);

  const onKey = React.useCallback((event) => {
    if (event.key === 'Escape') {
      if (ttsConfigOpen) { closeTtsSettings(); return; }
      if (rateMenuOpen) {
        setRateMenuOpen(false);
        rateButtonRef.current?.focus();
        return;
      }
      if (materialOpen) { setMaterialOpen(false); return; }
      if (sourcesOpen) { setSourcesOpen(false); return; }
      if (shortcutOpen) { setShortcutOpen(false); return; }
      if (askOpen) { closeAsk(); return; }
      if (pageOverview) { resetCanvas(); return; }
      if (zenMode) { setZenMode(false); return; }
      reportRef.current(state.deck?.slides?.[index], ratioRef.current);
      onBack();
      return;
    }
    const target = event.target;
    const tag = target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) return;
    if (!state.deck || generating) return;
    if (ttsConfigOpen || askOpen || shortcutOpen || materialOpen || sourcesOpen) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    // Buttons, links and menu items own Space/Enter activation and arrow-key
    // navigation. Never turn arrows on the speed button into a lecture jump.
    const interactiveTarget = target?.closest?.('button, a, [role="button"], [role="tab"], [role="menuitem"]');
    // The sentence itself is a playback surface: Enter/Click re-reads it,
    // while Space must remain pause/resume and arrows must still step the
    // board even when focus stays on the sentence button after a re-read.
    const sentenceTarget = target?.closest?.('.dlc-stepSpeak');
    if (event.code === 'Space' && interactiveTarget && !sentenceTarget) return;
    if (event.code === 'Space') {
      if (event.repeat) return;
      event.preventDefault();
      if (boardMode) {
        if (!started || ended || question) return;
        if (boardPlaying || boardAudio === 'speaking') { pauseBoard(); return; }
        if (boardAudio === 'paused') { resumeBoard(); return; }
        if (config?.configured && boardAudio !== 'off') playBoard();
        return;
      }
      toggle();
      return;
    }
    if (boardMode && started && !ended && !question) {
      const forward = event.key === 'ArrowRight' || event.key === 'ArrowDown';
      const back = event.key === 'ArrowLeft' || event.key === 'ArrowUp';
      if ((forward || back) && interactiveTarget && !sentenceTarget) return;
      if (forward || back) {
        event.preventDefault();
        advanceBoard(forward ? 1 : -1);
      }
    }
  }, [askOpen, advanceBoard, boardAudio, boardMode, boardPlaying, closeAsk, closeTtsSettings, config?.configured, ended, generating, index, materialOpen, onBack, pageOverview, pauseBoard, playBoard, question, rateMenuOpen, resetCanvas, resumeBoard, shortcutOpen, sourcesOpen, started, state.deck, ttsConfigOpen, toggle, zenMode]);

  React.useEffect(() => {
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onKey]);

  React.useEffect(() => {
    setSourcesOpen(false);
  }, [index]);

  React.useEffect(() => {
    if (!shortcutOpen) return undefined;
    const onPointerDown = (event) => {
      if (shortcutRef.current?.contains(event.target) || shortcutBtnRef.current?.contains(event.target)) return;
      setShortcutOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [shortcutOpen]);

  if (!current) {
    return h('section', { className: 'dlc-lecture' },
      h('div', { className: 'dlc-lectureEmpty' }, h('h1', null, t('allDoneTitle')), h('p', null, t('allDone')), h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: onBack }, t('back'))),
    );
  }

  const deck = state.deck;
  const progressTotal = Number(progress?.total) || 0;
  const progressDone = Number(progress?.done) || 0;
  const progressPercent = progressTotal > 0 ? Math.round((progressDone / progressTotal) * 100) : 0;
  const progressStatus = progress?.phase === 'writing'
    ? (progressTotal > 0 ? t('lectureProgressWriting', { done: progressDone, total: progressTotal }) : t('lectureProgressPlanning'))
    : progress?.phase === 'saving' ? t('lectureProgressSaving')
      : progress?.phase === 'planning' ? t('lectureProgressPlanning') : t('lectureProgressWait');
  const progressMessage = progress?.message || progressStatus;
  const elapsed = progress?.startedAt ? Math.max(0, Math.floor((now - Date.parse(progress.startedAt)) / 1000)) : 0;
  const currentSlide = deck?.slides?.[index];
  const slideCitationCount = Array.isArray(currentSlide?.citations) ? currentSlide.citations.length : 0;
  const slideHasWebSource = Boolean(currentSlide?.source && (currentSlide.source.title || currentSlide.source.url || currentSlide.source.note));
  const slideHasSources = slideCitationCount > 0 || slideHasWebSource;
  const caption = currentSlide ? narrationCaption(currentSlide.narration, ratio) : '';
  const boardStatusText = boardMode
    ? (pageOverview ? t('boardOverview') : pageState?.done ? t('boardLastStep') : boardAudio === 'speaking' ? t('boardStatusSpeaking') : boardAudio === 'paused' ? t('boardStatusPaused') : boardAudio === 'off' ? t('boardTextMode') : boardPlaying ? t('boardTtsWaiting') : t('boardStatusReady'))
    : (playing ? (busy ? t('boardTtsWaiting') : t('currentSlide')) : t('finishedSlide'));
  const liveAnnouncement = deck
    ? (boardMode
      ? `${t('boardPage', { index: index + 1, total })}，${t('boardStepOfPage', { step: (boardCursor ?? -1) + 1, total: pageState?.steps?.length || 1 })}，${boardStatusText}${narrationRatePending ? `，${t('boardNarrationRatePending')}` : ''}`
      : `${t('boardPage', { index: index + 1, total })}，${boardStatusText}`)
    : '';
  return h('section', {
    className: `dlc-lecture${zenMode ? ' is-zen' : ''}${(!outlineOpen || zenMode) ? ' is-rail-closed' : ''}`,
    ref: lectureRootRef,
    tabIndex: -1,
  },
    zenMode ? h('button', {
      type: 'button',
      className: 'dlc-zenRestore',
      onClick: () => setZenMode(false),
      title: t('boardZenExit'),
    }, h(Icon, { name: 'minimize', size: 14 }), h('span', null, t('boardZenExit'))) : null,
    h('header', { className: 'dlc-lectureHead' },
      h('div', { className: 'dlc-lectureTitle' },
        h('button', {
          className: 'dlc-lectureBack',
          type: 'button',
          onClick: () => {
            // Leaving mid-lecture still counts as having heard this part,
            // for the slide deck as well as a board walk. Opening a page
            // without playing or stepping does not count.
            const leaving = positionRef.current;
            if (leaving && (leaving.ratio > 0.002 || leaving.boardCursor > 0 || leaving.submitted)) {
              reportRef.current(leaving.slide, leaving.ratio);
            }
            onBack();
          },
          'aria-label': t('back'),
        }, h(Icon, { name: 'prev', size: 17 })),
        h('div', { className: 'dlc-lectureTitleText' },
          h('span', { className: 'dlc-slideKicker' }, `${current.id} · ${t('lectureTitle')}`),
          h('h1', null, deck?.title || current.title),
        ),
      ),
      h('div', { className: 'dlc-lectureActions' },
        deck ? h('span', { className: 'dlc-lectureMeta' }, t('boardPage', { index: index + 1, total })) : null,
        deck && lessonOptions.length > 1 && typeof onOpenLesson === 'function'
          ? h('div', { className: 'dlc-lessonPick' },
            h(Icon, { name: 'route', size: 14 }),
            h('select', {
              value: current.id,
              'aria-label': t('boardLessonPick'),
              title: t('boardLessonPick'),
              onChange: (event) => {
                const nextId = event.target.value;
                if (nextId && nextId !== current.id) onOpenLesson(nextId);
              },
            }, ...lessonOptions.map((item) => h('option', { key: item.id, value: item.id },
              `${item.status === 'done' ? '✓ ' : ''}${item.id} · ${item.title}`))),
          )
          : null,
        deck && slideHasSources ? h('button', {
          className: `dlc-ghostButton ${sourcesOpen ? 'is-active' : ''}`,
          type: 'button',
          onClick: () => {
            setShortcutOpen(false);
            if (askOpen) closeAsk();
            setSourcesOpen((open) => !open);
          },
          title: t('lectureSourcesTitle'),
          'aria-expanded': sourcesOpen ? 'true' : 'false',
        }, h(Icon, { name: 'book', size: 16 }), slideCitationCount > 0 ? t('lectureSourcesCount', { count: slideCitationCount }) : t('lectureSources')) : null,
        h('span', { className: 'dlc-voicePill is-static' }, h(Icon, { name: 'volume', size: 15 }), config?.voice || config?.defaultVoice || 'mimo_default'),
        current && typeof onPracticeChat === 'function' ? h('button', {
          className: 'dlc-ghostButton',
          type: 'button',
          onClick: () => onPracticeChat(current),
          title: t('boardGoVerify'),
        }, h(Icon, { name: 'check', size: 16 }), t('verifyShort')) : null,
        deck ? h('button', {
          ref: shortcutBtnRef,
          className: `dlc-iconButton dlc-shortcutBtn ${shortcutOpen ? 'is-active' : ''}`,
          type: 'button',
          onClick: () => {
            setShortcutOpen((open) => !open);
          },
          title: t('boardShortcutHint'),
          'aria-label': t('boardShortcuts'),
          'aria-expanded': shortcutOpen ? 'true' : 'false',
          'aria-controls': 'dlc-shortcut-help',
        }, h(Icon, { name: 'help', size: 16 })) : null,
        boardMode && deck ? h('button', {
          className: `dlc-ghostButton ${outlineOpen ? 'is-active' : ''}`,
          type: 'button',
          onClick: () => {
            setOutlineOpen((open) => !open);
            setShortcutOpen(false);
          },
          title: t('boardOutline'),
          'aria-expanded': outlineOpen ? 'true' : 'false',
          'aria-controls': 'dlc-lecture-outline',
        }, h(Icon, { name: 'sidebar', size: 15 }), t('boardOutline')) : null,
        deck ? h('button', {
          className: `dlc-ghostButton ${zenMode ? 'is-active' : ''}`,
          type: 'button',
          onClick: () => {
            setShortcutOpen(false);
            setZenMode((active) => !active);
          },
          title: t('boardZenHint'),
          'aria-pressed': zenMode ? 'true' : 'false',
        }, h(Icon, { name: 'maximize', size: 15 }), t('boardZenEnter')) : null,
        deck ? h('button', { className: 'dlc-ghostButton', type: 'button', onClick: exportJpeg, disabled: exporting, title: t('boardExport') }, h(Icon, { name: 'download', size: 16 }), exporting ? t('boardExporting') : t('boardExport')) : null,
      ),
    ),
    chatError ? h('div', { className: 'dlc-inlineError', role: 'alert' },
      h(Icon, { name: 'clock', size: 15 }),
      h('span', null, chatError)) : null,
    shortcutOpen && deck ? h('div', { id: 'dlc-shortcut-help', ref: shortcutRef, className: 'dlc-shortcutPanel', role: 'dialog', 'aria-label': t('boardShortcuts') },
      h('div', { className: 'dlc-shortcutHead' },
        h('span', null, t('boardShortcuts')),
        h('button', { className: 'dlc-outlineClose', type: 'button', onClick: () => setShortcutOpen(false), 'aria-label': t('close') }, h(Icon, { name: 'close', size: 14 })),
      ),
      h('dl', { className: 'dlc-shortcutList' },
        h('div', null, h('dt', null, t('shortcutPlayKey')), h('dd', null, t('shortcutPlay'))),
        h('div', null, h('dt', null, t('shortcutStepKey')), h('dd', null, t('shortcutStep'))),
        h('div', null, h('dt', null, t('shortcutFollowKey')), h('dd', null, t('shortcutFollow'))),
        h('div', null, h('dt', null, t('shortcutEscapeKey')), h('dd', null, t('shortcutEscape'))),
      ),
    ) : null,
    h('div', { className: 'dlc-boardStage' },
      boardMode && deck ? h('aside', {
        id: 'dlc-lecture-outline',
        className: 'dlc-outline dlc-boardRail',
        'aria-label': t('boardOutline'),
        'aria-hidden': (!outlineOpen || zenMode) ? 'true' : undefined,
      },
        h('div', { className: 'dlc-outlineHead' },
          h('span', null, t('boardOutline')),
          h('span', { className: 'dlc-boardRailCount' }, `${index + 1} / ${total}`),
        ),
        h('ol', { className: 'dlc-outlineList' }, ...deck.slides.map((slide, slideIndex) => {
          const itemState = slideIndex === index ? t('boardOutlineNow') : slideIndex < index ? t('boardOutlineDone') : t('boardOutlineTodo');
          return h('li', { key: slide.id },
            h('button', {
              className: `dlc-outlineItem ${slideIndex === index ? 'is-current' : slideIndex < index ? 'is-done' : ''}`,
              type: 'button',
              'aria-current': slideIndex === index ? 'step' : undefined,
              onClick: () => {
                if (slideIndex === index) {
                  setPageOverview(false);
                  pageOverviewRef.current = false;
                  resetCanvas();
                  return;
                }
                // Jumping from the outline is a deliberate re-entry: stop the
                // voice and let it speak this board from its first line.
                stopEverything();
                startSlide(slideIndex, { auto: Boolean(config?.configured) });
              },
            },
              h('span', { className: 'dlc-outlineNum' }, String(slideIndex + 1).padStart(2, '0')),
              h('span', { className: 'dlc-outlineTitle' }, slide.title),
              h('span', { className: 'dlc-outlineState' }, itemState),
              slide.practice || slide.figure || slide.code ? h('span', { className: 'dlc-outlineTags' },
                slide.practice ? h('span', { className: 'dlc-outlineTag is-practice' }, t('boardOutlinePracticeTag')) : null,
                slide.figure ? h('span', { className: 'dlc-outlineTag is-figure' }, t('boardOutlineFigureTag')) : null,
                slide.code ? h('span', { className: 'dlc-outlineTag is-code' }, t('boardOutlineCodeTag')) : null,
              ) : null,
            ),
          );
        })),
      ) : null,
      h('div', {
        className: `dlc-boardViewport ${dragging ? 'is-dragging' : ''} ${pageOverview ? 'is-overview' : ''}`,
        ref: viewportRef,
        tabIndex: -1,
        onPointerDown: beginPan,
        onPointerMove: movePan,
        onPointerUp: endPan,
        onPointerCancel: endPan,
        onLostPointerCapture: endPan,
        onWheel: zoomCanvas,
        onDoubleClick: resetCanvas,
      },
      state.loading ? h('div', { className: 'dlc-lectureLoading' }, h('span', { className: 'dlc-spinner' }), t('lectureLoading')) : null,
      state.error ? h('div', { className: 'dlc-lectureEmpty is-error' },
        h('div', { className: 'dlc-emptyIcon' }, h(Icon, { name: 'book', size: 30 })),
        h('h1', null, t('lectureError')),
        h('p', null, state.error),
        h('div', { className: 'dlc-emptyActions' },
          h('button', { className: 'dlc-button dlc-primary', type: 'button', onClick: loadDeck }, t('retryRead')),
          h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: onChat }, t('goChat')),
          h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: onBack }, t('back')),
        ),
      ) : null,
      !state.loading && !state.error && !deck && (generating || startError) ? h('div', { className: 'dlc-generation' },
        h('div', { className: `dlc-generationCard ${startError ? 'is-error' : ''}` },
          h('span', { className: 'dlc-generationKicker' }, 'AI LECTURE'),
          h('h1', null, startError ? t('lectureStartFailed') : t('lectureProgressTitle')),
          h('p', { className: 'dlc-generationLead' }, startError || progressMessage),
          startError && materialSelectionRef.current && startError.includes('模型没有返回内容')
            ? h('p', { className: 'dlc-generationHint is-warning' }, t('lectureStartRangeHint'))
            : null,
          !startError ? h('div', {
            className: `dlc-progressTrack ${progressTotal > 0 ? '' : 'is-indeterminate'}`,
            role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100,
            'aria-valuenow': progressTotal > 0 ? progressPercent : undefined,
          }, h('span', { className: 'dlc-progressFill', style: { width: progressTotal > 0 ? `${progressPercent}%` : '38%' } })) : null,
          !startError ? h('div', { className: 'dlc-generationMeta' },
            h('span', null, progressTotal > 0 ? t('lectureProgressPages', { done: progressDone, total: progressTotal }) : t('lectureProgressWait')),
            h('span', null, t('lectureProgressElapsed', { seconds: elapsed })),
          ) : null,
          startError ? h('div', { className: 'dlc-emptyActions' },
            h('button', { className: 'dlc-button dlc-primary', type: 'button', onClick: () => startLecture() }, t('lectureProgressRetry')),
            materialSelectionRef.current ? h('button', {
              className: 'dlc-button dlc-secondary',
              type: 'button',
              onClick: () => setMaterialOpen(true),
            }, h(Icon, { name: 'folder', size: 16 }), t('materialsChange')) : null,
            h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: onChat }, t('goChat')),
          ) : h('p', { className: 'dlc-generationHint' }, t('lectureProgressHint')),
        ),
      ) : null,
      !state.loading && !state.error && !deck && !generating && !startError ? h('div', { className: 'dlc-lectureEmpty' },
        h('div', { className: 'dlc-emptyIcon' }, h(Icon, { name: 'book', size: 32 })),
        h('h1', null, t('noLecture')),
        h('p', null, t('noLectureDesc')),
        h('div', { className: 'dlc-emptyActions' },
          h('button', { className: 'dlc-button dlc-primary', type: 'button', onClick: () => startLecture(null) }, t('generateLecture'), h(Icon, { name: 'arrow', size: 16 })),
          h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: () => setMaterialOpen(true) }, h(Icon, { name: 'folder', size: 16 }), t('materialsOpen')),
        ),
        h('p', { className: 'dlc-lectureFoot' }, t('lectureEmptyHint')),
      ) : null,
      deck && board ? h('div', { className: `dlc-boardWorld ${dragging ? 'is-dragging' : ''}`, style: { transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.z})` } },
        ...boardSheetsAt(board.sheets, index).map((sheet) => h('section', {
          key: sheet.id,
          className: `dlc-boardSheet ${sheet.slideIndex === index ? 'is-current' : 'is-past'}`,
          style: { left: sheet.x, top: sheet.y, width: sheet.w, height: sheet.h },
          'aria-hidden': true,
        },
          h('div', { className: 'dlc-boardSheetHead' },
            h('span', null, 'CLASS BOARD'),
            h('b', null, String(sheet.page).padStart(2, '0')),
          ),
          h('div', { className: 'dlc-boardSheetFoot' },
            h('span', { className: 'dlc-boardSheetTitle' }, sheet.lessonTitle),
            h('span', { className: 'dlc-boardSheetDots' }, ...Array.from({ length: sheet.total }, (_, dotIndex) => h('i', { key: dotIndex, className: dotIndex === sheet.slideIndex ? 'is-on' : '' }))),
            h('span', { className: 'dlc-boardSheetPage' }, `${String(sheet.page).padStart(2, '0')} / ${String(sheet.total).padStart(2, '0')}`),
          ),
          h('div', { className: 'dlc-boardSheetTray' }, h('i', { className: 'is-green' }), h('i', { className: 'is-amber' }), h('i', { className: 'is-ink' })),
        )),
        h('svg', { className: 'dlc-boardWires', width: board.width, height: board.height, viewBox: `0 0 ${board.width} ${board.height}`, 'aria-hidden': true },
          h('defs', null,
            h('marker', { id: 'dlc-wire-arrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' },
              h('path', { d: 'M 0 0 L 10 5 L 0 10 z', className: 'dlc-wireArrow' }),
            ),
          ),
          ...board.links.filter((link) => {
            const from = byId.get(link.from);
            const to = byId.get(link.to);
            return from && to
              && from.slideIndex === index && to.slideIndex === index
              && (pageOverview || (revealed.has(link.from) && revealed.has(link.to)));
          }).map((link) => h('path', {
            key: link.id,
            d: wirePath(link, byId),
            pathLength: 1,
            className: `dlc-wire ${link.kind === 'chain' ? 'is-chain' : ''} is-in is-flow`,
            'marker-end': link.kind === 'chain' ? 'url(#dlc-wire-arrow)' : undefined,
          })),
        ),
        ...board.nodes.map((node) => {
          const duration = Math.max(0.035, (node.until || node.at + 0.08) - node.at);
          const overviewHere = pageOverview && node.slideIndex === index;
          // Pages already taught stay on the board, like a chalkboard: the
          // lesson accumulates instead of replacing itself. Only nodes that
          // were actually revealed count, so pausing mid-page (or leaving
          // and coming back) never paints what has not been spoken yet.
          const past = node.slideIndex < index;
          // A board page does not stream: the reveal set already decided
          // what has been written, so everything visible is complete.
          const write = boardMode
            ? 1
            : node.kind === 'title' || node.slideIndex !== index
              ? 1 : clamp((ratio - node.at) / duration, 0, 1);
          const pageSlide = boardMode ? state.deck?.slides?.[node.slideIndex] : null;
          const derived = boardMode && pageSlide
            ? boardStateAt(pageSlide, node.slideIndex === index && !overviewHere ? boardCursor : Infinity)
            : null;
          return h(BoardNode, {
            key: node.id, node, t, write,
            dimmed: false,
            // The practice card is the one board element that is interactive;
            // an answer state belongs to the page being walked, so an older
            // page keeps its writing but not a question that would answer for
            // the current one (a finished lesson reveals every node at once).
            visible: (past || node.slideIndex === index)
              && (node.kind !== 'practice' || node.slideIndex === index)
              && (overviewHere || revealed.has(node.id)),
            active: !pageOverview && activeNode === node.id,
            practiceState: answer,
            onPracticeChoose: pageOverview ? undefined : chooseAnswer,
            onPracticeSubmit: pageOverview ? undefined : submitAnswer,
            onPracticeSkip: pageOverview ? undefined : skipAnswer,
            onPracticeContinue: pageOverview ? undefined : continueAfterQuestion,
            onSpeak: boardMode && started && !ended ? playBoardSentence : null,
            codeLines: derived ? derived.codeLines : null,
            figureFrame: derived ? derived.figureFrame : null,
            speaking: !pageOverview && boardMode && node.slideIndex === index && activeNode === node.id && boardAudio === 'speaking',
          });
        }),
      ) : null,
      deck && !started && !generating ? h('div', { className: 'dlc-startOverlay' },
        h('div', { className: 'dlc-startCard' },
          h('span', { className: 'dlc-generationKicker' }, 'AI LECTURE'),
          h('h2', null, deck.title),
          h('p', null, `${current.title} · ${t('lectureMinutes', { count: deck.estimatedMinutes })} · ${t('lectureTotalPages', { count: total })}`),
          h('div', { className: 'dlc-startPoints' }, ...(current.points || []).slice(0, 4).map((point, pointIndex) => h('span', { key: pointIndex }, `${pointIndex + 1}. ${point}`))),
          h('button', { className: 'dlc-button dlc-primary dlc-startButton', type: 'button', disabled: !boardMode && !config, onClick: () => startSlide(0, { reset: true, auto: boardMode }) }, h(Icon, { name: 'play', size: 18 }), boardMode && config && !config.configured ? t('boardStartTextOnly') : t('boardStart')),
          boardMode && config && !config.configured ? h('div', { className: 'dlc-startVoice', role: 'status' },
            h('strong', null, t('ttsNotConfiguredTitle')),
            h('p', null, t('ttsInClassMissing')),
            h('button', { className: 'dlc-button dlc-secondary dlc-voiceConfigButton', type: 'button', onClick: openTtsSettings }, t('ttsConfigure')),
          ) : null,
          h('p', { className: 'dlc-lectureFoot' }, boardMode
        ? config?.configured ? t('boardStartHint') : `${t('boardTextMode')} · ${t('ttsKeyMissing')}`
        : config?.configured ? t('boardHint') : `${t('boardTextMode')} · ${t('ttsKeyMissing')}`),
        ),
      ) : null,
      deck && ended ? h('div', { className: 'dlc-startOverlay' },
        h('div', { className: 'dlc-startCard' },
          h('span', { className: 'dlc-generationKicker' }, 'COMPLETE'),
          h('h2', null, t('boardDone')),
          h('p', null, t('boardDoneHint')),
          // One primary action, and it is the one that closes the learning
          // loop: listening is not passing, so send the learner back to
          // chat for practice and automated/oral acceptance.
          h('button', {
            className: 'dlc-button dlc-primary dlc-startNext',
            type: 'button',
            disabled: !current?.id || typeof onPracticeChat !== 'function',
            onClick: () => onPracticeChat(current),
          }, t('boardGoVerify')),
          // Keep one bordered secondary button for leaving. Replay and the
          // next-lesson shortcut are quiet text actions; export already lives
          // in the persistent top bar and is not duplicated here.
          h('div', { className: 'dlc-startActions' },
            h('button', { className: 'dlc-button dlc-secondary dlc-startBack', type: 'button', onClick: onBack }, t('back')),
            h('button', { className: 'dlc-startLink', type: 'button', onClick: replayLesson }, t('boardReplay')),
            // When the next lesson already has a lecture on disk, open/play it
            // directly instead of prompting to generate (and overwriting) it.
            nextLesson ? h('button', {
              className: 'dlc-startLink dlc-startNextLesson',
              type: 'button',
              disabled: generating || (nextHasLecture ? typeof onOpenLesson !== 'function' : typeof onSwitchLesson !== 'function'),
              onClick: () => (nextHasLecture ? onOpenLesson(nextLesson.id) : onSwitchLesson(nextLesson.id)),
            }, nextHasLecture
              ? `${t('openNextLecture')} · ${nextLesson.id}`
              : (generating ? t('generatingLecture') : `${t('generateLecture')} · ${nextLesson.id}`)) : null,
          ),
        ),
      ) : null,
      // Keep this outside .dlc-boardStatus: that visual pill is hidden on
      // narrow panels, but a polite live region must remain in the a11y tree.
      deck && started && !ended ? h('span', {
        className: 'dlc-srOnly', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true',
      }, liveAnnouncement) : null,
      deck && started && !ended ? h('div', {
        className: 'dlc-boardStatus',
        title: boardMode ? t('boardShortcutHint') : undefined,
      },
        h('span', { className: `dlc-liveDot ${boardMode ? (boardAudio === 'speaking' ? 'is-live' : '') : (playing ? 'is-live' : '')}` }),
        h('span', { className: 'dlc-boardStatusMain' }, boardStatusText),
        h('span', { className: 'dlc-boardRatio', 'aria-hidden': 'true' }, boardMode
          ? `${pageOverview ? t('boardOverview') : manualView ? t('boardManualFree') : t('boardFollowing')} · ${t('boardPagePercent', { percent: pageOverview ? 100 : Math.round(ratio * 100) })}`
          : t('boardPagePercent', { percent: Math.round(ratio * 100) })),
      ) : null,
      deck ? h('div', { className: `dlc-boardZoom ${manualView ? 'is-manual' : ''}` },
        h('button', { type: 'button', onClick: () => zoomBy(1 / 1.18), title: t('boardZoomOut'), 'aria-label': t('boardZoomOut') }, h(Icon, { name: 'minus', size: 14 })),
        h('button', { type: 'button', className: 'dlc-zoomPct', onClick: resetCanvas, title: manualView ? t('boardFollow') : t('boardReset'), 'aria-label': manualView ? t('boardFollow') : t('boardReset') }, `${Math.round(camera.z * 100)}%`),
        h('button', { type: 'button', onClick: () => zoomBy(1.18), title: t('boardZoomIn'), 'aria-label': t('boardZoomIn') }, h(Icon, { name: 'plus', size: 14 })),
        h('button', { type: 'button', className: 'dlc-zoomReset', onClick: resetCanvas, title: manualView ? t('boardFollow') : t('boardReset'), 'aria-label': manualView ? t('boardFollow') : t('boardReset') },
          h(Icon, { name: 'route', size: 14 }),
          manualView ? h('span', { className: 'dlc-boardManual' }, t('boardManual')) : null),
        boardMode && started && !ended ? h('button', {
          type: 'button',
          className: `dlc-zoomOverview ${pageOverview ? 'is-active' : ''}`,
          onClick: toggleOverview,
          title: t('boardOverviewHint'),
          'aria-label': t('boardOverview'),
          'aria-pressed': pageOverview ? 'true' : 'false',
        }, h(Icon, { name: 'map', size: 14 }), h('span', { className: 'dlc-zoomOverviewLabel' }, t('boardOverview'))) : null,
      ) : null,
      ),
    ),
    askOpen && currentSlide ? h('aside', { className: 'dlc-askPanel', role: 'dialog', 'aria-label': t('askTitle') },
      h('header', { className: 'dlc-askHead' },
        h('div', null,
          h('span', { className: 'dlc-askKicker' }, t(started ? 'askKicker' : 'askKickerReady')),
          h('h3', null, t('askTitle')),
        ),
        h('div', { className: 'dlc-askHeadTools' },
          askHistory.length
            ? h('button', {
              className: `dlc-askHistoryToggle ${askHistoryOpen ? 'is-open' : ''}`,
              type: 'button',
              onClick: () => setAskHistoryOpen((value) => !value),
              'aria-expanded': askHistoryOpen,
              'aria-controls': 'dlc-ask-history',
            }, t('askHistory', { count: askHistory.length }))
            : null,
          h('button', { className: 'dlc-askClose', type: 'button', onClick: closeAsk, 'aria-label': t('askClose') }, h(Icon, { name: 'close', size: 16 })),
        ),
      ),
      askHistoryOpen && askHistory.length
        ? h('div', { className: 'dlc-askHistory', id: 'dlc-ask-history' },
          h('p', { className: 'dlc-askHistoryLead' }, t('askHistoryHint')),
          ...askHistory.map((entry) => h('button', {
            key: entry.id,
            className: 'dlc-askHistoryItem',
            type: 'button',
            disabled: askBusy,
            onClick: () => showHistoryEntry(entry),
          },
            h('span', null, `${t('askHistoryPage', { page: entry.slideIndex + 1 })} · ${new Date(entry.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`),
            h('p', null, entry.question),
          )),
        )
        : null,
      askAnswer ? h('div', { className: 'dlc-askResult' },
        h('p', { className: 'dlc-askLead' }, askAnswer.scope === 'refuse' ? t('askRefuseKicker') : t('askBoardReady')),
        h('div', { className: 'dlc-askQuestion' },
          h('span', null, t('askYou')),
          h('p', null, askAnswer.question || askText),
        ),
        askAnswer.scope === 'refuse'
          ? h('div', {
            className: `dlc-askAnswer is-refuse ${askAnswer.refuseKind === 'hard' ? 'is-hard' : 'is-soft'}`,
            role: 'status',
            'aria-live': 'polite',
          },
            h('h4', null, t(askAnswer.refuseKind === 'hard' ? 'askRefuseHard' : 'askRefuseSoft')),
            h('p', { className: 'dlc-askSummary' },
              askAnswer.reason || t(askAnswer.refuseKind === 'hard' ? 'askRefuseHardHint' : 'askRefuseSoftHint')),
            askAnswer.refuseKind === 'hard'
              ? h('p', { className: 'dlc-askRefuseHint' }, t('askRefuseHardRetry'))
              : null,
            h('p', { className: 'dlc-askRefuseNext' },
              askAnswer.suggest && askAnswer.suggest.type === 'lesson' && askAnswer.suggest.lessonId
                ? t('askRefuseNextLesson', { id: askAnswer.suggest.lessonId })
                : t('askRefuseNextChat')),
          )
          : h('div', { className: 'dlc-askAnswer', role: 'status', 'aria-live': 'polite' },
            h('h4', null, askAnswer.title),
            h('p', { className: 'dlc-askSummary' }, answerInk(askAnswer.summary, askAnswer.highlight)),
            Array.isArray(askAnswer.bullets) && askAnswer.bullets.length
              ? h('ul', { className: 'dlc-askBullets' },
                ...askAnswer.bullets.map((bullet, bulletIndex) => h('li', { key: bulletIndex }, answerInk(bullet, askAnswer.highlight))),
              )
              : null,
            askAnswer.code?.code
              ? h('div', { className: 'dlc-askCode' },
                h('span', null, askAnswer.code.lang || 'text'),
                h('pre', null, askAnswer.code.code),
              )
              : null,
          ),
        h('div', { className: 'dlc-askActions' },
          askAnswer.scope === 'refuse'
            ? (askAnswer.suggest && askAnswer.suggest.type === 'lesson' && askAnswer.suggest.lessonId
              ? h('button', {
                className: 'dlc-button dlc-primary',
                type: 'button',
                disabled: typeof onSwitchLesson !== 'function',
                onClick: () => {
                  if (typeof onSwitchLesson !== 'function') return;
                  onSwitchLesson(askAnswer.suggest.lessonId);
                  closeAsk();
                },
              }, t('askRefuseNextLesson', { id: askAnswer.suggest.lessonId }), h(Icon, { name: 'route', size: 14 }))
              : h('button', {
                className: 'dlc-button dlc-primary',
                type: 'button',
                onClick: () => {
                  closeAsk();
                  if (typeof onChat === 'function') onChat();
                },
              }, t('askRefuseNextChat'), h(Icon, { name: 'route', size: 14 })))
            : h('button', { className: 'dlc-button dlc-primary', type: 'button', onClick: continueListening }, t('askContinue'), h(Icon, { name: 'play', size: 14 })),
          h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: askAgain }, t('askAgain')),
          h('button', { className: 'dlc-askTextButton', type: 'button', onClick: closeAsk }, t('askClose')),
        ),
      ) : h('form', {
        className: 'dlc-askForm',
        onSubmit: (event) => { event.preventDefault(); askQuestion(); },
      },
        h('p', { className: 'dlc-askLead' }, t(started ? 'askHint' : 'askHintReady')),
        h('label', { className: 'dlc-askField' },
          h('span', null, t('askOpen')),
          h('textarea', {
            ref: askInputRef,
            value: askText,
            maxLength: 1000,
            rows: 3,
            placeholder: t('askPlaceholder'),
            disabled: askBusy,
            onChange: (event) => setAskText(event.target.value),
            onKeyDown: (event) => {
              if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                askQuestion();
              }
            },
          }),
        ),
        askError ? h('p', { className: 'dlc-askError', role: 'alert' }, askError) : null,
        h('div', { className: 'dlc-askActions' },
          h('button', { className: 'dlc-button dlc-primary', type: 'submit', disabled: askBusy }, askBusy ? t('askSending') : t('askSend')),
          askError ? h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: askQuestion, disabled: askBusy }, t('askRetry')) : null,
          h('span', { className: 'dlc-askShortcut' }, t('askShortcutHint')),
        ),
        h('small', { className: 'dlc-askGrounded' }, t('askGrounded')),
      ),
    ) : null,
    sourcesOpen && currentSlide && slideHasSources ? h(SourcesPanel, {
      slide: currentSlide,
      t,
      onClose: () => setSourcesOpen(false),
    }) : null,
    audioError && deck ? h('div', { className: 'dlc-ttsAlert', role: 'alert' },
      h('div', { className: 'dlc-ttsAlertText' }, h('strong', null, t('ttsAlertTitle')), h('p', null, audioError)),
      h('div', { className: 'dlc-ttsAlertActions' },
        h('button', { className: 'dlc-ttsAlertButton', type: 'button', onClick: retryAudio }, t('ttsRetry')),
      ),
    ) : null,
    config && !config.configured && deck && !ended ? h('div', { className: 'dlc-voiceNotice', role: 'status' },
      h('div', { className: 'dlc-voiceNoticeText' },
        h('strong', null, t('ttsNotConfiguredTitle')),
        h('span', null, t('ttsInClassMissing')),
      ),
      h('button', { className: 'dlc-voiceNoticeButton', type: 'button', onClick: openTtsSettings }, t('ttsConfigure')),
    ) : null,
    ttsConfigOpen ? h('div', {
      className: 'dlc-ttsConfigBackdrop',
      role: 'presentation',
      onClick: (event) => { if (event.target === event.currentTarget) closeTtsSettings(); },
    }, h('section', {
      className: 'dlc-ttsConfigDialog',
      ref: ttsDialogRef,
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'dlc-ttsConfigTitle',
      onClick: (event) => event.stopPropagation(),
      onKeyDown: onTtsDialogKeyDown,
    },
      h('header', { className: 'dlc-ttsConfigHead' },
        h('h3', { id: 'dlc-ttsConfigTitle' }, t('ttsConfigTitle')),
        h('button', {
          className: 'dlc-iconButton dlc-ttsConfigClose',
          type: 'button',
          autoFocus: true,
          onClick: closeTtsSettings,
          'aria-label': t('ttsConfigClose'),
          title: t('ttsConfigClose'),
        }, h(Icon, { name: 'close', size: 16 })),
      ),
      h('p', { className: 'dlc-ttsConfigHint' }, t('ttsConfigInPlayerHint')),
      h('div', { className: 'dlc-ttsConfigBody' }, h(SpeechSettings, { t })),
    )) : null,
    deck && currentSlide ? h('footer', { className: 'dlc-dock' },
      h('div', { className: 'dlc-dockInner' },
        h('div', { className: 'dlc-segments is-readonly', role: 'progressbar', 'aria-valuemin': 1, 'aria-valuemax': total, 'aria-valuenow': index + 1, 'aria-label': t('slideOf', { index: index + 1, total }) },
          ...deck.slides.map((item, itemIndex) => h('span', {
            key: item.id,
            title: `${String(itemIndex + 1).padStart(2, '0')} · ${item.title}`,
            className: `${itemIndex === index ? 'is-active' : ''} ${itemIndex < index ? 'is-done' : ''}`,
          })),
        ),
        h('div', { className: 'dlc-dockRow' },
          h('div', { className: `dlc-dockControls ${boardMode ? 'is-board' : ''}` },
            boardMode
              ? [
                 h('span', {
                   key: 'rateHelp', id: 'dlc-narrationRateHelp', className: 'dlc-srOnly',
                 }, t('boardNarrationRateHint')),
                config?.configured ? h('div', {
                  key: 'rate',
                  className: `dlc-dockRateWrap${rateMenuOpen ? ' is-open' : ''}`,
                  ref: rateMenuRef,
                  onBlur: (event) => {
                    if (rateMenuOpen && !event.currentTarget.contains(event.relatedTarget)) setRateMenuOpen(false);
                  },
                },
                  h('div', { className: `dlc-rateCapsule${rateMenuOpen ? ' is-open' : ''}` },
                    h('div', { className: 'dlc-rateDrawer', 'aria-hidden': rateMenuOpen ? 'false' : 'true' },
                      h('div', {
                        id: 'dlc-narration-rate-menu',
                        className: 'dlc-rateMenu',
                        role: 'menu',
                        'aria-label': t('boardNarrationSpeed'),
                      },
                        h('div', { className: 'dlc-rateMenuHead' },
                          h('span', null, t('boardNarrationSpeed')),
                          h('span', { 'aria-hidden': true }, '↑↓'),
                        ),
                        h('div', { className: 'dlc-rateMenuList' },
                          ...NARRATION_RATES.map((value, optionIndex) => {
                            const label = narrationRateLabel(value);
                            const selected = value === narrationRate;
                            const descKeys = ['boardRateDesc1', 'boardRateDesc125', 'boardRateDesc15', 'boardRateDesc2'];
                            const desc = t(descKeys[optionIndex] || 'boardRateDesc1');
                            const level = optionIndex + 1;
                            return h('button', {
                              key: label,
                              type: 'button',
                              role: 'menuitemradio',
                              'aria-checked': selected ? 'true' : 'false',
                              tabIndex: rateMenuOpen ? 0 : -1,
                              className: `dlc-rateOption${selected ? ' is-selected' : ''}`,
                              ref: (element) => { rateOptionRefs.current[optionIndex] = element; },
                              onClick: () => chooseNarrationRate(value),
                              onKeyDown: (event) => onRateOptionKeyDown(event, optionIndex),
                            },
                              h('span', { className: 'dlc-rateOptionLeft' },
                                h('span', { className: 'dlc-rateOptionText' }, label),
                                h('span', { className: 'dlc-rateOptionDesc' }, desc),
                              ),
                              h('span', { className: 'dlc-rateOptionRight' },
                                h('span', { className: 'dlc-rateBars', 'aria-hidden': true },
                                  h('i', { className: level >= 1 ? 'is-lit' : '' }),
                                  h('i', { className: level >= 2 ? 'is-lit' : '' }),
                                  h('i', { className: level >= 3 ? 'is-lit' : '' }),
                                  h('i', { className: level >= 4 ? 'is-lit' : '' }),
                                ),
                                h(Icon, { name: 'check', size: 14, className: 'dlc-rateCheck' }),
                              ),
                            );
                          }),
                        ),
                      ),
                    ),
                    h('button', {
                      className: 'dlc-dockStep dlc-dockRate',
                      type: 'button',
                      ref: rateButtonRef,
                      onClick: () => setRateMenuOpen((open) => !open),
                      onKeyDown: (event) => {
                        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                          event.preventDefault();
                          event.stopPropagation();
                          setRateMenuOpen(true);
                        } else if (event.key === 'Escape' && rateMenuOpen) {
                          event.preventDefault();
                          event.stopPropagation();
                          setRateMenuOpen(false);
                        }
                      },
                      title: t('boardNarrationRateHint'),
                      'aria-label': `${t('boardNarrationRate', { rate: narrationRateText })}${narrationRatePending ? `，${t('boardNarrationRatePending')}` : ''}`,
                      'aria-describedby': 'dlc-narrationRateHelp',
                      'aria-haspopup': 'menu',
                      'aria-expanded': rateMenuOpen ? 'true' : 'false',
                      'aria-controls': 'dlc-narration-rate-menu',
                    },
                      h('span', { className: 'dlc-dockRateMeta' },
                        h('span', { className: 'dlc-dockRateLabel' }, t('boardNarrationSpeed')),
                        h('span', { className: 'dlc-dockRateVal' }, narrationRateText),
                      ),
                      h(Icon, { name: 'chevron', size: 12, className: 'dlc-dockRateChev' }),
                    ),
                  ),
                ) : null,
                h('button', {
                  key: 'prev',
                  className: 'dlc-dockStep',
                  type: 'button',
                  disabled: index === 0 && boardCursor < 0,
                  onClick: () => { boardStopVoice(); boardStep(-1); },
                }, h('span', { className: 'dlc-dockStepLabel' }, t('boardPrevStep'))),
                boardPlaying || boardAudio === 'speaking' || boardAudio === 'paused'
                  ? h('button', {
                    key: 'toggle',
                    className: 'dlc-dockStep is-primary',
                    type: 'button',
                    onClick: boardPlaying || boardAudio === 'speaking' ? pauseBoard : resumeBoard,
                  }, h('span', { className: 'dlc-dockStepLabel' }, boardPlaying || boardAudio === 'speaking' ? t('boardPause') : t('boardResume')))
                  : config?.configured && boardAudio !== 'off'
                    ? h('button', {
                      key: 'play',
                      className: 'dlc-dockStep is-primary',
                      type: 'button',
                      onClick: ended ? replayLesson : playBoard,
                    }, t('boardPlay'))
                    : null,
                h('button', {
                  key: 'next',
                  className: `dlc-dockStep ${boardAudio === 'off' || !config?.configured ? 'is-primary' : ''}`,
                  type: 'button',
                  onClick: () => advanceBoard(1),
                }, h('span', { className: 'dlc-dockStepLabel' }, !pageState?.done
                  ? t('boardNextStep')
                  : index < total - 1 ? t('boardNextBoard') : t('boardFinish'))),
              ]
              : h('button', { className: 'dlc-dockPlay', type: 'button', onClick: toggle, disabled: busy && !playing, 'aria-label': playing ? t('pause') : t('play') }, busy ? h('span', { className: 'dlc-spinner' }) : h(Icon, { name: playing ? 'pause' : ended ? 'refresh' : 'play', size: 18 })),
          ),
          h('div', { className: 'dlc-dockText' },
            h('span', { className: 'dlc-dockKicker' }, !started ? t('lectureReady') : question ? t('boardQuestion') : boardMode ? t('boardStepOfPage', { step: (boardCursor ?? -1) + 1, total: pageState?.steps?.length || 1 }) : playing ? t('currentSlide') : ended ? t('boardDone') : ratio >= 0.995 ? t('finishedSlide') : t('lecturePaused')),
            h('strong', null, currentSlide.title),
            boardMode && narrationRatePending ? h('small', { className: 'dlc-dockRatePending' }, t('boardNarrationRatePending')) : null,
            boardMode ? null : h('p', {
              key: caption,
              className: `dlc-caption ${playing && !busy ? 'is-speaking' : 'is-idle'}`,
            }, caption || currentSlide.title),
          ),
          h('button', {
            className: `dlc-dockAsk ${askOpen ? 'is-open' : ''}`,
            type: 'button',
            onClick: askOpen ? closeAsk : openAsk,
            'aria-label': askOpen ? t('askClose') : t('askOpen'),
          }, h(Icon, { name: 'help', size: 16 }), h('span', null, askOpen ? t('askClose') : t('askOpen'))),
          h('div', { className: 'dlc-dockMeta' }, h('small', null, t('boardDuration', { time: formatSeconds(currentSlide.estimatedSeconds) }))),
        ),
      ),
    ) : null,
    materialOpen && !deck ? h(MaterialDrawer, {
      subject: data?.subject,
      current,
      t,
      onClose: () => setMaterialOpen(false),
      onGenerate: (selection) => {
        setMaterialOpen(false);
        startLecture(selection);
      },
    }) : null,
  );
}
