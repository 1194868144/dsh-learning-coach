/**
 * Learning Plan page component.
 */

/* global h */

import { Icon, WorkspaceFooter } from '../components.js';
import {
  allPlanLessons,
  currentPlanLesson,
  lessonBrief,
  lessonMark,
  nextLearningPoint,
  planProgress,
  sourceChip,
} from './home.js';

export function LearningPlan({ data, plans, t, onSubject, onNavigate }) {
  const plan = data.plan;
  const current = data.current;
  const points = nextLearningPoint(current?.lesson);
  const progress = planProgress(plan);
  const others = plans.filter((item) => item.subject !== data.subject);
  const other = others[0];
  const otherCurrent = currentPlanLesson(other);
  const lessons = allPlanLessons(plan);
  const currentIndex = lessons.findIndex(({ lesson }) => lesson.id === current?.lesson?.id);
  const nextLesson = currentIndex >= 0 ? lessons.slice(currentIndex + 1).find(({ lesson }) => lesson.status === 'todo') : null;
  const progressLabel = (stats) => t(stats.pointsTotal > 0 ? 'courseProgress' : 'lessonProgress');
  const progressSummary = (stats) => stats.pointsTotal > 0
    ? t('homeProgressSummary', { done: stats.done, total: stats.total, points: stats.pointsLearned, pointTotal: stats.pointsTotal })
    : t('lessonsCompleted', { done: stats.done, total: stats.total });
  return h('div', { className: 'dlc-page dlc-planPage' },
    h('section', { className: 'dlc-pageHeading' },
      h('div', null, h('div', { className: 'dlc-overline' }, 'LEARNING PLAN / YOUR ROUTES'),
        h('h1', null, t('planHeading', { count: plans.length })), h('p', null, t('planIntro'))),
      h('div', { className: 'dlc-headingStats dlc-routeSwitch', role: 'group', 'aria-label': t('planHeading', { count: plans.length }) }, ...plans.map((item) => {
        const stats = planProgress(item);
        const active = item.subject === data.subject;
        return h('button', {
          key: item.subject,
          type: 'button',
          className: `dlc-headingStat dlc-routeStat${active ? ' is-current' : ''}`,
          onClick: () => { if (!active) onSubject(item.subject); },
          title: `${item.title} · ${item.goal?.timeBudget || ''} · ${progressLabel(stats)} ${stats.percent}% · ${progressSummary(stats)}`,
          'aria-label': `${item.title} · ${progressLabel(stats)} ${stats.percent}% · ${progressSummary(stats)}`,
          'aria-current': active ? 'true' : undefined,
        }, h('small', null, lessonMark(item.subject)), h('strong', null, `${stats.percent}%`),
        h('span', null, stats.pointsTotal > 0
          ? t('routeProgressSummary', { done: stats.done, total: stats.total })
          : t('stageLessonCount', stats)));
      })),
    ),
    h('section', { className: 'dlc-routeCard', 'aria-labelledby': 'dlc-route-title' },
      h('div', { className: 'dlc-routeHeading' },
        h('div', { className: 'dlc-routeTitle' }, h('span', { className: 'dlc-routeMark' }, lessonMark(data.subject)),
          h('div', null, h('h2', { id: 'dlc-route-title' }, plan.title), h('p', null, current ? `${t('currentPrefix')} · ${current.lesson.id} ${current.lesson.title} · ${t('pointsCompleted', { done: points.done, total: points.points.length })}` : t('completedRoute')))),
        h('div', { className: 'dlc-routeProgress' }, h('strong', null, `${progress.percent}%`),
          h('span', { className: 'dlc-routeProgressTerm' }, progressLabel(progress)),
          h('span', null, progressSummary(progress)))),
      h('div', { className: 'dlc-planPhases', style: { gridTemplateColumns: `repeat(${Math.max(plan.stages.length, 1)},minmax(0,1fr))` } }, ...plan.stages.map((stage, index) => {
        const lessonsInStage = stage.lessons;
        const done = lessonsInStage.filter((lesson) => lesson.status === 'done').length;
        const isCurrent = stage.id === current?.stageId;
        const isDone = done === lessonsInStage.length;
        return h('article', { key: stage.id, className: `dlc-planPhase ${isCurrent ? 'is-current' : isDone ? 'is-done' : ''}` },
          h('div', { className: 'dlc-phaseTop' }, h('i', null, isDone ? '✓' : String(index + 1).padStart(2, '0')), `${String(index + 1).padStart(2, '0')} / ${stage.id}`),
          h('h3', null, stage.title), h('p', null, isCurrent ? `${t('currentPrefix')} ${current.lesson.id}` : t('stageLessonCount', { done, total: lessonsInStage.length })),
          isCurrent ? h('span', { className: 'dlc-phaseLine', 'aria-hidden': true }) : null);
      })),
    ),
    h('div', { className: `dlc-planDetails ${other ? '' : 'is-single'}` },
      h('section', { className: 'dlc-nextSection', 'aria-labelledby': 'dlc-next-title' },
        h('div', { className: 'dlc-sectionHeading' }, h('h2', { id: 'dlc-next-title' }, t('currentNext')),
          h('span', null, current ? `${lessonMark(data.subject)} / ${current.lesson.id.toUpperCase()} · ${t('remainingPoints', { count: Math.max(points.points.length - points.done, 0) })}` : t('completedRoute'))),
        h('div', { className: 'dlc-nextList' },
          points.index >= 0 ? points.points.slice(points.index).map((point, relativeIndex) => {
            const pointIndex = points.index + relativeIndex;
            return h('article', { key: pointIndex, className: `dlc-nextItem ${relativeIndex === 0 ? 'is-current' : ''}` },
              h('span', { className: 'dlc-nextNumber' }, String(pointIndex + 1).padStart(2, '0')),
              h('div', { className: 'dlc-nextCopy' }, h('h3', null, point), relativeIndex === 0 && current?.lesson?.outline ? h('p', null, lessonBrief(current.lesson)) : null),
              h('span', { className: `dlc-nextTag ${relativeIndex === 0 ? 'is-current' : ''}` }, relativeIndex === 0 ? t('firstDo') : t('queued')));
          }) : h('p', { className: 'dlc-emptyCopy' }, t('noNextPoint')))),
      other ? h('aside', { className: 'dlc-otherRoute' },
        h('div', { className: 'dlc-sectionHeading' }, h('h2', null, other.title), h('span', null, t('stageLessonCount', planProgress(other)))),
        h('div', { className: 'dlc-otherRhythm' }, h('strong', null, other.goal?.timeBudget || '—')),
        h('p', null, otherCurrent ? `${t('currentPrefix')} · ${otherCurrent.lesson.title}` : t('completedRoute')),
        h('div', { className: 'dlc-otherTopics' }, ...other.stages.map((stage) => {
          const stats = { done: stage.lessons.filter((lesson) => lesson.status === 'done').length, total: stage.lessons.length };
          const isCurrent = otherCurrent?.stage.id === stage.id;
          return h('div', { key: stage.id, className: `dlc-otherTopic ${isCurrent ? 'is-current' : ''}` }, h('div', null, h('i', null), stage.title), h('span', null, isCurrent ? `${t('currentPrefix')} · ${otherCurrent.lesson.id}` : t('stageLessonCount', stats)));
        })),
        h('button', { className: 'dlc-inlineLink', type: 'button', onClick: () => onSubject(other.subject) }, t('switchRoute'))) : null,
    ),
    current?.lesson?.sources?.length
      ? h('div', { className: 'dlc-sourceRow dlc-planSources' },
        h('span', { className: 'dlc-sourceLabel' }, t('planSources', { count: current.lesson.sources.length })),
        ...current.lesson.sources.slice(0, 3).map((source, sourceIndex) => {
          const chip = sourceChip(source);
          const label = chip.url
            ? chip.text
            : (chip.text.length > 28 ? `${chip.text.slice(0, 27)}…` : chip.text);
          return chip.url
            ? h('a', { key: sourceIndex, className: 'dlc-sourceChip', href: chip.url, target: '_blank', rel: 'noreferrer noopener', title: chip.full, 'aria-label': chip.full }, label)
            : h('span', { key: sourceIndex, className: 'dlc-sourceChip', title: chip.full }, label);
        }),
        current.lesson.sources.length > 3
          ? h('span', { className: 'dlc-sourceChip is-more' }, `+${current.lesson.sources.length - 3}`)
          : null,
      )
      : null,
    h('div', { className: 'dlc-planBottom' },
      h('span', null, nextLesson ? t('nextLessonPreview', { id: nextLesson.lesson.id, title: nextLesson.lesson.title }) : plan.goal?.summary || ''),
      data.research?.findings
        ? h('span', { className: 'dlc-planResearch' }, t('planResearch', { count: data.research.findings, sourced: data.research.sourcedLessons }))
        : h('span', { className: 'dlc-planResearch is-empty' }, t('planNoResearch')),
      h('button', { className: 'dlc-inlineLink', type: 'button', onClick: () => onNavigate('map') }, t('viewKnowledge'), h(Icon, { name: 'arrow', size: 13 }))),
    h(WorkspaceFooter, { plan, t }),
  );
}
