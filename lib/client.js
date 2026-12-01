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
    const KNOWLEDGE_ROUTE = '/dsh-learning-coach/api/knowledge';
    const LECTURE_ROUTE = '/dsh-learning-coach/api/lecture';
    const PROGRESS_ROUTE = '/dsh-learning-coach/api/lecture/progress';
    const GENERATE_ROUTE = '/dsh-learning-coach/api/lecture/generate';
    const MODEL_ROUTE = '/dsh-learning-coach/api/lecture/model';
    const ASK_ROUTE = '/dsh-learning-coach/api/lecture/ask';
    const TTS_ROUTE = '/dsh-learning-coach/api/tts';
    const TTS_STREAM_ROUTE = '/dsh-learning-coach/api/tts/stream';
    const TTS_CONFIG_ROUTE = '/dsh-learning-coach/api/tts/config';
    const DATA_DIR_ROUTE = '/dsh-learning-coach/api/settings/data-dir';
    const DATA_DIR_TIMEOUT_MS = 20000;

    // Saving dataDir restarts the plugin, and the webServer can swallow the
    // request without ever resolving or rejecting it. Every data-dir call
    // carries a deadline so the settings form always unlocks again.
    async function requestDataDir(fetchImpl, { method = 'GET', body, timeoutMs = DATA_DIR_TIMEOUT_MS } = {}) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        return await fetchImpl(DATA_DIR_ROUTE, {
          method,
          headers: { 'content-type': 'application/json', accept: 'application/json' },
          credentials: 'same-origin',
          body: body === undefined ? undefined : JSON.stringify(body),
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timer);
      }
    }
    // A missed route, a proxy error page or a request killed mid-flight hands
    // back a body that is not JSON. Calling response.json() directly turned
    // that into "Failed to execute 'json' on 'Response'", which told the
    // learner nothing. Read the text first and only then parse.
    async function readJsonResponse(response, fallbackMessage) {
      let raw = '';
      try {
        raw = await response.text();
      } catch {
        raw = '';
      }
      if (raw.trim() === '') {
        const status = response.status ? `（HTTP ${response.status}）` : '';
        throw new Error(`${fallbackMessage}${status}`);
      }
      try {
        return JSON.parse(raw);
      } catch {
        const status = response.status ? `（HTTP ${response.status}）` : '';
        const hint = raw.slice(0, 120).replace(/</g, '＜').trim();
        throw new Error(`${fallbackMessage}${status}${hint ? `：${hint}` : ''}`);
      }
    }

    const TTS_SAMPLE_RATE = 24000;

    const zh = {
      nav: '学习面板', title: '学习面板', subtitle: '看清进度，也知道下一步', refresh: '刷新',
      lecture: '讲义', lectureTitle: 'AI 发声讲义', back: '返回面板', lectureLoading: '正在读取讲义…',
      noLecture: '这一节还没有讲义', noLectureDesc: '让教练把这一节做成可播放的分镜：一页一个学习点，画布显示口播稿，耳机里听同一段讲解。',
      generateLecture: '生成讲义', lecturePrompt: '请为 {subject} 的 {id}「{title}」生成一份 AI 发声讲义：一页一个学习点，narration 既是画布上的主文本也是口播稿，要写成完整可读的讲解；普通页面不要用 steps。开始和每写完一页时调用 learn_lecture_progress 更新进度，保存用 learn_lecture_save；如果中途失败，先用 learn_lecture_progress 报错再说明原因。',
      slideOf: '第 {index}/{total} 页', lectureMinutes: '约 {count} 分钟', lectureTotalPages: '共 {count} 页', lectureReady: '待开始', lecturePaused: '已暂停', prev: '上一页', next: '下一步', play: '播放', pause: '暂停',
      replay: '重播', voice: '音色', currentSlide: '正在讲', finishedSlide: '这一页讲完了，继续往下讲',
      voiceHint: '留空使用小米默认音色 mimo_default（由集群决定实际音色）；也可以填文档里的 Voice ID，例如 冰糖、Mia。',
      voicePlaceholder: 'mimo_default（默认）', voiceAuto: '小米默认',
      ttsKeyMissing: '先配置小米 MiMo 的 API Key，才能发声。', ttsFailed: '朗读失败', ttsRetry: '重试',
      ttsStalled: '语音流中断了，已停止播放；点播放可以从这里重试。',
      ttsAlertTitle: '语音接口报错',
      lectureProgressTitle: '正在生成讲义', lectureProgressWait: '已发送生成请求，等待教练开始…',
      lectureProgressPlanning: '正在拆解学习点…', lectureProgressWriting: '正在写第 {done}/{total} 页',
      lectureProgressSaving: '正在保存讲义…', lectureProgressPages: '{done}/{total} 页', lectureProgressElapsed: '已用 {seconds} 秒',
      lectureProgressDone: '讲义已生成', lectureProgressFailed: '讲义生成失败', lectureProgressStalled: '生成进度停住了', lectureProgressTimeout: '已经等了 {seconds} 秒，仍没有收到新进度，可能出错了；去对话里看具体报错。',
      lectureProgressRetry: '重新生成', goChat: '去对话查看', retryRead: '重新读取', openLecture: '打开讲义',
      lectureStartFailed: '无法开始生成', lectureSendFailed: '生成会话没有建立，请重试', lectureWorkspaceMissing: '找不到当前工作区，请从会话里重新打开学习面板',
      lectureProgressHint: '生成就在面板里进行，不会跳到别的会话；你可以在这里看进度。',
      boardStart: '开始讲课', boardHint: '拖动浏览 · 滚轮缩放 · 双击恢复跟随', boardExport: '导出 JPG',
      lectureModelHint: '生成讲义用这个模型；选择保存在本机，不包含密钥。',
      lectureModelProvider: '服务商', lectureModelName: '模型', lectureModelReasoning: '推理强度',
      lectureModelReasoningDefault: '默认（由模型决定）', lectureModelReasoningHint: '生成讲义通常用中或高；强度越高，生成越慢。',
      lectureModelEmpty: '还没有可用模型。先在 DSH 设置里配置模型服务商和 API Key。',
      lectureModelNoReasoning: '这个模型不支持调节推理强度。', lectureModelNeedPick: '未选择',
      lectureModelLoadFailed: '读取模型列表失败', lectureModelSave: '保存模型', lectureModelSaving: '保存中…',
      lectureModelDefaultTag: 'DSH 默认', lectureModelNotConfigured: '还没固定讲义模型，当前会尝试 DSH 默认模型。',
      lectureModelProviderErrors: '下面这些服务商没读到模型；先检查它们的 API Key 或网络：',
      boardManual: '手动浏览', boardFollow: '恢复自动跟随',
      boardExporting: '正在导出…', boardPage: '第 {index}/{total} 页', boardReset: '回到当前',
      boardReplay: '重播本节', boardQuestion: '先答完这道题，再继续。', boardAnswer: '你的答案', boardFocus: '重点',
      boardCorrect: '答对了，继续往下讲。', boardWrong: '这次不对，看看解释再继续。', boardSkipped: '先跳过，继续讲。',
      boardContinue: '继续讲', boardDone: '这一节讲完了', boardDoneHint: '可以回到面板，或从头再听一遍。',
      askOpen: '举手提问', askTitle: '课堂答疑', askKicker: '课已暂停', askKickerReady: '随时提问',
      askHint: '课已经暂停在当前页。问卡住的地方，回答会显示在这个小窗里。', askHintReady: '可以随时提问，回答会显示在这个小窗里。',
      askPlaceholder: '例如：computed 和 watch 到底该怎么选？',
      askSend: '请老师回答', askSending: '正在整理回答…', askEmpty: '先写下一个具体问题。',
      askFailed: '这次没能解答', askRetry: '再试一次', askAgain: '再问一句',
      askContinue: '继续听课', askClose: '收起答疑', askBoardReady: '回答在下面；课还停在刚才那句。',
      askGrounded: '围绕当前页回答', askYou: '你问',
      askHistory: '历史 {count}', askHistoryHint: '本次课堂问过的问题，点一条可以回看。', askHistoryPage: '第 {page} 页',
      boardAudioUnavailable: '语音接口暂时不可用，先用文字模式继续。', boardTtsWaiting: '正在准备这一段的语音…',
      boardNoVoice: '无语音', boardTextMode: '文字模式', boardGenerated: '讲义已生成，点开始讲课。',
      apiKey: 'API Key', apiKeySaved: '已保存，留空则不修改', apiKeyPlaceholder: 'sk-… 或 tp-…',
      baseURL: 'Base URL', baseURLHint: '留空自动选择小米官方地址；tp- 开头的 Key 会走 token-plan 地址。',
      save: '保存', saving: '保存中…', saved: '已保存', settingsHint: 'Key 只保存在本机学习目录，浏览器只显示掩码。',
      settingsNav: '学习面板设置', settingsTitle: '学习面板设置',
      settingsIntro: '这里配置学习数据的存放位置，以及生成讲义需要的模型和语音。学习计划、进度和错题仍由学习教练管理。',
      settingsModelTitle: '讲义模型', settingsModelDesc: '只用在两处：生成讲义和课堂举手答疑；不选则跟随 DSH 会话当前选择的默认模型。学习路线的制定和主对话不走这里，用的是 DSH 会话里选的那个模型。',
      settingsVoiceTitle: '小米 MiMo 语音', settingsVoiceDesc: '播放讲义时使用；没有配置 Key 时先以文字模式阅读。',
      settingsVoiceCurrent: '当前音色：{voice}',
      settingsDataTitle: '学习数据位置', settingsDataDesc: '计划、进度、错题和讲义都保存在这个目录。',
      settingsDataCurrent: '当前目录', settingsDataDefaultTag: '默认', settingsDataSubjects: '{count} 个科目', settingsDataEmpty: '还没有学习数据',
      settingsDataInput: '新的位置', settingsDataPlaceholder: '例如 D:/study/learning',
      settingsDataHint: '更改时会把现有数据复制到新位置，旧目录保留不删；.tts-cache 语音缓存会重新生成。',
      settingsDataChoose: '迁移并切换', settingsDataReset: '恢复默认位置', settingsDataCancel: '取消',
      settingsDataBusy: '正在复制并切换，插件会重启…', settingsDataSwitched: '已切换，正在使用新的学习数据位置。',
      settingsDataReloadTimeout: '已保存，但面板没有及时重新载入；刷新页面确认新位置。',
      settingsDataTargetHasData: '这个目录已有学习数据（{count} 个科目）。切换过去会使用那里的计划，不会覆盖它。',
      settingsDataAdopt: '使用这个目录', settingsDataNonEmpty: '这个目录不是空的，但里面没有学习计划。请换一个空目录。',
      settingsDataSame: '已经在这个位置。', settingsDataUnavailable: '当前运行方式不允许从面板改数据位置；请编辑 profile 配置里的 dataDir。',
      settingsDataRequired: '请填写一个目录路径。', settingsDataFailed: '切换失败', settingsDataCopiedOnly: '数据已复制，但设置没有保存成功。',
      settingsLocalOnly: '这些设置只保存在当前学习目录，不会写入学习计划，也不会上传。',
      lectureEmptyHint: '生成后回到这里，就能一页页播放。', lectureError: '讲义读取失败',
      listenHint: '点播放，听这一页；讲完自动进入下一节，随时可以暂停。', canvasHint: '拖动平移 · 滚轮缩放 · 双击复位',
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
      sessionStartFailed: '打开会话失败，请稍后重试；也可以从对话列表手动新建会话。',
      selfTest: '自测通过', selfTestFailed: '自测未通过', verify: '验收通过', verifyFailed: '验收未通过',
      lessonComplete: '完成 {id} · {title}', lessonSkip: '跳过 {id} · {title}', planSet: '计划更新 · revision {revision}',
      pointLearned: '学习点已记录', extension: '新增课程拓展', mistake: '记录了一条错题', blocker: '记录了一个卡点',
      idea: '记录了一个想法', note: '学习笔记', logFallback: '学习记录',
      studyData: '学习数据', unknownSubject: '未知科目', lessonCount: '{done}/{total} 节',
      viewPanel: '面板', viewMap: '知识地图', knowledgeTitle: '知识地图',
      knowledgeIntro: '每一列是一个阶段，每一节展开成学习点。点开节点，看它从哪里来、有没有证据。',
      knowledgeLoading: '正在读取知识地图…', knowledgeError: '知识地图读取失败', knowledgeEmpty: '还没有可绘制的知识地图。',
      mapPoints: '学习点', mapLearned: '已学', mapVerified: '已验证', mapNeedsWork: '待巩固',
      mapHint: '节点是学习点；连线表示顺序。灰色是还没学，绿色是已学，蓝色是已验收。',
      mapDetail: '节点详情', mapDetailHint: '点一个学习点，看它的状态、证据和所属小节。',
      mapPointOf: '{id} · 学习点 {index}/{total}', mapLessonNode: '小节', mapNoPoints: '本节暂无学习点', mapLessons: '小节', mapMissingPoints: '还有 {count} 节没有拆分学习点，地图只展开已有的点；可以让教练补齐后再看。',
      mapGoLesson: '去这一节', mapEvidence: '证据', mapVerifyEvidence: '验收：{result}', mapSelfTestEvidence: '自测：{result}',
      mapPassed: '通过', mapFailed: '未通过', mapNoEvidence: '还没有验收或自测记录。', mapStaleEvidence: '旧验收记录已失效',
      baseline: '起点', baselineMissing: '还没有探测起点', baselineSkipped: '已跳过探测', baselineHeld: '已会', baselineGaps: '待补',
      probeCta: '先探测起点', probeHint: '用 3-5 个问题定起点，再按这个起点讲。',
      probePrompt: '我要开始学习 {subject}。先帮我用 3-5 个问题探测一下当前起点，不要直接讲解。',
      lessonPrompt: '我要学习 {subject} 的 {id}「{title}」。请按学习计划从这一节开始。',
      probeLog: '记录了起点探测',
    };
    const en = {
      nav: 'Learning', title: 'Learning panel', subtitle: 'Know your progress and your next step', refresh: 'Refresh',
      lecture: 'Lecture', lectureTitle: 'Narrated lecture', back: 'Back to panel', lectureLoading: 'Reading the lecture…',
      noLecture: 'This lesson has no lecture yet', noLectureDesc: 'Ask the coach to turn this lesson into playable slides: one learning point per page; the same narration is shown on the board and spoken aloud.',
      generateLecture: 'Generate lecture', lecturePrompt: 'Please generate a narrated lecture for {subject}, lesson {id} “{title}”: one learning point per slide. The narration is both the board text and the spoken script, so write it as a complete, readable explanation. Do not use steps for ordinary pages. Call learn_lecture_progress when you start and after each page, then save with learn_lecture_save. If generation fails, report the error with learn_lecture_progress before explaining it.',
      slideOf: 'Slide {index}/{total}', lectureMinutes: '{count} min', lectureTotalPages: '{count} pages', lectureReady: 'Ready', lecturePaused: 'Paused', prev: 'Previous', next: 'Next', play: 'Play', pause: 'Pause',
      replay: 'Replay', voice: 'Voice', currentSlide: 'Now speaking', finishedSlide: 'This slide finished; the lecture continues',
      voiceHint: 'Leave empty to use Xiaomi’s mimo_default (the actual preset depends on the cluster); or enter a documented Voice ID such as 冰糖 or Mia.',
      voicePlaceholder: 'mimo_default (default)', voiceAuto: 'Xiaomi default',
      ttsKeyMissing: 'Add a Xiaomi MiMo API key before playing audio.', ttsFailed: 'Speech failed', ttsRetry: 'Retry',
      ttsStalled: 'The speech stream stalled, so playback stopped. Press Play to retry from here.',
      ttsAlertTitle: 'Speech endpoint error',
      lectureProgressTitle: 'Generating the lecture', lectureProgressWait: 'Request sent; waiting for the coach to start…',
      lectureProgressPlanning: 'Breaking down the learning points…', lectureProgressWriting: 'Writing page {done}/{total}',
      lectureProgressSaving: 'Saving the lecture…', lectureProgressPages: '{done}/{total} pages', lectureProgressElapsed: '{seconds}s elapsed',
      lectureProgressDone: 'Lecture generated', lectureProgressFailed: 'Lecture generation failed', lectureProgressStalled: 'Generation stalled', lectureProgressTimeout: 'Waited {seconds}s with no new progress; it may have failed. Check the chat for the exact error.',
      lectureProgressRetry: 'Generate again', goChat: 'Check the chat', retryRead: 'Read again', openLecture: 'Open lecture',
      lectureStartFailed: 'Could not start generation', lectureSendFailed: 'The generation session could not be created. Try again.', lectureWorkspaceMissing: 'Could not find the current workspace. Reopen the panel from a chat.',
      lectureProgressHint: 'Generation runs inside this panel; you stay here and watch the progress.',
      boardStart: 'Start the lecture', boardHint: 'Drag to explore · scroll to zoom · double-click to follow', boardExport: 'Export JPG',
      lectureModelHint: 'Lecture generation uses this model. The choice is stored locally, without credentials.',
      lectureModelProvider: 'Provider', lectureModelName: 'Model', lectureModelReasoning: 'Reasoning effort',
      lectureModelReasoningDefault: 'Default (model decides)', lectureModelReasoningHint: 'Medium or high is usually better for lectures; higher effort is slower.',
      lectureModelEmpty: 'No models are available. Configure a provider and API key in DSH settings first.',
      lectureModelNoReasoning: 'This model has no adjustable reasoning effort.', lectureModelNeedPick: 'Not selected',
      lectureModelLoadFailed: 'Could not load the model list', lectureModelSave: 'Save model', lectureModelSaving: 'Saving…',
      lectureModelDefaultTag: 'DSH default', lectureModelNotConfigured: 'No lecture model is pinned yet; the DSH default will be tried.',
      lectureModelProviderErrors: 'Could not read models from these providers; check their API key or network:',
      boardManual: 'Manual view', boardFollow: 'Resume camera follow',
      boardExporting: 'Exporting…', boardPage: 'Page {index}/{total}', boardReset: 'Back to current',
      boardReplay: 'Replay this page', boardQuestion: 'Finish this question before moving on.', boardAnswer: 'Your answer', boardFocus: 'Key idea',
      boardCorrect: 'Correct — let’s keep going.', boardWrong: 'Not quite — read the explanation, then continue.', boardSkipped: 'Skipped — let’s keep going.',
      boardContinue: 'Continue', boardDone: 'This lesson is finished', boardDoneHint: 'Go back to the panel, or replay it from the start.',
      askOpen: 'Ask a question', askTitle: 'Ask the teacher', askKicker: 'Paused', askKickerReady: 'Ask anytime',
      askHint: 'The lecture is paused here. Ask what is unclear and the answer will appear in this small window.', askHintReady: 'Ask anytime; the answer will appear in this small window.',
      askPlaceholder: 'For example: when should I use computed instead of watch?',
      askSend: 'Ask the teacher', askSending: 'Preparing the answer…', askEmpty: 'Write a specific question first.',
      askFailed: 'Could not answer this time', askRetry: 'Try again', askAgain: 'Ask another',
      askContinue: 'Continue lecture', askClose: 'Close answer', askBoardReady: 'The answer is below; the lecture is still paused here.',
      askGrounded: 'Answers stay on this page', askYou: 'You asked',
      askHistory: 'History {count}', askHistoryHint: 'Questions from this lecture. Pick one to read it again.', askHistoryPage: 'Page {page}',
      boardAudioUnavailable: 'Speech is unavailable; continuing in text mode.', boardTtsWaiting: 'Preparing the voice for this page…',
      boardNoVoice: 'No voice', boardTextMode: 'Text mode', boardGenerated: 'Lecture generated. Press Start.',
      apiKey: 'API Key', apiKeySaved: 'Saved; leave blank to keep it', apiKeyPlaceholder: 'sk-… or tp-…',
      baseURL: 'Base URL', baseURLHint: 'Leave blank for the Xiaomi default; tp- keys use the token-plan endpoint.',
      save: 'Save', saving: 'Saving…', saved: 'Saved', settingsHint: 'The key is stored only in your local learning folder; the browser sees a mask.',
      settingsNav: 'Learning panel settings', settingsTitle: 'Learning panel settings',
      settingsIntro: 'Choose where learning data lives, and configure the model and voice used by narrated lectures. Plans, progress and mistakes still belong to the learning coach.',
      settingsModelTitle: 'Lecture model', settingsModelDesc: 'Only used in two places: generating a lecture and in-class Q&A. Without a choice it follows the DSH session default model. Planning and the main chat use the model you pick in the DSH session, not this one.',
      settingsVoiceTitle: 'Xiaomi MiMo voice', settingsVoiceDesc: 'Used to narrate lectures. Without a key, lectures stay in text mode.',
      settingsVoiceCurrent: 'Current voice: {voice}',
      settingsDataTitle: 'Learning data location', settingsDataDesc: 'Plans, progress, mistakes and lectures are stored in this folder.',
      settingsDataCurrent: 'Current folder', settingsDataDefaultTag: 'Default', settingsDataSubjects: '{count} subjects', settingsDataEmpty: 'No learning data yet',
      settingsDataInput: 'New location', settingsDataPlaceholder: 'For example D:/study/learning',
      settingsDataHint: 'Changing it copies your current data to the new folder and keeps the old one. The speech cache is rebuilt on demand.',
      settingsDataChoose: 'Migrate & switch', settingsDataReset: 'Restore default', settingsDataCancel: 'Cancel',
      settingsDataBusy: 'Copying and switching; the plugin will restart…', settingsDataSwitched: 'Switched to the new learning data location.',
      settingsDataReloadTimeout: 'Saved, but the panel did not reload in time; refresh the page to confirm the new location.',
      settingsDataTargetHasData: 'This folder already contains learning data ({count} subjects). Switching will use its plans without overwriting them.',
      settingsDataAdopt: 'Use this folder', settingsDataNonEmpty: 'This folder is not empty, but it has no learning plans. Choose an empty folder.',
      settingsDataSame: 'This is already the current location.', settingsDataUnavailable: 'This runtime cannot save the location from the panel; edit dataDir in the profile configuration.',
      settingsDataRequired: 'Enter a folder path.', settingsDataFailed: 'Could not switch', settingsDataCopiedOnly: 'Data was copied, but the setting was not saved.',
      settingsLocalOnly: 'These settings stay in the current learning folder. They are not added to the plan or uploaded.',
      lectureEmptyHint: 'Come back here after generating it to play slide by slide.', lectureError: 'Could not read the lecture',
      listenHint: 'Press Play to listen; the lecture continues to the next slide and you can pause at any time.', canvasHint: 'Drag to pan · scroll to zoom · double-click to reset',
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
      sessionStartFailed: 'Could not open the session. Try again, or create one from the conversation list.',
      selfTest: 'Self-test passed', selfTestFailed: 'Self-test failed', verify: 'Acceptance passed', verifyFailed: 'Acceptance failed',
      lessonComplete: 'Completed {id} · {title}', lessonSkip: 'Skipped {id} · {title}', planSet: 'Plan updated · revision {revision}',
      pointLearned: 'Learning point recorded', extension: 'Course extension added', mistake: 'Mistake recorded', blocker: 'Blocker recorded',
      idea: 'Idea recorded', note: 'Learning note', logFallback: 'Learning activity',
      studyData: 'Learning data', unknownSubject: 'Unknown subject', lessonCount: '{done}/{total} lessons',
      viewPanel: 'Panel', viewMap: 'Knowledge map', knowledgeTitle: 'Knowledge map',
      knowledgeIntro: 'Each column is a stage; each lesson opens into its learning points. Open a node to see where it comes from and what evidence it has.',
      knowledgeLoading: 'Reading the knowledge map…', knowledgeError: 'Could not read the knowledge map', knowledgeEmpty: 'There is no knowledge map to draw yet.',
      mapPoints: 'points', mapLearned: 'learned', mapVerified: 'verified', mapNeedsWork: 'needs work',
      mapHint: 'Nodes are learning points; links show order. Grey is not learned, green is learned, blue is verified.',
      mapDetail: 'Node details', mapDetailHint: 'Pick a learning point to see its status, evidence and lesson.',
      mapPointOf: '{id} · point {index}/{total}', mapLessonNode: 'Lesson', mapNoPoints: 'No learning points yet', mapLessons: 'Lessons', mapMissingPoints: '{count} lessons have no learning points yet; the map shows only existing points. Ask the coach to fill them in.',
      mapGoLesson: 'Go to this lesson', mapEvidence: 'Evidence', mapVerifyEvidence: 'Acceptance: {result}', mapSelfTestEvidence: 'Self-test: {result}',
      mapPassed: 'passed', mapFailed: 'failed', mapNoEvidence: 'No acceptance or self-test record yet.', mapStaleEvidence: 'The old acceptance record has expired',
      baseline: 'Starting point', baselineMissing: 'No starting-point probe yet', baselineSkipped: 'Probe skipped', baselineHeld: 'Already knows', baselineGaps: 'Gaps',
      probeCta: 'Probe my starting point', probeHint: 'Use 3-5 questions to set the starting point before teaching.',
      probePrompt: 'I want to start learning {subject}. First ask me 3-5 questions to probe my current level; do not start explaining yet.',
      lessonPrompt: 'I want to study {subject}, lesson {id} “{title}”. Please start this lesson from my learning plan.',
      probeLog: 'Starting-point probe recorded',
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
        map: ['M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z', 'M9 4v14', 'M15 6v14'],
        play: ['m8 5 11 7-11 7z'], pause: ['M8 5v14', 'M16 5v14'], next: ['m5 5 8 7-8 7z', 'M19 5v14'],
        prev: ['m19 5-8 7 8 7z', 'M5 5v14'], volume: ['M11 5 6 9H3v6h3l5 4z', 'M15.5 8.5a5 5 0 0 1 0 7', 'M18.5 5.5a9 9 0 0 1 0 13'],
        download: ['M12 3v12', 'm7 10 5 5 5-5', 'M5 21h14'],
        spark: ['M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z', 'M19 16l.7 2.1L22 19l-2.3.9L19 22l-.7-2.1L16 19l2.3-.9z'],
        help: ['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0', 'M9.4 9a2.8 2.8 0 1 1 4.5 2.3c-1 .7-1.9 1.3-1.9 2.7', 'M12 17.2h.01'],
        settings: ['M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1.08-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z'],
        folder: ['M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],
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

    function SpeechSettings({ t, onSaved }) {
      const [form, setForm] = React.useState({ loading: true, key: '', baseURL: '', voice: '', resolvedBaseURL: '', hasKey: false, error: '' });
      const [saving, setSaving] = React.useState(false);
      const [saved, setSaved] = React.useState(false);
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
      const update = (patch) => { setSaved(false); setForm((old) => ({ ...old, ...patch })); };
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
          if (typeof onSaved === 'function') onSaved(body);
          setForm((old) => ({ ...old, hasKey: body.hasKey ?? old.hasKey, key: '' }));
          setSaved(true);
        } catch (error) {
          update({ error: error.message || String(error) });
        } finally {
          setSaving(false);
        }
      };
      const fields = h(React.Fragment, null,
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
      );
      return h('form', { className: 'dlc-settingsForm', onSubmit: submit },
        fields,
        form.error ? h('p', { className: 'dlc-ttsError', role: 'alert' }, form.error) : null,
        h('div', { className: 'dlc-settingsFormFoot' },
          h('span', { className: `dlc-settingsSaved ${saved ? 'is-visible' : ''}`, role: 'status' }, saved ? t('saved') : ''),
          h('button', { className: 'dlc-button dlc-primary', type: 'submit', disabled: saving }, saving ? t('saving') : t('save')),
        ),
      );
    }

    function ModelSettings({ t, onSaved }) {
      const [form, setForm] = React.useState({
        loading: true, providers: [], current: null, provider: '', model: '', effort: '',
        source: null, errors: [], error: '',
      });
      const [saving, setSaving] = React.useState(false);
      const [saved, setSaved] = React.useState(false);
      React.useEffect(() => {
        let alive = true;
        fetch(MODEL_ROUTE, { headers: { accept: 'application/json' }, credentials: 'same-origin' })
          .then((response) => readJsonResponse(response, t('lectureModelLoadFailed')))
          .then((body) => {
            if (!alive) return;
            if (!body.ok) throw new Error(body.error || t('lectureModelLoadFailed'));
            const providers = Array.isArray(body.providers) ? body.providers : [];
            const current = body.current || null;
            const provider = providers.find((item) => item.id === current?.provider) || providers[0];
            const model = provider?.models.find((item) => item.id === current?.model) || provider?.models[0];
            const currentEffort = current?.provider === provider?.id && current?.model === model?.id
              && (model?.reasoning || []).some((item) => item.id === current?.reasoningEffort);
            setForm({
              loading: false,
              providers,
              current,
              provider: provider?.id || '',
              model: model?.id || '',
              effort: currentEffort ? current.reasoningEffort : model?.defaultEffort || '',
              source: body.source || null,
              errors: Array.isArray(body.errors) ? body.errors : [],
              error: '',
            });
          })
          .catch((error) => { if (alive) setForm((old) => ({ ...old, loading: false, error: error.message || String(error) })); });
        return () => { alive = false; };
      }, [t]);
      const update = (patch) => { setSaved(false); setForm((old) => ({ ...old, ...patch })); };
      const activeProvider = form.providers.find((item) => item.id === form.provider);
      const activeModel = activeProvider?.models.find((item) => item.id === form.model);
      const chooseProvider = (id) => {
        const provider = form.providers.find((item) => item.id === id);
        const model = provider?.models[0];
        update({ provider: id, model: model?.id || '', effort: model?.defaultEffort || '' });
      };
      const chooseModel = (id) => {
        const model = activeProvider?.models.find((item) => item.id === id);
        update({ model: id, effort: model?.defaultEffort || '' });
      };
      const submit = async (event) => {
        event.preventDefault();
        if (!form.provider || !form.model) return;
        setSaving(true);
        update({ error: '' });
        try {
          const response = await fetch(MODEL_ROUTE, {
            method: 'POST',
            headers: { 'content-type': 'application/json', accept: 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({ provider: form.provider, model: form.model, reasoningEffort: form.effort }),
          });
          const body = await readJsonResponse(response, t('lectureModelLoadFailed'));
          if (!response.ok || !body.ok) throw new Error(body.error || `${response.status}`);
          if (typeof onSaved === 'function') onSaved(body.current || null);
          setForm((old) => ({ ...old, current: body.current || old.current, source: body.source || old.source }));
          setSaved(true);
        } catch (error) {
          update({ error: error.message || String(error) });
        } finally {
          setSaving(false);
        }
      };
      const fields = h(React.Fragment, null,
        form.loading ? h('p', { className: 'dlc-muted' }, t('lectureLoading')) : null,
        !form.loading && form.providers.length === 0 ? h('p', { className: 'dlc-ttsHint' }, t('lectureModelEmpty')) : null,
        !form.loading && form.providers.length ? h('label', null,
          h('span', null, t('lectureModelProvider')),
          h('select', { value: form.provider, onChange: (event) => chooseProvider(event.target.value) },
            ...form.providers.map((provider) => h('option', { key: provider.id, value: provider.id }, provider.name)),
          ),
        ) : null,
        !form.loading && activeProvider ? h('label', null,
          h('span', null, t('lectureModelName')),
          h('select', { value: form.model, onChange: (event) => chooseModel(event.target.value) },
            ...activeProvider.models.map((model) => h('option', { key: model.id, value: model.id }, model.name)),
          ),
        ) : null,
        !form.loading && activeModel?.reasoning?.length ? h('label', null,
          h('span', null, t('lectureModelReasoning')),
          h('select', { value: form.effort, onChange: (event) => update({ effort: event.target.value }) },
            h('option', { value: '' }, t('lectureModelReasoningDefault')),
            ...activeModel.reasoning.map((effort) => h('option', { key: effort.id, value: effort.id }, effort.name)),
          ),
        ) : null,
        !form.loading && activeModel ? (activeModel.reasoning?.length
          ? h('p', { className: 'dlc-ttsHint' }, t('lectureModelReasoningHint'))
          : h('p', { className: 'dlc-ttsHint' }, t('lectureModelNoReasoning'))) : null,
        form.source === 'default' ? h('p', { className: 'dlc-ttsHint' }, t('lectureModelNotConfigured')) : null,
        !form.loading && form.errors.length ? h('div', { className: 'dlc-ttsError', role: 'alert' },
          h('p', null, t('lectureModelProviderErrors')),
          ...form.errors.map((message) => h('p', { key: message }, message)),
        ) : null,
        h('p', { className: 'dlc-ttsHint' }, t('lectureModelHint')),
      );
      return h('form', { className: 'dlc-settingsForm', onSubmit: submit },
        fields,
        form.error ? h('p', { className: 'dlc-ttsError', role: 'alert' }, form.error) : null,
        h('div', { className: 'dlc-settingsFormFoot' },
          h('span', { className: `dlc-settingsSaved ${saved ? 'is-visible' : ''}`, role: 'status' }, saved ? t('saved') : ''),
          h('button', { className: 'dlc-button dlc-primary', type: 'submit', disabled: saving || !form.provider || !form.model }, saving ? t('lectureModelSaving') : t('lectureModelSave')),
        ),
      );
    }

    function DataDirSettings({ t }) {
      const [info, setInfo] = React.useState(null);
      const [pathValue, setPathValue] = React.useState('');
      const [busy, setBusy] = React.useState(false);
      const [error, setError] = React.useState('');
      const [notice, setNotice] = React.useState('');
      const [confirm, setConfirm] = React.useState(null);
      const mounted = React.useRef(true);
      const submitting = React.useRef(false);

      React.useEffect(() => {
        mounted.current = true;
        load();
        return () => { mounted.current = false; };
      }, []);

      function uiPath(value) {
        const clean = String(value || '').replace(/\\/g, '/').replace(/\/+$/, '');
        return /Windows/i.test(navigator.userAgent) ? clean.toLowerCase() : clean;
      }

      async function load() {
        try {
          const response = await requestDataDir(fetch);
          const body = await response.json().catch(() => ({}));
          if (!response.ok || !body.ok) throw new Error(body.error || t('settingsDataFailed'));
          if (!mounted.current) return;
          setInfo(body);
          setPathValue(body.current);
        } catch (err) {
          if (mounted.current) setError(err instanceof Error ? err.message : String(err));
        }
      }

      async function waitFor(target) {
        for (let index = 0; index < 30; index += 1) {
          await new Promise((resolve) => window.setTimeout(resolve, 500));
          if (!mounted.current) return false;
          try {
            const response = await requestDataDir(fetch, { timeoutMs: 5000 });
            if (!response.ok) continue;
            const body = await response.json();
            if (body?.ok && body.editable && uiPath(body.current) === uiPath(target)) {
              setInfo(body);
              setPathValue(body.current);
              setNotice(t('settingsDataSwitched'));
              return true;
            }
          } catch { /* the plugin is still restarting */ }
        }
        if (mounted.current) setError(t('settingsDataReloadTimeout'));
        return false;
      }

      async function submit(target, { adopt = false, reset = false } = {}) {
        // A form submit can be reported twice by browser automation and by
        // Enter plus click in quick succession. Only one move may run at a time.
        if (submitting.current) return;
        const next = String(target || '').trim();
        if (!reset && !next) {
          setError(t('settingsDataRequired'));
          return;
        }
        submitting.current = true;
        setBusy(true);
        setError('');
        setNotice('');
        setConfirm(null);
        let expected = next;
        try {
          let response;
          try {
            response = await requestDataDir(fetch, {
              method: 'POST',
              body: reset ? { reset: true } : { dataDir: next, adopt },
            });
          } catch {
            // Saving dataDir restarts the plugin and can close the request
            // before the response arrives. Poll for the new path instead.
            await waitFor(expected);
            return;
          }
          const body = await response.json().catch(() => ({}));
          if (response.ok && body.needsConfirmation) {
            setConfirm(body);
            return;
          }
          if (!response.ok || !body.ok) throw new Error(body.error || t('settingsDataFailed'));
          if (body.unchanged) {
            setNotice(t('settingsDataSame'));
            return;
          }
          expected = body.dataDir || expected;
          await waitFor(expected);
        } catch (err) {
          if (mounted.current) setError(err instanceof Error ? err.message : String(err));
        } finally {
          submitting.current = false;
          if (mounted.current) setBusy(false);
        }
      }

      const current = info?.current || '—';
      const subjects = info?.subjects?.length || 0;
      const editable = Boolean(info?.editable);
      return h('article', { className: 'dlc-settingsCard dlc-settingsCardWide' },
        h('header', { className: 'dlc-settingsCardHead' },
          h('span', { className: 'dlc-settingsIcon' }, h(Icon, { name: 'folder', size: 18 })),
          h('div', null, h('h3', null, t('settingsDataTitle')), h('p', null, t('settingsDataDesc'))),
        ),
        h('div', { className: 'dlc-dataDirBody' },
          h('div', { className: 'dlc-dataDirCurrent' },
            h('div', { className: 'dlc-dataDirCurrentText' },
              h('span', { className: 'dlc-dataDirLabel' }, t('settingsDataCurrent')),
              h('code', { className: 'dlc-dataDirPath', title: current }, current),
            ),
            h('div', { className: 'dlc-dataDirTags' },
              h('span', { className: 'dlc-dataDirTag' }, subjects > 0 ? t('settingsDataSubjects', { count: subjects }) : t('settingsDataEmpty')),
              info?.isDefault ? h('span', { className: 'dlc-dataDirTag is-muted' }, t('settingsDataDefaultTag')) : null,
            ),
          ),
          h('p', { className: 'dlc-ttsHint' }, t('settingsDataHint')),
          !info && !error ? h('p', { className: 'dlc-ttsHint' }, t('loading')) : null,
          info && !editable ? h('p', { className: 'dlc-dataDirNotice is-warn' }, t('settingsDataUnavailable')) : null,
          h('form', {
            className: 'dlc-dataDirForm',
            onSubmit: (event) => { event.preventDefault(); submit(pathValue); },
          },
            h('label', { className: 'dlc-dataDirField' },
              h('span', null, t('settingsDataInput')),
              h('input', {
                type: 'text', value: pathValue, placeholder: t('settingsDataPlaceholder'),
                disabled: busy || !editable, spellCheck: false, autoComplete: 'off',
                onChange: (event) => { setPathValue(event.target.value); setError(''); setNotice(''); },
              }),
            ),
            h('div', { className: 'dlc-dataDirActions' },
              h('button', { className: 'dlc-button dlc-primary', type: 'submit', disabled: busy || !editable },
                busy ? t('settingsDataBusy') : t('settingsDataChoose')),
              h('button', {
                className: 'dlc-button dlc-dataDirGhost', type: 'button', disabled: busy || !editable,
                onClick: () => submit(info?.default, { reset: true }),
              }, t('settingsDataReset')),
            ),
          ),
          confirm ? h('div', { className: 'dlc-dataDirConfirm' },
            h('p', null, t('settingsDataTargetHasData', { count: confirm.subjects?.length || 0 })),
            h('code', { className: 'dlc-dataDirPath' }, confirm.dataDir),
            h('div', { className: 'dlc-dataDirActions' },
              h('button', { className: 'dlc-button dlc-primary', type: 'button', disabled: busy, onClick: () => submit(confirm.dataDir, { adopt: true }) }, t('settingsDataAdopt')),
              h('button', { className: 'dlc-button dlc-dataDirGhost', type: 'button', disabled: busy, onClick: () => setConfirm(null) }, t('settingsDataCancel')),
            ),
          ) : null,
          error ? h('p', { className: 'dlc-dataDirNotice is-error', role: 'alert' }, error) : null,
          notice ? h('p', { className: 'dlc-dataDirNotice is-ok', role: 'status' }, notice) : null,
        ),
      );
    }

    function LearningSettings({ t }) {
      const [config, setConfig] = React.useState(null);
      React.useEffect(() => {
        let alive = true;
        fetch(TTS_CONFIG_ROUTE, { headers: { accept: 'application/json' }, credentials: 'same-origin' })
          .then((response) => response.json())
          .then((body) => { if (alive && body.ok) setConfig(body); })
          .catch(() => {});
        return () => { alive = false; };
      }, []);
      return h('section', { className: 'dlc-settingsPage' },
        h('header', { className: 'dlc-settingsHead' },
          h('span', { className: 'dlc-slideKicker' }, 'LEARNING COACH'),
          h('h2', null, t('settingsTitle')),
          h('p', null, t('settingsIntro')),
        ),
        h('div', { className: 'dlc-settingsGrid' },
          h('article', { className: 'dlc-settingsCard' },
            h('header', { className: 'dlc-settingsCardHead' },
              h('span', { className: 'dlc-settingsIcon' }, h(Icon, { name: 'book', size: 18 })),
              h('div', null, h('h3', null, t('settingsModelTitle')), h('p', null, t('settingsModelDesc'))),
            ),
            h(ModelSettings, { t }),
          ),
          h('article', { className: 'dlc-settingsCard' },
            h('header', { className: 'dlc-settingsCardHead' },
              h('span', { className: 'dlc-settingsIcon' }, h(Icon, { name: 'volume', size: 18 })),
              h('div', null, h('h3', null, t('settingsVoiceTitle')), h('p', null, config?.voice ? t('settingsVoiceCurrent', { voice: config.voice }) : t('settingsVoiceDesc'))),
            ),
            h(SpeechSettings, { t, onSaved: setConfig }),
          ),
          h(DataDirSettings, { t }),
        ),
        h('p', { className: 'dlc-settingsNote' }, t('settingsLocalOnly')),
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

    /* The lecture is a growing concept board: every learning point becomes a
       node cluster, nodes stay on the canvas, and the camera follows the beat
       that is currently being spoken. */
    const BOARD_LEFT = 150;
    const BOARD_TOP = 110;
    const BOARD_COL = 600;
    const BOARD_GAP = 190;
    const BOARD_CONTENT_TOP = 282;

    function clamp(value, min, max) {
      return Math.max(min, Math.min(max, value));
    }

    // Board progress is monotonic inside one page. The audio stream grows while
    // it downloads, so a live ratio measured against the bytes received can
    // briefly move backwards (the "stud" → "st" rewind). Once a character has
    // been written, it must never be taken away again.
    function nextBoardRatio(previous, live, streaming) {
      const target = streaming ? Math.min(clamp(live, 0, 1), 0.985) : clamp(live, 0, 1);
      return Math.max(Number(previous) || 0, target);
    }

    // The audio worklet reports played frames in 85 ms batches, so the last
    // report often lands a few frames short of the decoded total. Waiting for
    // ratio === 1 exactly left the player "playing" forever at 99.9%. Treat a
    // playback that is within 200 ms of the delivered total as finished; if
    // the HTTP stream never closes, also accept it after the audio queue has
    // been dry for five seconds.
    function audioCompletion(clock, playedSeconds, idleMs) {
      const total = Number(clock?.total) || 0;
      if (total <= 0) return false;
      const nearEnd = (Number(playedSeconds) || 0) >= total - 0.2;
      if (!nearEnd) return false;
      return !clock.streaming || (Number(idleMs) || 0) >= 5_000;
    }

    function paragraphsOf(body) {
      return String(body || '')
        .split(/\n{2,}/)
        .map((part) => part.trim())
        .filter(Boolean)
        .slice(0, 3);
    }

    // Build coarse speech windows from the actual narration. Each visible node
    // owns one slice of the narration timeline, so a paragraph is written while
    // its idea is being spoken instead of arriving at an arbitrary percentage.
    function narrationWindows(narration, count) {
      if (count <= 0) return [];
      if (count === 1) return [{ start: 0, end: 1 }];
      const text = String(narration || '').trim();
      const clauses = (text.match(/[^，。！？；,!?;]+[，。！？；,!?;]?/g) || [text])
        .map((part) => part.trim()).filter(Boolean);
      if (clauses.length < count || !text) {
        return Array.from({ length: count }, (_, index) => ({ start: index / count, end: (index + 1) / count }));
      }
      const total = clauses.reduce((sum, part) => sum + part.length, 0) || 1;
      const groups = Array.from({ length: count }, () => []);
      let cursor = 0;
      let consumed = 0;
      for (let group = 0; group < count; group += 1) {
        const remaining = count - group - 1;
        const target = (total * (group + 1)) / count;
        while (cursor < clauses.length - remaining) {
          const part = clauses[cursor];
          groups[group].push(part);
          consumed += part.length;
          cursor += 1;
          if (consumed >= target) break;
        }
      }
      let elapsed = 0;
      return groups.map((group) => {
        const length = group.reduce((sum, part) => sum + part.length, 0);
        const start = elapsed / total;
        elapsed += length;
        return { start, end: Math.max(start + 0.005, elapsed / total) };
      });
    }

    // The board should read like the page the teacher is speaking, not like a
    // separate summary. Split the narration at sentence boundaries, then merge
    // the clauses into 2-4 readable paragraphs. The returned windows let each
    // paragraph appear while that part of the audio is playing.
    function narrationParagraphs(narration) {
      const text = String(narration || '').trim();
      if (!text) return [];
      const clauses = (text.match(/[^，。！？；,!?;]+[，。！？；,!?;]?\s*/g) || [text])
        .filter((part) => part.trim());
      if (!clauses.length) return [{ text, start: 0, end: 1 }];
      const total = clauses.reduce((sum, part) => sum + part.trim().length, 0) || 1;
      const count = Math.min(4, clauses.length, Math.max(1, Math.ceil(text.length / 80)));
      if (count <= 1) return [{ text, start: 0, end: 1 }];
      const groups = Array.from({ length: count }, () => []);
      let cursor = 0;
      let consumed = 0;
      for (let group = 0; group < count; group += 1) {
        const remaining = count - group - 1;
        const target = (total * (group + 1)) / count;
        while (cursor < clauses.length - remaining) {
          const part = clauses[cursor];
          groups[group].push(part);
          consumed += part.trim().length;
          cursor += 1;
          if (consumed >= target) break;
        }
      }
      let elapsed = 0;
      return groups.map((group, index) => {
        const body = group.join('').trim();
        const length = group.reduce((sum, part) => sum + part.trim().length, 0);
        const start = elapsed / total;
        elapsed += length;
        const end = index === groups.length - 1 ? 1 : Math.max(start + 0.005, elapsed / total);
        return { text: body, start, end };
      }).filter((part) => part.text);
    }

    // The dock is a subtitle, not a transcript. Map the page ratio back onto
    // the spoken clauses so only the sentence being said at this instant is on
    // screen; the previous sentence disappears instead of stacking up.
    function narrationCaption(narration, ratio) {
      const text = String(narration || '').trim();
      if (!text) return '';
      const clauses = (text.match(/[^，。！？；,!?;]+[，。！？；,!?;]?/g) || [text])
        .map((part) => part.trim()).filter(Boolean);
      if (!clauses.length) return '';
      const total = clauses.reduce((sum, part) => sum + part.length, 0) || 1;
      let target = clamp(Number(ratio) || 0, 0, 1) * total;
      let elapsed = 0;
      for (const clause of clauses) {
        elapsed += clause.length;
        if (target < elapsed) return clause;
      }
      return clauses[clauses.length - 1];
    }

    // Pausing for a question must not replay the whole page. Speak from the
    // clause under the playhead to the end; the board resumes from the same
    // ratio, so written lines stay put.
    function narrationSuffix(narration, ratio) {
      const text = String(narration || '').trim();
      if (!text) return '';
      const clauses = (text.match(/[^，。！？；,!?;]+[，。！？；,!?;]?/g) || [text])
        .map((part) => part.trim()).filter(Boolean);
      if (!clauses.length) return '';
      const total = clauses.reduce((sum, part) => sum + part.length, 0) || 1;
      const target = clamp(Number(ratio) || 0, 0, 1) * total;
      let elapsed = 0;
      for (let index = 0; index < clauses.length; index += 1) {
        elapsed += clauses[index].length;
        if (target < elapsed) return clauses.slice(index).join('');
      }
      return clauses[clauses.length - 1];
    }

    function textNodeHeight(text) {
      const lines = Math.max(2, Math.min(10, Math.ceil(String(text || '').length / 40)));
      // 15px/25px text plus 22px padding above and below. Rounding up here
      // avoids clipping the last line now that narration is the main text.
      return 46 + lines * 25;
    }

    function codeNodeHeight(code) {
      const lines = Math.max(3, String(code || '').split('\n').length);
      return Math.min(340, 66 + lines * 20);
    }

    // The practice is written on the board like the rest of the lesson, not
    // dropped into a modal card. Reserve room for the question, every option,
    // and the explanation that appears after answering.
    function practiceNodeHeight(practice) {
      const questionLines = Math.max(1, Math.ceil(String(practice?.question || '').length / 38));
      const optionCount = Math.max(1, practice?.options?.length || 1);
      const explanationLines = Math.max(2, Math.ceil(String(practice?.explanation || '').length / 52));
      return Math.max(318, 58 + questionLines * 26 + optionCount * 38 + explanationLines * 21 + 56);
    }

    // A teaching step is one spoken move plus the mark it leaves on the board.
    // The board should read like a teacher working through an idea, not like a
    // document card that happens to reveal itself.
    function stepNodeHeight(step) {
      const kind = step?.kind || 'explain';
      const metrics = {
        question: { size: 34, lineHeight: 1.46, perLine: 18, min: 118 },
        check: { size: 28, lineHeight: 1.52, perLine: 18, min: 112 },
        conclusion: { size: 29, lineHeight: 1.5, perLine: 18, min: 108 },
        example: { size: 26, lineHeight: 1.6, perLine: 20, min: 100 },
        compare: { size: 25, lineHeight: 1.68, perLine: 21, min: 98 },
        answer: { size: 27, lineHeight: 1.56, perLine: 20, min: 102 },
        explain: { size: 24, lineHeight: 1.66, perLine: 21, min: 96 },
      }[kind] || { size: 24, lineHeight: 1.66, perLine: 21, min: 96 };
      const lines = String(step?.write || '').split('\n').reduce(
        (sum, line) => sum + Math.max(1, Math.ceil(Array.from(line).length / metrics.perLine)),
        0,
      );
      return Math.max(metrics.min, Math.ceil(20 + lines * metrics.size * metrics.lineHeight));
    }

    function stepWindows(steps) {
      const lengths = steps.map((step) => Array.from(String(step?.say || '')).length);
      const total = lengths.reduce((sum, length) => sum + length, 0) || 1;
      let elapsed = 0;
      return lengths.map((length) => {
        const start = elapsed / total;
        elapsed += length;
        return { start, end: elapsed / total };
      });
    }

    function buildBoard(deck) {
      const nodes = [];
      const columns = [];
      const links = [];
      let maxBottom = 0;
      deck.slides.forEach((slide, slideIndex) => {
        const x = BOARD_LEFT + slideIndex * (BOARD_COL + BOARD_GAP);
        // A page gets at most one emphasis, and only when the author named the
        // exact phrase. A page without `highlight` is intentionally unmarked:
        // "there is code here" is not a reason to circle it.
        const focus = String(slide.highlight || '').trim();
        let inkUsed = false;
        const inkFor = (value) => {
          if (inkUsed || !focus || !String(value || '').includes(focus)) return '';
          inkUsed = true;
          return focus;
        };
        const titleId = `${slide.id}:title`;
        const teaching = Array.isArray(slide.steps) && slide.steps.length > 0;
        nodes.push({
          id: titleId, slideIndex, kind: 'title', x, y: BOARD_TOP, w: BOARD_COL, h: 118,
          kicker: slide.kicker || `0${slideIndex + 1}`, title: slide.title, teaching, at: 0.02,
        });
        const content = [];
        if (teaching) {
          // The page is the sequence of moves, not a summary paragraph. Every
          // written line is tied to the sentence that explains it.
          slide.steps.forEach((step, stepIndex) => {
            content.push({
              kind: 'step',
              stepKind: step.kind || 'explain',
              text: step.write,
              say: step.say,
              w: BOARD_COL,
              h: stepNodeHeight(step),
              id: `${slide.id}:step-${stepIndex + 1}`,
              highlight: inkFor(step.write),
            });
          });
        } else {
          // What the learner sees is what the learner hears. The narration is
          // the page text; `body` and `bullets` remain in the deck for export
          // and compatibility but are no longer drawn as a second summary.
          const spoken = narrationParagraphs(slide.narration);
          if (spoken.length) {
            spoken.forEach((part, partIndex) => {
              content.push({
                kind: 'text', text: part.text, w: BOARD_COL, h: textNodeHeight(part.text),
                id: `${slide.id}:say-${partIndex + 1}`, highlight: inkFor(part.text),
                speechWindow: { start: part.start, end: part.end },
              });
            });
            if (slide.code?.code) {
              content.push({
                kind: 'code', lang: slide.code.lang || 'text', code: slide.code.code, w: BOARD_COL, h: codeNodeHeight(slide.code.code),
                id: `${slide.id}:code`, highlight: inkFor(slide.code.code),
              });
            }
          } else {
            // Older or hand-written decks may not have narration. Keep the
            // previous body rendering as a fallback rather than a blank page.
            paragraphsOf(slide.body).forEach((text, partIndex) => {
              content.push({
                kind: 'text', text, w: BOARD_COL, h: textNodeHeight(text),
                id: `${slide.id}:body-${partIndex + 1}`, highlight: inkFor(text),
              });
            });
            (slide.bullets || []).forEach((text, bulletIndex) => {
              content.push({
                kind: 'bullet', text, w: BOARD_COL - 22, h: 58,
                id: `${slide.id}:bullet-${bulletIndex + 1}`, highlight: inkFor(text),
              });
            });
            if (slide.code?.code) {
              content.push({
                kind: 'code', lang: slide.code.lang || 'text', code: slide.code.code, w: BOARD_COL, h: codeNodeHeight(slide.code.code),
                id: `${slide.id}:code`, highlight: inkFor(slide.code.code),
              });
            }
          }
        }
        if (slide.practice) {
          content.push({
            kind: 'practice', practice: slide.practice, w: BOARD_COL, h: practiceNodeHeight(slide.practice),
            id: `${slide.id}:practice`, highlight: '',
          });
        }
        let y = BOARD_CONTENT_TOP;
        const contentIds = [];
        // The practice card is an end-of-page prompt, not a paragraph in the
        // narration timeline. Keep it out of the speech windows; otherwise it
        // takes one quarter of the page and steals time from the explanation.
        const timeline = content.filter((node) => node.kind !== 'practice');
        const hasSpeech = content.some((node) => node.speechWindow);
        const windows = teaching
          ? stepWindows(slide.steps)
          : hasSpeech
            ? []
            : narrationWindows(slide.narration, timeline.length);
        let timelineIndex = 0;
        content.forEach((node) => {
          let window;
          if (node.kind === 'practice') {
            window = { start: 0.985, end: 0.995 };
          } else if (node.speechWindow) {
            window = node.speechWindow;
          } else if (hasSpeech && node.kind === 'code') {
            // Code is supporting material, not a spoken paragraph: bring it
            // in near the end instead of cutting a hole in the speech timeline.
            window = { start: 0.88, end: 0.96 };
          } else {
            window = windows[timelineIndex++] || { start: 0, end: 1 };
          }
          node.x = x + (node.kind === 'bullet' ? 22 : 0);
          node.y = y;
          node.slideIndex = slideIndex;
          node.teaching = teaching;
          node.at = 0.045 + window.start * 0.90;
          node.until = Math.max(node.at + 0.035, 0.045 + window.end * 0.90);
          nodes.push(node);
          contentIds.push(node.id);
          // A diagram wire between every sentence makes the board look like a
          // mind map. A teaching page is a vertical chalk trace; let the lines
          // appear in order without wiring them into cards.
          if (!teaching) {
            links.push({ id: `${titleId}->${node.id}`, from: titleId, to: node.id, kind: 'branch' });
          }
          y += node.h + 26;
        });
        columns.push({ x, width: BOARD_COL, slideIndex, bottom: y });
        maxBottom = Math.max(maxBottom, y);
      });
      for (let index = 0; index < deck.slides.length - 1; index += 1) {
        links.push({
          id: `${deck.slides[index].id}:chain`,
          from: `${deck.slides[index].id}:title`,
          to: `${deck.slides[index + 1].id}:title`,
          kind: 'chain',
        });
      }
      return {
        nodes,
        links,
        columns,
        width: BOARD_LEFT + deck.slides.length * (BOARD_COL + BOARD_GAP) + 120,
        height: Math.max(760, maxBottom + 170),
      };
    }

    function answerInk(text, highlight) {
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

    function wirePath(link, byId) {
      const from = byId.get(link.from);
      const to = byId.get(link.to);
      if (!from || !to) return '';
      if (link.kind === 'chain') {
        return `M ${from.x + from.w} ${from.y + 58} H ${from.x + from.w + 82} V ${to.y + 58} H ${to.x}`;
      }
      return `M ${from.x} ${from.y + 46} H ${from.x - 34} V ${to.y + 24} H ${to.x}`;
    }

    function BoardNode({ node, visible, active, dimmed, write = 1, t, practiceState, onPracticeChoose, onPracticeSubmit, onPracticeSkip, onPracticeContinue }) {
      const writing = visible && write < 1;
      const className = `dlc-bnode is-${node.kind} ${node.kind === 'step' ? `is-${node.stepKind || 'explain'}` : ''} ${node.teaching && node.kind === 'title' ? 'is-teachingTitle' : ''} ${dimmed ? 'is-dim' : ''} ${visible ? 'is-in' : ''} ${active ? 'is-active' : ''} ${writing ? 'is-writing' : ''}`;
      const style = { left: node.x, top: node.y, width: node.w, height: node.h };
      const streamText = (text) => {
        const value = String(text || '');
        return value.slice(0, Math.max(0, Math.ceil(value.length * write)));
      };
      const caret = writing ? h('span', { className: 'dlc-streamCaret', 'aria-hidden': true }) : null;
      // Emphasis is a highlighter stroke under the phrase the teacher is
      // stressing, not a hand-drawn box around whichever card happens to be
      // code. It appears only after the phrase has finished being written.
      const inkText = (value) => {
        const content = write >= 1 ? String(value || '') : streamText(value);
        if (write < 1 || !node.highlight) return content;
        const index = content.indexOf(node.highlight);
        if (index < 0) return content;
        return [
          content.slice(0, index),
          h('mark', { key: 'ink', className: 'dlc-inkMark' }, node.highlight, h('span', { className: 'dlc-inkTag' }, t('boardFocus'))),
          content.slice(index + node.highlight.length),
        ];
      };
      if (node.kind === 'title') {
        return h('article', { className, style },
          h('div', { className: 'dlc-bnodeKicker' }, node.kicker),
          h('h3', null, node.title),
        );
      }
      if (node.kind === 'text') {
        return h('article', { className, style }, h('p', null, inkText(node.text), caret));
      }
      if (node.kind === 'step') {
        return h('article', { className, style },
          h('span', { className: 'dlc-stepTick', 'aria-hidden': true }),
          h('p', { className: 'dlc-stepText' }, inkText(node.text), caret),
        );
      }
      if (node.kind === 'bullet') {
        return h('article', { className, style },
          h('p', { className: 'dlc-bnodeBullet' }, h('span', { className: 'dlc-bnodeDot' }), h('span', null, inkText(node.text), caret)),
        );
      }
      if (node.kind === 'code') {
        const lines = String(node.code || '').split('\n');
        const count = Math.max(1, Math.ceil(lines.length * write));
        return h('article', { className, style },
          h('div', { className: 'dlc-bnodeCodeHead' }, h('span', null, 'CODE'), h('small', null, node.lang)),
          (write >= 1 && node.highlight && lines.slice(0, count).some((line) => line.includes(node.highlight)))
            ? h('pre', null, lines.slice(0, count).map((line, lineIndex, allLines) => h('span', {
              key: `code-${lineIndex}`,
              className: line.includes(node.highlight) ? 'dlc-codeLine is-marked' : 'dlc-codeLine',
            }, line, lineIndex < allLines.length - 1 ? '\n' : '')))
            : h('pre', null, lines.slice(0, count).join('\n'), caret),
        );
      }
      const practice = node.practice || {};
      const submitted = Boolean(practiceState?.submitted);
      const skipped = Boolean(practiceState?.skipped);
      const chosen = practiceState?.choice ?? null;
      const correct = chosen === practice.answer;
      const options = practice.options || [];
      return h('article', { className: `${className} dlc-practiceInline`, style },
        h('div', { className: 'dlc-practiceMark' }, h('span', null, t('practice')), h('small', null, t('boardAnswer'))),
        h('h4', null, practice.question),
        h('div', { className: 'dlc-practiceChoices' },
          ...options.map((option, optionIndex) => {
            const isAnswer = option === practice.answer;
            const isChosen = chosen === option;
            const tone = submitted
              ? (isAnswer ? 'is-correct' : isChosen ? 'is-wrong' : '')
              : (isChosen ? 'is-chosen' : '');
            return h('button', {
              key: optionIndex,
              type: 'button',
              disabled: submitted,
              className: `dlc-practiceChoice ${tone}`,
              'aria-pressed': isChosen,
              onClick: () => onPracticeChoose?.(option),
            },
              h('span', { className: 'dlc-practiceLetter' }, String.fromCharCode(65 + optionIndex)),
              h('span', { className: 'dlc-practiceOptionText' }, option),
            );
          }),
        ),
        submitted ? h('div', { className: 'dlc-practiceReply', role: 'status', 'aria-live': 'polite' },
          h('strong', { className: skipped ? 'is-skipped' : correct ? 'is-correct' : 'is-wrong' },
            skipped ? t('practiceSkipped') : correct ? t('boardCorrect') : t('boardWrong')),
          !correct ? h('p', { className: 'dlc-practiceAnswer' }, t('answerIs', { answer: practice.answer })) : null,
          h('p', { className: 'dlc-practiceExplanation' }, h('b', null, t('explanation')), practice.explanation),
          h('button', { className: 'dlc-practiceContinue', type: 'button', onClick: () => onPracticeContinue?.() }, t('boardContinue'), h(Icon, { name: 'arrow', size: 15 })),
        ) : h('div', { className: 'dlc-practiceActions' },
          h('button', { className: 'dlc-practiceSubmit', type: 'button', disabled: chosen === null, onClick: () => onPracticeSubmit?.() }, t('submitAnswer')),
          h('button', { className: 'dlc-practiceSkip', type: 'button', onClick: () => onPracticeSkip?.() }, t('skipQuestion')),
        ),
      );
    }

    function wrapCanvas(ctx, text, maxWidth, maxLines = 8) {
      const chars = Array.from(String(text || ''));
      const lines = [];
      let line = '';
      for (const char of chars) {
        if (char === '\n') {
          lines.push(line);
          line = '';
          if (lines.length >= maxLines) break;
          continue;
        }
        const next = line + char;
        if (ctx.measureText(next).width > maxWidth && line) {
          lines.push(line);
          line = char;
          if (lines.length >= maxLines) break;
        } else {
          line = next;
        }
      }
      if (line && lines.length < maxLines) lines.push(line);
      if (lines.length === maxLines && chars.length > lines.join('').length) {
        lines[maxLines - 1] = `${lines[maxLines - 1].replace(/…$/, '')}…`;
      }
      return lines;
    }

    function canvasRoundRect(ctx, x, y, w, h, radius) {
      const r = Math.min(radius, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    function cssColor(scope, name, fallback) {
      const value = scope ? getComputedStyle(scope).getPropertyValue(name).trim() : '';
      return value && !value.startsWith('color-mix') && !value.startsWith('var(') ? value : fallback;
    }

    function exportBoardJpeg(board, deck, scope) {
      const scale = Math.min(2, 4096 / board.width, 4096 / board.height);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(board.width * scale));
      canvas.height = Math.max(1, Math.round(board.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('浏览器不支持 Canvas 导出');
      ctx.scale(scale, scale);
      const bg = cssColor(scope, '--dsw-alias-bg-layer-2', '#f6f8fa');
      const card = cssColor(scope, '--dsw-alias-bg-layer-1', '#ffffff');
      const label = cssColor(scope, '--dsw-alias-label-primary', '#1f2328');
      const muted = cssColor(scope, '--dsw-alias-label-secondary', '#5c6570');
      const border = cssColor(scope, '--dsw-alias-border-l2', '#e5e7eb');
      const brand = cssColor(scope, '--dsw-alias-brand-primary', '#4f6ef7');
      const warn = cssColor(scope, '--dsw-alias-state-warn-primary', '#9a6700');
      const byId = new Map(board.nodes.map((node) => [node.id, node]));

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, board.width, board.height);
      ctx.fillStyle = label;
      ctx.font = '700 30px "Segoe UI","Microsoft YaHei",sans-serif';
      ctx.fillText(deck.title, 48, 66);
      ctx.fillStyle = muted;
      ctx.font = '500 14px "Segoe UI","Microsoft YaHei",sans-serif';
      ctx.fillText(`${deck.subject} · ${deck.lessonId} · ${new Date().toLocaleDateString()}`, 48, 92);

      ctx.lineWidth = 2;
      ctx.strokeStyle = border;
      for (const link of board.links) {
        const from = byId.get(link.from);
        const to = byId.get(link.to);
        if (!from || !to) continue;
        ctx.beginPath();
        if (link.kind === 'chain') {
          ctx.moveTo(from.x + from.w, from.y + 58);
          ctx.lineTo(from.x + from.w + 82, from.y + 58);
          ctx.lineTo(from.x + from.w + 82, to.y + 58);
          ctx.lineTo(to.x, to.y + 58);
        } else {
          ctx.moveTo(from.x, from.y + 46);
          ctx.lineTo(from.x - 34, from.y + 46);
          ctx.lineTo(from.x - 34, to.y + 24);
          ctx.lineTo(to.x, to.y + 24);
        }
        ctx.stroke();
      }

      for (const node of board.nodes) {
        const isCode = node.kind === 'code';
        const cardless = node.kind === 'step' || node.kind === 'practice' || (node.kind === 'title' && node.teaching);
        if (!cardless) {
          ctx.save();
          ctx.shadowColor = 'rgba(15,23,42,.10)';
          ctx.shadowBlur = 18;
          ctx.shadowOffsetY = 7;
          ctx.fillStyle = isCode ? cssColor(scope, '--dsw-alias-bg-layer-3', card) : card;
          canvasRoundRect(ctx, node.x, node.y, node.w, node.h, node.kind === 'bullet' ? 12 : 16);
          ctx.fill();
          ctx.restore();
          ctx.strokeStyle = border;
          ctx.lineWidth = 1;
          canvasRoundRect(ctx, node.x, node.y, node.w, node.h, node.kind === 'bullet' ? 12 : 16);
          ctx.stroke();
        } else if (node.kind === 'title' && node.teaching) {
          ctx.strokeStyle = border;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(node.x, node.y + node.h - 2);
          ctx.lineTo(node.x + node.w, node.y + node.h - 2);
          ctx.stroke();
        }

        if (node.kind === 'title') {
          ctx.fillStyle = brand;
          ctx.font = '700 12px "Segoe UI","Microsoft YaHei",sans-serif';
          ctx.fillText(node.kicker, node.x + 24, node.y + 31);
          ctx.fillStyle = label;
          ctx.font = '700 23px "Segoe UI","Microsoft YaHei",sans-serif';
          wrapCanvas(ctx, node.title, node.w - 48, 2).forEach((line, index) => {
            ctx.fillText(line, node.x + 24, node.y + 65 + index * 28);
          });
        } else if (node.kind === 'text') {
          ctx.fillStyle = muted;
          ctx.font = '400 14px "Segoe UI","Microsoft YaHei",sans-serif';
          wrapCanvas(ctx, node.text, node.w - 48, 4).forEach((line, index) => {
            ctx.fillText(line, node.x + 24, node.y + 33 + index * 23);
          });
        } else if (node.kind === 'bullet') {
          ctx.fillStyle = brand;
          ctx.beginPath();
          ctx.arc(node.x + 22, node.y + 28, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = label;
          ctx.font = '500 13px "Segoe UI","Microsoft YaHei",sans-serif';
          wrapCanvas(ctx, node.text, node.w - 52, 2).forEach((line, index) => {
            ctx.fillText(line, node.x + 36, node.y + 32 + index * 19);
          });
        } else if (node.kind === 'step') {
          const tone = node.stepKind === 'check' || node.stepKind === 'question'
            ? warn
            : node.stepKind === 'answer'
              ? cssColor(scope, '--dsw-alias-state-success-primary', '#297a4b')
              : brand;
          const size = node.stepKind === 'question' ? 26 : node.stepKind === 'conclusion' ? 23 : 20;
          ctx.fillStyle = tone;
          ctx.globalAlpha = node.stepKind === 'explain' ? 0.24 : 0.9;
          ctx.fillRect(node.x + 16, node.y + 14, 2, node.h - 28);
          ctx.globalAlpha = 1;
          ctx.fillStyle = node.stepKind === 'conclusion' || node.stepKind === 'answer' ? tone : label;
          ctx.font = `600 ${size}px "Segoe UI","Microsoft YaHei",sans-serif`;
          wrapCanvas(ctx, String(node.text).replace(/\n/g, ' '), node.w - 76, 6).forEach((line, index) => {
            ctx.fillText(line, node.x + 44, node.y + 34 + index * (size + 10));
          });
        } else if (node.kind === 'code') {
          ctx.fillStyle = brand;
          ctx.font = '700 11px "Segoe UI","Microsoft YaHei",sans-serif';
          ctx.fillText(`CODE · ${node.lang}`, node.x + 22, node.y + 28);
          ctx.fillStyle = label;
          ctx.font = '400 12px Consolas,"Courier New",monospace';
          String(node.code).split('\n').slice(0, 12).forEach((line, index) => {
            ctx.fillText(line.slice(0, 62), node.x + 22, node.y + 54 + index * 15);
          });
        } else if (node.kind === 'practice') {
          ctx.fillStyle = warn;
          ctx.font = '700 11px "Segoe UI","Microsoft YaHei",sans-serif';
          ctx.fillText('QUICK CHECK', node.x + 22, node.y + 28);
          ctx.fillStyle = label;
          ctx.font = '600 15px "Segoe UI","Microsoft YaHei",sans-serif';
          wrapCanvas(ctx, node.practice.question, node.w - 44, 3).forEach((line, index) => {
            ctx.fillText(line, node.x + 22, node.y + 56 + index * 22);
          });
          ctx.fillStyle = muted;
          ctx.font = '400 11px "Segoe UI","Microsoft YaHei",sans-serif';
          ctx.fillText(node.practice.options.join('   /   ').slice(0, 80), node.x + 22, node.y + node.h - 20);
        }
        if (node.highlight && node.kind !== 'practice' && node.kind !== 'step') {
          // Export gets the same emphasis language as the live board: a single
          // ink stroke under the phrase, never a box around the whole card.
          ctx.strokeStyle = brand;
          ctx.lineWidth = 2.5;
          ctx.globalAlpha = 0.55;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(node.x + 26, node.y + node.h - 12);
          ctx.bezierCurveTo(node.x + node.w * 0.35, node.y + node.h - 16, node.x + node.w * 0.68, node.y + node.h - 8, node.x + node.w - 24, node.y + node.h - 13);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }

      return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (!blob) { reject(new Error('导出失败：Canvas 没有生成图片')); return; }
          const url = URL.createObjectURL(blob);
          const anchor = document.createElement('a');
          anchor.href = url;
          anchor.download = `${deck.subject}-${deck.lessonId}-board.jpg`;
          document.body.appendChild(anchor);
          anchor.click();
          anchor.remove();
          window.setTimeout(() => URL.revokeObjectURL(url), 2000);
          resolve(blob);
        }, 'image/jpeg', 0.92);
      });
    }

    /* A single pull-driven player avoids BufferSource boundaries entirely. The
       network supplies PCM frames; the audio thread only reads a continuous
       queue, so a fetch split can never become an audible click. */
    const PCM_WORKLET_SOURCE = `
      class LearningCoachPcmPlayer extends AudioWorkletProcessor {
        constructor() {
          super();
          this.queue = [];
          this.head = 0;
          this.played = 0;
          this.callbacks = 0;
          this.port.onmessage = (event) => {
            const message = event.data || {};
            if (message.type === 'clear') { this.queue = []; this.head = 0; this.played = 0; this.callbacks = 0; }
            if (message.type === 'pcm' && message.data?.length) this.queue.push(message.data);
          };
        }
        process(inputs, outputs) {
          const output = outputs[0][0];
          let offset = 0;
          while (offset < output.length) {
            const current = this.queue[0];
            if (!current) { output.fill(0, offset); break; }
            const count = Math.min(output.length - offset, current.length - this.head);
            output.set(current.subarray(this.head, this.head + count), offset);
            this.head += count;
            this.played += count;
            offset += count;
            if (this.head >= current.length) { this.queue.shift(); this.head = 0; }
          }
          // Report actual playout, not network arrival. 16 render quanta is
          // roughly 85 ms at 24 kHz: smooth enough for the board, cheap enough
          // to keep off the audio thread's hot path.
          this.callbacks += 1;
          if (this.callbacks % 16 === 0) this.port.postMessage({ type: 'played', frames: this.played });
          return true;
        }
      }
      registerProcessor('learning-coach-pcm-player', LearningCoachPcmPlayer);
    `;

    function LectureView({ data, t, onBack, onChat }) {
      const current = data?.current?.lesson;
      const [state, setState] = React.useState({ loading: true, deck: null, error: '' });
      const [config, setConfig] = React.useState(null);
      const [index, setIndex] = React.useState(0);
      const [started, setStarted] = React.useState(false);
      const [playing, setPlaying] = React.useState(false);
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
      const [activeNode, setActiveNode] = React.useState(null);
      const [ratio, setRatio] = React.useState(0);
      const [camera, setCamera] = React.useState({ x: 70, y: 40, z: 0.78 });
      const [dragging, setDragging] = React.useState(false);
      const [manualView, setManualView] = React.useState(false);
      const [generating, setGenerating] = React.useState(false);
      const [progress, setProgress] = React.useState(null);
      const [startError, setStartError] = React.useState('');
      const [exporting, setExporting] = React.useState(false);
      const [now, setNow] = React.useState(() => Date.now());
      const viewportRef = React.useRef(null);
      const panRef = React.useRef(null);
      // Panning/zooming is an explicit request to look around. Keep the audio
      // and writing clock running, but stop the cinematic camera until the
      // user asks to follow again (double-click or the route button).
      const manualViewRef = React.useRef(false);
      const deckSerial = React.useRef(0);
      const audioCtxRef = React.useRef(null);
      const workletNodeRef = React.useRef(null);
      const workletReadyRef = React.useRef(null);
      const sourcesRef = React.useRef([]);
      const abortRef = React.useRef(null);
      const tokenRef = React.useRef(0);
      const clockRef = React.useRef(null);
      const playedRef = React.useRef(0);
      const ratioRef = React.useRef(0);
      // Keep the last playhead of every page. Going back should reveal the
      // board as it was left, not erase it and write the same lines again.
      const pageRatioRef = React.useRef(new Map());
      const startedAtRef = React.useRef(0);
      const estimateRef = React.useRef(18);
      const finishRef = React.useRef(null);
      const startSlideRef = React.useRef(null);
      const advanceTimerRef = React.useRef(null);
      const finishedIndexRef = React.useRef(-1);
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

      answerRef.current = answer;

      const clearAdvance = React.useCallback(() => {
        if (advanceTimerRef.current) {
          window.clearTimeout(advanceTimerRef.current);
          advanceTimerRef.current = null;
        }
      }, []);

      const board = React.useMemo(() => (state.deck ? buildBoard(state.deck) : null), [state.deck]);
      const byId = React.useMemo(() => new Map(board?.nodes.map((node) => [node.id, node]) || []), [board]);
      const slide = state.deck?.slides?.[index];
      const total = state.deck?.slides?.length || 0;

      const loadDeck = React.useCallback(async () => {
        const serial = ++deckSerial.current;
        stopEverything();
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
            setState({ loading: false, deck: null, error: '' });
            return;
          }
          if (!response.ok || !body.ok) throw new Error(body.error || `${response.status}`);
          setState({ loading: false, deck: body.lecture, error: '' });
          pageRatioRef.current.clear();
          setIndex(0);
        } catch (error) {
          if (serial !== deckSerial.current) return;
          setState({ loading: false, deck: null, error: error.message || String(error) });
        }
      }, [current?.id, data?.subject]);

      function stopEverything() {
        tokenRef.current += 1;
        clearAdvance();
        abortRef.current?.abort();
        abortRef.current = null;
        for (const source of sourcesRef.current) {
          try { source.stop(); } catch { /* already stopped */ }
        }
        sourcesRef.current = [];
        workletNodeRef.current?.port.postMessage({ type: 'clear' });
        clockRef.current = null;
        setBusy(false);
        setPlaying(false);
      }

      React.useEffect(() => {
        loadDeck();
        return () => {
          tokenRef.current += 1;
          abortRef.current?.abort();
          askAbortRef.current?.abort();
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
      }, [loadDeck]);

      React.useEffect(() => {
        let alive = true;
        fetch(TTS_CONFIG_ROUTE, { headers: { accept: 'application/json' }, credentials: 'same-origin' })
          .then((response) => response.json())
          .then((body) => { if (alive) setConfig(body?.ok ? body : { configured: false }); })
          .catch(() => { if (alive) setConfig({ configured: false }); });
        return () => { alive = false; };
      }, []);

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
      }, [index, state.deck]);

      const focusNode = React.useCallback((node, smooth = true) => {
        // Guard here as well as in the timer: a focus already queued by a
        // timeout/effect must not move the camera after the user starts a drag.
        if (manualViewRef.current) return;
        const viewport = viewportRef.current;
        if (!viewport || !node) return;
        const width = viewport.clientWidth || 900;
        const height = viewport.clientHeight || 620;
        const z = clamp(Math.min((width - 150) / node.w, (height - 190) / node.h, 1.08), 0.48, 1.08);
        setDragging(!smooth);
        setCamera({
          x: width / 2 - (node.x + node.w / 2) * z,
          y: height / 2 - (node.y + node.h / 2) * z,
          z,
        });
        setActiveNode(node.id);
        lastFocusRef.current = performance.now();
      }, []);

      // Fit a whole teaching page, not just its title. Six short steps are
      // taller than the viewport at 108%, and reading should not require
      // chasing the camera after the page has finished.
      const focusPage = React.useCallback((target) => {
        if (manualViewRef.current) return;
        const viewport = viewportRef.current;
        const nodes = board?.nodes.filter((node) => node.slideIndex === target) || [];
        if (!viewport || !nodes.length) return;
        const width = viewport.clientWidth || 900;
        const height = viewport.clientHeight || 620;
        const left = Math.min(...nodes.map((node) => node.x));
        const right = Math.max(...nodes.map((node) => node.x + node.w));
        const top = Math.min(...nodes.map((node) => node.y));
        const bottom = Math.max(...nodes.map((node) => node.y + node.h));
        const z = clamp(Math.min((width - 110) / (right - left), (height - 120) / (bottom - top), 1.04), 0.5, 1.04);
        setDragging(false);
        setCamera({
          x: width / 2 - ((left + right) / 2) * z,
          y: height / 2 - ((top + bottom) / 2) * z,
          z,
        });
        lastFocusRef.current = performance.now();
      }, [board]);

      React.useEffect(() => {
        if (!board || started) return;
        focusNode(board.nodes.find((node) => node.slideIndex === 0 && node.kind === 'title'));
      }, [board, started, focusNode]);

      const beginPan = React.useCallback((event) => {
        if (event.button !== 0) return;
        if (event.target.closest('button, a, input, select, textarea, [role="button"]')) return;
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
        const node = slide ? byId.get(`${slide.id}:title`) : null;
        if (board?.nodes.some((item) => item.slideIndex === index)) focusPage(index);
        else if (node) focusNode(node);
      }, [board, byId, focusNode, focusPage, index, slide]);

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
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) throw new Error('浏览器不支持 Web Audio');
        if (!audioCtxRef.current) audioCtxRef.current = new Ctor({ sampleRate: TTS_SAMPLE_RATE });
        const audioCtx = audioCtxRef.current;
        await audioCtx.resume();
        if (!workletNodeRef.current) {
          if (!workletReadyRef.current) {
            workletReadyRef.current = (async () => {
              const source = URL.createObjectURL(new Blob([PCM_WORKLET_SOURCE], { type: 'text/javascript' }));
              try {
                await audioCtx.audioWorklet.addModule(source);
              } finally {
                URL.revokeObjectURL(source);
              }
              const node = new AudioWorkletNode(audioCtx, 'learning-coach-pcm-player', {
                numberOfInputs: 0,
                numberOfOutputs: 1,
                outputChannelCount: [1],
              });
              node.port.onmessage = (event) => {
                if (event.data?.type === 'played') playedRef.current = Number(event.data.frames) || 0;
              };
              node.connect(audioCtx.destination);
              workletNodeRef.current = node;
            })().catch((error) => {
              workletReadyRef.current = null;
              throw error;
            });
          }
          await workletReadyRef.current;
        }
        if (token !== tokenRef.current) return;
        const player = workletNodeRef.current;
        player.port.postMessage({ type: 'clear' });
        const controller = new AbortController();
        abortRef.current = controller;
        streamStartedAtRef.current = performance.now();
        lastChunkAtRef.current = 0;
        streamDoneRef.current = false;
        const spoken = fromRatio > 0.001 ? narrationSuffix(target.narration, fromRatio) : target.narration;
        const response = await fetch(TTS_STREAM_ROUTE, {
          method: 'POST',
          headers: { 'content-type': 'application/json', accept: 'application/octet-stream' },
          credentials: 'same-origin',
          body: JSON.stringify({ text: spoken || target.narration, voice: config.voice || undefined }),
          signal: controller.signal,
        });
        if (!response.ok) {
          const body = await response.json().catch(() => ({}));
          throw new Error(body.error || `${response.status}`);
        }
        if (!response.body) throw new Error('语音流不可读');
        const reader = response.body.getReader();
        let chunks = 0;
        let carry = new Uint8Array(0);
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          if (token !== tokenRef.current) return;
          if (!value || value.byteLength < 1) continue;
          lastChunkAtRef.current = performance.now();
          // A network chunk can end between the two bytes of a PCM16 sample.
          // Keep that trailing byte for the next chunk instead of dropping it;
          // dropping one byte shifts every following sample and sounds like
          // sharp repeated scratching/noise.
          const bytes = carry.byteLength ? (() => {
            const joined = new Uint8Array(carry.byteLength + value.byteLength);
            joined.set(carry, 0);
            joined.set(value, carry.byteLength);
            return joined;
          })() : value;
          const usable = bytes.byteLength - (bytes.byteLength % 2);
          carry = usable === bytes.byteLength ? new Uint8Array(0) : bytes.slice(usable);
          if (usable < 2) continue;
          const view = new DataView(bytes.buffer, bytes.byteOffset, usable);
          const frames = usable / 2;
          const samples = new Float32Array(frames);
          for (let frame = 0; frame < frames; frame += 1) samples[frame] = view.getInt16(frame * 2, true) / 32768;
          // One AudioWorklet consumes a continuous queue. Creating one
          // AudioBufferSourceNode per network chunk made every chunk boundary
          // an audible "bi" click, even when their start times were adjacent.
          if (chunks === 0) {
            clockRef.current = {
              total: frames / TTS_SAMPLE_RATE,
              streaming: true,
            };
            lastPlayedAtRef.current = performance.now();
            setBusy(false);
          } else {
            clockRef.current = {
              total: (clockRef.current?.total || 0) + frames / TTS_SAMPLE_RATE,
              streaming: true,
            };
          }
          player.port.postMessage({ type: 'pcm', data: samples }, [samples.buffer]);
          chunks += 1;
        }
        if (token !== tokenRef.current) return;
        if (chunks === 0) throw new Error('小米 TTS 没有返回音频');
        streamDoneRef.current = true;
        if (clockRef.current) clockRef.current = { ...clockRef.current, streaming: false };
      }, [config, t]);

      const startSlide = React.useCallback((target, options = {}) => {
        const deck = state.deck;
        const next = deck?.slides?.[target];
        if (!next) return;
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
      }, [state.deck, byId, focusNode, speak, t, clearAdvance]);
      startSlideRef.current = startSlide;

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
          window.setTimeout(() => {
            if (restored >= 0.995) focusPage(target);
            else focusNode(latest);
          }, 30);
        }
      }, [state.deck, board, focusNode, focusPage, clearAdvance]);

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
        if (index < deck.slides.length - 1) {
          clearAdvance();
          advanceTimerRef.current = window.setTimeout(() => {
            advanceTimerRef.current = null;
            startSlideRef.current?.(index + 1);
          }, 900);
        } else {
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
        if (ended) { startSlide(0, { reset: true }); return; }
        if (playing) { stopEverything(); return; }
        const here = ratioRef.current;
        if (here >= 0.995) {
          if (index < total - 1) startSlide(index + 1);
          else setEnded(true);
          return;
        }
        startSlide(index, { fromRatio: here > 0.001 ? here : 0 });
      }, [ended, index, playing, startSlide, total]);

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
        if (index < total - 1) startSlide(index + 1);
        else setEnded(true);
      }, [index, startSlide, total]);

      const openAsk = React.useCallback(() => {
        if (!state.deck?.slides?.[index]) return;
        stopEverything();
        askBaseRef.current = { index, ratio: ratioRef.current };
        setAskAnswer(null);
        setAskText('');
        setAskError('');
        setAskHistoryOpen(false);
        setAskOpen(true);
        window.setTimeout(() => askInputRef.current?.focus(), 40);
      }, [state.deck, index]);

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
          const response = await fetch(ASK_ROUTE, {
            method: 'POST',
            headers: { 'content-type': 'application/json', accept: 'application/json' },
            credentials: 'same-origin',
            signal: controller.signal,
            body: JSON.stringify({
              subject: data?.subject,
              lessonId: current?.id,
              slideIndex: targetIndex,
              question: text,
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
      }, [askText, current?.id, data?.subject, state.deck, t]);

      const continueListening = React.useCallback(() => {
        const base = askBaseRef.current;
        setAskOpen(false);
        setAskBusy(false);
        setAskError('');
        startSlide(base.index, { fromRatio: base.ratio });
        window.setTimeout(() => {
          manualViewRef.current = false;
          setManualView(false);
          focusPage(base.index);
        }, 90);
      }, [startSlide, focusPage]);

      const startLecture = React.useCallback(async () => {
        if (!current) return;
        setGenerating(true);
        setStartError('');
        setProgress({ phase: 'planning', done: 0, total: 0, message: t('lectureProgressPlanning') });
        setNow(Date.now());
        await fetch(`${PROGRESS_ROUTE}?subject=${encodeURIComponent(data?.subject)}&lesson=${encodeURIComponent(current.id)}`, {
          method: 'DELETE', headers: { accept: 'application/json' }, credentials: 'same-origin',
        }).catch(() => {});
        try {
          const response = await fetch(GENERATE_ROUTE, {
            method: 'POST',
            headers: { 'content-type': 'application/json', accept: 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({ subject: data?.subject, lessonId: current.id }),
          });
          const body = await response.json().catch(() => ({}));
          if (!response.ok || !body.ok) throw new Error(body.error || `${response.status}`);
          await loadDeck();
          setGenerating(false);
        } catch (error) {
          if (error?.name === 'AbortError') return;
          setStartError(error?.message || String(error));
          setGenerating(false);
        }
      }, [current?.id, data?.subject, loadDeck, t]);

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
          if (askOpen) { closeAsk(); return; }
          onBack();
          return;
        }
        const tag = event.target?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (!state.deck || generating) return;
        // The timeline is not a seek bar: there is deliberately no way to
        // jump over a teaching step. Space is also disabled so reading or
        // answering cannot accidentally pause the voice.
        if (event.code === 'Space') { event.preventDefault(); }
      }, [askOpen, closeAsk, generating, onBack, state.deck]);

      React.useEffect(() => {
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
      }, [onKey]);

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
      const visibleNodes = board ? board.nodes.filter((node) => revealed.has(node.id)) : [];
      const currentSlide = deck?.slides?.[index];
      const caption = currentSlide ? narrationCaption(currentSlide.narration, ratio) : '';
      return h('section', { className: 'dlc-lecture' },
        h('header', { className: 'dlc-lectureHead' },
          h('div', { className: 'dlc-lectureTitle' },
            h('button', { className: 'dlc-lectureBack', type: 'button', onClick: onBack, 'aria-label': t('back') }, h(Icon, { name: 'prev', size: 17 })),
            h('div', { className: 'dlc-lectureTitleText' },
              h('span', { className: 'dlc-slideKicker' }, `${current.id} · ${t('lectureTitle')}`),
              h('h1', null, deck?.title || current.title),
            ),
          ),
          h('div', { className: 'dlc-lectureActions' },
            deck ? h('span', { className: 'dlc-lectureMeta' }, t('boardPage', { index: index + 1, total })) : null,
            h('span', { className: 'dlc-voicePill is-static' }, h(Icon, { name: 'volume', size: 15 }), config?.voice || config?.defaultVoice || 'mimo_default'),
            deck ? h('button', { className: 'dlc-ghostButton', type: 'button', onClick: exportJpeg, disabled: exporting, title: t('boardExport') }, h(Icon, { name: 'download', size: 16 }), exporting ? t('boardExporting') : t('boardExport')) : null,
          ),
        ),
        h('div', {
          className: `dlc-boardViewport ${dragging ? 'is-dragging' : ''}`,
          ref: viewportRef,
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
                h('button', { className: 'dlc-button dlc-primary', type: 'button', onClick: startLecture }, t('lectureProgressRetry')),
                h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: onChat }, t('goChat')),
              ) : h('p', { className: 'dlc-generationHint' }, t('lectureProgressHint')),
            ),
          ) : null,
          !state.loading && !state.error && !deck && !generating && !startError ? h('div', { className: 'dlc-lectureEmpty' },
            h('div', { className: 'dlc-emptyIcon' }, h(Icon, { name: 'book', size: 32 })),
            h('h1', null, t('noLecture')),
            h('p', null, t('noLectureDesc')),
            h('button', { className: 'dlc-button dlc-primary', type: 'button', onClick: startLecture }, t('generateLecture'), h(Icon, { name: 'arrow', size: 16 })),
            h('p', { className: 'dlc-lectureFoot' }, t('lectureEmptyHint')),
          ) : null,
          deck && board ? h('div', { className: `dlc-boardWorld ${dragging ? 'is-dragging' : ''}`, style: { transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.z})` } },
            h('svg', { className: 'dlc-boardWires', width: board.width, height: board.height, viewBox: `0 0 ${board.width} ${board.height}`, 'aria-hidden': true },
              h('defs', null,
                h('marker', { id: 'dlc-wire-arrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' },
                  h('path', { d: 'M 0 0 L 10 5 L 0 10 z', className: 'dlc-wireArrow' }),
                ),
              ),
              ...board.links.filter((link) => {
                const from = byId.get(link.from)
                const to = byId.get(link.to)
                return from && to
                  && from.slideIndex === index && to.slideIndex === index
                  && revealed.has(link.from) && revealed.has(link.to)
              }).map((link) => h('path', {
                key: link.id,
                d: wirePath(link, byId),
                pathLength: 1,
                className: `dlc-wire ${link.kind === 'chain' ? 'is-chain' : ''} is-in`,
                'marker-end': link.kind === 'chain' ? 'url(#dlc-wire-arrow)' : undefined,
              })),
            ),
            ...board.nodes.map((node) => {
              const duration = Math.max(0.035, (node.until || node.at + 0.08) - node.at);
              const write = node.kind === 'title' || node.slideIndex !== index
                ? 1 : clamp((ratio - node.at) / duration, 0, 1);
              return h(BoardNode, {
                key: node.id, node, t, write,
                dimmed: false,
                visible: node.slideIndex === index && revealed.has(node.id),
                active: activeNode === node.id,
                practiceState: answer,
                onPracticeChoose: chooseAnswer,
                onPracticeSubmit: submitAnswer,
                onPracticeSkip: skipAnswer,
                onPracticeContinue: continueAfterQuestion,
              });
            }),
          ) : null,
          deck && !started && !generating ? h('div', { className: 'dlc-startOverlay' },
            h('div', { className: 'dlc-startCard' },
              h('span', { className: 'dlc-generationKicker' }, 'AI LECTURE'),
              h('h2', null, deck.title),
              h('p', null, `${current.title} · ${t('lectureMinutes', { count: deck.estimatedMinutes })} · ${t('lectureTotalPages', { count: total })}`),
              h('div', { className: 'dlc-startPoints' }, ...(current.points || []).slice(0, 4).map((point, pointIndex) => h('span', { key: pointIndex }, `${pointIndex + 1}. ${point}`))),
              h('button', { className: 'dlc-button dlc-primary dlc-startButton', type: 'button', disabled: !config, onClick: () => startSlide(0, { reset: true }) }, h(Icon, { name: 'play', size: 18 }), t('boardStart')),
              h('p', { className: 'dlc-lectureFoot' }, config?.configured ? t('boardHint') : `${t('boardTextMode')} · ${t('ttsKeyMissing')}`),
            ),
          ) : null,
          deck && ended ? h('div', { className: 'dlc-startOverlay' },
            h('div', { className: 'dlc-startCard' },
              h('span', { className: 'dlc-generationKicker' }, 'COMPLETE'),
              h('h2', null, t('boardDone')),
              h('p', null, t('boardDoneHint')),
              h('div', { className: 'dlc-startActions' },
                h('button', { className: 'dlc-button dlc-primary', type: 'button', onClick: () => startSlide(0, { reset: true }) }, t('boardReplay')),
                h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: onBack }, t('back')),
              ),
            ),
          ) : null,
          deck && started && !ended ? h('div', { className: 'dlc-boardStatus' },
            h('span', { className: `dlc-liveDot ${playing ? 'is-live' : ''}` }),
            h('span', null, playing ? (busy ? t('boardTtsWaiting') : t('currentSlide')) : t('finishedSlide')),
            h('span', { className: 'dlc-boardRatio' }, `${Math.round(ratio * 100)}%`),
          ) : null,
          deck ? h('div', { className: `dlc-boardZoom ${manualView ? 'is-manual' : ''}` },
            h('button', { type: 'button', onClick: resetCanvas, title: manualView ? t('boardFollow') : t('boardReset'), 'aria-label': manualView ? t('boardFollow') : t('boardReset') }, h(Icon, { name: 'route', size: 15 })),
            manualView ? h('span', { className: 'dlc-boardManual' }, t('boardManual')) : null,
            h('span', null, `${Math.round(camera.z * 100)}%`),
          ) : null,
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
            h('p', { className: 'dlc-askLead' }, t('askBoardReady')),
            h('div', { className: 'dlc-askQuestion' },
              h('span', null, t('askYou')),
              h('p', null, askAnswer.question || askText),
            ),
            h('div', { className: 'dlc-askAnswer', role: 'status', 'aria-live': 'polite' },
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
              h('button', { className: 'dlc-button dlc-primary', type: 'button', onClick: continueListening }, t('askContinue'), h(Icon, { name: 'play', size: 14 })),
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
            ),
            h('small', { className: 'dlc-askGrounded' }, t('askGrounded')),
          ),
        ) : null,
        audioError && deck ? h('div', { className: 'dlc-ttsAlert', role: 'alert' },
          h('div', { className: 'dlc-ttsAlertText' }, h('strong', null, t('ttsAlertTitle')), h('p', null, audioError)),
          h('div', { className: 'dlc-ttsAlertActions' },
            h('button', { className: 'dlc-ttsAlertButton', type: 'button', onClick: () => startSlide(index) }, t('ttsRetry')),
          ),
        ) : null,
        deck && currentSlide ? h('footer', { className: 'dlc-dock' },
          h('div', { className: 'dlc-dockInner' },
            h('div', { className: 'dlc-segments is-readonly', role: 'progressbar', 'aria-valuemin': 1, 'aria-valuemax': total, 'aria-valuenow': index + 1, 'aria-label': t('slideOf', { index: index + 1, total }) },
              ...deck.slides.map((item, itemIndex) => h('span', {
                key: item.id,
                className: `${itemIndex === index ? 'is-active' : ''} ${itemIndex < index ? 'is-done' : ''}`,
              })),
            ),
            h('div', { className: 'dlc-dockRow' },
              h('div', { className: 'dlc-dockControls' },
                h('button', { className: 'dlc-dockPlay', type: 'button', onClick: toggle, disabled: busy && !playing, 'aria-label': playing ? t('pause') : t('play') }, busy ? h('span', { className: 'dlc-spinner' }) : h(Icon, { name: playing ? 'pause' : ended ? 'refresh' : 'play', size: 18 })),
              ),
              h('div', { className: 'dlc-dockText' },
                h('span', { className: 'dlc-dockKicker' }, !started ? t('lectureReady') : question ? t('boardQuestion') : playing ? t('currentSlide') : ended ? t('boardDone') : ratio >= 0.995 ? t('finishedSlide') : t('lecturePaused')),
                h('strong', null, currentSlide.kicker || currentSlide.title),
                h('p', {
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
              h('div', { className: 'dlc-dockMeta' }, h('span', null, `${index + 1} / ${total}`), h('small', null, formatSeconds(currentSlide.estimatedSeconds))),
            ),
          ),
        ) : null,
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

    function useKnowledge() {
      const [state, setState] = React.useState({ data: null, loading: false, error: null });
      const request = React.useRef(0);
      const load = React.useCallback(async (subject, quiet = false) => {
        if (!subject) return;
        const serial = ++request.current;
        if (!quiet) setState((old) => ({ ...old, loading: true, error: null }));
        try {
          const response = await fetch(`${KNOWLEDGE_ROUTE}?subject=${encodeURIComponent(subject)}`, {
            headers: { accept: 'application/json' }, credentials: 'same-origin',
          });
          const body = await response.json();
          if (!response.ok || !body.ok) throw new Error(body.error || `${response.status}`);
          if (serial === request.current) setState({ data: body, loading: false, error: null });
        } catch (error) {
          if (serial === request.current) setState((old) => ({ ...old, loading: false, error: error.message || String(error) }));
        }
      }, []);
      return { ...state, load };
    }

    function KnowledgeMap({ data, overview, t, onProbe, onOpenLesson }) {
      const [selectedId, setSelectedId] = React.useState(null);
      const selectedRef = React.useRef(null);
      const canvasRef = React.useRef(null);
      const graph = data?.graph;
      const byId = React.useMemo(() => new Map((graph?.nodes || []).map((node) => [node.id, node])), [graph]);
      const fallback = React.useMemo(() => {
        if (!graph) return null;
        const currentId = overview?.current?.lesson?.id;
        const points = graph.nodes.filter((node) => node.type === 'point');
        return points.find((node) => node.lessonId === currentId && node.status === 'todo')
          || points.find((node) => node.lessonId === currentId)
          || points.find((node) => node.status === 'todo')
          || points[0]
          || null;
      }, [graph, overview?.current?.lesson?.id]);
      const selected = selectedId ? byId.get(selectedId) : fallback;
      const owner = selected?.lessonId ? byId.get(`lesson:${selected.lessonId}`) : null;
      React.useEffect(() => {
        const canvas = canvasRef.current;
        const node = selectedRef.current;
        if (!canvas || !node) return;
        const canvasRect = canvas.getBoundingClientRect();
        const nodeRect = node.getBoundingClientRect();
        const delta = nodeRect.left - canvasRect.left - (canvas.clientWidth - nodeRect.width) / 2;
        canvas.scrollLeft = Math.max(0, canvas.scrollLeft + delta);
      }, [selected?.id]);
      const baseline = data?.baseline ?? overview?.plan?.goal?.baseline ?? null;
      const statusText = {
        learned: t('mapLearned'), verified: t('mapVerified'), 'needs-work': t('mapNeedsWork'), todo: t('todo'),
      };
      if (!graph) {
        return h('section', { className: 'dlc-card dlc-mapEmpty' },
          h('div', { className: 'dlc-emptyIcon' }, h(Icon, { name: 'map', size: 30 })),
          h('h2', null, t('knowledgeEmpty')),
          h('p', null, t('mapDetailHint')),
        );
      }
      const summary = graph.summary;
      const missingPoints = (overview?.plan?.stages || [])
        .reduce((total, stage) => total + stage.lessons.filter((lesson) => lesson.points.length === 0).length, 0);
      const stat = (label, value, tone) => h('div', { className: `dlc-mapStat ${tone ? `is-${tone}` : ''}` },
        h('strong', null, value), h('span', null, label));
      const evidence = owner?.evidence;
      return h('div', { className: 'dlc-mapView' },
        h('section', { className: 'dlc-card dlc-mapHero' },
          h('div', null,
            h('div', { className: 'dlc-eyebrow' }, h('span', { className: 'dlc-statusDot' }), t('knowledgeTitle'),
              h('span', { className: 'dlc-separator' }, '·'), t('planRevision', { revision: data.revision })),
            h('h2', null, data.title || overview?.plan?.title),
            h('p', { className: 'dlc-mapIntro' }, t('knowledgeIntro')),
            h('div', { className: 'dlc-mapStats' },
              stat(t('mapLessons'), `${summary.doneLessons}/${summary.lessons}`),
              stat(t('mapPoints'), summary.points),
              stat(t('mapLearned'), summary.learned, 'ok'),
              stat(t('mapVerified'), summary.verified, 'brand'),
              summary.needsWork ? stat(t('mapNeedsWork'), summary.needsWork, 'warn') : null,
            ),
          ),
          h('div', { className: `dlc-mapBaseline ${baseline ? '' : 'is-missing'}` },
            h(Icon, { name: baseline ? 'check' : 'help', size: 17 }),
            h('div', null,
              h('strong', null, t('baseline')),
              h('p', null, baseline
                ? baseline.skipped ? t('baselineSkipped') : baseline.summary
                : t('baselineMissing')),
              baseline && (baseline.held?.length || baseline.gaps?.length) ? h('div', { className: 'dlc-baselineTags' },
                ...(baseline.held || []).slice(0, 3).map((item, index) => h('span', { key: `held-${index}`, className: 'is-ok' }, `${t('baselineHeld')} · ${item}`)),
                ...(baseline.gaps || []).slice(0, 3).map((item, index) => h('span', { key: `gap-${index}`, className: 'is-warn' }, `${t('baselineGaps')} · ${item}`)),
              ) : null,
            ),
            !baseline || baseline.skipped ? h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: onProbe, title: t('probeHint') },
              h(Icon, { name: 'help', size: 15 }), t('probeCta')) : null,
          ),
        ),
        missingPoints ? h('p', { className: 'dlc-mapNote' }, t('mapMissingPoints', { count: missingPoints })) : null,
        h('div', { className: 'dlc-mapBody' },
          h('div', { className: 'dlc-mapCanvas', ref: canvasRef }, ...overview.plan.stages.map((stage, stageIndex) => {
            const done = stage.lessons.filter((lesson) => lesson.status === 'done').length;
            return h('section', { className: 'dlc-mapStage', key: stage.id },
              h('header', { className: 'dlc-mapStageHead' },
                h('span', null, `${String(stageIndex + 1).padStart(2, '0')}`),
                h('div', null, h('strong', null, stage.title), h('small', null, t('lessonCount', { done, total: stage.lessons.length }))),
              ),
              ...stage.lessons.map((lesson) => {
                const lessonNode = byId.get(`lesson:${lesson.id}`);
                return h('article', { className: `dlc-mapLesson is-${lesson.status}`, key: lesson.id },
                  h('button', {
                    className: `dlc-mapLessonHead ${selected?.id === lessonNode?.id ? 'is-selected' : ''}`,
                    type: 'button', onClick: () => setSelectedId(lessonNode?.id),
                  },
                    h('span', { className: 'dlc-lessonId' }, lesson.id),
                    h('span', { className: `dlc-lessonStatus is-${lesson.status}` }, t(lesson.status)),
                    h('strong', null, lesson.title),
                  ),
                  lesson.points.length === 0 ? h('button', {
                    className: 'dlc-mapNoPoints', type: 'button', onClick: () => setSelectedId(lessonNode?.id),
                  }, t('mapNoPoints'))
                    : h('div', { className: 'dlc-mapPoints' }, ...lesson.points.map((point, pointIndex) => {
                      const node = byId.get(`point:${lesson.id}:${pointIndex + 1}`);
                      const status = node?.status || (lesson.learnedPoints.includes(pointIndex + 1) ? 'learned' : 'todo');
                      return h('button', {
                        className: `dlc-mapPoint is-${status} ${selected?.id === node?.id ? 'is-selected' : ''}`,
                        type: 'button', key: pointIndex, ref: selected?.id === node?.id ? selectedRef : null,
                        onClick: () => setSelectedId(node?.id), title: point,
                      },
                        h('span', { className: 'dlc-pointDot' }, status === 'todo' ? pointIndex + 1 : h(Icon, { name: status === 'needs-work' ? 'clock' : 'check', size: 11 })),
                        h('span', { className: 'dlc-mapPointLabel' }, point),
                        status === 'needs-work' ? h('span', { className: 'dlc-mapPointFlag' }, statusText[status]) : null,
                      );
                    })),
                );
              }),
            );
          })),
          h('aside', { className: 'dlc-mapDetail' },
            h('div', { className: 'dlc-cardHead' },
              h('h2', null, t('mapDetail')),
              selected ? h('span', { className: `dlc-mapBadge is-${selected.status || owner?.status || 'todo'}` },
                selected.type === 'point' ? statusText[selected.status] || t('todo') : t(owner?.status || 'todo')) : null,
            ),
            !selected ? h('div', { className: 'dlc-mapDetailEmpty' }, h(Icon, { name: 'route', size: 24 }), h('p', null, t('mapDetailHint')))
              : h(React.Fragment, null,
                h('span', { className: 'dlc-kicker' }, selected.type === 'point'
                  ? t('mapPointOf', { id: selected.lessonId, index: selected.index, total: owner?.totalPoints || 0 })
                  : t('mapLessonNode')),
                h('h3', { className: 'dlc-mapDetailTitle' }, selected.label),
                selected.type === 'point' ? h('p', { className: 'dlc-mapDetailLesson' }, selected.lessonTitle) : null,
                h('div', { className: 'dlc-mapEvidence' },
                  h('strong', null, t('mapEvidence')),
                  evidence?.verify ? h('span', { className: evidence.verify.pass ? 'is-ok' : 'is-error' },
                    t('mapVerifyEvidence', { result: evidence.verify.pass ? t('mapPassed') : t('mapFailed') }) + ` · ${formatTime(evidence.verify.at)}`) : null,
                  evidence?.selfTest ? h('span', { className: evidence.selfTest.pass ? 'is-ok' : 'is-error' },
                    t('mapSelfTestEvidence', { result: evidence.selfTest.pass ? t('mapPassed') : t('mapFailed') }) + ` · ${formatTime(evidence.selfTest.at)}`) : null,
                  !evidence?.verify && !evidence?.selfTest ? h('span', { className: 'dlc-muted' }, t('mapNoEvidence')) : null,
                  evidence?.staleVerify ? h('span', { className: 'is-warn' }, t('mapStaleEvidence')) : null,
                ),
                h('button', { className: 'dlc-button dlc-secondary dlc-mapGo', type: 'button', onClick: () => onOpenLesson(selected.lessonId) },
                  h(Icon, { name: 'arrow', size: 15 }), t('mapGoLesson')),
              ),
          ),
        ),
        h('p', { className: 'dlc-mapHint' }, t('mapHint')),
      );
    }

    /* Keep the lecture page open across panel remounts. */
    let lectureViewMemory = false;
    let lectureSessionMemory = null;

    class PanelBoundary extends (React.Component || class {}) {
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

    function App({ ctx, t }) {
      const { data, loading, error, load } = useOverview();
      const knowledge = useKnowledge();
      const [view, setView] = React.useState('panel');
      const [selectedStage, setSelectedStage] = React.useState(null);
      const [showPlan, setShowPlan] = React.useState(false);
      const [actionError, setActionError] = React.useState('');
      const [lectureOpen, setLectureOpenState] = React.useState(lectureViewMemory);
      const setLectureOpen = React.useCallback((value) => {
        lectureViewMemory = value;
        setLectureOpenState(value);
      }, []);
      const generationSession = React.useRef(lectureSessionMemory);
      React.useEffect(() => { setSelectedStage(data?.current?.stageId || null); }, [data?.subject, data?.current?.stageId]);
      React.useEffect(() => { if (!data?.current) setLectureOpen(false); }, [data?.current?.lesson?.id]);
      React.useEffect(() => {
        if (view === 'map' && data?.subject) knowledge.load(data.subject);
      }, [view, data?.subject, knowledge.load]);
      const openChat = React.useCallback((prompt) => {
        setActionError('');
        const workspace = ctx.get('uiWorkspace');
        if (typeof workspace?.startSession !== 'function') {
          setActionError(t('sessionStartFailed'));
          return;
        }
        try {
          // startSession's replaceMain(..., 'reveal') closes the panel atomically.
          // Closing it first would abort the navigation started here.
          workspace.startSession(undefined, { prompt, whenDraftExists: 'append' });
        } catch (error) {
          console.warn('learning-coach: could not start session', error);
          setActionError(t('sessionStartFailed'));
        }
      }, [ctx]);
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
      const openSession = React.useCallback(() => openChat(continuePrompt), [openChat, continuePrompt]);
      const createPlan = React.useCallback(() => openChat(t('createPrompt')), [openChat, t]);
      const openLesson = React.useCallback((lessonId) => {
        const lesson = data?.plan?.stages?.flatMap((stage) => stage.lessons).find((item) => item.id === lessonId);
        if (!lesson) return;
        openChat(t('lessonPrompt', { subject: data?.subject, id: lesson.id, title: lesson.title }));
      }, [data?.plan, data?.subject, openChat, t]);
      const startProbe = React.useCallback(() => {
        openChat(t('probePrompt', { subject: data?.subject }));
      }, [data?.subject, openChat, t]);
      const refresh = React.useCallback(() => {
        load(data?.subject);
        if (view === 'map') knowledge.load(data?.subject);
      }, [data?.subject, knowledge.load, load, view]);
      const generateLecture = React.useCallback(async () => {
        if (!current) return;
        const prompt = t('lecturePrompt', { subject: data?.subject, id: current.id, title: current.title });
        const sessions = ctx.get('sessions');
        const workspace = ctx.get('uiWorkspace');
        const layout = layoutService || ctx.get('layout');
        if (typeof workspace?.startSession !== 'function' || typeof sessions?.scope !== 'function') {
          throw new Error(t('lectureStartFailed'));
        }
        const sleep = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
        const before = workspace.mainReference?.sessionId;
        try {
          workspace.startSession(undefined, { clearPreviousDraft: true });
          let sessionId = null;
          for (let attempt = 0; attempt < 60; attempt += 1) {
            const candidate = workspace.mainReference?.sessionId;
            if (candidate && (candidate !== before || attempt >= 40)) { sessionId = candidate; break; }
            await sleep(50);
          }
          if (!sessionId) throw new Error(t('lectureSendFailed'));
          lectureSessionMemory = sessionId;
          generationSession.current = sessionId;
          let scoped = null;
          for (let attempt = 0; !scoped && attempt < 30; attempt += 1) {
            scoped = sessions.scope(sessionId);
            if (!scoped) await sleep(100);
          }
          const conversation = scoped?.get?.('conversation');
          if (typeof conversation?.send !== 'function') throw new Error(t('lectureSendFailed'));
          const sending = conversation.send(prompt);
          sending.catch((error) => { console.warn('learning-coach: lecture send failed', error); });
          await sleep(200);
        } finally {
          if (typeof layout?.selectPanel === 'function') layout.selectPanel(PANEL_ID);
        }
      }, [current, data?.subject, ctx, t]);
      const closePlan = React.useCallback(() => setShowPlan(false), []);
      const refreshError = data?.plan && (error || data.error) ? (error || data.error) : null;
      const knowledgeForSubject = knowledge.data && knowledge.data.subject === data?.subject ? knowledge.data : null;
      const mapView = view !== 'map' ? null
        : knowledge.error && !knowledgeForSubject ? h('div', { className: 'dlc-card dlc-error', role: 'alert' },
          h('h2', null, t('knowledgeError')), h('p', null, knowledge.error),
          h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: () => knowledge.load(data?.subject) }, t('retry')))
          : knowledgeForSubject?.graph ? h(KnowledgeMap, { data: knowledgeForSubject, overview: data, t, onProbe: startProbe, onOpenLesson: openLesson })
            : knowledge.loading || data?.subject ? h('div', { className: 'dlc-loading', role: 'status' }, h('span', { className: 'dlc-spinner' }), t('knowledgeLoading'))
              : h('section', { className: 'dlc-card dlc-mapEmpty' }, h('h2', null, t('knowledgeEmpty')));
      return h('div', { className: 'dlc-panel', 'data-panel': PANEL_ID },
        !lectureOpen ? h('header', { className: 'dlc-topbar' },
          h('div', { className: 'dlc-heading' },
            h('div', { className: 'dlc-mark' }, h(Icon, { name: 'book', size: 21 })),
            h('div', null, h('div', { className: 'dlc-titleRow' }, h('h1', null, t('title')), h('span', { className: 'dlc-readonly' }, t('readOnly'))), h('p', null, t('subtitle'))),
          ),
          h('div', { className: 'dlc-topActions' },
            data?.plan && !lectureOpen ? h('div', { className: 'dlc-viewSwitch', role: 'group', 'aria-label': t('title') },
              h('button', { className: view === 'panel' ? 'is-active' : '', type: 'button', onClick: () => setView('panel'), 'aria-pressed': view === 'panel' },
                h(Icon, { name: 'book', size: 14 }), t('viewPanel')),
              h('button', { className: view === 'map' ? 'is-active' : '', type: 'button', onClick: () => setView('map'), 'aria-pressed': view === 'map' },
                h(Icon, { name: 'map', size: 14 }), t('viewMap')),
            ) : null,
            data && data?.subjects.length && !lectureOpen ? h('select', {
              className: 'dlc-subject', value: data?.subject || '', onChange: (event) => load(event.target.value), 'aria-label': t('studyData'),
            }, ...data?.subjects.map((item) => h('option', { key: item.subject, value: item.subject }, `${item.subject} · ${item.title}`))) : null,
            !lectureOpen && view === 'panel' && current ? h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: () => setLectureOpen(true) }, h(Icon, { name: 'play', size: 15 }), t('lecture')) : null,
            !lectureOpen ? h('button', { className: 'dlc-button dlc-secondary dlc-refresh', type: 'button', onClick: refresh, disabled: loading || knowledge.loading }, h(Icon, { name: 'refresh', size: 15 }), t('refresh')) : null,
          ),
        ) : null,
        h('main', { className: `dlc-content ${lectureOpen ? 'dlc-contentLecture' : ''}` },
          lectureOpen ? h(LectureView, { data, t, onBack: () => setLectureOpen(false), onGenerate: generateLecture, onChat: openChatPanel }) : h(React.Fragment, null,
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
          data?.plan && view === 'panel' ? h(React.Fragment, null,
            h(Hero, { data, t, onContinue: openSession, onPlan: () => setShowPlan(true) }),
            h('div', { className: 'dlc-row dlc-rowA' }, h(CurrentLesson, { current: data.current, t, onContinue: openSession }), h(LearningPoints, { current: data.current, t })),
            h('div', { className: 'dlc-row dlc-rowB' }, h(Roadmap, { data, t, selectedStage, onStage: setSelectedStage, onPlan: () => setShowPlan(true) }), h(Recent, { data, t })),
            h('footer', { className: 'dlc-footer' }, `${t('studyData')} · ${data.dataDir}`),
          ) : null,
          data?.plan && view === 'map' ? h(React.Fragment, null,
            knowledge.error && knowledge.data ? h('div', { className: 'dlc-inlineError', role: 'alert' },
              h(Icon, { name: 'clock', size: 15 }), h('span', null, `${t('knowledgeError')} · ${knowledge.error}`),
              h('button', { className: 'dlc-textButton', type: 'button', onClick: () => knowledge.load(data?.subject) }, t('retry'))) : null,
            mapView,
            h('footer', { className: 'dlc-footer' }, `${t('studyData')} · ${data.dataDir}`),
          ) : null,
          ),
        ),
        showPlan && data?.plan ? h(PlanDialog, { data, t, onClose: closePlan }) : null,
      );
    }

    const STYLE = `
.dlc-crash{height:100%;padding:26px;overflow:auto;background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,#1f2328);font:12px/1.6 ui-monospace,SFMono-Regular,Consolas,monospace}.dlc-crash h2{margin:0 0 12px;font:600 18px/1.4 inherit}.dlc-crash pre{white-space:pre-wrap;padding:14px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:8px;background:var(--dsw-alias-bg-layer-2,#f6f8fa)}.dlc-crash button{margin-top:12px;padding:6px 12px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:6px;background:var(--dsw-alias-bg-layer-2,#f6f8fa);color:inherit}
.dlc-host,.dlc-panel{height:100%;min-height:0;min-width:0}.dlc-panel{position:relative;display:flex;flex-direction:column;width:100%;background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,#1f2328);font-family:inherit;overflow:hidden}
.dlc-panel *{box-sizing:border-box}.dlc-panel button,.dlc-panel select{font:inherit}.dlc-panel button{cursor:pointer}.dlc-panel button:disabled{cursor:default;opacity:.55}
.dlc-topbar{flex:none;min-width:0;width:100%;min-height:82px;padding:16px 26px;display:flex;align-items:center;justify-content:space-between;gap:20px;border-bottom:1px solid var(--dsw-alias-border-l2,#e5e7eb);background:var(--dsw-alias-bg-layer-1,#fff)}
.dlc-heading,.dlc-titleRow,.dlc-topActions,.dlc-actions,.dlc-cardHead,.dlc-titleWithBadge,.dlc-currentFoot,.dlc-eyebrow,.dlc-chips,.dlc-progressMeta{display:flex;align-items:center}.dlc-heading{gap:12px;min-width:0}.dlc-mark{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;color:var(--dsw-alias-brand-primary,#4f6ef7);background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 12%,transparent)}
.dlc-titleRow{gap:10px}.dlc-heading h1{font-size:20px;line-height:26px;margin:0;font-weight:650}.dlc-heading p{margin:2px 0 0;color:var(--dsw-alias-label-secondary,#5c6570);font-size:12px}.dlc-readonly,.dlc-count,.dlc-badge,.dlc-lessonId{font-size:11px;line-height:18px;padding:0 7px;border-radius:5px;color:var(--dsw-alias-label-secondary,#5c6570);background:var(--dsw-alias-bg-layer-2,#f6f8fa);border:1px solid var(--dsw-alias-border-l2,#e5e7eb)}
.dlc-topActions{gap:10px;min-width:0;flex-wrap:wrap;justify-content:flex-end}.dlc-subject{max-width:min(380px,42vw);min-width:0;height:34px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:8px;padding:0 30px 0 10px;color:var(--dsw-alias-label-primary,#1f2328);background:var(--dsw-alias-bg-layer-2,#f6f8fa);text-overflow:ellipsis;white-space:nowrap;overflow:hidden}
.dlc-button{border-radius:8px;min-height:34px;padding:7px 13px;display:inline-flex;align-items:center;justify-content:center;gap:7px;border:1px solid transparent;font-size:12px;font-weight:600}.dlc-primary{color:var(--dsw-alias-label-primary-foreground,#fff);background:var(--dsw-alias-button-primary-fill,var(--dsw-alias-brand-primary,#4f6ef7));border-color:var(--dsw-alias-button-primary-fill,var(--dsw-alias-brand-primary,#4f6ef7))}.dlc-primary:hover:not(:disabled){filter:brightness(1.06)}
.dlc-secondary{color:var(--dsw-alias-label-primary,#1f2328);background:var(--dsw-alias-bg-layer-2,#f6f8fa);border-color:var(--dsw-alias-border-l2,#e5e7eb)}.dlc-secondary:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,#f0f2f5)}
.dlc-content{flex:1;min-width:0;width:100%;min-height:0;overflow:auto;padding:22px 26px 16px;background:var(--dsw-alias-bg-layer-2,#f6f8fa)}.dlc-card{border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:14px;background:var(--dsw-alias-bg-layer-1,#fff);box-shadow:0 1px 2px color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 3%,transparent)}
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
.dlc-baselineChip{max-width:330px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.dlc-goalBaseline{margin-top:14px;padding-top:12px;border-top:1px solid var(--dsw-alias-border-l2,#e5e7eb)}.dlc-goalBaseline h3{font-size:11px;margin:0 0 5px}.dlc-goalBaseline p{font-size:11px;line-height:18px;margin:0 0 3px}
.dlc-viewSwitch{display:flex;align-items:center;gap:2px;padding:3px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:9px;background:var(--dsw-alias-bg-layer-2,#f6f8fa)}
.dlc-viewSwitch button{display:inline-flex;align-items:center;gap:5px;border:0;border-radius:6px;padding:5px 9px;background:transparent;color:var(--dsw-alias-label-secondary,#5c6570);font-size:11px;line-height:16px;white-space:nowrap}
.dlc-viewSwitch button.is-active{background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-brand-primary,#4f6ef7);font-weight:650;box-shadow:0 1px 2px color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 8%,transparent)}
.dlc-mapView{display:flex;flex-direction:column}
.dlc-mapHero{display:flex;justify-content:space-between;align-items:flex-start;gap:24px;padding:22px 24px;background:linear-gradient(120deg,color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 7%,var(--dsw-alias-bg-layer-1,#fff)),var(--dsw-alias-bg-layer-1,#fff) 62%)}
.dlc-mapHero>div:first-child{min-width:0;flex:1}.dlc-mapHero h2{margin:7px 0 6px;font-size:22px;line-height:30px;letter-spacing:-.2px}.dlc-mapIntro{max-width:680px;margin:0;color:var(--dsw-alias-label-secondary,#5c6570);font-size:12px;line-height:19px}
.dlc-mapStats{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.dlc-mapStat{min-width:62px;padding:6px 9px;border-radius:8px;background:var(--dsw-alias-bg-layer-2,#f6f8fa);border:1px solid var(--dsw-alias-border-l2,#e5e7eb)}.dlc-mapStat strong{display:block;font-size:16px;line-height:20px}.dlc-mapStat span{display:block;font-size:9px;color:var(--dsw-alias-label-tertiary,#8b93a1)}.dlc-mapStat.is-ok strong{color:var(--dsw-alias-state-success-primary,#297a4b)}.dlc-mapStat.is-brand strong{color:var(--dsw-alias-brand-primary,#4f6ef7)}.dlc-mapStat.is-warn strong{color:var(--dsw-alias-state-warn-primary,#9a6700)}
.dlc-mapBaseline{flex:none;width:min(330px,38%);display:flex;align-items:flex-start;gap:9px;padding:12px;border-radius:10px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-success-primary,#297a4b) 28%,var(--dsw-alias-border-l2,#e5e7eb));background:color-mix(in srgb,var(--dsw-alias-state-success-primary,#297a4b) 5%,var(--dsw-alias-bg-layer-1,#fff));color:var(--dsw-alias-state-success-primary,#297a4b)}
.dlc-mapBaseline.is-missing{color:var(--dsw-alias-state-warn-primary,#9a6700);border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary,#9a6700) 28%,var(--dsw-alias-border-l2,#e5e7eb));background:color-mix(in srgb,var(--dsw-alias-state-warn-primary,#9a6700) 6%,var(--dsw-alias-bg-layer-1,#fff))}
.dlc-mapBaseline>div{min-width:0;flex:1}.dlc-mapBaseline strong{display:block;font-size:10px;letter-spacing:.3px}.dlc-mapBaseline p{margin:3px 0 0;font-size:11px;line-height:17px;color:var(--dsw-alias-label-primary,#1f2328);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.dlc-baselineTags{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.dlc-baselineTags span{font-size:9px;line-height:16px;padding:0 6px;border-radius:4px;background:var(--dsw-alias-bg-layer-2,#f6f8fa);color:var(--dsw-alias-label-secondary,#5c6570);max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.dlc-mapBaseline .dlc-button{flex:none;align-self:center;min-height:30px;padding:5px 9px;font-size:10px}
.dlc-mapBody{display:grid;grid-template-columns:minmax(0,1fr) 286px;gap:16px;margin-top:16px;align-items:start}
.dlc-mapCanvas{display:flex;gap:12px;min-width:0;overflow-x:auto;padding:2px 2px 12px;scrollbar-width:thin}
.dlc-mapStage{flex:0 0 228px;min-width:0;padding:12px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:12px;background:var(--dsw-alias-bg-layer-1,#fff);box-shadow:0 1px 2px color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 3%,transparent)}
.dlc-mapStageHead{display:flex;align-items:flex-start;gap:8px;padding:2px 2px 10px;border-bottom:1px solid var(--dsw-alias-border-l2,#e5e7eb)}.dlc-mapStageHead>span{flex:none;width:24px;height:24px;border-radius:7px;display:grid;place-items:center;font-size:10px;font-weight:650;color:var(--dsw-alias-brand-primary,#4f6ef7);background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 10%,transparent)}.dlc-mapStageHead strong{display:block;font-size:12px;line-height:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dlc-mapStageHead small{display:block;font-size:9px;color:var(--dsw-alias-label-tertiary,#8b93a1);margin-top:2px}
.dlc-mapLesson{margin-top:10px;padding:8px;border:1px solid transparent;border-radius:9px;background:var(--dsw-alias-bg-layer-2,#f6f8fa)}.dlc-mapLesson.is-todo{background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 4%,var(--dsw-alias-bg-layer-2,#f6f8fa))}
.dlc-mapLessonHead{display:flex;align-items:center;gap:5px;width:100%;border:0;background:transparent;text-align:left;padding:3px;border-radius:6px}.dlc-mapLessonHead:hover{background:var(--dsw-alias-interactive-bg-hover,#f0f2f5)}.dlc-mapLessonHead.is-selected{box-shadow:inset 0 0 0 1px var(--dsw-alias-brand-primary,#4f6ef7)}.dlc-mapLessonHead strong{display:block;width:100%;font-size:10px;line-height:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dlc-mapLessonHead .dlc-lessonId{flex:none}.dlc-mapLessonHead .dlc-lessonStatus{flex:none;margin-left:auto}
.dlc-mapPoints{position:relative;margin-top:5px;padding-left:11px}.dlc-mapPoints:before{content:'';position:absolute;left:4px;top:8px;bottom:8px;width:1px;background:var(--dsw-alias-border-l2,#e5e7eb)}
.dlc-mapPoint{position:relative;display:flex;align-items:flex-start;gap:6px;width:100%;border:0;background:transparent;text-align:left;padding:5px 5px;border-radius:6px;color:var(--dsw-alias-label-secondary,#5c6570)}.dlc-mapPoint:hover{background:var(--dsw-alias-interactive-bg-hover,#f0f2f5)}.dlc-mapPoint.is-selected{background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 9%,transparent);color:var(--dsw-alias-label-primary,#1f2328)}
.dlc-pointDot{position:absolute;left:-11px;top:7px;width:13px;height:13px;border-radius:50%;display:grid;place-items:center;font-size:7px;font-weight:650;background:var(--dsw-alias-bg-layer-1,#fff);border:1px solid var(--dsw-alias-border-l2,#e5e7eb);color:var(--dsw-alias-label-tertiary,#8b93a1);z-index:1}
.dlc-mapPoint.is-learned .dlc-pointDot{color:var(--dsw-alias-state-success-primary,#297a4b);border-color:var(--dsw-alias-state-success-primary,#297a4b);background:color-mix(in srgb,var(--dsw-alias-state-success-primary,#297a4b) 10%,var(--dsw-alias-bg-layer-1,#fff))}.dlc-mapPoint.is-verified .dlc-pointDot{color:#fff;border-color:var(--dsw-alias-brand-primary,#4f6ef7);background:var(--dsw-alias-brand-primary,#4f6ef7)}.dlc-mapPoint.is-needs-work .dlc-pointDot{color:var(--dsw-alias-state-warn-primary,#9a6700);border-color:var(--dsw-alias-state-warn-primary,#9a6700)}
.dlc-mapPointLabel{font-size:10px;line-height:14px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.dlc-mapPoint.is-verified .dlc-mapPointLabel{color:var(--dsw-alias-brand-primary,#4f6ef7)}.dlc-mapPointFlag{flex:none;font-size:8px;line-height:14px;padding:0 4px;border-radius:3px;color:var(--dsw-alias-state-warn-primary,#9a6700);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary,#9a6700) 9%,transparent)}
.dlc-mapNoPoints{display:block;width:100%;padding:7px 5px 3px;border:0;background:transparent;text-align:left;font-size:9px;color:var(--dsw-alias-label-tertiary,#8b93a1)}.dlc-mapNoPoints:hover{color:var(--dsw-alias-brand-primary,#4f6ef7)}
.dlc-mapNote{margin:0;padding:9px 12px;border-radius:8px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-warn-primary,#9a6700) 22%,var(--dsw-alias-border-l2,#e5e7eb));background:color-mix(in srgb,var(--dsw-alias-state-warn-primary,#9a6700) 5%,var(--dsw-alias-bg-layer-1,#fff));font-size:10px;line-height:17px;color:var(--dsw-alias-label-secondary,#5c6570)}
.dlc-mapDetail{position:sticky;top:0;padding:17px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:12px;background:var(--dsw-alias-bg-layer-1,#fff);box-shadow:0 1px 2px color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 3%,transparent)}
.dlc-mapDetailEmpty{text-align:center;padding:34px 8px;color:var(--dsw-alias-label-tertiary,#8b93a1)}.dlc-mapDetailEmpty p{font-size:11px;line-height:17px;margin:9px 0 0}
.dlc-mapDetailTitle{margin:8px 0 4px;font-size:15px;line-height:21px}.dlc-mapDetailLesson{margin:0;font-size:10px;color:var(--dsw-alias-label-secondary,#5c6570)}
.dlc-mapBadge{font-size:9px;line-height:18px;padding:0 7px;border-radius:5px;color:var(--dsw-alias-label-secondary,#5c6570);background:var(--dsw-alias-bg-layer-2,#f6f8fa)}.dlc-mapBadge.is-verified{color:#fff;background:var(--dsw-alias-brand-primary,#4f6ef7)}.dlc-mapBadge.is-learned,.dlc-mapBadge.is-done{color:var(--dsw-alias-state-success-primary,#297a4b);background:color-mix(in srgb,var(--dsw-alias-state-success-primary,#297a4b) 10%,transparent)}.dlc-mapBadge.is-needs-work{color:var(--dsw-alias-state-warn-primary,#9a6700);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary,#9a6700) 10%,transparent)}
.dlc-mapEvidence{display:flex;flex-direction:column;gap:5px;margin-top:15px;padding:10px;border-radius:8px;background:var(--dsw-alias-bg-layer-2,#f6f8fa)}.dlc-mapEvidence strong{font-size:9px;text-transform:uppercase;letter-spacing:.3px;color:var(--dsw-alias-label-tertiary,#8b93a1)}.dlc-mapEvidence span{font-size:10px;line-height:15px}.dlc-mapEvidence .is-ok{color:var(--dsw-alias-state-success-primary,#297a4b)}.dlc-mapEvidence .is-error{color:var(--dsw-alias-state-error-primary,#cf222e)}.dlc-mapEvidence .is-warn{color:var(--dsw-alias-state-warn-primary,#9a6700)}
.dlc-mapGo{width:100%;margin-top:14px}.dlc-mapHint{margin:12px 0 0;text-align:center;font-size:10px;color:var(--dsw-alias-label-tertiary,#8b93a1)}.dlc-mapEmpty{max-width:520px;margin:48px auto;padding:38px;text-align:center}.dlc-mapEmpty h2{font-size:18px;margin:0 0 8px}.dlc-mapEmpty p{font-size:12px;line-height:19px;color:var(--dsw-alias-label-secondary,#5c6570)}
.dlc-inlineError{display:flex;align-items:center;gap:9px;margin:0 0 12px;padding:10px 12px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary,#cf222e) 35%,var(--dsw-alias-border-l2,#e5e7eb));border-radius:9px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#cf222e) 7%,var(--dsw-alias-bg-layer-1,#fff));color:var(--dsw-alias-state-error-primary,#cf222e);font-size:11px}.dlc-inlineError>span{flex:1;min-width:0;overflow-wrap:anywhere}.dlc-inlineError .dlc-textButton{color:inherit}.dlc-loading{min-height:300px;display:flex;align-items:center;justify-content:center;gap:10px;color:var(--dsw-alias-label-secondary,#5c6570);font-size:13px}.dlc-spinner{width:18px;height:18px;border:2px solid var(--dsw-alias-border-l2,#e5e7eb);border-top-color:var(--dsw-alias-brand-primary,#4f6ef7);border-radius:50%;animation:dlc-spin .8s linear infinite}@keyframes dlc-spin{to{transform:rotate(360deg)}}
.dlc-empty,.dlc-error{max-width:620px;margin:60px auto;padding:46px;text-align:center}.dlc-emptyIcon{width:68px;height:68px;border-radius:20px;margin:0 auto 18px;display:grid;place-items:center;color:var(--dsw-alias-brand-primary,#4f6ef7);background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 10%,transparent)}.dlc-empty h1,.dlc-error h2{font-size:22px;margin:0 0 10px}.dlc-empty p,.dlc-error p{color:var(--dsw-alias-label-secondary,#5c6570);font-size:13px;line-height:21px;max-width:460px;margin:0 auto 22px}.dlc-error{border-color:var(--dsw-alias-state-error-primary,#cf222e)}.dlc-muted,.dlc-emptyInline{color:var(--dsw-alias-label-secondary,#5c6570);font-size:12px;line-height:20px}.dlc-complete{text-align:center;padding:36px 10px;color:var(--dsw-alias-state-success-primary,#297a4b)}.dlc-complete h3{color:var(--dsw-alias-label-primary,#1f2328);margin:12px 0 6px}.dlc-complete p{color:var(--dsw-alias-label-secondary,#5c6570);font-size:12px;line-height:20px}
.dlc-dialogBackdrop{position:absolute;inset:0;z-index:20;display:grid;place-items:center;padding:30px;background:var(--dsw-alias-bg-mask-1,rgba(0,0,0,.32))}.dlc-dialog{width:min(820px,100%);max-height:100%;display:flex;flex-direction:column;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:16px;background:var(--dsw-alias-bg-layer-1,#fff);box-shadow:0 20px 50px var(--dsw-alias-bg-mask-3,rgba(0,0,0,.24));overflow:hidden}.dlc-dialog>header{display:flex;justify-content:space-between;align-items:center;padding:20px 24px;border-bottom:1px solid var(--dsw-alias-border-l2,#e5e7eb)}.dlc-dialog>header h2{margin:3px 0 0;font-size:19px}.dlc-iconButton{width:32px;height:32px;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary,#5c6570);display:grid;place-items:center}.dlc-iconButton:hover{background:var(--dsw-alias-interactive-bg-hover,#f0f2f5)}.dlc-dialogBody{overflow:auto;padding:22px 24px}.dlc-goalSheet{padding:17px;border-radius:10px;background:var(--dsw-alias-bg-layer-2,#f6f8fa)}.dlc-goalSheet h3{font-size:12px;margin:0 0 7px}.dlc-goalSheet p,.dlc-goalSheet li{font-size:12px;line-height:20px;color:var(--dsw-alias-label-secondary,#5c6570)}.dlc-goalSheet p{margin:0}.dlc-goalSheet dl{display:flex;gap:35px;margin:13px 0}.dlc-goalSheet dl div{display:flex;gap:8px;font-size:11px}.dlc-goalSheet dt{color:var(--dsw-alias-label-tertiary,#8b93a1)}.dlc-goalSheet dd{margin:0}.dlc-planStage{margin-top:22px}.dlc-planStage>h3{font-size:14px;margin:0 0 9px}.dlc-planStage article{display:flex;align-items:flex-start;gap:12px;padding:11px 0;border-bottom:1px solid var(--dsw-alias-border-l2,#e5e7eb)}.dlc-planStage article>span{flex:none;margin-top:3px}.dlc-planStage strong{font-size:12px}.dlc-planStage p{margin:4px 0 0;color:var(--dsw-alias-label-secondary,#5c6570);font-size:11px;line-height:18px}
@media(max-width:1050px){.dlc-row{grid-template-columns:1fr}.dlc-hero{padding:22px}.dlc-stageLessons{grid-template-columns:repeat(2,minmax(0,1fr))}.dlc-mapHero{flex-direction:column}.dlc-mapBaseline{width:100%}.dlc-mapBody{grid-template-columns:1fr}.dlc-mapDetail{position:static}}@media(max-width:700px){.dlc-topbar{align-items:flex-start;padding:14px;flex-direction:column}.dlc-topActions{width:100%;flex-wrap:wrap}.dlc-subject{flex:1;min-width:0}.dlc-content{padding:14px}.dlc-hero{flex-direction:column;align-items:flex-start}.dlc-progress{align-self:center}.dlc-stageBar{grid-template-columns:1fr}.dlc-stageTrack{margin-bottom:3px}.dlc-stageLessons{grid-template-columns:1fr}.dlc-dialogBackdrop{padding:12px}.dlc-mapHero{padding:16px}.dlc-mapStage{flex-basis:212px}.dlc-mapStats{gap:5px}.dlc-mapStat{min-width:55px;padding:5px 7px}}
.dlc-contentLecture{padding:0;overflow:hidden;background:var(--dsw-alias-bg-layer-2,#f6f8fa)}
.dlc-lecture{position:relative;height:100%;min-height:0;display:flex;flex-direction:column;color:var(--dsw-alias-label-primary,#1f2328);background:
radial-gradient(circle at 82% 4%,color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 7%,transparent),transparent 38%),
var(--dsw-alias-bg-layer-2,#f6f8fa);overflow:hidden}
.dlc-lectureHead{flex:none;height:64px;padding:0 20px;display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:1px solid var(--dsw-alias-border-l2,#e5e7eb);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#fff) 88%,transparent);backdrop-filter:blur(10px);z-index:6}
.dlc-lectureTitle{display:flex;align-items:center;gap:12px;min-width:0}.dlc-lectureTitleText{min-width:0}
.dlc-lectureTitle h1{margin:2px 0 0;font-size:15px;line-height:20px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dlc-lectureBack{flex:none;width:34px;height:34px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:9px;background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-secondary,#5c6570);display:grid;place-items:center}
.dlc-lectureBack:hover{background:var(--dsw-alias-interactive-bg-hover,#f0f2f5);color:var(--dsw-alias-label-primary,#1f2328)}
.dlc-lectureActions{display:flex;align-items:center;gap:8px;min-width:0}.dlc-lectureMeta{font-size:10px;color:var(--dsw-alias-label-tertiary,#8b93a1);white-space:nowrap;font-variant-numeric:tabular-nums}
.dlc-voicePill{height:32px;display:inline-flex;align-items:center;gap:6px;padding:0 10px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:999px;background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-secondary,#5c6570);font-size:11px;white-space:nowrap}
.dlc-voicePill:hover{background:var(--dsw-alias-interactive-bg-hover,#f0f2f5)}
.dlc-voicePill.is-static,.dlc-voicePill.is-static:hover{cursor:default;background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-tertiary,#8b93a1)}
.dlc-ghostButton{height:32px;display:inline-flex;align-items:center;gap:6px;padding:0 10px;border:1px solid transparent;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary,#5c6570);font-size:11px;white-space:nowrap}
.dlc-ghostButton:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,#f0f2f5);color:var(--dsw-alias-label-primary,#1f2328)}

.dlc-boardViewport{position:relative;flex:1;min-height:0;overflow:hidden;cursor:grab;touch-action:none;background-image:radial-gradient(circle at 1px 1px,color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 12%,transparent) 1px,transparent 0);background-size:26px 26px}
.dlc-boardViewport.is-dragging{cursor:grabbing}
.dlc-boardWorld{position:absolute;left:0;top:0;transform-origin:0 0;transition:transform .55s cubic-bezier(.2,.8,.2,1);will-change:transform}
.dlc-boardWorld.is-dragging{transition:none}
.dlc-boardWires{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}
.dlc-wire{fill:none;stroke:var(--dsw-alias-border-l2,#e5e7eb);stroke-width:1.7;opacity:.2;stroke-dasharray:1;stroke-dashoffset:1;transition:opacity .6s ease,stroke-dashoffset 1.1s cubic-bezier(.3,.8,.3,1)}
.dlc-wire.is-in{opacity:.62;stroke-dashoffset:0}
.dlc-wire.is-chain{stroke:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 55%,var(--dsw-alias-border-l2,#e5e7eb));stroke-width:2}
.dlc-wireArrow{fill:var(--dsw-alias-brand-primary,#4f6ef7)}
.dlc-bnode{position:absolute;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:16px;background:var(--dsw-alias-bg-layer-1,#fff);box-shadow:0 10px 26px color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 5%,transparent);overflow:hidden;opacity:0;transform:translateY(16px) scale(.975);transition:opacity .46s ease,transform .46s cubic-bezier(.2,.8,.2,1),border-color .2s,box-shadow .2s;cursor:default}
.dlc-bnode.is-in{opacity:1;transform:none}
.dlc-bnode.is-in.is-dim{opacity:.14}
.dlc-bnode.is-active{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 60%,var(--dsw-alias-border-l2,#e5e7eb));box-shadow:0 16px 34px color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 14%,transparent)}
.dlc-bnode.is-title{padding:22px 26px;background:linear-gradient(135deg,color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 9%,var(--dsw-alias-bg-layer-1,#fff)),var(--dsw-alias-bg-layer-1,#fff) 70%)}
.dlc-bnodeKicker{color:var(--dsw-alias-brand-primary,#4f6ef7);font-size:10px;font-weight:750;letter-spacing:.14em;text-transform:uppercase}
.dlc-bnode.is-title h3{margin:9px 0 0;font-size:24px;line-height:32px;letter-spacing:-.4px;font-weight:680;color:var(--dsw-alias-label-primary,#1f2328)}
.dlc-bnode.is-text{padding:22px 26px}
.dlc-bnode.is-text p{margin:0;color:var(--dsw-alias-label-primary,#1f2328);font-size:15px;line-height:25px}
.dlc-bnode.is-in.is-dim{opacity:.14;filter:saturate(.35);pointer-events:none;transition:opacity .3s ease}
.dlc-bnode.is-teachingTitle{padding:4px 0 22px;border:0;border-bottom:1px solid color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 16%,transparent);border-radius:0;background:transparent;box-shadow:none}
.dlc-bnode.is-teachingTitle.is-active{border:0;border-bottom:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 46%,transparent);box-shadow:none}
.dlc-bnode.is-teachingTitle h3{font-family:"Microsoft YaHei","PingFang SC","Noto Sans SC","Source Han Sans SC",system-ui,sans-serif;font-size:34px;line-height:46px;font-weight:700}
.dlc-bnode.is-step{padding:6px 22px 12px 44px;border:0;border-radius:0;background:transparent;box-shadow:none;overflow:visible}
.dlc-bnode.is-step.is-active{border:0;box-shadow:none}
.dlc-stepTick{position:absolute;left:16px;top:14px;bottom:14px;width:2px;border-radius:2px;background:color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 14%,transparent);transform:scaleY(0);transform-origin:top;animation:dlc-stepTick .42s ease-out .08s forwards}
@keyframes dlc-stepTick{to{transform:scaleY(1)}}
.dlc-stepText{margin:0;color:var(--dsw-alias-label-primary,#1f2328);font-family:"Microsoft YaHei","PingFang SC","Noto Sans SC","Source Han Sans SC",system-ui,sans-serif;font-size:24px;line-height:1.66;font-weight:560;letter-spacing:-.2px;white-space:pre-line}
.dlc-bnode.is-question .dlc-stepTick,.dlc-bnode.is-check .dlc-stepTick{background:var(--dsw-alias-state-warn-primary,#9a6700)}
.dlc-bnode.is-conclusion .dlc-stepTick{background:var(--dsw-alias-brand-primary,#4f6ef7);width:3px}
.dlc-bnode.is-answer .dlc-stepTick{background:var(--dsw-alias-state-success-primary,#297a4b)}
.dlc-bnode.is-question .dlc-stepText{font-size:34px;line-height:1.46;font-weight:720;letter-spacing:-.6px}
.dlc-bnode.is-example .dlc-stepText{font-size:26px;line-height:1.6;font-weight:580}
.dlc-bnode.is-compare .dlc-stepText{font-size:25px;line-height:1.68;font-weight:560}
.dlc-bnode.is-conclusion .dlc-stepText{font-size:29px;line-height:1.5;font-weight:720;color:var(--dsw-alias-brand-primary,#4f6ef7);letter-spacing:-.3px}
.dlc-bnode.is-check .dlc-stepText{font-size:28px;line-height:1.52;font-weight:680;color:var(--dsw-alias-state-warn-primary,#9a6700)}
.dlc-bnode.is-answer .dlc-stepText{font-size:27px;line-height:1.56;font-weight:660;color:var(--dsw-alias-state-success-primary,#297a4b)}
.dlc-inkMark{color:#241d05;background:linear-gradient(180deg,transparent 34%,#ffe68f 34%,#ffd75e 94%,transparent 94%);border-bottom:2px solid #e5a915;border-radius:3px 3px 1px 1px;padding:1px 4px;font-weight:760;box-decoration-break:clone;-webkit-box-decoration-break:clone;animation:dlc-ink .42s ease-out both}
.dlc-inkTag{display:inline-block;margin-left:8px;padding:2px 7px;border-radius:999px;background:#241d05;color:#fff8dc;font-family:"Microsoft YaHei","PingFang SC",system-ui,sans-serif;font-size:10px;line-height:15px;font-weight:700;letter-spacing:.12em;vertical-align:2px;white-space:nowrap}
@keyframes dlc-ink{from{background-size:0 100%}to{background-size:100% 100%}}
.dlc-streamCaret{display:inline-block;width:2px;height:15px;margin-left:3px;vertical-align:-3px;border-radius:1px;background:var(--dsw-alias-brand-primary,#4f6ef7);animation:dlc-caret 1s steps(1,end) infinite}
@keyframes dlc-caret{50%{opacity:0}}
.dlc-bnode.is-writing{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 34%,var(--dsw-alias-border-l2,#e5e7eb))}
.dlc-bnode.is-bullet{display:flex;align-items:flex-start;padding:12px 20px;border-color:transparent;background:transparent;box-shadow:none}
.dlc-bnodeBullet{display:flex;gap:12px;margin:0;color:var(--dsw-alias-label-primary,#1f2328);font-size:13px;line-height:22px}
.dlc-bnodeDot{flex:none;width:7px;height:7px;margin-top:8px;border-radius:50%;background:var(--dsw-alias-brand-primary,#4f6ef7);box-shadow:0 0 0 4px color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 12%,transparent)}
.dlc-bnode.is-code{padding:18px 20px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-3,#f1f4f9) 88%,var(--dsw-alias-bg-layer-1,#fff))}
.dlc-bnodeCodeHead{display:flex;align-items:center;justify-content:space-between;gap:10px;color:var(--dsw-alias-brand-primary,#4f6ef7);font-size:9px;font-weight:750;letter-spacing:.13em}
.dlc-bnodeCodeHead small{color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:9px;letter-spacing:.04em}
.dlc-bnode.is-code pre{margin:12px 0 0;color:var(--dsw-alias-label-primary,#1f2328);font:12px/1.7 ui-monospace,SFMono-Regular,Consolas,monospace;white-space:pre-wrap;overflow:hidden}
.dlc-codeLine.is-marked{background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 11%,transparent);box-shadow:inset 3px 0 0 var(--dsw-alias-brand-primary,#4f6ef7);border-radius:3px;padding:1px 5px 1px 7px;margin-left:-7px}
.dlc-bnode.is-practice{padding:0 8px;border:0;border-radius:0;background:transparent;box-shadow:none;overflow:visible;cursor:default}
.dlc-bnode.is-practice.is-active{border:0;box-shadow:none}
.dlc-practiceMark{display:flex;align-items:center;gap:10px;color:var(--dsw-alias-state-warn-primary,#9a6700);font-size:10px;font-weight:750;letter-spacing:.16em;text-transform:uppercase}
.dlc-practiceMark:before{content:'';width:24px;height:2px;border-radius:2px;background:currentColor;transform:rotate(-2deg)}
.dlc-practiceMark small{margin-left:auto;color:var(--dsw-alias-label-tertiary,#8b949e);font-size:10px;font-weight:500;letter-spacing:0;text-transform:none}
.dlc-bnode.is-practice h4{margin:14px 0 0;font-size:19px;line-height:28px;font-weight:650;color:var(--dsw-alias-label-primary,#1f2328)}
.dlc-practiceChoices{display:grid;margin-top:13px;border-top:1px dashed color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 18%,transparent)}
.dlc-practiceChoice{display:flex;align-items:flex-start;gap:12px;width:100%;padding:9px 4px;border:0;border-bottom:1px dashed color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 14%,transparent);background:transparent;color:var(--dsw-alias-label-primary,#1f2328);font:inherit;font-size:13px;line-height:20px;text-align:left;cursor:pointer;transition:background .16s,color .16s}
.dlc-practiceChoice:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 4%,transparent)}
.dlc-practiceChoice:disabled{opacity:1;cursor:default}
.dlc-practiceLetter{flex:none;display:grid;place-items:center;width:22px;height:22px;margin-top:-1px;border:1px solid color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 24%,transparent);border-radius:50%;font-size:10px;font-weight:700;line-height:1;transition:border-color .16s,color .16s,background .16s}
.dlc-practiceChoice.is-chosen .dlc-practiceLetter{border-color:var(--dsw-alias-brand-primary,#4f6ef7);color:var(--dsw-alias-brand-primary,#4f6ef7)}
.dlc-practiceChoice.is-correct .dlc-practiceLetter{border-color:var(--dsw-alias-state-success-primary,#297a4b);background:color-mix(in srgb,var(--dsw-alias-state-success-primary,#297a4b) 10%,transparent);color:var(--dsw-alias-state-success-primary,#297a4b)}
.dlc-practiceChoice.is-wrong .dlc-practiceLetter{border-color:var(--dsw-alias-state-error-primary,#cf222e);background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#cf222e) 9%,transparent);color:var(--dsw-alias-state-error-primary,#cf222e)}
.dlc-practiceChoice.is-correct .dlc-practiceOptionText{color:var(--dsw-alias-state-success-primary,#297a4b)}
.dlc-practiceChoice.is-wrong .dlc-practiceOptionText{color:var(--dsw-alias-state-error-primary,#cf222e)}
.dlc-practiceActions{display:flex;align-items:center;gap:18px;margin-top:15px}
.dlc-practiceSubmit,.dlc-practiceSkip,.dlc-practiceContinue{padding:3px 0;border:0;border-bottom:1px solid currentColor;background:transparent;font:inherit;font-size:12px;font-weight:650;cursor:pointer}
.dlc-practiceSubmit{color:var(--dsw-alias-brand-primary,#4f6ef7)}
.dlc-practiceSubmit:disabled{border-color:transparent;color:var(--dsw-alias-label-tertiary,#8b949e);cursor:default}
.dlc-practiceSkip{border-color:transparent;color:var(--dsw-alias-label-secondary,#5c6570);font-weight:500}
.dlc-practiceSkip:hover{color:var(--dsw-alias-label-primary,#1f2328)}
.dlc-practiceReply{margin-top:15px;padding-top:13px;border-top:1px dashed color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 18%,transparent)}
.dlc-practiceReply strong{display:block;font-size:13px}
.dlc-practiceReply strong.is-correct{color:var(--dsw-alias-state-success-primary,#297a4b)}
.dlc-practiceReply strong.is-wrong{color:var(--dsw-alias-state-error-primary,#cf222e)}
.dlc-practiceReply strong.is-skipped{color:var(--dsw-alias-state-warn-primary,#9a6700)}
.dlc-practiceContinue{display:inline-flex;align-items:center;gap:6px;margin-top:13px;color:var(--dsw-alias-brand-primary,#4f6ef7)}
.dlc-practiceContinue:hover{color:var(--dsw-alias-brand-secondary,#3f5bd9)}

.dlc-lectureLoading{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:10px;color:var(--dsw-alias-label-secondary,#5c6570);font-size:13px;z-index:4}
.dlc-lectureEmpty{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);width:min(540px,calc(100% - 64px));text-align:center;padding:34px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:18px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#fff) 92%,transparent);backdrop-filter:blur(10px);box-shadow:0 24px 60px color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 10%,transparent);z-index:5}
.dlc-lectureEmpty .dlc-emptyIcon{background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 10%,transparent);color:var(--dsw-alias-brand-primary,#4f6ef7)}
.dlc-lectureEmpty h1{font-size:21px;margin:0 0 9px;color:var(--dsw-alias-label-primary,#1f2328)}
.dlc-lectureEmpty p{color:var(--dsw-alias-label-secondary,#5c6570);font-size:12px;line-height:20px;margin:0 0 19px}
.dlc-lectureEmpty .dlc-button{color:var(--dsw-alias-label-primary-foreground,#fff);background:var(--dsw-alias-button-primary-fill,var(--dsw-alias-brand-primary,#4f6ef7));border-color:transparent}
.dlc-lecture .dlc-button.dlc-secondary{color:var(--dsw-alias-label-primary,#1f2328);background:var(--dsw-alias-bg-layer-2,#f6f8fa);border-color:var(--dsw-alias-border-l2,#e5e7eb)}
.dlc-lecture .dlc-button.dlc-secondary:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,#f0f2f5)}
.dlc-lecture .dlc-button.dlc-primary{background:var(--dsw-alias-button-primary-fill,var(--dsw-alias-brand-primary,#4f6ef7));border-color:transparent;color:var(--dsw-alias-label-primary-foreground,#fff)}
.dlc-lectureFoot{color:var(--dsw-alias-label-tertiary,#8b93a1)!important;font-size:10px!important;margin:15px 0 0!important}

.dlc-generation{position:absolute;left:50%;top:47%;transform:translate(-50%,-50%);width:min(560px,calc(100% - 64px));z-index:10}
.dlc-generationCard{padding:30px 32px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 24%,var(--dsw-alias-border-l2,#e5e7eb));border-radius:18px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#fff) 94%,transparent);backdrop-filter:blur(12px);box-shadow:0 28px 70px color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 14%,transparent);text-align:left}
.dlc-generationKicker{display:block;color:var(--dsw-alias-brand-primary,#4f6ef7);font-size:9px;font-weight:750;letter-spacing:.16em}
.dlc-generationCard h1{margin:10px 0 8px;color:var(--dsw-alias-label-primary,#1f2328);font-size:23px}
.dlc-generationLead{margin:0 0 18px;color:var(--dsw-alias-label-secondary,#5c6570);font-size:12px;line-height:20px;overflow-wrap:anywhere}
.dlc-progressTrack{position:relative;height:6px;border-radius:6px;background:color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 9%,transparent);overflow:hidden}
.dlc-progressFill{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,var(--dsw-alias-brand-primary,#4f6ef7),color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 55%,#b49bff));transition:width .35s ease}
.dlc-progressTrack.is-indeterminate .dlc-progressFill{position:absolute;width:38%!important;animation:dlc-progress 1.25s ease-in-out infinite}
@keyframes dlc-progress{0%{left:-40%}100%{left:100%}}
.dlc-generationMeta{display:flex;justify-content:space-between;gap:12px;margin-top:9px;color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:10px;font-variant-numeric:tabular-nums}
.dlc-generationHint{margin:16px 0 0;color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:10px;line-height:16px}
.dlc-generationCard .dlc-emptyActions{justify-content:flex-start;margin-top:14px}
.dlc-generationCard.is-error{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary,#cf222e) 45%,var(--dsw-alias-border-l2,#e5e7eb))}
.dlc-generationCard.is-error .dlc-generationKicker{color:var(--dsw-alias-state-error-primary,#cf222e)}
.dlc-emptyActions{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:2px}

.dlc-startOverlay{position:absolute;inset:0;z-index:9;display:grid;place-items:center;padding:30px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-2,#f6f8fa) 55%,transparent);backdrop-filter:blur(3px)}
.dlc-startCard{width:min(590px,100%);padding:32px 34px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:20px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#fff) 95%,transparent);box-shadow:0 30px 70px color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 16%,transparent)}
.dlc-startCard h2{margin:11px 0 8px;font-size:27px;line-height:35px;letter-spacing:-.5px;color:var(--dsw-alias-label-primary,#1f2328)}
.dlc-startCard>p{margin:0;color:var(--dsw-alias-label-secondary,#5c6570);font-size:12px;line-height:20px}
.dlc-startPoints{display:grid;gap:7px;margin:20px 0 22px;padding:15px 17px;border-radius:10px;background:var(--dsw-alias-bg-layer-2,#f6f8fa)}
.dlc-startPoints span{color:var(--dsw-alias-label-secondary,#5c6570);font-size:12px;line-height:19px}
.dlc-startButton{min-height:40px;padding:0 18px;font-size:13px}
.dlc-startActions{display:flex;gap:9px;margin-top:20px}

.dlc-boardStatus{position:absolute;left:18px;bottom:14px;z-index:4;display:flex;align-items:center;gap:8px;padding:6px 10px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#fff) 86%,transparent);backdrop-filter:blur(6px);color:var(--dsw-alias-label-secondary,#5c6570);font-size:10px;pointer-events:none}
.dlc-liveDot{width:7px;height:7px;border-radius:50%;background:var(--dsw-alias-label-tertiary,#8b93a1)}
.dlc-liveDot.is-live{background:var(--dsw-alias-state-success-primary,#297a4b);box-shadow:0 0 0 4px color-mix(in srgb,var(--dsw-alias-state-success-primary,#297a4b) 14%,transparent);animation:dlc-live 1.8s ease-in-out infinite}
@keyframes dlc-live{50%{opacity:.58}}
.dlc-boardRatio{font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-tertiary,#8b93a1)}
.dlc-boardZoom{position:absolute;right:16px;bottom:14px;z-index:4;display:flex;align-items:center;gap:5px;padding:4px 7px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#fff) 86%,transparent);backdrop-filter:blur(6px);color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:10px}
.dlc-boardZoom button{width:26px;height:26px;display:grid;place-items:center;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary,#5c6570)}
.dlc-boardZoom button:hover{background:var(--dsw-alias-interactive-bg-hover,#f0f2f5)}
.dlc-boardZoom.is-manual{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 36%,var(--dsw-alias-border-l2,#e5e7eb))}.dlc-boardManual{color:var(--dsw-alias-brand-primary,#4f6ef7);padding:0 3px}

.dlc-dock{flex:none;padding:0 18px 12px;background:linear-gradient(180deg,transparent,color-mix(in srgb,var(--dsw-alias-bg-layer-2,#f6f8fa) 92%,transparent) 30%)}
.dlc-dockInner{max-width:980px;margin:0 auto;padding:10px 15px 11px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:15px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#fff) 94%,transparent);box-shadow:0 14px 38px color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 8%,transparent);backdrop-filter:blur(10px)}
.dlc-segments{display:flex;gap:5px}.dlc-segments span{flex:1;height:4px;border-radius:4px;background:color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 11%,transparent);overflow:hidden}.dlc-segments span.is-done{background:var(--dsw-alias-state-success-primary,#297a4b)}.dlc-segments span.is-active{background:var(--dsw-alias-brand-primary,#4f6ef7);box-shadow:0 0 8px color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 60%,transparent)}.dlc-segments.is-readonly span{cursor:default}
.dlc-dockRow{display:flex;align-items:center;gap:13px;margin-top:9px}.dlc-dockControls{flex:none;display:flex;align-items:center;gap:7px}.dlc-dockPlay{width:42px;height:42px;border:0;border-radius:50%;display:grid;place-items:center;background:var(--dsw-alias-button-primary-fill,var(--dsw-alias-brand-primary,#4f6ef7));color:var(--dsw-alias-label-primary-foreground,#fff)}.dlc-dockPlay:hover:not(:disabled){filter:brightness(1.07)}.dlc-dockPlay .dlc-spinner{width:16px;height:16px;border-color:color-mix(in srgb,var(--dsw-alias-label-primary-foreground,#fff) 32%,transparent);border-top-color:var(--dsw-alias-label-primary-foreground,#fff)}
.dlc-dockText{flex:1;min-width:0}.dlc-dockKicker{display:block;color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:9px;letter-spacing:.06em}.dlc-dockText strong{display:block;margin-top:1px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-primary,#1f2328);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dlc-dockText p{margin:2px 0 0;color:var(--dsw-alias-label-secondary,#5c6570);font-size:10px;line-height:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dlc-dockText p.dlc-caption{font-size:12px;line-height:18px;font-weight:500;transition:opacity .24s ease,color .24s ease}
.dlc-dockText p.dlc-caption.is-speaking{color:var(--dsw-alias-label-primary,#1f2328);animation:dlc-captionIn .26s ease-out both}
.dlc-dockText p.dlc-caption.is-idle{opacity:.55}
@keyframes dlc-captionIn{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}
.dlc-dockMeta{flex:none;text-align:right;color:var(--dsw-alias-label-secondary,#5c6570);font-size:11px;font-variant-numeric:tabular-nums}.dlc-dockMeta small{display:block;color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:9px}


.dlc-practiceAnswer{margin:6px 0 0;color:var(--dsw-alias-state-warn-primary,#9a6700);font-size:12px;line-height:18px}.dlc-practiceExplanation{margin:7px 0 0;color:var(--dsw-alias-label-secondary,#5c6570);font-size:12px;line-height:19px}.dlc-practiceExplanation b{color:var(--dsw-alias-label-primary,#1f2328);font-weight:600}

.dlc-ttsAlert{flex:none;max-width:980px;width:calc(100% - 36px);margin:0 auto 8px;padding:9px 12px;display:flex;align-items:center;gap:12px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary,#cf222e) 30%,var(--dsw-alias-border-l2,#e5e7eb));border-radius:12px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#cf222e) 6%,var(--dsw-alias-bg-layer-1,#fff))}
.dlc-ttsAlertText{flex:1;min-width:0}.dlc-ttsAlertText strong{display:block;color:var(--dsw-alias-state-error-primary,#cf222e);font-size:11px}.dlc-ttsAlertText p{margin:2px 0 0;max-height:32px;overflow:auto;color:var(--dsw-alias-label-secondary,#5c6570);font-size:10px;line-height:15px}
.dlc-ttsAlertActions{flex:none;display:flex;gap:6px}.dlc-ttsAlertButton{padding:5px 8px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary,#cf222e) 30%,var(--dsw-alias-border-l2,#e5e7eb));border-radius:7px;background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-state-error-primary,#cf222e);font-size:10px}
.dlc-ttsHint{margin:0;color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:10px;line-height:16px}.dlc-ttsError{margin:0;padding:9px 11px;border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#cf222e) 9%,transparent);color:var(--dsw-alias-state-error-primary,#cf222e);font-size:11px;line-height:17px}
.dlc-settingsPage{display:flex;flex-direction:column;gap:18px;max-width:760px;padding:4px 0 24px}
.dlc-settingsHead h2{margin:4px 0 8px;font-size:20px;line-height:27px;color:var(--dsw-alias-label-primary,#1f2328)}
.dlc-settingsHead p{margin:0;max-width:640px;color:var(--dsw-alias-label-secondary,#5c6570);font-size:12px;line-height:20px}
.dlc-settingsGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px;align-items:start}
.dlc-settingsCard{padding:18px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:14px;background:var(--dsw-alias-bg-layer-1,#fff)}
.dlc-settingsCardHead{display:flex;align-items:flex-start;gap:11px}
.dlc-settingsIcon{flex:none;width:34px;height:34px;display:grid;place-items:center;border-radius:9px;background:var(--dsw-alias-bg-layer-2,#f6f8fa);color:var(--dsw-alias-brand-primary,#4f6ef7)}
.dlc-settingsCardHead h3{margin:0;font-size:14px;line-height:20px;color:var(--dsw-alias-label-primary,#1f2328)}
.dlc-settingsCardHead p{margin:4px 0 0;color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:10px;line-height:16px}
.dlc-settingsForm{display:grid;gap:12px;margin-top:16px}
.dlc-settingsForm label{display:grid;gap:6px;font-size:11px;color:var(--dsw-alias-label-secondary,#5c6570)}
.dlc-settingsForm input,.dlc-settingsForm select{height:37px;padding:0 11px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:9px;background:var(--dsw-alias-bg-layer-2,#f6f8fa);color:var(--dsw-alias-label-primary,#1f2328);font-size:12px;outline:none}
.dlc-settingsForm select{appearance:none;background-image:linear-gradient(45deg,transparent 50%,var(--dsw-alias-label-tertiary,#8b93a1) 50%),linear-gradient(135deg,var(--dsw-alias-label-tertiary,#8b93a1) 50%,transparent 50%);background-position:calc(100% - 17px) 16px,calc(100% - 12px) 16px;background-size:5px 5px,5px 5px;background-repeat:no-repeat;padding-right:32px}
.dlc-settingsForm input:focus,.dlc-settingsForm select:focus{border-color:var(--dsw-alias-brand-primary,#4f6ef7);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 16%,transparent)}
.dlc-settingsFormFoot{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:32px;margin-top:2px}
.dlc-settingsSaved{color:var(--dsw-alias-state-success-primary,#1a7f37);font-size:10px;opacity:0;transition:opacity .18s ease}.dlc-settingsSaved.is-visible{opacity:1}
.dlc-settingsNote{margin:0;color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:10px;line-height:17px}
.dlc-settingsCardWide{grid-column:1/-1}
.dlc-dataDirBody{display:grid;gap:12px;margin-top:16px}
.dlc-dataDirCurrent{display:flex;align-items:flex-start;gap:14px;padding:13px 14px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:10px;background:var(--dsw-alias-bg-layer-2,#f6f8fa)}
.dlc-dataDirCurrentText{flex:1;min-width:0}
.dlc-dataDirLabel{display:block;color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:9px;letter-spacing:.06em;text-transform:uppercase}
.dlc-dataDirPath{display:block;margin-top:4px;color:var(--dsw-alias-label-primary,#1f2328);font:11px/17px ui-monospace,SFMono-Regular,Consolas,monospace;overflow-wrap:anywhere}
.dlc-dataDirTags{flex:none;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:5px;max-width:190px}
.dlc-dataDirTag{padding:2px 7px;border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 9%,transparent);color:var(--dsw-alias-brand-primary,#4f6ef7);font-size:9px;line-height:16px;white-space:nowrap}
.dlc-dataDirTag.is-muted{background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-tertiary,#8b93a1)}
.dlc-dataDirForm{display:grid;gap:9px}
.dlc-dataDirField{display:grid;gap:6px;color:var(--dsw-alias-label-secondary,#5c6570);font-size:11px}
.dlc-dataDirField input{height:37px;padding:0 11px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:9px;background:var(--dsw-alias-bg-layer-2,#f6f8fa);color:var(--dsw-alias-label-primary,#1f2328);font:12px ui-monospace,SFMono-Regular,Consolas,monospace;outline:none}
.dlc-dataDirField input:focus{border-color:var(--dsw-alias-brand-primary,#4f6ef7);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 16%,transparent)}
.dlc-dataDirField input:disabled{opacity:.6}
.dlc-dataDirActions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dlc-dataDirGhost{color:var(--dsw-alias-label-secondary,#5c6570);background:var(--dsw-alias-bg-layer-2,#f6f8fa);border-color:var(--dsw-alias-border-l2,#e5e7eb)}
.dlc-dataDirGhost:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,#f0f2f5)}
.dlc-dataDirConfirm{display:grid;gap:9px;padding:12px 13px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-warn-primary,#9a6700) 28%,var(--dsw-alias-border-l2,#e5e7eb));border-radius:10px;background:color-mix(in srgb,var(--dsw-alias-state-warn-primary,#9a6700) 5%,var(--dsw-alias-bg-layer-1,#fff))}
.dlc-dataDirConfirm p{margin:0;color:var(--dsw-alias-label-secondary,#5c6570);font-size:11px;line-height:18px}
.dlc-dataDirConfirm .dlc-dataDirPath{margin:0}
.dlc-dataDirNotice{margin:0;padding:8px 10px;border-radius:8px;font-size:10px;line-height:16px;overflow-wrap:anywhere}
.dlc-dataDirNotice.is-warn{background:color-mix(in srgb,var(--dsw-alias-state-warn-primary,#9a6700) 8%,transparent);color:var(--dsw-alias-state-warn-primary,#9a6700)}
.dlc-dataDirNotice.is-error{background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#cf222e) 8%,transparent);color:var(--dsw-alias-state-error-primary,#cf222e)}
.dlc-dataDirNotice.is-ok{background:color-mix(in srgb,var(--dsw-alias-state-success-primary,#1a7f37) 8%,transparent);color:var(--dsw-alias-state-success-primary,#1a7f37)}
.dlc-dockAsk{flex:none;height:34px;display:inline-flex;align-items:center;gap:6px;padding:0 11px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 32%,var(--dsw-alias-border-l2,#e5e7eb));border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 7%,var(--dsw-alias-bg-layer-1,#fff));color:var(--dsw-alias-brand-primary,#4f6ef7);font-size:11px;font-weight:650;white-space:nowrap}
.dlc-dockAsk:hover{background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 13%,var(--dsw-alias-bg-layer-1,#fff))}.dlc-dockAsk.is-open{color:var(--dsw-alias-label-primary-foreground,#fff);background:var(--dsw-alias-brand-primary,#4f6ef7);border-color:var(--dsw-alias-brand-primary,#4f6ef7)}
.dlc-askPanel{position:absolute;right:18px;bottom:94px;z-index:14;width:min(390px,calc(100% - 36px));max-height:calc(100% - 130px);display:flex;flex-direction:column;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 24%,var(--dsw-alias-border-l2,#e5e7eb));border-radius:16px;background:var(--dsw-alias-bg-layer-1,#fff);box-shadow:0 22px 60px var(--dsw-alias-bg-mask-3,rgba(0,0,0,.24));overflow:hidden}
.dlc-askHead{flex:none;display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:16px 17px 12px;border-bottom:1px solid var(--dsw-alias-border-l2,#e5e7eb);background:linear-gradient(120deg,color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 8%,transparent),transparent 70%)}
.dlc-askKicker{display:block;color:var(--dsw-alias-brand-primary,#4f6ef7);font-size:9px;font-weight:750;letter-spacing:.16em;text-transform:uppercase}.dlc-askHead h3{margin:3px 0 0;font-size:16px;line-height:22px}
.dlc-askClose{flex:none;width:28px;height:28px;border:0;border-radius:7px;background:transparent;color:var(--dsw-alias-label-secondary,#5c6570);display:grid;place-items:center}.dlc-askClose:hover{background:var(--dsw-alias-interactive-bg-hover,#f0f2f5)}
.dlc-askForm,.dlc-askResult{padding:14px 17px 16px;overflow:auto}.dlc-askLead{margin:0 0 12px;color:var(--dsw-alias-label-secondary,#5c6570);font-size:11px;line-height:18px}
.dlc-askField{display:grid;gap:7px;font-size:10px;color:var(--dsw-alias-label-tertiary,#8b93a1)}.dlc-askField textarea{width:100%;box-sizing:border-box;resize:vertical;min-height:82px;max-height:190px;padding:10px 11px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:10px;background:var(--dsw-alias-bg-layer-2,#f6f8fa);color:var(--dsw-alias-label-primary,#1f2328);font:inherit;font-size:12px;line-height:19px;outline:none}.dlc-askField textarea:focus{border-color:var(--dsw-alias-brand-primary,#4f6ef7);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 15%,transparent)}
.dlc-askError{margin:10px 0 0;padding:8px 10px;border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#cf222e) 8%,transparent);color:var(--dsw-alias-state-error-primary,#cf222e);font-size:10px;line-height:16px;overflow-wrap:anywhere}
.dlc-askActions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:12px}.dlc-askTextButton{border:0;background:transparent;padding:4px 2px;color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:10px}.dlc-askTextButton:hover{color:var(--dsw-alias-label-primary,#1f2328)}
.dlc-askGrounded{display:block;margin-top:9px;color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:9px}
.dlc-askHeadTools{flex:none;display:flex;align-items:center;gap:4px}
.dlc-askHistoryToggle{height:26px;padding:0 8px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary,#5c6570);font:inherit;font-size:9px;font-weight:650;white-space:nowrap}.dlc-askHistoryToggle:hover,.dlc-askHistoryToggle.is-open{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 35%,var(--dsw-alias-border-l2,#e5e7eb));background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 8%,transparent);color:var(--dsw-alias-brand-primary,#4f6ef7)}
.dlc-askHistory{flex:none;max-height:190px;overflow:auto;padding:9px 17px 7px;border-bottom:1px solid var(--dsw-alias-border-l2,#e5e7eb);background:var(--dsw-alias-bg-layer-2,#f6f8fa)}
.dlc-askHistoryLead{margin:0 0 3px;color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:9px;line-height:15px}
.dlc-askHistoryItem{display:grid;gap:2px;width:100%;padding:8px 0;border:0;border-top:1px solid var(--dsw-alias-border-l2,#e5e7eb);background:transparent;text-align:left;font:inherit;cursor:pointer}.dlc-askHistoryItem:first-of-type{border-top:0}.dlc-askHistoryItem span{color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:8px;line-height:13px}.dlc-askHistoryItem p{margin:0;color:var(--dsw-alias-label-primary,#1f2328);font-size:11px;line-height:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dlc-askHistoryItem:hover p{color:var(--dsw-alias-brand-primary,#4f6ef7)}.dlc-askHistoryItem:disabled{opacity:.55;cursor:default}
.dlc-askQuestion{margin:0 0 12px;padding:10px 11px;border-radius:9px;background:var(--dsw-alias-bg-layer-2,#f6f8fa)}.dlc-askQuestion span{display:block;color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:9px}.dlc-askQuestion p{margin:4px 0 0;font-size:11px;line-height:18px;color:var(--dsw-alias-label-primary,#1f2328);display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
.dlc-askAnswer{margin:0 0 14px;padding:13px 14px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 20%,var(--dsw-alias-border-l2,#e5e7eb));border-radius:11px;background:linear-gradient(140deg,color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 6%,var(--dsw-alias-bg-layer-1,#fff)),var(--dsw-alias-bg-layer-1,#fff) 62%)}
.dlc-askAnswer h4{margin:0 0 8px;font-size:14px;line-height:21px;color:var(--dsw-alias-label-primary,#1f2328)}
.dlc-askSummary{margin:0;font-size:12px;line-height:20px;color:var(--dsw-alias-label-primary,#1f2328);white-space:pre-wrap}
.dlc-askBullets{display:grid;gap:6px;margin:10px 0 0;padding:0;list-style:none}.dlc-askBullets li{position:relative;padding-left:14px;font-size:11px;line-height:18px;color:var(--dsw-alias-label-secondary,#5c6570)}.dlc-askBullets li:before{content:'';position:absolute;left:2px;top:7px;width:4px;height:4px;border-radius:50%;background:var(--dsw-alias-brand-primary,#4f6ef7)}
.dlc-askCode{margin-top:10px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:8px;background:var(--dsw-alias-bg-layer-2,#f6f8fa);overflow:hidden}.dlc-askCode span{display:block;padding:5px 9px;border-bottom:1px solid var(--dsw-alias-border-l2,#e5e7eb);color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:8px;letter-spacing:.08em;text-transform:uppercase}.dlc-askCode pre{margin:0;padding:9px 10px;overflow:auto;color:var(--dsw-alias-label-primary,#1f2328);font:11px/18px ui-monospace,SFMono-Regular,Consolas,monospace;white-space:pre-wrap}
.dlc-askMark{padding:0 2px;border-radius:3px;background:color-mix(in srgb,var(--dsw-alias-state-warn-primary,#9a6700) 22%,transparent);color:inherit}
@media(max-width:900px){.dlc-dockRow{gap:9px}.dlc-dockMeta{display:none}.dlc-dockAsk span{display:none}.dlc-lectureMeta{display:none}.dlc-ghostButton span{display:none}}
@media(max-width:640px){.dlc-lectureHead{padding:0 12px}.dlc-lectureTitle h1{font-size:13px}.dlc-voicePill{display:none}.dlc-dock{padding:0 10px 10px}.dlc-lectureEmpty{padding:26px}.dlc-startCard{padding:24px}.dlc-startCard h2{font-size:22px;line-height:29px}.dlc-boardStatus{display:none}.dlc-askPanel{left:10px;right:10px;bottom:84px;width:auto;max-height:calc(100% - 110px)}.dlc-askHistory{max-height:140px}}
`;

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'learning-coach: dictionaries');
      const t = ctx.locale.bind(NS);
      let layoutService = null;
      try {
        ctx.inject(['layout'], (scoped) => { layoutService = scoped.layout; });
      } catch { /* older hosts expose layout through ctx.get only */ }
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
      register('main', { key: PANEL_ID, locale: NS }, () => h('div', { className: 'dlc-host' }, h(PanelBoundary, null, h(App, { ctx, t }))));
      register('sidebar.panellist', { id: PANEL_ID, order: 2, label: () => t('nav'), locale: NS }, (owner = {}) => h(Icon, { name: 'book', size: owner.size || 17 }));
      register('settings.section', { id: 'learning-panel', order: 30, label: () => t('settingsNav'), locale: NS }, () => h(LearningSettings, { t }));
      register('settings.section.icon', { id: 'learning-panel', order: 30, label: () => t('settingsNav'), locale: NS }, (owner = {}) => h(Icon, { name: 'book', size: owner.size || 18 }));
    }

    exports.inject = ['slots', 'locale'];
    exports.apply = apply;
    // Pure layout helpers are exported for regression tests only; the host
    // ignores unknown client exports.
    exports.__dataDir = { request: requestDataDir };
    // The tolerant response reader is exported for the model-card regression tests.
    exports.__model = { readJsonResponse };
    exports.__board = { buildBoard, narrationParagraphs, narrationWindows, narrationCaption, narrationSuffix, textNodeHeight, codeNodeHeight, practiceNodeHeight, stepNodeHeight, stepWindows, nextBoardRatio, audioCompletion };
    return module.exports;
  },
});
