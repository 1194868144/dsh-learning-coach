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
    const LECTURE_ROUTE = '/dsh-learning-coach/api/lecture';
    const PROGRESS_ROUTE = '/dsh-learning-coach/api/lecture/progress';
    const TTS_ROUTE = '/dsh-learning-coach/api/tts';
    const TTS_CONFIG_ROUTE = '/dsh-learning-coach/api/tts/config';

    const zh = {
      nav: '学习面板', title: '学习面板', subtitle: '看清进度，也知道下一步', refresh: '刷新',
      lecture: '讲义', lectureTitle: 'AI 发声讲义', back: '返回面板', lectureLoading: '正在读取讲义…',
      noLecture: '这一节还没有讲义', noLectureDesc: '让教练把这一节做成可播放的分镜：一页一个学习点，屏幕上放短讲义，耳机里听讲解。',
      generateLecture: '生成讲义', lecturePrompt: '请为 {subject} 的 {id}「{title}」生成一份 AI 发声讲义：一页一个学习点，屏幕文字要短，narration 是口语稿。开始和每写完一页时调用 learn_lecture_progress 更新进度，保存用 learn_lecture_save；如果中途失败，先用 learn_lecture_progress 报错再说明原因。',
      slideOf: '第 {index}/{total} 页', lectureMinutes: '约 {count} 分钟', prev: '上一页', next: '下一步', play: '播放', pause: '暂停',
      replay: '重播', voice: '音色', voiceSettings: '音色与接口', currentSlide: '正在讲', finishedSlide: '这一页讲完了，点“下一步”继续',
      voiceHint: '留空使用小米默认音色 mimo_default（由集群决定实际音色）；也可以填文档里的 Voice ID，例如 冰糖、Mia。',
      voicePlaceholder: 'mimo_default（默认）', voiceAuto: '小米默认',
      ttsKeyMissing: '先配置小米 MiMo 的 API Key，才能发声。', ttsFailed: '朗读失败', ttsRetry: '重试',
      ttsAlertTitle: '语音接口报错', ttsOpenSettings: '检查接口设置',
      lectureProgressTitle: '正在生成讲义', lectureProgressWait: '已发送生成请求，等待教练开始…',
      lectureProgressPlanning: '正在拆解学习点…', lectureProgressWriting: '正在写第 {done}/{total} 页',
      lectureProgressSaving: '正在保存讲义…', lectureProgressPages: '{done}/{total} 页', lectureProgressElapsed: '已用 {seconds} 秒',
      lectureProgressDone: '讲义已生成', lectureProgressFailed: '讲义生成失败', lectureProgressStalled: '生成进度停住了', lectureProgressTimeout: '已经等了 {seconds} 秒，仍没有收到新进度，可能出错了；去对话里看具体报错。',
      lectureProgressRetry: '重新生成', goChat: '去对话查看', retryRead: '重新读取', openLecture: '打开讲义',
      lectureProgressHint: '生成在对话里进行；回到这里会继续显示进度。',
      apiKey: 'API Key', apiKeySaved: '已保存，留空则不修改', apiKeyPlaceholder: 'sk-… 或 tp-…',
      baseURL: 'Base URL', baseURLHint: '留空自动选择小米官方地址；tp- 开头的 Key 会走 token-plan 地址。',
      save: '保存', saved: '已保存', settingsHint: 'Key 只保存在本机学习目录，浏览器只显示掩码。',
      lectureEmptyHint: '生成后回到这里，就能一页页播放。', lectureError: '讲义读取失败',
      listenHint: '点播放，听这一页；播完会停住，不会自动翻页。', canvasHint: '拖动平移 · 滚轮缩放 · 双击复位',
      practice: '随堂小练习', practiceHint: '选一个答案，提交后看解释；答完才能翻到下一页。', submitAnswer: '提交答案',
      skipQuestion: '不会，先看解释', practiceCorrect: '答对了', practiceWrong: '再想一下', practiceSkipped: '已跳过',
      answerIs: '正确答案：{answer}', explanation: '解释：', practiceLocked: '先完成这一页的小练习，再点下一步。',
      lectureStale: '讲义生成后如果计划改过，重新生成一次即可。',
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
      lecture: 'Lecture', lectureTitle: 'Narrated lecture', back: 'Back to panel', lectureLoading: 'Reading the lecture…',
      noLecture: 'This lesson has no lecture yet', noLectureDesc: 'Ask the coach to turn this lesson into playable slides: one learning point per page, short text on screen and a spoken explanation.',
      generateLecture: 'Generate lecture', lecturePrompt: 'Please generate a narrated lecture for {subject}, lesson {id} “{title}”: one learning point per slide, short on-screen text, and a spoken narration. Call learn_lecture_progress when you start and after each page, then save with learn_lecture_save. If generation fails, report the error with learn_lecture_progress before explaining it.',
      slideOf: 'Slide {index}/{total}', lectureMinutes: '{count} min', prev: 'Previous', next: 'Next', play: 'Play', pause: 'Pause',
      replay: 'Replay', voice: 'Voice', voiceSettings: 'Voice & endpoint', currentSlide: 'Now speaking', finishedSlide: 'This slide finished. Press Next to continue',
      voiceHint: 'Leave empty to use Xiaomi’s mimo_default (the actual preset depends on the cluster); or enter a documented Voice ID such as 冰糖 or Mia.',
      voicePlaceholder: 'mimo_default (default)', voiceAuto: 'Xiaomi default',
      ttsKeyMissing: 'Add a Xiaomi MiMo API key before playing audio.', ttsFailed: 'Speech failed', ttsRetry: 'Retry',
      ttsAlertTitle: 'Speech endpoint error', ttsOpenSettings: 'Check endpoint settings',
      lectureProgressTitle: 'Generating the lecture', lectureProgressWait: 'Request sent; waiting for the coach to start…',
      lectureProgressPlanning: 'Breaking down the learning points…', lectureProgressWriting: 'Writing page {done}/{total}',
      lectureProgressSaving: 'Saving the lecture…', lectureProgressPages: '{done}/{total} pages', lectureProgressElapsed: '{seconds}s elapsed',
      lectureProgressDone: 'Lecture generated', lectureProgressFailed: 'Lecture generation failed', lectureProgressStalled: 'Generation stalled', lectureProgressTimeout: 'Waited {seconds}s with no new progress; it may have failed. Check the chat for the exact error.',
      lectureProgressRetry: 'Generate again', goChat: 'Check the chat', retryRead: 'Read again', openLecture: 'Open lecture',
      lectureProgressHint: 'Generation runs in the chat; come back here to watch the progress.',
      apiKey: 'API Key', apiKeySaved: 'Saved; leave blank to keep it', apiKeyPlaceholder: 'sk-… or tp-…',
      baseURL: 'Base URL', baseURLHint: 'Leave blank for the Xiaomi default; tp- keys use the token-plan endpoint.',
      save: 'Save', saved: 'Saved', settingsHint: 'The key is stored only in your local learning folder; the browser sees a mask.',
      lectureEmptyHint: 'Come back here after generating it to play slide by slide.', lectureError: 'Could not read the lecture',
      listenHint: 'Press Play to listen to this slide; it stops at the end and never turns the page by itself.', canvasHint: 'Drag to pan · scroll to zoom · double-click to reset',
      practice: 'Quick check', practiceHint: 'Pick one answer, submit, then read the explanation. Finish it before moving on.', submitAnswer: 'Submit answer',
      skipQuestion: 'Not sure — show explanation', practiceCorrect: 'Correct', practiceWrong: 'Not quite', practiceSkipped: 'Skipped',
      answerIs: 'Correct answer: {answer}', explanation: 'Explanation: ', practiceLocked: 'Finish this slide’s quick check before moving on.',
      lectureStale: 'If the plan changed after generating, generate the lecture again.',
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
        play: ['m8 5 11 7-11 7z'], pause: ['M8 5v14', 'M16 5v14'], next: ['m5 5 8 7-8 7z', 'M19 5v14'],
        prev: ['m19 5-8 7 8 7z', 'M5 5v14'], volume: ['M11 5 6 9H3v6h3l5 4z', 'M15.5 8.5a5 5 0 0 1 0 7', 'M18.5 5.5a9 9 0 0 1 0 13'], settings: ['M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1.08-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z'],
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

    function formatSeconds(value) {
      const seconds = Math.max(0, Math.round(Number(value) || 0));
      return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    }

    function PracticeBlock({ practice, state, t, onChoose, onSubmit, onSkip }) {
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

    function SlideCard({ slide, position, index, total, t, onSelect, practiceState, onPracticeChoose, onPracticeSubmit, onPracticeSkip }) {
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

    function SpeechSettings({ t, onClose, onSaved }) {
      const [form, setForm] = React.useState({ loading: true, key: '', baseURL: '', voice: '', resolvedBaseURL: '', hasKey: false, error: '' });
      const [saving, setSaving] = React.useState(false);
      React.useEffect(() => {
        let alive = true;
        fetch(TTS_CONFIG_ROUTE, { headers: { accept: 'application/json' }, credentials: 'same-origin' })
          .then((response) => response.json())
          .then((body) => {
            if (!alive) return;
            if (!body.ok) throw new Error(body.error || 'config');
            setForm({ loading: false, key: '', baseURL: body.baseURL || '', voice: body.voice || '', resolvedBaseURL: body.resolvedBaseURL || '', hasKey: body.hasKey, error: '' });
          })
          .catch((error) => { if (alive) setForm((old) => ({ ...old, loading: false, error: error.message || String(error) })); });
        return () => { alive = false; };
      }, []);
      React.useEffect(() => {
        const onKey = (event) => { if (event.key === 'Escape') onClose(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
      }, [onClose]);
      const update = (patch) => setForm((old) => ({ ...old, ...patch }));
      const submit = async (event) => {
        event.preventDefault();
        setSaving(true);
        update({ error: '' });
        try {
          const payload = { baseURL: form.baseURL, voice: form.voice };
          if (form.key.trim()) payload.apiKey = form.key.trim();
          const response = await fetch(TTS_CONFIG_ROUTE, {
            method: 'POST',
            headers: { 'content-type': 'application/json', accept: 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify(payload),
          });
          const body = await response.json();
          if (!response.ok || !body.ok) throw new Error(body.error || `${response.status}`);
          onSaved(body);
          onClose();
        } catch (error) {
          update({ error: error.message || String(error) });
        } finally {
          setSaving(false);
        }
      };
      return h('div', { className: 'dlc-ttsBackdrop', onMouseDown: (event) => { if (event.target === event.currentTarget) onClose(); } },
        h('form', { className: 'dlc-ttsDialog', onSubmit: submit, role: 'dialog', 'aria-modal': true, 'aria-label': t('voiceSettings') },
          h('header', null,
            h('div', null, h('span', { className: 'dlc-slideKicker' }, 'XIAOMI MIMO'), h('h2', null, t('voiceSettings'))),
            h('button', { className: 'dlc-ttsClose', type: 'button', onClick: onClose, 'aria-label': t('close') }, h(Icon, { name: 'close' })),
          ),
          h('div', { className: 'dlc-ttsBody' },
            form.loading ? h('p', { className: 'dlc-muted' }, t('lectureLoading')) : null,
            h('label', null, h('span', null, t('apiKey')),
              h('input', {
                type: 'password', autoComplete: 'off', value: form.key,
                placeholder: form.hasKey ? t('apiKeySaved') : t('apiKeyPlaceholder'),
                onChange: (event) => update({ key: event.target.value }),
              }),
            ),
            h('label', null, h('span', null, t('voice')),
              h('input', {
                value: form.voice,
                placeholder: t('voicePlaceholder'),
                onChange: (event) => update({ voice: event.target.value }),
              }),
            ),
            h('p', { className: 'dlc-ttsHint' }, t('voiceHint')),
            h('label', null, h('span', null, t('baseURL')),
              h('input', { value: form.baseURL, placeholder: form.resolvedBaseURL || 'https://api.xiaomimimo.com/v1', onChange: (event) => update({ baseURL: event.target.value }) }),
            ),
            h('p', { className: 'dlc-ttsHint' }, t('baseURLHint')),
            h('p', { className: 'dlc-ttsHint' }, t('settingsHint')),
            form.error ? h('p', { className: 'dlc-ttsError', role: 'alert' }, form.error) : null,
          ),
          h('footer', null,
            h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: onClose }, t('close')),
            h('button', { className: 'dlc-button dlc-primary', type: 'submit', disabled: saving }, saving ? t('saved') : t('save')),
          ),
        ),
      );
    }

    function lectureMarkerKey(subject, lessonId) {
      return `dlc:lecture-request:${subject}:${lessonId}`;
    }

    function readLectureMarker(subject, lessonId) {
      try {
        const raw = window.localStorage.getItem(lectureMarkerKey(subject, lessonId));
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return Number.isFinite(parsed?.startedAt) ? parsed : null;
      } catch {
        return null;
      }
    }

    function writeLectureMarker(subject, lessonId) {
      const marker = { startedAt: Date.now() };
      try { window.localStorage.setItem(lectureMarkerKey(subject, lessonId), JSON.stringify(marker)); } catch { /* private mode */ }
      return marker;
    }

    function clearLectureMarker(subject, lessonId) {
      try { window.localStorage.removeItem(lectureMarkerKey(subject, lessonId)); } catch { /* private mode */ }
    }

    function LectureView({ data, t, onBack, onGenerate, onChat }) {
      const current = data?.current?.lesson;
      const [state, setState] = React.useState({ loading: true, deck: null, error: '' });
      const [config, setConfig] = React.useState(null);
      const [index, setIndex] = React.useState(0);
      const [playing, setPlaying] = React.useState(false);
      const [ended, setEnded] = React.useState(false);
      const [busy, setBusy] = React.useState(false);
      const [audioError, setAudioError] = React.useState('');
      const [showSettings, setShowSettings] = React.useState(false);
      const [practice, setPractice] = React.useState({ choice: null, submitted: false, skipped: false });
      const [canvasView, setCanvasView] = React.useState({ x: 0, y: 0, z: 1 });
      const [progress, setProgress] = React.useState(null);
      const [marker, setMarker] = React.useState(null);
      const [generationSerial, setGenerationSerial] = React.useState(0);
      const [now, setNow] = React.useState(() => Date.now());
      const audio = React.useRef(null);
      const cache = React.useRef(new Map());
      const playToken = React.useRef(0);
      const practiceStore = React.useRef(new Map());
      const pan = React.useRef(null);
      const deckSerial = React.useRef(0);

      const loadDeck = React.useCallback(async () => {
        const serial = ++deckSerial.current;
        setIndex(0);
        setPlaying(false);
        setEnded(false);
        setAudioError('');
        if (!current) {
          setState({ loading: false, deck: null, error: '' });
          return;
        }
        setState({ loading: true, deck: null, error: '' });
        const url = `${LECTURE_ROUTE}?subject=${encodeURIComponent(data.subject)}&lesson=${encodeURIComponent(current.id)}`;
        try {
          const response = await fetch(url, { headers: { accept: 'application/json' }, credentials: 'same-origin' });
          const body = await response.json().catch(() => ({}));
          if (serial !== deckSerial.current) return;
          if (response.status === 404) {
            setState({ loading: false, deck: null, error: '' });
            return;
          }
          if (!response.ok || !body.ok) throw new Error(body.error || `${response.status}`);
          setState({ loading: false, deck: body.lecture, error: '' });
          clearLectureMarker(data.subject, current.id);
        } catch (error) {
          if (serial !== deckSerial.current) return;
          setState({ loading: false, deck: null, error: error.message || String(error) });
        }
      }, [current?.id, data.subject]);

      React.useEffect(() => {
        practiceStore.current.clear();
        setProgress(null);
        loadDeck();
      }, [loadDeck]);

      const readProgress = React.useCallback(async () => {
        if (!current) return null;
        const url = `${PROGRESS_ROUTE}?subject=${encodeURIComponent(data.subject)}&lesson=${encodeURIComponent(current.id)}`;
        const response = await fetch(url, { headers: { accept: 'application/json' }, credentials: 'same-origin' });
        if (response.status === 404) return null;
        const body = await response.json().catch(() => ({}));
        if (!response.ok || !body.ok) throw new Error(body.error || `${response.status}`);
        return body.progress;
      }, [current?.id, data.subject]);

      React.useEffect(() => {
        if (!current) return undefined;
        let alive = true;
        let timer = null;
        const freshMarker = readLectureMarker(data.subject, current.id);
        setMarker(freshMarker);
        const tick = async () => {
          let next = null;
          try {
            next = await readProgress();
          } catch (error) {
            if (!alive) return;
            setProgress({ phase: 'error', error: error.message || String(error) });
            return;
          }
          if (!alive) return;
          setProgress(next);
          if (next?.phase === 'done') {
            loadDeck();
            return;
          }
          if (next?.phase === 'error') return;
          const nextUpdatedAt = next?.updatedAt ? Date.parse(next.updatedAt) : 0;
          const staleProgress = nextUpdatedAt > 0 && Date.now() - nextUpdatedAt > 180000;
          const staleMarker = !freshMarker || Date.now() - freshMarker.startedAt > 180000;
          if (staleProgress || (!next && staleMarker)) return;
          timer = window.setTimeout(tick, 1500);
        };
        tick();
        return () => {
          alive = false;
          if (timer) window.clearTimeout(timer);
        };
      }, [current?.id, data.subject, generationSerial, loadDeck, readProgress]);

      React.useEffect(() => {
        setCanvasView({ x: 0, y: 0, z: 1 });
        pan.current = null;
      }, [index, state.deck]);

      React.useEffect(() => {
        let alive = true;
        fetch(TTS_CONFIG_ROUTE, { headers: { accept: 'application/json' }, credentials: 'same-origin' })
          .then((response) => response.json())
          .then((body) => { if (alive && body.ok) setConfig(body); })
          .catch(() => { /* the play button will surface the real error */ });
        return () => { alive = false; };
      }, []);

      React.useEffect(() => () => {
        for (const url of cache.current.values()) URL.revokeObjectURL(url);
        cache.current.clear();
      }, []);

      React.useEffect(() => {
        for (const url of cache.current.values()) URL.revokeObjectURL(url);
        cache.current.clear();
        const node = audio.current;
        if (node) { node.pause(); node.removeAttribute('src'); node.load(); }
        setPlaying(false);
        setEnded(false);
        setAudioError('');
      }, [config?.voice]);

      React.useEffect(() => {
        setPractice(practiceStore.current.get(index) || { choice: null, submitted: false, skipped: false });
      }, [index, state.deck]);

      const startedAt = progress?.startedAt ? Date.parse(progress.startedAt) : marker?.startedAt;
      const elapsed = Number.isFinite(startedAt) ? Math.max(0, Math.floor((now - startedAt) / 1000)) : 0;
      const progressActive = Boolean(progress && ['planning', 'writing', 'saving'].includes(progress.phase));
      const markerFresh = Boolean(marker && now - marker.startedAt < 180000);
      const deckUpdatedAt = Date.parse(state.deck?.updatedAt || '') || 0;
      const progressStartedAt = progress?.startedAt ? Date.parse(progress.startedAt) : 0;
      const progressUpdatedAt = progress?.updatedAt ? Date.parse(progress.updatedAt) : progressStartedAt;
      const progressStale = Boolean(progressActive && progressUpdatedAt && now - progressUpdatedAt > 180000);
      const newGeneration = progressStartedAt > deckUpdatedAt;
      const progressFailed = progress?.phase === 'error' && (!state.deck || newGeneration);
      const progressTimedOut = !state.deck && !progressFailed && (
        progressStale || (!progress && Boolean(marker) && !markerFresh)
      );
      const generating = !progressTimedOut && (
        (!progress && markerFresh) || (progressActive && (!state.deck || newGeneration))
      );

      React.useEffect(() => {
        if (!markerFresh && !(progressActive && !progressStale)) return undefined;
        const timer = window.setInterval(() => setNow(Date.now()), 1000);
        return () => window.clearInterval(timer);
      }, [marker, markerFresh, progressActive, progressStale]);

      const startLecture = React.useCallback(async () => {
        if (!current) return;
        const nextMarker = writeLectureMarker(data.subject, current.id);
        setMarker(nextMarker);
        setNow(Date.now());
        setProgress(null);
        try {
          await fetch(`${PROGRESS_ROUTE}?subject=${encodeURIComponent(data.subject)}&lesson=${encodeURIComponent(current.id)}`, {
            method: 'DELETE',
            headers: { accept: 'application/json' },
            credentials: 'same-origin',
          });
        } catch { /* the next progress write will replace it */ }
        setGenerationSerial((value) => value + 1);
        onGenerate();
      }, [current?.id, data.subject, onGenerate]);

      const fetchAudio = React.useCallback(async (target) => {
        const slide = state.deck?.slides?.[target];
        if (!slide) throw new Error('slide missing');
        const key = `${config?.voice || config?.defaultVoice || 'default'}:${target}:${slide.narration}`;
        if (cache.current.has(key)) return cache.current.get(key);
        const response = await fetch(TTS_ROUTE, {
          method: 'POST',
          headers: { 'content-type': 'application/json', accept: 'audio/wav' },
          credentials: 'same-origin',
          body: JSON.stringify({ text: slide.narration, voice: config?.voice || undefined }),
        });
        if (!response.ok) {
          const body = await response.json().catch(() => ({}));
          const message = body.error || `${response.status}`;
          if (/API Key|API key|apiKey/i.test(message)) setShowSettings(true);
          throw new Error(message);
        }
        const url = URL.createObjectURL(await response.blob());
        cache.current.set(key, url);
        return url;
      }, [config?.voice, state.deck]);

      const playIndex = React.useCallback(async (target, restart = false) => {
        const node = audio.current;
        if (!node || !state.deck?.slides?.[target]) return;
        const token = ++playToken.current;
        if (node) node.pause();
        setPlaying(false);
        setBusy(true);
        setAudioError('');
        setEnded(false);
        setIndex(target);
        try {
          const url = await fetchAudio(target);
          if (token !== playToken.current) return;
          if (node.src !== url) node.src = url;
          if (restart) node.currentTime = 0;
          await node.play();
          if (token !== playToken.current) return;
          setEnded(false);
        } catch (error) {
          if (token !== playToken.current) return;
          setAudioError(error.message || String(error));
          setPlaying(false);
        } finally {
          if (token === playToken.current) setBusy(false);
        }
      }, [fetchAudio, state.deck]);

      const blockedByPractice = Boolean(state.deck?.slides?.[index]?.practice && !practice.submitted);

      const goTo = React.useCallback((target) => {
        if (!state.deck) return;
        const next = Math.max(0, Math.min(state.deck.slides.length - 1, target));
        if (next === index) return;
        if (next > index && blockedByPractice) return;
        const node = audio.current;
        playToken.current += 1;
        if (node) {
          node.pause();
          node.removeAttribute('src');
          node.load();
        }
        setPlaying(false);
        setBusy(false);
        setEnded(false);
        setAudioError('');
        setIndex(next);
      }, [blockedByPractice, index, state.deck]);

      const go = React.useCallback((delta) => {
        if (!state.deck) return;
        if (delta > 0 && blockedByPractice) return;
        goTo(index + delta);
      }, [blockedByPractice, goTo, index, state.deck]);

      const beginPan = React.useCallback((event) => {
        if (event.button !== 0 || event.target.closest('.dlc-slide')) return;
        pan.current = { startX: event.clientX, startY: event.clientY, x: canvasView.x, y: canvasView.y };
        event.currentTarget.setPointerCapture?.(event.pointerId);
      }, [canvasView.x, canvasView.y]);
      const movePan = React.useCallback((event) => {
        const origin = pan.current;
        if (!origin) return;
        setCanvasView((old) => ({ ...old, x: origin.x + event.clientX - origin.startX, y: origin.y + event.clientY - origin.startY }));
      }, []);
      const endPan = React.useCallback(() => { pan.current = null; }, []);
      const zoomCanvas = React.useCallback((event) => {
        const step = Math.max(-0.06, Math.min(0.06, -event.deltaY * 0.001));
        setCanvasView((old) => ({ ...old, z: Math.max(0.75, Math.min(1.4, old.z + step)) }));
      }, []);
      const resetCanvas = React.useCallback(() => { setCanvasView({ x: 0, y: 0, z: 1 }); }, []);

      const toggle = React.useCallback(async () => {
        const node = audio.current;
        if (!node || !state.deck) return;
        if (playing) { node.pause(); return; }
        if (node.src && node.currentTime > 0 && (!node.duration || node.currentTime < node.duration)) {
          try { await node.play(); setEnded(false); } catch (error) { setAudioError(error.message || String(error)); }
          return;
        }
        playIndex(index, true);
      }, [index, playIndex, playing, state.deck]);

      const choosePractice = React.useCallback((choice) => {
        setPractice((old) => {
          const next = old.submitted ? old : { ...old, choice };
          practiceStore.current.set(index, next);
          return next;
        });
      }, [index]);
      const submitPractice = React.useCallback(() => {
        setPractice((old) => {
          if (old.submitted || old.choice === null) return old;
          const next = { ...old, submitted: true, skipped: false };
          practiceStore.current.set(index, next);
          return next;
        });
      }, [index]);
      const skipPractice = React.useCallback(() => {
        const next = { choice: null, submitted: true, skipped: true };
        practiceStore.current.set(index, next);
        setPractice(next);
      }, [index]);

      React.useEffect(() => {
        const onKey = (event) => {
          const tag = event.target?.tagName;
          if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
          if (event.key === 'Escape') {
            event.preventDefault();
            if (showSettings) setShowSettings(false); else onBack();
            return;
          }
          if (!state.deck) return;
          if (event.key === 'ArrowRight') { event.preventDefault(); go(1); }
          else if (event.key === 'ArrowLeft') { event.preventDefault(); go(-1); }
          else if (event.code === 'Space') { event.preventDefault(); toggle(); }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
      }, [go, onBack, showSettings, state.deck, toggle]);

      if (!current) {
        return h('section', { className: 'dlc-lecture' },
          h('div', { className: 'dlc-lectureEmpty' }, h('h1', null, t('allDoneTitle')), h('p', null, t('allDone')), h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: onBack }, t('back'))),
        );
      }

      const deck = state.deck;
      const slide = deck?.slides?.[index];
      const total = deck?.slides?.length || 0;
      const visible = deck ? [index - 1, index, index + 1].filter((item) => item >= 0 && item < total) : [];
      const progressTotal = Number(progress?.total) || 0;
      const progressDone = Number(progress?.done) || 0;
      const progressPercent = progressTotal > 0 ? Math.max(0, Math.min(100, Math.round((progressDone / progressTotal) * 100))) : 0;
      const progressStatus = progress?.phase === 'writing'
        ? (progressTotal > 0 ? t('lectureProgressWriting', { done: progressDone, total: progressTotal }) : t('lectureProgressPlanning'))
        : progress?.phase === 'saving'
          ? t('lectureProgressSaving')
          : progress?.phase === 'planning'
            ? t('lectureProgressPlanning')
            : t('lectureProgressWait');
      const progressMessage = progress?.message || progressStatus;

      return h('section', { className: 'dlc-lecture' },
        h('header', { className: 'dlc-lectureHead' },
          h('div', { className: 'dlc-lectureTitle' },
            h('button', { className: 'dlc-lectureBack', type: 'button', onClick: onBack, 'aria-label': t('back') }, h(Icon, { name: 'prev', size: 17 })),
            h('div', null,
              h('span', { className: 'dlc-slideKicker' }, `${current.id} · ${t('lectureTitle')}`),
              h('h1', null, deck?.title || current.title),
            ),
          ),
          h('div', { className: 'dlc-lectureActions' },
            deck ? h('span', { className: 'dlc-lectureMeta' }, `${index + 1}/${total} · ${t('lectureMinutes', { count: deck.estimatedMinutes })}`) : null,
            h('button', { className: 'dlc-voicePill', type: 'button', onClick: () => setShowSettings(true) }, h(Icon, { name: 'volume', size: 15 }), config?.voice || config?.defaultVoice || 'mimo_default'),
            h('button', { className: 'dlc-lectureIcon', type: 'button', onClick: () => setShowSettings(true), 'aria-label': t('voiceSettings') }, h(Icon, { name: 'settings', size: 17 })),
          ),
        ),
        h('div', {
          className: 'dlc-lectureCanvas',
          style: { touchAction: 'none' },
          onPointerDown: beginPan,
          onPointerMove: movePan,
          onPointerUp: endPan,
          onPointerCancel: endPan,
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
          !state.loading && !state.error && !deck && (generating || progressFailed || progressTimedOut) ? h('div', { className: 'dlc-generation' },
            h('div', { className: `dlc-generationCard ${progressFailed ? 'is-error' : progressTimedOut ? 'is-warn' : ''}` },
              h('span', { className: 'dlc-generationKicker' }, 'AI LECTURE'),
              h('h1', null, progressFailed ? t('lectureProgressFailed') : progressTimedOut ? t('lectureProgressStalled') : t('lectureProgressTitle')),
              h('p', { className: 'dlc-generationLead' }, progressFailed
                ? (progress?.error || t('lectureProgressFailed'))
                : progressTimedOut ? t('lectureProgressTimeout', { seconds: elapsed }) : progressMessage),
              !progressFailed ? h('div', {
                className: `dlc-progressTrack ${progressTotal > 0 ? '' : 'is-indeterminate'}`,
                role: 'progressbar',
                'aria-valuemin': 0,
                'aria-valuemax': 100,
                'aria-valuenow': progressTotal > 0 ? progressPercent : undefined,
              }, h('span', { className: 'dlc-progressFill', style: { width: progressTotal > 0 ? `${progressPercent}%` : '38%' } })) : null,
              h('div', { className: 'dlc-generationMeta' },
                h('span', null, progressTotal > 0 ? t('lectureProgressPages', { done: progressDone, total: progressTotal }) : t('lectureProgressWait')),
                h('span', null, t('lectureProgressElapsed', { seconds: elapsed })),
              ),
              progressFailed || progressTimedOut ? h('div', { className: 'dlc-emptyActions' },
                h('button', { className: 'dlc-button dlc-primary', type: 'button', onClick: onChat }, t('goChat')),
                h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: startLecture }, t('lectureProgressRetry')),
                h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: loadDeck }, t('retryRead')),
              ) : h('p', { className: 'dlc-generationHint' }, t('lectureProgressHint')),
            ),
          ) : null,
          !state.loading && !state.error && !deck && !generating && !progressFailed && !progressTimedOut ? h('div', { className: 'dlc-lectureEmpty' },
            h('div', { className: 'dlc-emptyIcon' }, h(Icon, { name: 'book', size: 32 })),
            h('h1', null, t('noLecture')),
            h('p', null, t('noLectureDesc')),
            h('button', { className: 'dlc-button dlc-primary', type: 'button', onClick: startLecture }, t('generateLecture'), h(Icon, { name: 'arrow', size: 16 })),
            h('p', { className: 'dlc-lectureFoot' }, t('lectureEmptyHint')),
          ) : null,
          deck ? h('div', { className: 'dlc-canvasDeck', style: { transform: `translate(${canvasView.x}px, ${canvasView.y}px) scale(${canvasView.z})` } }, ...visible.map((item) => h(SlideCard, {
            key: deck.slides[item].id,
            slide: deck.slides[item],
            position: item === index ? 'current' : item < index ? 'prev' : 'next',
            index: item,
            total,
            t,
            practiceState: item === index ? practice : null,
            onPracticeChoose: choosePractice,
            onPracticeSubmit: submitPractice,
            onPracticeSkip: skipPractice,
            onSelect: () => goTo(item),
          }))) : null,
          deck ? h('div', { className: 'dlc-canvasHint' }, h('span', null, t('listenHint')), h('span', { className: 'dlc-canvasHintExtra' }, t('canvasHint'))) : null,
        ),
        audioError && deck ? h('div', { className: 'dlc-ttsAlert', role: 'alert' },
          h('div', { className: 'dlc-ttsAlertText' },
            h('strong', null, t('ttsAlertTitle')),
            h('p', null, audioError),
          ),
          h('div', { className: 'dlc-ttsAlertActions' },
            h('button', { className: 'dlc-ttsAlertButton', type: 'button', onClick: () => playIndex(index, true) }, t('ttsRetry')),
            h('button', { className: 'dlc-ttsAlertButton', type: 'button', onClick: () => setShowSettings(true) }, t('ttsOpenSettings')),
          ),
        ) : null,
        deck && slide ? h('footer', { className: 'dlc-dock' },
          h('div', { className: 'dlc-dockInner' },
            h('div', { className: 'dlc-segments' }, ...deck.slides.map((item, itemIndex) => h('button', {
              key: item.id, type: 'button', className: `${itemIndex === index ? 'is-active' : ''} ${itemIndex < index ? 'is-done' : ''}`,
              onClick: () => goTo(itemIndex),
              'aria-label': t('slideOf', { index: itemIndex + 1, total }),
            }))),
            h('div', { className: 'dlc-dockRow' },
              h('div', { className: 'dlc-dockControls' },
                h('button', { className: 'dlc-dockButton', type: 'button', onClick: () => go(-1), disabled: index === 0, 'aria-label': t('prev') }, h(Icon, { name: 'prev', size: 16 })),
                h('button', { className: 'dlc-dockPlay', type: 'button', onClick: toggle, disabled: busy, 'aria-label': playing ? t('pause') : t('play') }, busy ? h('span', { className: 'dlc-spinner' }) : h(Icon, { name: playing ? 'pause' : ended ? 'refresh' : 'play', size: 18 })),
                h('button', { className: 'dlc-dockButton', type: 'button', onClick: () => go(1), disabled: index === total - 1 || blockedByPractice, 'aria-label': t('next') }, h(Icon, { name: 'next', size: 16 })),
              ),
              h('div', { className: 'dlc-dockText' },
                h('span', { className: 'dlc-dockKicker' }, blockedByPractice ? t('practiceLocked') : busy ? t('currentSlide') : ended ? t('finishedSlide') : t('currentSlide')),
                h('strong', null, slide.kicker || slide.title),
                h('p', null, slide.narration),
              ),
              h('div', { className: 'dlc-dockMeta' },
                h('span', null, `${index + 1} / ${total}`),
                h('small', null, formatSeconds(slide.estimatedSeconds)),
              ),
            ),
          ),
        ) : null,
        h('audio', {
          ref: audio, className: 'dlc-audio', preload: 'auto',
          onPlay: () => { setPlaying(true); setEnded(false); },
          onPause: () => setPlaying(false),
          onEnded: () => { setPlaying(false); setEnded(true); },
          onError: () => setAudioError((old) => old || t('ttsFailed')),
        }),
        showSettings ? h(SpeechSettings, {
          t,
          onClose: () => setShowSettings(false),
          onSaved: (next) => setConfig(next),
        }) : null,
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
      const [lectureOpen, setLectureOpen] = React.useState(false);
      React.useEffect(() => { setSelectedStage(data?.current?.stageId || null); }, [data?.subject, data?.current?.stageId]);
      React.useEffect(() => { if (!data?.current) setLectureOpen(false); }, [data?.current?.lesson?.id]);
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
      const openChatPanel = React.useCallback(() => {
        const layout = ctx.get('layout');
        if (typeof layout?.selectPanel === 'function') layout.selectPanel(null);
      }, [ctx]);
      const current = data?.current?.lesson;
      const continuePrompt = current
        ? t('continuePrompt', { subject: data.subject, id: current.id, title: current.title })
        : null;
      const openSession = React.useCallback(() => openChat(continuePrompt), [openChat, continuePrompt]);
      const createPlan = React.useCallback(() => openChat(t('createPrompt')), [openChat, t]);
      const generateLecture = React.useCallback(() => {
        if (!current) return;
        openChat(t('lecturePrompt', { subject: data.subject, id: current.id, title: current.title }));
      }, [current, data?.subject, openChat, t]);
      const closePlan = React.useCallback(() => setShowPlan(false), []);
      const refreshError = data?.plan && (error || data.error) ? (error || data.error) : null;
      return h('div', { className: 'dlc-panel', 'data-panel': PANEL_ID },
        !lectureOpen ? h('header', { className: 'dlc-topbar' },
          h('div', { className: 'dlc-heading' },
            h('div', { className: 'dlc-mark' }, h(Icon, { name: 'book', size: 21 })),
            h('div', null, h('div', { className: 'dlc-titleRow' }, h('h1', null, t('title')), h('span', { className: 'dlc-readonly' }, t('readOnly'))), h('p', null, t('subtitle'))),
          ),
          h('div', { className: 'dlc-topActions' },
            data && data.subjects.length && !lectureOpen ? h('select', {
              className: 'dlc-subject', value: data.subject || '', onChange: (event) => load(event.target.value), 'aria-label': t('studyData'),
            }, ...data.subjects.map((item) => h('option', { key: item.subject, value: item.subject }, `${item.subject} · ${item.title}`))) : null,
            !lectureOpen && current ? h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: () => setLectureOpen(true) }, h(Icon, { name: 'play', size: 15 }), t('lecture')) : null,
            !lectureOpen ? h('button', { className: 'dlc-button dlc-secondary dlc-refresh', type: 'button', onClick: () => load(data?.subject), disabled: loading }, h(Icon, { name: 'refresh', size: 15 }), t('refresh')) : null,
          ),
        ) : null,
        h('main', { className: `dlc-content ${lectureOpen ? 'dlc-contentLecture' : ''}` },
          lectureOpen ? h(LectureView, { data, t, onBack: () => setLectureOpen(false), onGenerate: generateLecture, onChat: openChatPanel }) : h(React.Fragment, null,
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
.dlc-contentLecture{padding:0;overflow:hidden;background:#0b0e15}
.dlc-lecture{position:relative;height:100%;min-height:0;display:flex;flex-direction:column;background:radial-gradient(circle at 50% 0%,rgba(87,116,255,.12),transparent 46%),#0b0e15;color:#e9eef8;overflow:hidden}
.dlc-lectureHead{flex:none;height:64px;padding:0 22px;display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:1px solid rgba(255,255,255,.07);background:rgba(11,14,21,.72)}
.dlc-lectureTitle{display:flex;align-items:center;gap:12px;min-width:0}.dlc-lectureTitle h1{margin:1px 0 0;font-size:15px;line-height:20px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dlc-lectureBack,.dlc-lectureIcon{flex:none;width:34px;height:34px;border:1px solid rgba(255,255,255,.09);border-radius:9px;background:rgba(255,255,255,.035);color:#c4cde0;display:grid;place-items:center}.dlc-lectureBack:hover,.dlc-lectureIcon:hover{background:rgba(255,255,255,.08);color:#fff}
.dlc-lectureActions{display:flex;align-items:center;gap:8px;min-width:0}.dlc-lectureMeta{font-size:10px;color:#8994a9;white-space:nowrap}
.dlc-voicePill{height:32px;display:inline-flex;align-items:center;gap:6px;padding:0 10px;border:1px solid rgba(255,255,255,.09);border-radius:999px;background:rgba(255,255,255,.035);color:#d9e2f3;font-size:11px;white-space:nowrap}.dlc-voicePill:hover{background:rgba(255,255,255,.08)}
.dlc-lectureCanvas{position:relative;flex:1;min-height:0;overflow:hidden;cursor:grab;background-image:radial-gradient(circle at 1px 1px,rgba(255,255,255,.09) 1px,transparent 0);background-size:24px 24px}.dlc-lectureCanvas:active{cursor:grabbing}
.dlc-canvasDeck{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;transform-origin:center;will-change:transform}
.dlc-slide{position:absolute;width:min(760px,calc(100% - 112px));max-height:calc(100% - 34px);transition:transform .32s cubic-bezier(.2,.7,.3,1),opacity .28s;will-change:transform}
.dlc-slide.is-prev{transform:translateX(-57%) scale(.78);opacity:.2;filter:blur(.4px);cursor:pointer}.dlc-slide.is-next{transform:translateX(57%) scale(.78);opacity:.2;filter:blur(.4px);cursor:pointer}.dlc-slide.is-current{transform:none;opacity:1;z-index:2}.dlc-slide.is-prev:hover,.dlc-slide.is-next:hover{opacity:.34}
.dlc-slideCard{max-height:calc(100vh - 290px);overflow:auto;padding:29px 33px 31px;border:1px solid rgba(255,255,255,.1);border-radius:20px;background:linear-gradient(145deg,rgba(26,34,51,.98),rgba(16,21,32,.98));box-shadow:0 30px 80px rgba(0,0,0,.45),inset 0 1px rgba(255,255,255,.04);scrollbar-width:thin}
.dlc-slideTop{display:flex;align-items:center;justify-content:space-between;gap:12px}.dlc-slideKicker{color:#8fa8ff;font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase}.dlc-slideTime{font-size:10px;color:#7f8aa0;font-variant-numeric:tabular-nums}
.dlc-slide h2{margin:10px 0 15px;font-size:29px;line-height:37px;letter-spacing:-.5px;font-weight:680;color:#f4f7ff}.dlc-slideBody p{margin:0 0 12px;color:#b9c4d8;font-size:14px;line-height:24px}.dlc-slideBody p:last-child{margin-bottom:0}
.dlc-slideBullets{margin:16px 0 0;padding:0;list-style:none;display:grid;gap:8px}.dlc-slideBullets li{position:relative;padding-left:18px;color:#cbd5e6;font-size:13px;line-height:21px}.dlc-slideBullets li:before{content:'';position:absolute;left:2px;top:8px;width:6px;height:6px;border-radius:50%;background:#7f9dff;box-shadow:0 0 0 3px rgba(127,157,255,.12)}
.dlc-slideCode{margin:17px 0 0;padding:15px 17px;border:1px solid rgba(127,157,255,.19);border-radius:10px;background:#080b12;color:#dce6fa;font:12px/1.75 ui-monospace,SFMono-Regular,Consolas,monospace;white-space:pre-wrap;overflow:auto;max-height:230px}
.dlc-practice{margin-top:20px;padding:17px 18px 18px;border:1px solid rgba(127,157,255,.22);border-radius:14px;background:rgba(127,157,255,.055)}
.dlc-practiceHead{display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap}.dlc-practiceHint{color:#74839f;font-size:9px;line-height:14px}
.dlc-practiceQ{margin:11px 0 0;color:#eef3ff;font-size:14px;line-height:22px;font-weight:600}
.dlc-practiceOptions{display:grid;gap:8px;margin-top:13px}
.dlc-practiceOption{display:flex;align-items:center;gap:10px;width:100%;padding:10px 12px;border:1px solid rgba(255,255,255,.1);border-radius:9px;background:rgba(255,255,255,.025);color:#cbd6ea;font-size:12px;line-height:18px;text-align:left;transition:border-color .16s,background .16s}
.dlc-practiceOption:hover:not(:disabled){border-color:rgba(127,157,255,.5);background:rgba(127,157,255,.08)}
.dlc-practiceOption:disabled{opacity:1;cursor:default}.dlc-practiceOption.is-chosen{border-color:#7f9dff;background:rgba(127,157,255,.13);color:#f3f7ff}
.dlc-practiceOption.is-correct{border-color:#5fd4a0;background:rgba(95,212,160,.12);color:#dcfff2}
.dlc-practiceOption.is-wrong{border-color:#ff907e;background:rgba(255,144,126,.11);color:#ffe2dc}
.dlc-practiceDot{flex:none;width:14px;height:14px;border:1px solid rgba(255,255,255,.26);border-radius:50%;display:grid;place-items:center}.is-chosen .dlc-practiceDot{border-color:#9db1ff}.is-chosen .dlc-practiceDot:after{content:'';width:6px;height:6px;border-radius:50%;background:#9db1ff}.is-correct .dlc-practiceDot{border-color:#5fd4a0}.is-correct .dlc-practiceDot:after{background:#5fd4a0}.is-wrong .dlc-practiceDot{border-color:#ff907e}.is-wrong .dlc-practiceDot:after{background:#ff907e}
.dlc-practiceActions{display:flex;align-items:center;gap:9px;margin-top:13px;flex-wrap:wrap}
.dlc-practiceResult{margin-top:14px;padding-top:13px;border-top:1px solid rgba(255,255,255,.08)}.dlc-practiceResult strong{display:block;font-size:12px}.dlc-practiceResult strong.is-correct{color:#5fd4a0}.dlc-practiceResult strong.is-wrong{color:#ff907e}.dlc-practiceResult strong.is-skipped{color:#f3c56b}
.dlc-practiceAnswer{margin:6px 0 0;color:#f3c56b;font-size:11px;line-height:17px}.dlc-practiceExplanation{margin:7px 0 0;color:#aab6ca;font-size:11px;line-height:18px}.dlc-practiceExplanation b{color:#dbe5f7;font-weight:600}
.dlc-canvasHint{position:absolute;left:0;right:0;bottom:8px;display:flex;justify-content:center;gap:18px;flex-wrap:wrap;text-align:center;color:#71809c;font-size:10px;pointer-events:none}.dlc-canvasHintExtra{color:#52617a}
.dlc-dock{flex:none;padding:0 24px 16px;background:linear-gradient(180deg,transparent,rgba(5,8,13,.9) 32%)}
.dlc-dockInner{max-width:930px;margin:0 auto;padding:11px 16px 12px;border:1px solid rgba(255,255,255,.1);border-radius:16px;background:rgba(18,24,36,.94);box-shadow:0 18px 48px rgba(0,0,0,.4),inset 0 1px rgba(255,255,255,.04)}
.dlc-segments{display:flex;gap:5px}.dlc-segments button{flex:1;height:4px;padding:0;border:0;border-radius:4px;background:rgba(255,255,255,.11);overflow:hidden}.dlc-segments button:hover{background:rgba(255,255,255,.22)}.dlc-segments button.is-done{background:#5fd4a0}.dlc-segments button.is-active{background:#7f9dff;box-shadow:0 0 9px rgba(127,157,255,.65)}
.dlc-dockRow{display:flex;align-items:center;gap:14px;margin-top:10px}.dlc-dockControls{flex:none;display:flex;align-items:center;gap:5px}.dlc-dockButton{width:34px;height:34px;border:0;border-radius:9px;background:transparent;color:#b9c4d8;display:grid;place-items:center}.dlc-dockButton:hover:not(:disabled){background:rgba(255,255,255,.08);color:#fff}.dlc-dockPlay{width:42px;height:42px;border:0;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#7f9dff,#b49bff);color:#0b1020}.dlc-dockPlay:hover:not(:disabled){filter:brightness(1.08)}.dlc-dockPlay .dlc-spinner{width:16px;height:16px;border-color:rgba(11,16,32,.3);border-top-color:#0b1020}
.dlc-dockText{flex:1;min-width:0}.dlc-dockKicker{display:block;color:#8491a8;font-size:9px;letter-spacing:.06em}.dlc-dockText strong{display:block;margin-top:1px;font-size:12px;line-height:18px;color:#e9eef8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dlc-dockText p{margin:2px 0 0;color:#8f9bb0;font-size:10px;line-height:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dlc-dockMeta{flex:none;text-align:right;color:#aeb9cc;font-size:11px;font-variant-numeric:tabular-nums}.dlc-dockMeta small{display:block;color:#748198;font-size:9px}
.dlc-lectureLoading{height:100%;display:flex;align-items:center;justify-content:center;gap:10px;color:#9ba7bd;font-size:13px}
.dlc-lectureEmpty{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);width:min(520px,calc(100% - 64px));text-align:center;padding:34px;border:1px solid rgba(255,255,255,.08);border-radius:18px;background:rgba(17,23,34,.78);backdrop-filter:blur(10px)}.dlc-lectureEmpty .dlc-emptyIcon{background:rgba(127,157,255,.1);color:#8fa8ff}.dlc-lectureEmpty h1{font-size:21px;margin:0 0 9px;color:#f1f5ff}.dlc-lectureEmpty p{color:#99a5ba;font-size:12px;line-height:20px;margin:0 0 19px}.dlc-lectureEmpty .dlc-button{color:#0b1020;background:#9db1ff;border-color:#9db1ff}.dlc-lectureEmpty .dlc-button:hover{filter:brightness(1.06)}
.dlc-lecture .dlc-button.dlc-secondary{color:#d9e3f5;background:rgba(255,255,255,.055);border-color:rgba(255,255,255,.14)}.dlc-lecture .dlc-button.dlc-secondary:hover:not(:disabled){background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.22)}
.dlc-lecture .dlc-button.dlc-primary{background:linear-gradient(135deg,#7f9dff,#b49bff);border-color:transparent;color:#0b1020}.dlc-lecture .dlc-button.dlc-primary:hover:not(:disabled){filter:brightness(1.07)}
.dlc-lectureFoot{color:#6f7c93!important;font-size:10px!important;margin:15px 0 0!important}
.dlc-generation{position:absolute;left:50%;top:47%;transform:translate(-50%,-50%);width:min(540px,calc(100% - 64px));z-index:10}
.dlc-generationCard{padding:30px 32px;border:1px solid rgba(127,157,255,.24);border-radius:18px;background:rgba(17,23,34,.9);backdrop-filter:blur(12px);box-shadow:0 28px 70px rgba(0,0,0,.45);text-align:left}
.dlc-generationKicker{display:block;color:#8fa8ff;font-size:9px;letter-spacing:.16em}
.dlc-generationCard h1{margin:10px 0 8px;color:#f1f5ff;font-size:23px}
.dlc-generationLead{margin:0 0 18px;color:#aab6ca;font-size:12px;line-height:20px}
.dlc-progressTrack{position:relative;height:6px;border-radius:6px;background:rgba(255,255,255,.09);overflow:hidden}
.dlc-progressFill{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#7f9dff,#b49bff);transition:width .35s ease}
.dlc-progressTrack.is-indeterminate .dlc-progressFill{position:absolute;width:38%!important;animation:dlc-progress 1.25s ease-in-out infinite}
@keyframes dlc-progress{0%{left:-40%}100%{left:100%}}
.dlc-generationMeta{display:flex;justify-content:space-between;gap:12px;margin-top:9px;color:#7f8ba3;font-size:10px;font-variant-numeric:tabular-nums}
.dlc-generationHint{margin:16px 0 0;color:#71809c;font-size:10px;line-height:16px}
.dlc-generationCard .dlc-emptyActions{justify-content:flex-start;margin-top:14px}
.dlc-generationCard.is-error{border-color:rgba(255,144,126,.4)}.dlc-generationCard.is-error .dlc-generationKicker{color:#ff907e}
.dlc-generationCard.is-warn{border-color:rgba(243,197,107,.35)}.dlc-generationCard.is-warn .dlc-generationKicker{color:#f3c56b}
.dlc-emptyActions{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:2px}
.dlc-lectureEmpty.is-error h1{color:#ffb3a7}.dlc-lectureEmpty.is-error .dlc-emptyIcon{background:rgba(255,144,126,.1);color:#ff907e}
.dlc-ttsAlert{flex:none;max-width:930px;width:calc(100% - 48px);margin:0 auto 8px;padding:9px 12px;display:flex;align-items:center;gap:12px;border:1px solid rgba(255,144,126,.3);border-radius:12px;background:rgba(46,18,20,.92)}
.dlc-ttsAlertText{flex:1;min-width:0}.dlc-ttsAlertText strong{display:block;color:#ffb3a7;font-size:11px}.dlc-ttsAlertText p{margin:2px 0 0;max-height:30px;overflow:auto;color:#d8a79f;font-size:10px;line-height:15px}
.dlc-ttsAlertActions{flex:none;display:flex;gap:6px}.dlc-ttsAlertButton{padding:5px 8px;border:1px solid rgba(255,144,126,.3);border-radius:7px;background:rgba(255,144,126,.08);color:#ffc0b5;font-size:10px}
.dlc-audio{display:none}
.dlc-ttsBackdrop{position:absolute;inset:0;z-index:40;display:grid;place-items:center;padding:26px;background:rgba(4,7,12,.68);backdrop-filter:blur(4px)}
.dlc-ttsDialog{width:min(560px,100%);max-height:100%;display:flex;flex-direction:column;border:1px solid rgba(255,255,255,.12);border-radius:18px;background:#131924;color:#e9eef8;box-shadow:0 28px 80px rgba(0,0,0,.55);overflow:hidden}
.dlc-ttsDialog>header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 22px;border-bottom:1px solid rgba(255,255,255,.08)}.dlc-ttsDialog h2{margin:3px 0 0;font-size:18px}.dlc-ttsClose{width:32px;height:32px;border:0;border-radius:8px;background:transparent;color:#9aa6bb;display:grid;place-items:center}.dlc-ttsClose:hover{background:rgba(255,255,255,.08);color:#fff}
.dlc-ttsBody{padding:18px 22px;overflow:auto;display:grid;gap:14px}.dlc-ttsBody label{display:grid;gap:6px;font-size:11px;color:#9aa6bb}.dlc-ttsBody input,.dlc-ttsBody select{height:37px;padding:0 11px;border:1px solid rgba(255,255,255,.12);border-radius:9px;background:#0c111a;color:#edf2fb;font-size:12px;outline:none}.dlc-ttsBody select{appearance:none;background-image:linear-gradient(45deg,transparent 50%,#8f9bb2 50%),linear-gradient(135deg,#8f9bb2 50%,transparent 50%);background-position:calc(100% - 17px) 16px,calc(100% - 12px) 16px;background-size:5px 5px,5px 5px;background-repeat:no-repeat;padding-right:32px}.dlc-ttsBody input:focus,.dlc-ttsBody select:focus{border-color:#7f9dff;box-shadow:0 0 0 3px rgba(127,157,255,.16)}
.dlc-ttsHint{margin:0;color:#77839a;font-size:10px;line-height:16px}.dlc-ttsError{margin:0;padding:9px 11px;border-radius:8px;background:rgba(255,144,126,.1);color:#ff9f8e;font-size:11px;line-height:17px}
.dlc-ttsDialog>footer{display:flex;justify-content:flex-end;gap:9px;padding:14px 22px;border-top:1px solid rgba(255,255,255,.08)}
@media(max-width:900px){.dlc-slide{width:calc(100% - 60px)}.dlc-slide.is-prev{transform:translateX(-72%) scale(.74)}.dlc-slide.is-next{transform:translateX(72%) scale(.74)}.dlc-dockRow{gap:9px}.dlc-dockMeta{display:none}.dlc-lectureMeta{display:none}}
@media(max-width:640px){.dlc-lectureHead{padding:0 12px}.dlc-lectureTitle h1{font-size:13px}.dlc-slideCard{padding:22px}.dlc-slide h2{font-size:23px;line-height:30px}.dlc-dock{padding:0 10px 10px}.dlc-lectureEmpty{padding:26px}.dlc-voicePill{display:none}}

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
