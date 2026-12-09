/**
 * Learning Home page and shared read-only plan view models.
 */

/* global React, h */

import { Icon, WorkspaceFooter } from '../components.js';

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
  const match = value.match(/\s*与\s*/);
  if (!match) return { lead: value, rest: '', connector: '' };
  return { lead: value.slice(0, match.index), rest: value.slice(match.index + match[0].length), connector: '&' };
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

export function isReviewCardDue(card, nowMs = Date.now()) {
  if (!card?.nextReviewAt) return false;
  if (typeof card.mastery === 'number' && card.mastery >= 1) return false;
  const due = Date.parse(card.nextReviewAt);
  return !Number.isNaN(due) && due <= nowMs;
}

export function LearningHome({ data, plans, t, onContinue, onLecture, onNavigate, onSubject, onReviewLesson }) {
  const plan = data.plan;
  const lesson = data.current?.lesson || currentPlanLesson(plan)?.lesson || null;
  const next = nextLearningPoint(lesson);
  const progress = planProgress(plan);
  const parts = heroTitleParts(lesson?.title || plan.title);
  const baseline = plan.goal?.baseline || {};
  const gaps = baseline.gaps || [];
  const newestNote = (data.journal || data.recent || []).filter((entry) => entry.text || entry.summary).at(-1);
  const review = gaps[0] || newestNote?.text || newestNote?.summary || t('noReview');
  const brief = lessonBrief(lesson) || (lesson ? next.text : t('allDone'));
  const nextStep = String(next.text || '').split(/[:：]/)[0].trim().slice(0, 42);
  // Derive the due-review queue on the client; the coach owns writes.
  const reviewNow = Date.now();
  const dueReview = [];
  if (plan) {
    for (const stage of plan.stages) {
      for (const item of stage.lessons) {
        const cards = item.review || {};
        for (const [pointKey, card] of Object.entries(cards)) {
          if (!isReviewCardDue(card, reviewNow)) continue;
          const due = Date.parse(card.nextReviewAt);
          const point = Number(pointKey);
          dueReview.push({
            lessonId: item.id,
            lessonTitle: item.title,
            point,
            pointLabel: item.points[point - 1] || `#${point}`,
            mastery: card.mastery,
            reviewCount: card.reviewCount || 0,
            nextReviewAt: card.nextReviewAt,
            overdueDays: Math.max(0, Math.floor((reviewNow - due) / 86400000)),
          });
        }
      }
    }
  }
  dueReview.sort((a, b) => Date.parse(a.nextReviewAt) - Date.parse(b.nextReviewAt));
  const dueTop = dueReview.slice(0, 5);
  const radius = 87;
  const circumference = 2 * Math.PI * radius;
  return h('div', { className: 'dlc-page dlc-homePage' },
    h('section', { className: 'dlc-homeHero', 'aria-labelledby': 'dlc-home-title' },
      h('div', { className: 'dlc-homeHeroCopy' },
        h('div', { className: 'dlc-overline' }, `${lessonMark(data.subject)} · ${t('currentPrefix')} ${lesson?.id || '—'}`),
        h('h1', { id: 'dlc-home-title' }, parts.lead,
          parts.rest ? h(React.Fragment, null, h('br', null), `${parts.connector} `, h('span', { className: 'dlc-titleHighlight' }, parts.rest)) : null),
        h('p', { className: 'dlc-homeGoal' }, brief,
          lesson && nextStep && !brief.includes(nextStep) ? h('span', { className: 'dlc-homeNext' }, ` ${t('heroNextHint', { point: nextStep })}`) : null),
        h('div', { className: 'dlc-homeActions' },
          lesson ? h('button', { className: 'dlc-primaryAction', type: 'button', onClick: onContinue }, t('continueSimple'), h(Icon, { name: 'arrow', size: 19 })) : null,
          lesson ? h('button', { className: 'dlc-secondaryAction', type: 'button', onClick: onLecture }, h(Icon, { name: 'book', size: 17 }), t('listenLecture')) : null,
          !lesson ? h('button', { className: 'dlc-primaryAction', type: 'button', onClick: () => onNavigate('plan') }, t('reviewPlan'), h(Icon, { name: 'arrow', size: 19 })) : null,
        ),
      ),
      h('div', { className: 'dlc-homeProgress' },
        h('span', { className: 'dlc-lessonNumber' }, `${lesson?.id?.toUpperCase() || 'DONE'} / ${progress.total}`),
        h('div', { className: 'dlc-bigRing' },
          h('svg', { viewBox: '0 0 210 210', role: 'img', 'aria-label': `${plan.title} ${progress.percent}%` },
            h('circle', { cx: 105, cy: 105, r: radius, fill: 'none', stroke: 'var(--dlc-ring-track, #dfd9cc)', strokeWidth: 9 }),
            h('circle', { cx: 105, cy: 105, r: radius, fill: 'none', stroke: 'var(--dlc-accent, #355c5a)', strokeWidth: 9, strokeLinecap: 'round', strokeDasharray: circumference, strokeDashoffset: circumference * (1 - progress.percent / 100), transform: 'rotate(-90 105 105)' })),
          h('div', { className: 'dlc-bigRingText' }, h('strong', null, `${progress.percent}%`), h('span', null, t('courseProgress')))),
        h('div', { className: 'dlc-homeProgressCopy' },
          h('strong', null, t('lessonsCompleted', { done: progress.done, total: progress.total })),
          lesson ? h('span', null, t('pointsCompleted', { done: next.done, total: next.points.length })) : h('span', null, t('completedRoute'))),
        lesson ? h('div', { className: 'dlc-pointBars', 'aria-label': t('pointsCompleted', { done: next.done, total: next.points.length }) },
          ...next.points.map((_, index) => h('i', { key: index, className: next.learned.has(index + 1) ? 'is-done' : '' }))) : null,
      ),
    ),
    h('section', { className: 'dlc-briefs', 'aria-label': t('resumeLabel') },
      h('article', { className: 'dlc-brief dlc-briefNext' },
        h('span', { className: 'dlc-briefNumber' }, next.index >= 0 ? String(next.index + 1).padStart(2, '0') : '✓'),
        h('div', null, h('span', { className: 'dlc-briefLabel' }, `${t('resumeLabel')} · ${t('learningPoints')}`),
          h('h2', null, next.text || t('noNextPoint')),
          lesson ? h('p', null, `${lesson.id} · ${lesson.title}`) : null)),
      h('article', { className: 'dlc-brief' },
        h('span', { className: 'dlc-briefLabel' }, t('mapNeedsWork')),
        h('h2', null, review),
        baseline.summary ? h('p', null, baseline.summary) : null,
        h('button', { className: 'dlc-inlineLink', type: 'button', onClick: () => onNavigate('notes') }, t('reviewLink')),
        h('span', { className: 'dlc-homeNoteHint' }, t('noteRecordingShort'))),
      h('article', { className: 'dlc-brief' },
        h('span', { className: 'dlc-briefLabel' }, t('planRhythm')),
        h('h2', null, plan.goal?.timeBudget || '—'),
        h('p', null, `${t('weekDays', { count: data.weekActiveDays })} · ${t('notStudyTime')}`)),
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
        return h('button', { key: item.subject, className: `dlc-subjectRow ${selected ? 'is-selected' : ''}`, type: 'button', onClick: () => onSubject(item.subject), 'aria-label': `${item.title} ${stats.percent}%` },
          h('span', { className: `dlc-subjectMark ${item.subject === 'cs-core' ? 'is-cs' : ''}` }, lessonMark(item.subject)),
          h('span', { className: 'dlc-subjectName' }, h('strong', null, item.title), h('span', null, current ? `${t('currentPrefix')} · ${current.title}` : t('completedRoute'))),
          h('span', { className: 'dlc-subjectProgress' }, h('strong', null, `${stats.percent}%`), h('span', { className: 'dlc-subjectTrack' }, h('i', { style: { width: `${stats.percent}%` } }))),
          h('span', { className: 'dlc-subjectPlan' }, h('strong', null, `${stats.done} / ${stats.total}`), h('span', null, item.goal?.timeBudget || '—')));
      }))),
    h(WorkspaceFooter, { plan, t }),
  );
}
