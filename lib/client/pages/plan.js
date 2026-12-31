/**
 * Learning Plan page component.
 */

/* global React, h */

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

export function LearningPlan({ data, plans, t, onSubject, onNavigate, onOpenLesson }) {
  const plan = data.plan;
  const current = data.current;
  const points = nextLearningPoint(current?.lesson);
  const progress = planProgress(plan);
  const others = plans.filter((item) => item.subject !== data.subject);
  const lessons = allPlanLessons(plan);
  const currentIndex = lessons.findIndex(({ lesson }) => lesson.id === current?.lesson?.id);
  const nextLesson = currentIndex >= 0 ? lessons.slice(currentIndex + 1).find(({ lesson }) => lesson.status === 'todo') : null;
  const defaultStageId = current?.stageId || plan.stages?.[0]?.id || null;
  const [selectedStageId, setSelectedStageId] = React.useState(defaultStageId);
  React.useEffect(() => {
    setSelectedStageId(current?.stageId || plan.stages?.[0]?.id || null);
  }, [data.subject, current?.stageId, plan.stages?.[0]?.id]);
  const selectedStage = plan.stages.find((stage) => stage.id === selectedStageId) || plan.stages[0] || null;
  const progressLabel = (stats) => t(stats.pointsTotal > 0 ? 'courseProgress' : 'lessonProgress');
  const progressSummary = (stats) => stats.pointsTotal > 0
    ? t('homeProgressSummary', { done: stats.done, total: stats.total, points: stats.pointsLearned, pointTotal: stats.pointsTotal })
    : t('lessonsCompleted', { done: stats.done, total: stats.total });
  const routeShortName = (item) => String(item.title || item.subject || '').split(/[：:]/)[0].trim() || String(item.subject || '');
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
        }, h('small', null, routeShortName(item)), h('strong', null, `${stats.percent}%`),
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
      h('div', { className: 'dlc-planPhases', role: 'tablist', style: { gridTemplateColumns: `repeat(${Math.max(plan.stages.length, 1)},minmax(0,1fr))` } }, ...plan.stages.map((stage, index) => {
        const lessonsInStage = stage.lessons;
        const done = lessonsInStage.filter((lesson) => lesson.status === 'done').length;
        const isCurrent = stage.id === current?.stageId;
        const isDone = done === lessonsInStage.length;
        const isSelected = stage.id === selectedStage?.id;
        return h('button', {
          key: stage.id,
          type: 'button',
          role: 'tab',
          'aria-selected': isSelected ? 'true' : 'false',
          className: `dlc-planPhase${isCurrent ? ' is-current' : isDone ? ' is-done' : ''}${isSelected ? ' is-selected' : ''}`,
          onClick: () => setSelectedStageId(stage.id),
        },
          h('div', { className: 'dlc-phaseTop' }, h('i', null, isDone ? '✓' : String(index + 1).padStart(2, '0')), `${String(index + 1).padStart(2, '0')} / ${stage.id}`),
          h('h3', null, stage.title), h('p', null, isCurrent ? `${t('currentPrefix')} ${current.lesson.id}` : t('stageLessonCount', { done, total: lessonsInStage.length })),
          isSelected ? h('span', { className: 'dlc-phaseLine', 'aria-hidden': true }) : null);
      })),
    ),
    h('div', { className: `dlc-planDetails ${others.length ? '' : 'is-single'}` },
      h('section', { className: 'dlc-nextSection dlc-stagePanel', 'aria-labelledby': 'dlc-next-title' },
        h('div', { className: 'dlc-sectionHeading' },
          h('div', null,
            h('span', { className: 'dlc-overline' }, t('planStageLessons')),
            h('h2', { id: 'dlc-next-title' }, selectedStage ? selectedStage.title : t('currentNext')),
          ),
          h('span', null, selectedStage ? t('planStageLessonCount', { count: selectedStage.lessons.length }) : t('completedRoute'))),
        selectedStage ? h('div', { className: 'dlc-stageLessonsList' },
          ...selectedStage.lessons.map((lesson) => {
            const isCurrentLesson = lesson.id === current?.lesson?.id;
            const learned = new Set(lesson.learnedPoints || []);
            const lessonPoints = lesson.points || [];
            const learnedCount = lesson.status === 'done' || lesson.status === 'skipped' ? lessonPoints.length : learned.size;
            const brief = lessonBrief(lesson);
            return h('article', { key: lesson.id, className: `dlc-planLessonCard${isCurrentLesson ? ' is-current' : ''}${lesson.status === 'done' ? ' is-done' : ''}` },
              h('div', { className: 'dlc-planLessonHead' },
                h('div', { className: 'dlc-planLessonTitle' },
                  h('span', { className: 'dlc-lessonId' }, lesson.id),
                  h('h3', null, lesson.title),
                  isCurrentLesson ? h('span', { className: 'dlc-nextTag is-current' }, t('firstDo'))
                    : lesson.status === 'done' ? h('span', { className: 'dlc-nextTag is-done' }, `✓ ${t('done')}`)
                      : null,
                ),
                typeof onOpenLesson === 'function' ? h('button', {
                  type: 'button',
                  className: 'dlc-planLessonGo',
                  onClick: () => onOpenLesson(lesson.id),
                }, h(Icon, { name: 'play', size: 12 }), t('planListenLesson')) : null,
              ),
              brief ? h('p', { className: 'dlc-planLessonBrief' }, brief) : null,
              lessonPoints.length ? h('div', { className: 'dlc-planLessonPoints' },
                ...lessonPoints.map((pt, ptIndex) => {
                  const ptDone = lesson.status === 'done' || lesson.status === 'skipped' || learned.has(ptIndex + 1);
                  return h('span', { key: ptIndex, className: `dlc-planPointChip${ptDone ? ' is-done' : ''}` },
                    h('em', null, ptDone ? '✓' : String(ptIndex + 1).padStart(2, '0')),
                    pt,
                  );
                }),
              ) : null,
              h('div', { className: 'dlc-planLessonMeta' },
                h('span', null, t('pointsCompleted', { done: learnedCount, total: lessonPoints.length })),
              ),
            );
          }),
        ) : h('p', { className: 'dlc-emptyCopy' }, t('noNextPoint'))),
      others.length ? h('aside', { className: 'dlc-otherRoute' },
        h('div', { className: 'dlc-sectionHeading' },
          h('h2', null, t('planOtherRoutesTitle', { count: others.length })),
          h('span', null, t('routeCount', { count: plans.length })),
        ),
        h('p', { className: 'dlc-otherRoutesHint' }, t('planOtherRoutesHint')),
        h('div', { className: 'dlc-otherSubjectList' },
          ...others.map((item) => {
            const oStats = planProgress(item);
            const oCurrent = currentPlanLesson(item);
            return h('button', {
              key: item.subject,
              type: 'button',
              className: 'dlc-otherSubjectCard',
              onClick: () => onSubject(item.subject),
            },
              h('div', { className: 'dlc-otherSubjectTop' },
                h('strong', null, item.title),
                h('span', null, `${oStats.percent}%`),
              ),
              h('p', null, oCurrent ? `${t('currentPrefix')} · ${oCurrent.lesson.title}` : t('completedRoute')),
              h('span', { className: 'dlc-otherSubjectTrack', 'aria-hidden': true }, h('i', { style: { width: `${oStats.percent}%` } })),
              h('small', null, `${t('stageLessonCount', oStats)} · ${item.goal?.timeBudget || '—'}`),
            );
          }),
        )) : null,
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
