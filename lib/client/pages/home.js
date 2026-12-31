/**
 * Learning Home page and shared read-only plan view models.
 */

/* global React, h */

import { Icon, WorkspaceFooter } from '../components.js';
import { readLectureResume } from '../api.js';

// Read-only view models shared by the three redesigned workspace pages.
// Nothing here infers study time or completion: every value comes from the
// existing plans and journal returned by the overview route.
export function allPlanLessons(plan) {
  return (plan?.stages || []).flatMap((stage) => stage.lessons.map((lesson) => ({ stage, lesson })));
}

export function currentPlanLesson(plan) {
  return allPlanLessons(plan).find(({ lesson }) => lesson.status === 'todo') || null;
}

// Percent follows point coverage, matching lib/store.js progress(): a
// lesson three points in must visibly move the ring, not sit at 0% until
// the whole lesson is finished.
export function planProgress(plan) {
  const lessons = allPlanLessons(plan).map(({ lesson }) => lesson);
  const done = lessons.filter((lesson) => lesson.status === 'done').length;
  const skipped = lessons.filter((lesson) => lesson.status === 'skipped').length;
  const pointsTotal = lessons.reduce((sum, lesson) => sum + (lesson.points?.length || 0), 0);
  const pointsLearned = lessons.reduce((sum, lesson) => {
    const total = lesson.points?.length || 0;
    if (lesson.status === 'done' || lesson.status === 'skipped') return sum + total;
    return sum + (lesson.learnedPoints?.length || 0);
  }, 0);
  const percent = pointsTotal > 0
    ? Math.round((pointsLearned / pointsTotal) * 100)
    : (lessons.length ? Math.round(((done + skipped) / lessons.length) * 100) : 0);
  return { total: lessons.length, done, skipped, pointsTotal, pointsLearned, percent };
}

export function nextLearningPoint(lesson) {
  const learned = new Set(lesson?.learnedPoints || []);
  const points = lesson?.points || [];
  const index = points.findIndex((_, pointIndex) => !learned.has(pointIndex + 1));
  return { index, text: index >= 0 ? points[index] : '', learned, points, done: learned.size };
}

export function lessonMark(subject) {
  if (subject === 'cs-core') return 'CS';
  return String(subject || 'ST').replace(/[^a-z0-9]/gi, '').slice(0, 4).toUpperCase() || 'ST';
}

export function heroTitleParts(title) {
  const value = String(title || '');
  const match = value.match(/\s*与\s*|\s+和\s+/);
  if (!match) return { lead: value, rest: '', connector: '' };
  return { lead: value.slice(0, match.index), rest: value.slice(match.index + match[0].length), connector: '&' };
}

// Keep tiny numeric expressions such as "0 和 1" together when a card wraps.
export function keepNumberRuns(text) {
  return String(text ?? '').replace(/(\d)\s*([和与及或到至])\s*(\d)/g, '$1\u00a0$2\u00a0$3');
}

// Lesson outlines are written for the coach, not for a hero banner. Keep the
// one-line goal and drop the full "内容:" syllabus, which the next-step list
// already carries in detail.
export function lessonBrief(lesson) {
  const outline = String(lesson?.outline || '').replace(/\s+/g, ' ').trim();
  if (!outline) return '';
  const lead = outline.split(/\s*(?:内容|要点)\s*[:：]/)[0] || outline;
  return lead.replace(/^\s*(?:目标|Goal)\s*[:：]\s*/i, '').trim();
}

// Source strings are written by the coach as "Title — https://…" or just a
// bare URL. Show a human label in the chip and keep the full URL for href and
// the hover tooltip, so a long link never truncates into an unreadable blob.
export function sourceChip(source) {
  const raw = String(source || '').trim();
  const url = raw.match(/https?:\/\/[^\s)）]+/)?.[0] || '';
  const title = (url ? raw.replace(url, '') : raw)
    .replace(/^[（(·\s]+/, '')
    .replace(/[（()）·\s]+$/, '')
    .trim();
  if (!url) return { text: raw, url: null, host: '', full: raw };
  if (title) return { text: title, url, host: '', full: raw };
  let host = url;
  try {
    host = new URL(url).hostname.replace(/^www\./i, '');
  } catch { /* keep the URL when it cannot be parsed */ }
  return { text: host, url, host, full: url };
}

export function isReviewCardDue(card, nowMs = Date.now()) {
  if (!card?.nextReviewAt) return false;
  if (typeof card.mastery === 'number' && card.mastery >= 1) return false;
  const due = Date.parse(card.nextReviewAt);
  return !Number.isNaN(due) && due <= nowMs;
}

export function collectDueReview(plan, nowMs = Date.now()) {
  const dueReview = [];
  if (!plan) return dueReview;
  for (const stage of plan.stages || []) {
    for (const item of stage.lessons || []) {
      const cards = item.review || {};
      for (const [pointKey, card] of Object.entries(cards)) {
        if (!isReviewCardDue(card, nowMs)) continue;
        const due = Date.parse(card.nextReviewAt);
        const point = Number(pointKey);
        dueReview.push({
          lessonId: item.id,
          lessonTitle: item.title,
          point,
          pointLabel: item.points?.[point - 1] || `#${point}`,
          mastery: card.mastery,
          reviewCount: card.reviewCount || 0,
          nextReviewAt: card.nextReviewAt,
          overdueDays: Math.max(0, Math.floor((nowMs - due) / 86400000)),
        });
      }
    }
  }
  dueReview.sort((a, b) => Date.parse(a.nextReviewAt) - Date.parse(b.nextReviewAt));
  return dueReview;
}

function mistakeText(entry) {
  return String(entry?.text || entry?.summary || entry?.evidence?.error || '').trim();
}

function isMistakeEntry(entry) {
  return entry && (entry.event === 'mistake' || entry.kind === 'mistake') && mistakeText(entry) !== '';
}

// "待巩固" is a summary of real learning records: due review cards, failed
// acceptance attempts, learned points still awaiting acceptance, and recent
// mistakes. It must never reuse the starting-point probe as a stand-in.
export function homeConsolidation(data, plan, nowMs = Date.now()) {
  const dueReview = collectDueReview(plan, nowMs);
  const lessons = allPlanLessons(plan).map(({ lesson }) => lesson);
  const failedLessons = lessons.filter((lesson) => lesson.lastVerify?.pass === false);
  let pendingPoints = 0;
  for (const lesson of lessons) {
    const verified = lesson.acceptance
      ? lesson.lastVerify?.pass === true
      : (lesson.status === 'done' || lesson.lastVerify?.pass === true);
    if (verified) continue;
    pendingPoints += new Set(lesson.learnedPoints || []).size;
  }
  const source = Array.isArray(data?.mistakes) && data.mistakes.length > 0
    ? data.mistakes
    : (Array.isArray(data?.journal) ? data.journal : []);
  const mistakes = source.filter(isMistakeEntry);
  const latestMistake = mistakes.length > 0 ? mistakes[mistakes.length - 1] : null;
  return {
    dueReview,
    dueCount: dueReview.length,
    failedCount: failedLessons.length,
    pendingPoints,
    mistakeCount: mistakes.length,
    latestMistake,
    latestMistakeText: mistakeText(latestMistake),
  };
}

export function LearningHome({ data, plans, t, onLecture, onLearnPoint, onNavigate, onSubject, onReviewLesson }) {
  const plan = data.plan;
  const lesson = data.current?.lesson || currentPlanLesson(plan)?.lesson || null;
  const next = nextLearningPoint(lesson);
  const progress = planProgress(plan);
  const parts = heroTitleParts(lesson?.title || plan.title);
  const brief = lessonBrief(lesson) || (lesson ? next.text : t('allDone'));
  const nextStep = String(next.text || '').split(/[:：]/)[0].trim().slice(0, 42).trim()
    .replace(/[。.!！?？；;，,]+$/, '');
  const resume = lesson ? readLectureResume(data.subject, lesson.id) : null;
  const lectureLabel = resume
    ? t('resumeLecturePage', { page: resume.pageIndex + 1 })
    : t('listenLecture');
  const reviewNow = Date.now();
  const consolidation = homeConsolidation(data, plan, reviewNow);
  const dueReview = consolidation.dueReview;
  const dueTop = dueReview.slice(0, 5);
  const needsTitle = consolidation.dueCount > 0
    ? t('homeNeedsWorkDue', { count: consolidation.dueCount })
    : consolidation.failedCount > 0
      ? t('homeNeedsWorkFailed', { count: consolidation.failedCount })
      : consolidation.pendingPoints > 0
        ? t('homeNeedsWorkPending', { count: consolidation.pendingPoints })
        : consolidation.latestMistakeText || t('homeNeedsWorkNone');
  const needsParts = [];
  if (consolidation.dueCount > 0) needsParts.push(t('homeNeedsWorkDuePart', { count: consolidation.dueCount }));
  if (consolidation.failedCount > 0) needsParts.push(t('homeNeedsWorkFailedPart', { count: consolidation.failedCount }));
  if (consolidation.pendingPoints > 0) needsParts.push(t('homeNeedsWorkPendingPart', { count: consolidation.pendingPoints }));
  if (consolidation.mistakeCount > 0) needsParts.push(t('homeNeedsWorkMistakePart', { count: consolidation.mistakeCount }));
  const needsDetail = needsParts.length > 0
    ? [needsParts.join(' · '), consolidation.latestMistakeText && needsTitle !== consolidation.latestMistakeText
      ? t('homeNeedsWorkLatestMistake', { text: consolidation.latestMistakeText }) : ''].filter(Boolean).join(' · ')
    : t('homeNeedsWorkEmpty');
  const needsAction = consolidation.dueCount > 0
    ? { label: t('reviewQueueAll'), view: 'map', options: { dueOnly: true } }
    : (consolidation.failedCount > 0 || consolidation.pendingPoints > 0)
      ? { label: t('viewKnowledge'), view: 'map' }
      : { label: t('reviewLink'), view: 'notes' };
  const radius = 87;
  const circumference = 2 * Math.PI * radius;
  const nextCardAction = next.text
    ? t('startFromPoint', { index: String(next.index + 1).padStart(2, '0') })
    : t('listenLecture');
  return h('div', { className: 'dlc-page dlc-homePage' },
    h('section', { className: 'dlc-homeHero', 'aria-labelledby': 'dlc-home-title' },
      h('div', { className: 'dlc-homeHeroCopy' },
        h('div', { className: 'dlc-overline' }, lesson
          ? `${lessonMark(data.subject)} · ${t('currentPrefix')} ${lesson.id}`
          : `${lessonMark(data.subject)} · ${t('completedRoute')}`),
        h('h1', { id: 'dlc-home-title' }, parts.lead,
          parts.rest ? h(React.Fragment, null, h('br', null), `${parts.connector} `, h('span', { className: 'dlc-titleHighlight' }, parts.rest)) : null),
        h('p', { className: 'dlc-homeGoal' }, keepNumberRuns(brief)),
        lesson && nextStep && !brief.includes(nextStep)
          ? h('div', { className: 'dlc-homeNext' }, keepNumberRuns(t('heroNextHint', { point: nextStep })))
          : null,
        h('div', { className: 'dlc-homeActions' },
          lesson ? h('button', { className: 'dlc-primaryAction', type: 'button', onClick: onLecture, title: lectureLabel }, lectureLabel, h(Icon, { name: 'play', size: 15 })) : null,
          lesson && next.text ? h('button', { className: 'dlc-secondaryAction', type: 'button', onClick: () => onLearnPoint && onLearnPoint({ lesson, point: next.index + 1, text: next.text }) }, t('startFromPoint', { index: String(next.index + 1).padStart(2, '0') })) : null,
          lesson ? h('button', { className: 'dlc-secondaryAction', type: 'button', onClick: () => onNavigate('plan') }, h(Icon, { name: 'route', size: 17 }), t('viewPlan')) : null,
          !lesson && consolidation.dueCount > 0 ? h('button', {
            className: 'dlc-primaryAction', type: 'button',
            onClick: () => onNavigate && onNavigate('map', { dueOnly: true }),
          }, t('startReview', { count: consolidation.dueCount }), h(Icon, { name: 'arrow', size: 19 })) : null,
          !lesson ? h('button', {
            className: consolidation.dueCount > 0 ? 'dlc-secondaryAction' : 'dlc-primaryAction',
            type: 'button', onClick: () => onNavigate('plan'),
          }, t('reviewPlan'), h(Icon, { name: consolidation.dueCount > 0 ? 'route' : 'arrow', size: consolidation.dueCount > 0 ? 17 : 19 })) : null,
        ),
      ),
      h('div', { className: 'dlc-homeProgress' },
        h('span', { className: 'dlc-lessonNumber' }, `${lesson?.id?.toUpperCase() || 'DONE'} / ${progress.total}`),
        h('div', { className: 'dlc-bigRing' },
          h('svg', { viewBox: '0 0 210 210', role: 'img', 'aria-label': `${plan.title} ${t(progress.pointsTotal > 0 ? 'courseProgress' : 'lessonProgress')} ${progress.percent}%` },
            h('circle', { cx: 105, cy: 105, r: radius, fill: 'none', stroke: 'var(--dlc-ring-track, #dfd9cc)', strokeWidth: 9 }),
            h('circle', { cx: 105, cy: 105, r: radius, fill: 'none', stroke: 'var(--dlc-accent, #355c5a)', strokeWidth: 9, strokeLinecap: 'round', strokeDasharray: circumference, strokeDashoffset: circumference * (1 - progress.percent / 100), transform: 'rotate(-90 105 105)' })),
          h('div', { className: 'dlc-bigRingText' }, h('strong', null, `${progress.percent}%`), h('span', null, t(progress.pointsTotal > 0 ? 'courseProgress' : 'lessonProgress')))),
        h('div', { className: 'dlc-homeProgressCopy' },
          h('strong', null, progress.pointsTotal > 0
            ? t('homeProgressSummary', { done: progress.done, total: progress.total, points: progress.pointsLearned, pointTotal: progress.pointsTotal })
            : t('lessonsCompleted', { done: progress.done, total: progress.total })),
          lesson ? h('span', null, t('pointsCompleted', { done: next.done, total: next.points.length })) : h('span', null, t('completedRoute'))),
        lesson ? h('div', { className: 'dlc-pointBars', 'aria-label': t('pointsCompleted', { done: next.done, total: next.points.length }) },
          ...next.points.map((pointText, index) => {
            const done = next.learned.has(index + 1);
            const isNext = index === next.index;
            const tip = t('homePointPreviewHint', { index: String(index + 1).padStart(2, '0'), text: pointText });
            return h('button', {
              key: index,
              type: 'button',
              className: `dlc-pointSeg${done ? ' is-done' : ''}${isNext ? ' is-next' : ''}`,
              title: tip,
              'aria-label': tip,
              onClick: () => onLearnPoint && onLearnPoint({ lesson, point: index + 1, text: pointText }),
            },
              h('i', { className: done ? 'is-done' : isNext ? 'is-next' : '' }),
              h('span', { className: 'dlc-pointSegTip', 'aria-hidden': true }, `${String(index + 1).padStart(2, '0')} · ${pointText}`),
            );
          })) : null,
      ),
    ),
    h('section', { className: 'dlc-briefs', 'aria-label': t('resumeLabel') },
      h('article', {
        className: `dlc-brief dlc-briefNext${lesson ? ' dlc-briefInteractive' : ''}`,
      },
        h('span', { className: 'dlc-briefNumber' }, next.index >= 0 ? String(next.index + 1).padStart(2, '0') : '✓'),
        h('div', null,
          h('div', { className: 'dlc-briefHeadRow' },
            h('span', { className: 'dlc-briefLabel' }, `${t('resumeLabel')} · ${t('learningPoints')}`),
            lesson ? h('span', { className: 'dlc-briefArrow', 'aria-hidden': true }, h(Icon, { name: 'arrow', size: 12 })) : null,
          ),
          h('h2', null, keepNumberRuns(next.text || t('noNextPoint'))),
          lesson ? h('p', null, `${lesson.id} · ${lesson.title}`) : null,
          lesson ? h('span', { className: 'dlc-inlineLink dlc-briefCta', 'aria-hidden': true },
            nextCardAction, h(Icon, { name: 'arrow', size: 12 })) : null),
        lesson ? h('button', {
          className: 'dlc-briefOverlay', type: 'button', 'aria-label': nextCardAction,
          onClick: () => (next.text && onLearnPoint ? onLearnPoint({ lesson, point: next.index + 1, text: next.text }) : onLecture && onLecture()),
        }) : null),
      h('article', {
        className: 'dlc-brief dlc-briefInteractive',
      },
        h('div', { className: 'dlc-briefHeadRow' },
          h('span', { className: 'dlc-briefLabel' }, t('mapNeedsWork')),
          h('span', { className: 'dlc-briefArrow', 'aria-hidden': true }, h(Icon, { name: 'arrow', size: 12 })),
        ),
        h('h2', null, needsTitle),
        h('p', null, needsDetail),
        h('span', { className: 'dlc-inlineLink dlc-briefCta', 'aria-hidden': true }, needsAction.label),
        h('span', { className: 'dlc-homeNoteHint' }, t('noteRecordingShort')),
        h('button', {
          className: 'dlc-briefOverlay', type: 'button',
          'aria-label': `${needsTitle}，${needsAction.label}`,
          onClick: () => onNavigate && onNavigate(needsAction.view, needsAction.options),
        })),
      h('article', { className: 'dlc-brief dlc-briefRhythm' },
        h('div', { className: 'dlc-briefHeadRow' },
          h('span', { className: 'dlc-briefLabel' }, t('planRhythm')),
          h('span', { className: 'dlc-rhythmBadge' }, t('homeWeekActiveBadge', { count: Math.min(7, Number(data.weekActiveDays) || 0) })),
        ),
        h('h2', null, plan.goal?.timeBudget || '—'),
        h('p', null, t('planBudgetDetails', { count: data.weekActiveDays })),
        h('div', { className: 'dlc-rhythmDots', 'aria-hidden': true },
          ...Array.from({ length: 7 }, (_, dayIndex) => {
            const activeCount = Math.min(7, Math.max(0, Number(data.weekActiveDays) || 0));
            return h('i', { key: dayIndex, className: dayIndex < activeCount ? 'is-on' : '' });
          })),
      ),
    ),
    dueTop.length > 0 ? h('section', { className: 'dlc-reviewQueue', 'aria-labelledby': 'dlc-review-title' },
      h('header', { className: 'dlc-reviewHead' },
        h('div', { className: 'dlc-reviewHeadCopy' },
          h('span', { className: 'dlc-overline' }, t('reviewQueueKicker')),
          h('h2', { id: 'dlc-review-title' }, t('reviewQueueTitle')),
          h('p', null, t('reviewQueueIntro'))),
        h('div', { className: 'dlc-reviewCount' },
          h('strong', null, String(dueReview.length).padStart(2, '0')),
          h('span', null, t('reviewQueueCountLabel')))),
      h('ul', { className: 'dlc-reviewList' },
        ...dueTop.map((item, index) => {
          const mastery = item.mastery == null ? null : Math.max(0, Math.min(100, Math.round(item.mastery * 100)));
          return h('li', { key: `${item.lessonId}#${item.point}` },
            h('button', {
              type: 'button', className: 'dlc-reviewItem',
              onClick: () => onReviewLesson && onReviewLesson(item),
            },
              h('span', { className: 'dlc-reviewOrder', 'aria-hidden': true }, String(index + 1).padStart(2, '0')),
              h('span', { className: 'dlc-reviewBody' },
                h('span', { className: 'dlc-reviewLesson' },
                  h('strong', null, item.lessonTitle),
                  h('em', null, t('reviewPointChip', { n: item.point }))),
                h('span', { className: 'dlc-reviewPointText' }, item.pointLabel)),
              h('span', { className: 'dlc-reviewMeta' },
                h('span', { className: 'dlc-reviewMastery' },
                  h('span', { className: 'dlc-reviewMasteryTrack', 'aria-hidden': true },
                    h('i', { style: { width: `${mastery ?? 0}%` } })),
                  h('small', null, mastery == null ? t('reviewMastery', { m: '—' }) : t('reviewMasteryShort', { m: mastery }))),
                h('span', { className: 'dlc-reviewTimes' }, t('reviewTimes', { n: item.reviewCount }))),
              h('span', { className: `dlc-reviewDue${item.overdueDays > 0 ? ' is-overdue' : ''}` },
                item.overdueDays > 0 ? t('reviewOverdue', { d: item.overdueDays }) : t('reviewDueToday')),
              h(Icon, { name: 'arrow', size: 14, className: 'dlc-reviewGo' })));
        }),
      ),
      dueReview.length > dueTop.length ? h('footer', { className: 'dlc-reviewMore' },
        h('span', null, t('reviewQueueMore', { shown: dueTop.length, count: dueReview.length - dueTop.length })),
        h('button', { type: 'button', className: 'dlc-inlineLink', onClick: () => onNavigate && onNavigate('map', { dueOnly: true }) },
          t('reviewQueueAll'), h(Icon, { name: 'arrow', size: 12 })))
        : null,
    )
      : null,
    h('section', { className: 'dlc-subjects', id: 'dlc-subjects', 'aria-labelledby': 'dlc-subjects-title' },
      h('div', { className: 'dlc-sectionIntro' }, h('h2', { id: 'dlc-subjects-title' }, t('mySubjects')), h('span', null, t('routeCount', { count: plans.length }))),
      h('div', { className: 'dlc-subjectList' }, ...plans.map((item) => {
        const stats = planProgress(item);
        const current = currentPlanLesson(item)?.lesson;
        const selected = item.subject === data.subject;
        return h('button', {
          key: item.subject, className: `dlc-subjectRow ${selected ? 'is-selected' : ''}`, type: 'button',
          onClick: () => onSubject(item.subject),
          title: `${item.title} · ${t(stats.pointsTotal > 0 ? 'courseProgress' : 'lessonProgress')} ${stats.percent}% · ${stats.pointsTotal > 0
            ? t('homeProgressSummary', { done: stats.done, total: stats.total, points: stats.pointsLearned, pointTotal: stats.pointsTotal })
            : t('lessonsCompleted', { done: stats.done, total: stats.total })}`,
          'aria-label': `${item.title} · ${t(stats.pointsTotal > 0 ? 'courseProgress' : 'lessonProgress')} ${stats.percent}% · ${t('stageLessonCount', stats)}`,
        },
          h('span', { className: `dlc-subjectMark ${item.subject === 'cs-core' ? 'is-cs' : ''}` }, lessonMark(item.subject)),
          h('span', { className: 'dlc-subjectName' }, h('strong', null, item.title), h('span', null, current ? `${t('currentPrefix')} · ${current.title}` : t('completedRoute'))),
          h('span', { className: 'dlc-subjectProgress' }, h('strong', null, `${stats.percent}%`), h('span', { className: 'dlc-subjectTrack' }, h('i', { style: { width: `${stats.percent}%` } }))),
          h('span', { className: 'dlc-subjectPlan' }, h('strong', null, t('stageLessonCount', stats)), h('span', null, item.goal?.timeBudget || '—')));
      }))),
    h(WorkspaceFooter, { plan, t }),
  );
}
