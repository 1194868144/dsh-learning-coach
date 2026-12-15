/**
 * In-panel Verification Room (`VerifyView`) for `dsh-learning-coach`.
 *
 * Gives both non-coding lessons (interactive quiz + rubric grading + 3-tier
 * hints + lightweight math rendering) and coding lessons (one-click acceptance
 * runner + failure hints) a dedicated, low-latency experience inside the
 * learning panel instead of bouncing back to a heavy chat session.
 */

/* global React, h, fetch, Audio, URL */

import {
  TTS_ROUTE,
  VERIFY_ANSWER_ROUTE,
  VERIFY_COMPLETE_ROUTE,
  VERIFY_GENERATE_ROUTE,
  VERIFY_ROUTE,
  VERIFY_RUN_ROUTE,
  readJsonResponse,
} from '../api.js';
import { copyText } from '../clipboard.js';
import { Icon } from '../components.js';
import { tokenizeCodeLines } from '../syntax.js';

const VERIFY_MATH_SYMBOLS = {
  '\\to': '→',
  '\\rightarrow': '→',
  '\\Rightarrow': '⇒',
  '\\leftrightarrow': '↔',
  '\\Leftrightarrow': '⇔',
  '\\infty': '∞',
  '\\le': '≤',
  '\\leq': '≤',
  '\\ge': '≥',
  '\\geq': '≥',
  '\\ne': '≠',
  '\\neq': '≠',
  '\\approx': '≈',
  '\\equiv': '≡',
  '\\pm': '±',
  '\\mp': '∓',
  '\\times': '×',
  '\\cdot': '·',
  '\\div': '÷',
  '\\pi': 'π',
  '\\alpha': 'α',
  '\\beta': 'β',
  '\\gamma': 'γ',
  '\\delta': 'δ',
  '\\Delta': 'Δ',
  '\\epsilon': 'ε',
  '\\varepsilon': 'ε',
  '\\theta': 'θ',
  '\\lambda': 'λ',
  '\\mu': 'μ',
  '\\sigma': 'σ',
  '\\omega': 'ω',
  '\\Omega': 'Ω',
  '\\phi': 'φ',
  '\\sum': '∑',
  '\\prod': '∏',
  '\\int': '∫',
  '\\partial': '∂',
  '\\nabla': '∇',
  '\\in': '∈',
  '\\notin': '∉',
  '\\subset': '⊂',
  '\\subseteq': '⊆',
  '\\cup': '∪',
  '\\cap': '∩',
  '\\forall': '∀',
  '\\exists': '∃',
  '\\emptyset': '∅',
  '\\ldots': '…',
  '\\cdots': '⋯',
  '\\sin': 'sin',
  '\\cos': 'cos',
  '\\tan': 'tan',
  '\\cot': 'cot',
  '\\sec': 'sec',
  '\\csc': 'csc',
  '\\ln': 'ln',
  '\\log': 'log',
  '\\exp': 'exp',
  '\\max': 'max',
  '\\min': 'min',
  '\\left': '',
  '\\right': '',
  '\\,': ' ',
  '\\;': ' ',
  '\\quad': ' ',
};

function verifyReadBraced(str, start) {
  if (str[start] !== '{') return null;
  let depth = 0;
  for (let i = start; i < str.length; i += 1) {
    if (str[i] === '{') depth += 1;
    else if (str[i] === '}') {
      depth -= 1;
      if (depth === 0) return { content: str.slice(start + 1, i), next: i + 1 };
    }
  }
  return null;
}

/**
 * Lightweight zero-dependency renderer for inline LaTeX math expressions
 * (fractions, limits, roots, superscripts/subscripts, common symbols).
 */
export function renderVerifyMathExpr(expr, keyPrefix = 'm') {
  const src = String(expr || '').trim();
  const nodes = [];
  let buf = '';
  let idx = 0;
  let part = 0;
  const flush = () => {
    if (buf) {
      nodes.push(buf);
      buf = '';
    }
  };
  while (idx < src.length) {
    if (src.startsWith('\\frac', idx)) {
      const first = verifyReadBraced(src, idx + 5);
      const second = first ? verifyReadBraced(src, first.next) : null;
      if (first && second) {
        flush();
        part += 1;
        nodes.push(h('span', { className: 'dlc-vfrac', key: `${keyPrefix}-f${part}` },
          h('span', { className: 'dlc-vfracNum' }, renderVerifyMathExpr(first.content, `${keyPrefix}-fn${part}`)),
          h('span', { className: 'dlc-vfracDen' }, renderVerifyMathExpr(second.content, `${keyPrefix}-fd${part}`)),
        ));
        idx = second.next;
        continue;
      }
    }
    if (src.startsWith('\\lim_', idx)) {
      const subStart = idx + 5;
      const braced = verifyReadBraced(src, subStart);
      const subText = braced ? braced.content : src.slice(subStart, subStart + 1);
      const nextPos = braced ? braced.next : subStart + 1;
      flush();
      part += 1;
      nodes.push(h('span', { className: 'dlc-vlim', key: `${keyPrefix}-l${part}` },
        h('span', { className: 'dlc-vlimOp' }, 'lim'),
        h('sub', { className: 'dlc-vlimSub' }, renderVerifyMathExpr(subText, `${keyPrefix}-ls${part}`)),
      ));
      idx = nextPos;
      continue;
    }
    if (src.startsWith('\\sqrt', idx)) {
      const arg = verifyReadBraced(src, idx + 5);
      if (arg) {
        flush();
        part += 1;
        nodes.push(h('span', { className: 'dlc-vsqrt', key: `${keyPrefix}-r${part}` },
          '√',
          h('span', { className: 'dlc-vsqrtBody' }, renderVerifyMathExpr(arg.content, `${keyPrefix}-rb${part}`)),
        ));
        idx = arg.next;
        continue;
      }
    }
    if (src[idx] === '^' || src[idx] === '_') {
      const tag = src[idx] === '^' ? 'sup' : 'sub';
      const braced = verifyReadBraced(src, idx + 1);
      const inner = braced ? braced.content : (src[idx + 1] || '');
      const nextPos = braced ? braced.next : idx + 2;
      if (inner) {
        flush();
        part += 1;
        nodes.push(h(tag, { className: 'dlc-vscript', key: `${keyPrefix}-s${part}` },
          renderVerifyMathExpr(inner, `${keyPrefix}-sc${part}`),
        ));
        idx = nextPos;
        continue;
      }
    }
    if (src[idx] === '\\') {
      const cmdMatch = src.slice(idx).match(/^\\(?:[A-Za-z]+|[,;])/);
      if (cmdMatch) {
        const cmd = cmdMatch[0];
        if (cmd === '\\lim') {
          flush();
          part += 1;
          nodes.push(h('span', { className: 'dlc-vlimOp', key: `${keyPrefix}-lo${part}` }, 'lim'));
          idx += cmd.length;
          continue;
        }
        if (Object.prototype.hasOwnProperty.call(VERIFY_MATH_SYMBOLS, cmd)) {
          buf += VERIFY_MATH_SYMBOLS[cmd];
          idx += cmd.length;
          continue;
        }
        if (cmd === '\\text' || cmd === '\\mathrm') {
          const arg = verifyReadBraced(src, idx + cmd.length);
          if (arg) {
            buf += arg.content;
            idx = arg.next;
            continue;
          }
        }
      }
    }
    buf += src[idx];
    idx += 1;
  }
  flush();
  return nodes;
}

/** Render mixed prose, inline/display LaTeX ($...$, $$...$$, \(...\)), and inline `code`. */
export function renderVerifyRichText(text) {
  const input = String(text ?? '');
  if (!input) return null;
  const pattern = /(\$\$[\s\S]+?\$\$|\$(?!\s)[^$\n]+?(?<!\s)\$|\\\([\s\S]+?\\\)|`[^`\n]+`)/g;
  const out = [];
  let last = 0;
  let match;
  let seq = 0;
  while ((match = pattern.exec(input)) !== null) {
    if (match.index > last) out.push(input.slice(last, match.index));
    const token = match[0];
    seq += 1;
    if (token.startsWith('`') && token.endsWith('`')) {
      out.push(h('code', { className: 'dlc-verifyInlineCode', key: `c-${seq}` }, token.slice(1, -1)));
    } else if (token.startsWith('$$') && token.endsWith('$$')) {
      out.push(h('span', { className: 'dlc-vmath is-display', key: `md-${seq}` },
        renderVerifyMathExpr(token.slice(2, -2), `md-${seq}`),
      ));
    } else if (token.startsWith('\\(') && token.endsWith('\\)')) {
      out.push(h('span', { className: 'dlc-vmath', key: `mp-${seq}` },
        renderVerifyMathExpr(token.slice(2, -2), `mp-${seq}`),
      ));
    } else {
      out.push(h('span', { className: 'dlc-vmath', key: `mi-${seq}` },
        renderVerifyMathExpr(token.slice(1, -1), `mi-${seq}`),
      ));
    }
    last = match.index + token.length;
  }
  if (last < input.length) out.push(input.slice(last));
  return out;
}

function VerifyCodeBlock({ code }) {
  if (!code?.code) return null;
  const lines = tokenizeCodeLines(code.lang || 'text', code.code);
  return h('div', { className: 'dlc-verifyCode' },
    h('div', { className: 'dlc-verifyCodeHead' },
      h('span', null, code.title || (code.lang || 'code').toUpperCase()),
    ),
    h('pre', { className: 'dlc-codeScroll' },
      h('code', null, ...lines.map((tokens, lineIdx) => h('span', { className: 'dlc-codeLine', key: lineIdx },
        ...tokens.map((tok, tokIdx) => h('span', { className: `dlc-tok-${tok.type}`, key: tokIdx }, tok.text)),
      ))),
    ),
  );
}

function verifyQuestionTypeLabel(type, t) {
  if (type === 'multi') return t('verifyTypeMulti');
  if (type === 'judge') return t('verifyTypeJudge');
  if (type === 'short') return t('verifyTypeShort');
  return t('verifyTypeSingle');
}

function verifyOptionLetter(index) {
  return String.fromCharCode(65 + index);
}

export function VerifyView({
  data,
  t,
  lessonId,
  onBack,
  onOpenLecture,
  onOpenNextLesson,
  onChatFallback,
  onProgressRefresh,
}) {
  const subject = data?.subject || '';
  const targetLesson = React.useMemo(() => {
    const stages = data?.plan?.stages || [];
    for (const stage of stages) {
      for (const item of stage.lessons || []) {
        if (item.id === lessonId) return item;
      }
    }
    return data?.current?.lesson || null;
  }, [data, lessonId]);

  const effectiveLessonId = targetLesson?.id || lessonId || '';

  const [payload, setPayload] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [generating, setGenerating] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [hintLoading, setHintLoading] = React.useState(false);
  const [running, setRunning] = React.useState(false);
  const [completing, setCompleting] = React.useState(false);
  const [error, setError] = React.useState('');

  // Active question index and local draft answers (per question id).
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [showScorecard, setShowScorecard] = React.useState(false);
  const [draftChoice, setDraftChoice] = React.useState({});
  const [draftMulti, setDraftMulti] = React.useState({});
  const [draftText, setDraftText] = React.useState({});
  const [retryingIds, setRetryingIds] = React.useState({});
  const [copiedCwd, setCopiedCwd] = React.useState(false);

  // Optional one-click TTS readout for the active question.
  const [speaking, setSpeaking] = React.useState(false);
  const audioRef = React.useRef(null);
  const audioUrlRef = React.useRef(null);

  const stopSpeech = React.useCallback(() => {
    if (audioRef.current) {
      try { audioRef.current.pause(); } catch { /* ignore */ }
      audioRef.current = null;
    }
    if (audioUrlRef.current) {
      try { URL.revokeObjectURL(audioUrlRef.current); } catch { /* ignore */ }
      audioUrlRef.current = null;
    }
    setSpeaking(false);
  }, []);

  React.useEffect(() => () => stopSpeech(), [stopSpeech]);

  const syncDraftsFromPayload = React.useCallback((next) => {
    const qs = next?.session?.questions || [];
    if (!qs.length) return;
    setDraftChoice((prev) => {
      const merged = { ...prev };
      for (const q of qs) {
        if ((q.type === 'single' || q.type === 'judge') && q.state?.selected && merged[q.id] === undefined) {
          merged[q.id] = q.state.selected;
        }
      }
      return merged;
    });
    setDraftMulti((prev) => {
      const merged = { ...prev };
      for (const q of qs) {
        if (q.type === 'multi' && Array.isArray(q.state?.selected) && merged[q.id] === undefined) {
          merged[q.id] = q.state.selected;
        }
      }
      return merged;
    });
    setDraftText((prev) => {
      const merged = { ...prev };
      for (const q of qs) {
        if (q.type === 'short' && q.state?.answerText && merged[q.id] === undefined) {
          merged[q.id] = q.state.answerText;
        }
      }
      return merged;
    });
  }, []);

  const generateQuiz = React.useCallback(async (regenerate = false) => {
    if (!subject || !effectiveLessonId) return;
    stopSpeech();
    setError('');
    setGenerating(true);
    try {
      const response = await fetch(VERIFY_GENERATE_ROUTE, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ subject, lessonId: effectiveLessonId, regenerate }),
      });
      const body = await readJsonResponse(response, t('verifyGenerateFailed'));
      if (!body.ok) throw new Error(body.error || t('verifyGenerateFailed'));
      setPayload(body);
      if (regenerate) {
        setDraftChoice({});
        setDraftMulti({});
        setDraftText({});
        setRetryingIds({});
        setActiveIndex(0);
        setShowScorecard(false);
      } else {
        syncDraftsFromPayload(body);
        const qs = body?.session?.questions || [];
        const firstUnpassed = qs.findIndex((q) => !q.state?.passed);
        setActiveIndex(firstUnpassed >= 0 ? firstUnpassed : 0);
        setShowScorecard(Boolean(body?.completed || body?.session?.canComplete));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setGenerating(false);
      setLoading(false);
    }
  }, [subject, effectiveLessonId, stopSpeech, syncDraftsFromPayload, t]);

  React.useEffect(() => {
    let cancelled = false;
    stopSpeech();
    setPayload(null);
    setError('');
    setLoading(true);
    setShowScorecard(false);
    setActiveIndex(0);
    setDraftChoice({});
    setDraftMulti({});
    setDraftText({});
    setRetryingIds({});
    if (!subject || !effectiveLessonId) {
      setLoading(false);
      return undefined;
    }
    (async () => {
      try {
        const url = `${VERIFY_ROUTE}?subject=${encodeURIComponent(subject)}&lessonId=${encodeURIComponent(effectiveLessonId)}`;
        const response = await fetch(url, { headers: { accept: 'application/json' }, credentials: 'same-origin' });
        const body = await readJsonResponse(response, t('verifyLoadFailed'));
        if (cancelled) return;
        if (!body.ok) throw new Error(body.error || t('verifyLoadFailed'));
        setPayload(body);
        if (body.mode === 'interactive' && !body.session) {
          // No cached quiz yet: generate immediately so the learner lands straight on questions.
          setLoading(false);
          await generateQuiz(false);
          return;
        }
        syncDraftsFromPayload(body);
        if (body.mode === 'interactive' && body.session?.questions?.length) {
          const firstUnpassed = body.session.questions.findIndex((q) => !q.state?.passed);
          setActiveIndex(firstUnpassed >= 0 ? firstUnpassed : 0);
          setShowScorecard(Boolean(body.completed || body.session.canComplete));
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : String(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [subject, effectiveLessonId, generateQuiz, stopSpeech, syncDraftsFromPayload, t]);

  const questions = payload?.session?.questions || [];
  const activeQuestion = questions[activeIndex] || null;

  const submitAnswer = React.useCallback(async (question) => {
    if (!question || submitting) return;
    setError('');
    const bodyPayload = {
      subject,
      lessonId: effectiveLessonId,
      questionId: question.id,
      action: 'answer',
    };
    if (question.type === 'multi') {
      const picked = draftMulti[question.id] || [];
      if (picked.length === 0) {
        setError(t('verifyPickOptionFirst'));
        return;
      }
      bodyPayload.selected = picked;
    } else if (question.type === 'single' || question.type === 'judge') {
      const picked = draftChoice[question.id];
      if (!picked) {
        setError(t('verifyPickOptionFirst'));
        return;
      }
      bodyPayload.selected = picked;
    } else {
      const text = String(draftText[question.id] || '').trim();
      if (!text) {
        setError(t('verifyWriteAnswerFirst'));
        return;
      }
      bodyPayload.answerText = text;
    }

    setSubmitting(true);
    try {
      const response = await fetch(VERIFY_ANSWER_ROUTE, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(bodyPayload),
      });
      const result = await readJsonResponse(response, t('verifySubmitFailed'));
      if (!result.ok) throw new Error(result.error || t('verifySubmitFailed'));
      setPayload(result);
      setRetryingIds((prev) => ({ ...prev, [question.id]: false }));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSubmitting(false);
    }
  }, [subject, effectiveLessonId, submitting, draftMulti, draftChoice, draftText, t]);

  const requestHint = React.useCallback(async (question) => {
    if (!question || hintLoading) return;
    setError('');
    setHintLoading(true);
    try {
      const response = await fetch(VERIFY_ANSWER_ROUTE, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          subject,
          lessonId: effectiveLessonId,
          questionId: question.id,
          action: 'hint',
        }),
      });
      const result = await readJsonResponse(response, t('verifyHintFailed'));
      if (!result.ok) throw new Error(result.error || t('verifyHintFailed'));
      setPayload(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setHintLoading(false);
    }
  }, [subject, effectiveLessonId, hintLoading, t]);

  const runCodingCheck = React.useCallback(async (action = 'run') => {
    if (running || hintLoading) return;
    setError('');
    if (action === 'hint') setHintLoading(true);
    else setRunning(true);
    try {
      const response = await fetch(VERIFY_RUN_ROUTE, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ subject, lessonId: effectiveLessonId, action }),
      });
      const result = await readJsonResponse(response, t('verifyRunFailed'));
      if (!result.ok) throw new Error(result.error || t('verifyRunFailed'));
      setPayload(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setRunning(false);
      setHintLoading(false);
    }
  }, [subject, effectiveLessonId, running, hintLoading, t]);

  const completeLesson = React.useCallback(async () => {
    if (completing) return;
    setError('');
    setCompleting(true);
    try {
      const response = await fetch(VERIFY_COMPLETE_ROUTE, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ subject, lessonId: effectiveLessonId }),
      });
      const result = await readJsonResponse(response, t('verifyCompleteFailed'));
      if (!result.ok) throw new Error(result.error || t('verifyCompleteFailed'));
      setPayload(result);
      setShowScorecard(true);
      if (typeof onProgressRefresh === 'function') {
        await Promise.resolve(onProgressRefresh(subject, true)).catch(() => {});
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setCompleting(false);
    }
  }, [completing, subject, effectiveLessonId, onProgressRefresh, t]);

  const speakCurrentQuestion = React.useCallback(async () => {
    if (speaking) {
      stopSpeech();
      return;
    }
    if (!activeQuestion) return;
    const plain = [
      activeQuestion.prompt,
      ...(activeQuestion.options || []).map((opt, idx) => `${verifyOptionLetter(idx)}，${opt}`),
    ].join('。').replace(/\$+/g, '').slice(0, 1200);
    setSpeaking(true);
    setError('');
    try {
      const response = await fetch(TTS_ROUTE, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ text: plain }),
      });
      if (!response.ok) {
        const errBody = await readJsonResponse(response, t('ttsFailed')).catch((e) => ({ error: e.message }));
        throw new Error(errBody?.error || t('ttsFailed'));
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      audioUrlRef.current = objectUrl;
      const audio = new Audio(objectUrl);
      audioRef.current = audio;
      audio.onended = () => stopSpeech();
      audio.onerror = () => stopSpeech();
      await audio.play();
    } catch (err) {
      stopSpeech();
      setError(err instanceof Error ? err.message : String(err));
    }
  }, [speaking, stopSpeech, activeQuestion, t]);

  const goNextQuestion = React.useCallback(() => {
    stopSpeech();
    if (!questions.length) return;
    if (payload?.session?.canComplete) {
      setShowScorecard(true);
      return;
    }
    const after = questions.findIndex((q, idx) => idx > activeIndex && !q.state?.passed);
    if (after >= 0) {
      setActiveIndex(after);
      return;
    }
    const anyLeft = questions.findIndex((q) => !q.state?.passed);
    if (anyLeft >= 0) {
      setActiveIndex(anyLeft);
      return;
    }
    if (activeIndex < questions.length - 1) setActiveIndex(activeIndex + 1);
    else setShowScorecard(true);
  }, [questions, activeIndex, payload?.session?.canComplete, stopSpeech]);

  // Keyboard shortcuts for fast objective answering (1-5 to pick, Enter to submit/next).
  React.useEffect(() => {
    if (showScorecard || payload?.mode !== 'interactive' || !activeQuestion) return undefined;
    if (activeQuestion.type === 'short') return undefined;
    const onKeyDown = (event) => {
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const qState = activeQuestion.state || {};
      const locked = qState.passed || (qState.answered && !retryingIds[activeQuestion.id]);
      if (!locked && /^[1-5]$/.test(event.key)) {
        const optionIdx = Number(event.key) - 1;
        const opt = activeQuestion.options?.[optionIdx];
        if (!opt) return;
        event.preventDefault();
        if (activeQuestion.type === 'multi') {
          setDraftMulti((prev) => {
            const cur = new Set(prev[activeQuestion.id] || []);
            if (cur.has(opt)) cur.delete(opt);
            else cur.add(opt);
            return { ...prev, [activeQuestion.id]: [...cur] };
          });
        } else {
          setDraftChoice((prev) => ({ ...prev, [activeQuestion.id]: opt }));
        }
      } else if (event.key === 'Enter' && !event.shiftKey) {
        if (qState.passed) {
          event.preventDefault();
          goNextQuestion();
        } else if (!locked) {
          event.preventDefault();
          void submitAnswer(activeQuestion);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showScorecard, payload?.mode, activeQuestion, retryingIds, submitAnswer, goNextQuestion]);

  const mode = payload?.mode || (targetLesson?.acceptance ? 'auto' : 'interactive');
  const lessonMeta = payload?.lesson || targetLesson;
  const totalCount = payload?.session?.totalCount || 0;
  const passedCount = payload?.session?.passedCount || 0;
  const progressPct = mode === 'auto'
    ? (payload?.completed || payload?.auto?.canComplete ? 100 : 0)
    : (totalCount > 0 ? Math.round((passedCount / totalCount) * 100) : 0);

  const renderScorecard = () => {
    const firstTryCount = questions.filter((q) => q.state?.passed && !q.state?.everWrong).length;
    const hintsTotal = questions.reduce((acc, q) => acc + (q.state?.hintsUsed || 0), 0);
    const points = lessonMeta?.points || [];
    const weakPoints = new Set();
    for (const q of questions) {
      if (q.state?.everWrong || (q.state?.hintsUsed || 0) >= 2) {
        for (const p of q.pointIndices || []) weakPoints.add(p);
      }
    }
    const isDone = Boolean(payload?.completed);
    const nextLesson = payload?.nextLesson || null;

    return h('div', { className: 'dlc-verifyScorecard' },
      h('div', { className: 'dlc-verifyScoreHead' },
        h('span', { className: 'dlc-verifyBadge is-pass' },
          h(Icon, { name: 'check', size: 14 }),
          isDone ? t('verifyDoneBadge') : t('verifyReadyBadge'),
        ),
        h('h2', null, isDone ? t('verifyDoneTitle') : t('verifyReadyTitle')),
        h('p', null, isDone ? t('verifyDoneDesc') : t('verifyReadyDesc')),
      ),
      h('div', { className: 'dlc-verifyStats' },
        h('div', { className: 'dlc-verifyStat' },
          h('strong', null, `${passedCount} / ${totalCount}`),
          h('span', null, t('verifyStatPassed')),
        ),
        h('div', { className: 'dlc-verifyStat' },
          h('strong', null, `${firstTryCount}`),
          h('span', null, t('verifyStatFirstTry')),
        ),
        h('div', { className: 'dlc-verifyStat' },
          h('strong', null, `${hintsTotal}`),
          h('span', null, t('verifyStatHints')),
        ),
      ),
      points.length > 0 ? h('div', { className: 'dlc-verifyPointsBox' },
        h('h3', null, t('verifyPointsCovered')),
        h('ul', { className: 'dlc-verifyPointsList' },
          ...points.map((pointText, idx) => {
            const num = idx + 1;
            const weak = weakPoints.has(num);
            return h('li', { key: num, className: weak ? 'is-weak' : 'is-solid' },
              h('span', { className: 'dlc-verifyPointIcon' }, h(Icon, { name: weak ? 'clock' : 'check', size: 13 })),
              h('span', { className: 'dlc-verifyPointText' }, `${num}. ${pointText}`),
              h('span', { className: 'dlc-verifyPointTag' }, weak ? t('verifyPointWeak') : t('verifyPointSolid')),
            );
          }),
        ),
      ) : null,
      h('div', { className: 'dlc-verifyScoreActions' },
        !isDone ? h('button', {
          className: 'dlc-button dlc-primary dlc-verifyMainBtn',
          type: 'button',
          disabled: completing,
          onClick: completeLesson,
        }, completing ? h('span', { className: 'dlc-spinner' }) : h(Icon, { name: 'check', size: 15 }),
        completing ? t('verifyCompleting') : t('verifyConfirmComplete')) : (
          nextLesson && typeof onOpenNextLesson === 'function' ? h('button', {
            className: 'dlc-button dlc-primary dlc-verifyMainBtn',
            type: 'button',
            onClick: () => onOpenNextLesson(nextLesson.id),
          }, h(Icon, { name: 'arrow', size: 15 }), `${t('verifyNextLesson')} · ${nextLesson.id}`) : h('button', {
            className: 'dlc-button dlc-primary dlc-verifyMainBtn',
            type: 'button',
            onClick: onBack,
          }, t('back'))
        ),
        h('div', { className: 'dlc-verifyScoreSubActions' },
          h('button', {
            className: 'dlc-button dlc-secondary',
            type: 'button',
            onClick: () => setShowScorecard(false),
          }, t('verifyReviewAnswers')),
          typeof onChatFallback === 'function' ? h('button', {
            className: 'dlc-ghostButton',
            type: 'button',
            onClick: () => onChatFallback(targetLesson),
          }, t('verifyExtendInChat')) : null,
          isDone ? h('button', {
            className: 'dlc-ghostButton',
            type: 'button',
            onClick: onBack,
          }, t('back')) : null,
        ),
      ),
    );
  };

  const renderInteractiveQuestion = (q) => {
    const qState = q.state || {};
    const isRetrying = Boolean(retryingIds[q.id]);
    const isObjective = q.type !== 'short';
    const isLocked = isObjective && (qState.passed || (qState.answered && !isRetrying));
    const currentSingle = draftChoice[q.id] ?? qState.selected ?? '';
    const currentMulti = draftMulti[q.id] ?? (Array.isArray(qState.selected) ? qState.selected : []);
    const currentText = draftText[q.id] ?? qState.answerText ?? '';
    const points = lessonMeta?.points || [];
    const coveredLabels = (q.pointIndices || [])
      .map((num) => ({ num, text: points[num - 1] }))
      .filter((item) => item.text);
    const canRevealHint = (qState.hintsUsed || 0) < (q.totalHints || 0) && !qState.passed;

    return h('div', { className: 'dlc-verifyCard' },
      h('div', { className: 'dlc-verifyCardMeta' },
        h('span', { className: `dlc-verifyTypeTag is-${q.type}` }, verifyQuestionTypeLabel(q.type, t)),
        ...coveredLabels.map((item) => h('span', { className: 'dlc-verifyPointChip', key: item.num, title: item.text },
          `${t('verifyPointPrefix')} ${item.num}`,
        )),
        h('span', { className: 'dlc-verifyCounter' }, t('verifyQuestionOf', { index: activeIndex + 1, total: totalCount })),
      ),
      h('div', { className: 'dlc-verifyPrompt' }, renderVerifyRichText(q.prompt)),
      q.code ? h(VerifyCodeBlock, { code: q.code }) : null,

      // Objective options (single / judge / multi)
      isObjective ? h('div', { className: 'dlc-verifyOptions', role: q.type === 'multi' ? 'group' : 'radiogroup' },
        ...(q.options || []).map((opt, optIdx) => {
          const selected = q.type === 'multi'
            ? currentMulti.includes(opt)
            : currentSingle === opt;
          const isCorrectOpt = qState.passed && (
            q.type === 'multi'
              ? Array.isArray(q.answer) && q.answer.includes(opt)
              : q.answer === opt
          );
          const isWrongSelection = !isRetrying && qState.answered && !qState.passed && selected;
          const cls = [
            'dlc-verifyOption',
            selected ? 'is-selected' : '',
            isCorrectOpt ? 'is-correct' : '',
            isWrongSelection ? 'is-wrong' : '',
          ].filter(Boolean).join(' ');
          return h('button', {
            key: opt,
            type: 'button',
            className: cls,
            disabled: isLocked || submitting,
            onClick: () => {
              setError('');
              if (q.type === 'multi') {
                setDraftMulti((prev) => {
                  const nextSet = new Set(prev[q.id] || []);
                  if (nextSet.has(opt)) nextSet.delete(opt);
                  else nextSet.add(opt);
                  return { ...prev, [q.id]: [...nextSet] };
                });
              } else {
                setDraftChoice((prev) => ({ ...prev, [q.id]: opt }));
              }
            },
          },
            h('span', { className: 'dlc-verifyOptKey' }, verifyOptionLetter(optIdx)),
            h('span', { className: 'dlc-verifyOptText' }, renderVerifyRichText(opt)),
            isCorrectOpt ? h('span', { className: 'dlc-verifyOptMark' }, h(Icon, { name: 'check', size: 15 })) : null,
            isWrongSelection ? h('span', { className: 'dlc-verifyOptMark' }, h(Icon, { name: 'close', size: 15 })) : null,
          );
        }),
      ) : h('div', { className: 'dlc-verifyShortWrap' },
        h('textarea', {
          className: 'dlc-verifyTextarea',
          rows: 4,
          disabled: submitting,
          value: currentText,
          placeholder: t('verifyShortPlaceholder'),
          onChange: (event) => setDraftText((prev) => ({ ...prev, [q.id]: event.target.value })),
          onKeyDown: (event) => {
            if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && !submitting) {
              event.preventDefault();
              void submitAnswer(q);
            }
          },
        }),
        h('div', { className: 'dlc-verifyTextareaHint' }, t('askShortcutHint')),
      ),

      // Progressive hints revealed so far
      (q.revealedHints || []).length > 0 ? h('div', { className: 'dlc-verifyHintsList' },
        ...q.revealedHints.map((hintText, idx) => h('div', { className: 'dlc-verifyHintItem', key: idx },
          h('strong', null, t('verifyHintLevel', { level: idx + 1 })),
          h('div', { className: 'dlc-verifyHintBody' }, renderVerifyRichText(hintText)),
        )),
      ) : null,

      // Post-submission feedback & rubric breakdown
      qState.answered && !isRetrying ? h('div', { className: `dlc-verifyFeedback ${qState.passed ? 'is-pass' : 'is-fail'}` },
        h('div', { className: 'dlc-verifyFeedbackHead' },
          h(Icon, { name: qState.passed ? 'check' : 'clock', size: 16 }),
          h('strong', null, qState.passed ? t('verifyAnswerPassed') : t('verifyAnswerNeedsWork')),
        ),
        qState.feedback ? h('p', { className: 'dlc-verifyFeedbackText' }, renderVerifyRichText(qState.feedback)) : null,
        q.type === 'short' && ((qState.matchedPoints || []).length > 0 || (qState.missedPoints || []).length > 0) ? h('ul', { className: 'dlc-verifyRubric' },
          ...(qState.matchedPoints || []).map((pt, idx) => h('li', { className: 'is-hit', key: `hit-${idx}` },
            h(Icon, { name: 'check', size: 13 }),
            h('span', null, pt),
          )),
          ...(qState.missedPoints || []).map((pt, idx) => h('li', { className: 'is-miss', key: `miss-${idx}` },
            h(Icon, { name: 'clock', size: 13 }),
            h('span', null, pt),
          )),
        ) : null,
        q.explanation && qState.passed && q.explanation !== qState.feedback ? h('div', { className: 'dlc-verifyExplain' },
          h('span', { className: 'dlc-verifyExplainLabel' }, t('verifyExplanation')),
          h('div', null, renderVerifyRichText(q.explanation)),
        ) : null,
        q.type === 'short' && q.reference && (qState.passed || (qState.hintsUsed || 0) >= (q.totalHints || 3)) ? h('div', { className: 'dlc-verifyExplain' },
          h('span', { className: 'dlc-verifyExplainLabel' }, t('verifyReference')),
          h('div', null, renderVerifyRichText(q.reference)),
        ) : null,
      ) : null,

      // Action bar
      h('div', { className: 'dlc-verifyActions' },
        h('div', { className: 'dlc-verifyActionsLeft' },
          canRevealHint ? h('button', {
            className: 'dlc-ghostButton',
            type: 'button',
            disabled: hintLoading || submitting,
            onClick: () => requestHint(q),
          }, hintLoading ? h('span', { className: 'dlc-spinner' }) : h(Icon, { name: 'spark', size: 14 }),
          t('verifyNeedHint', { next: (qState.hintsUsed || 0) + 1, total: q.totalHints })) : null,
          isObjective && qState.answered && !qState.passed && !isRetrying ? h('button', {
            className: 'dlc-button dlc-secondary',
            type: 'button',
            onClick: () => {
              setRetryingIds((prev) => ({ ...prev, [q.id]: true }));
              setError('');
            },
          }, t('verifyRetryQuestion')) : null,
        ),
        h('div', { className: 'dlc-verifyActionsRight' },
          !qState.passed && (!isObjective || !qState.answered || isRetrying) ? h('button', {
            className: 'dlc-button dlc-primary',
            type: 'button',
            disabled: submitting,
            onClick: () => submitAnswer(q),
          }, submitting ? h('span', { className: 'dlc-spinner' }) : null,
          submitting
            ? (q.type === 'short' ? t('verifyGrading') : t('verifySubmitting'))
            : (qState.answered ? t('verifyResubmit') : t('verifySubmitAnswer'))) : null,
          qState.passed ? h('button', {
            className: 'dlc-button dlc-primary',
            type: 'button',
            onClick: goNextQuestion,
          }, payload?.session?.canComplete ? t('verifyViewScorecard') : t('verifyNextQuestion'),
          h(Icon, { name: 'arrow', size: 15 })) : null,
        ),
      ),
    );
  };

  const renderAutoWorkbench = () => {
    const auto = payload?.auto;
    if (!auto) return null;
    const lastRun = auto.lastRun;
    const isDone = Boolean(payload?.completed);
    const passed = Boolean(auto.canComplete);
    const nextLesson = payload?.nextLesson || null;

    return h('div', { className: 'dlc-verifyAuto' },
      h('div', { className: 'dlc-verifyCard' },
        h('div', { className: 'dlc-verifyCardMeta' },
          h('span', { className: 'dlc-verifyTypeTag is-auto' }, t('verifyModeAuto')),
          passed ? h('span', { className: 'dlc-verifyBadge is-pass' }, h(Icon, { name: 'check', size: 13 }), t('verifyAutoPassed')) : null,
        ),
        h('h2', { className: 'dlc-verifyAutoTitle' }, lessonMeta?.title || effectiveLessonId),
        lessonMeta?.outline ? h('p', { className: 'dlc-verifyAutoOutline' }, lessonMeta.outline) : null,
        h('div', { className: 'dlc-verifyMetaGrid' },
          h('div', { className: 'dlc-verifyMetaRow' },
            h('span', { className: 'dlc-verifyMetaLabel' }, t('verifyCommandLabel')),
            h('code', { className: 'dlc-verifyMetaCode' }, auto.command),
          ),
          h('div', { className: 'dlc-verifyMetaRow' },
            h('span', { className: 'dlc-verifyMetaLabel' }, t('verifyDirLabel')),
            h('code', { className: 'dlc-verifyMetaCode' }, auto.resolvedCwd || auto.cwd),
            h('button', {
              className: 'dlc-ghostButton',
              type: 'button',
              onClick: async () => {
                if (await copyText(auto.resolvedCwd || auto.cwd)) {
                  setCopiedCwd(true);
                  setTimeout(() => setCopiedCwd(false), 1600);
                }
              },
            }, h(Icon, { name: copiedCwd ? 'check' : 'copy', size: 13 }), copiedCwd ? t('copied') : t('copy')),
          ),
        ),
        h('div', { className: 'dlc-verifyActions' },
          h('div', { className: 'dlc-verifyActionsLeft' },
            lastRun && !lastRun.pass && (auto.hints?.length || 0) < 3 ? h('button', {
              className: 'dlc-button dlc-secondary',
              type: 'button',
              disabled: hintLoading || running,
              onClick: () => runCodingCheck('hint'),
            }, hintLoading ? h('span', { className: 'dlc-spinner' }) : h(Icon, { name: 'spark', size: 14 }),
            t('verifyNeedHint', { next: (auto.hints?.length || 0) + 1, total: 3 })) : null,
          ),
          h('div', { className: 'dlc-verifyActionsRight' },
            h('button', {
              className: passed ? 'dlc-button dlc-secondary' : 'dlc-button dlc-primary',
              type: 'button',
              disabled: running,
              onClick: () => runCodingCheck('run'),
            }, running ? h('span', { className: 'dlc-spinner' }) : h(Icon, { name: 'play', size: 14 }),
            running ? t('verifyRunning') : t('verifyRunNow')),
            passed && !isDone ? h('button', {
              className: 'dlc-button dlc-primary',
              type: 'button',
              disabled: completing,
              onClick: completeLesson,
            }, completing ? h('span', { className: 'dlc-spinner' }) : h(Icon, { name: 'check', size: 14 }),
            completing ? t('verifyCompleting') : t('verifyConfirmComplete')) : null,
            isDone && nextLesson && typeof onOpenNextLesson === 'function' ? h('button', {
              className: 'dlc-button dlc-primary',
              type: 'button',
              onClick: () => onOpenNextLesson(nextLesson.id),
            }, h(Icon, { name: 'arrow', size: 14 }), `${t('verifyNextLesson')} · ${nextLesson.id}`) : null,
          ),
        ),
        lastRun ? h('div', { className: `dlc-verifyTerminal ${lastRun.pass ? 'is-pass' : 'is-fail'}` },
          h('div', { className: 'dlc-verifyTerminalHead' },
            h('strong', null, lastRun.pass ? t('verifyAutoPassed') : t('verifyAutoFailed')),
            h('span', null, `exit ${lastRun.exitCode ?? '—'} · ${Math.max(1, Math.round((lastRun.durationMs || 0) / 100) / 10)}s`),
          ),
          h('pre', { className: 'dlc-codeScroll' }, lastRun.output || t('verifyEmptyOutput')),
        ) : null,
        (auto.hints || []).length > 0 ? h('div', { className: 'dlc-verifyHintsList' },
          ...auto.hints.map((item, idx) => h('div', { className: 'dlc-verifyHintItem', key: idx },
            h('strong', null, `${t('verifyHintLevel', { level: item.level })}${item.focus ? ` · ${item.focus}` : ''}`),
            h('div', { className: 'dlc-verifyHintBody' }, item.hint),
          )),
        ) : null,
      ),
    );
  };

  return h('section', { className: 'dlc-verify' },
    h('header', { className: 'dlc-verifyHead' },
      h('div', { className: 'dlc-lectureTitle' },
        h('button', {
          className: 'dlc-lectureBack',
          type: 'button',
          onClick: () => { stopSpeech(); onBack(); },
          'aria-label': t('back'),
        }, h(Icon, { name: 'prev', size: 17 })),
        h('div', { className: 'dlc-lectureTitleText' },
          h('span', { className: 'dlc-slideKicker' }, `${effectiveLessonId} · ${t('verifyRoomTitle')}`),
          h('h1', null, lessonMeta?.title || effectiveLessonId),
        ),
      ),
      h('div', { className: 'dlc-verifyHeadActions' },
        mode === 'interactive' && totalCount > 0 ? h('span', { className: 'dlc-verifyProgressPill' },
          t('verifyProgressPill', { done: passedCount, total: totalCount }),
        ) : null,
        mode === 'interactive' && activeQuestion && !showScorecard ? h('button', {
          className: `dlc-ghostButton ${speaking ? 'is-active' : ''}`,
          type: 'button',
          onClick: speakCurrentQuestion,
          title: t('verifyReadAloud'),
        }, h(Icon, { name: speaking ? 'pause' : 'volume', size: 15 }), speaking ? t('pause') : t('verifyReadAloud')) : null,
        mode === 'interactive' && !generating ? h('button', {
          className: 'dlc-ghostButton',
          type: 'button',
          onClick: () => generateQuiz(true),
          title: t('verifyRegenerateHint'),
        }, h(Icon, { name: 'refresh', size: 14 }), t('verifyRegenerate')) : null,
        typeof onOpenLecture === 'function' && effectiveLessonId ? h('button', {
          className: 'dlc-ghostButton',
          type: 'button',
          onClick: () => { stopSpeech(); onOpenLecture(effectiveLessonId); },
        }, h(Icon, { name: 'book', size: 14 }), t('verifyBackToLecture')) : null,
        typeof onChatFallback === 'function' ? h('button', {
          className: 'dlc-ghostButton',
          type: 'button',
          onClick: () => { stopSpeech(); onChatFallback(targetLesson); },
          title: t('verifyFallbackChatHint'),
        }, h(Icon, { name: 'arrow', size: 14 }), t('verifyFallbackChat')) : null,
      ),
    ),
    h('div', { className: 'dlc-verifyBar', 'aria-hidden': 'true' },
      h('div', { className: 'dlc-verifyBarFill', style: { width: `${progressPct}%` } }),
    ),
    h('div', { className: 'dlc-verifyBody' },
      error ? h('div', { className: 'dlc-inlineError dlc-verifyError', role: 'alert' },
        h(Icon, { name: 'clock', size: 15 }),
        h('span', null, error),
        h('button', { className: 'dlc-textButton', type: 'button', onClick: () => setError('') }, t('close')),
      ) : null,

      loading || generating ? h('div', { className: 'dlc-verifyEmpty' },
        h('span', { className: 'dlc-spinner' }),
        h('h2', null, generating ? t('verifyGeneratingTitle') : t('verifyLoadingTitle')),
        h('p', null, generating ? t('verifyGeneratingDesc') : t('verifyLoadingDesc')),
      ) : mode === 'auto' ? renderAutoWorkbench()
        : !payload?.session ? h('div', { className: 'dlc-verifyEmpty' },
          h('h2', null, t('verifyEmptyTitle')),
          h('p', null, t('verifyEmptyDesc')),
          h('button', {
            className: 'dlc-button dlc-primary',
            type: 'button',
            onClick: () => generateQuiz(false),
          }, h(Icon, { name: 'spark', size: 15 }), t('verifyStartGenerate')),
        ) : h('div', { className: 'dlc-verifyStage' },
          payload.session.intro && !showScorecard ? h('p', { className: 'dlc-verifyIntro' }, payload.session.intro) : null,
          h('nav', { className: 'dlc-verifyPills', 'aria-label': t('verifyQuestionNav') },
            ...questions.map((q, idx) => {
              const st = q.state || {};
              const cls = [
                'dlc-verifyPill',
                !showScorecard && idx === activeIndex ? 'is-active' : '',
                st.passed ? 'is-passed' : st.answered ? 'is-wrong' : '',
              ].filter(Boolean).join(' ');
              return h('button', {
                key: q.id,
                type: 'button',
                className: cls,
                onClick: () => {
                  stopSpeech();
                  setShowScorecard(false);
                  setActiveIndex(idx);
                  setError('');
                },
              },
                st.passed ? h(Icon, { name: 'check', size: 12 }) : h('span', null, String(idx + 1)),
                h('small', null, verifyQuestionTypeLabel(q.type, t)),
              );
            }),
            payload.session.canComplete || payload.completed ? h('button', {
              type: 'button',
              className: `dlc-verifyPill is-score ${showScorecard ? 'is-active' : ''}`,
              onClick: () => { stopSpeech(); setShowScorecard(true); },
            }, h(Icon, { name: 'spark', size: 12 }), h('small', null, t('verifyScorecardTab'))) : null,
          ),
          showScorecard ? renderScorecard() : (activeQuestion ? renderInteractiveQuestion(activeQuestion) : null),
        ),
    ),
  );
}
