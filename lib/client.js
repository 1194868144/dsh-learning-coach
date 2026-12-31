/* Browser half of dsh-learning-coach. The panel is intentionally read-only. */
/* GENERATED FILE — edit lib/client/*, lib/figure-geometry.js, or locale/*.json, then run `node scripts/build-client.mjs`. */
window.__ModuleLoader__.load({
  id: 'dsh-learning-coach',
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });

    const React = require('react');
    const h = React.createElement;

    const zh = {
      nav: '学习面板',
      title: '学习面板',
      subtitle: '看清进度，也知道下一步',
      refresh: '刷新',
      lecture: '讲义',
      lectureTitle: 'AI 发声讲义',
      back: '返回面板',
      lectureLoading: '正在读取讲义…',
      noLecture: '这一节还没有讲义',
      noLectureDesc: '让教练把这一节做成可播放的分镜：一页一个学习点，画布显示口播稿，耳机里听同一段讲解。',
      generateLecture: '生成讲义',
      lecturePrompt: '请为 {subject} 的 {id}「{title}」生成一份板书讲义：4-6 块板，每块讲一个学习点，steps 3-6 步按“说一句、写一句”组织（say 30-400 字，write 不超过 120 字），每板必须写 covers；开始时调用 learn_lecture_progress，保存用 learn_lecture_save；如果中途失败，先用 learn_lecture_progress 报错再说明原因。',
      slideOf: '第 {index}/{total} 页',
      lectureMinutes: '约 {count} 分钟',
      lectureTotalPages: '共 {count} 页',
      lectureReady: '待开始',
      lecturePaused: '已暂停',
      prev: '上一页',
      next: '下一步',
      play: '播放',
      pause: '暂停',
      replay: '重播',
      voice: '音色',
      currentSlide: '正在讲',
      finishedSlide: '这一页讲完了，继续往下讲',
      voiceHint: '留空使用小米默认音色 mimo_default（由集群决定实际音色）；也可以填文档里的 Voice ID，例如 冰糖、Mia。',
      voicePlaceholder: 'mimo_default（默认）',
      ttsStyle: '讲课风格（可选）',
      ttsStylePlaceholder: '留空 = 知心姐姐风格：亲切温和、语速自然，像面对面聊天。也可以写你想要的语气、语速、称呼和重音习惯。',
      ttsStyleHint: '这是给 TTS 的表演指令，不会被朗读；只改变语气、节奏和重读，不会改动讲义文字。最多 {max} 字，留空恢复默认。改完后重新播放会自动换用新风格。',
      voiceAuto: '提供方默认',
      ttsKeyMissing: '还没有配置语音；先打开“音色与接口”完成必填项，就可以听讲解。',
      ttsKeyMissingShort: '未配置 · 仅文字模式',
      ttsProvider: '语音提供方',
      ttsReadinessReady: '{provider} · {model} · {voice} 已配置，可以试听。',
      ttsKeyHint: 'Key 只保存在本机学习目录，不会下发给浏览器。',
      ttsKeyOptional: 'API Key（可选）',
      ttsKeyOptionalHint: '本机无需 Key 的服务可以留空；云端服务按需填写。',
      ttsKeyLocalPlaceholder: '本机服务通常不需要',
      ttsBaseURLRequired: 'Base URL（必填）',
      ttsBaseURLRequiredHint: '填写兼容服务的 /v1 地址；云端必须 https，本机可用 http://127.0.0.1 或 localhost。',
      ttsOpenAIVoiceHint: '按服务声明的音色名填写；留空使用提供方默认值。',
      ttsModel: '模型',
      ttsModelHint: '填写服务端支持的 TTS 模型名；留空恢复该提供方默认值。',
      ttsFormat: '音频格式',
      ttsFormatHint: '选服务实际支持的输出格式；PCM 会按 24 kHz 单声道封装为 WAV，其他格式按服务返回原样缓存。',
      ttsStyleUnsupported: '该提供方不支持 MiMo 的口播表演指令；它仍会朗读讲义原文。',
      ttsTest: '试听语音',
      ttsTesting: '正在试听…',
      ttsTestPlaying: '正在合成试听语音，请稍候…',
      ttsTestText: '你好，我是你的学习教练。听到这段语音，就说明当前的音色配置可以正常使用。',
      ttsTestOk: '试听完成（{format} · {bytes} 字节）',
      ttsTestFailed: '浏览器无法播放返回的音频；请确认格式与服务返回的一致。',
      ttsTestEmpty: '语音服务没有返回音频。',
      ttsTestUnsaved: '有未保存的修改。先保存，再试听新配置。',
      ttsExternalSaved: '语音配置已在别处更新。当前有未保存修改，草稿已保留；保存会覆盖刚更新的配置。',
      ttsNotConfiguredTitle: '语音还没准备好',
      ttsInClassMissing: '当前是文字模式：可以读板书，但不会自动讲解。配置并保存语音后，就能点播放听这一句。',
      ttsConfigure: '配置语音',
      ttsConfigTitle: '课堂语音配置',
      ttsConfigClose: '关闭语音配置',
      ttsConfigInPlayerHint: '在这里保存后立即生效，不需要离开课堂。新语音会用于下一次播放。',
      ttsFailed: '朗读失败',
      ttsRetry: '重试',
      ttsStalled: '语音流中断了，已停止播放；点播放可以从这里重试。',
      ttsAlertTitle: '语音接口报错',
      lectureProgressTitle: '正在生成讲义',
      lectureProgressWait: '已发送生成请求，等待教练开始…',
      lectureProgressPlanning: '正在拆解学习点…',
      lectureProgressWriting: '正在写第 {done}/{total} 页',
      lectureProgressSaving: '正在保存讲义…',
      lectureProgressPages: '{done}/{total} 页',
      lectureProgressElapsed: '已用 {seconds} 秒',
      lectureProgressDone: '讲义已生成',
      lectureProgressFailed: '讲义生成失败',
      lectureProgressStalled: '生成进度停住了',
      lectureProgressTimeout: '已经等了 {seconds} 秒，仍没有收到新进度，可能出错了；去对话里看具体报错。',
      lectureProgressRetry: '重新生成',
      goChat: '去对话查看',
      retryRead: '重新读取',
      openLecture: '打开讲义',
      lectureStartFailed: '无法开始生成',
      lectureStartRangeHint: '如果这份讲义用的是本地资料：可能是所选范围太大。点「更改资料」改选相关章节或少量连续单元，再重新生成。',
      lectureSendFailed: '生成会话没有建立，请重试',
      lectureWorkspaceMissing: '找不到当前工作区，请从会话里重新打开学习面板',
      lectureProgressHint: '生成就在面板里进行，不会跳到别的会话；你可以在这里看进度。',
      boardStart: '开始上课',
      boardStartTextOnly: '开始看文字板书',
      boardStartHint: '开始后自动配音：声音讲到哪里，板子写到哪里；点“播放”连续讲，“下一步”只读新出现的一句并自动停住',
      boardHint: '拖动浏览 · 滚轮缩放 · 双击恢复跟随',
      boardSentencePlay: '点读',
      boardSentencePlayHint: '点击这一句，只朗读这一句；再次点击可重读',
      boardExport: '导出 JPG',
      boardPlay: '播放',
      boardPause: '暂停',
      boardResume: '继续',
      boardPrevStep: '上一步',
      boardNextStep: '下一步',
      boardNarrationSpeed: '倍速',
      boardNarrationRate: '旁白速度：{rate}，点击选择',
      boardNarrationRateHint: '可选 1×、1.25×、1.5×、2×。播放中切换会从当前句重新播放；暂停时会在继续播放时应用。',
      boardNarrationRatePending: '新倍速将在继续播放时生效',
      boardNextBoard: '下一板',
      boardFinish: '完成',
      boardLastStep: '这一板讲完了',
      boardStepOf: '第 {step}/{total} 步',
      boardStepOfPage: '本页第 {step}/{total} 步',
      boardPagePercent: '本页 {percent}%',
      boardDuration: '约 {time}',
      lectureModelHint: '生成讲义用这个模型；选择保存在本机，不包含密钥。',
      lectureModelProvider: '服务商',
      lectureModelName: '模型',
      lectureModelReasoning: '推理强度',
      lectureModelReasoningDefault: '默认（由模型决定）',
      lectureModelReasoningHint: '生成讲义通常用中或高；强度越高，生成越慢。',
      lectureModelEmpty: '还没有可用模型。先在 DSH 设置里配置模型服务商和 API Key。',
      lectureModelNoReasoning: '这个模型不支持调节推理强度。',
      lectureModelNeedPick: '未选择',
      lectureModelLoadFailed: '读取模型列表失败',
      lectureModelSave: '保存模型',
      lectureModelSaving: '保存中…',
      lectureModelStale: '多半是插件服务端没生效：重启 DSH 后再打开这一页；仍然失败就重装插件。',
      lectureModelDefaultTag: 'DSH 默认',
      lectureModelNotConfigured: '还没固定讲义模型，当前会尝试 DSH 默认模型。',
      lectureModelProviderErrors: '下面这些服务商没读到模型；先检查它们的 API Key 或网络：',
      boardManual: '手动浏览',
      boardStatusIdle: '未开始',
      boardStatusReady: '手动推进',
      boardFollowing: '自动跟随',
      boardStatusSpeaking: '正在朗读',
      boardStatusPaused: '已暂停',
      boardFollow: '恢复自动跟随',
      boardManualFree: '自由浏览',
      boardShortcutHint: '空格：播放/暂停 · ← →：上一步/下一步 · 双击：跟随当前句',
      boardShortcuts: '快捷键',
      shortcutPlayKey: '空格',
      shortcutPlay: '播放 / 暂停',
      shortcutStepKey: '← →',
      shortcutStep: '上一步 / 下一步',
      shortcutFollowKey: '双击画布',
      shortcutFollow: '重新跟随当前句',
      shortcutEscapeKey: 'Esc',
      shortcutEscape: '退出全览 / 关闭弹层 / 退出讲义',
      verifyShort: '去验收',
      homeProgressSummary: '已学 {points} / {pointTotal} 学习点 · 已完成 {done} / {total} 小节',
      mapLegendLabel: '图例',
      mapLegendLearned: '已学（听过）',
      mapLegendVerified: '已通过验收',
      mapLegendDue: '待复习',
      mapLegendTodo: '未学',
      mapLegendNote: '已学 = 听过讲解的学习点；已验证 = 通过验收（自测、口头或做题）的学习点。小节完成只统计已通过验收的小节。',
      boardZoomIn: '放大画布',
      boardZoomOut: '缩小画布',
      boardExporting: '正在导出…',
      boardPage: '第 {index}/{total} 页',
      boardReset: '回到当前',
      boardOutline: '目录',
      boardOverview: '全览',
      boardOverviewHint: '展开并看全本页所有步骤',
      boardOutlinePracticeTag: '练习',
      boardOutlineFigureTag: '图示',
      boardOutlineCodeTag: '代码',
      boardOutlineNow: '当前',
      boardOutlineDone: '已讲',
      boardOutlineTodo: '未讲',
      boardLessonPick: '切换小节，回看已讲过的板书',
      boardReplay: '重播本节',
      boardQuestion: '先答完这道题，再继续。',
      boardAnswer: '你的答案',
      boardCorrect: '答对了，继续往下讲。',
      boardWrong: '这次不对，看看解释再继续。',
      boardSkipped: '先跳过，继续讲。',
      boardContinue: '继续讲',
      boardDone: '这一节讲完了',
      boardDoneHint: '讲义只是听懂第一步，进入验收室做完闯关练习并通过验收，这节才算真正过关。',
      boardGoVerify: '进入验收室',
      openNextLecture: '播放下一节',
      generatingLecture: '正在生成…',
      lectureVerifyPrompt: '我刚听完 {subject} 的 {id}「{title}」板书讲义，请带我做这节的练习并完成验收（有验收脚本就跑 learn_verify，没有就做口头验收）。',
      askOpen: '举手提问',
      askTitle: '课堂答疑',
      askKicker: '课已暂停',
      askKickerReady: '随时提问',
      askHint: '课已经暂停在当前页。问卡住的地方，回答会显示在这个小窗里。',
      askHintReady: '可以随时提问，回答会显示在这个小窗里。',
      askPlaceholder: '例如：computed 和 watch 到底该怎么选？',
      askSend: '请老师回答',
      askSending: '正在整理回答…',
      askEmpty: '先写下一个具体问题。',
      askFailed: '这次没能解答',
      askRetry: '再试一次',
      askAgain: '再问一句',
      askContinue: '继续听课',
      askClose: '收起答疑',
      askBoardReady: '回答在下面；课还停在刚才那句。',
      askGrounded: '围绕当前页回答',
      askYou: '你问',
      askRefuseKicker: '这个问题先不答',
      askRefuseHard: '这不属于本节课的答疑范围',
      askRefuseSoft: '这一节还没讲到这个',
      askRefuseHardHint: '课堂答疑只回答本节讲义相关的问题：运行环境、服务器、密钥、系统设定这类信息不在这里讨论。',
      askRefuseSoftHint: '这个问题超出了当前小节的内容，先跟着这一节走。',
      askRefuseHardRetry: '如果只是想理解概念，可以换个问法，比如“API Key 为什么不能写进代码”。',
      askRefuseNextLesson: '去这一节 · {id}',
      askRefuseNextChat: '去对话里问',
      askHistory: '历史 {count}',
      askHistoryHint: '本次课堂问过的问题，点一条可以回看。',
      askHistoryPage: '第 {page} 页',
      askShortcutHint: 'Ctrl + Enter 发送',
      boardAudioUnavailable: '语音接口暂时不可用，先用文字模式继续。',
      boardTtsWaiting: '正在准备这一段的语音…',
      boardNoVoice: '无语音',
      boardTextMode: '文字模式',
      boardGenerated: '讲义已生成，点开始讲课。',
      apiKey: 'API Key',
      apiKeySaved: '已保存，留空则不修改',
      apiKeyPlaceholder: 'sk-… 或 tp-…',
      baseURL: 'Base URL',
      baseURLHint: '留空自动选择小米官方地址；tp- 开头的 Key 会走 token-plan 地址。',
      save: '保存',
      saving: '保存中…',
      saved: '已保存',
      settingsHint: 'Key 只保存在本机学习目录，浏览器只显示掩码。',
      settingsNav: '学习面板设置',
      settingsTitle: '学习面板设置',
      settingsIntro: '这里配置学习数据的存放位置，以及生成讲义需要的模型和语音。学习计划、进度和错题仍由学习教练管理。',
      settingsModelTitle: '讲义模型',
      settingsModelDesc: '只用在两处：生成讲义和课堂举手答疑；不选则跟随 DSH 会话当前选择的默认模型。学习路线的制定和主对话不走这里，用的是 DSH 会话里选的那个模型。',
      settingsVoiceTitle: '语音设置',
      settingsVoiceDesc: '讲解播放时使用。可以选小米 MiMo，或标准 OpenAI 兼容 /audio/speech 服务（含无需 Key 的本机服务）；未配置时先用文字模式阅读。',
      settingsVoiceCurrent: '当前音色：{voice}',
      settingsVoiceReady: '已就绪',
      settingsVoicePending: '待配置',
      settingsDataTitle: '学习数据位置',
      settingsDataDesc: '计划、进度、错题和讲义都保存在这个目录。',
      settingsDataCurrent: '当前目录',
      settingsDataDefaultTag: '默认',
      settingsDataSubjects: '{count} 个科目',
      settingsDataEmpty: '还没有学习数据',
      settingsDataInput: '新的位置',
      settingsDataPlaceholder: '例如 D:/study/learning',
      settingsDataHint: '更改时会把现有数据复制到新位置，旧目录保留不删；.tts-cache 语音缓存会重新生成。',
      settingsDataChoose: '迁移并切换',
      settingsDataReset: '恢复默认位置',
      settingsDataCancel: '取消',
      settingsDataBusy: '正在复制并切换，插件会重启…',
      settingsDataSwitched: '已切换，正在使用新的学习数据位置。',
      settingsDataReloadTimeout: '已保存，但面板没有及时重新载入；刷新页面确认新位置。',
      settingsDataTargetHasData: '这个目录已有学习数据（{count} 个科目）。切换过去会使用那里的计划，不会覆盖它。',
      settingsDataAdopt: '使用这个目录',
      settingsDataNonEmpty: '这个目录不是空的，但里面没有学习计划。请换一个空目录。',
      settingsDataSame: '已经在这个位置。',
      settingsDataUnavailable: '当前运行方式不允许从面板改数据位置；请编辑 profile 配置里的 dataDir。',
      settingsDataRequired: '请填写一个目录路径。',
      settingsDataFailed: '切换失败',
      settingsDataCopiedOnly: '数据已复制，但设置没有保存成功。',
      settingsLocalOnly: '这些设置只保存在当前学习目录，不会写入学习计划，也不会上传。',
      lectureEmptyHint: '生成后回到这里，就能一页页播放。',
      lectureError: '讲义读取失败',
      listenHint: '点播放，听这一页；讲完自动进入下一节，随时可以暂停。',
      canvasHint: '拖动平移 · 滚轮缩放 · 双击复位',
      practice: '随堂小练习',
      practiceHint: '选一个答案，提交后看解释；答完才能翻到下一页。',
      submitAnswer: '提交答案',
      skipQuestion: '不会，先看解释',
      practiceCorrect: '答对了',
      practiceWrong: '再想一下',
      practiceSkipped: '已跳过',
      answerIs: '正确答案：{answer}',
      explanation: '解释：',
      practiceLocked: '先完成这一页的小练习，再点下一步。',
      lectureStale: '讲义生成后如果计划改过，重新生成一次即可。',
      loading: '正在读取学习计划…',
      errorTitle: '暂时无法读取学习计划',
      retry: '重试',
      emptyTitle: '还没有学习计划',
      emptyDesc: '告诉学习教练你想学什么、当前基础和可投入时间，它会先和你确认一份可验收的计划。',
      createPlan: '去对话里创建计划',
      readOnly: '本地只读',
      currentPlan: '进行中',
      completedPlan: '计划已完成',
      stage: '第 {index} 阶段',
      lessonsDone: '小节完成',
      remaining: '还剩 {count} 节',
      weekDays: '本周 {count} 天',
      continueLesson: '继续 {id} · {title}',
      viewPlan: '查看完整计划',
      currentLesson: '当前小节',
      nextPoint: '下一步：学习点 {index}/{total}',
      acceptance: '验收命令',
      selfTestPass: '验收脚本自测已过',
      selfTestPending: '自测未运行或已失效',
      selfTestStale: '上次自测 {time} 通过 · 记录已失效',
      selfTestStaleHint: '重新运行一次自测即可刷新',
      startLesson: '开始本节',
      learningPoints: '本节学习点',
      learnedCount: '{done}/{total}',
      noPoints: '本节尚未配置学习点，请在对话里让教练补齐计划。',
      noPointsShort: '本节尚未配置学习点',
      noPointsHint: '在对话里让教练补齐学习点',
      pointsDone: '本节学习点已学完',
      pointsDoneHint: '可以做练习或验收，准备进入下一节',
      refreshFailed: '刷新失败，显示的是上次数据',
      roadmap: '学习路线',
      pendingPoints: '{count} 处待补',
      fullPlan: '完整计划',
      recent: '最近记录',
      noRecent: '还没有学习记录。',
      allDone: '所有小节都已完成，可以在对话里复习、拓展或创建下一份计划。',
      allDoneTitle: '这份计划已经走完',
      done: '已完成',
      skipped: '已跳过',
      todo: '待学习',
      goal: '学习目标',
      level: '当前基础',
      timeBudget: '学习节奏',
      success: '学成标准',
      close: '关闭',
      planRevision: '计划 revision {revision}',
      updatedAt: '更新于 {time}',
      openSession: '打开新会话',
      continuePrompt: '我要继续学习 {subject} 的 {id}「{title}」。请按学习计划接着来。',
      createPrompt: '我想制定一份学习计划，先帮我确认学习目标、当前基础和可投入的时间。',
      openSessionHint: '打开新会话，并预填这句话',
      sessionStartFailed: '打开会话失败，请稍后重试；也可以从对话列表手动新建会话。',
      selfTest: '自测通过',
      selfTestFailed: '自测未通过',
      verify: '验收通过',
      verifyFailed: '验收未通过',
      lessonComplete: '完成 {id} · {title}',
      lessonSkip: '跳过 {id} · {title}',
      planSet: '计划更新 · revision {revision}',
      pointLearned: '学习点已记录',
      extension: '新增课程拓展',
      mistake: '记录了一条错题',
      blocker: '记录了一个卡点',
      idea: '记录了一个想法',
      note: '学习笔记',
      logFallback: '学习记录',
      studyData: '学习数据',
      unknownSubject: '未知科目',
      lessonCount: '已完成 {done}/{total} 节',
      viewPanel: '面板',
      viewMap: '知识地图',
      knowledgeTitle: '知识地图',
      knowledgeIntro: '按阶段展开，每一节列出学习点。点开节点，看它从哪里来、有没有证据。',
      knowledgeLoading: '正在读取知识地图…',
      knowledgeError: '知识地图读取失败',
      knowledgeEmpty: '还没有可绘制的知识地图。',
      mapPoints: '学习点总数',
      mapLearned: '已学学习点',
      mapVerified: '已通过验收',
      mapStatusLearned: '已学（听过）',
      mapStatusVerified: '已通过验收',
      mapNeedsWork: '待巩固',
      mapHint: '节点是学习点；同一阶段内按小节顺序展开。灰色是未学，浅绿是已学（听过），深绿是已通过验收。',
      mapDetail: '节点详情',
      mapDetailHint: '点一个学习点，看它的状态、证据和所属小节。',
      mapPointOf: '{id} · 学习点 {index}/{total}',
      mapLessonNode: '小节',
      mapNoPoints: '本节暂无学习点',
      mapLessons: '已完成小节',
      mapMissingPoints: '还有 {count} 节没有拆分学习点，地图只展开已有的点；可以让教练补齐后再看。',
      mapGoLesson: '去这一节',
      mapEvidence: '证据',
      mapVerifyEvidence: '验收：{result}',
      mapSelfTestEvidence: '自测：{result}',
      mapPassed: '通过',
      mapFailed: '未通过',
      mapNoEvidence: '还没有验收或自测记录。',
      mapStaleEvidence: '旧验收记录已失效',
      mapBlocked: '前置未完成 · 先学完以下节点',
      mapPrereqOk: '前置已就绪',
      mapPrereqTitle: '前置依赖',
      mapPrereqExternal: '外部前置',
      mapPrereqPoints: '学习点 {list}',
      mapDueReview: '到期复习',
      mapDueReviewCount: '共 {count} 项',
      mapFilterDueOnly: '仅看到期复习',
      mapShowAllNodes: '查看全部节点',
      reviewNone: '此刻没有到期复习。',
      reviewMastery: '掌握度 {m}',
      reviewTimes: '已复习 {n} 次',
      reviewNext: '下次 {at}',
      reviewQueueTitle: '今日复习',
      reviewPointLabel: '{lesson} · 学习点 {n}',
      reviewOverdue: '已过期 {d} 天',
      reviewQueueKicker: 'SPACED REVIEW',
      reviewQueueIntro: '按到期时间从久到近排列；点一行直接去对话复习该学习点。',
      reviewPointPrompt: '我要复习 {subject} 的 {id}「{title}」学习点 #{point}「{pointLabel}」。请先提问或出题抽查这个学习点，我回答后请调用 learn_review(action:"record") 记录掌握度。',
      reviewQueueCountLabel: '项待复习',
      reviewPointChip: '学习点 {n}',
      reviewMasteryShort: '掌握 {m}%',
      reviewDueToday: '今天到期',
      reviewQueueMore: '先列 {shown} 条，另有 {count} 条到期。',
      reviewQueueAll: '在知识地图看全部',
      errorTypeConcept: '概念',
      errorTypeMethod: '方法',
      errorTypePractice: '练习',
      errorTypeAttention: '粗心',
      errorTypeEnvironment: '环境',
      mistakePoints: '学习点 {list}',
      mistakeEvidence: '证据与锚点',
      mistakeReference: '正确锚点',
      baseline: '起点',
      baselineMissing: '还没有探测起点',
      baselineSkipped: '已跳过探测',
      baselineHeld: '已会',
      baselineGaps: '待补',
      probeCta: '先探测起点',
      probeHint: '用 3-5 个问题定起点，再按这个起点讲。',
      probePrompt: '我要开始学习 {subject}。先帮我用 3-5 个问题探测一下当前起点，不要直接讲解。',
      lessonPrompt: '我要学习 {subject} 的 {id}「{title}」。请按学习计划从这一节开始。',
      probeLog: '记录了起点探测',
      homeNav: '学习首页',
      subjectsNav: '我的科目',
      planNav: '学习计划',
      notesNav: '错题与笔记',
      menu: '目录',
      learningDesk: 'LEARNING DESK',
      subjectCount: '{count} 门科目',
      continueSimple: '继续课堂',
      listenLecture: '听讲义',
      resumeLecturePage: '继续上次讲义 · 第 {page} 页',
      startFromPoint: '从学习点 {index} 开始',
      pointPrompt: '我要学习 {subject} 的 {id}「{title}」当前学习点 {index}「{point}」。请从这个学习点开始带我学，先讲清楚再出题检查。',
      courseProgress: '学习点进度',
      lessonProgress: '小节进度',
      heroNextHint: '下一步：{point}。',
      lessonsCompleted: '已完成 {done} / {total} 小节',
      pointsCompleted: '当前小节已学 {done} / {total} 学习点',
      resumeLabel: '接着上次',
      nextLearningPoint: '学习点 {index}',
      reviewLink: '查看错题与笔记',
      noteRecordingShort: '可以在「错题与笔记」里直接记笔记或错题，也可以在对话里说「记个笔记」。',
      homeNeedsWorkDue: '{count} 个学习点到期，待复习',
      homeNeedsWorkFailed: '{count} 个小节验收未通过',
      homeNeedsWorkPending: '{count} 个已学学习点待验收',
      homeNeedsWorkNone: '暂无待巩固内容',
      homeNeedsWorkDuePart: '到期复习 {count}',
      homeNeedsWorkFailedPart: '验收未通过 {count}',
      homeNeedsWorkPendingPart: '已学待验收 {count}',
      homeNeedsWorkMistakePart: '错题 {count} 条',
      homeNeedsWorkLatestMistake: '最近错题：{text}',
      homeNeedsWorkEmpty: '完成学习或记录错题后，这里会显示到期复习、未通过验收和最近错题。',
      noteRecordingTitle: '快速记笔记 / 错题',
      noteRecordingHint: '写在这里会保存到当前科目的学习记录。笔记关联当前小节；错题还会关联当前学习点。',
      quickLogTitle: '记录类型',
      quickLogNote: '笔记',
      quickLogMistake: '错题',
      quickLogCurrent: '关联：{lesson} · 学习点 {index}',
      quickLogLessonOnly: '关联：{lesson}',
      quickLogNoLesson: '当前没有进行中的小节，仍会记到当前科目',
      quickLogPlaceholder: '写下刚才的要点、卡点或错题……',
      quickLogSubmit: '保存到学习记录',
      quickLogSaving: '保存中…',
      quickLogEmpty: '先写点内容再保存。',
      quickLogSaved: '已保存到学习记录。',
      quickLogFailed: '保存失败：{error}',
      planRhythm: '计划节奏',
      notStudyTime: '这是计划投入，不是已学时长。',
      weekActiveDaysNote: '本周有学习记录 {count} 天',
      planBudgetDetails: '计划投入，不是已学时长 · 本周有学习记录 {count} 天',
      mySubjects: '我的科目',
      routeCount: '{count} 条学习路线',
      currentPrefix: '当前',
      planSource: '进度、学习点与复习记录均来自本地学习数据',
      updatedPlan: '计划更新 · {time}',
      planHeading: '{count} 条路线，各有节奏。',
      planIntro: '按计划安排下一步，不把投入时长当成完成记录。',
      planSources: '依据 {count} 条',
      planResearch: '调研：{count} 条资料 · {sourced} 个小节有出处',
      planNoResearch: '还没有调研记录',
      planBudgetHint: '计划投入',
      stageLessonCount: '已完成 {done} / {total} 小节',
      routeProgressSummary: '学习点进度 · 已完成 {done} / {total} 小节',
      currentNext: '当前小节，接下来做什么',
      remainingPoints: '剩余 {count} 点',
      firstDo: '先做',
      queued: '待学',
      nextLessonPreview: '后续预览 · {id} {title}',
      viewKnowledge: '查看知识地图',
      switchRoute: '查看这条路线',
      currentLearning: '当前学习小节',
      notesIntro: '不只记下答案，也把当时的误解留下来。下次复习时，先判断，再动手。',
      reviewTopics: '{count} 个主题',
      relatedCurrent: '与当前学习起点相关',
      gapLabel: '需要补齐的判断',
      anchorLabel: '已有锚点',
      principleTitle: '先把问题说清，再往下学。',
      principleIntro: '复习不是重复阅读，而是先找出还没稳的判断。',
      returnLesson: '回到当前小节',
      mistakeArchive: '错题档案',
      mistakeCount: '{count} 条错误记录',
      recentNotes: '最近学习记录',
      chronological: '按时间倒序',
      noMistakes: '还没有错题记录。新的错题会由学习教练写入这里。',
      noReview: '当前起点没有待补项。',
      noJournal: '还没有文字学习记录。',
      originalRecord: '原始记录',
      currentPoint: '接下来的学习点',
      viewCurrent: '查看当前小节',
      localRecords: '记录日期与内容来自当前学习日志',
      completedRoute: '这条路线已走完',
      reviewPlan: '回看学习计划',
      startReview: '开始复习 · {count} 项',
      noNextPoint: '本节学习点已完成，可以进行练习或验收。',
      copyCode: '复制',
      codeCopied: '已复制',
      codeCopyFailed: '复制失败',
      materialsOpen: '用我的资料讲这一节',
      materialsChange: '更改资料',
      materialsTitle: '用我的资料备课',
      materialsKicker: '备课资料',
      materialsLead: '为《{title}》挑一段资料来备课。建议只选本节需要的小范围；范围越大，生成越慢，也可能没有返回内容。',
      materialsUpload: '上传资料',
      materialsUploading: '正在解析…',
      materialsUploadHint: '支持 .md、.markdown、.docx、.pdf（仅文字层，最大 25MB）',
      materialsSelectHint: '勾选资料后，优先改选本节相关章节或少量连续单元；不必全选整份资料。',
      materialsSelectLabel: '选择《{name}》',
      materialsEmpty: '还没有资料。先上传一份 Markdown、DOCX 或文字版 PDF。',
      materialsLoadingOutline: '正在读取目录…',
      materialsLoadFailed: '资料载入失败',
      materialsLoadOutlineFailed: '资料目录载入失败',
      materialsUploadFailed: '资料上传失败',
      materialsDeleteFailed: '资料删除失败',
      materialsDuplicate: '《{name}》已在资料库，已直接复用原文件',
      materialsImported: '已导入《{name}》',
      materialsDeleted: '已删除《{name}》',
      materialsDeleting: '删除中…',
      materialsDelete: '删除',
      materialsDeleteConfirm: '确定删除《{name}》吗？已有讲义引用它时会被拒绝。',
      materialsChosenCount: '已选 {count} 份资料',
      materialsSelectFirst: '先选一份资料',
      materialsRangeInvalid: '范围无效；请填写资料范围内的数字，或留空。',
      materialsPageFrom: '起始页',
      materialsPageTo: '结束页',
      materialsPageRangeHint: '留空表示不限页码；建议只填本节要用的起止页，范围过大可能没有返回内容。',
      materialsPageTotal: '共 {count} 页',
      materialsUnitTotal: '共 {count} 个单元',
      materialsChapterLabel: '范围',
      materialsChapterOption: '{label}（{from}–{to}）',
      materialsAllUnits: '全部可引用内容',
      materialsAllRangeWarning: '已选全部可引用内容（{count} 个单元）。范围过大时模型可能没有返回内容；建议改选本节相关章节，或自定义少量连续单元。',
      materialsUnboundedPagesWarning: '已选整份资料（共 {count} 页）。范围过大时模型可能没有返回内容；建议填写本节要用的起止页。',
      materialsCustomUnits: '自定义单元范围…',
      materialsFromUnit: '起始单元',
      materialsToUnit: '结束单元',
      materialsUntitledChapter: '未命名章节',
      materialsNoChapters: '没识别到章节；可选全部或自定义单元范围。',
      materialsWarnings: '提示：{text}',
      materialsNotCitable: '没有可引用的正文（可能是扫描件或解析失败）',
      materialsManageHint: '资料只存在本机；被讲义引用时不能删除。',
      materialsGenerate: '用所选资料生成',
      materialsCancel: '取消',
      lectureSources: '出处',
      lectureSourcesCount: '出处 {count}',
      lectureSourcesTitle: '这一页的出处',
      lectureSourcesKicker: '出处核验',
      lectureSourcesReview: '共 {total} 条资料引用，{verified} 条已核验',
      lectureSourceWeb: '网页资料',
      materialCitePage: 'PDF 第 {page} 页',
      citationVerified: '已核验',
      citationStale: '资料已变更，需重新核验',
      citationMissing: '资料已删除',
      citationInvalid: '引用无效',
      paletteLabel: '主题色板',
      paletteTitle: '界面主题色板',
      paletteDesc: '三套柔和护眼纸面色板随时切换，夜间自动跟随 DSH 匹配对应的深色护眼配色。',
      paletteOatmeal: '书卷燕麦',
      paletteOatmealDesc: '温润米白与暖陶，长读柔和',
      paletteSage: '松烟暖纸',
      paletteSageDesc: '微暖浅纸与松烟绿，沉静耐看',
      paletteSlate: '晨雾靛青',
      paletteSlateDesc: '淡雾浅灰与靛青，清润利落',
      paletteCurrentBadge: '当前使用',
      subjectPickerTitle: '切换学习科目',
      subjectPickerCurrent: '当前',
      homeWeekActiveBadge: '本周活跃 {count} 天',
      homePointPreviewHint: '学习点 {index}：{text}',
      homeConsolidationSummary: '{count} 项待巩固',
      planStageLessons: '当前展开阶段',
      planStageLessonCount: '共 {count} 节',
      planOtherRoutesTitle: '并行科目（{count}）',
      planOtherRoutesHint: '点击任意卡片切换到对应学习计划。',
      planListenLesson: '听讲义',
      mapFilterAll: '全部',
      mapFilterTodo: '未学',
      mapFilterLearned: '已学',
      mapFilterVerified: '已验收',
      mapFilterNeeds: '待巩固',
      mapSearchPlaceholder: '搜索知识点或小节…',
      mapInspectorHide: '收起详情',
      mapInspectorShow: '展开详情',
      mapStageToggle: '折叠或展开阶段',
      quickLogExpandPlaceholder: '快速记一条学习笔记或踩坑错题…',
      quickLogCollapse: '收起',
      mistakeFilterAll: '全部',
      mistakeExpandAll: '展开全部解析',
      mistakeCollapseAll: '收起全部解析',
      journalLoadMore: '展开更多记录（还有 {count} 条）',
      boardRateDesc1: '标准',
      boardRateDesc125: '轻快',
      boardRateDesc15: '高效',
      boardRateDesc2: '极速',
      boardZenEnter: '专注模式',
      boardZenExit: '退出专注 (Esc)',
      boardZenHint: '隐藏顶栏与目录，专心看白板（按 Esc 退出）',
      copy: '复制',
      copied: '已复制',
      verifyRoomTitle: '沉浸式验收室',
      verifyProgressPill: '已通过 {done} / {total}',
      verifyReadAloud: '朗读题干',
      verifyRegenerate: '换一组题',
      verifyRegenerateHint: '重新生成一套本节验收题',
      verifyBackToLecture: '回看讲义',
      verifyFallbackChat: '去对话验收',
      verifyFallbackChatHint: '切换到聊天窗口，由教练以对话形式验收',
      verifyLoadFailed: '读取验收状态失败',
      verifyGenerateFailed: '生成验收试卷失败',
      verifySubmitFailed: '提交作答失败',
      verifyHintFailed: '获取提示失败',
      verifyRunFailed: '运行验收命令失败',
      verifyCompleteFailed: '标记小节完成失败',
      verifyPickOptionFirst: '请先选择一个选项。',
      verifyWriteAnswerFirst: '请先写下你的回答。',
      verifyGeneratingTitle: '正在准备本节通关验收题…',
      verifyGeneratingDesc: '正在结合本节学习点与课堂薄弱项出题，通常只需几秒钟。',
      verifyLoadingTitle: '正在加载验收室…',
      verifyLoadingDesc: '正在读取本节的验收状态与答题进度。',
      verifyEmptyTitle: '准备好开始本节验收了吗？',
      verifyEmptyDesc: '系统会为你生成 3-5 道互动通关题，在面板内完成作答即可直接记录通关进度。',
      verifyStartGenerate: '生成验收题',
      verifyQuestionNav: '题目导航',
      verifyScorecardTab: '成绩单',
      verifyTypeSingle: '单选题',
      verifyTypeMulti: '多选题',
      verifyTypeJudge: '判断题',
      verifyTypeShort: '简答 / 应用',
      verifyPointPrefix: '学习点',
      verifyQuestionOf: '第 {index} / {total} 题',
      verifyShortPlaceholder: '用自己的话写出核心理由或关键步骤…',
      verifyHintLevel: '第 {level} 级提示',
      verifyNeedHint: '获取第 {next}/{total} 级提示',
      verifyAnswerPassed: '回答通过',
      verifyAnswerNeedsWork: '还差一点',
      verifyExplanation: '解析',
      verifyReference: '参考思路',
      verifyRetryQuestion: '重新选择',
      verifyGrading: '正在批改…',
      verifySubmitting: '提交中…',
      verifyResubmit: '修改后重交',
      verifySubmitAnswer: '提交答案',
      verifyViewScorecard: '查看通关成绩单',
      verifyNextQuestion: '下一题',
      verifyDoneBadge: '本节已通关',
      verifyReadyBadge: '全部题目已通过',
      verifyDoneTitle: '这一节已经验收过关',
      verifyReadyTitle: '所有验收题都通过了',
      verifyDoneDesc: '你的通关记录、验收证据与复习计划都已自动写入学习档案。',
      verifyReadyDesc: '点击下方按钮确认通关，系统将自动更新学习进度、错题记录与间隔复习卡片。',
      verifyStatPassed: '通过题数',
      verifyStatFirstTry: '一次通过',
      verifyStatHints: '使用提示次数',
      verifyPointsCovered: '本节学习点掌握情况',
      verifyPointWeak: '建议复习巩固',
      verifyPointSolid: '已掌握',
      verifyCompleting: '正在写入进度…',
      verifyConfirmComplete: '确认通关并记录进度',
      verifyNextLesson: '播放下一节讲义',
      verifyReviewAnswers: '回看刚才的题目',
      verifyExtendInChat: '去对话拓展讨论',
      verifyModeAuto: '编程自动验收',
      verifyAutoPassed: '验收脚本已通过',
      verifyAutoFailed: '验收尚未通过',
      verifyCommandLabel: '验收命令',
      verifyDirLabel: '练习目录',
      verifyRunning: '正在运行验收…',
      verifyRunNow: '运行验收',
      verifyEmptyOutput: '（命令未产生输出）',
    };
    const en = {
      nav: 'Learning',
      title: 'Learning panel',
      subtitle: 'Know your progress and your next step',
      refresh: 'Refresh',
      lecture: 'Lecture',
      lectureTitle: 'Narrated lecture',
      back: 'Back to panel',
      lectureLoading: 'Reading the lecture…',
      noLecture: 'This lesson has no lecture yet',
      noLectureDesc: 'Ask the coach to turn this lesson into playable slides: one learning point per page; the same narration is shown on the board and spoken aloud.',
      generateLecture: 'Generate lecture',
      lecturePrompt: 'Please generate a board-style lecture for {subject}, lesson {id} “{title}”: 4-6 boards, one learning point per board, each with 3-6 steps in the write-as-you-speak shape (say is 30-400 characters, write at most 120 characters), and every board must carry covers. Call learn_lecture_progress when you start, then save with learn_lecture_save. If generation fails, report the error with learn_lecture_progress before explaining it.',
      slideOf: 'Slide {index}/{total}',
      lectureMinutes: '{count} min',
      lectureTotalPages: '{count} pages',
      lectureReady: 'Ready',
      lecturePaused: 'Paused',
      prev: 'Previous',
      next: 'Next',
      play: 'Play',
      pause: 'Pause',
      replay: 'Replay',
      voice: 'Voice',
      currentSlide: 'Now speaking',
      finishedSlide: 'This slide finished; the lecture continues',
      voiceHint: 'Leave empty to use Xiaomi’s mimo_default (the actual preset depends on the cluster); or enter a documented Voice ID such as 冰糖 or Mia.',
      voicePlaceholder: 'mimo_default (default)',
      ttsStyle: 'Speaking style (optional)',
      ttsStylePlaceholder: 'Leave empty for the warm big-sister style: gentle and natural-paced, like a friendly one-on-one chat. You can also describe the tone, pace, form of address, and stress you want.',
      ttsStyleHint: 'This is performance direction for TTS and is never read aloud. It shapes tone, pace, and emphasis without changing the lecture text. Up to {max} characters; leave empty to restore the default. Replaying after saving uses the new style.',
      voiceAuto: 'Provider default',
      ttsKeyMissing: 'Speech is not configured yet. Open Voice & endpoint and fill in the required fields to hear lessons.',
      ttsKeyMissingShort: 'Not configured · text only',
      ttsProvider: 'Speech provider',
      ttsReadinessReady: '{provider} · {model} · {voice} is configured and ready to preview.',
      ttsKeyHint: 'The key stays in your local learning folder and is never sent to the browser.',
      ttsKeyOptional: 'API key (optional)',
      ttsKeyOptionalHint: 'Leave empty for a keyless local service; enter one when your cloud service requires it.',
      ttsKeyLocalPlaceholder: 'Usually not needed for local servers',
      ttsBaseURLRequired: 'Base URL (required)',
      ttsBaseURLRequiredHint: 'The compatible service\'s /v1 URL. Use https for remote servers; http://127.0.0.1 or localhost is allowed locally.',
      ttsOpenAIVoiceHint: 'Enter a voice name supported by the service; leave empty for the provider default.',
      ttsModel: 'Model',
      ttsModelHint: 'A TTS model supported by the server; leave empty for the provider default.',
      ttsFormat: 'Audio format',
      ttsFormatHint: 'Choose a format the service returns. PCM is wrapped as 24 kHz mono WAV; other formats are cached as returned.',
      ttsStyleUnsupported: 'This provider does not support MiMo performance direction; it still narrates the lecture text.',
      ttsTest: 'Preview voice',
      ttsTesting: 'Previewing…',
      ttsTestPlaying: 'Synthesizing a preview…',
      ttsTestText: 'Hello, I am your learning coach. If you can hear this, your current voice settings work.',
      ttsTestOk: 'Preview finished ({format} · {bytes} bytes)',
      ttsTestFailed: 'The browser could not play the returned audio. Make sure the format matches the service response.',
      ttsTestEmpty: 'The speech service returned no audio.',
      ttsTestUnsaved: 'You have unsaved changes. Save first, then preview the new configuration.',
      ttsExternalSaved: 'Voice settings were updated elsewhere. Your unsaved draft was kept; saving it will overwrite that update.',
      ttsNotConfiguredTitle: 'Voice is not ready yet',
      ttsInClassMissing: 'You are in text mode: you can read the board, but it will not narrate. Configure and save a voice to play the current line.',
      ttsConfigure: 'Configure voice',
      ttsConfigTitle: 'Class voice settings',
      ttsConfigClose: 'Close voice settings',
      ttsConfigInPlayerHint: 'Saving here takes effect immediately without leaving the class. The new voice is used for the next playback.',
      ttsFailed: 'Speech failed',
      ttsRetry: 'Retry',
      ttsStalled: 'The speech stream stalled, so playback stopped. Press Play to retry from here.',
      ttsAlertTitle: 'Speech endpoint error',
      lectureProgressTitle: 'Generating the lecture',
      lectureProgressWait: 'Request sent; waiting for the coach to start…',
      lectureProgressPlanning: 'Breaking down the learning points…',
      lectureProgressWriting: 'Writing page {done}/{total}',
      lectureProgressSaving: 'Saving the lecture…',
      lectureProgressPages: '{done}/{total} pages',
      lectureProgressElapsed: '{seconds}s elapsed',
      lectureProgressDone: 'Lecture generated',
      lectureProgressFailed: 'Lecture generation failed',
      lectureProgressStalled: 'Generation stalled',
      lectureProgressTimeout: 'Waited {seconds}s with no new progress; it may have failed. Check the chat for the exact error.',
      lectureProgressRetry: 'Generate again',
      goChat: 'Check the chat',
      retryRead: 'Read again',
      openLecture: 'Open lecture',
      lectureStartFailed: 'Could not start generation',
      lectureStartRangeHint: 'If this lecture uses local sources, the selected range may be too large. Choose “Change sources” and pick the relevant chapter or a few consecutive units, then generate again.',
      lectureSendFailed: 'The generation session could not be created. Try again.',
      lectureWorkspaceMissing: 'Could not find the current workspace. Reopen the panel from a chat.',
      lectureProgressHint: 'Generation runs inside this panel; you stay here and watch the progress.',
      boardStart: 'Start the lecture',
      boardStartTextOnly: 'Read the board in text mode',
      boardStartHint: 'Starts with voice: each sentence writes its line as it is spoken. Play reads continuously; Next reads only the newly written sentence, then stops',
      boardHint: 'Drag to explore · scroll to zoom · double-click to follow',
      boardSentencePlay: 'Read aloud',
      boardSentencePlayHint: 'Click to read only this sentence; click again to replay it',
      boardExport: 'Export JPG',
      boardPlay: 'Play',
      boardPause: 'Pause',
      boardResume: 'Resume',
      boardPrevStep: 'Previous',
      boardNextStep: 'Next',
      boardNarrationSpeed: 'Speed',
      boardNarrationRate: 'Narration speed: {rate}. Open speed choices',
      boardNarrationRateHint: 'Choose 1×, 1.25×, 1.5×, or 2×. Changing while playing repeats the current sentence; while paused it applies on Resume.',
      boardNarrationRatePending: 'New speed applies when you resume',
      boardNextBoard: 'Next board',
      boardFinish: 'Finish',
      boardLastStep: 'This board is done',
      boardStepOf: 'Step {step} of {total}',
      boardStepOfPage: 'Page step {step} of {total}',
      boardPagePercent: 'This page {percent}%',
      boardDuration: 'About {time}',
      lectureModelHint: 'Lecture generation uses this model. The choice is stored locally, without credentials.',
      lectureModelProvider: 'Provider',
      lectureModelName: 'Model',
      lectureModelReasoning: 'Reasoning effort',
      lectureModelReasoningDefault: 'Default (model decides)',
      lectureModelReasoningHint: 'Medium or high is usually better for lectures; higher effort is slower.',
      lectureModelEmpty: 'No models are available. Configure a provider and API key in DSH settings first.',
      lectureModelNoReasoning: 'This model has no adjustable reasoning effort.',
      lectureModelNeedPick: 'Not selected',
      lectureModelLoadFailed: 'Could not load the model list',
      lectureModelSave: 'Save model',
      lectureModelSaving: 'Saving…',
      lectureModelStale: 'The plugin server side is probably not live: restart DSH and reopen this page, then reinstall the plugin if it persists.',
      lectureModelDefaultTag: 'DSH default',
      lectureModelNotConfigured: 'No lecture model is pinned yet; the DSH default will be tried.',
      lectureModelProviderErrors: 'Could not read models from these providers; check their API key or network:',
      boardManual: 'Manual view',
      boardStatusIdle: 'Not started',
      boardStatusReady: 'Manual pace',
      boardFollowing: 'Following',
      boardStatusSpeaking: 'Speaking',
      boardStatusPaused: 'Paused',
      boardFollow: 'Resume camera follow',
      boardManualFree: 'Free view',
      boardShortcutHint: 'Space: play/pause · ← →: previous/next · Double-click: follow current line',
      boardShortcuts: 'Shortcuts',
      shortcutPlayKey: 'Space',
      shortcutPlay: 'Play / pause',
      shortcutStepKey: '← →',
      shortcutStep: 'Previous / next step',
      shortcutFollowKey: 'Double-click canvas',
      shortcutFollow: 'Follow the current step again',
      shortcutEscapeKey: 'Esc',
      shortcutEscape: 'Leave overview / close overlay / leave lecture',
      verifyShort: 'Verify',
      homeProgressSummary: '{points} / {pointTotal} points learned · {done} / {total} lessons completed',
      mapLegendLabel: 'Legend',
      mapLegendLearned: 'Studied (heard)',
      mapLegendVerified: 'Verified',
      mapLegendDue: 'Due to review',
      mapLegendTodo: 'Not studied',
      mapLegendNote: 'Studied = the point was heard in a lesson; Verified = the point passed a check (self-test, oral, or practice). Completed lessons only count lessons that passed acceptance.',
      boardZoomIn: 'Zoom in',
      boardZoomOut: 'Zoom out',
      boardExporting: 'Exporting…',
      boardPage: 'Page {index}/{total}',
      boardReset: 'Back to current',
      boardOutline: 'Contents',
      boardOverview: 'Overview',
      boardOverviewHint: 'Show every step on this page',
      boardOutlinePracticeTag: 'Practice',
      boardOutlineFigureTag: 'Figure',
      boardOutlineCodeTag: 'Code',
      boardOutlineNow: 'Now',
      boardOutlineDone: 'Done',
      boardOutlineTodo: 'Ahead',
      boardLessonPick: 'Switch lesson to review a board already taught',
      boardReplay: 'Replay this page',
      boardQuestion: 'Finish this question before moving on.',
      boardAnswer: 'Your answer',
      boardCorrect: 'Correct — let’s keep going.',
      boardWrong: 'Not quite — read the explanation, then continue.',
      boardSkipped: 'Skipped — let’s keep going.',
      boardContinue: 'Continue',
      boardDone: 'This lesson is finished',
      boardDoneHint: 'Listening is the first step — open the verification room to finish the checkpoint and complete this lesson.',
      boardGoVerify: 'Open verification room',
      openNextLecture: 'Play next',
      generatingLecture: 'Generating…',
      lectureVerifyPrompt: 'I just finished the lecture for {subject}, lesson {id} “{title}”. Please guide me through practice and verification for this lesson (run learn_verify if configured, or conduct oral verification).',
      askOpen: 'Ask a question',
      askTitle: 'Ask the teacher',
      askKicker: 'Paused',
      askKickerReady: 'Ask anytime',
      askHint: 'The lecture is paused here. Ask what is unclear and the answer will appear in this small window.',
      askHintReady: 'Ask anytime; the answer will appear in this small window.',
      askPlaceholder: 'For example: when should I use computed instead of watch?',
      askSend: 'Ask the teacher',
      askSending: 'Preparing the answer…',
      askEmpty: 'Write a specific question first.',
      askFailed: 'Could not answer this time',
      askRetry: 'Try again',
      askAgain: 'Ask another',
      askContinue: 'Continue lecture',
      askClose: 'Close answer',
      askBoardReady: 'The answer is below; the lecture is still paused here.',
      askGrounded: 'Answers stay on this page',
      askYou: 'You asked',
      askRefuseKicker: 'This one stays outside the class',
      askRefuseHard: 'That is not in this lesson',
      askRefuseSoft: 'This lesson has not covered that yet',
      askRefuseHardHint: 'In-class questions stay with this lesson. Environment details, servers, keys and system settings are not discussed here.',
      askRefuseSoftHint: 'That question goes beyond the current lesson. Stay with this one for now.',
      askRefuseHardRetry: 'If you only want the concept, try asking it another way, such as “why should an API key never go into code”.',
      askRefuseNextLesson: 'Go to this lesson · {id}',
      askRefuseNextChat: 'Ask in the chat instead',
      askHistory: 'History {count}',
      askHistoryHint: 'Questions from this lecture. Pick one to read it again.',
      askHistoryPage: 'Page {page}',
      askShortcutHint: 'Ctrl + Enter to send',
      boardAudioUnavailable: 'Speech is unavailable; continuing in text mode.',
      boardTtsWaiting: 'Preparing the voice for this page…',
      boardNoVoice: 'No voice',
      boardTextMode: 'Text mode',
      boardGenerated: 'Lecture generated. Press Start.',
      apiKey: 'API Key',
      apiKeySaved: 'Saved; leave blank to keep it',
      apiKeyPlaceholder: 'sk-… or tp-…',
      baseURL: 'Base URL',
      baseURLHint: 'Leave blank for the Xiaomi default; tp- keys use the token-plan endpoint.',
      save: 'Save',
      saving: 'Saving…',
      saved: 'Saved',
      settingsHint: 'The key is stored only in your local learning folder; the browser sees a mask.',
      settingsNav: 'Learning panel settings',
      settingsTitle: 'Learning panel settings',
      settingsIntro: 'Choose where learning data lives, and configure the model and voice used by narrated lectures. Plans, progress and mistakes still belong to the learning coach.',
      settingsModelTitle: 'Lecture model',
      settingsModelDesc: 'Only used in two places: generating a lecture and in-class Q&A. Without a choice it follows the DSH session default model. Planning and the main chat use the model you pick in the DSH session, not this one.',
      settingsVoiceTitle: 'Voice settings',
      settingsVoiceDesc: 'Used to narrate lectures. Choose Xiaomi MiMo or a standard OpenAI-compatible /audio/speech service (including keyless local servers). Without configuration, lectures use text mode.',
      settingsVoiceCurrent: 'Current voice: {voice}',
      settingsVoiceReady: 'Ready',
      settingsVoicePending: 'Not configured',
      settingsDataTitle: 'Learning data location',
      settingsDataDesc: 'Plans, progress, mistakes and lectures are stored in this folder.',
      settingsDataCurrent: 'Current folder',
      settingsDataDefaultTag: 'Default',
      settingsDataSubjects: '{count} subjects',
      settingsDataEmpty: 'No learning data yet',
      settingsDataInput: 'New location',
      settingsDataPlaceholder: 'For example D:/study/learning',
      settingsDataHint: 'Changing it copies your current data to the new folder and keeps the old one. The speech cache is rebuilt on demand.',
      settingsDataChoose: 'Migrate & switch',
      settingsDataReset: 'Restore default',
      settingsDataCancel: 'Cancel',
      settingsDataBusy: 'Copying and switching; the plugin will restart…',
      settingsDataSwitched: 'Switched to the new learning data location.',
      settingsDataReloadTimeout: 'Saved, but the panel did not reload in time; refresh the page to confirm the new location.',
      settingsDataTargetHasData: 'This folder already contains learning data ({count} subjects). Switching will use its plans without overwriting them.',
      settingsDataAdopt: 'Use this folder',
      settingsDataNonEmpty: 'This folder is not empty, but it has no learning plans. Choose an empty folder.',
      settingsDataSame: 'This is already the current location.',
      settingsDataUnavailable: 'This runtime cannot save the location from the panel; edit dataDir in the profile configuration.',
      settingsDataRequired: 'Enter a folder path.',
      settingsDataFailed: 'Could not switch',
      settingsDataCopiedOnly: 'Data was copied, but the setting was not saved.',
      settingsLocalOnly: 'These settings stay in the current learning folder. They are not added to the plan or uploaded.',
      lectureEmptyHint: 'Come back here after generating it to play slide by slide.',
      lectureError: 'Could not read the lecture',
      listenHint: 'Press Play to listen; the lecture continues to the next slide and you can pause at any time.',
      canvasHint: 'Drag to pan · scroll to zoom · double-click to reset',
      practice: 'Quick check',
      practiceHint: 'Pick one answer, submit, then read the explanation. Finish it before moving on.',
      submitAnswer: 'Submit answer',
      skipQuestion: 'Not sure — show explanation',
      practiceCorrect: 'Correct',
      practiceWrong: 'Not quite',
      practiceSkipped: 'Skipped',
      answerIs: 'Correct answer: {answer}',
      explanation: 'Explanation: ',
      practiceLocked: 'Finish this slide’s quick check before moving on.',
      lectureStale: 'If the plan changed after generating, generate the lecture again.',
      loading: 'Reading your learning plan…',
      errorTitle: 'The learning plan is unavailable',
      retry: 'Retry',
      emptyTitle: 'No learning plan yet',
      emptyDesc: 'Tell the learning coach what you want to learn, your current level and available time. It will confirm a verifiable plan with you first.',
      createPlan: 'Create a plan in chat',
      readOnly: 'Local · read-only',
      currentPlan: 'In progress',
      completedPlan: 'Completed',
      stage: 'Stage {index}',
      lessonsDone: 'lessons done',
      remaining: '{count} remaining',
      weekDays: '{count} days this week',
      continueLesson: 'Continue {id} · {title}',
      viewPlan: 'View full plan',
      currentLesson: 'Current lesson',
      nextPoint: 'Next: point {index}/{total}',
      acceptance: 'Acceptance command',
      selfTestPass: 'Acceptance self-test passed',
      selfTestPending: 'Self-test is missing or stale',
      selfTestStale: 'Last self-test passed {time} · record expired',
      selfTestStaleHint: 'Run the self-test again to refresh it',
      startLesson: 'Start this lesson',
      learningPoints: 'Learning points',
      learnedCount: '{done}/{total}',
      noPoints: 'This lesson has no learning points. Ask the coach to complete the plan in chat.',
      noPointsShort: 'This lesson has no learning points',
      noPointsHint: 'Ask the coach to add them in chat',
      pointsDone: 'All learning points for this lesson are done',
      pointsDoneHint: 'Practice or verify, then move to the next lesson',
      refreshFailed: 'Refresh failed; showing the previous data',
      roadmap: 'Learning roadmap',
      pendingPoints: '{count} need details',
      fullPlan: 'Full plan',
      recent: 'Recent activity',
      noRecent: 'No learning activity yet.',
      allDone: 'Every lesson is complete. Review, extend or start another plan in chat.',
      allDoneTitle: 'You finished this plan',
      done: 'Done',
      skipped: 'Skipped',
      todo: 'To do',
      goal: 'Goal',
      level: 'Current level',
      timeBudget: 'Time budget',
      success: 'Success criteria',
      close: 'Close',
      planRevision: 'Plan revision {revision}',
      updatedAt: 'Updated {time}',
      openSession: 'Open a new session',
      continuePrompt: 'I want to continue {subject}, lesson {id} “{title}”. Please pick up from my learning plan.',
      createPrompt: 'I want to create a learning plan. First confirm my goal, current level and available time with me.',
      openSessionHint: 'Opens a new session with this message prefilled',
      sessionStartFailed: 'Could not open the session. Try again, or create one from the conversation list.',
      selfTest: 'Self-test passed',
      selfTestFailed: 'Self-test failed',
      verify: 'Acceptance passed',
      verifyFailed: 'Acceptance failed',
      lessonComplete: 'Completed {id} · {title}',
      lessonSkip: 'Skipped {id} · {title}',
      planSet: 'Plan updated · revision {revision}',
      pointLearned: 'Learning point recorded',
      extension: 'Course extension added',
      mistake: 'Mistake recorded',
      blocker: 'Blocker recorded',
      idea: 'Idea recorded',
      note: 'Learning note',
      logFallback: 'Learning activity',
      studyData: 'Learning data',
      unknownSubject: 'Unknown subject',
      lessonCount: '{done}/{total} lessons completed',
      viewPanel: 'Panel',
      viewMap: 'Knowledge map',
      knowledgeTitle: 'Knowledge map',
      knowledgeIntro: 'Stages are laid out as a grid; each lesson opens into its learning points. Open a node to see where it comes from and what evidence it has.',
      knowledgeLoading: 'Reading the knowledge map…',
      knowledgeError: 'Could not read the knowledge map',
      knowledgeEmpty: 'There is no knowledge map to draw yet.',
      mapPoints: 'Total points',
      mapLearned: 'Learned points',
      mapVerified: 'Verified points',
      mapStatusLearned: 'Studied (heard)',
      mapStatusVerified: 'Verified',
      mapNeedsWork: 'needs work',
      mapHint: 'Nodes are learning points, ordered by lesson within each stage. Grey is not studied, light green is studied (heard), dark green is verified.',
      mapDetail: 'Node details',
      mapDetailHint: 'Pick a learning point to see its status, evidence and lesson.',
      mapPointOf: '{id} · point {index}/{total}',
      mapLessonNode: 'Lesson',
      mapNoPoints: 'No learning points yet',
      mapLessons: 'Completed lessons',
      mapMissingPoints: '{count} lessons have no learning points yet; the map shows only existing points. Ask the coach to fill them in.',
      mapGoLesson: 'Go to this lesson',
      mapEvidence: 'Evidence',
      mapVerifyEvidence: 'Acceptance: {result}',
      mapSelfTestEvidence: 'Self-test: {result}',
      mapPassed: 'passed',
      mapFailed: 'failed',
      mapNoEvidence: 'No acceptance or self-test record yet.',
      mapStaleEvidence: 'The old acceptance record has expired',
      mapBlocked: 'Blocked: finish these prerequisites first',
      mapPrereqOk: 'Prerequisites satisfied',
      mapPrereqTitle: 'Prerequisites',
      mapPrereqExternal: 'External',
      mapPrereqPoints: 'Points {list}',
      mapDueReview: 'Due review',
      mapDueReviewCount: '{count} items',
      mapFilterDueOnly: 'Due reviews only',
      mapShowAllNodes: 'Show all nodes',
      reviewNone: 'No review is due right now.',
      reviewMastery: 'mastery {m}',
      reviewTimes: 'reviewed {n} times',
      reviewNext: 'next {at}',
      reviewQueueTitle: 'Review today',
      reviewPointLabel: '{lesson} · point {n}',
      reviewOverdue: 'overdue {d}d',
      reviewQueueKicker: 'SPACED REVIEW',
      reviewQueueIntro: 'Oldest due first. Click a row to review that learning point in chat.',
      reviewPointPrompt: 'I want to review {subject}, lesson {id} “{title}”, point #{point} “{pointLabel}”. Please quiz me on this point and call learn_review(action:"record") after I answer.',
      reviewQueueCountLabel: 'due',
      reviewPointChip: 'Point {n}',
      reviewMasteryShort: 'Mastery {m}%',
      reviewDueToday: 'due today',
      reviewQueueMore: 'Showing {shown}; {count} more are due.',
      reviewQueueAll: 'See all on the knowledge map',
      errorTypeConcept: 'concept',
      errorTypeMethod: 'method',
      errorTypePractice: 'practice',
      errorTypeAttention: 'attention',
      errorTypeEnvironment: 'environment',
      mistakePoints: 'Points {list}',
      mistakeEvidence: 'Evidence & anchor',
      mistakeReference: 'Reference',
      baseline: 'Starting point',
      baselineMissing: 'No starting-point probe yet',
      baselineSkipped: 'Probe skipped',
      baselineHeld: 'Already knows',
      baselineGaps: 'Gaps',
      probeCta: 'Probe my starting point',
      probeHint: 'Use 3-5 questions to set the starting point before teaching.',
      probePrompt: 'I want to start learning {subject}. First ask me 3-5 questions to probe my current level; do not start explaining yet.',
      lessonPrompt: 'I want to study {subject}, lesson {id} “{title}”. Please start this lesson from my learning plan.',
      probeLog: 'Starting-point probe recorded',
      homeNav: 'Home',
      subjectsNav: 'My subjects',
      planNav: 'Learning plan',
      notesNav: 'Mistakes & notes',
      menu: 'Menu',
      learningDesk: 'LEARNING DESK',
      subjectCount: '{count} subjects',
      continueSimple: 'Continue lesson',
      listenLecture: 'Listen to lecture',
      resumeLecturePage: 'Resume lecture · page {page}',
      startFromPoint: 'Start at point {index}',
      pointPrompt: 'I want to learn {subject}, lesson {id} “{title}”, from learning point {index} “{point}”. Please teach this point first, then quiz me on it.',
      courseProgress: 'Point progress',
      lessonProgress: 'Lesson progress',
      heroNextHint: 'Next: {point}.',
      lessonsCompleted: '{done} / {total} lessons completed',
      pointsCompleted: 'Current lesson: {done} / {total} points learned',
      resumeLabel: 'Pick up here',
      nextLearningPoint: 'Learning point {index}',
      reviewLink: 'Open mistakes & notes',
      noteRecordingShort: 'Record a note or mistake directly in Mistakes & Notes, or tell the coach “Add a note”.',
      homeNeedsWorkDue: '{count} learning points due for review',
      homeNeedsWorkFailed: '{count} lessons failed acceptance',
      homeNeedsWorkPending: '{count} learned points awaiting acceptance',
      homeNeedsWorkNone: 'Nothing to reinforce right now',
      homeNeedsWorkDuePart: 'Due review {count}',
      homeNeedsWorkFailedPart: 'Failed acceptance {count}',
      homeNeedsWorkPendingPart: 'Learned, awaiting acceptance {count}',
      homeNeedsWorkMistakePart: 'Mistakes {count}',
      homeNeedsWorkLatestMistake: 'Latest mistake: {text}',
      homeNeedsWorkEmpty: 'After you study or record a mistake, due reviews, failed acceptance and recent mistakes will appear here.',
      noteRecordingTitle: 'Quick note / mistake',
      noteRecordingHint: 'What you write here is saved to this subject’s learning log. Notes link to the current lesson; mistakes also link to the current learning point.',
      quickLogTitle: 'Record type',
      quickLogNote: 'Note',
      quickLogMistake: 'Mistake',
      quickLogCurrent: 'Linked: {lesson} · learning point {index}',
      quickLogLessonOnly: 'Linked: {lesson}',
      quickLogNoLesson: 'No lesson in progress; it will still be saved to this subject',
      quickLogPlaceholder: 'Write the key point, blocker, or mistake…',
      quickLogSubmit: 'Save to learning log',
      quickLogSaving: 'Saving…',
      quickLogEmpty: 'Write something before saving.',
      quickLogSaved: 'Saved to the learning log.',
      quickLogFailed: 'Save failed: {error}',
      planRhythm: 'Planned rhythm',
      notStudyTime: 'Planned time, not time studied.',
      weekActiveDaysNote: '{count} days with learning records this week',
      planBudgetDetails: 'Planned time, not time studied · {count} days with learning records this week',
      mySubjects: 'My subjects',
      routeCount: '{count} learning routes',
      currentPrefix: 'Current',
      planSource: 'Progress, learning points and reviews come from local learning data',
      updatedPlan: 'Plan updated · {time}',
      planHeading: '{count} routes, each with its own rhythm.',
      planIntro: 'Plan the next step without treating planned time as completed work.',
      planSources: '{count} sources',
      planResearch: 'Research: {count} sources · {sourced} lessons cited',
      planNoResearch: 'No research yet',
      planBudgetHint: 'Planned time',
      stageLessonCount: '{done} / {total} lessons completed',
      routeProgressSummary: 'Point progress · {done} / {total} lessons completed',
      currentNext: 'What comes next in this lesson',
      remainingPoints: '{count} points left',
      firstDo: 'Next',
      queued: 'To do',
      nextLessonPreview: 'Up next · {id} {title}',
      viewKnowledge: 'Open knowledge map',
      switchRoute: 'View this route',
      currentLearning: 'Current lesson',
      notesIntro: 'Keep the misconception as well as the answer. Review the judgement before trying again.',
      reviewTopics: '{count} topics',
      relatedCurrent: 'From the current starting-point review',
      gapLabel: 'Judgement to strengthen',
      anchorLabel: 'An anchor you already have',
      principleTitle: 'Name the problem before moving on.',
      principleIntro: 'Review means finding unstable judgements, not rereading the same material.',
      returnLesson: 'Back to the current lesson',
      mistakeArchive: 'Mistake archive',
      mistakeCount: '{count} mistakes',
      recentNotes: 'Recent learning notes',
      chronological: 'Newest first',
      noMistakes: 'No mistakes recorded yet. New ones written by the coach will appear here.',
      noReview: 'The current starting point has no listed gaps.',
      noJournal: 'No written learning notes yet.',
      originalRecord: 'Original record',
      currentPoint: 'Next learning point',
      viewCurrent: 'View current lesson',
      localRecords: 'Dates and content come from the current learning log',
      completedRoute: 'This route is complete',
      reviewPlan: 'Review learning plan',
      startReview: 'Start review · {count} due',
      noNextPoint: 'All points are covered. Move on to practice or acceptance.',
      copyCode: 'Copy',
      codeCopied: 'Copied',
      codeCopyFailed: 'Copy failed',
      materialsOpen: 'Teach from my sources',
      materialsChange: 'Change sources',
      materialsTitle: 'Teach from my materials',
      materialsKicker: 'SOURCE MATERIALS',
      materialsLead: 'Choose a source passage for “{title}”. Pick only what this lesson needs: the larger the range, the slower generation gets, and it may return no content.',
      materialsUpload: 'Upload a source',
      materialsUploading: 'Parsing…',
      materialsUploadHint: 'Supports .md, .markdown, .docx and .pdf (text layer only, up to 25 MB)',
      materialsSelectHint: 'After selecting a source, narrow it to the relevant chapter or a few consecutive units instead of choosing everything.',
      materialsSelectLabel: 'Select {name}',
      materialsEmpty: 'No sources yet. Upload a Markdown, DOCX or text-based PDF first.',
      materialsLoadingOutline: 'Loading outline…',
      materialsLoadFailed: 'Could not load sources',
      materialsLoadOutlineFailed: 'Could not load the source outline',
      materialsUploadFailed: 'Could not upload the source',
      materialsDeleteFailed: 'Could not delete the source',
      materialsDuplicate: '“{name}” is already in your sources; the existing copy was reused',
      materialsImported: 'Imported “{name}”',
      materialsDeleted: 'Deleted “{name}”',
      materialsDeleting: 'Deleting…',
      materialsDelete: 'Delete',
      materialsDeleteConfirm: 'Delete “{name}”? Deletion is refused while any lecture still cites it.',
      materialsChosenCount: '{count} selected',
      materialsSelectFirst: 'Choose at least one source first',
      materialsRangeInvalid: 'Invalid range. Enter numbers within the source, or leave the fields blank.',
      materialsPageFrom: 'From page',
      materialsPageTo: 'To page',
      materialsPageRangeHint: 'Blank means no page limit. Prefer this lesson\'s start and end pages; a large range may make the model return no content.',
      materialsPageTotal: '{count} pages',
      materialsUnitTotal: '{count} units',
      materialsChapterLabel: 'Range',
      materialsChapterOption: '{label} ({from}–{to})',
      materialsAllUnits: 'All citable content',
      materialsAllRangeWarning: 'All citable content is selected ({count} units). A large range may make the model return no content; choose the relevant chapter or a short custom range instead.',
      materialsUnboundedPagesWarning: 'The whole source is selected ({count} pages). A large range may make the model return no content; enter this lesson\'s start and end pages instead.',
      materialsCustomUnits: 'Custom unit range…',
      materialsFromUnit: 'From unit',
      materialsToUnit: 'To unit',
      materialsUntitledChapter: 'Untitled chapter',
      materialsNoChapters: 'No chapters recognized; choose all or a custom unit range.',
      materialsWarnings: 'Notes: {text}',
      materialsNotCitable: 'No citable text (possibly scanned or unreadable)',
      materialsManageHint: 'Sources stay on this machine. Sources cited by a lecture cannot be deleted.',
      materialsGenerate: 'Generate from selected sources',
      materialsCancel: 'Cancel',
      lectureSources: 'Sources',
      lectureSourcesCount: 'Sources {count}',
      lectureSourcesTitle: 'Sources for this page',
      lectureSourcesKicker: 'SOURCES',
      lectureSourcesReview: '{verified} of {total} source citations verified',
      lectureSourceWeb: 'Web source',
      materialCitePage: 'PDF page {page}',
      citationVerified: 'Verified',
      citationStale: 'Source changed — verify again',
      citationMissing: 'Source missing',
      citationInvalid: 'Invalid citation',
      paletteLabel: 'Palette',
      paletteTitle: 'Interface palette',
      paletteDesc: 'Switch anytime between three eye-friendly paper palettes; night tones follow DSH dark mode automatically.',
      paletteOatmeal: 'Editorial Oatmeal',
      paletteOatmealDesc: 'Warm ivory & terracotta, soft for long reading',
      paletteSage: 'Pine-Smoke Sage',
      paletteSageDesc: 'Warm paper & pine sage, calm and balanced',
      paletteSlate: 'Mist Slate',
      paletteSlateDesc: 'Soft mist & calm slate blue, crisp and airy',
      paletteCurrentBadge: 'Active',
      subjectPickerTitle: 'Switch subject',
      subjectPickerCurrent: 'Current',
      homeWeekActiveBadge: '{count} active days',
      homePointPreviewHint: 'Point {index}: {text}',
      homeConsolidationSummary: '{count} to review',
      planStageLessons: 'Selected stage',
      planStageLessonCount: '{count} lessons',
      planOtherRoutesTitle: 'Other subjects ({count})',
      planOtherRoutesHint: 'Click any card to switch to its plan.',
      planListenLesson: 'Lecture',
      mapFilterAll: 'All',
      mapFilterTodo: 'To do',
      mapFilterLearned: 'Learned',
      mapFilterVerified: 'Verified',
      mapFilterNeeds: 'Review',
      mapSearchPlaceholder: 'Search points or lessons…',
      mapInspectorHide: 'Hide detail',
      mapInspectorShow: 'Show detail',
      mapStageToggle: 'Collapse or expand stage',
      quickLogExpandPlaceholder: 'Jot down a learning note or mistake…',
      quickLogCollapse: 'Collapse',
      mistakeFilterAll: 'All',
      mistakeExpandAll: 'Expand all',
      mistakeCollapseAll: 'Collapse all',
      journalLoadMore: 'Show more ({count} left)',
      boardRateDesc1: 'Normal',
      boardRateDesc125: 'Brisk',
      boardRateDesc15: 'Fast',
      boardRateDesc2: 'Rapid',
      boardZenEnter: 'Focus',
      boardZenExit: 'Exit focus (Esc)',
      boardZenHint: 'Hide top bar and outline to focus on the board (Esc to exit)',
      copy: 'Copy',
      copied: 'Copied',
      verifyRoomTitle: 'Verification Room',
      verifyProgressPill: 'Passed {done} / {total}',
      verifyReadAloud: 'Read aloud',
      verifyRegenerate: 'New set',
      verifyRegenerateHint: 'Generate a fresh verification quiz for this lesson',
      verifyBackToLecture: 'Lecture',
      verifyFallbackChat: 'Verify in chat',
      verifyFallbackChatHint: 'Switch to chat to verify conversationally with the coach',
      verifyLoadFailed: 'Could not load verification state',
      verifyGenerateFailed: 'Could not generate verification quiz',
      verifySubmitFailed: 'Could not submit answer',
      verifyHintFailed: 'Could not load hint',
      verifyRunFailed: 'Could not run verification command',
      verifyCompleteFailed: 'Could not complete lesson',
      verifyPickOptionFirst: 'Please choose an option first.',
      verifyWriteAnswerFirst: 'Please write your answer first.',
      verifyGeneratingTitle: 'Preparing verification questions…',
      verifyGeneratingDesc: 'Building targeted questions from this lesson\'s key points and weak spots.',
      verifyLoadingTitle: 'Loading verification room…',
      verifyLoadingDesc: 'Reading saved verification progress for this lesson.',
      verifyEmptyTitle: 'Ready to verify this lesson?',
      verifyEmptyDesc: 'Generate 3-5 interactive questions and pass them right inside the panel.',
      verifyStartGenerate: 'Generate questions',
      verifyQuestionNav: 'Question navigation',
      verifyScorecardTab: 'Scorecard',
      verifyTypeSingle: 'Single choice',
      verifyTypeMulti: 'Multi-select',
      verifyTypeJudge: 'True / False',
      verifyTypeShort: 'Short answer',
      verifyPointPrefix: 'Point',
      verifyQuestionOf: 'Question {index} / {total}',
      verifyShortPlaceholder: 'Explain the key idea or steps in your own words…',
      verifyHintLevel: 'Hint level {level}',
      verifyNeedHint: 'Hint {next}/{total}',
      verifyAnswerPassed: 'Passed',
      verifyAnswerNeedsWork: 'Needs another look',
      verifyExplanation: 'Explanation',
      verifyReference: 'Reference approach',
      verifyRetryQuestion: 'Try again',
      verifyGrading: 'Grading…',
      verifySubmitting: 'Checking…',
      verifyResubmit: 'Resubmit',
      verifySubmitAnswer: 'Submit answer',
      verifyViewScorecard: 'View scorecard',
      verifyNextQuestion: 'Next question',
      verifyDoneBadge: 'Lesson passed',
      verifyReadyBadge: 'All questions passed',
      verifyDoneTitle: 'Lesson verification complete',
      verifyReadyTitle: 'Every question passed',
      verifyDoneDesc: 'Your verification evidence and spaced-repetition review schedule are saved.',
      verifyReadyDesc: 'Confirm below to mark this lesson complete and update your progress and review cards.',
      verifyStatPassed: 'Passed',
      verifyStatFirstTry: 'First-try pass',
      verifyStatHints: 'Hints used',
      verifyPointsCovered: 'Learning points mastery',
      verifyPointWeak: 'Needs review',
      verifyPointSolid: 'Solid',
      verifyCompleting: 'Saving progress…',
      verifyConfirmComplete: 'Confirm & complete lesson',
      verifyNextLesson: 'Play next lecture',
      verifyReviewAnswers: 'Review questions',
      verifyExtendInChat: 'Discuss further in chat',
      verifyModeAuto: 'Automated check',
      verifyAutoPassed: 'Check passed',
      verifyAutoFailed: 'Check failed',
      verifyCommandLabel: 'Command',
      verifyDirLabel: 'Directory',
      verifyRunning: 'Running check…',
      verifyRunNow: 'Run check',
      verifyEmptyOutput: '(No output produced)',
    };

    // --- lib/figure-geometry.js ---
    const FIGURE_LIMITS = Object.freeze({
      maxRegions: 4,
      maxBoxes: 24,
      maxNodes: 16,
      maxShapes: 32,
      maxLinks: 32,
      maxFrames: 12,
      maxValueChars: 40,
      maxLabelChars: 40,
      maxSayChars: 600,
      /** Canvas is measured in board units, matching BOARD_COL (600). */
      maxWidth: 600,
      maxHeight: 520,
      /** Standalone text sizes, in board units. */
      minTextSize: 10,
      maxTextSize: 24,
      defaultTextSize: 13,
    });

    const BOARD_COL = FIGURE_LIMITS.maxWidth;
    /** Size of one loose figure node (heap object / tree node). */
    const FIGURE_NODE_SIZE = 56;
    const FIGURE_BOX_H = 34;
    const FIGURE_BOX_GAP = 4;
    const FIGURE_PAD = 14;
    const FIGURE_LINK_SOURCE_GAP = 3;
    // Both SVG (`refX="9"`) and Canvas (`paintArrowHead`) anchor the arrowhead tip
    // at `(x2, y2)` and draw the triangle backwards along the shaft, so a small
    // clearance keeps the tip crisp outside the target without inverting short links.
    const FIGURE_LINK_TARGET_GAP = 5;

    /** Estimate pixel width of a single line in board units. */
    function estimateTextWidth(text, fontSize = 12) {
      let width = 0;
      for (const ch of String(text || '')) {
        const code = ch.codePointAt(0) || 0;
        if (code >= 0x2e80) width += fontSize;
        else if (ch === ' ' || ch === 'i' || ch === 'l' || ch === '1' || ch === '.' || ch === ':' || ch === '|' || ch === ',' || ch === "'") {
          width += fontSize * 0.44;
        } else if ((code >= 65 && code <= 90) || ch === 'W' || ch === 'M' || ch === '%' || ch === '@' || ch === '#') {
          width += fontSize * 0.72;
        } else {
          width += fontSize * 0.6;
        }
      }
      return width;
    }

    /** Wrap text by explicit `\n` and estimated pixel width, shared by SVG and Canvas. */
    function wrapFigureText(text, maxWidth, fontSize = 12, maxLines = 3) {
      const raw = String(text || '');
      if (!raw) return [];
      const paragraphs = raw.split('\n');
      const lines = [];
      let truncated = false;
      for (const para of paragraphs) {
        if (lines.length >= maxLines) {
          truncated = true;
          break;
        }
        const chars = Array.from(para);
        if (chars.length === 0) {
          lines.push('');
          continue;
        }
        let current = '';
        for (let i = 0; i < chars.length; i += 1) {
          const ch = chars[i];
          const next = current + ch;
          if (estimateTextWidth(next, fontSize) > maxWidth && current) {
            lines.push(current);
            current = ch;
            if (lines.length >= maxLines) {
              truncated = true;
              current = '';
              break;
            }
          } else {
            current = next;
          }
        }
        if (current) {
          if (lines.length < maxLines) lines.push(current);
          else truncated = true;
        }
      }
      if (truncated && lines.length > 0) {
        lines[lines.length - 1] = `${lines[lines.length - 1].replace(/…$/, '')}…`;
      }
      return lines;
    }

    /**
     * Pick the frame that matches a 0..1 position in the page's narration.
     * Frames are evenly distributed; the last one holds to 1.0.
     *
     * @param {object} figure a normalized figure
     * @param {number} ratio
     * @returns {{show: string[], focus: string, note: string}}
     */
    function figureFrameAt(figure, ratio) {
      const frames = Array.isArray(figure?.frames) && figure.frames.length > 0
        ? figure.frames
        : [{ show: [], focus: '', note: '' }];
      const raw = Number.isFinite(ratio) ? ratio : 0;
      const clamped = Math.min(0.999999, Math.max(0, raw));
      const index = Math.min(frames.length - 1, Math.floor(clamped * frames.length));
      return frames[index];
    }

    function figureBoxRect(region, row, widthOverride = null) {
      const maxW = Math.max(40, region.w - FIGURE_PAD * 2);
      const w = Number.isFinite(widthOverride) && widthOverride > 0
        ? Math.min(maxW, widthOverride)
        : maxW;
      return {
        x: region.x + FIGURE_PAD,
        y: region.y + region.h - FIGURE_PAD - (row + 1) * (FIGURE_BOX_H + FIGURE_BOX_GAP) + FIGURE_BOX_GAP,
        w,
        h: FIGURE_BOX_H,
      };
    }

    function rayBorderDistance(rect, dx, dy) {
      const tx = Math.abs(dx) < 1e-9 ? Infinity : (rect.w / 2) / Math.abs(dx);
      const ty = Math.abs(dy) < 1e-9 ? Infinity : (rect.h / 2) / Math.abs(dy);
      return Math.min(tx, ty);
    }

    function figureLinkAnchor(rect, dx, dy, gap) {
      const cx = rect.x + rect.w / 2;
      const cy = rect.y + rect.h / 2;
      const tx = Math.abs(dx) < 1e-9 ? Infinity : (rect.w / 2 + gap) / Math.abs(dx);
      const ty = Math.abs(dy) < 1e-9 ? Infinity : (rect.h / 2 + gap) / Math.abs(dy);
      const distance = Math.min(tx, ty);
      return { x: cx + dx * distance, y: cy + dy * distance };
    }

    function figureLinkPath(from, to, options = {}) {
      const fromX = from.x + from.w / 2;
      const fromY = from.y + from.h / 2;
      const toX = to.x + to.w / 2;
      const toY = to.y + to.h / 2;
      const centerDistance = Math.hypot(toX - fromX, toY - fromY);
      const dx = centerDistance > 1e-9 ? (toX - fromX) / centerDistance : 1;
      const dy = centerDistance > 1e-9 ? (toY - fromY) / centerDistance : 0;
      const exitDist = rayBorderDistance(from, dx, dy);
      const enterDist = rayBorderDistance(to, -dx, -dy);
      const clearDistance = centerDistance - exitDist - enterDist;

      let start;
      let end;
      const wantedGap = FIGURE_LINK_SOURCE_GAP + FIGURE_LINK_TARGET_GAP;
      if (clearDistance >= wantedGap) {
        start = figureLinkAnchor(from, dx, dy, FIGURE_LINK_SOURCE_GAP);
        end = figureLinkAnchor(to, -dx, -dy, FIGURE_LINK_TARGET_GAP);
      } else if (clearDistance > 4) {
        const scale = (clearDistance - 4) / wantedGap;
        start = figureLinkAnchor(from, dx, dy, FIGURE_LINK_SOURCE_GAP * scale);
        end = figureLinkAnchor(to, -dx, -dy, FIGURE_LINK_TARGET_GAP * scale);
      } else if (centerDistance > 12) {
        // Overlapping or touching rects: stay on the center-to-center segment so
        // the arrow never flips backwards through a wide neighbor.
        const inset = Math.min(centerDistance * 0.28, Math.max(4, centerDistance / 4));
        start = { x: fromX + dx * inset, y: fromY + dy * inset };
        end = { x: toX - dx * inset, y: toY - dy * inset };
      } else {
        start = { x: fromX - dx * 6, y: fromY - dy * 6 };
        end = { x: fromX + dx * 6, y: fromY + dy * 6 };
      }

      const { x: x1, y: y1 } = start;
      const { x: x2, y: y2 } = end;
      const curveOffset = Number.isFinite(options.curveOffset) ? options.curveOffset : 0;
      const nx = -dy;
      const ny = dx;
      // Keep a cubic for both renderers, with controls along the center ray (or
      // bowed symmetrically by `curveOffset` for parallel/bidirectional links).
      const c1x = x1 + (x2 - x1) / 3 + nx * curveOffset;
      const c1y = y1 + (y2 - y1) / 3 + ny * curveOffset;
      const c2x = x1 + (x2 - x1) * 2 / 3 + nx * curveOffset;
      const c2y = y1 + (y2 - y1) * 2 / 3 + ny * curveOffset;
      const midX = (x1 + x2) / 2;
      const midY = (y1 + y2) / 2;
      let label;
      if (Math.abs(curveOffset) > 1e-6) {
        const sign = curveOffset >= 0 ? 1 : -1;
        const apexX = midX + nx * curveOffset * 0.75;
        const apexY = midY + ny * curveOffset * 0.75;
        const outX = nx * sign;
        const outY = ny * sign;
        const labelAlign = Math.abs(outX) > 0.35 ? (outX > 0 ? 'left' : 'right') : 'center';
        label = {
          x: apexX + outX * 10,
          y: apexY + outY * 12 + (outY > 0.2 ? 4 : 0),
          align: labelAlign,
        };
      } else {
        label = figureLabelAnchor({ x1, y1, x2, y2 });
      }
      return {
        x1, y1, x2, y2, midX, c1x, c1y, c2x, c2y,
        labelX: label.x, labelY: label.y, labelAlign: label.align,
        d: `M ${x1} ${y1} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${x2} ${y2}`,
      };
    }

    /** Curly brace under (or above) a span: `width range` annotations. */
    function figureBracePath(shape) {
      const x1 = shape.x;
      const x2 = shape.x + (shape.w || 0);
      const y = shape.y;
      const down = shape.side !== 'top';
      const depth = shape.h || 12;
      const hook = Math.max(6, depth * 0.5);
      const mid = (x1 + x2) / 2;
      const e = Math.min(10, (x2 - x1) / 8);
      const sign = down ? 1 : -1;
      const yb = y + sign * depth;
      const yt = y + sign * (depth + hook);
      const d = `M ${x1} ${y} Q ${x1} ${yb} ${x1 + e} ${yb} L ${mid - e} ${yb} `
        + `Q ${mid} ${yb} ${mid} ${yt} Q ${mid} ${yb} ${mid + e} ${yb} L ${x2 - e} ${yb} `
        + `Q ${x2} ${yb} ${x2} ${y}`;
      return {
        type: 'brace',
        d,
        x1, y1: Math.min(y, yt), x2, y2: Math.max(y, yt),
        labelX: mid,
        labelY: down ? yt + 15 : yt - 6,
        rect: { x: x1, y: Math.min(y, yt), w: x2 - x1, h: Math.abs(yt - y) },
        bottom: down ? yt + 21 : y,
      };
    }

    // Where a line/arrow's own `label` sits: above a horizontal run, beside a
    // vertical one, and off to one side of a diagonal — the places a dimension
    // label can actually be read without the stroke running through it.
    function figureLabelAnchor(shape) {
      const x1 = Number.isFinite(shape.x1) ? shape.x1 : shape.rect.x;
      const y1 = Number.isFinite(shape.y1) ? shape.y1 : shape.rect.y;
      const x2 = Number.isFinite(shape.x2) ? shape.x2 : shape.rect.x + shape.rect.w;
      const y2 = Number.isFinite(shape.y2) ? shape.y2 : shape.rect.y + shape.rect.h;
      const midX = (x1 + x2) / 2;
      const midY = (y1 + y2) / 2;
      const dx = x2 - x1;
      const dy = y2 - y1;
      if (Math.abs(dy) <= Math.abs(dx) * 0.2) return { x: midX, y: midY - 10, align: 'center' };
      if (Math.abs(dx) <= Math.abs(dy) * 0.2) return { x: midX + 10, y: midY + 4, align: 'left' };
      const length = Math.hypot(dx, dy) || 1;
      const offY = (dx / length) * 16;
      return {
        x: midX - (dy / length) * 16,
        y: midY + offY + (offY > 0 ? 4 : 0),
        align: 'center',
      };
    }

    function figureShapeGeometry(shape) {
      const type = shape.type;
      const common = {
        type,
        tone: shape.tone || '',
        dash: shape.dash !== false,
        fill: shape.fill !== false,
        align: shape.align || (type === 'text' ? 'left' : 'center'),
        size: shape.size || FIGURE_LIMITS.defaultTextSize,
        text: shape.text || '',
        label: shape.label || '',
        lines: shape.lines && shape.lines.length ? shape.lines : (shape.text ? [shape.text] : []),
      };
      if (type === 'line' || type === 'arrow') {
        const x1 = shape.x;
        const y1 = shape.y;
        const x2 = shape.x + (shape.w || 0);
        const y2 = shape.y + (shape.h || 0);
        return {
          ...common,
          x1, y1, x2, y2,
          double: shape.double === true,
          d: `M ${x1} ${y1} L ${x2} ${y2}`,
          rect: { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1) },
          bottom: Math.max(y1, y2) + 4,
        };
      }
      if (type === 'brace') {
        return { ...common, ...figureBracePath(shape), label: shape.label || '' };
      }
      if (type === 'polyline') {
        const points = (shape.points || []).map(([dx, dy]) => [shape.x + dx, shape.y + dy]);
        const xs = points.map((point) => point[0]);
        const ys = points.map((point) => point[1]);
        return {
          ...common,
          points,
          d: points.map(([px, py], i) => `${i === 0 ? 'M' : 'L'} ${px} ${py}`).join(' '),
          rect: {
            x: Math.min(...xs), y: Math.min(...ys),
            w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys),
          },
          bottom: Math.max(...ys) + 4,
        };
      }
      const rect = { x: shape.x, y: shape.y };
      if (type === 'rect') {
        rect.w = shape.w || 0;
        rect.h = shape.h || 0;
        const maxLines = Math.max(1, Math.min(4, Math.floor((rect.h - 8) / 16)));
        const lines = common.text
          ? wrapFigureText(common.text, Math.max(32, rect.w - 14), 13, maxLines)
          : [];
        return { ...common, lines, rect, bottom: rect.y + rect.h + 4 };
      }
      // text: the baseline is the anchor, so descenders hang below it.
      const lineHeight = common.size * 1.35;
      return {
        ...common,
        rect: { ...rect, w: 0, h: 0 },
        bottom: rect.y + (common.lines.length - 1) * lineHeight + common.size * 0.4,
      };
    }

    /**
     * Delays that make one figure frame read as a sentence rather than a
     * flash: objects arrive in the order the author listed them, and a link
     * waits for both of its endpoints plus half a beat. Pure, so the renderer
     * and the tests agree about the order without needing a DOM.
     */
    function figureRevealDelays(frame, layout) {
      const shown = new Set(frame?.show || []);
      const order = new Map();
      const visible = [];
      for (const id of frame?.show || []) {
        if (!layout?.byId?.has(id) || order.has(id)) continue;
        order.set(id, visible.length);
        visible.push(id);
      }
      const stagger = visible.length > 10 ? 55 : 90;
      for (const [id, index] of order) order.set(id, index * stagger);
      let edge = 0;
      for (const [linkIndex, link] of (layout?.links || []).entries()) {
        if (!shown.has(link.from) || !shown.has(link.to)) continue;
        const base = Math.max(order.get(link.from) ?? 0, order.get(link.to) ?? 0);
        order.set(`edge:${linkIndex}`, base + stagger + Math.round(stagger * 0.5) + edge * 30);
        edge += 1;
      }
      return order;
    }

    /**
     * Turn a figure into absolute geometry. Pure; used by the SVG board and by
     * the canvas export. `height` defaults to the canvas maximum.
     */
    function layoutFigure(figure, height) {
      const fig = figure || {};
      const regions = (fig.regions || []).map((region) => ({
        id: region.id, label: region.label || '',
        x: region.x, y: region.y, w: region.w, h: region.h,
      }));
      const regionById = new Map(regions.map((region) => [region.id, region]));
      const boxesByRegion = new Map();
      for (const box of fig.boxes || []) {
        if (!boxesByRegion.has(box.region)) boxesByRegion.set(box.region, []);
        boxesByRegion.get(box.region).push(box);
      }
      const nodesByRegion = new Map();
      for (const item of fig.nodes || []) {
        if (!nodesByRegion.has(item.region)) nodesByRegion.set(item.region, []);
        nodesByRegion.get(item.region).push(item);
      }

      // Size loose nodes first (while clamping horizontal growth so siblings don't
      // collide), then check if any region mixes boxes and nodes on the same band.
      const rawNodes = (fig.nodes || []).map((item) => {
        const region = regionById.get(item.region);
        const absX = (region ? region.x : 0) + (item.x || 0);
        const absY = (region ? region.y : 0) + (item.y || 0);
        const shape = item.shape === 'circle' ? 'circle' : 'box';
        return { item, region, absX, absY, shape };
      });

      const byId = new Map();
      const nodes = rawNodes.map((entry, idx) => {
        const { item, region, absX, absY, shape } = entry;
        let w = Number.isFinite(item.w) && item.w > 0 ? item.w : FIGURE_NODE_SIZE;
        let h = Number.isFinite(item.h) && item.h > 0 ? item.h : FIGURE_NODE_SIZE;
        const label = item.label || '';
        let lines;

        if (shape === 'box' && !Number.isFinite(item.w)) {
          const rawLines = label ? label.split('\n') : [''];
          const maxRawW = Math.max(0, ...rawLines.map((line) => estimateTextWidth(line, 12)));
          if (maxRawW > FIGURE_NODE_SIZE - 12 || rawLines.length > 2) {
            let availRight = BOARD_COL - 8 - absX;
            if (region) {
              availRight = Math.min(availRight, Math.max(FIGURE_NODE_SIZE, region.x + region.w - FIGURE_PAD - absX));
            }
            for (let otherIdx = 0; otherIdx < rawNodes.length; otherIdx += 1) {
              if (otherIdx === idx) continue;
              const other = rawNodes[otherIdx];
              if (other.absX > absX && Math.abs(other.absY - absY) < FIGURE_NODE_SIZE + 8) {
                availRight = Math.min(availRight, other.absX - absX - 24);
              }
            }
            const idealW = Math.min(184, Math.max(FIGURE_NODE_SIZE, Math.ceil(maxRawW + 22)));
            w = Math.max(FIGURE_NODE_SIZE, Math.min(idealW, Math.max(FIGURE_NODE_SIZE, availRight)));
          }
        }

        const fontSize = shape === 'circle' ? 11 : 12;
        const textBudget = Math.max(36, w - (shape === 'circle' ? 10 : 14));
        lines = label ? wrapFigureText(label, textBudget, fontSize, 3) : [];
        if (shape === 'box' && !Number.isFinite(item.h) && lines.length > 0) {
          h = Math.max(h, Math.ceil(lines.length * 15 + 18));
        }

        const out = {
          id: item.id,
          region: item.region,
          label,
          lines,
          shape,
          rect: { x: absX, y: absY, w, h },
        };
        byId.set(item.id, out);
        return out;
      });

      // When a region holds both stacked boxes (left) and loose nodes (right) on
      // overlapping rows, cap the default box width so they sit side by side cleanly.
      const regionBoxWidth = new Map();
      for (const [regionId, list] of boxesByRegion) {
        const region = regionById.get(regionId);
        if (!region) continue;
        const fullW = region.w - FIGURE_PAD * 2;
        let minBoxY = Infinity;
        let maxBoxBottom = -Infinity;
        for (const box of list) {
          const row = Number.isFinite(box.row) ? box.row : list.indexOf(box);
          const r = figureBoxRect(region, row);
          minBoxY = Math.min(minBoxY, r.y);
          maxBoxBottom = Math.max(maxBoxBottom, r.y + r.h);
        }
        const rightNodes = nodes.filter((node) => {
          if (node.region !== regionId) return false;
          const relX = node.rect.x - region.x;
          if (relX < FIGURE_PAD + 80) return false;
          return node.rect.y < maxBoxBottom + 12 && node.rect.y + node.rect.h > minBoxY - 12;
        });
        if (rightNodes.length > 0) {
          const minNodeRelX = Math.min(...rightNodes.map((node) => node.rect.x - region.x));
          const maxTextW = Math.max(0, ...list.map((box) => estimateTextWidth(box.value || '', 13)));
          const fitW = Math.max(120, Math.ceil(maxTextW + 44));
          const maxSafeW = Math.max(80, minNodeRelX - FIGURE_PAD - 32);
          regionBoxWidth.set(regionId, Math.min(fullW, fitW, maxSafeW));
        }
      }

      const boxes = [];
      for (const box of fig.boxes || []) {
        const region = regionById.get(box.region);
        if (!region) continue;
        const list = boxesByRegion.get(box.region) || [];
        const row = Number.isFinite(box.row) ? box.row : list.indexOf(box);
        const widthOverride = Number.isFinite(box.w) && box.w > 0
          ? box.w
          : (regionBoxWidth.get(box.region) ?? null);
        const entry = {
          id: box.id,
          region: box.region,
          rect: figureBoxRect(region, row, widthOverride),
          value: box.value || '',
          marker: box.marker || '',
        };
        boxes.push(entry);
        byId.set(box.id, entry);
      }

      // Gently expand region borders if a child node or box pokes slightly out
      // (e.g. a bottom-level tree node off by 1px), staying inside canvas limits.
      for (const node of nodes) {
        const region = regionById.get(node.region);
        if (!region) continue;
        if (node.rect.x + node.rect.w + FIGURE_PAD > region.x + region.w) {
          region.w = Math.min(FIGURE_LIMITS.maxWidth - region.x, node.rect.x + node.rect.w + FIGURE_PAD - region.x);
        }
        if (node.rect.y + node.rect.h + FIGURE_PAD > region.y + region.h) {
          region.h = Math.min(FIGURE_LIMITS.maxHeight - region.y, node.rect.y + node.rect.h + FIGURE_PAD - region.y);
        }
      }

      const shapes = (fig.shapes || []).map((shape) => {
        const entry = { id: shape.id, ...figureShapeGeometry(shape) };
        byId.set(shape.id, entry);
        return entry;
      });

      const rawLinks = (fig.links || []).filter((link) => byId.has(link.from) && byId.has(link.to));
      const pairGroups = new Map();
      for (const [idx, link] of rawLinks.entries()) {
        const pairKey = link.from <= link.to ? `${link.from}\u0000${link.to}` : `${link.to}\u0000${link.from}`;
        if (!pairGroups.has(pairKey)) pairGroups.set(pairKey, []);
        pairGroups.get(pairKey).push(idx);
      }

      const links = rawLinks.map((link, idx) => {
        const from = byId.get(link.from);
        const to = byId.get(link.to);
        const pairKey = link.from <= link.to ? `${link.from}\u0000${link.to}` : `${link.to}\u0000${link.from}`;
        const group = pairGroups.get(pairKey) || [idx];
        let curveOffset = 0;
        if (group.length > 1) {
          const pos = group.indexOf(idx);
          const isReverse = link.from > link.to;
          const forwardGroup = group.filter((i) => rawLinks[i].from === link.from);
          if (group.length === 2 && forwardGroup.length === 1) {
            // Bidirectional pair: both edges bow +28 along their own right-hand normal,
            // so they curve symmetrically to opposite sides of the chord.
            curveOffset = 28;
          } else {
            const centered = pos - (group.length - 1) / 2;
            curveOffset = centered * 32 * (isReverse ? -1 : 1);
          }
        }
        return {
          from: link.from,
          to: link.to,
          kind: link.kind || 'link',
          label: link.label || '',
          geom: figureLinkPath(from.rect, to.rect, { curveOffset }),
        };
      });
      // A figure is never clipped: the canvas grows to the lowest thing it has
      // to draw. `height` (the board node's own height) is a starting point,
      // not a cap, and the canvas maximum still wins.
      let bottom = 0;
      for (const region of regions) bottom = Math.max(bottom, region.y + region.h);
      for (const box of boxes) bottom = Math.max(bottom, box.rect.y + box.rect.h);
      for (const node of nodes) bottom = Math.max(bottom, node.rect.y + node.rect.h);
      for (const shape of shapes) {
        bottom = Math.max(bottom, shape.bottom || 0);
      }
      return {
        width: BOARD_COL,
        height: Math.min(FIGURE_LIMITS.maxHeight, Math.max(120, Math.round(height || 0), Math.round(bottom + 12))),
        regions, boxes, nodes, shapes, links, byId,
      };
    }

    /**
     * Board height for a figure node: strictly synchronized with layoutFigure()
     * plus card header, padding and margin so the SVG never overflows or
     * collides with nodes below.
     */
    function figureNodeHeight(figure) {
      const layout = layoutFigure(figure, 0);
      return Math.max(180, layout.height + 76);
    }

    // --- lib/client/api.js ---
    const NS = 'learning-coach';
    const PANEL_ID = 'dsh-learning-coach';
    const ROUTE = '/dsh-learning-coach/api/overview';
    const KNOWLEDGE_ROUTE = '/dsh-learning-coach/api/knowledge';
    const LECTURE_ROUTE = '/dsh-learning-coach/api/lecture';
    const PROGRESS_ROUTE = '/dsh-learning-coach/api/lecture/progress';
    const GENERATE_ROUTE = '/dsh-learning-coach/api/lecture/generate';
    const MATERIAL_ROUTE = '/dsh-learning-coach/api/material';
    const PLAY_ROUTE = '/dsh-learning-coach/api/lecture/play';
    const MODEL_ROUTE = '/dsh-learning-coach/api/lecture/model';
    const ASK_ROUTE = '/dsh-learning-coach/api/lecture/ask';
    const TTS_ROUTE = '/dsh-learning-coach/api/tts';
    const TTS_STREAM_ROUTE = '/dsh-learning-coach/api/tts/stream';
    const TTS_CONFIG_ROUTE = '/dsh-learning-coach/api/tts/config';
    const TTS_TEST_ROUTE = '/dsh-learning-coach/api/tts/test';
    const DATA_DIR_ROUTE = '/dsh-learning-coach/api/settings/data-dir';
    /** One-shot host → panel commands (the classroom opens through this). */
    const PANEL_COMMAND_ROUTE = '/dsh-learning-coach/api/panel-command';
    const PANEL_LOG_ROUTE = '/dsh-learning-coach/api/panel-log';
    const VERIFY_ROUTE = '/dsh-learning-coach/api/verify';
    const VERIFY_GENERATE_ROUTE = '/dsh-learning-coach/api/verify/generate';
    const VERIFY_ANSWER_ROUTE = '/dsh-learning-coach/api/verify/answer';
    const VERIFY_RUN_ROUTE = '/dsh-learning-coach/api/verify/run';
    const VERIFY_COMPLETE_ROUTE = '/dsh-learning-coach/api/verify/complete';
    const DATA_DIR_TIMEOUT_MS = 20000;
    // The settings section can mount before the host has finished wiring this
    // plugin's webServer routes, and the browser bundle can outlive the server
    // module generation that registers them. A 404 in either window means
    // "route not mounted", not "your provider is broken", so the model card
    // retries briefly before it reports anything.
    const MODEL_ROUTE_RETRY_MS = 600;
    const MODEL_ROUTE_RETRIES = 2;

    /* Keep the desk surface and the lecture page across panel remounts. */
    const lastOverviewSurface = { subject: null, data: null };
    // The knowledge map is a second surface; reopening the panel on it should
    // paint the same graph instead of an empty canvas while it revalidates.
    const lastKnowledgeSurface = { subject: null, data: null };

    /**
     * The desk remembers its last subject across panel remounts. If that subject
     * was removed from the data directory while the desk was closed, the overview
     * comes back with a null plan while other real subjects remain. That is a
     * stale selection, not an empty workspace: let the caller fall back to the
     * overview's normal default instead of painting the "no plan" screen.
     */
    function overviewNeedsFallback(body, requestedSubject) {
      if (!requestedSubject || !body || body.plan) return false;
      const subjects = Array.isArray(body.subjects) ? body.subjects : [];
      return subjects.length > 0 && !subjects.some((item) => item?.subject === requestedSubject);
    }

    // Writes still in flight. A remount waits for them before asking for the
    // overview, otherwise the GET can land first and read pre-exit progress.
    const pendingLectureWrites = new Set();

    function clamp(value, min, max) {
      return Math.max(min, Math.min(max, value));
    }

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

    // Load the lecture-model catalog, treating 404 as "not mounted yet".
    // Anything else (a real answer, or a body the reader can explain) is
    // reported straight away so a slow retry never hides a genuine error.
    async function loadModelCatalog(fetchImpl, messages, options = {}) {
      const sleep = typeof options.sleep === 'function'
        ? options.sleep
        : (ms) => new Promise((resolve) => setTimeout(resolve, ms));
      let missing = null;
      for (let attempt = 0; attempt <= MODEL_ROUTE_RETRIES; attempt += 1) {
        if (attempt > 0) await sleep(MODEL_ROUTE_RETRY_MS * attempt);
        const response = await fetchImpl(MODEL_ROUTE, {
          headers: { accept: 'application/json' },
          credentials: 'same-origin',
        });
        if (response.status === 404) {
          missing = new Error(`${messages.failed}（HTTP 404）${messages.stale}`);
          continue;
        }
        const body = await readJsonResponse(response, messages.failed);
        if (!body.ok) throw new Error(body.error || messages.failed);
        return body;
      }
      throw missing;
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

    /**
     * Where the learner stopped in a lesson, so reopening the player resumes
     * the same page at the same second instead of replaying from page one.
     * Stored per subject+lesson; pageRatio is 0..1 within that page.
     */
    function lectureResumeKey(subject, lessonId) {
      return `dlc:lecture-resume:${subject}:${lessonId}`;
    }

    function readLectureResume(subject, lessonId) {
      try {
        const raw = window.localStorage.getItem(lectureResumeKey(subject, lessonId));
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!Number.isInteger(parsed?.pageIndex) || parsed.pageIndex < 0) return null;
        return { pageIndex: parsed.pageIndex, pageRatio: clamp(Number(parsed.pageRatio) || 0, 0, 1) };
      } catch {
        return null;
      }
    }

    function writeLectureResume(subject, lessonId, pageIndex, pageRatio) {
      if (!subject || !lessonId || !Number.isInteger(pageIndex) || pageIndex < 0) return;
      try {
        window.localStorage.setItem(
          lectureResumeKey(subject, lessonId),
          JSON.stringify({ pageIndex, pageRatio: clamp(Number(pageRatio) || 0, 0, 1) }),
        );
      } catch { /* private mode */ }
    }

    function clearLectureResume(subject, lessonId) {
      try { window.localStorage.removeItem(lectureResumeKey(subject, lessonId)); } catch { /* private mode */ }
    }

    function clearLectureMarker(subject, lessonId) {
      try { window.localStorage.removeItem(lectureMarkerKey(subject, lessonId)); } catch { /* private mode */ }
    }

    /**
     * Persist one lecture position. Kept outside LectureView so the unmount and
     * pagehide paths can save without touching React state (the parent may
     * already be unmounted by then). Best-effort: playback must never stall on
     * a progress write.
     */
    function postLecturePosition(position) {
      const pageIndex = position?.pageIndex;
      if (!position?.subject || !position?.lessonId || !Number.isInteger(pageIndex) || pageIndex < 0) {
        return Promise.resolve(null);
      }
      let request;
      request = fetch(PLAY_ROUTE, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        credentials: 'same-origin',
        keepalive: true,
        body: JSON.stringify({
          subject: position.subject,
          lessonId: position.lessonId,
          pageIndex,
          ratio: clamp(Number(position.ratio) || 0, 0, 1),
          done: position.done === true,
          ...(position.practice ? { practice: position.practice } : {}),
        }),
      }).catch(() => null).finally(() => { pendingLectureWrites.delete(request); });
      pendingLectureWrites.add(request);
      return request;
    }

    // --- lib/client/syntax.js ---
    const LANG_KEYWORDS = {
      java: ['abstract','assert','boolean','break','byte','case','catch','char','class','const','continue','default','do','double','else','enum','extends','final','finally','float','for','if','implements','import','instanceof','int','interface','long','native','new','package','private','protected','public','return','short','static','strictfp','super','switch','synchronized','this','throw','throws','transient','try','void','volatile','while','true','false','null','var'],
      javascript: ['async','await','break','case','catch','class','const','continue','debugger','default','delete','do','else','export','extends','finally','for','from','function','get','if','import','in','instanceof','let','new','of','return','set','static','super','switch','this','throw','try','typeof','var','void','while','with','yield','true','false','null','undefined','interface','type','enum','readonly','public','private','protected','as'],
      typescript: ['abstract','as','async','await','break','case','catch','class','const','continue','debugger','declare','default','delete','do','else','enum','export','extends','finally','for','from','function','get','if','implements','import','in','instanceof','interface','is','keyof','let','namespace','new','of','private','protected','public','readonly','return','satisfies','set','static','super','switch','this','throw','try','type','typeof','undefined','unique','var','void','while','with','yield','true','false','null','override'],
      python: ['and','as','assert','async','await','break','class','continue','def','del','elif','else','except','finally','for','from','global','if','import','in','is','lambda','nonlocal','not','or','pass','raise','return','try','while','with','yield','True','False','None','self'],
    };

    const JAVA_TYPES = new Set(['String','Integer','Long','Character','Boolean','Double','Float','List','Set','Map','ArrayList','HashMap','HashSet','Deque','ArrayDeque','Queue','Stack','Optional','Object','Number','Override','StringBuilder','Scanner','Exception','RuntimeException','Throwable']);

    /** TypeScript keywords looking like types are a separate colour from keywords. */
    const TS_TYPES = new Set([
      'any','unknown','never','void','object','string','number','boolean','symbol','bigint','undefined','null',
      'Array','ReadonlyArray','Record','Partial','Required','Readonly','Pick','Omit','Exclude','Extract',
      'NonNullable','Parameters','ReturnType','InstanceType','Promise','Map','Set','WeakMap','WeakSet',
      'Date','RegExp','Error','Awaited',
    ]);

    const PY_TYPES = new Set(['int','float','str','bool','bytes','list','dict','set','tuple','object','type','Optional','List','Dict','Set','Tuple','Any','Union','Callable','Iterable','Iterator','Sequence']);

    const BASH_KEYWORDS = ['if','then','else','elif','fi','for','in','do','done','while','until','case','esac','function','select','time','return','exit','local','export','readonly','declare','unset','echo','printf','cd','set','source','true','false'];

    const BASH_KEYWORD_SET = new Set(BASH_KEYWORDS);
    const IDENT_RE = /^[A-Za-z_$][A-Za-z0-9_$]*/;
    const WORD_RE = /^[A-Za-z_][A-Za-z0-9_]*/;
    const NUMBER_RE = /^(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?)/;
    const REGEX_RE = /^\/(?:\\.|[^/\\\n])+\/[a-z]*/i;

    const LANGUAGE_ALIASES = {
      js: 'javascript', jsx: 'javascript', ts: 'typescript', tsx: 'typescript', py: 'python',
      sh: 'bash', zsh: 'bash', shell: 'bash',
      html: 'markup', htm: 'markup', xhtml: 'markup', xml: 'markup', svg: 'markup',
      scss: 'css', less: 'css',
    };

    /** Canonical language name, or null for plain text. */
    const CANONICAL_LANG = (lang) => {
      const key = String(lang || '').toLowerCase();
      const canonical = LANGUAGE_ALIASES[key] || key;
      return ['java', 'javascript', 'typescript', 'python', 'bash', 'json', 'markup', 'css'].includes(canonical) ? canonical : null;
    };

    /** Languages that share the C-like scanner. */
    const C_LIKE = new Set(['java', 'javascript', 'typescript']);
    const TYPE_SETS = { java: JAVA_TYPES, javascript: TS_TYPES, typescript: TS_TYPES, python: PY_TYPES };
    const KEYWORD_SETS = Object.fromEntries(Object.entries(LANG_KEYWORDS).map(([key, list]) => [key, new Set(list)]));
    const REGEX_PREFIX_KEYWORDS = new Set(['return', 'case', 'throw', 'else', 'do', 'typeof', 'delete', 'void', 'in', 'of', 'yield', 'await']);
    const CLASS_CONTEXT = new Set(['class', 'interface', 'type', 'enum', 'extends', 'implements', 'new', 'instanceof']);

    function pushToken(tokens, kind, text) {
      if (!text) return;
      const last = tokens[tokens.length - 1];
      if (last && last.kind === kind && (kind === 'plain' || kind === 'punct')) {
        last.text += text;
        return;
      }
      tokens.push({ kind, text });
    }

    function readQuoted(text, start, quote, { multiline = false, escape = true, template = false } = {}) {
      let i = start + 1;
      while (i < text.length) {
        const ch = text[i];
        if (escape && ch === '\\') { i += 2; continue; }
        if (ch === quote) return i + 1;
        if (!multiline && !template && ch === '\n') return i;
        i += 1;
      }
      return text.length;
    }

    function previousSignificant(tokens, index) {
      for (let i = index - 1; i >= 0; i -= 1) {
        const token = tokens[i];
        if (token.kind === 'plain' && token.text.trim() === '') continue;
        return token;
      }
      return null;
    }

    function nextSignificant(tokens, index) {
      for (let i = index + 1; i < tokens.length; i += 1) {
        const token = tokens[i];
        if (token.kind === 'plain' && token.text.trim() === '') continue;
        return token;
      }
      return null;
    }

    function canStartRegex(tokens) {
      const prev = previousSignificant(tokens, tokens.length);
      if (!prev) return true;
      if (prev.kind === 'keyword' || prev.kind === 'ident') return REGEX_PREFIX_KEYWORDS.has(prev.text);
      if (prev.kind !== 'punct') return false;
      const last = prev.text.slice(-1);
      return /[=(,:[&|;!+?*\-{}]/.test(last);
    }

    function scanCLike(text, canonical, tokens) {
      const js = canonical === 'javascript' || canonical === 'typescript';
      let i = 0;
      while (i < text.length) {
        const ch = text[i];
        if (/\s/.test(ch)) {
          let j = i + 1;
          while (j < text.length && /\s/.test(text[j])) j += 1;
          pushToken(tokens, 'plain', text.slice(i, j));
          i = j;
          continue;
        }
        if (text.startsWith('//', i)) {
          let j = text.indexOf('\n', i);
          if (j === -1) j = text.length;
          pushToken(tokens, 'comment', text.slice(i, j));
          i = j;
          continue;
        }
        if (text.startsWith('/*', i)) {
          const end = text.indexOf('*/', i + 2);
          const j = end === -1 ? text.length : end + 2;
          pushToken(tokens, 'comment', text.slice(i, j));
          i = j;
          continue;
        }
        if (ch === '"' || ch === "'" || (js && ch === '`')) {
          const template = ch === '`';
          const j = readQuoted(text, i, ch, { multiline: template, template });
          pushToken(tokens, 'string', text.slice(i, j));
          i = j;
          continue;
        }
        if (/\d/.test(ch)) {
          const match = NUMBER_RE.exec(text.slice(i));
          if (match) {
            pushToken(tokens, 'number', match[0]);
            i += match[0].length;
            continue;
          }
        }
        if (js && ch === '/' && canStartRegex(tokens)) {
          const match = REGEX_RE.exec(text.slice(i));
          if (match) {
            pushToken(tokens, 'regex', match[0]);
            i += match[0].length;
            continue;
          }
        }
        if (ch === '@' && (canonical === 'java' || js)) {
          const match = /^@[A-Za-z_$][A-Za-z0-9_$.]*/.exec(text.slice(i));
          if (match) {
            pushToken(tokens, 'decorator', match[0]);
            i += match[0].length;
            continue;
          }
        }
        if (/[A-Za-z_$]/.test(ch)) {
          const match = IDENT_RE.exec(text.slice(i));
          if (match) {
            pushToken(tokens, 'ident', match[0]);
            i += match[0].length;
            continue;
          }
        }
        pushToken(tokens, 'punct', ch);
        i += 1;
      }
    }

    function classifyIdentifiers(tokens, canonical) {
      const keywords = KEYWORD_SETS[canonical] || new Set();
      const types = TYPE_SETS[canonical] || new Set();
      for (let i = 0; i < tokens.length; i += 1) {
        const token = tokens[i];
        if (token.kind !== 'ident') continue;
        const word = token.text;
        if (keywords.has(word)) {
          token.kind = 'keyword';
          continue;
        }
        if (types.has(word)) {
          token.kind = 'type';
          continue;
        }
        const prev = previousSignificant(tokens, i);
        const next = nextSignificant(tokens, i);
        const prevWord = prev && (prev.kind === 'keyword' || prev.kind === 'ident') ? prev.text : '';
        if (prevWord === 'function' || prevWord === 'def' || prevWord === 'fn') {
          token.kind = 'function';
          continue;
        }
        if (CLASS_CONTEXT.has(prevWord)) {
          token.kind = 'type';
          continue;
        }
        if (next && next.kind === 'punct' && next.text.startsWith('(')) {
          token.kind = 'function';
          continue;
        }
        if (prev && prev.text.endsWith('.')) {
          token.kind = 'property';
          continue;
        }
        if (canonical === 'java' && /^[A-Z][A-Za-z0-9_$]*$/.test(word) && !/^[A-Z0-9_]+$/.test(word)) {
          token.kind = 'type';
        }
      }
      for (const token of tokens) if (token.kind === 'ident') token.kind = 'plain';
    }

    function scanPython(text, tokens) {
      let i = 0;
      while (i < text.length) {
        const ch = text[i];
        if (/\s/.test(ch)) {
          let j = i + 1;
          while (j < text.length && /\s/.test(text[j])) j += 1;
          pushToken(tokens, 'plain', text.slice(i, j));
          i = j;
          continue;
        }
        if (ch === '#') {
          let j = text.indexOf('\n', i);
          if (j === -1) j = text.length;
          pushToken(tokens, 'comment', text.slice(i, j));
          i = j;
          continue;
        }
        if (text.startsWith('"""', i) || text.startsWith("'''", i)) {
          const open = text.slice(i, i + 3);
          const end = text.indexOf(open, i + 3);
          const j = end === -1 ? text.length : end + 3;
          pushToken(tokens, 'string', text.slice(i, j));
          i = j;
          continue;
        }
        if (ch === '"' || ch === "'") {
          const j = readQuoted(text, i, ch);
          pushToken(tokens, 'string', text.slice(i, j));
          i = j;
          continue;
        }
        if (ch === '@') {
          const match = /^@[A-Za-z_][A-Za-z0-9_.]*/.exec(text.slice(i));
          if (match) {
            pushToken(tokens, 'decorator', match[0]);
            i += match[0].length;
            continue;
          }
        }
        if (/\d/.test(ch)) {
          const match = NUMBER_RE.exec(text.slice(i));
          if (match) {
            pushToken(tokens, 'number', match[0]);
            i += match[0].length;
            continue;
          }
        }
        if (WORD_RE.test(text.slice(i))) {
          const match = WORD_RE.exec(text.slice(i));
          if (match) {
            pushToken(tokens, 'ident', match[0]);
            i += match[0].length;
            continue;
          }
        }
        pushToken(tokens, 'punct', ch);
        i += 1;
      }
      classifyIdentifiers(tokens, 'python');
    }

    function scanBash(text, tokens) {
      let i = 0;
      let commandPosition = true;
      while (i < text.length) {
        const ch = text[i];
        if (/\s/.test(ch)) {
          let j = i + 1;
          while (j < text.length && /\s/.test(text[j])) j += 1;
          const chunk = text.slice(i, j);
          pushToken(tokens, 'plain', chunk);
          if (chunk.includes('\n')) commandPosition = true;
          i = j;
          continue;
        }
        if (ch === '#' && (i === 0 || /\s/.test(text[i - 1]))) {
          let j = text.indexOf('\n', i);
          if (j === -1) j = text.length;
          pushToken(tokens, 'comment', text.slice(i, j));
          i = j;
          continue;
        }
        if (ch === "'") {
          let j = i + 1;
          while (j < text.length && text[j] !== "'") j += 1;
          if (j < text.length) j += 1;
          pushToken(tokens, 'string', text.slice(i, j));
          i = j;
          commandPosition = false;
          continue;
        }
        if (ch === '"') {
          const j = readQuoted(text, i, '"', { escape: true });
          pushToken(tokens, 'string', text.slice(i, j));
          i = j;
          commandPosition = false;
          continue;
        }
        if (ch === '$') {
          const match = /^\$(?:\{[^}\n]*\}|[A-Za-z_][A-Za-z0-9_]*|[0-9@#?$!*\-])/.exec(text.slice(i));
          if (match) {
            pushToken(tokens, 'property', match[0]);
            i += match[0].length;
            commandPosition = false;
            continue;
          }
        }
        if (ch === '-' && /[A-Za-z-]/.test(text[i + 1] || '') && (i === 0 || /\s/.test(text[i - 1]))) {
          const match = /^--?[A-Za-z0-9][A-Za-z0-9_-]*/.exec(text.slice(i));
          if (match) {
            pushToken(tokens, 'attribute', match[0]);
            i += match[0].length;
            commandPosition = false;
            continue;
          }
        }
        if (/\d/.test(ch) && !/[A-Za-z_]/.test(text[i - 1] || '')) {
          const match = NUMBER_RE.exec(text.slice(i));
          if (match) {
            pushToken(tokens, 'number', match[0]);
            i += match[0].length;
            commandPosition = false;
            continue;
          }
        }
        if (/[A-Za-z_]/.test(ch)) {
          const match = commandPosition ? /^[A-Za-z_][A-Za-z0-9_.-]*/.exec(text.slice(i)) : WORD_RE.exec(text.slice(i));
          if (match) {
            const word = match[0];
            const around = text.slice(i + word.length, i + word.length + 2);
            if (BASH_KEYWORD_SET.has(word)) {
              pushToken(tokens, 'keyword', word);
            } else if (around.startsWith('=')) {
              pushToken(tokens, 'property', word);
            } else if (commandPosition) {
              pushToken(tokens, 'function', word);
            } else {
              pushToken(tokens, 'plain', word);
            }
            i += word.length;
            commandPosition = false;
            continue;
          }
        }
        if (';|&'.includes(ch)) {
          pushToken(tokens, 'punct', ch);
          commandPosition = true;
          i += 1;
          continue;
        }
        pushToken(tokens, 'punct', ch);
        i += 1;
      }
    }

    function scanJson(text, tokens) {
      let i = 0;
      while (i < text.length) {
        const ch = text[i];
        if (/\s/.test(ch)) {
          let j = i + 1;
          while (j < text.length && /\s/.test(text[j])) j += 1;
          pushToken(tokens, 'plain', text.slice(i, j));
          i = j;
          continue;
        }
        if (ch === '"') {
          const j = readQuoted(text, i, '"', { escape: true });
          const after = text.slice(j).match(/^\s*:/);
          pushToken(tokens, after ? 'property' : 'string', text.slice(i, j));
          i = j;
          continue;
        }
        if (ch === '-' || /\d/.test(ch)) {
          const match = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(text.slice(i));
          if (match) {
            pushToken(tokens, 'number', match[0]);
            i += match[0].length;
            continue;
          }
        }
        if (/[A-Za-z_]/.test(ch)) {
          const match = WORD_RE.exec(text.slice(i));
          if (match) {
            pushToken(tokens, ['true', 'false', 'null'].includes(match[0]) ? 'keyword' : 'plain', match[0]);
            i += match[0].length;
            continue;
          }
        }
        pushToken(tokens, 'punct', ch);
        i += 1;
      }
    }

    function scanMarkup(text, tokens) {
      let i = 0;
      while (i < text.length) {
        if (text.startsWith('<!--', i)) {
          const end = text.indexOf('-->', i + 4);
          const j = end === -1 ? text.length : end + 3;
          pushToken(tokens, 'comment', text.slice(i, j));
          i = j;
          continue;
        }
        if (text[i] === '<') {
          const doctype = /^<!DOCTYPE\b[^>]*>/i.exec(text.slice(i));
          if (doctype) {
            pushToken(tokens, 'keyword', doctype[0]);
            i += doctype[0].length;
            continue;
          }
          const match = /^<\/?([A-Za-z][A-Za-z0-9:_-]*)/.exec(text.slice(i));
          if (match) {
            pushToken(tokens, 'punct', match[0].startsWith('</') ? '</' : '<');
            pushToken(tokens, 'tag', match[1]);
            i += match[0].length;
            while (i < text.length) {
              const ch = text[i];
              if (ch === '>') {
                pushToken(tokens, 'punct', '>');
                i += 1;
                break;
              }
              if (ch === '/' && text[i + 1] === '>') {
                pushToken(tokens, 'punct', '/>');
                i += 2;
                break;
              }
              if (/\s/.test(ch)) {
                let j = i + 1;
                while (j < text.length && /\s/.test(text[j])) j += 1;
                pushToken(tokens, 'plain', text.slice(i, j));
                i = j;
                continue;
              }
              if (ch === '"' || ch === "'") {
                const j = readQuoted(text, i, ch, { escape: false });
                pushToken(tokens, 'string', text.slice(i, j));
                i = j;
                continue;
              }
              if (ch === '=') {
                pushToken(tokens, 'punct', '=');
                i += 1;
                continue;
              }
              const attr = /^[^\s=/>'"<]+/.exec(text.slice(i));
              if (attr) {
                pushToken(tokens, 'attribute', attr[0]);
                i += attr[0].length;
                continue;
              }
              pushToken(tokens, 'punct', ch);
              i += 1;
            }
            continue;
          }
        }
        let j = text.indexOf('<', i + 1);
        if (j === -1) j = text.length;
        pushToken(tokens, 'plain', text.slice(i, j));
        i = j;
      }
    }

    const CSS_KEYWORDS = new Set(['auto', 'none', 'block', 'inline', 'inline-block', 'flex', 'grid', 'absolute', 'relative', 'fixed', 'sticky', 'inherit', 'initial', 'unset', 'important', 'transparent', 'solid', 'dashed', 'dotted']);

    function scanCss(text, tokens) {
      let i = 0;
      let depth = 0;
      while (i < text.length) {
        const ch = text[i];
        if (/\s/.test(ch)) {
          let j = i + 1;
          while (j < text.length && /\s/.test(text[j])) j += 1;
          pushToken(tokens, 'plain', text.slice(i, j));
          i = j;
          continue;
        }
        if (text.startsWith('/*', i)) {
          const end = text.indexOf('*/', i + 2);
          const j = end === -1 ? text.length : end + 2;
          pushToken(tokens, 'comment', text.slice(i, j));
          i = j;
          continue;
        }
        if (ch === '"' || ch === "'") {
          const j = readQuoted(text, i, ch);
          pushToken(tokens, 'string', text.slice(i, j));
          i = j;
          continue;
        }
        if (ch === '@' && /[A-Za-z_-]/.test(text[i + 1] || '')) {
          const match = /^@[A-Za-z_-][A-Za-z0-9_-]*/.exec(text.slice(i));
          pushToken(tokens, 'decorator', match[0]);
          i += match[0].length;
          continue;
        }
        if (ch === '#' && /[0-9a-fA-F]/.test(text[i + 1] || '')) {
          const match = /^#[0-9a-fA-F]{3,8}/.exec(text.slice(i));
          if (match) {
            pushToken(tokens, 'number', match[0]);
            i += match[0].length;
            continue;
          }
        }
        if (/\d/.test(ch) || (ch === '.' && /\d/.test(text[i + 1] || ''))) {
          const match = /^(?:\d+\.?\d*|\.\d+)(?:[a-zA-Z%]+)?/.exec(text.slice(i));
          if (match) {
            pushToken(tokens, 'number', match[0]);
            i += match[0].length;
            continue;
          }
        }
        if (ch === '{') {
          depth += 1;
          pushToken(tokens, 'punct', ch);
          i += 1;
          continue;
        }
        if (ch === '}') {
          depth = Math.max(0, depth - 1);
          pushToken(tokens, 'punct', ch);
          i += 1;
          continue;
        }
        if (/[A-Za-z_-]/.test(ch)) {
          const match = /^[A-Za-z_-][A-Za-z0-9_-]*/.exec(text.slice(i));
          const word = match[0];
          const after = text.slice(i + word.length).match(/^\s*[:(]/);
          if (CSS_KEYWORDS.has(word.toLowerCase())) {
            pushToken(tokens, 'keyword', word);
          } else if (depth > 0 && after && after[0].trim().startsWith(':')) {
            pushToken(tokens, 'property', word);
          } else if (after && after[0].trim().startsWith('(')) {
            pushToken(tokens, 'function', word);
          } else {
            pushToken(tokens, 'plain', word);
          }
          i += word.length;
          continue;
        }
        pushToken(tokens, 'punct', ch);
        i += 1;
      }
    }

    function lexCode(canonical, text) {
      const tokens = [];
      if (C_LIKE.has(canonical)) {
        scanCLike(text, canonical, tokens);
        classifyIdentifiers(tokens, canonical);
      } else if (canonical === 'python') {
        scanPython(text, tokens);
      } else if (canonical === 'bash') {
        scanBash(text, tokens);
      } else if (canonical === 'json') {
        scanJson(text, tokens);
      } else if (canonical === 'markup') {
        scanMarkup(text, tokens);
      } else if (canonical === 'css') {
        scanCss(text, tokens);
      }
      return tokens;
    }

    /** Split a flat token list into one token list per source line. */
    function splitTokensByLine(tokens) {
      const lines = [[]];
      for (const token of tokens) {
        const parts = token.text.split('\n');
        parts.forEach((part, index) => {
          if (index > 0) lines.push([]);
          if (part) lines[lines.length - 1].push({ kind: token.kind, text: part });
        });
      }
      return lines;
    }

    /**
     * Tokenize code for an inline one-line renderer (legacy slide streaming).
     * For a whole snippet, prefer tokenizeCodeLines so multi-line state is kept.
     */
    function tokenizeCode(lang, code) {
      const canonical = CANONICAL_LANG(lang);
      const text = String(code ?? '');
      if (!canonical) return [{ kind: 'plain', text }];
      return lexCode(canonical, text);
    }

    /**
     * Tokenize a whole snippet and return one token array per line.
     * @param {string} lang
     * @param {string} code
     * @returns {{kind: string, text: string}[][]}
     */
    function tokenizeCodeLines(lang, code) {
      const text = String(code ?? '');
      const canonical = CANONICAL_LANG(lang);
      if (!canonical) {
        return text.split('\n').map((line) => (line ? [{ kind: 'plain', text: line }] : []));
      }
      const tokens = lexCode(canonical, text);
      const lines = splitTokensByLine(tokens);
      // Defensive: a tokenizer bug must not shift the reveal window. Make the
      // number of lines match the source even if an odd token spans newlines.
      const expected = text.split('\n').length;
      while (lines.length < expected) lines.push([]);
      if (lines.length > expected) lines.length = expected;
      return lines;
    }

    // --- lib/client/tts.js ---
    const TTS_SAMPLE_RATE = 24000;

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

    /**
     * One cache slot per spoken line AND per performance direction. A voice or
     * style change on the settings page must never reuse audio synthesized with
     * the previous setting. The API shape stays tiny; the key is deliberately
     * JSON so ids or voice names containing ":" cannot collide.
     */
    function boardVoiceCacheKey({ lessonId, target, cursor, voice, style, text, provider, baseURL, model, format } = {}) {
      return JSON.stringify([
        String(lessonId || ''),
        Number(target) || 0,
        Number(cursor) || 0,
        String(voice || ''),
        String(style || ''),
        String(text || ''),
        String(provider || ''),
        String(baseURL || ''),
        String(model || ''),
        String(format || ''),
      ]);
    }

    /** The voice reads `speech` when present, otherwise the legacy board `say`. */
    function boardVoiceText(step) {
      const speech = typeof step?.speech === 'string' ? step.speech.trim() : ''
      if (speech) return speech
      return typeof step?.say === 'string' ? step.say.trim() : ''
    }

    /**
     * How many upcoming clips are fetched at once. The old value (3) could only
     * cover a few seconds of speech when synthesis is slow; the scheduler keeps
     * a rolling window this wide and starts with enough contiguous audio queued
     * to absorb a cold synthesis request.
     */
    const BOARD_VOICE_LOOKAHEAD = 6
    /** Opening clips warmed before Play, and before the first source is queued. */
    const BOARD_VOICE_PREWARM_CLIPS = 4
    /** Wait for this much contiguous speech before starting the first source. */
    const BOARD_VOICE_PREBUFFER_SECONDS = 18
    /** A natural breath between sentences, not the 0.4–0.6 s WAV padding. */
    const BOARD_VOICE_GAP_SECONDS = 0.16
    /** Keep a little room tone at either edge so trimming never clips a word. */
    const BOARD_VOICE_TRIM_PAD_SECONDS = 0.025
    /** Move the board a paint before the next sentence becomes audible. */
    const BOARD_POSITION_LEAD_SECONDS = 0.02

    /** Narration rates are deliberately discrete: predictable on every clip.
     *  Keep the original pace or speed up; slowing speech is not offered. */
    const NARRATION_RATES = Object.freeze([1, 1.25, 1.5, 2])

    function normalizeNarrationRate(value) {
      const rate = Number(value)
      return Number.isFinite(rate) && NARRATION_RATES.includes(rate) ? rate : 1
    }

    function narrationRateLabel(value) {
      return `${normalizeNarrationRate(value)}×`
    }

    /**
     * Voice positions after the current cursor: next step, then the first step of
     * the following pages. Empty pages are skipped; running past the deck stops.
     * `page = -1, cursor = -1` yields the opening clips before the board starts.
     */
    function nextBoardVoicePositions(deck, page, cursor, limit = BOARD_VOICE_LOOKAHEAD) {
      const slides = Array.isArray(deck?.slides) ? deck.slides : []
      const count = Number.isInteger(limit) ? Math.max(0, Math.min(12, limit)) : 0
      const out = []
      let target = Number.isInteger(page) ? page : -1
      let step = Number.isInteger(cursor) ? cursor : -1
      while (out.length < count) {
        const steps = target >= 0 ? (slides[target]?.steps?.length || 0) : 0
        if (target >= 0 && step + 1 < steps) {
          step += 1
          out.push([target, step])
          continue
        }
        target += 1
        step = -1
        if (target >= slides.length) break
        if ((slides[target]?.steps?.length || 0) > 0) {
          step = 0
          out.push([target, step])
        }
      }
      return out
    }

    /**
     * Every spoken step from the current cursor onward (including that cursor),
     * across page boundaries. Starting with the visible step is intentional:
     * Play and replay must speak the sentence the learner can already see.
     * The scheduler needs the whole run, not just the next three clips: that is
     * what lets it queue page N+1 before page N finishes without stopping audio.
     * A practice page without an answer is the one intentional stop; the voice
     * must not read ahead past a question that has not been answered yet.
     */
    function boardVoiceSequence(deck, page, cursor, { submitted = false } = {}) {
      const slides = Array.isArray(deck?.slides) ? deck.slides : []
      const startPage = Number.isInteger(page) && page >= 0 ? page : 0
      const startCursor = Number.isInteger(cursor) ? Math.max(0, cursor) : 0
      const out = []
      for (let target = startPage; target < slides.length; target += 1) {
        const slide = slides[target]
        const steps = slide?.steps?.length || 0
        const start = target === startPage ? startCursor : 0
        for (let step = start; step < steps; step += 1) out.push([target, step])
        // Future pages reset the answer state, so only the current page can be
        // pre-cleared here. A submitted answer on the current page may cross.
        if (slide?.practice && !(target === page && submitted)) break
      }
      return out
    }

    /**
     * The one position a forward single-step read should speak. A page's last
     * step crosses to the next board only after its practice holds are answered;
     * the end of the deck has nowhere to read.
     */
    function nextSingleBoardPosition(deck, page, cursor, { submitted = false } = {}) {
      const slides = Array.isArray(deck?.slides) ? deck.slides : []
      const slide = Number.isInteger(page) ? slides[page] : null
      const steps = slide?.steps?.length || 0
      if (!steps) return null
      const nextCursor = (Number.isInteger(cursor) ? cursor : -1) + 1
      if (nextCursor < steps) return [page, nextCursor]
      if (slide.practice && !submitted) return null
      for (let target = page + 1; target < slides.length; target += 1) {
        if ((slides[target]?.steps?.length || 0) > 0) return [target, 0]
      }
      return null
    }

    /**
     * Locate the spoken part of a decoded clip. TTS WAVs carry 0.36–0.48 s of
     * trailing silence and up to 0.2 s at the front. Concatenating those blobs
     * as-is turns every sentence boundary into a noticeable pause; trimming to
     * the speech bounds (with a tiny pad) makes boundaries deliberate.
     */
    function boardVoiceTrimBounds(samples, sampleRate, { threshold = 0.006, padSeconds = BOARD_VOICE_TRIM_PAD_SECONDS } = {}) {
      const total = samples?.length || 0
      if (!total) return { startOffset: 0, duration: 0 }
      let first = 0
      while (first < total && Math.abs(samples[first]) < threshold) first += 1
      if (first >= total) return { startOffset: 0, duration: total / sampleRate }
      let last = total - 1
      while (last > first && Math.abs(samples[last]) < threshold) last -= 1
      const pad = Math.max(0, Math.round((Number(sampleRate) || 0) * padSeconds))
      const start = Math.max(0, first - pad)
      const end = Math.min(total, last + 1 + pad)
      return { startOffset: start / sampleRate, duration: (end - start) / sampleRate }
    }

    /** Decode a fetched WAV once into a reusable AudioBuffer plus trimmed bounds. */
    async function decodeBoardVoiceClip(context, data) {
      if (!context?.decodeAudioData) throw new Error('浏览器不支持 Web Audio')
      const bytes = data instanceof ArrayBuffer
        ? data
        : ArrayBuffer.isView(data)
          ? data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength)
          : null
      if (!bytes) throw new Error('语音数据不可读')
      // decodeAudioData may detach its input. Keep the cached response intact so
      // a replay after pausing or stepping back can decode it again.
      const buffer = await context.decodeAudioData(bytes.slice(0))
      const channel = buffer.getChannelData(0)
      const { startOffset, duration } = boardVoiceTrimBounds(channel, buffer.sampleRate)
      if (!(duration > 0)) throw new Error('语音数据为空')
      return { buffer, startOffset, duration }
    }

    /**
     * Synthesize one board step's WAV. The caller keeps the ArrayBuffer; the
     * scheduler decodes and trims it without revocable blob URLs.
     */
    const BOARD_TTS_CONCURRENCY = 1
    const boardTtsQueue = []
    let boardTtsRunning = 0

    function pumpBoardTtsQueue() {
      while (boardTtsRunning < BOARD_TTS_CONCURRENCY && boardTtsQueue.length > 0) {
        const job = boardTtsQueue.shift()
        boardTtsRunning += 1
        Promise.resolve()
          .then(job.run)
          .then(job.resolve, job.reject)
          .finally(() => {
            boardTtsRunning -= 1
            pumpBoardTtsQueue()
          })
      }
    }

    async function requestBoardStepAudio({ text, voice, failedMessage, timeoutMs = 45_000 }) {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), timeoutMs);
      try {
        const response = await fetch(TTS_ROUTE, {
          method: 'POST',
          headers: { 'content-type': 'application/json', accept: 'audio/wav' },
          credentials: 'same-origin',
          signal: controller.signal,
          body: JSON.stringify({ text, voice: voice || '' }),
        });
        if (!response.ok) {
          const body = await response.json().catch(() => ({}));
          throw new Error(body?.error || `${failedMessage} (${response.status})`);
        }
        return await response.arrayBuffer();
      } catch (error) {
        if (error?.name === 'AbortError') throw new Error(failedMessage);
        throw error;
      } finally {
        window.clearTimeout(timer);
      }
    }

    /**
     * A look-ahead window may contain six clips, but it must not mean six
     * simultaneous synthesis requests. In real use Xiaomi's endpoint answered one
     * request in ~2 s while two parallel requests took ~30 s, and a wider burst
     * returned HTTP 500 — which is exactly what drained the old queue mid-play.
     * Keep the whole run in the reader's queue; put only one request on the wire
     * at a time so later clips are generated ahead without starving the first.
     */
    function fetchBoardStepAudio(options) {
      if (!options || typeof options !== 'object') return Promise.reject(new Error('语音参数无效'))
      return new Promise((resolve, reject) => {
        boardTtsQueue.push({ run: () => requestBoardStepAudio(options), resolve, reject })
        pumpBoardTtsQueue()
      })
    }

    /** Create (or reuse) the shared AudioContext without requiring a user gesture. */
    function ensureBoardAudioContext(audioCtxRef) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) throw new Error('浏览器不支持 Web Audio');
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new Ctor({ sampleRate: TTS_SAMPLE_RATE });
      }
      return audioCtxRef.current;
    }

    /** Create/resume from inside a click/keypress so the first clip may start. */
    function unlockBoardAudio(audioCtxRef) {
      const context = ensureBoardAudioContext(audioCtxRef);
      if (context.state !== 'running') {
        const resumed = context.resume();
        if (resumed && typeof resumed.catch === 'function') resumed.catch(() => {});
      }
      return context;
    }

    /**
     * Gapless board narrator.
     *
     * A clip is not played by an <audio> element when the previous one ends.
     * Clips are decoded ahead and every AudioBufferSourceNode is scheduled on the
     * AudioContext's own clock: next.start(previousEnd + gap). Source rotation is
     * then inaudible, including across board pages. Pausing uses
     * suspend()/resume() on that same clock, so the queued start times survive.
     *
     * Callbacks:
     *  - onStart([page, cursor]) before the first source begins; the short lead
     *    lets React commit the visible step before sound reaches the speakers
     *  - onPosition([page, cursor]) when the output clock reaches each later clip
     *  - onEnded() when the final source finishes
     *  - onError(error) for synthesis/decoding/start failures
     */
    class BoardVoiceStream {
      constructor({
        context,
        positions,
        getClip,
        onStart,
        onPosition,
        onEnded,
        onError,
        lookaheadClips = BOARD_VOICE_LOOKAHEAD,
        warmupClips = BOARD_VOICE_PREWARM_CLIPS,
        prebufferSeconds = BOARD_VOICE_PREBUFFER_SECONDS,
        gapSeconds = BOARD_VOICE_GAP_SECONDS,
        leadSeconds = 0.12,
        playbackRate = 1,
        requestFrame = null,
        cancelFrame = null,
      }) {
        this.ctx = context
        this.positions = positions || []
        this.getClip = getClip
        this.callbacks = { onStart, onPosition, onEnded, onError }
        this.windowSize = Math.max(1, Math.min(12, Number(lookaheadClips) || 1))
        this.warmupClips = Math.max(1, Math.min(12, Number(warmupClips) || 1))
        this.prebufferSeconds = Math.max(0, Number(prebufferSeconds) || 0)
        this.gapSeconds = Math.max(0, Number(gapSeconds) || 0)
        this.leadSeconds = Math.max(0.01, Number(leadSeconds) || 0.12)
        this.playbackRate = normalizeNarrationRate(playbackRate)
        this.requestFrame = typeof requestFrame === 'function'
          ? requestFrame
          : (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function'
            ? window.requestAnimationFrame.bind(window)
            : null)
        this.cancelFrame = typeof cancelFrame === 'function'
          ? cancelFrame
          : (typeof window !== 'undefined' && typeof window.cancelAnimationFrame === 'function'
            ? window.cancelAnimationFrame.bind(window)
            : null)
        this.active = false
        this.paused = false
        this.started = false
        this.session = null
        this.promises = []
        this.nodes = []
        this.pauseWaiters = []
        this.nextPosition = 0
        this.frameHandle = null
      }

      start() {
        if (this.active) this.stop()
        if (!this.positions.length) return
        this.active = true
        this.paused = false
        this.started = false
        this.nextPosition = 0
        this.promises = new Array(this.positions.length)
        this.nodes = []
        const session = {}
        this.session = session
        this._startPositionClock(session)
        this._prefetchFrom(0, session)
        this._run(session).catch((error) => this._fail(error, session))
      }

      _notify(name, ...args) {
        try { this.callbacks[name]?.(...args) } catch { /* UI callbacks must not stop audio */ }
      }

      _prefetchFrom(index, session) {
        const end = Math.min(this.positions.length, index + this.windowSize)
        for (let i = Math.max(0, index); i < end; i += 1) {
          if (this.promises[i]) continue
          let job
          try { job = Promise.resolve(this.getClip(this.positions[i], i)) } catch (error) { job = Promise.reject(error) }
          this.promises[i] = job
          // A later failure is observed by _run when it gets to that clip. Attach
          // a no-op here so the prefetched promise is never an unhandled rejection.
          job.then(() => {}, () => {})
        }
      }

      _waitWhilePaused() {
        if (!this.paused) return Promise.resolve()
        return new Promise((resolve) => this.pauseWaiters.push(resolve))
      }

      _releaseWaiters() {
        const waiters = this.pauseWaiters
        this.pauseWaiters = []
        for (const resolve of waiters) resolve()
      }

      _attachEnd(info, session) {
        info.source.onended = () => {
          if (!this.active || this.session !== session) return
          if (info.last) {
            this.active = false
            this.paused = false
            this._releaseWaiters()
            this._stopPositionClock()
            const sessionEnded = this.session
            this.session = null
            this._disconnectNodes()
            if (sessionEnded === session) this._notify('onEnded')
            return
          }
        }
      }

      _startPositionClock(session) {
        if (!this.requestFrame || this.frameHandle !== null) return
        const tick = () => {
          this.frameHandle = null
          if (!this.active || this.session !== session) return
          this.syncPosition()
          if (this.active && this.session === session) this.frameHandle = this.requestFrame(tick)
        }
        this.frameHandle = this.requestFrame(tick)
      }

      _stopPositionClock() {
        if (this.frameHandle !== null) {
          try { this.cancelFrame?.(this.frameHandle) } catch { /* frame already gone */ }
        }
        this.frameHandle = null
      }

      _outputTime() {
        const now = Number(this.ctx.currentTime) || 0
        try {
          const stamp = this.ctx.getOutputTimestamp?.()
          const contextTime = Number(stamp?.contextTime)
          if (Number.isFinite(contextTime) && contextTime > 0 && contextTime <= now + 0.001) {
            return contextTime
          }
        } catch { /* optional clock estimate */ }
        return now
      }

      /**
       * Move the visible cursor on the output clock, never on a previous clip's
       * `ended` event: that event sits at the semantic end of the file, whereas a
       * queued successor may start later (or after a short intentional breath).
       * The UI may call this manually in tests; browsers call it from rAF.
       */
      syncPosition() {
        if (!this.active || this.paused) return
        const outputTime = this._outputTime()
        while (this.nextPosition < this.nodes.length) {
          const info = this.nodes[this.nextPosition]
          if (!info || info.startAt - outputTime > BOARD_POSITION_LEAD_SECONDS) break
          this.nextPosition += 1
          if (info.index > 0) this._notify('onPosition', this.positions[info.index])
        }
      }

      async _run(session) {
        const stale = () => !this.active || this.session !== session
        const gap = this.gapSeconds
        // First accumulate contiguous speech. Starting after one short clip is
        // precisely what left the old player dry while the next request ran.
        let ready = 0
        for (let i = 0; i < this.positions.length; i += 1) {
          this._prefetchFrom(i + 1, session)
          const clip = await this.promises[i]
          if (stale()) return
          if (!clip) throw new Error('audio unavailable')
          const duration = Number(clip.duration) > 0 ? Number(clip.duration) : (clip.buffer || clip).duration
          if (!(duration > 0)) throw new Error('audio duration unavailable')
          ready += duration / this.playbackRate + gap
          // Also cap the warm-up by clip count. Eighteen seconds made of very
          // short steps must not mean waiting for a dozen synthesis requests
          // before the learner hears the first word.
          if (ready >= this.prebufferSeconds || i + 1 >= this.warmupClips || i === this.positions.length - 1) break
        }
        await this._waitWhilePaused()
        if (stale()) return

        // Queue the whole reachable run in advance. The loop can wait for a slow
        // clip while previous sources are already playing; the AudioContext clock
        // — not a timer or an `ended` callback — decides the exact boundary.
        let previous = null
        for (let i = 0; i < this.positions.length; i += 1) {
          this._prefetchFrom(i + 1, session)
          const clip = await this.promises[i]
          if (stale()) return
          if (!clip) throw new Error('audio unavailable')
          await this._waitWhilePaused()
          if (stale()) return
          const buffer = clip.buffer || clip
          const duration = Number(clip.duration) > 0 ? Number(clip.duration) : buffer.duration
          const offset = Number(clip.startOffset) > 0 ? Number(clip.startOffset) : 0
          if (!(duration > 0)) throw new Error('audio duration unavailable')
          const now = this.ctx.currentTime
          let startAt
          let late = false
          if (!previous) {
            startAt = now + this.leadSeconds
          } else if (now < previous.playEnd - 0.006) {
            // Keep the next clip sample-accurate on the AudioContext clock. The
            // independent output-clock poll owns the visual handoff.
            startAt = previous.playEnd + gap
          } else {
            // A cold request outran the buffer. There is nothing to crossfade;
            // start immediately; the output clock advances the visible step.
            late = true
            startAt = Math.max(previous.playEnd + gap, now + 0.015)
          }
          const source = this.ctx.createBufferSource()
          source.buffer = buffer
          source.connect(this.ctx.destination)
          // The source consumes raw clip seconds at playbackRate, while its start
          // time and the following queue are measured on the audible timeline.
          const info = { source, index: i, startAt, playEnd: startAt + duration / this.playbackRate, last: i === this.positions.length - 1 }
          this._attachEnd(info, session)
          this.nodes.push(info)
          if (source.playbackRate) source.playbackRate.value = this.playbackRate
          if (i === 0) {
            // Commit the first board step before any sound is scheduled to begin.
            // The 120 ms scheduling lead is much longer than a browser paint, so
            // the first sentence never arrives before its written line.
            this.nextPosition = 1
            this.started = true
            this._notify('onStart', this.positions[0])
          }
          try {
            source.start(startAt, offset, duration)
          } catch (error) {
            try { source.disconnect() } catch { /* disconnected */ }
            throw error
          }
          previous = info
          if (late) this.syncPosition()
        }
      }

      pause() {
        if (!this.active || this.paused) return
        this.paused = true
        if (this.ctx.state === 'running') {
          try {
            const pending = this.ctx.suspend()
            if (pending && typeof pending.catch === 'function') pending.catch((error) => this._fail(error, this.session))
          } catch (error) { this._fail(error, this.session) }
        }
      }

      resume() {
        if (!this.active) return
        const wasPaused = this.paused
        this.paused = false
        this._releaseWaiters()
        // Always ask resume when waking a paused stream. If suspend() is still
        // settling, the context may report "running" for one more task; skipping
        // resume then would leave the engine marked playing but the clock frozen.
        if (wasPaused || this.ctx.state !== 'running') {
          try {
            const pending = this.ctx.resume()
            if (pending && typeof pending.catch === 'function') pending.catch((error) => this._fail(error, this.session))
          } catch (error) { this._fail(error, this.session) }
        }
      }

      _disconnectNodes() {
        const nodes = this.nodes
        this.nodes = []
        for (const info of nodes) {
          info.source.onended = null
          try { info.source.stop() } catch { /* already ended */ }
          try { info.source.disconnect() } catch { /* already disconnected */ }
        }
      }

      _teardown() {
        this.active = false
        this.paused = false
        this._stopPositionClock()
        this.session = null
        this._releaseWaiters()
        this._disconnectNodes()
        this.promises = []
      }

      stop() {
        this._teardown()
      }

      _fail(error, session) {
        if (!this.active || this.session !== session) return
        this._teardown()
        this._notify('onError', error)
      }
    }

    /** Ensure the singleton AudioContext + AudioWorkletNode exists and is resumed. */
    async function ensurePcmWorklet(audioCtxRef, workletNodeRef, workletReadyRef, onPlayed) {
      const audioCtx = ensureBoardAudioContext(audioCtxRef);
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
              if (event.data?.type === 'played') onPlayed(Number(event.data.frames) || 0);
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
      return workletNodeRef.current;
    }

    /** Stream PCM16 audio chunks from TTS_STREAM_ROUTE into the worklet queue. */
    async function streamPcmSpeech({
      text,
      voice,
      signal,
      player,
      isCurrent,
      onChunk,
      onDone,
    }) {
      const response = await fetch(TTS_STREAM_ROUTE, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/octet-stream' },
        credentials: 'same-origin',
        body: JSON.stringify({ text, voice: voice || undefined }),
        signal,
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
        if (!isCurrent()) return;
        if (!value || value.byteLength < 1) continue;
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
        onChunk(chunks, frames / TTS_SAMPLE_RATE);
        player.port.postMessage({ type: 'pcm', data: samples }, [samples.buffer]);
        chunks += 1;
      }
      if (!isCurrent()) return;
      if (chunks === 0) throw new Error('语音流没有返回音频；请检查语音设置后重试');
      onDone();
    }

    // --- lib/client/classroom.js ---
    /** How often an open page asks whether class has been called. */
    const CLASSROOM_POLL_MS = 3000;

    /** A command that arrived while the panel was closed, kept for its next mount. */
    let pending = null;
    /** Panels that are mounted right now and can act immediately. */
    const listeners = new Set();
    let timer = null;
    let revealPanel = () => {};

    /** Act on the next command; returns the unsubscribe function. */
    function subscribeClassroom(listener) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    }

    /** Claim a command that arrived before the panel existed (or before this mount). */
    function takePendingClassroomCommand() {
      const command = pending;
      pending = null;
      return command;
    }

    function deliver(command) {
      // Reveal first: a panel that is switched while closed leaves the user on the
      // conversation page with a classroom they never saw.
      try {
        revealPanel();
      } catch (error) {
        console.warn('learning-coach: could not reveal the panel', error);
      }
      if (listeners.size === 0) {
        pending = command;
        return;
      }
      for (const listener of [...listeners]) {
        try {
          listener(command);
        } catch (error) {
          console.warn('learning-coach: classroom listener failed', error);
        }
      }
    }

    async function pollOnce() {
      // A hidden page is not where the user is looking, and polling in the
      // background only burns requests.
      if (typeof document !== 'undefined' && document.hidden) return;
      let body;
      try {
        const response = await fetch(PANEL_COMMAND_ROUTE, {
          headers: { accept: 'application/json' },
          credentials: 'same-origin',
        });
        if (!response.ok) return;
        body = await response.json();
      } catch {
        // The host may be restarting (a data-dir switch does exactly that).
        return;
      }
      if (body?.ok && body.command) deliver(body.command);
    }

    /**
     * Start polling for classroom commands.
     * @param {{get?: (name: string) => unknown}} ctx client context
     * @param {{intervalMs?: number, layout?: () => {selectPanel?: (id: string) => void} | null}} [options]
     */
    function startClassroomWatch(ctx, options = {}) {
      if (timer !== null) return stopClassroomWatch;
      // A host rendering the client without timers (the module tests do exactly
      // that) simply gets no watcher instead of a crash during apply().
      if (typeof setInterval !== 'function') return stopClassroomWatch;
      const interval = Number(options.intervalMs) > 0 ? options.intervalMs : CLASSROOM_POLL_MS;
      const layout = typeof options.layout === 'function'
        ? options.layout
        : () => (typeof ctx?.get === 'function' ? ctx.get('layout') : null);
      revealPanel = () => {
        const service = layout();
        if (typeof service?.selectPanel === 'function') service.selectPanel(PANEL_ID);
      };
      timer = setInterval(pollOnce, interval);
      if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
        document.addEventListener('visibilitychange', pollOnce);
      }
      return stopClassroomWatch;
    }

    function stopClassroomWatch() {
      if (timer !== null && typeof clearInterval === 'function') clearInterval(timer);
      timer = null;
      if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
        document.removeEventListener('visibilitychange', pollOnce);
      }
    }

    // --- lib/client/clipboard.js ---
    /**
     * @param {string} text
     * @param {{navigator?: any, document?: any}} [env]
     * @returns {Promise<boolean>}
     */
    async function copyText(text, env = globalThis) {
      const value = String(text ?? '');
      const clipboard = env?.navigator?.clipboard;
      if (clipboard && typeof clipboard.writeText === 'function') {
        try {
          await clipboard.writeText(value);
          return true;
        } catch {
          // Permission denied, unfocused document, or a non-secure context:
          // fall through to the selection-based path.
        }
      }
      const doc = env?.document;
      if (!doc || typeof doc.createElement !== 'function' || typeof doc.execCommand !== 'function') return false;
      const area = doc.createElement('textarea');
      if (!area) return false;
      const active = doc.activeElement;
      area.value = value;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '0';
      area.style.left = '-9999px';
      area.style.opacity = '0';
      area.style.pointerEvents = 'none';
      try {
        (doc.body || doc.documentElement)?.appendChild(area);
        area.focus?.();
        area.select?.();
        try { area.setSelectionRange?.(0, value.length); } catch { /* not every element supports it */ }
        return doc.execCommand('copy') === true;
      } catch {
        return false;
      } finally {
        try { area.remove?.(); } catch { /* ignore */ }
        try { active?.focus?.(); } catch { /* ignore */ }
      }
    }

    // --- lib/client/components.js ---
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
        copy: ['M9 9h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z', 'M5 15V5a2 2 0 0 1 2-2h10'],
        spark: ['M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z', 'M19 16l.7 2.1L22 19l-2.3.9L19 22l-.7-2.1L16 19l2.3-.9z'],
        help: ['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0', 'M9.4 9a2.8 2.8 0 1 1 4.5 2.3c-1 .7-1.9 1.3-1.9 2.7', 'M12 17.2h.01'],
        settings: ['M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1.08-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z'],
        folder: ['M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],
        chevron: ['m6 9 6 6 6-6'],
        plus: ['M12 5v14', 'M5 12h14'],
        minus: ['M5 12h14'],
        palette: ['M12 2a10 10 0 0 0 0 20c1.4 0 2.5-1.1 2.5-2.5 0-.6-.2-1.2-.6-1.6-.4-.4-.6-1-.6-1.6 0-1.4 1.1-2.5 2.5-2.5H18a4 4 0 0 0 4-4c0-4.4-4.5-7.8-10-7.8z', 'M7.5 11.5h.01', 'M10 7.5h.01', 'M14.5 7.5h.01', 'M17 11h.01'],
        search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'm20 20-4.35-4.35'],
        maximize: ['M8 3H5a2 2 0 0 0-2 2v3', 'M21 8V5a2 2 0 0 0-2-2h-3', 'M3 16v3a2 2 0 0 0 2 2h3', 'M16 21h3a2 2 0 0 0 2-2v-3'],
        minimize: ['M4 14h6v6', 'M20 10h-6V4', 'm14 10 7-7', 'm3 21 7-7'],
        sidebar: ['M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z', 'M9 4v16'],
      };
      return h('svg', {
        className: `dlc-icon ${className}`, width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, ...(paths[name] || paths.book).map((d, index) => h('path', { d, key: index })));
    }

    /**
     * A select whose popup belongs to this panel.
     *
     * The native `<select>` popup is drawn by the operating system, so it cannot
     * follow the palette or the type scale: it arrives as a system-blue list on top
     * of a paper-white page. This component keeps the trigger and the menu on the
     * panel's own tokens, and pays for it with the keyboard handling that a native
     * control gets for free.
     *
     * @param {{label: string, value: string, options: {value: string, label: string}[],
     *   disabled?: boolean, onChange: (value: string) => void}} props
     */
    function Select({ label, value, options, disabled = false, onChange }) {
      const [open, setOpen] = React.useState(false);
      const rootRef = React.useRef(null);
      const triggerRef = React.useRef(null);
      const itemRefs = React.useRef([]);
      const list = Array.isArray(options) ? options : [];
      const selectedIndex = Math.max(0, list.findIndex((item) => item.value === value));
      const selected = list[selectedIndex];

      React.useEffect(() => {
        if (!open) return undefined;
        const onPointerDown = (event) => {
          if (!rootRef.current || rootRef.current.contains(event.target)) return;
          setOpen(false);
        };
        document.addEventListener('pointerdown', onPointerDown, true);
        return () => document.removeEventListener('pointerdown', onPointerDown, true);
      }, [open]);

      React.useEffect(() => {
        if (open) itemRefs.current[selectedIndex]?.focus();
      }, [open, selectedIndex]);

      const close = (refocus) => {
        setOpen(false);
        if (refocus) triggerRef.current?.focus();
      };

      const onTriggerKeyDown = (event) => {
        if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          setOpen(true);
        } else if (event.key === 'Escape') {
          close(false);
        }
      };

      const onItemKeyDown = (event, index) => {
        const last = list.length - 1;
        let next = -1;
        if (event.key === 'ArrowDown') next = Math.min(last, index + 1);
        else if (event.key === 'ArrowUp') next = Math.max(0, index - 1);
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = last;
        else if (event.key === 'Escape') {
          event.preventDefault();
          close(true);
          return;
        }
        if (next >= 0) {
          event.preventDefault();
          itemRefs.current[next]?.focus();
        }
      };

      return h('div', { className: 'dlc-select', ref: rootRef },
        h('button', {
          type: 'button',
          className: 'dlc-selectTrigger',
          ref: triggerRef,
          disabled,
          'aria-haspopup': 'listbox',
          'aria-expanded': open ? 'true' : 'false',
          'aria-label': label,
          onClick: () => setOpen((old) => !old),
          onKeyDown: onTriggerKeyDown,
        },
          h('span', { className: 'dlc-selectValue' }, selected?.label ?? value ?? ''),
          h(Icon, { name: 'chevron', size: 15, className: 'dlc-selectChev' }),
        ),
        h('div', {
          className: 'dlc-selectMenu',
          role: 'listbox',
          'aria-label': label,
          hidden: !open,
        },
          ...list.map((option, index) => h('button', {
            key: option.value,
            type: 'button',
            role: 'option',
            'aria-selected': option.value === value ? 'true' : 'false',
            className: `dlc-selectOption${option.value === value ? ' is-selected' : ''}`,
            ref: (element) => { itemRefs.current[index] = element; },
            tabIndex: -1,
            onClick: () => {
              onChange?.(option.value);
              close(true);
            },
            onKeyDown: (event) => onItemKeyDown(event, index),
          },
            h('span', { className: 'dlc-selectOptionText' }, option.label),
            h(Icon, { name: 'check', size: 14, className: 'dlc-selectCheck' }),
          )),
        ),
      );
    }

    function formatTime(value) {
      if (!value) return '—';
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return '—';
      const language = typeof document !== 'undefined' ? document.documentElement.lang : undefined;
      return new Intl.DateTimeFormat(language || undefined, { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).format(date);
    }

    function shortDate(value, dateOnly = false) {
      if (!value) return '';
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return '';
      const pad = (number) => String(number).padStart(2, '0');
      const day = `${pad(date.getMonth() + 1)}.${pad(date.getDate())}`;
      return dateOnly ? day : `${date.getFullYear()}.${day}`;
    }

    function formatSeconds(value) {
      const seconds = Math.max(0, Math.round(Number(value) || 0));
      return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    }

    function lessonTitle(plan, id) {
      if (!plan || !id) return '';
      for (const stage of plan.stages) {
        const lesson = stage.lessons.find((item) => item.id === id);
        if (lesson) return lesson.title;
      }
      return '';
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

    function LearningMark({ size = 30 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 32 32', fill: 'none', 'aria-hidden': true },
        h('path', { d: 'M16 2c0 8.5-5.5 14-14 14 8.5 0 14 5.5 14 14 0-8.5 5.5-14 14-14-8.5 0-14-5.5-14-14Z', fill: 'currentColor' }));
    }

    function WorkspaceFooter({ plan, t }) {
      return h('footer', { className: 'dlc-workspaceFooter' },
        h('span', null, t('planSource')),
        h('span', null, t('updatedPlan', { time: shortDate(plan?.updatedAt) || '—' })));
    }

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

    const PALETTE_STORAGE_KEY = 'dsh-learning-coach:palette';
    const PALETTE_CHANGE_EVENT = 'dsh-learning-coach:palette-change';
    const DEFAULT_PALETTE = 'oatmeal';
    const PALETTE_LIST = [
      { id: 'oatmeal', labelKey: 'paletteOatmeal', descKey: 'paletteOatmealDesc', swatch: '#9a5b3e', paper: '#f5f1ea', darkSwatch: '#dfa07c' },
      { id: 'sage', labelKey: 'paletteSage', descKey: 'paletteSageDesc', swatch: '#2f5d56', paper: '#f4f1ea', darkSwatch: '#95c9b4' },
      { id: 'slate', labelKey: 'paletteSlate', descKey: 'paletteSlateDesc', swatch: '#3a5a78', paper: '#f2f3f4', darkSwatch: '#95bde0' },
    ];

    function normalizePalette(value) {
      return PALETTE_LIST.some((item) => item.id === value) ? value : DEFAULT_PALETTE;
    }

    function readPalette() {
      try {
        return normalizePalette(window.localStorage.getItem(PALETTE_STORAGE_KEY));
      } catch {
        return DEFAULT_PALETTE;
      }
    }

    function writePalette(next) {
      const normalized = normalizePalette(next);
      try {
        window.localStorage.setItem(PALETTE_STORAGE_KEY, normalized);
      } catch { /* ignore storage restrictions */ }
      try {
        window.dispatchEvent(new CustomEvent(PALETTE_CHANGE_EVENT, { detail: normalized }));
      } catch { /* ignore in non-DOM test environments */ }
      return normalized;
    }

    function usePalette() {
      const [palette, setPaletteState] = React.useState(readPalette);
      React.useEffect(() => {
        const onCustom = (event) => setPaletteState(normalizePalette(event?.detail));
        const onStorage = (event) => {
          if (event.key === PALETTE_STORAGE_KEY) setPaletteState(normalizePalette(event.newValue));
        };
        window.addEventListener(PALETTE_CHANGE_EVENT, onCustom);
        window.addEventListener('storage', onStorage);
        return () => {
          window.removeEventListener(PALETTE_CHANGE_EVENT, onCustom);
          window.removeEventListener('storage', onStorage);
        };
      }, []);
      const setPalette = React.useCallback((next) => {
        setPaletteState(writePalette(next));
      }, []);
      return [palette, setPalette];
    }

    function PalettePicker({ palette, onChange, t }) {
      const [open, setOpen] = React.useState(false);
      const rootRef = React.useRef(null);
      const current = PALETTE_LIST.find((item) => item.id === palette) || PALETTE_LIST[0];

      React.useEffect(() => {
        if (!open) return undefined;
        const onPointerDown = (event) => {
          if (!rootRef.current || rootRef.current.contains(event.target)) return;
          setOpen(false);
        };
        const onKeyDown = (event) => {
          if (event.key === 'Escape') setOpen(false);
        };
        document.addEventListener('pointerdown', onPointerDown, true);
        document.addEventListener('keydown', onKeyDown);
        return () => {
          document.removeEventListener('pointerdown', onPointerDown, true);
          document.removeEventListener('keydown', onKeyDown);
        };
      }, [open]);

      return h('div', { className: 'dlc-popoverWrap dlc-paletteWrap', ref: rootRef },
        h('button', {
          type: 'button',
          className: `dlc-iconButton dlc-paletteTrigger${open ? ' is-open' : ''}`,
          onClick: () => setOpen((old) => !old),
          'aria-haspopup': 'listbox',
          'aria-expanded': open ? 'true' : 'false',
          'aria-label': `${t('paletteLabel')} · ${t(current.labelKey)}`,
          title: `${t('paletteLabel')} · ${t(current.labelKey)}`,
        },
          h('span', { className: 'dlc-paletteDot', style: { background: current.swatch }, 'aria-hidden': true }),
        ),
        h('div', {
          className: `dlc-floatPopover dlc-palettePopover${open ? ' is-open' : ''}`,
          role: 'listbox',
          'aria-label': t('paletteLabel'),
          'aria-hidden': open ? 'false' : 'true',
        },
          h('div', { className: 'dlc-popoverHead' }, t('paletteLabel')),
          ...PALETTE_LIST.map((item) => {
            const selected = item.id === current.id;
            return h('button', {
              key: item.id,
              type: 'button',
              role: 'option',
              'aria-selected': selected ? 'true' : 'false',
              className: `dlc-paletteOption${selected ? ' is-selected' : ''}`,
              tabIndex: open ? 0 : -1,
              onClick: () => {
                onChange?.(item.id);
                setOpen(false);
              },
            },
              h('span', { className: 'dlc-paletteSwatch', style: { background: item.paper, borderColor: item.swatch }, 'aria-hidden': true },
                h('i', { style: { background: item.swatch } }),
              ),
              h('span', { className: 'dlc-paletteOptionText' },
                h('strong', null, t(item.labelKey)),
                h('small', null, t(item.descKey)),
              ),
              h(Icon, { name: 'check', size: 14, className: 'dlc-popoverCheck' }),
            );
          }),
        ),
      );
    }

    function SubjectPicker({ subjects, activeSubject, value, disabled = false, onChange, getMark, getMeta, title, ariaLabel, t }) {
      const [open, setOpen] = React.useState(false);
      const rootRef = React.useRef(null);
      const list = Array.isArray(subjects) ? subjects : [];
      const current = activeSubject || list.find((item) => item.subject === value) || list[0] || null;

      React.useEffect(() => {
        if (!open) return undefined;
        const onPointerDown = (event) => {
          if (!rootRef.current || rootRef.current.contains(event.target)) return;
          setOpen(false);
        };
        const onKeyDown = (event) => {
          if (event.key === 'Escape') setOpen(false);
        };
        document.addEventListener('pointerdown', onPointerDown, true);
        document.addEventListener('keydown', onKeyDown);
        return () => {
          document.removeEventListener('pointerdown', onPointerDown, true);
          document.removeEventListener('keydown', onKeyDown);
        };
      }, [open]);

      if (!current) return null;
      const mark = getMark ? getMark(current.subject) : String(current.subject || 'ST').slice(0, 3).toUpperCase();
      // The trigger shows the route's short name (the part before its colon);
      // the full title stays in the tooltip, accessible name and option list.
      const shortTitle = String(current.title || '').split(/[：:]/)[0].trim() || String(current.title || '');

      return h('div', { className: 'dlc-popoverWrap dlc-subjectWrap', ref: rootRef },
        h('button', {
          type: 'button',
          className: `dlc-subjectTrigger${open ? ' is-open' : ''}`,
          disabled,
          onClick: () => setOpen((old) => !old),
          'aria-haspopup': 'listbox',
          'aria-expanded': open ? 'true' : 'false',
          'aria-label': ariaLabel || `${t('studyData')} · ${mark} · ${current.title}`,
          title: title || `${mark} · ${current.title}`,
        },
          h('span', { className: 'dlc-subjectTriggerBadge', 'aria-hidden': true }, mark),
          h('span', { className: 'dlc-subjectTriggerText' }, shortTitle),
          h(Icon, { name: 'chevron', size: 14, className: 'dlc-subjectTriggerChev' }),
        ),
        h('div', {
          className: `dlc-floatPopover dlc-subjectPopover${open ? ' is-open' : ''}`,
          role: 'listbox',
          'aria-label': t('subjectPickerTitle'),
          'aria-hidden': open ? 'false' : 'true',
        },
          h('div', { className: 'dlc-popoverHead' }, t('subjectPickerTitle')),
          ...list.map((item) => {
            const selected = item.subject === value;
            const itemMark = getMark ? getMark(item.subject) : String(item.subject || 'ST').slice(0, 3).toUpperCase();
            const meta = getMeta ? getMeta(item.subject) : null;
            return h('button', {
              key: item.subject,
              type: 'button',
              role: 'option',
              'aria-selected': selected ? 'true' : 'false',
              className: `dlc-subjectOption${selected ? ' is-selected' : ''}`,
              tabIndex: open ? 0 : -1,
              onClick: () => {
                setOpen(false);
                if (item.subject !== value) onChange?.(item.subject);
              },
            },
              h('span', { className: 'dlc-subjectTriggerBadge', 'aria-hidden': true }, itemMark),
              h('span', { className: 'dlc-subjectOptionBody' },
                h('strong', null, item.title),
                meta?.subtitle ? h('span', null, meta.subtitle) : null,
                meta && typeof meta.percent === 'number'
                  ? h('span', { className: 'dlc-subjectOptionTrack', 'aria-hidden': true }, h('i', { style: { width: `${meta.percent}%` } }))
                  : null,
              ),
              meta && typeof meta.percent === 'number'
                ? h('span', { className: 'dlc-subjectOptionPct' }, `${meta.percent}%`)
                : h(Icon, { name: 'check', size: 14, className: 'dlc-popoverCheck' }),
            );
          }),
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

    // --- lib/client/board.js ---
    /* The lecture is a growing concept board: every learning point becomes a
       node cluster, nodes stay on the canvas, and the camera follows the beat
       that is currently being spoken. */
    const BOARD_LEFT = 112;
    const BOARD_TOP = 86;
    /** Text, code and practice cards use the wider board; figures keep 600. */
    const BOARD_WIDE = 900;
    const BOARD_GAP = 92;
    const BOARD_ROW_GAP = 108;
    const BOARD_COLS = 2;
    const BOARD_SHEET_PAD = 24;

    /** SVG elements for one free shape; returns a list (rect/brace + optional text). */
    function renderFigureShape(shape, hot, markerId) {
      const key = `sh-${shape.id}`;
      const tone = shape.tone ? ` is-tone-${shape.tone}` : '';
      if (shape.type === 'line' || shape.type === 'polyline' || shape.type === 'arrow') {
        const solid = shape.dash === false ? ' is-solid' : '';
        const props = {
          key,
          d: shape.d,
          className: `${hot ? 'dlc-figLine is-focus' : 'dlc-figLine'}${solid}${tone}`,
        };
        if (shape.type === 'arrow') {
          props['marker-end'] = `url(#${markerId})`;
          if (shape.double) props['marker-start'] = `url(#${markerId})`;
        }
        const out = [h('path', props)];
        if (shape.label) {
          const at = figureLabelAnchor(shape);
          out.push(h('text', {
            key: `${key}-t`,
            x: at.x,
            y: at.y,
            'text-anchor': at.align === 'center' ? 'middle' : 'start',
            className: `dlc-figBraceText${tone}`,
          }, shape.label));
        }
        return out;
      }
      if (shape.type === 'brace') {
        const solid = shape.dash === false ? ' is-solid' : '';
        return [
          h('path', { key: `${key}-p`, d: shape.d, className: `${hot ? 'dlc-figBrace is-focus' : 'dlc-figBrace'}${solid}${tone}` }),
          shape.label
            ? h('text', {
              key: `${key}-l`,
              x: shape.labelX, y: shape.labelY,
              'text-anchor': 'middle',
              className: `dlc-figBraceText${tone}`,
            }, shape.label)
            : null,
        ].filter(Boolean);
      }
      const anchor = shape.align === 'center' ? 'middle' : shape.align === 'right' ? 'end' : 'start';
      if (shape.type === 'rect') {
        const tx = shape.align === 'center'
          ? shape.rect.x + shape.rect.w / 2
          : shape.align === 'right' ? shape.rect.x + shape.rect.w - 8 : shape.rect.x + 8;
        const lines = shape.lines && shape.lines.length ? shape.lines : (shape.text ? [shape.text] : []);
        const lineHeight = 16;
        const firstY = shape.rect.y + shape.rect.h / 2 - ((lines.length - 1) * lineHeight) / 2 + 4;
        return [
          h('rect', {
            key: `${key}-r`,
            x: shape.rect.x, y: shape.rect.y, width: shape.rect.w, height: shape.rect.h,
            rx: 6,
            className: `${hot ? 'dlc-figShape is-focus' : 'dlc-figShape'}${tone}${shape.fill === false ? ' is-hollow' : ''}`,
          }),
          lines.length
            ? h('text', {
              key: `${key}-t`,
              x: tx, y: firstY,
              'text-anchor': anchor, className: `dlc-figShapeText${tone}`,
            }, lines.map((line, index) => h('tspan', {
              key: `${key}-l-${index}`,
              x: tx,
              dy: index === 0 ? 0 : lineHeight,
            }, line)))
            : null,
        ].filter(Boolean);
      }
      // text: each `\n` line becomes a tspan, so long labels can wrap.
      const lineHeight = shape.size * 1.35;
      const chunks = (shape.lines || []).map((line, index) => h('tspan', {
        key: `${key}-${index}`,
        x: shape.rect.x,
        dy: index === 0 ? 0 : lineHeight,
      }, line));
      return [h('text', {
        key,
        x: shape.rect.x, y: shape.rect.y,
        'text-anchor': anchor,
        style: { fontSize: `${shape.size}px` },
        className: `${hot ? 'dlc-figText is-focus' : 'dlc-figText'}${tone}`,
      }, chunks)];
    }

    /**
     * Which board nodes are already written, given where the learner stopped.
     * Pure so it can be tested: a page only counts once it has been spoken, and
     * nothing beyond the resume point may be revealed.
     * @param {{nodes: object[]}} board
     * @param {number} resumePage
     * @param {number} resumeRatio
     */
    function taughtNodeIds(board, resumePage, resumeRatio) {
      const taught = new Set();
      for (const node of board?.nodes || []) {
        if (node.slideIndex < resumePage) taught.add(node.id);
        else if (node.slideIndex === resumePage && node.at <= resumeRatio + 0.015) taught.add(node.id);
      }
      return taught;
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

    function textNodeHeight(text, width = BOARD_WIDE) {
      // The estimate is calibrated on the 900-wide strip; a wide page fits more
      // characters per line, so the node must not reserve strip-sized height.
      const perLine = Math.max(8, Math.round(44 * (width / BOARD_WIDE)));
      const lines = Math.max(2, Math.min(12, Math.ceil(String(text || '').length / perLine)));
      // 14px/23px text plus 18px padding above and below.
      return 40 + lines * 23;
    }

    function codeNodeHeight(code) {
      const lines = Math.max(3, String(code || '').split('\n').length);
      // Head (15) + gap above the listing (10) + card padding (28) + border (2), then
      // the real line box: 12.5px at line-height 1.7 is 21.25px, and the old 20px
      // estimate undercut it — every card scrolled by a few pixels even when the
      // snippet fit. Long snippets still stay scrollable inside this fixed card.
      return Math.min(680, Math.max(120, 57 + lines * 22));
    }

    function titleNodeHeight(title, width = BOARD_COL) {
      const perLine = width >= 800 ? Math.round(width / 28) : 20;
      const lines = Math.max(1, Math.ceil(Array.from(String(title || '')).length / perLine));
      // 9px kicker (hidden on board sheets) + 25/33 title + 17px padding.
      return 42 + lines * 33;
    }

    function practiceNodeHeight(practice, width = BOARD_COL) {
      const perLine = width >= 700 ? 66 : width >= 420 ? 46 : 30;
      const explanationPerLine = width >= 700 ? 88 : width >= 420 ? 62 : 40;
      const optionPerLine = width >= 700 ? 56 : width >= 420 ? 36 : 22;
      const questionLines = Math.max(1, Math.ceil(String(practice?.question || '').length / perLine));
      const options = Array.isArray(practice?.options) && practice.options.length > 0 ? practice.options : [''];
      const explanationLines = Math.max(1, Math.ceil(String(practice?.explanation || '').length / explanationPerLine));
      // Kicker (16) + question margin (11) + question + list margin (12).
      const question = 16 + 11 + questionLines * 24 + 12;
      // Each row is 9px padding twice + a 1px border around `line-height: 19`.
      const choices = options.reduce((sum, option) => (
        sum + 20 + 19 * Math.max(1, Math.ceil(String(option).length / optionPerLine))
      ), 0) + Math.max(0, options.length - 1) * 6;
      // The card is one fixed box: the board is absolutely laid out, so an answer
      // cannot make it taller. Reserve the taller state up front — otherwise the
      // reply (result line, correct answer, explanation, continue) paints outside
      // the card and over whatever sits below, which is the voice strip.
      const answered = 15 + 13 + 19 + 25 + 7 + explanationLines * 19 + 47;
      const unanswered = 14 + 34;
      return Math.max(304, question + choices + Math.max(unanswered, answered) + 8);
    }

    // A teaching step is one spoken move plus the mark it leaves on the board.
    // The board should read like a teacher working through an idea, not like a
    // document card that happens to reveal itself.
    function stepNodeHeight(step, width = BOARD_COL) {
      const kind = step?.kind || 'explain';
      const metrics = {
        question: { size: 24, lineHeight: 1.44, perLine: 18, min: 54 },
        check: { size: 19, lineHeight: 1.55, perLine: 26, min: 46 },
        conclusion: { size: 20, lineHeight: 1.52, perLine: 25, min: 50 },
        example: { size: 19, lineHeight: 1.58, perLine: 25, min: 48 },
        compare: { size: 18, lineHeight: 1.62, perLine: 26, min: 48 },
        answer: { size: 19, lineHeight: 1.55, perLine: 26, min: 48 },
        explain: { size: 17, lineHeight: 1.64, perLine: 29, min: 46 },
      }[kind] || { size: 17, lineHeight: 1.64, perLine: 29, min: 46 };
      const perLine = Math.max(8, Math.round(metrics.perLine * (width / BOARD_COL)));
      const lines = String(step?.say || '').split('\n').reduce(
        (sum, line) => sum + Math.max(1, Math.ceil(Array.from(line).length / perLine)),
        0,
      );
      return Math.max(metrics.min, Math.ceil(16 + lines * metrics.size * metrics.lineHeight));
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

    // A board page is replayed by hand: the cursor says how many steps are on
    // the board, and everything else on the page is derived from those steps so
    // the renderer and the resume restore cannot disagree. Steps are cumulative
    // — `codeLines` only ever adds lines — which is why the derived state is a
    // union instead of a per-step replacement.
    function boardStateAt(slide, cursor) {
      const steps = Array.isArray(slide?.steps) ? slide.steps : [];
      // `Infinity` is the "this page is already taught, show everything" sentinel
      // used by the renderer and by boardNodeIds. `Number.isInteger(Infinity)`
      // is false, and the old guard treated the sentinel as -1, so every finished
      // page came back empty: its step lines were never revealed, its code read
      // 0/N lines, and its figure stayed on the first frame. That is the board
      // the learner had just watched turning blank as soon as the next page
      // started.
      const settled = cursor === Infinity;
      const last = Math.min(
        Math.max(-1, settled ? steps.length - 1 : Number.isInteger(cursor) ? cursor : -1),
        steps.length - 1,
      );
      const shown = steps.slice(0, last + 1);
      const codeLines = [];
      let figureFrame = 0;
      for (const step of shown) {
        for (const line of step.codeLines || []) if (!codeLines.includes(line)) codeLines.push(line);
        if (Number.isInteger(step.figureFrame)) figureFrame = step.figureFrame;
      }
      const done = last >= steps.length - 1;
      // A listing that no step ever names would stay blank for the whole page: the
      // card reserves the rows, but every row renders as `is-blank`, so the learner
      // stares at an empty box that reads 0/N. The author clearly meant the code to
      // be read, so treat it as context that is on the board from the first step.
      // This is a property of the whole page, not of the steps shown so far: a page
      // whose first step has not written a line yet must still start empty, or the
      // code would appear and then shrink as the walk advances.
      const authoredLines = steps.some((step) => Array.isArray(step.codeLines) && step.codeLines.length > 0)
      if (!authoredLines && slide?.code?.code) {
        const totalLines = String(slide.code.code).split('\n').length;
        for (let line = 1; line <= totalLines; line += 1) codeLines.push(line);
      }
      return {
        steps,
        cursor: last,
        shown,
        codeLines,
        figureFrame,
        done,
        // Every mark belongs to the step that owns its phrase. Because the step
        // nodes are cumulative, all marks from steps already spoken stay visible;
        // there is no separate "only the latest mark" state.
        marks: steps[last]?.marks || [],
      };
    }

    // Node ids that are on the board when the cursor sits at `cursor`. Past
    // pages are fully written, the page being replayed only up to its cursor.
    function boardNodeIds(board, deck, pageIndex, cursor) {
      const ids = new Set();
      (deck?.slides || []).forEach((item, itemIndex) => {
        const state = boardStateAt(item, itemIndex < pageIndex ? Infinity : cursor);
        ids.add(`${item.id}:title`);
        state.shown.forEach((step, stepIndex) => ids.add(`${item.id}:step-${stepIndex + 1}`));
        if (state.codeLines.length || state.done || itemIndex < pageIndex) ids.add(`${item.id}:code`);
        if (item.figure && (itemIndex < pageIndex || state.shown.length)) ids.add(`${item.id}:figure`);
        // A practice card is interactive and the player keeps a single answer
        // state, so it only belongs to the page being walked: re-showing an old
        // question on a finished page would let that answer drive the current one.
        if (state.done && itemIndex === pageIndex && item.practice) ids.add(`${item.id}:practice`);
      });
      return ids;
    }

    /** Sheets the learner has reached: the current page and the ones behind it. */
    function boardSheetsAt(sheets, pageIndex) {
      return (sheets || []).filter((sheet) => sheet.slideIndex <= pageIndex);
    }

    /* ── Wide (landscape) page composition ─────────────────────────────────────
       A full page used to be one fixed 900-wide strip, so fitting it to the screen
       meant zooming out until the text shrank to 8px. In wide mode a page becomes a
       landscape block instead: the teaching column on the left, supporting material
       (code, figure, the closing prompt) on the right. The camera then frames a
       page that is already the shape of the viewport. */
    const BOARD_GUTTER = 28;
    /** Main column when the page has no supporting column. */
    const PAGE_MAIN_WIDE = 1048;
    /** Main column beside a code listing / beside a figure (the figure is rigid). */
    const PAGE_MAIN_CODE = 760;
    const PAGE_MAIN_FIGURE = 660;
    const SIDE_CODE = 440;
    const SIDE_FIGURE = BOARD_COL;

    /** Below this viewport width a landscape page would be unreadable, so the
        player keeps the single-column strip it always had. */
    const WIDE_LAYOUT_MIN = 1240;

    const PAGE_MARGIN_X = 64;
    const PAGE_MARGIN_Y = 72;
    const ZOOM_MIN = 0.5;
    const ZOOM_MAX_WIDE = 1.3;
    const ZOOM_MAX_TALL = 1.08;

    /**
     * Column widths a page needs, before anything is placed. Cheap and pure, so the
     * board can size its uniform columns before laying out the first row.
     * @param {object} slide @param {object} deck @param {boolean} wide
     */
    function pageShape(slide, deck, wide) {
      const teaching = Array.isArray(slide.steps) && slide.steps.length > 0;
      const hasCode = Boolean(slide.code?.code) && (!teaching || deck.presentation === 'board');
      const hasFigure = Boolean(slide.figure);
      if (!wide) {
        return {
          teaching, hasCode, hasFigure, wide: false,
          mainW: BOARD_WIDE, sideW: 0, contentW: BOARD_WIDE, pageW: BOARD_WIDE,
        };
      }
      const sideW = hasFigure ? SIDE_FIGURE : hasCode ? SIDE_CODE : 0;
      const mainW = hasFigure ? PAGE_MAIN_FIGURE : hasCode ? PAGE_MAIN_CODE : PAGE_MAIN_WIDE;
      const contentW = sideW > 0 ? mainW + BOARD_GUTTER + sideW : mainW;
      return {
        teaching, hasCode, hasFigure, wide: true,
        mainW, sideW, contentW, pageW: BOARD_SHEET_PAD * 2 + contentW,
      };
    }

    /**
     * Camera that frames one page. Pure so the fit can be tested without a DOM.
     * @param {{x: number, y: number, w: number, h: number}} bounds
     * @param {{width: number, height: number}} viewport
     * @param {{wide?: boolean, minZoom?: number}} [options]
     */
    function fitPageCamera(bounds, viewport, options = {}) {
      const wide = options.wide === true;
      const width = Math.max(1, Number(viewport?.width) || 0);
      const height = Math.max(1, Number(viewport?.height) || 0);
      const zMax = wide ? ZOOM_MAX_WIDE : ZOOM_MAX_TALL;
      const zMin = Number(options.minZoom) > 0 ? Number(options.minZoom) : ZOOM_MIN;
      const boxW = Math.max(1, Number(bounds?.w) || 0);
      const boxH = Math.max(1, Number(bounds?.h) || 0);
      const z = clamp(Math.min((width - PAGE_MARGIN_X) / boxW, (height - PAGE_MARGIN_Y) / boxH, zMax), zMin, zMax);
      const boxX = Number(bounds?.x) || 0;
      const boxY = Number(bounds?.y) || 0;
      return { z, x: width / 2 - (boxX + boxW / 2) * z, y: height / 2 - (boxY + boxH / 2) * z };
    }

    /**
     * Camera that follows one teaching step while the voice reads it. The step is
     * centred at a comfortable reading zoom, but the camera stays inside the page
     * sheet so the previous and next lines never fly off into empty canvas.
     * Pure so the follow contract can be tested without a DOM.
     *
     * @param {{x: number, y: number, w: number, h: number}} node
     * @param {{x: number, y: number, w: number, h: number}} sheet
     * @param {{width: number, height: number}} viewport
     * @param {{maxZoom?: number}} [options]
     */
    function followStepCamera(node, sheet, viewport, options = {}) {
      const width = Math.max(1, Number(viewport?.width) || 0);
      const height = Math.max(1, Number(viewport?.height) || 0);
      const zMax = Math.max(ZOOM_MIN, Number(options?.maxZoom) || 1.22);
      const marginX = 64;
      const marginY = 80;
      const nodeW = Math.max(1, Number(node?.w) || 0);
      const nodeH = Math.max(1, Number(node?.h) || 0);
      const z = clamp(
        Math.min((width - marginX * 2) / nodeW, (height - marginY * 2) / nodeH, zMax),
        ZOOM_MIN,
        zMax,
      );
      let x = width / 2 - (Number(node?.x) + nodeW / 2) * z;
      let y = height / 2 - (Number(node?.y) + nodeH / 2) * z;
      const page = sheet && Number(sheet.w) > 0 && Number(sheet.h) > 0 ? sheet : null;
      if (page) {
        const pad = 32;
        const left = Number(page.x) * z;
        const right = (Number(page.x) + Number(page.w)) * z;
        const top = Number(page.y) * z;
        const bottom = (Number(page.y) + Number(page.h)) * z;
        const lowX = width - pad - right;
        const highX = pad - left;
        x = lowX <= highX ? clamp(x, lowX, highX) : width / 2 - ((Number(page.x) + Number(page.w) / 2) * z);
        const lowY = height - pad - bottom;
        const highY = pad - top;
        y = lowY <= highY ? clamp(y, lowY, highY) : height / 2 - ((Number(page.y) + Number(page.h) / 2) * z);
      }
      return { z, x, y };
    }

    /**
     * Nodes for one page, with the width each will have but no position yet.
     * Widths differ per mode, which is why this cannot live in the placement step.
     */
    function pageContent(slide, deck, shape) {
      const { teaching, mainW, sideW, contentW, wide } = shape;
      const content = [];
      // A legacy narration page gets at most one underline when the author named
      // the exact phrase. Board pages use step-level `marks` instead.
      const focus = (slide.presentation || deck.presentation) === 'board' ? '' : String(slide.highlight || '').trim();
      let inkUsed = false;
      const inkFor = (value) => {
        if (inkUsed || !focus || !String(value || '').includes(focus)) return '';
        inkUsed = true;
        return focus;
      };
      // Supporting material sits in the narrow side column of a wide page.
      const codeWidth = wide && sideW > 0 ? sideW : mainW;
      if (teaching) {
        // The page is the sequence of moves, not a summary paragraph. Every
        // written line is tied to the sentence that explains it.
        slide.steps.forEach((step, stepIndex) => {
          content.push({
            kind: 'step',
            stepKind: step.kind || 'explain',
            // The spoken sentence is the board text: what is heard is what is
            // written, with no second "summary" track.
            text: step.say,
            marks: Array.isArray(step.marks) ? step.marks : [],
            w: mainW,
            h: stepNodeHeight(step, mainW),
            id: `${slide.id}:step-${stepIndex + 1}`,
            highlight: inkFor(step.say),
          });
        });
        // A board page keeps its code on the same board: the steps point at lines
        // of it, so it cannot live in a card that only appears after the page is
        // over. Lines are revealed by the steps' `codeLines`.
        if (deck.presentation === 'board' && slide.code?.code) {
          content.push({
            kind: 'code', lang: slide.code.lang || 'text', code: slide.code.code, w: codeWidth,
            h: codeNodeHeight(slide.code.code), id: `${slide.id}:code`, highlight: '',
          });
        }
      } else {
        // What the learner sees is what the learner hears. The narration is the
        // page text; `body` and `bullets` remain in the deck for export and
        // compatibility but are no longer drawn as a second summary.
        const spoken = narrationParagraphs(slide.narration);
        if (spoken.length) {
          spoken.forEach((part, partIndex) => {
            content.push({
              kind: 'text', text: part.text, w: mainW, h: textNodeHeight(part.text, mainW),
              id: `${slide.id}:say-${partIndex + 1}`, highlight: inkFor(part.text),
              speechWindow: { start: part.start, end: part.end },
            });
          });
          if (slide.code?.code) {
            content.push({
              kind: 'code', lang: slide.code.lang || 'text', code: slide.code.code, w: codeWidth,
              h: codeNodeHeight(slide.code.code), id: `${slide.id}:code`, highlight: inkFor(slide.code.code),
            });
          }
        } else {
          // Older or hand-written decks may not have narration. Keep the previous
          // body rendering as a fallback rather than a blank page.
          paragraphsOf(slide.body).forEach((text, partIndex) => {
            content.push({
              kind: 'text', text, w: mainW, h: textNodeHeight(text, mainW),
              id: `${slide.id}:body-${partIndex + 1}`, highlight: inkFor(text),
            });
          });
          (slide.bullets || []).forEach((text, bulletIndex) => {
            content.push({
              kind: 'bullet', text, w: mainW - 22, h: 58,
              id: `${slide.id}:bullet-${bulletIndex + 1}`, highlight: inkFor(text),
            });
          });
          if (slide.code?.code) {
            content.push({
              kind: 'code', lang: slide.code.lang || 'text', code: slide.code.code, w: codeWidth,
              h: codeNodeHeight(slide.code.code), id: `${slide.id}:code`, highlight: inkFor(slide.code.code),
            });
          }
        }
      }
      if (slide.figure) {
        content.push({
          kind: 'figure', figure: slide.figure, w: BOARD_COL, h: figureNodeHeight(slide.figure),
          id: `${slide.id}:figure`, highlight: '',
        });
      }
      if (slide.practice) {
        content.push({
          kind: 'practice', practice: slide.practice, w: contentW,
          h: practiceNodeHeight(slide.practice, contentW), id: `${slide.id}:practice`, highlight: '',
        });
      }
      return content;
    }

    /**
     * Speaking windows: which node is written while which sentence plays. Shared by
     * both compositions — the layout must never change what is revealed or when.
     */
    function assignWindows(content, slide, teaching) {
      // The practice card is an end-of-page prompt, not a paragraph in the
      // narration timeline. Keep it out of the speech windows; otherwise it takes
      // one quarter of the page and steals time from the explanation.
      const timeline = content.filter((node) => node.kind !== 'practice' && node.kind !== 'figure');
      const hasSpeech = content.some((node) => node.speechWindow);
      const windows = teaching
        ? stepWindows(slide.steps)
        : hasSpeech
          ? []
          : narrationWindows(slide.narration, timeline.length);
      let timelineIndex = 0;
      for (const node of content) {
        let window;
        if (node.kind === 'practice') {
          window = { start: 0.985, end: 0.995 };
        } else if (node.speechWindow) {
          window = node.speechWindow;
        } else if (hasSpeech && (node.kind === 'code' || node.kind === 'figure')) {
          // Code is supporting material, not a spoken paragraph: bring it in near
          // the end instead of cutting a hole in the speech timeline.
          window = { start: 0.88, end: 0.96 };
        } else {
          window = windows[timelineIndex++] || { start: 0, end: 1 };
        }
        node.at = 0.045 + window.start * 0.90;
        node.until = Math.max(node.at + 0.035, 0.045 + window.end * 0.90);
      }
    }

    /** The single-column strip: the layout every existing deck already has. */
    function placeTall(ctx) {
      const { content, slide, deck, slideIndex, pageX, rowTop, titleH, teaching, titleId, nodes, links } = ctx;
      const codePart = content.find((node) => node.kind === 'code');
      const practicePart = content.find((node) => node.kind === 'practice');
      // A code listing and its prompt are one closing beat: side by side they keep
      // the board landscape instead of stacking the page into a strip.
      const sidePair = deck.presentation === 'board' && teaching && !!codePart && !!practicePart && !slide.figure;
      if (sidePair) {
        codePart.w = 500;
        codePart.h = codeNodeHeight(codePart.code);
        practicePart.w = 380;
        practicePart.h = Math.max(300, practiceNodeHeight(practicePart.practice, 380));
      }
      let pairTop = 0;
      let y = rowTop + titleH + 24;
      for (const node of content) {
        node.x = pageX + (node.kind === 'bullet' ? 22 : node.kind === 'figure' ? (BOARD_WIDE - BOARD_COL) / 2 : 0);
        node.y = y;
        if (sidePair && node === codePart) pairTop = y;
        node.slideIndex = slideIndex;
        node.teaching = teaching;
        nodes.push(node);
        // A diagram wire between every sentence makes the board look like a mind
        // map. A teaching page is a vertical chalk trace; let the lines appear in
        // order without wiring them into cards.
        if (!teaching) {
          links.push({ id: `${titleId}->${node.id}`, from: titleId, to: node.id, kind: 'branch' });
        }
        y += node.h + 12;
      }
      if (sidePair) {
        codePart.y = pairTop;
        practicePart.y = pairTop;
        practicePart.x = pageX + 520;
        y = pairTop + Math.max(codePart.h, practicePart.h) + 12;
      }
      return { y };
    }

    /** The landscape page: teaching column left, supporting column right. */
    function placeWide(ctx) {
      const { content, slide, slideIndex, pageX, rowTop, titleH, teaching, shape, titleId, nodes, links } = ctx;
      const hasFigure = content.some((node) => node.kind === 'figure');
      const practice = content.find((node) => node.kind === 'practice') || null;
      const supporting = content.filter((node) => node.kind === 'code' || node.kind === 'figure');
      // Stacking the figure and its code listing in one column makes the page taller
      // than the teaching column and undoes the point of a landscape page. The
      // figure keeps the right column; the code listing rejoins the teaching column
      // underneath the steps, so both sides end at roughly the same height.
      const rightSide = new Set((hasFigure ? supporting.filter((node) => node.kind === 'figure') : supporting)
        .map((node) => node.id));
      const sideX = pageX + shape.mainW + BOARD_GUTTER;
      let mainY = rowTop + titleH + 24;
      let sideY = mainY;
      for (const node of content) {
        if (node === practice) continue;
        const inSide = node.kind === 'code' || node.kind === 'figure';
        const toRight = inSide && rightSide.has(node.id);
        // A code listing that stays on the left takes the teaching column's width.
        if (inSide && !toRight) node.w = shape.mainW;
        node.x = toRight ? sideX : pageX + (node.kind === 'bullet' ? 22 : 0);
        node.y = toRight ? sideY : mainY;
        if (toRight) sideY += node.h + 12;
        else mainY += node.h + 12;
        node.slideIndex = slideIndex;
        node.teaching = teaching;
        nodes.push(node);
        if (!teaching) {
          links.push({ id: `${titleId}->${node.id}`, from: titleId, to: node.id, kind: 'branch' });
        }
      }
      const bottom = Math.max(mainY, sideY) - 12;
      let y = bottom + 12;
      // The prompt is the closing beat: full page width under both columns, so the
      // options get the whole board instead of a 380px strip.
      if (practice) {
        practice.x = pageX;
        practice.y = bottom + 24;
        practice.slideIndex = slideIndex;
        practice.teaching = teaching;
        nodes.push(practice);
        if (!teaching) {
          links.push({ id: `${titleId}->${practice.id}`, from: titleId, to: practice.id, kind: 'branch' });
        }
        y = practice.y + practice.h + 12;
      }
      return { y };
    }

    function buildBoard(deck, options = {}) {
      const wide = options.wide === true;
      const nodes = [];
      const columns = [];
      const links = [];
      const sheets = [];
      const cols = deck.slides.length <= 1 ? 1 : BOARD_COLS;
      const shapes = deck.slides.map((slide) => pageShape(slide, deck, wide));
      // Columns are uniform so every row lines up; a narrower page is centred in
      // its column instead of stretching to it.
      const colWidth = shapes.reduce((max, item) => Math.max(max, item.pageW), BOARD_WIDE);
      const rowGutterY = [];
      let rowTop = BOARD_TOP;
      let maxBottom = 0;

      for (let rowStart = 0; rowStart < deck.slides.length; rowStart += cols) {
        const rowIndex = Math.floor(rowStart / cols);
        let rowMaxSheetBottom = rowTop - 44 + 58;
        for (let col = 0; col < cols && rowStart + col < deck.slides.length; col += 1) {
          const slideIndex = rowStart + col;
          const slide = deck.slides[slideIndex];
          const shape = shapes[slideIndex];
          const columnX = BOARD_LEFT + col * (colWidth + BOARD_GAP);
          const pageX = columnX + (colWidth - shape.pageW) / 2;
          const titleH = titleNodeHeight(slide.title, shape.pageW);
          const titleId = `${slide.id}:title`;
          const content = pageContent(slide, deck, shape);
          assignWindows(content, slide, shape.teaching);
          nodes.push({
            id: titleId, slideIndex, kind: 'title', x: pageX, y: rowTop, w: shape.pageW, h: titleH,
            kicker: slide.kicker || `0${slideIndex + 1}`, title: slide.title, teaching: shape.teaching, at: 0.02,
          });
          const placed = shape.wide
            ? placeWide({ content, slide, slideIndex, pageX, rowTop, titleH, teaching: shape.teaching, shape, titleId, nodes, links })
            : placeTall({ content, slide, deck, slideIndex, pageX, rowTop, titleH, teaching: shape.teaching, titleId, nodes, links });
          const y = placed.y;
          const sheetTop = rowTop - 44;
          const pageBottom = Math.max(y - 12, sheetTop + 58);
          const sheetH = pageBottom - sheetTop + 58;
          sheets.push({
            id: `${slide.id}:sheet`,
            slideIndex,
            x: pageX - BOARD_SHEET_PAD,
            y: sheetTop,
            w: shape.pageW + BOARD_SHEET_PAD * 2,
            h: sheetH,
            title: slide.title,
            page: slideIndex + 1,
            total: deck.slides.length,
            lessonTitle: deck.title || '',
          });
          columns.push({ x: columnX, width: shape.pageW, slideIndex, row: rowIndex, col, bottom: y });
          rowMaxSheetBottom = Math.max(rowMaxSheetBottom, sheetTop + sheetH);
          maxBottom = Math.max(maxBottom, y);
        }
        rowGutterY[rowIndex] = rowMaxSheetBottom + BOARD_ROW_GAP / 2;
        rowTop = rowMaxSheetBottom + BOARD_ROW_GAP + 44;
      }

      for (let index = 0; index < deck.slides.length - 1; index += 1) {
        const row = Math.floor(index / cols);
        const nextRow = Math.floor((index + 1) / cols);
        links.push({
          id: `${deck.slides[index].id}:chain`,
          from: `${deck.slides[index].id}:title`,
          to: `${deck.slides[index + 1].id}:title`,
          kind: 'chain',
          ...(nextRow > row ? { viaY: rowGutterY[row] } : {}),
        });
      }
      const lastSheetBottom = sheets.reduce((limit, sheet) => Math.max(limit, sheet.y + sheet.h), 0);
      return {
        nodes,
        links,
        columns,
        sheets,
        cols,
        wide,
        colWidth,
        width: BOARD_LEFT + cols * colWidth + Math.max(0, cols - 1) * BOARD_GAP + 120,
        height: Math.max(760, maxBottom + 170, lastSheetBottom + 80),
      };
    }

    function wirePath(link, byId) {
      const from = byId.get(link.from);
      const to = byId.get(link.to);
      if (!from || !to) return '';
      if (link.kind === 'chain') {
        if (Number.isFinite(link.viaY)) {
          const fx = from.x + from.w;
          const fy = from.y + 58;
          const ty = to.y + 58;
          return `M ${fx} ${fy} H ${fx + 42} V ${link.viaY} H ${to.x - 42} V ${ty} H ${to.x}`;
        }
        return `M ${from.x + from.w} ${from.y + 58} H ${from.x + from.w + 82} V ${to.y + 58} H ${to.x}`;
      }
      return `M ${from.x} ${from.y + 46} H ${from.x - 34} V ${to.y + 24} H ${to.x}`;
    }

    /**
     * Copy the full listing behind a code card. Separate component so BoardNode's
     * many early returns never guard a hook.
     */
    function CodeCopyButton({ code, t }) {
      const [status, setStatus] = React.useState('idle');
      const timerRef = React.useRef(null);
      React.useEffect(() => () => {
        if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      }, []);
      const onCopy = async (event) => {
        event?.stopPropagation?.();
        const ok = await copyText(code);
        if (timerRef.current !== null) window.clearTimeout(timerRef.current);
        setStatus(ok ? 'copied' : 'failed');
        timerRef.current = window.setTimeout(() => {
          timerRef.current = null;
          setStatus('idle');
        }, 1600);
      };
      const label = status === 'copied' ? t('codeCopied')
        : status === 'failed' ? t('codeCopyFailed')
          : t('copyCode');
      return h('button', {
        type: 'button',
        className: `dlc-codeCopy ${status === 'idle' ? '' : `is-${status}`}`.trim(),
        'aria-label': label,
        title: label,
        onClick: onCopy,
      }, h(Icon, { name: status === 'copied' ? 'check' : 'copy', size: 12 }), h('span', { 'aria-live': 'polite' }, label));
    }

    function BoardNode({ node, visible, active, speaking = false, dimmed, write = 1, t, practiceState, onPracticeChoose, onPracticeSubmit, onPracticeSkip, onPracticeContinue, onSpeak = null, codeLines = null, figureFrame = null }) {
      const writing = visible && write < 1;
      const className = `dlc-bnode is-${node.kind} ${node.kind === 'step' ? `is-${node.stepKind || 'explain'}` : ''} ${node.teaching && node.kind === 'title' ? 'is-teachingTitle' : ''} ${dimmed ? 'is-dim' : ''} ${visible ? 'is-in' : ''} ${active ? 'is-active' : ''} ${speaking ? 'is-speaking' : ''} ${writing ? 'is-writing' : ''}`;
      const style = { left: node.x, top: node.y, width: node.w, height: node.h, boxSizing: 'border-box' };
      const streamText = (text) => {
        const value = String(text || '');
        return value.slice(0, Math.max(0, Math.ceil(value.length * write)));
      };
      const caret = writing ? h('span', { className: 'dlc-streamCaret', 'aria-hidden': true }) : null;
      // Marks are anchored by text, never by pixel coordinates: each phrase is
      // wrapped in its own inline mark whose decoration follows the glyphs across
      // line wraps and zoom. A step's marks stay visible once that step is on the
      // board — only the latest step's marks would make the board forget.
      const inkText = (value) => {
        const content = write >= 1 ? String(value || '') : streamText(value);
        if (write < 1) return content;
        const rawMarks = node.kind === 'step'
          ? [
              ...(Array.isArray(node.marks) ? node.marks : []),
              ...(node.highlight ? [{ text: node.highlight, style: 'underline' }] : []),
            ]
          : (node.highlight ? [{ text: node.highlight, style: 'underline' }] : []);
        const marks = rawMarks
          .filter((mark) => mark && typeof mark.text === 'string' && mark.text)
          .map((mark, order) => ({ ...mark, order, at: content.indexOf(mark.text) }))
          .filter((mark) => mark.at >= 0)
          .sort((a, b) => a.at - b.at || a.order - b.order);
        if (!marks.length) return content;
        const out = [];
        let cursor = 0;
        for (const mark of marks) {
          if (mark.at < cursor) continue;
          if (mark.at > cursor) out.push(content.slice(cursor, mark.at));
          out.push(h('mark', {
            key: `ink-${mark.order}`,
            className: `dlc-inkMark is-${mark.style || 'underline'}`,
          }, mark.text));
          cursor = mark.at + mark.text.length;
        }
        if (cursor < content.length) out.push(content.slice(cursor));
        return out;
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
        const readable = visible && typeof onSpeak === 'function';
        return h('article', {
          className, style,
          'aria-current': active ? 'step' : undefined,
          'data-step': node.stepKind || 'explain',
        },
          h('span', { className: 'dlc-stepTick', 'aria-hidden': true }),
          readable
            ? h('button', {
              className: 'dlc-stepSpeak',
              type: 'button',
              title: t('boardSentencePlayHint'),
              'aria-label': `${t('boardSentencePlay')}：${node.text}`,
              onClick: () => onSpeak(node),
            }, h('span', { className: 'dlc-stepText' }, inkText(node.text)), h('span', { className: 'dlc-stepReadCue', 'aria-hidden': true }, t('boardSentencePlay')))
            : h('p', { className: 'dlc-stepText' }, inkText(node.text), caret),
        );
      }
      if (node.kind === 'bullet') {
        return h('article', { className, style },
          h('p', { className: 'dlc-bnodeBullet' }, h('span', { className: 'dlc-bnodeDot' }), h('span', null, inkText(node.text), caret)),
        );
      }
      if (node.kind === 'code') {
        // Board mode: the steps' `codeLines` say which lines exist, so nothing
        // streams character by character. Unwritten lines stay blank instead of
        // disappearing, so the snippet keeps its real line numbers.
        if (Array.isArray(codeLines)) {
          const shown = new Set(codeLines);
          // Tokenize the whole snippet once so a block comment or template literal
          // can stay open across a line break; the renderer only picks which rows
          // are revealed.
          const tokenLines = tokenizeCodeLines(node.lang, node.code);
          const rows = String(node.code || '').split('\n').map((line, lineIndex) => {
            const live = shown.has(lineIndex + 1);
            const children = live
              ? (tokenLines[lineIndex] || []).map((tk, i) => h('span', { key: `tk-${i}`, className: `dlc-tok-${tk.kind}` }, tk.text))
              : ['\u00a0'];
            return h('div', {
              key: `code-${lineIndex}`,
              className: live ? 'dlc-codeLine' : 'dlc-codeLine is-blank',
              'aria-hidden': live ? undefined : true,
            }, ...children);
          });
          return h('article', { className, style },
            h('div', { className: 'dlc-bnodeCodeHead' },
              h('span', null, 'CODE'),
              h('div', { className: 'dlc-bnodeCodeMeta' },
                h('small', null, `${node.lang} · ${codeLines.length}/${rows.length} 行`),
                h(CodeCopyButton, { code: String(node.code || ''), t }))),
            h('pre', { className: 'dlc-codeScroll' }, h('code', null, ...rows)),
          );
        }
        const fullCode = String(node.code || '');
        const lines = fullCode.split('\n');
        const totalChars = fullCode.length;
        const visibleChars = Math.max(0, Math.ceil(totalChars * write));
        const writing = write < 1;
        let budget = visibleChars;
        const rendered = [];
        for (let lineIndex = 0; lineIndex < lines.length && budget > 0; lineIndex += 1) {
          const line = lines[lineIndex];
          const lineBudget = Math.min(line.length + 1, budget);
          budget -= lineBudget;
          const shownChars = Math.min(line.length, lineBudget);
          const tokens = tokenizeCode(node.lang, line.slice(0, shownChars));
          const isMarked = !writing && node.highlight && line.includes(node.highlight);
          rendered.push(h('div', {
            key: `code-${lineIndex}`,
            className: isMarked ? 'dlc-codeLine is-marked is-pulsing' : 'dlc-codeLine',
          }, ...tokens.map((tk, i) => h('span', { key: `tk-${i}`, className: `dlc-tok-${tk.kind}` }, tk.text))));
        }
        const preRef = writing ? (el) => { if (el) el.scrollTop = el.scrollHeight; } : undefined;
        // Keep the exact statically laid-out `node.h` box so code cards scroll
        // internally instead of growing past their reserved slot and overlapping.
        return h('article', { className, style },
          h('div', { className: 'dlc-bnodeCodeHead' },
            h('span', null, 'CODE'),
            h('small', null, `${node.lang}${writing ? ' · writing' : ''}`)),
          h('pre', { className: 'dlc-codeScroll', ref: preRef },
            h('code', null, rendered, caret)),
        );
      }
      if (node.kind === 'figure') {
        const fig = node.figure || {};
        const frames = Array.isArray(fig.frames) ? fig.frames : [];
        // Board mode names the frame outright; the ratio-driven picker is only
        // for decks that still reveal their diagram with the narration.
        const frame = Number.isInteger(figureFrame)
          ? frames[figureFrame] || { show: frames.flatMap((item) => item.show || []), focus: '' }
          : figureFrameAt(fig, write);
        const shown = new Set(frame.show || []);
        const focus = frame.focus || '';
        const layout = layoutFigure(fig, Math.max(120, (node.h || 256) - 76));
        const markerId = `dlc-fig-arrow-${node.id}`;
        const reveal = figureRevealDelays(frame, layout);
        const revealStyle = (key) => ({ animationDelay: `${reveal.get(key) ?? 0}ms` });
        const parts = [h('defs', null,
          h('marker', {
            id: markerId,
            viewBox: '0 0 10 10', refX: 9, refY: 5,
            markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse',
          }, h('path', { d: 'M 0 0 L 10 5 L 0 10 z', className: 'dlc-figArrow' })))];
        for (const region of layout.regions) {
          parts.push(h('rect', {
            key: `r-${region.id}`,
            x: region.x, y: region.y, width: region.w, height: region.h,
            rx: 12, className: 'dlc-figRegion',
          }));
          if (region.label) {
            parts.push(h('text', {
              key: `rl-${region.id}`,
              x: region.x + 10, y: region.y + 20, className: 'dlc-figRegionLabel',
            }, region.label));
          }
        }
        for (const shape of layout.shapes) {
          if (!shown.has(shape.id)) continue;
          parts.push(h('g', {
            key: `s-${shape.id}`,
            className: 'dlc-figShapeUnit',
            style: revealStyle(shape.id),
          }, ...renderFigureShape(shape, shape.id === focus, markerId)));
        }
        for (const box of layout.boxes) {
          if (!shown.has(box.id)) continue;
          const hot = box.id === focus;
          parts.push(h('g', {
            key: `b-${box.id}`,
            className: hot ? 'dlc-figBox is-focus' : 'dlc-figBox',
            style: revealStyle(box.id),
          },
            h('rect', { x: box.rect.x, y: box.rect.y, width: box.rect.w, height: box.rect.h, rx: 6 }),
            h('text', {
              x: box.rect.x + box.rect.w / 2,
              y: box.rect.y + box.rect.h / 2 + 4,
              'text-anchor': 'middle',
              className: 'dlc-figBoxText',
            }, box.value),
            box.marker
              ? (() => {
                const inside = box.rect.x + box.rect.w + 6 + estimateTextWidth(box.marker, 11) > BOARD_COL - 4;
                return h('text', {
                  x: inside ? box.rect.x + box.rect.w - 8 : box.rect.x + box.rect.w + 6,
                  y: box.rect.y + box.rect.h / 2 + 4,
                  'text-anchor': inside ? 'end' : 'start',
                  className: 'dlc-figMarker',
                }, box.marker);
              })()
              : null));
        }
        for (const item of layout.nodes) {
          if (!shown.has(item.id)) continue;
          const hot = item.id === focus;
          const lines = item.lines && item.lines.length ? item.lines : (item.label ? [item.label] : []);
          const lineHeight = item.shape === 'circle' ? 14 : 15;
          const cx = item.rect.x + item.rect.w / 2;
          const firstY = item.rect.y + item.rect.h / 2 - ((lines.length - 1) * lineHeight) / 2 + 4;
          parts.push(h('g', {
            key: `n-${item.id}`,
            className: hot ? 'dlc-figNode is-focus' : 'dlc-figNode',
            style: revealStyle(item.id),
          },
            item.shape === 'circle'
              ? h('circle', {
                cx,
                cy: item.rect.y + item.rect.h / 2,
                r: item.rect.w / 2,
              })
              : h('rect', {
                x: item.rect.x, y: item.rect.y,
                width: item.rect.w, height: item.rect.h, rx: 10,
              }),
            lines.length
              ? h('text', {
                x: cx,
                y: firstY,
                'text-anchor': 'middle',
                className: 'dlc-figNodeText',
              }, lines.map((line, index) => h('tspan', {
                key: `nl-${item.id}-${index}`,
                x: cx,
                dy: index === 0 ? 0 : lineHeight,
              }, line)))
              : null));
        }
        for (const [linkIndex, link] of layout.links.entries()) {
          // A reference arrow is drawn only once both ends exist, so push/pop
          // frames do not leave a dangling line pointing at nothing.
          if (!shown.has(link.from) || !shown.has(link.to)) continue;
          const hot = link.from === focus || link.to === focus;
          const labelAnchor = link.geom.labelAlign === 'center'
            ? 'middle'
            : link.geom.labelAlign === 'right' ? 'end' : 'start';
          parts.push(h('g', {
            key: `l-${linkIndex}`,
            className: 'dlc-figEdge',
            style: revealStyle(`edge:${linkIndex}`),
          },
            h('path', {
              key: `l-${linkIndex}-p`,
              d: link.geom.d,
              className: `${hot ? 'dlc-figLink is-focus' : 'dlc-figLink'} ${link.kind === 'reference' ? 'is-reference' : 'is-solid'}`,
              'marker-end': `url(#${markerId})`,
            }),
            link.label
              ? h('text', {
                key: `l-${linkIndex}-l`,
                x: link.geom.labelX, y: link.geom.labelY,
                'text-anchor': labelAnchor,
                className: 'dlc-figLinkLabel',
              }, link.label)
              : null));
        }
        return h('article', { className, style },
          h('div', { className: 'dlc-bnodeCodeHead' },
            h('span', null, fig.caption || 'FIGURE'),
            frame.note ? h('small', null, frame.note) : null),
          h('svg', {
            className: 'dlc-figure',
            viewBox: `0 0 ${layout.width} ${layout.height}`,
            preserveAspectRatio: 'xMidYMin meet',
            width: '100%',
            role: 'img',
            'aria-label': fig.caption || '图解',
          }, ...parts),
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

    /**
     * Export the same text-anchored marks the live board draws. `lines` must be
     * the wrapped lines already rendered for this node, so positions come from the
     * measured text itself instead of guessed coordinates.
     */
    function paintStepMarks(ctx, node, lines, x, baseline, lineHeight, fontSize, markColor, highlightColor, phase = 'all') {
      const marks = [
        ...(Array.isArray(node.marks) ? node.marks : []),
        ...(node.highlight ? [{ text: node.highlight, style: 'underline' }] : []),
      ];
      if (!marks.length) return;
      const joined = lines.join('');
      const starts = [];
      let offset = 0;
      for (const line of lines) {
        starts.push(offset);
        offset += line.length;
      }
      for (const mark of marks) {
        if (!mark || typeof mark.text !== 'string' || !mark.text) continue;
        const style = mark.style || 'underline';
        if (phase === 'highlight' && style !== 'highlight') continue;
        if (phase === 'ink' && style === 'highlight') continue;
        const at = joined.indexOf(mark.text);
        if (at < 0) continue;
        const end = at + mark.text.length;
        for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
          const lineStart = starts[lineIndex];
          const lineEnd = lineStart + lines[lineIndex].length;
          const from = Math.max(at, lineStart);
          const to = Math.min(end, lineEnd);
          if (to <= from) continue;
          const line = lines[lineIndex];
          const prefix = line.slice(0, from - lineStart);
          const segment = line.slice(from - lineStart, to - lineStart);
          const sx = x + ctx.measureText(prefix).width;
          const w = ctx.measureText(segment).width;
          const y = baseline + lineIndex * lineHeight;
          if (style === 'highlight') {
            ctx.save();
            ctx.globalAlpha = 0.55;
            ctx.fillStyle = highlightColor;
            ctx.fillRect(sx - 2, y - fontSize * 0.84, w + 4, fontSize * 1.04);
            ctx.restore();
          } else if (style === 'circle') {
            ctx.save();
            ctx.strokeStyle = markColor;
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.ellipse(sx + w / 2, y - fontSize * 0.34, w / 2 + 6, fontSize * 0.78, -0.04, 0.12, Math.PI * 2 + 0.12);
            ctx.stroke();
            ctx.restore();
          } else {
            ctx.save();
            ctx.strokeStyle = markColor;
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(sx - 1, y + 3);
            ctx.bezierCurveTo(sx + w * 0.35, y + 1, sx + w * 0.68, y + 5, sx + w + 1, y + 2);
            ctx.stroke();
            ctx.restore();
          }
        }
      }
    }

    function cssColor(scope, name, fallback) {
      const value = scope ? getComputedStyle(scope).getPropertyValue(name).trim() : '';
      return value && !value.startsWith('color-mix') && !value.startsWith('var(') ? value : fallback;
    }

    let lightExportPaletteCache = null;

    /**
     * The exported sheet is a study card, not a screenshot of the panel: it
     * always keeps the warm-paper light palette, even while DSH (and the live
     * panel) is in its dark theme. Read that palette from a probe `.dlc-panel`
     * parked directly under <html>, outside <body>: the dark overrides are scoped
     * to `body[data-ds-dark-theme] .dlc-panel`, so the probe receives only the
     * light token block. Keeping the lookup in CSS means the export follows any
     * tweak to the light tokens without a second JS colour table.
     */
    function lightExportPalette(scope) {
      if (lightExportPaletteCache) return lightExportPaletteCache;
      const doc = scope?.ownerDocument || document;
      const probe = doc.createElement('div');
      probe.className = 'dlc-panel';
      probe.setAttribute('aria-hidden', 'true');
      probe.style.cssText = 'position:fixed;left:-10000px;top:0;width:1px;height:1px;visibility:hidden;pointer-events:none;';
      doc.documentElement.appendChild(probe);
      try {
        const cs = getComputedStyle(probe);
        const token = (name, fallback) => cs.getPropertyValue(name).trim() || fallback;
        lightExportPaletteCache = {
          bg: token('--dlc-board-bg', '#faf8f3'),
          card: token('--dlc-bg-surface', '#fcfbf7'),
          code: token('--dlc-bg-subtle', '#efece3'),
          region: token('--dlc-board-fig-fill', 'rgba(239,236,227,.55)'),
          label: token('--dlc-ink', '#262b29'),
          muted: token('--dlc-muted', '#666e69'),
          border: token('--dlc-border', '#e2ddd0'),
          brand: token('--dlc-accent', '#355c5a'),
          warn: token('--dlc-amber-ink', '#8f652e'),
          markInk: '#b8863b',
          markHighlight: '#ffd666',
          syntax: {
            keyword: token('--dlc-code-keyword', '#2f5b52'),
            type: token('--dlc-code-type', '#7a3e9c'),
            function: token('--dlc-code-function', '#315f9e'),
            property: token('--dlc-code-property', '#6d5a2f'),
            string: token('--dlc-code-string', '#b34732'),
            number: token('--dlc-code-number', '#2a5ea8'),
            comment: token('--dlc-code-comment', '#626f68'),
            regex: token('--dlc-code-regex', '#8a6416'),
            decorator: token('--dlc-code-decorator', '#7048a6'),
            tag: token('--dlc-code-tag', '#1f5d73'),
            attribute: token('--dlc-code-attribute', '#8a5a1e'),
            plain: token('--dlc-board-body', '#38403c'),
          },
          tone: {
            success: token('--dlc-learned-border', '#8fb59b'),
            warn: token('--dlc-amber-ink', '#8f652e'),
            danger: token('--dlc-danger', '#b44b4b'),
            neutral: token('--dlc-muted', '#666e69'),
          },
        };
      } finally {
        probe.remove();
      }
      return lightExportPaletteCache;
    }

    function paintArrowHead(ctx, x1, y1, x2, y2, color) {
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const size = 7;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - size * Math.cos(angle - 0.4), y2 - size * Math.sin(angle - 0.4));
      ctx.lineTo(x2 - size * Math.cos(angle + 0.4), y2 - size * Math.sin(angle + 0.4));
      ctx.closePath();
      ctx.fill();
    }

    /**
     * Paint one figure node onto the export canvas. Positions come from
     * layoutFigure(), the same function the SVG board uses, so the JPEG cannot
     * show a different picture from the screen. Colors use the same alias tokens.
     */
    function paintFigure(ctx, node, colors) {
      const figure = node.figure || {};
      const layout = layoutFigure(figure, Math.max(120, (node.h || 256) - 76));
      const focus = figureFrameAt(figure, 1).focus || '';
      const shown = new Set((figureFrameAt(figure, 1).show) || []);
      ctx.save();
      ctx.translate(node.x + 16, node.y + 44);
      ctx.beginPath();
      ctx.rect(0, 0, layout.width, layout.height);
      ctx.clip();

      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = colors.border;
      for (const region of layout.regions) {
        ctx.fillStyle = colors.region;
        ctx.globalAlpha = 0.7;
        canvasRoundRect(ctx, region.x, region.y, region.w, region.h, 12);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.stroke();
        if (region.label) {
          ctx.fillStyle = colors.muted;
          ctx.font = '700 11px "Segoe UI","Microsoft YaHei",sans-serif';
          ctx.fillText(region.label, region.x + 10, region.y + 18);
        }
      }
      ctx.setLineDash([]);

      const toneColor = (tone) => {
        if (!tone || tone === 'brand') return colors.brand;
        if (colors.tone && colors.tone[tone]) return colors.tone[tone];
        const tokens = {
          success: ['--dsw-alias-state-success-primary', '#297a4b'],
          warn: ['--dsw-alias-state-warn-primary', '#9a6700'],
          danger: ['--dsw-alias-state-error-primary', '#c62828'],
          neutral: ['--dsw-alias-label-secondary', '#5c6570'],
        };
        const hit = tokens[tone];
        return hit ? cssColor(colors.scope, hit[0], hit[1]) : colors.brand;
      };

      for (const shape of layout.shapes) {
        if (!shown.has(shape.id)) continue;
        const stroke = toneColor(shape.tone);
        if (shape.type === 'line' || shape.type === 'arrow' || shape.type === 'polyline') {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = 2;
          ctx.setLineDash(shape.dash === false ? [] : [6, 4]);
          ctx.beginPath();
          if (shape.type === 'polyline') {
            shape.points.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
          } else {
            ctx.moveTo(shape.x1, shape.y1);
            ctx.lineTo(shape.x2, shape.y2);
          }
          ctx.stroke();
          ctx.setLineDash([]);
          if (shape.type === 'arrow') {
            paintArrowHead(ctx, shape.x1, shape.y1, shape.x2, shape.y2, stroke);
            if (shape.double) paintArrowHead(ctx, shape.x2, shape.y2, shape.x1, shape.y1, stroke);
          }
          if (shape.label) {
            const at = figureLabelAnchor(shape);
            ctx.font = '500 11px "Segoe UI","Microsoft YaHei",sans-serif';
            ctx.textAlign = at.align;
            ctx.lineJoin = 'round';
            ctx.lineWidth = 3.5;
            ctx.strokeStyle = colors.card;
            ctx.strokeText(shape.label, at.x, at.y);
            ctx.fillStyle = stroke;
            ctx.fillText(shape.label, at.x, at.y);
          }
        } else if (shape.type === 'brace') {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = 1.5;
          ctx.stroke(new Path2D(shape.d));
          if (shape.label) {
            ctx.font = '500 12px "Segoe UI","Microsoft YaHei",sans-serif';
            ctx.textAlign = 'center';
            ctx.lineJoin = 'round';
            ctx.lineWidth = 3.5;
            ctx.strokeStyle = colors.card;
            ctx.strokeText(shape.label, shape.labelX, shape.labelY);
            ctx.fillStyle = stroke;
            ctx.fillText(shape.label, shape.labelX, shape.labelY);
            ctx.textAlign = 'left';
          }
        } else if (shape.type === 'rect') {
          canvasRoundRect(ctx, shape.rect.x, shape.rect.y, shape.rect.w, shape.rect.h, 6);
          if (shape.tone && shape.fill !== false) {
            ctx.fillStyle = stroke;
            ctx.globalAlpha = 0.1;
            ctx.fill();
            ctx.globalAlpha = 1;
          }
          ctx.strokeStyle = shape.tone ? stroke : colors.border;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          const lines = shape.lines && shape.lines.length ? shape.lines : (shape.text ? [shape.text] : []);
          if (lines.length) {
            const align = shape.align === 'center' ? 'center' : shape.align === 'right' ? 'right' : 'left';
            const tx = align === 'center'
              ? shape.rect.x + shape.rect.w / 2
              : align === 'right' ? shape.rect.x + shape.rect.w - 8 : shape.rect.x + 8;
            ctx.fillStyle = shape.tone ? stroke : colors.label;
            ctx.font = '500 13px "Segoe UI","Microsoft YaHei",sans-serif';
            ctx.textAlign = align;
            ctx.textBaseline = 'middle';
            const lineHeight = 16;
            const startY = shape.rect.y + shape.rect.h / 2 - ((lines.length - 1) * lineHeight) / 2;
            lines.forEach((line, lineIndex) => {
              ctx.fillText(line, tx, startY + lineIndex * lineHeight);
            });
            ctx.textAlign = 'left';
            ctx.textBaseline = 'alphabetic';
          }
        } else {
          ctx.fillStyle = shape.tone ? stroke : colors.label;
          ctx.font = `600 ${shape.size}px "Segoe UI","Microsoft YaHei",sans-serif`;
          ctx.textAlign = shape.align === 'center' ? 'center' : shape.align === 'right' ? 'right' : 'left';
          const lines = shape.lines && shape.lines.length ? shape.lines : [shape.text];
          lines.forEach((line, index) => {
            ctx.fillText(line, shape.rect.x, shape.rect.y + index * shape.size * 1.35);
          });
          ctx.textAlign = 'left';
        }
      }

      for (const box of layout.boxes) {
        if (!shown.has(box.id)) continue;
        ctx.fillStyle = colors.card;
        ctx.strokeStyle = box.id === focus ? colors.brand : colors.border;
        ctx.lineWidth = box.id === focus ? 2 : 1.5;
        canvasRoundRect(ctx, box.rect.x, box.rect.y, box.rect.w, box.rect.h, 6);
        ctx.fill();
        ctx.stroke();
        if (box.value) {
          ctx.fillStyle = colors.label;
          ctx.font = '13px Consolas,"Courier New",monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(box.value, box.rect.x + box.rect.w / 2, box.rect.y + box.rect.h / 2);
          ctx.textAlign = 'left';
          ctx.textBaseline = 'alphabetic';
        }
        if (box.marker) {
          const inside = box.rect.x + box.rect.w + 6 + estimateTextWidth(box.marker, 11) > BOARD_COL - 4;
          ctx.fillStyle = colors.brand;
          ctx.font = '700 11px "Segoe UI","Microsoft YaHei",sans-serif';
          ctx.textAlign = inside ? 'right' : 'left';
          ctx.fillText(
            box.marker,
            inside ? box.rect.x + box.rect.w - 8 : box.rect.x + box.rect.w + 6,
            box.rect.y + box.rect.h / 2 + 4,
          );
          ctx.textAlign = 'left';
        }
      }

      for (const item of layout.nodes) {
        if (!shown.has(item.id)) continue;
        ctx.fillStyle = colors.card;
        ctx.strokeStyle = item.id === focus ? colors.brand : colors.border;
        ctx.lineWidth = item.id === focus ? 2 : 1.5;
        if (item.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(item.rect.x + item.rect.w / 2, item.rect.y + item.rect.h / 2, item.rect.w / 2, 0, Math.PI * 2);
        } else {
          canvasRoundRect(ctx, item.rect.x, item.rect.y, item.rect.w, item.rect.h, 10);
        }
        ctx.fill();
        ctx.stroke();
        const lines = item.lines && item.lines.length ? item.lines : (item.label ? [item.label] : []);
        if (lines.length) {
          ctx.fillStyle = colors.label;
          ctx.font = '500 12px "Segoe UI","Microsoft YaHei",sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const lineHeight = item.shape === 'circle' ? 14 : 15;
          const startY = item.rect.y + item.rect.h / 2 - ((lines.length - 1) * lineHeight) / 2;
          lines.forEach((line, lineIndex) => {
            ctx.fillText(line, item.rect.x + item.rect.w / 2, startY + lineIndex * lineHeight);
          });
          ctx.textAlign = 'left';
          ctx.textBaseline = 'alphabetic';
        }
      }

      for (const link of layout.links) {
        if (!shown.has(link.from) || !shown.has(link.to)) continue;
        ctx.strokeStyle = colors.brand;
        ctx.lineWidth = 2;
        ctx.setLineDash(link.kind === 'reference' ? [6, 4] : []);
        ctx.beginPath();
        ctx.moveTo(link.geom.x1, link.geom.y1);
        ctx.bezierCurveTo(link.geom.c1x, link.geom.c1y, link.geom.c2x, link.geom.c2y, link.geom.x2, link.geom.y2);
        ctx.stroke();
        ctx.setLineDash([]);
        paintArrowHead(ctx, link.geom.c2x, link.geom.c2y, link.geom.x2, link.geom.y2, colors.brand);
        if (link.label) {
          ctx.font = '11px "Segoe UI","Microsoft YaHei",sans-serif';
          ctx.textAlign = link.geom.labelAlign === 'center' ? 'center' : link.geom.labelAlign === 'right' ? 'right' : 'left';
          ctx.lineJoin = 'round';
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = colors.card;
          ctx.strokeText(link.label, link.geom.labelX, link.geom.labelY);
          ctx.fillStyle = colors.brand;
          ctx.fillText(link.label, link.geom.labelX, link.geom.labelY);
          ctx.textAlign = 'left';
        }
      }
      ctx.restore();
    }

    function exportScaleForBoard(board) {
      const w = Math.max(1, Number(board?.width) || 1);
      const h = Math.max(1, Number(board?.height) || 1);
      // Keep single-image export sharp (up to 2x) while staying safely below
      // Chromium Canvas dimension (16384) and total-pixel limits.
      const maxDim = 16000;
      const maxPixels = 120_000_000;
      const pixelScale = Math.sqrt(maxPixels / (w * h));
      return Math.min(2, maxDim / w, maxDim / h, pixelScale);
    }

    function exportBoardJpeg(board, deck, scope) {
      const scale = exportScaleForBoard(board);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(board.width * scale));
      canvas.height = Math.max(1, Math.round(board.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('浏览器不支持 Canvas 导出');
      ctx.scale(scale, scale);
      const palette = lightExportPalette(scope);
      const { bg, card, label, muted, border, brand, warn, markInk, markHighlight, code: codeBg, syntax } = palette;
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
          if (Number.isFinite(link.viaY)) {
            const fx = from.x + from.w;
            const fy = from.y + 58;
            const ty = to.y + 58;
            ctx.moveTo(fx, fy);
            ctx.lineTo(fx + 42, fy);
            ctx.lineTo(fx + 42, link.viaY);
            ctx.lineTo(to.x - 42, link.viaY);
            ctx.lineTo(to.x - 42, ty);
            ctx.lineTo(to.x, ty);
          } else {
            ctx.moveTo(from.x + from.w, from.y + 58);
            ctx.lineTo(from.x + from.w + 82, from.y + 58);
            ctx.lineTo(from.x + from.w + 82, to.y + 58);
            ctx.lineTo(to.x, to.y + 58);
          }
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
        const cardless = node.kind === 'step' || node.kind === 'practice' || node.kind === 'figure' || (node.kind === 'title' && node.teaching);
        if (!cardless) {
          ctx.save();
          ctx.shadowColor = 'rgba(15,23,42,.10)';
          ctx.shadowBlur = 18;
          ctx.shadowOffsetY = 7;
          ctx.fillStyle = isCode ? codeBg : card;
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

        if (node.kind === 'figure') {
          // Figures used to be a blank card in the export. Same layout as the
          // SVG board now paints them here too.
          paintFigure(ctx, node, {
            card, label, muted, border, brand,
            region: palette.region,
            tone: palette.tone,
          });
        } else if (node.kind === 'title') {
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
              ? palette.tone.success
              : brand;
          const size = node.stepKind === 'question' ? 26 : node.stepKind === 'conclusion' ? 23 : 20;
          ctx.fillStyle = tone;
          ctx.globalAlpha = node.stepKind === 'explain' ? 0.24 : 0.9;
          ctx.fillRect(node.x + 16, node.y + 14, 2, node.h - 28);
          ctx.globalAlpha = 1;
          ctx.fillStyle = node.stepKind === 'conclusion' || node.stepKind === 'answer' ? tone : label;
          ctx.font = `600 ${size}px "Segoe UI","Microsoft YaHei",sans-serif`;
          const stepLines = wrapCanvas(ctx, String(node.text).replace(/\n/g, ' '), node.w - 76, 6);
          paintStepMarks(ctx, node, stepLines, node.x + 44, node.y + 34, size + 10, size, markInk, markHighlight, 'highlight');
          stepLines.forEach((line, index) => {
            ctx.fillText(line, node.x + 44, node.y + 34 + index * (size + 10));
          });
          paintStepMarks(ctx, node, stepLines, node.x + 44, node.y + 34, size + 10, size, markInk, markHighlight, 'ink');
        } else if (node.kind === 'code') {
          ctx.fillStyle = brand;
          ctx.font = '700 11px "Segoe UI","Microsoft YaHei",sans-serif';
          ctx.fillText(`CODE · ${node.lang}`, node.x + 22, node.y + 28);
          ctx.font = '400 12px Consolas,"Courier New",monospace';
          // The JPG uses the same tokens as the DOM: highlight never disappears
          // just because the page was exported.
          const codeLines = tokenizeCodeLines(node.lang, node.code);
          String(node.code).split('\n').slice(0, 12).forEach((line, index) => {
            const y = node.y + 54 + index * 15;
            let used = 0;
            let x = node.x + 22;
            for (const token of codeLines[index] || []) {
              if (used >= 62) break;
              const text = used + token.text.length > 62 ? token.text.slice(0, 62 - used) : token.text;
              used += text.length;
              if (!text) continue;
              ctx.fillStyle = syntax[token.kind] || label;
              ctx.fillText(text, x, y);
              x += ctx.measureText(text).width;
            }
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
          // Legacy page highlight in export: a single ink stroke under the phrase,
          // never a box around the whole card.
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

    // --- lib/client/session-target.js ---
    function recentWorkspaceId(items, sessionsById) {
      let selected;
      let selectedTime = Number.NEGATIVE_INFINITY;
      for (const workspace of items) {
        let latest = Number.NEGATIVE_INFINITY;
        for (const sessionId of workspace.sessionIds || []) {
          const session = sessionsById?.[sessionId];
          if (session && Number.isFinite(session.updatedAt)) latest = Math.max(latest, session.updatedAt);
        }
        if (latest === Number.NEGATIVE_INFINITY) {
          const created = Date.parse(workspace.createdAt);
          latest = Number.isFinite(created) ? created : Number.NEGATIVE_INFINITY;
        }
        if (selected === undefined || latest > selectedTime) {
          selected = workspace.workspaceId;
          selectedTime = latest;
        }
      }
      return selected;
    }

    /**
     * Pick the workspace that owns the current main-view session, or fall back to
     * the most recently active workspace when the panel has no session context.
     */
    function targetWorkspaceId(workspacesSnapshot, sessionsSnapshot) {
      const items = workspacesSnapshot?.items;
      if (!Array.isArray(items) || !items.length) return undefined;
      const sessionsById = sessionsSnapshot?.byId || {};
      const main = Object.values(sessionsById)
        .find((session) => (session?.retainedBy?.mainView ?? 0) > 0);
      if (main?.id) {
        const currentWorkspace = items.find((workspace) => (
          Array.isArray(workspace.sessionIds) && workspace.sessionIds.includes(main.id)
        ));
        if (currentWorkspace) return currentWorkspace.workspaceId;
      }
      if (workspacesSnapshot.phase === 'ready' && sessionsSnapshot?.phase === 'ready') {
        return recentWorkspaceId(items, sessionsById);
      }
      return undefined;
    }

    function conversationOnScope(scope) {
      if (!scope) return undefined;
      return typeof scope.get === 'function' ? scope.get('conversation') : scope.conversation;
    }

    /**
     * Submit the prompt into the opened session's own conversation service. If
     * direct submission is refused, leave the prompt in that session's draft so
     * the user can see and resend it instead of losing the request.
     */
    async function deliverPromptToSession(ctx, sessionId, prompt) {
      const sessions = typeof ctx?.get === 'function' ? ctx.get('sessions') : undefined;
      let scope;
      if (typeof sessions?.scope === 'function') scope = sessions.scope(sessionId);
      if (!scope && typeof sessions?.binding === 'function') scope = sessions.binding(sessionId)?.ctx;
      const conversation = conversationOnScope(scope);
      if (!conversation) return false;
      try {
        if (typeof conversation.send === 'function') {
          await conversation.send(prompt);
          return true;
        }
        const input = conversation.input?.for?.(scope);
        if (input && typeof input.setDraft === 'function' && typeof input.submit === 'function') {
          input.setDraft(prompt);
          input.submit();
          return true;
        }
        return false;
      } catch (error) {
        console.warn('learning-coach: could not send prompt into session', error);
        try {
          const input = conversation.input?.for?.(scope);
          if (input && typeof input.setDraft === 'function') input.setDraft(prompt);
        } catch { /* the prompt can only be reported through the console here */ }
        return false;
      }
    }

    // --- lib/client/pages/home.js ---
    // Read-only view models shared by the three redesigned workspace pages.
    // Nothing here infers study time or completion: every value comes from the
    // existing plans and journal returned by the overview route.
    function allPlanLessons(plan) {
      return (plan?.stages || []).flatMap((stage) => stage.lessons.map((lesson) => ({ stage, lesson })));
    }

    function currentPlanLesson(plan) {
      return allPlanLessons(plan).find(({ lesson }) => lesson.status === 'todo') || null;
    }

    // Percent follows point coverage, matching lib/store.js progress(): a
    // lesson three points in must visibly move the ring, not sit at 0% until
    // the whole lesson is finished.
    function planProgress(plan) {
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

    function nextLearningPoint(lesson) {
      const learned = new Set(lesson?.learnedPoints || []);
      const points = lesson?.points || [];
      const index = points.findIndex((_, pointIndex) => !learned.has(pointIndex + 1));
      return { index, text: index >= 0 ? points[index] : '', learned, points, done: learned.size };
    }

    function lessonMark(subject) {
      if (subject === 'cs-core') return 'CS';
      return String(subject || 'ST').replace(/[^a-z0-9]/gi, '').slice(0, 4).toUpperCase() || 'ST';
    }

    function heroTitleParts(title) {
      const value = String(title || '');
      const match = value.match(/\s*与\s*|\s+和\s+/);
      if (!match) return { lead: value, rest: '', connector: '' };
      return { lead: value.slice(0, match.index), rest: value.slice(match.index + match[0].length), connector: '&' };
    }

    // Keep tiny numeric expressions such as "0 和 1" together when a card wraps.
    function keepNumberRuns(text) {
      return String(text ?? '').replace(/(\d)\s*([和与及或到至])\s*(\d)/g, '$1\u00a0$2\u00a0$3');
    }

    // Lesson outlines are written for the coach, not for a hero banner. Keep the
    // one-line goal and drop the full "内容:" syllabus, which the next-step list
    // already carries in detail.
    function lessonBrief(lesson) {
      const outline = String(lesson?.outline || '').replace(/\s+/g, ' ').trim();
      if (!outline) return '';
      const lead = outline.split(/\s*(?:内容|要点)\s*[:：]/)[0] || outline;
      return lead.replace(/^\s*(?:目标|Goal)\s*[:：]\s*/i, '').trim();
    }

    // Source strings are written by the coach as "Title — https://…" or just a
    // bare URL. Show a human label in the chip and keep the full URL for href and
    // the hover tooltip, so a long link never truncates into an unreadable blob.
    function sourceChip(source) {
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

    function isReviewCardDue(card, nowMs = Date.now()) {
      if (!card?.nextReviewAt) return false;
      if (typeof card.mastery === 'number' && card.mastery >= 1) return false;
      const due = Date.parse(card.nextReviewAt);
      return !Number.isNaN(due) && due <= nowMs;
    }

    function collectDueReview(plan, nowMs = Date.now()) {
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
    function homeConsolidation(data, plan, nowMs = Date.now()) {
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

    function LearningHome({ data, plans, t, onLecture, onLearnPoint, onNavigate, onSubject, onReviewLesson }) {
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

    // --- lib/client/pages/plan.js ---
    function LearningPlan({ data, plans, t, onSubject, onNavigate, onOpenLesson }) {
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

    // --- lib/client/pages/map.js ---
    function useKnowledge() {
      const [state, setState] = React.useState(() => (
        lastKnowledgeSurface.data && lastKnowledgeSurface.subject === lastOverviewSurface.subject
          ? { data: lastKnowledgeSurface.data, loading: false, error: null }
          : { data: null, loading: false, error: null }
      ));
      const request = React.useRef(0);
      const load = React.useCallback(async (subject, quiet = false) => {
        if (!subject) return;
        const serial = ++request.current;
        if (!quiet) {
          setState((old) => (
            old.data && lastKnowledgeSurface.subject === subject
              ? { ...old, loading: true, error: null }
              : { data: null, loading: true, error: null }
          ));
        }
        try {
          const response = await fetch(`${KNOWLEDGE_ROUTE}?subject=${encodeURIComponent(subject)}`, {
            headers: { accept: 'application/json' }, credentials: 'same-origin',
          });
          const body = await response.json();
          if (!response.ok || !body.ok) throw new Error(body.error || `${response.status}`);
          if (serial === request.current) {
            lastKnowledgeSurface.subject = subject;
            lastKnowledgeSurface.data = body;
            setState({ data: body, loading: false, error: null });
          }
        } catch (error) {
          if (serial === request.current) setState((old) => ({ ...old, loading: false, error: error.message || String(error) }));
        }
      }, []);
      return { ...state, load };
    }

    function KnowledgeMap({ data, overview, t, onProbe, onOpenLesson, onReviewPoint, dueOnly = false, onToggleDueOnly }) {
      const [selectedId, setSelectedId] = React.useState(null);
      const [statusFilter, setStatusFilter] = React.useState(() => (dueOnly ? 'due' : 'all'));
      const [searchQuery, setSearchQuery] = React.useState('');
      const [inspectorOpen, setInspectorOpen] = React.useState(true);
      const [collapsedStages, setCollapsedStages] = React.useState(() => new Set());
      const selectedRef = React.useRef(null);
      const canvasRef = React.useRef(null);
      React.useEffect(() => {
        setStatusFilter((current) => (dueOnly ? 'due' : (current === 'due' ? 'all' : current)));
      }, [dueOnly]);
      const effectiveFilter = dueOnly ? 'due' : statusFilter;
      const setFilter = (next) => {
        setStatusFilter(next);
        if (next === 'due' && !dueOnly && onToggleDueOnly) onToggleDueOnly();
        if (next !== 'due' && dueOnly && onToggleDueOnly) onToggleDueOnly();
      };
      const toggleStageCollapse = (stageId) => {
        setCollapsedStages((old) => {
          const next = new Set(old);
          if (next.has(stageId)) next.delete(stageId);
          else next.add(stageId);
          return next;
        });
      };
      const graph = data?.graph;
      const byId = React.useMemo(() => new Map((graph?.nodes || []).map((node) => [node.id, node])), [graph]);
      const overviewReviews = React.useMemo(() => {
        const map = new Map();
        for (const stage of overview?.plan?.stages || []) {
          for (const lesson of stage.lessons || []) {
            if (lesson?.review) map.set(lesson.id, lesson.review);
          }
        }
        return map;
      }, [overview?.plan]);
      const reviewInfo = React.useMemo(() => {
        const all = new Map();
        const due = new Map();
        const nowMs = Date.now();
        for (const node of graph?.nodes || []) {
          if (node.type !== 'point') continue;
          const card = node.review || overviewReviews.get(node.lessonId)?.[String(node.index)] || null;
          if (!card) continue;
          all.set(node.id, card);
          if (isReviewCardDue(card, nowMs)) {
            const dueMs = Date.parse(card.nextReviewAt);
            due.set(node.id, {
              card,
              overdueDays: Math.max(0, Math.floor((nowMs - dueMs) / 86400000)),
            });
          }
        }
        return { all, due };
      }, [graph, overviewReviews]);
      const dueMap = reviewInfo.due;
      const pointReviews = reviewInfo.all;
      const normalizedQuery = searchQuery.trim().toLowerCase();
      const filterCounts = React.useMemo(() => {
        const counts = { all: 0, todo: 0, learned: 0, verified: 0, due: 0 };
        for (const node of graph?.nodes || []) {
          if (node.type !== 'point') continue;
          counts.all += 1;
          if (node.status === 'todo') counts.todo += 1;
          else if (node.status === 'learned') counts.learned += 1;
          else if (node.status === 'verified') counts.verified += 1;
          if (dueMap.has(node.id) || node.status === 'needs-work') counts.due += 1;
        }
        return counts;
      }, [graph, dueMap]);
      const pointMatchesFilter = React.useCallback((lesson, pointIndex) => {
        const nodeId = `point:${lesson.id}:${pointIndex + 1}`;
        const node = byId.get(nodeId);
        const status = node?.status || (lesson.learnedPoints?.includes(pointIndex + 1) ? 'learned' : 'todo');
        if (effectiveFilter === 'due' && !dueMap.has(nodeId) && status !== 'needs-work') return false;
        if (effectiveFilter === 'todo' && status !== 'todo') return false;
        if (effectiveFilter === 'learned' && status !== 'learned') return false;
        if (effectiveFilter === 'verified' && status !== 'verified') return false;
        if (normalizedQuery) {
          const text = String(lesson.points?.[pointIndex] || '').toLowerCase();
          const lessonTitleText = String(lesson.title || '').toLowerCase();
          if (!text.includes(normalizedQuery) && !lessonTitleText.includes(normalizedQuery)) return false;
        }
        return true;
      }, [byId, dueMap, effectiveFilter, normalizedQuery]);
      const visibleStages = React.useMemo(() => {
        const stages = overview?.plan?.stages || [];
        if (effectiveFilter === 'all' && !normalizedQuery) return stages;
        const filtered = [];
        for (const stage of stages) {
          const lessons = [];
          for (const lesson of stage.lessons || []) {
            const matchedIndices = [];
            (lesson.points || []).forEach((_, pointIndex) => {
              if (pointMatchesFilter(lesson, pointIndex)) matchedIndices.push(pointIndex);
            });
            if (matchedIndices.length > 0) lessons.push({ ...lesson, _dueIndices: matchedIndices });
            else if (lesson.points.length === 0 && effectiveFilter === 'all' && (!normalizedQuery || String(lesson.title || '').toLowerCase().includes(normalizedQuery))) {
              lessons.push(lesson);
            }
          }
          if (lessons.length > 0) filtered.push({ ...stage, lessons });
        }
        return filtered;
      }, [overview?.plan?.stages, effectiveFilter, normalizedQuery, pointMatchesFilter]);
      const fallback = React.useMemo(() => {
        if (!graph) return null;
        const currentId = overview?.current?.lesson?.id;
        const points = graph.nodes.filter((node) => node.type === 'point');
        if (effectiveFilter === 'due') {
          return points.find((node) => (dueMap.has(node.id) || node.status === 'needs-work') && node.lessonId === currentId)
            || points.find((node) => dueMap.has(node.id) || node.status === 'needs-work')
            || null;
        }
        return points.find((node) => node.lessonId === currentId && node.status === 'todo')
          || points.find((node) => node.lessonId === currentId)
          || points.find((node) => node.status === 'todo')
          || points[0]
          || null;
      }, [graph, overview?.current?.lesson?.id, effectiveFilter, dueMap]);
      const picked = selectedId ? byId.get(selectedId) : null;
      const pickedVisible = picked && (effectiveFilter === 'all' && !normalizedQuery ? true : (
        picked.type === 'point'
          ? visibleStages.some((stage) => stage.lessons.some((lesson) => lesson.id === picked.lessonId && (!Array.isArray(lesson._dueIndices) || lesson._dueIndices.includes(picked.index - 1))))
          : visibleStages.some((stage) => stage.lessons.some((lesson) => `lesson:${lesson.id}` === picked.id))
      ));
      const selected = pickedVisible ? picked : fallback;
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
        learned: t('mapStatusLearned'), verified: t('mapStatusVerified'), 'needs-work': t('mapNeedsWork'), todo: t('todo'),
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
      const selectedReview = selected?.type === 'point' ? pointReviews.get(selected.id) || null : null;
      const selectedDue = selected?.type === 'point' ? dueMap.get(selected.id) || null : null;
      const selectedMastery = selectedReview?.mastery == null ? null : Math.max(0, Math.min(100, Math.round(selectedReview.mastery * 100)));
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
              dueMap.size ? stat(t('mapDueReview'), dueMap.size, 'warn') : null,
            ),
            h('div', { className: 'dlc-mapFilterBar' },
              h('div', { className: 'dlc-mapFilterPills', role: 'group', 'aria-label': t('mapFilterDueOnly') },
                ...[
                  { id: 'all', label: t('mapFilterAll'), count: filterCounts.all },
                  { id: 'todo', label: t('mapFilterTodo'), count: filterCounts.todo },
                  { id: 'learned', label: t('mapFilterLearned'), count: filterCounts.learned },
                  { id: 'verified', label: t('mapFilterVerified'), count: filterCounts.verified },
                  { id: 'due', label: t('mapFilterNeeds'), count: filterCounts.due },
                ].map((pill) => h('button', {
                  key: pill.id,
                  type: 'button',
                  className: `dlc-mapFilterBtn ${effectiveFilter === pill.id ? 'is-active' : ''}`,
                  'aria-pressed': effectiveFilter === pill.id,
                  onClick: () => setFilter(pill.id),
                },
                  h('span', null, pill.label),
                  h('em', null, String(pill.count)),
                )),
              ),
              h('div', { className: 'dlc-mapToolbarTools' },
                h('label', { className: 'dlc-mapSearch' },
                  h(Icon, { name: 'search', size: 14 }),
                  h('input', {
                    type: 'search',
                    value: searchQuery,
                    placeholder: t('mapSearchPlaceholder'),
                    'aria-label': t('mapSearchPlaceholder'),
                    onChange: (event) => setSearchQuery(event.target.value),
                  }),
                ),
                h('button', {
                  type: 'button',
                  className: `dlc-mapInspectorToggle${inspectorOpen ? ' is-open' : ''}`,
                  'aria-pressed': inspectorOpen,
                  onClick: () => setInspectorOpen((open) => !open),
                }, h(Icon, { name: 'sidebar', size: 14 }), h('span', null, inspectorOpen ? t('mapInspectorHide') : t('mapInspectorShow'))),
              ),
            ),
            h('div', { className: 'dlc-mapLegend', role: 'note', 'aria-label': t('mapLegendLabel') },
              h('span', { className: 'dlc-mapLegendLabel' }, t('mapLegendLabel')),
              h('span', { className: 'dlc-mapLegendItem' }, h('i', { className: 'is-learned' }), t('mapLegendLearned')),
              h('span', { className: 'dlc-mapLegendItem' }, h('i', { className: 'is-verified' }), t('mapLegendVerified')),
              h('span', { className: 'dlc-mapLegendItem' }, h('i', { className: 'is-due' }), t('mapLegendDue')),
              h('span', { className: 'dlc-mapLegendItem' }, h('i', { className: 'is-todo' }), t('mapLegendTodo')),
              h('p', { className: 'dlc-mapLegendNote' }, t('mapLegendNote')),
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
        h('div', { className: `dlc-mapBody${inspectorOpen ? '' : ' is-inspector-hidden'}` },
          h('div', { className: 'dlc-mapCanvas', ref: canvasRef },
            (effectiveFilter !== 'all' || normalizedQuery) && visibleStages.length === 0
              ? h('div', { className: 'dlc-mapFilterEmpty' },
                h('p', null, t('reviewNone')),
                h('button', {
                  className: 'dlc-button dlc-secondary',
                  type: 'button',
                  onClick: () => { setSearchQuery(''); setFilter('all'); },
                }, t('mapShowAllNodes')),
              )
              : visibleStages.map((stage, stageIndex) => {
                const done = stage.lessons.filter((lesson) => lesson.status === 'done').length;
                const collapsed = collapsedStages.has(stage.id);
                return h('section', { className: `dlc-mapStage${collapsed ? ' is-collapsed' : ''}`, key: stage.id },
                  h('button', {
                    type: 'button',
                    className: 'dlc-mapStageHead dlc-mapStageToggle',
                    onClick: () => toggleStageCollapse(stage.id),
                    'aria-expanded': collapsed ? 'false' : 'true',
                    title: t('mapStageToggle'),
                  },
                    h('span', null, `${String(stageIndex + 1).padStart(2, '0')}`),
                    h('div', null, h('strong', null, stage.title), h('small', null, t('lessonCount', { done, total: stage.lessons.length }))),
                    h(Icon, { name: 'chevron', size: 14, className: 'dlc-mapStageChev' }),
                  ),
                  !collapsed ? h('div', { className: 'dlc-mapStageBody' }, ...stage.lessons.map((lesson) => {
                    const lessonNode = byId.get(`lesson:${lesson.id}`);
                    const pointIndices = Array.isArray(lesson._dueIndices)
                      ? lesson._dueIndices
                      : lesson.points.map((_, pointIndex) => pointIndex);
                    return h('article', { className: `dlc-mapLesson is-${lesson.status}`, key: lesson.id },
                      h('button', {
                        className: `dlc-mapLessonHead ${selected?.id === lessonNode?.id ? 'is-selected' : ''}`,
                        type: 'button', onClick: () => { setSelectedId(lessonNode?.id); setInspectorOpen(true); },
                      },
                        h('span', { className: 'dlc-lessonId' }, lesson.id),
                        h('span', { className: `dlc-lessonStatus is-${lesson.status}` }, t(lesson.status)),
                        h('strong', null, lesson.title),
                      ),
                      lesson.points.length === 0 ? h('button', {
                        className: 'dlc-mapNoPoints', type: 'button', onClick: () => { setSelectedId(lessonNode?.id); setInspectorOpen(true); },
                      }, t('mapNoPoints'))
                        : h('div', { className: 'dlc-mapPoints' }, ...pointIndices.map((pointIndex) => {
                          const point = lesson.points[pointIndex];
                          const node = byId.get(`point:${lesson.id}:${pointIndex + 1}`);
                          const status = node?.status || (lesson.learnedPoints.includes(pointIndex + 1) ? 'learned' : 'todo');
                          const dueInfo = node ? dueMap.get(node.id) : null;
                          return h('button', {
                            className: `dlc-mapPoint is-${status} ${dueInfo ? 'is-due' : ''} ${selected?.id === node?.id ? 'is-selected' : ''}`,
                            type: 'button', key: pointIndex, ref: selected?.id === node?.id ? selectedRef : null,
                            onClick: () => { setSelectedId(node?.id); setInspectorOpen(true); }, title: point,
                          },
                            h('span', { className: 'dlc-pointDot' }, status === 'todo' ? pointIndex + 1 : h(Icon, { name: status === 'needs-work' ? 'clock' : 'check', size: 11 })),
                            h('span', { className: 'dlc-mapPointLabel' }, point),
                            dueInfo ? h('span', { className: 'dlc-mapPointFlag is-due' }, dueInfo.overdueDays > 0 ? t('reviewOverdue', { d: dueInfo.overdueDays }) : t('reviewDueToday'))
                              : status === 'needs-work' ? h('span', { className: 'dlc-mapPointFlag' }, statusText[status]) : null,
                          );
                        })),
                    );
                  })) : null,
                );
              }),
          ),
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
                selected.type === 'point' ? h('div', { className: 'dlc-mapReview' },
                  h('div', { className: 'dlc-mapReviewHead' },
                    h('strong', null, t('mapDueReview')),
                    selectedDue ? h('span', { className: `dlc-reviewDue ${selectedDue.overdueDays > 0 ? 'is-overdue' : ''}` },
                      selectedDue.overdueDays > 0 ? t('reviewOverdue', { d: selectedDue.overdueDays }) : t('reviewDueToday')) : null,
                  ),
                  selectedReview ? h(React.Fragment, null,
                    h('span', null, selectedMastery == null
                      ? t('reviewMastery', { m: '—' })
                      : t('reviewMasteryShort', { m: selectedMastery })),
                    h('span', null, t('reviewTimes', { n: selectedReview.reviewCount ?? 0 })),
                    h('span', null, t('reviewNext', { at: formatTime(selectedReview.nextReviewAt) })),
                  ) : h('span', { className: 'dlc-muted' }, t('reviewNone')),
                ) : null,
                h('div', { className: 'dlc-mapEvidence' },
                  h('strong', null, t('mapEvidence')),
                  evidence?.verify ? h('span', { className: evidence.verify.pass ? 'is-ok' : 'is-error' },
                    t('mapVerifyEvidence', { result: evidence.verify.pass ? t('mapPassed') : t('mapFailed') }) + ` · ${formatTime(evidence.verify.at)}`) : null,
                  evidence?.selfTest ? h('span', { className: evidence.selfTest.pass ? 'is-ok' : 'is-error' },
                    t('mapSelfTestEvidence', { result: evidence.selfTest.pass ? t('mapPassed') : t('mapFailed') }) + ` · ${formatTime(evidence.selfTest.at)}`) : null,
                  !evidence?.verify && !evidence?.selfTest ? h('span', { className: 'dlc-muted' }, t('mapNoEvidence')) : null,
                  evidence?.staleVerify ? h('span', { className: 'is-warn' }, t('mapStaleEvidence')) : null,
                ),
                selected.type === 'lesson' && Array.isArray(selected.prerequisites) && selected.prerequisites.length > 0
                  ? h('div', { className: 'dlc-mapPrereq' },
                    h('strong', null, t('mapPrereqTitle')),
                    selected.blocked ? h('p', { className: 'is-warn' }, t('mapBlocked')) : h('p', { className: 'is-ok' }, t('mapPrereqOk')),
                    h('ul', null, ...selected.prerequisites.map((ref) => h('li', { key: ref.id, className: ref.satisfied ? 'is-ok' : 'is-warn' },
                      (
                        ref.external
                          ? `${ref.id} · ${t('mapPrereqExternal')}`
                          : `${ref.nodeLabel}${ref.missingPoints ? ` · ${t('mapPrereqPoints', { list: ref.missingPoints })}` : ''}`
                      ),
                      ref.satisfied ? ' ✓' : ' ✗'))),
                  )
                  : null,
                selectedDue && typeof onReviewPoint === 'function' ? h('button', {
                  className: 'dlc-button dlc-primary dlc-mapGo',
                  type: 'button',
                  onClick: () => onReviewPoint({
                    lessonId: selected.lessonId,
                    lessonTitle: selected.lessonTitle,
                    point: selected.index,
                    pointLabel: selected.label,
                  }),
                }, h(Icon, { name: 'arrow', size: 15 }), t('mapDueReview')) : null,
                h('button', { className: 'dlc-button dlc-secondary dlc-mapGo', type: 'button', onClick: () => onOpenLesson(selected.lessonId) },
                  h(Icon, { name: 'arrow', size: 15 }), t('mapGoLesson')),
              ),
          ),
        ),
        h('p', { className: 'dlc-mapHint' }, t('mapHint')),
      );
    }

    // --- lib/client/pages/notes.js ---
    function logTitle(entry, t) {
      if (entry.event === 'lesson_progress') return t('pointLearned');
      if (entry.event === 'probe') return t('baseline');
      return t(entry.event === 'mistake' || entry.kind === 'mistake' ? 'mistake' : (entry.kind || entry.event || 'logFallback'));
    }

    function logText(entry, t) {
      return entry.text || entry.summary || entry.covered || logTitle(entry, t);
    }

    function richLogText(value) {
      return String(value || '').split(/(`[^`\n]+`)/g).filter(Boolean).map((part, index) =>
        part.startsWith('`') && part.endsWith('`')
          ? h('code', { key: index }, part.slice(1, -1))
          : h(React.Fragment, { key: index }, part));
    }

    function LearningNotes({ data, t, onContinue, onNavigate, onRefresh }) {
      const plan = data.plan;
      const current = data.current?.lesson;
      const baseline = plan.goal?.baseline || {};
      const gaps = baseline.gaps || [];
      const held = baseline.held || [];
      // Baseline gaps also list lessons that have not been taught yet. Only the
      // first two are current review topics; the rest belong to the plan.
      const reviewGaps = gaps.slice(0, 2);
      const next = nextLearningPoint(current);
      const currentPoint = current && next.index >= 0 ? next.index + 1 : null;
      const principleTitle = String(t('principleTitle') || '');
      const principleComma = principleTitle.search(/[，,]/);
      const [captureExpanded, setCaptureExpanded] = React.useState(false);
      const [captureKind, setCaptureKind] = React.useState('note');
      const [captureText, setCaptureText] = React.useState('');
      const [captureBusy, setCaptureBusy] = React.useState(false);
      const [captureNotice, setCaptureNotice] = React.useState('');
      const [captureError, setCaptureError] = React.useState('');
      const [mistakeFilter, setMistakeFilter] = React.useState('all');
      const [expandAllEvidence, setExpandAllEvidence] = React.useState(false);
      const [journalLimit, setJournalLimit] = React.useState(6);
      const captureInputRef = React.useRef(null);
      const captureBarRef = React.useRef(null);
      const expandCapture = () => {
        if (captureExpanded) return;
        setCaptureExpanded(true);
        setTimeout(() => captureInputRef.current?.focus(), 40);
      };
      const collapseCapture = () => {
        setCaptureExpanded(false);
        setTimeout(() => captureBarRef.current?.focus(), 40);
      };
      const submitCapture = async (event) => {
        if (event && event.preventDefault) event.preventDefault();
        const text = captureText.trim();
        if (!text) { setCaptureError(t('quickLogEmpty')); return; }
        if (captureBusy) return;
        setCaptureBusy(true);
        setCaptureError('');
        setCaptureNotice('');
        try {
          const response = await fetch(PANEL_LOG_ROUTE, {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'content-type': 'application/json', accept: 'application/json' },
            body: JSON.stringify({
              subject: data.subject,
              kind: captureKind,
              text,
              ...(current?.id ? { lessonId: current.id } : {}),
              ...(captureKind === 'mistake' && currentPoint ? { points: [currentPoint] } : {}),
            }),
          });
          const body = await response.json().catch(() => ({}));
          if (!response.ok || !body.ok) throw new Error(body.error || `${response.status}`);
          setCaptureText('');
          setCaptureNotice(t('quickLogSaved'));
          if (onRefresh) await onRefresh();
        } catch (failure) {
          setCaptureError(failure?.message || String(failure));
        } finally {
          setCaptureBusy(false);
        }
      };
      const journal = data.journal || data.recent || [];
      const allMistakes = (Array.isArray(data.mistakes)
        ? data.mistakes
        : journal.filter((entry) => entry.event === 'mistake' || entry.kind === 'mistake')).slice().reverse();
      const mistakeTypesPresent = Array.from(new Set(allMistakes.map((item) => item.errorType).filter(Boolean)));
      const mistakes = mistakeFilter === 'all'
        ? allMistakes
        : allMistakes.filter((item) => item.errorType === mistakeFilter);
      const allNotes = journal.filter((entry) => entry.event !== 'mistake' && entry.kind !== 'mistake' && (entry.text || entry.summary || entry.covered)).slice().reverse();
      const notes = allNotes.slice(0, journalLimit);
      const mistakeTypeLabel = (type) => t({
        concept: 'errorTypeConcept', method: 'errorTypeMethod', practice: 'errorTypePractice',
        attention: 'errorTypeAttention', environment: 'errorTypeEnvironment',
      }[type] || 'mistake');
      return h('div', { className: 'dlc-page dlc-notesPage' },
        h('section', { className: 'dlc-pageHeading dlc-notesHeading' },
          h('div', null, h('div', { className: 'dlc-overline' }, `REVIEW & NOTES / ${lessonMark(data.subject)}`),
            h('h1', null, t('notesNav')), h('p', null, t('notesIntro'))),
          h('aside', { className: 'dlc-notesCurrent' }, h('span', null, t('currentLearning')),
            h('strong', null, current ? `${current.id} · ${current.title}` : t('completedRoute')),
            current ? h('p', null, t('pointsCompleted', { done: next.done, total: next.points.length })) : null,
            h('button', { className: 'dlc-inlineLink', type: 'button', onClick: () => onNavigate('panel') }, current ? t('viewCurrent') : t('homeNav'), h(Icon, { name: 'arrow', size: 12 }))),
        ),
        h('section', {
          className: `dlc-quickLog${captureExpanded ? ' is-expanded' : ' is-collapsed'}`,
          'aria-labelledby': 'dlc-quicklog-title',
          onKeyDown: (event) => {
            if (captureExpanded && event.key === 'Escape') {
              event.preventDefault();
              collapseCapture();
            }
          },
        },
          h('div', {
            ref: captureBarRef,
            className: 'dlc-quickLogBar',
            onClick: expandCapture,
            role: captureExpanded ? undefined : 'button',
            tabIndex: captureExpanded ? undefined : 0,
            'aria-expanded': captureExpanded ? 'true' : 'false',
            'aria-controls': 'dlc-quickLogDrawer',
            onKeyDown: captureExpanded ? undefined : (event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                expandCapture();
              }
            },
          },
            h('span', { className: 'dlc-quickLogPlus', 'aria-hidden': true }, h(Icon, { name: 'plus', size: 14 })),
            !captureExpanded
              ? h('span', { className: 'dlc-quickLogBarPrompt' }, t('quickLogExpandPlaceholder'))
              : h('strong', { id: 'dlc-quicklog-title', className: 'dlc-quickLogBarTitle' }, t('noteRecordingTitle')),
            captureExpanded
              ? h('button', {
                type: 'button',
                className: 'dlc-ghostButton dlc-quickLogCollapse',
                onClick: (event) => { event.stopPropagation(); collapseCapture(); },
              }, t('quickLogCollapse'))
              : h('span', { className: 'dlc-quickLogBarPill' }, `${t('quickLogNote')} / ${t('quickLogMistake')}`),
          ),
          h('div', { className: 'dlc-quickLogDrawer', id: 'dlc-quickLogDrawer', 'aria-hidden': captureExpanded ? 'false' : 'true' },
            h('div', { className: 'dlc-quickLogDrawerInner' },
              h('aside', { className: 'dlc-recordHint', role: 'note' },
                h(Icon, { name: 'help', size: 15 }),
                h('div', null, h('strong', { id: captureExpanded ? undefined : 'dlc-quicklog-title' }, t('noteRecordingTitle')), h('p', null, t('noteRecordingHint'))),
              ),
              h('form', { className: 'dlc-quickLogForm', onSubmit: submitCapture },
                h('div', { className: 'dlc-quickLogTop' },
                  h('div', { className: 'dlc-quickLogKinds', role: 'group', 'aria-label': t('quickLogTitle') },
                    h('button', { type: 'button', className: captureKind === 'note' ? 'is-active' : '', 'aria-pressed': captureKind === 'note', onClick: () => setCaptureKind('note') }, t('quickLogNote')),
                    h('button', { type: 'button', className: captureKind === 'mistake' ? 'is-active' : '', 'aria-pressed': captureKind === 'mistake', onClick: () => setCaptureKind('mistake') }, t('quickLogMistake')),
                  ),
                  h('span', { className: 'dlc-quickLogMeta' },
                    current
                      ? t(currentPoint ? 'quickLogCurrent' : 'quickLogLessonOnly', { lesson: current.id, index: String(currentPoint ?? '') })
                      : t('quickLogNoLesson')),
                ),
                h('textarea', {
                  ref: captureInputRef,
                  className: 'dlc-quickLogInput', rows: 3, value: captureText,
                  placeholder: t('quickLogPlaceholder'), 'aria-label': t('quickLogPlaceholder'),
                  maxLength: 4000, disabled: captureBusy,
                  onChange: (event) => { setCaptureText(event.target.value); if (captureError) setCaptureError(''); if (captureNotice) setCaptureNotice(''); },
                }),
                h('div', { className: 'dlc-quickLogActions' },
                  h('button', { className: 'dlc-button dlc-primary', type: 'submit', disabled: captureBusy }, captureBusy ? t('quickLogSaving') : t('quickLogSubmit')),
                  captureNotice ? h('p', { className: 'dlc-quickLogNotice', role: 'status' }, captureNotice) : null,
                  captureError ? h('p', { className: 'dlc-quickLogError', role: 'alert' }, t('quickLogFailed', { error: captureError })) : null,
                ),
              ),
            ),
          ),
        ),
        h('div', { className: 'dlc-notesFocus' },
          h('section', { className: 'dlc-reviewSection', 'aria-labelledby': 'dlc-review-title' },
            h('div', { className: 'dlc-sectionHeading' }, h('h2', { id: 'dlc-review-title' }, t('mapNeedsWork')), h('span', null, h('em', null, t('reviewTopics', { count: reviewGaps.length })), ` · ${t('relatedCurrent')}`)),
            (reviewGaps.length || held.length)
              ? h('div', { className: `dlc-reviewGroups ${reviewGaps.length && held.length ? '' : 'is-single'}` },
                reviewGaps.length ? h('div', { className: 'dlc-reviewGroup' },
                  h('div', { className: 'dlc-reviewGroupHead' }, h('small', null, t('gapLabel')), h('span', null, reviewGaps.length)),
                  h('ul', { className: 'dlc-reviewListItems' },
                    ...reviewGaps.map((gap, index) => h('li', { className: 'dlc-reviewGapCard', key: `gap-${index}-${gap}` },
                      h('span', { className: 'dlc-reviewNumber' }, String(index + 1).padStart(2, '0')),
                      h('p', null, gap),
                    )),
                  ),
                ) : null,
                held.length ? h('div', { className: 'dlc-reviewGroup is-held' },
                  h('div', { className: 'dlc-reviewGroupHead' }, h('small', null, t('anchorLabel')), h('span', null, held.length)),
                  h('ul', { className: 'dlc-reviewListItems' },
                    ...held.map((anchor, index) => h('li', { className: 'dlc-reviewAnchorCard', key: `held-${index}-${anchor}` },
                      h('span', { className: 'dlc-reviewNumber' }, String(index + 1).padStart(2, '0')),
                      h('p', null, anchor),
                    )),
                  ),
                ) : null,
              )
              : h('p', { className: 'dlc-emptyCopy' }, t('noReview'))),
          h('aside', { className: 'dlc-principle' },
            h('span', { className: 'dlc-principleLabel' }, 'ONE RULE TO KEEP'),
            h('h2', null, principleComma >= 0
              ? h(React.Fragment, null, principleTitle.slice(0, principleComma + 1), h('br', null), principleTitle.slice(principleComma + 1).trim())
              : principleTitle),
            h('p', null, baseline.summary || t('principleIntro')),
            h('div', { className: 'dlc-principleRule' }, h('span', null, t('currentLearning')), h('strong', null, current?.id || t('completedRoute'))),
            h('div', { className: 'dlc-principleRule' }, h('span', null, t('planRhythm')), h('strong', null, plan.goal?.timeBudget || '—')),
            h('div', { className: 'dlc-principleNext' }, h('small', null, t('currentPoint')), h('strong', null, next.text || t('noNextPoint')),
              current ? h('button', { className: 'dlc-inlineLink', type: 'button', onClick: onContinue }, t('returnLesson'), h(Icon, { name: 'arrow', size: 12 })) : null)),
        ),
        h('div', { className: 'dlc-noteRecords' },
          h('section', { 'aria-labelledby': 'dlc-mistakes-title' },
            h('div', { className: 'dlc-sectionHeading' },
              h('h2', { id: 'dlc-mistakes-title' }, t('mistakeArchive')),
              h('div', { className: 'dlc-mistakeHeadTools' },
                h('span', null, t('mistakeCount', { count: mistakes.length })),
                allMistakes.some((entry) => entry.evidence && (entry.evidence.error || entry.evidence.answer || entry.evidence.reference))
                  ? h('button', {
                    type: 'button',
                    className: 'dlc-inlineLink',
                    onClick: () => setExpandAllEvidence((old) => !old),
                  }, expandAllEvidence ? t('mistakeCollapseAll') : t('mistakeExpandAll'))
                  : null,
              ),
            ),
            mistakeTypesPresent.length > 0 ? h('div', { className: 'dlc-mistakeFilters', role: 'group', 'aria-label': t('mistakeArchive') },
              h('button', { type: 'button', className: mistakeFilter === 'all' ? 'is-active' : '', onClick: () => setMistakeFilter('all') }, t('mistakeFilterAll')),
              ...mistakeTypesPresent.map((type) => h('button', {
                key: type,
                type: 'button',
                className: mistakeFilter === type ? 'is-active' : '',
                onClick: () => setMistakeFilter(type),
              }, mistakeTypeLabel(type))),
            ) : null,
            mistakes.length ? mistakes.map((entry, index) => h('article', { className: 'dlc-mistake', key: `${entry.ts}-${index}` },
              h('div', { className: 'dlc-entryMeta' }, h('i', null), h('time', { dateTime: entry.ts }, shortDate(entry.ts)), entry.lessonId ? h('b', null, entry.lessonId) : null, h('span', null, t('mistake')),
                entry.errorType ? h('span', { className: 'dlc-errorTag' }, mistakeTypeLabel(entry.errorType)) : null,
                Array.isArray(entry.points) && entry.points.length > 0 ? h('span', { className: 'dlc-mistakePoints' }, t('mistakePoints', { list: entry.points.join(',') })) : null),
              h('h3', null, entry.lessonId ? lessonTitle(plan, entry.lessonId) : t('mistake')),
              h('p', null, richLogText(logText(entry, t))),
              entry.evidence && (entry.evidence.error || entry.evidence.answer || entry.evidence.reference)
                ? h('details', { className: 'dlc-mistakeEvidence', open: expandAllEvidence || undefined, key: `${entry.ts}-${index}-${expandAllEvidence ? 'open' : 'auto'}` },
                  h('summary', null, t('mistakeEvidence')),
                  entry.evidence.error ? h('p', null, h('strong', null, '│ 错因 '), entry.evidence.error) : null,
                  entry.evidence.answer ? h('p', null, h('strong', null, '│ 错误答 '), entry.evidence.answer) : null,
                  entry.evidence.reference ? h('p', null, h('strong', null, `│ ${t('mistakeReference')} `), entry.evidence.reference) : null)
                : null)) : h('p', { className: 'dlc-emptyCopy' }, t('noMistakes'))),
          h('section', { 'aria-labelledby': 'dlc-journal-title' },
            h('div', { className: 'dlc-sectionHeading' }, h('h2', { id: 'dlc-journal-title' }, t('recentNotes')), h('span', null, `${lessonMark(data.subject)} · ${t('chronological')}`)),
            h('div', { className: 'dlc-journal' },
              notes.length ? notes.map((entry, index) => h('article', { className: 'dlc-journalEntry', key: `${entry.ts}-${index}` },
                h('time', { className: 'dlc-journalDate', dateTime: entry.ts }, shortDate(entry.ts, true)),
                h('span', { className: 'dlc-journalMark' }, h('i', null)),
                h('div', null, h('h3', null, logTitle(entry, t)), h('p', null, richLogText(logText(entry, t))), entry.lessonId ? h('span', { className: 'dlc-journalTag' }, `${entry.lessonId} · ${t('originalRecord')}`) : null))) : h('p', { className: 'dlc-emptyCopy' }, t('noJournal')),
              allNotes.length > notes.length ? h('div', { className: 'dlc-journalMore' },
                h('button', {
                  type: 'button',
                  className: 'dlc-ghostButton',
                  onClick: () => setJournalLimit((limit) => limit + 6),
                }, t('journalLoadMore', { count: allNotes.length - notes.length })),
              ) : null,
            )),
        ),
        h('footer', { className: 'dlc-workspaceFooter' }, h('span', null, t('localRecords')), h('span', null, `${data.subject} · ${t('readOnly')}`)),
      );
    }

    // --- lib/client/pages/materials.js ---
    const MATERIAL_UI_ACCEPT = '.md,.markdown,.docx,.pdf';
    const MATERIAL_UI_FORMAT = { markdown: 'Markdown', docx: 'DOCX', pdf: 'PDF' };

    function materialUiError(error, fallback) {
      const detail = error instanceof Error ? error.message : String(error || '');
      return detail ? `${fallback}：${detail}` : fallback;
    }

    function materialUiBytes(size) {
      const value = Number(size);
      if (!Number.isFinite(value) || value <= 0) return '';
      if (value >= 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(value >= 10 * 1024 * 1024 ? 0 : 1)} MB`;
      if (value >= 1024) return `${Math.max(1, Math.round(value / 1024))} KB`;
      return `${Math.round(value)} B`;
    }

    function materialUiMeta(material, t) {
      const bits = [MATERIAL_UI_FORMAT[material.format] || material.format || ''];
      if (Number.isFinite(Number(material.unitCount))) bits.push(t('materialsUnitTotal', { count: material.unitCount }));
      if (material.format === 'pdf' && Number.isFinite(Number(material.pageCount))) bits.push(t('materialsPageTotal', { count: material.pageCount }));
      const bytes = materialUiBytes(material.size);
      if (bytes) bits.push(bytes);
      return bits.filter(Boolean).join(' · ');
    }

    function materialUiChapters(outline) {
      const entries = Array.isArray(outline) ? outline : [];
      return entries.filter((entry) => (
        entry
        && entry.kind === 'heading'
        && entry.available !== false
        && Number.isInteger(entry.from)
        && Number.isInteger(entry.to)
        && entry.from <= entry.to
      ));
    }

    function materialUiNumber(value) {
      if (value === '' || value === null || value === undefined) return null;
      const number = Number(value);
      return Number.isInteger(number) ? number : Number.NaN;
    }

    function materialUiBuildSelection(materials, chosen, t) {
      const items = [];
      for (const material of materials) {
        const range = chosen[material.id];
        if (!range) continue;
        if (material.format === 'pdf') {
          let from = materialUiNumber(range.pageFrom);
          let to = materialUiNumber(range.pageTo);
          if (Number.isNaN(from) || Number.isNaN(to)) throw new Error(t('materialsRangeInvalid'));
          if ((from !== null && from < 1) || (to !== null && to < 1)) throw new Error(t('materialsRangeInvalid'));
          if (Number.isFinite(Number(material.pageCount))) {
            if (from !== null && from > material.pageCount) throw new Error(t('materialsRangeInvalid'));
            if (to !== null && to > material.pageCount) throw new Error(t('materialsRangeInvalid'));
          }
          if (from !== null && to !== null && from > to) throw new Error(t('materialsRangeInvalid'));
          const item = { materialId: material.id };
          if (from !== null) item.pageFrom = from;
          if (to !== null) item.pageTo = to;
          items.push(item);
          continue;
        }
        if (range.unitMode === 'chapter') {
          const parts = String(range.chapterKey || '').split(':').map(Number);
          if (parts.length !== 2 || !Number.isInteger(parts[0]) || !Number.isInteger(parts[1]) || parts[0] > parts[1]) {
            throw new Error(t('materialsRangeInvalid'));
          }
          items.push({ materialId: material.id, from: parts[0], to: parts[1] });
          continue;
        }
        if (range.unitMode === 'custom') {
          const from = materialUiNumber(range.unitFrom);
          const to = materialUiNumber(range.unitTo);
          if (Number.isNaN(from) || Number.isNaN(to)) throw new Error(t('materialsRangeInvalid'));
          if (from === null && to === null) {
            items.push({ materialId: material.id });
            continue;
          }
          if (from === null || to === null || from < 1 || to < 1 || from > to) throw new Error(t('materialsRangeInvalid'));
          if (Number.isFinite(Number(material.unitCount)) && to > material.unitCount) throw new Error(t('materialsRangeInvalid'));
          items.push({ materialId: material.id, from: from - 1, to: to - 1 });
          continue;
        }
        items.push({ materialId: material.id });
      }
      if (!items.length) throw new Error(t('materialsSelectFirst'));
      return { items };
    }

    function materialUiDefaultRange() {
      return { pageFrom: '', pageTo: '', unitMode: 'all', chapterKey: '', unitFrom: '', unitTo: '' };
    }

    function materialFileToBase64(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = typeof reader.result === 'string' ? reader.result : '';
          const comma = result.indexOf(',');
          resolve(comma >= 0 ? result.slice(comma + 1) : result);
        };
        reader.onerror = () => reject(reader.error || new Error('FileReader failed'));
        reader.readAsDataURL(file);
      });
    }

    /**
     * @param {{subject: string, current: object|null, t: Function, onClose: Function,
     *   onGenerate: (selection: {items: object[]}) => void}} props
     */
    function MaterialDrawer({ subject, current, t, onClose, onGenerate }) {
      const [materials, setMaterials] = React.useState([]);
      const [loading, setLoading] = React.useState(true);
      const [uploading, setUploading] = React.useState(false);
      const [deletingId, setDeletingId] = React.useState('');
      const [error, setError] = React.useState('');
      const [notice, setNotice] = React.useState('');
      const [chosen, setChosen] = React.useState({});
      const [outlines, setOutlines] = React.useState({});
      const [outlineErrors, setOutlineErrors] = React.useState({});
      const fileRef = React.useRef(null);
      const requestRef = React.useRef(0);
      const mountedRef = React.useRef(true);

      React.useEffect(() => () => { mountedRef.current = false; }, []);

      const loadMaterials = React.useCallback(async () => {
        const ticket = ++requestRef.current;
        setLoading(true);
        try {
          const response = await fetch(`${MATERIAL_ROUTE}?subject=${encodeURIComponent(subject)}`, {
            headers: { accept: 'application/json' },
            credentials: 'same-origin',
          });
          const body = await readJsonResponse(response, t('materialsLoadFailed'));
          if (!response.ok || body?.ok === false) throw new Error(body?.error || t('materialsLoadFailed'));
          if (!mountedRef.current || ticket !== requestRef.current) return;
          const list = Array.isArray(body.materials) ? body.materials : [];
          setMaterials(list);
          setChosen((previous) => {
            const ids = new Set(list.map((item) => item.id));
            let changed = false;
            const next = {};
            for (const [id, range] of Object.entries(previous)) {
              if (ids.has(id)) next[id] = range;
              else changed = true;
            }
            return changed ? next : previous;
          });
        } catch (loadError) {
          if (mountedRef.current && ticket === requestRef.current) {
            setError(materialUiError(loadError, t('materialsLoadFailed')));
          }
        } finally {
          if (mountedRef.current && ticket === requestRef.current) setLoading(false);
        }
      }, [subject, t]);

      React.useEffect(() => {
        mountedRef.current = true;
        setError('');
        loadMaterials();
        return () => { mountedRef.current = false; };
      }, [loadMaterials]);

      const loadOutline = async (materialId) => {
        try {
          const response = await fetch(`${MATERIAL_ROUTE}?subject=${encodeURIComponent(subject)}&materialId=${encodeURIComponent(materialId)}`, {
            headers: { accept: 'application/json' },
            credentials: 'same-origin',
          });
          const body = await readJsonResponse(response, t('materialsLoadOutlineFailed'));
          if (!response.ok || body?.ok === false) throw new Error(body?.error || t('materialsLoadOutlineFailed'));
          if (!mountedRef.current) return;
          setOutlines((previous) => ({ ...previous, [materialId]: Array.isArray(body.outline) ? body.outline : [] }));
          setOutlineErrors((previous) => {
            if (!(materialId in previous)) return previous;
            const next = { ...previous };
            delete next[materialId];
            return next;
          });
        } catch (outlineError) {
          if (!mountedRef.current) return;
          setOutlineErrors((previous) => ({
            ...previous,
            [materialId]: materialUiError(outlineError, t('materialsLoadOutlineFailed')),
          }));
        }
      };

      const toggleMaterial = (material) => {
        setError('');
        setNotice('');
        const selecting = !chosen[material.id];
        setChosen((previous) => {
          if (previous[material.id]) {
            const next = { ...previous };
            delete next[material.id];
            return next;
          }
          return { ...previous, [material.id]: materialUiDefaultRange() };
        });
        if (selecting && material.format !== 'pdf' && !outlines[material.id] && !outlineErrors[material.id]) {
          loadOutline(material.id);
        }
      };

      const updateRange = (materialId, patch) => {
        setChosen((previous) => (
          previous[materialId] ? { ...previous, [materialId]: { ...previous[materialId], ...patch } } : previous
        ));
        setError('');
      };

      const uploadFile = async (event) => {
        const file = event.target.files && event.target.files[0];
        try { event.target.value = ''; } catch { /* some browsers lock the value */ }
        if (!file) return;
        setUploading(true);
        setError('');
        setNotice('');
        try {
          const data = await materialFileToBase64(file);
          const response = await fetch(MATERIAL_ROUTE, {
            method: 'POST',
            headers: { 'content-type': 'application/json', accept: 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({ subject, name: file.name, data }),
          });
          const body = await readJsonResponse(response, t('materialsUploadFailed'));
          if (!response.ok || body?.ok === false) throw new Error(body?.error || t('materialsUploadFailed'));
          await loadMaterials();
          const uploaded = body?.material;
          if (!mountedRef.current) return;
          if (uploaded?.id) {
            setChosen((previous) => (previous[uploaded.id] ? previous : { ...previous, [uploaded.id]: materialUiDefaultRange() }));
            if (uploaded.format !== 'pdf' && !outlines[uploaded.id]) loadOutline(uploaded.id);
          }
          const name = uploaded?.name || file.name;
          setNotice(body?.duplicate ? t('materialsDuplicate', { name }) : t('materialsImported', { name }));
        } catch (uploadError) {
          if (mountedRef.current) setError(materialUiError(uploadError, t('materialsUploadFailed')));
        } finally {
          if (mountedRef.current) setUploading(false);
        }
      };

      const removeMaterial = async (material) => {
        if (deletingId) return;
        if (typeof window !== 'undefined' && typeof window.confirm === 'function'
          && !window.confirm(t('materialsDeleteConfirm', { name: material.name }))) return;
        setDeletingId(material.id);
        setError('');
        setNotice('');
        try {
          const query = `subject=${encodeURIComponent(subject)}&materialId=${encodeURIComponent(material.id)}`;
          const response = await fetch(`${MATERIAL_ROUTE}?${query}`, {
            method: 'DELETE',
            headers: { accept: 'application/json' },
            credentials: 'same-origin',
          });
          const body = await readJsonResponse(response, t('materialsDeleteFailed'));
          if (!response.ok || body?.ok === false) throw new Error(body?.error || t('materialsDeleteFailed'));
          if (!mountedRef.current) return;
          setMaterials((previous) => previous.filter((item) => item.id !== material.id));
          setChosen((previous) => {
            if (!(material.id in previous)) return previous;
            const next = { ...previous };
            delete next[material.id];
            return next;
          });
          setOutlines((previous) => {
            if (!(material.id in previous)) return previous;
            const next = { ...previous };
            delete next[material.id];
            return next;
          });
          setOutlineErrors((previous) => {
            if (!(material.id in previous)) return previous;
            const next = { ...previous };
            delete next[material.id];
            return next;
          });
          setNotice(t('materialsDeleted', { name: material.name }));
        } catch (deleteError) {
          if (mountedRef.current) setError(materialUiError(deleteError, t('materialsDeleteFailed')));
        } finally {
          if (mountedRef.current) setDeletingId('');
        }
      };

      const confirmGenerate = () => {
        setError('');
        setNotice('');
        try {
          onGenerate(materialUiBuildSelection(materials, chosen, t));
        } catch (selectionError) {
          setError(selectionError instanceof Error ? selectionError.message : String(selectionError));
        }
      };

      const renderRange = (material) => {
        const range = chosen[material.id];
        if (!range) return null;
        if (material.format === 'pdf') {
          const pageFrom = materialUiNumber(range.pageFrom);
          const pageTo = materialUiNumber(range.pageTo);
          const unboundedPages = pageFrom === null && pageTo === null;
          const pageCount = Number(material.pageCount);
          const coversWholePdf = pageCount > 0
            && (pageFrom === null || pageFrom === 1)
            && (pageTo === null || pageTo === pageCount);
          return h('div', { className: 'dlc-materialRange' },
            h('div', { className: 'dlc-materialRangeFields' },
              h('label', { className: 'dlc-materialField' },
                h('span', null, t('materialsPageFrom')),
                h('input', {
                  type: 'number', min: 1, max: Number(material.pageCount) > 0 ? material.pageCount : undefined,
                  value: range.pageFrom, placeholder: '1', inputMode: 'numeric',
                  onChange: (event) => updateRange(material.id, { pageFrom: event.target.value }),
                }),
              ),
              h('span', { className: 'dlc-materialRangeDash' }, '–'),
              h('label', { className: 'dlc-materialField' },
                h('span', null, t('materialsPageTo')),
                h('input', {
                  type: 'number', min: 1, max: Number(material.pageCount) > 0 ? material.pageCount : undefined,
                  value: range.pageTo, placeholder: String(material.pageCount || ''), inputMode: 'numeric',
                  onChange: (event) => updateRange(material.id, { pageTo: event.target.value }),
                }),
              ),
            ),
            h('p', { className: 'dlc-materialRangeHint' }, t('materialsPageRangeHint')),
            coversWholePdf
              ? h('p', { className: 'dlc-materialRangeHint is-warning' }, t('materialsUnboundedPagesWarning', { count: pageCount }))
              : null,
          );
        }
        const outline = outlines[material.id];
        const chapters = materialUiChapters(outline);
        const outlineError = outlineErrors[material.id];
        const citableCount = Number(material.citableCount) || Number(material.unitCount) || 0;
        const totalUnits = Number(material.unitCount) || citableCount;
        const unitFrom = materialUiNumber(range.unitFrom);
        const unitTo = materialUiNumber(range.unitTo);
        const chapterParts = String(range.chapterKey || '').split(':').map(Number);
        const coversWholeDocument = range.unitMode === 'all'
          || (range.unitMode === 'custom' && totalUnits > 0 && (
            (unitFrom === null && unitTo === null)
            || (unitFrom === 1 && unitTo === totalUnits)
          ))
          || (range.unitMode === 'chapter' && citableCount > 0
            && chapterParts[0] === 0 && chapterParts[1] >= totalUnits - 1);
        const selectValue = range.unitMode === 'custom' ? '__custom' : range.unitMode === 'chapter' ? range.chapterKey : '';
        const chapterOptions = chapters.map((entry) => {
          const value = `${entry.from}:${entry.to}`;
          return h('option', { key: value, value }, t('materialsChapterOption', {
            label: entry.label || t('materialsUntitledChapter'),
            from: entry.from + 1,
            to: entry.to + 1,
          }));
        });
        return h('div', { className: 'dlc-materialRange' },
          h('label', { className: 'dlc-materialField dlc-materialFieldWide' },
            h('span', null, t('materialsChapterLabel')),
            h('select', {
              value: selectValue,
              disabled: !outline && !outlineError,
              onChange: (event) => {
                const value = event.target.value;
                if (value === '__custom') updateRange(material.id, { unitMode: 'custom', chapterKey: '' });
                else if (value === '') updateRange(material.id, { unitMode: 'all', chapterKey: '' });
                else updateRange(material.id, { unitMode: 'chapter', chapterKey: value });
              },
            },
              h('option', { value: '' }, t('materialsAllUnits')),
              ...chapterOptions,
              h('option', { value: '__custom' }, t('materialsCustomUnits')),
            ),
          ),
          !outline && !outlineError ? h('p', { className: 'dlc-materialRangeHint' }, t('materialsLoadingOutline')) : null,
          outlineError ? h('p', { className: 'dlc-materialRangeHint is-error' }, outlineError) : null,
          outline && !chapters.length ? h('p', { className: 'dlc-materialRangeHint' }, t('materialsNoChapters')) : null,
          coversWholeDocument && citableCount > 0
            ? h('p', { className: 'dlc-materialRangeHint is-warning' }, t('materialsAllRangeWarning', { count: citableCount }))
            : null,
          range.unitMode === 'custom' ? h('div', { className: 'dlc-materialRangeFields' },
            h('label', { className: 'dlc-materialField' },
              h('span', null, t('materialsFromUnit')),
              h('input', {
                type: 'number', min: 1, max: Number(material.unitCount) > 0 ? material.unitCount : undefined,
                value: range.unitFrom, placeholder: '1', inputMode: 'numeric',
                onChange: (event) => updateRange(material.id, { unitFrom: event.target.value }),
              }),
            ),
            h('span', { className: 'dlc-materialRangeDash' }, '–'),
            h('label', { className: 'dlc-materialField' },
              h('span', null, t('materialsToUnit')),
              h('input', {
                type: 'number', min: 1, max: Number(material.unitCount) > 0 ? material.unitCount : undefined,
                value: range.unitTo, placeholder: String(material.unitCount || ''), inputMode: 'numeric',
                onChange: (event) => updateRange(material.id, { unitTo: event.target.value }),
              }),
            ),
          ) : null,
        );
      };

      const selectedCount = Object.keys(chosen).length;
      const busy = uploading || Boolean(deletingId);

      return h('div', {
        className: 'dlc-materialBackdrop',
        onMouseDown: (event) => { if (event.target === event.currentTarget) onClose(); },
      },
        h('aside', {
          className: 'dlc-materialDrawer',
          role: 'dialog',
          'aria-modal': 'true',
          'aria-label': t('materialsTitle'),
          onMouseDown: (event) => event.stopPropagation(),
        },
          h('header', { className: 'dlc-materialDrawerHead' },
            h('div', null,
              h('span', { className: 'dlc-materialKicker' }, t('materialsKicker')),
              h('h2', null, t('materialsTitle')),
              h('p', null, t('materialsLead', { title: current?.title || '' })),
            ),
            h('button', {
              className: 'dlc-askClose',
              type: 'button',
              onClick: onClose,
              'aria-label': t('close'),
              autoFocus: true,
            }, h(Icon, { name: 'close', size: 16 })),
          ),
          h('div', { className: 'dlc-materialDrawerBody' },
            h('div', { className: 'dlc-materialUploadRow' },
              h('button', {
                className: 'dlc-button dlc-secondary dlc-materialUploadBtn',
                type: 'button',
                disabled: uploading,
                onClick: () => fileRef.current?.click(),
              }, h(Icon, { name: uploading ? 'clock' : 'plus', size: 16 }), uploading ? t('materialsUploading') : t('materialsUpload')),
              h('input', {
                ref: fileRef,
                className: 'dlc-materialFile',
                type: 'file',
                accept: MATERIAL_UI_ACCEPT,
                tabIndex: -1,
                'aria-hidden': 'true',
                onChange: uploadFile,
              }),
              h('p', { className: 'dlc-materialUploadHint' }, t('materialsUploadHint')),
            ),
            h('p', { className: 'dlc-materialSelectHint' }, t('materialsSelectHint')),
            loading ? h('div', { className: 'dlc-materialLoading', role: 'status' }, h('span', { className: 'dlc-spinner' }), t('loading')) : null,
            !loading && !materials.length && !error ? h('div', { className: 'dlc-materialEmpty' },
              h(Icon, { name: 'folder', size: 26 }),
              h('p', null, t('materialsEmpty')),
            ) : null,
            ...materials.map((material) => {
              const range = chosen[material.id];
              const selected = Boolean(range);
              const inactive = material.citableCount === 0;
              const warning = Array.isArray(material.warnings) && material.warnings.length ? material.warnings.join('；') : '';
              return h('section', {
                key: material.id,
                className: `dlc-materialItem ${selected ? 'is-selected' : ''} ${inactive ? 'is-inactive' : ''}`,
              },
                h('div', { className: 'dlc-materialItemHead' },
                  h('label', { className: 'dlc-materialCheck' },
                    h('input', {
                      type: 'checkbox',
                      checked: selected,
                      disabled: busy || inactive,
                      onChange: () => toggleMaterial(material),
                      'aria-label': t('materialsSelectLabel', { name: material.name }),
                    }),
                  ),
                  h('div', { className: 'dlc-materialItemText' },
                    h('strong', { title: material.name }, material.name),
                    h('span', { className: 'dlc-materialMeta' }, materialUiMeta(material, t)),
                    warning ? h('span', { className: 'dlc-materialWarning' }, t('materialsWarnings', { text: warning })) : null,
                    inactive ? h('span', { className: 'dlc-materialWarning' }, t('materialsNotCitable')) : null,
                  ),
                  h('button', {
                    className: 'dlc-materialDelete',
                    type: 'button',
                    disabled: busy,
                    onClick: () => removeMaterial(material),
                    title: t('materialsDelete'),
                    'aria-label': `${t('materialsDelete')} ${material.name}`,
                  }, deletingId === material.id ? t('materialsDeleting') : t('materialsDelete')),
                ),
                selected ? renderRange(material) : null,
              );
            }),
            error ? h('p', { className: 'dlc-materialError', role: 'alert' }, error) : null,
            !error && notice ? h('p', { className: 'dlc-materialNotice', role: 'status' }, notice) : null,
            h('p', { className: 'dlc-materialManageHint' }, t('materialsManageHint')),
          ),
          h('footer', { className: 'dlc-materialDrawerFoot' },
            h('span', { className: 'dlc-materialFootCount' }, selectedCount > 0 ? t('materialsChosenCount', { count: selectedCount }) : t('materialsSelectFirst')),
            h('div', { className: 'dlc-materialFootActions' },
              h('button', { className: 'dlc-button dlc-secondary', type: 'button', onClick: onClose }, t('materialsCancel')),
              h('button', {
                className: 'dlc-button dlc-primary',
                type: 'button',
                disabled: busy,
                onClick: confirmGenerate,
              }, h(Icon, { name: 'spark', size: 15 }), t('materialsGenerate')),
            ),
          ),
        ),
      );
    }

    const MATERIAL_CITATION_STATUS_KEYS = {
      verified: 'citationVerified',
      stale: 'citationStale',
      missing: 'citationMissing',
      invalid: 'citationInvalid',
    };

    function materialUiIsHttpUrl(value) {
      return typeof value === 'string' && /^https?:\/\//i.test(value.trim());
    }

    function materialUiCitationWhere(citation, t) {
      const bits = [];
      if (Number.isInteger(citation.page)) bits.push(t('materialCitePage', { page: citation.page }));
      if (citation.chapter) bits.push(citation.chapter);
      if (citation.unitLabel) bits.push(citation.unitLabel);
      return bits.join(' · ');
    }

    /**
     * In-class source panel. Web sources and material citations share the same
     * "where did this come from" place, but keep their own fields.
     */
    function SourcesPanel({ slide, t, onClose }) {
      const citations = Array.isArray(slide?.citations) ? slide.citations : [];
      const source = slide?.source && typeof slide.source === 'object' ? slide.source : null;
      const hasSource = Boolean(source && (source.title || source.url || source.note));
      const verifiedCount = citations.filter((citation) => citation.status === 'verified').length;
      const safeUrl = hasSource && materialUiIsHttpUrl(source.url) ? source.url.trim() : '';
      return h('aside', {
        className: 'dlc-materialSources',
        role: 'dialog',
        'aria-label': t('lectureSourcesTitle'),
      },
        h('header', { className: 'dlc-materialSourcesHead' },
          h('div', null,
            h('span', { className: 'dlc-materialKicker' }, t('lectureSourcesKicker')),
            h('h3', null, t('lectureSourcesTitle')),
          ),
          h('button', {
            className: 'dlc-askClose',
            type: 'button',
            onClick: onClose,
            'aria-label': t('close'),
          }, h(Icon, { name: 'close', size: 16 })),
        ),
        h('div', { className: 'dlc-materialSourcesBody' },
          citations.length ? h('p', { className: 'dlc-materialSourcesSummary' },
            t('lectureSourcesReview', { total: citations.length, verified: verifiedCount })) : null,
          ...citations.map((citation, citationIndex) => {
            const status = MATERIAL_CITATION_STATUS_KEYS[citation.status] ? citation.status : 'invalid';
            const where = materialUiCitationWhere(citation, t);
            return h('article', {
              key: `${citation.materialId || 'm'}:${citation.unitId || citationIndex}:${citationIndex}`,
              className: `dlc-citation is-${status}`,
            },
              h('div', { className: 'dlc-citationHead' },
                h('strong', null, citation.materialName || citation.materialTitle || citation.materialId || '—'),
                h('span', { className: `dlc-citationStatus is-${status}` }, t(MATERIAL_CITATION_STATUS_KEYS[status])),
              ),
              where ? h('p', { className: 'dlc-citationWhere' }, where) : null,
              h('blockquote', { className: 'dlc-citationQuote' }, citation.quote || ''),
              citation.status !== 'verified' && citation.statusReason
                ? h('p', { className: 'dlc-citationReason' }, citation.statusReason)
                : null,
            );
          }),
          hasSource ? h('article', { className: 'dlc-citation is-web' },
            h('div', { className: 'dlc-citationHead' },
              h('strong', null, source.title || t('lectureSourceWeb')),
            ),
            source.note ? h('p', { className: 'dlc-citationWhere' }, source.note) : null,
            safeUrl
              ? h('a', {
                className: 'dlc-citationLink',
                href: source.url.trim(),
                target: '_blank',
                rel: 'noopener noreferrer',
              }, source.url.trim())
              : null,
          ) : null,
        ),
      );
    }

    // --- lib/client/pages/lecture.js ---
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
    function pinnedLessonId(requested, latched, currentLessonId) {
      if (requested) return requested;
      return latched || currentLessonId || null;
    }

    function LectureView({ data, t, chatError, onBack, onChat, onPracticeChat, lessonId, onProgressRefresh, onSwitchLesson, onOpenLesson, switchingGenLessonId, autoStart = false, onAutoStarted }) {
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

    // --- lib/client/pages/verify.js ---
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
    function renderVerifyMathExpr(expr, keyPrefix = 'm') {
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
    function renderVerifyRichText(text) {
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

    function VerifyView({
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

    // --- lib/client/pages/settings.js ---
    /** One fold row: summary on the surface, the form inside. */
    function SettingsFold({ open = false, icon, title, desc, summary, children }) {
      return h('details', { className: 'dlc-fold', open: open || undefined },
        h('summary', { className: 'dlc-foldHead' },
          h('span', { className: 'dlc-foldIcon' }, h(Icon, { name: icon, size: 17 })),
          h('span', { className: 'dlc-foldText' },
            h('strong', null, title),
            summary?.text ? h('small', null, summary.text) : null,
          ),
          summary?.badge ? h('span', { className: 'dlc-foldTag' }, summary.badge) : null,
          h('span', { className: 'dlc-foldMark', 'aria-hidden': true },
            h(Icon, { name: 'plus', size: 14 }),
            h(Icon, { name: 'minus', size: 14 }),
          ),
        ),
        h('div', { className: 'dlc-foldBody' },
          desc ? h('p', { className: 'dlc-foldDesc' }, desc) : null,
          children,
        ),
      );
    }

    function speechForm(body = {}) {
      return {
        loading: false,
        providers: Array.isArray(body.providers) ? body.providers : [],
        provider: body.provider || 'mimo',
        key: '',
        baseURL: body.baseURL || '',
        resolvedBaseURL: body.resolvedBaseURL || '',
        model: body.model || body.defaultModel || '',
        defaultModel: body.defaultModel || '',
        voice: body.voice || '',
        defaultVoice: body.defaultVoice || '',
        format: body.format || body.audioFormat || 'wav',
        formats: Array.isArray(body.formats) ? body.formats : [],
        style: body.style || '',
        defaultStyle: body.defaultStyle || '',
        maxStyleChars: Number(body.maxStyleChars) || 1200,
        hasKey: Boolean(body.hasKey),
        requiresKey: Boolean(body.requiresKey),
        requiresBaseURL: Boolean(body.requiresBaseURL),
        supportsStyle: Boolean(body.supportsStyle),
        configured: Boolean(body.configured),
        reasonText: body.reasonText || '',
        error: '',
      };
    }

    function SpeechSettings({ t, onSummary }) {
      const [form, setForm] = React.useState({ loading: true, providers: [], provider: 'mimo', key: '', baseURL: '', model: '', voice: '', format: 'wav', formats: [], style: '', defaultStyle: '', maxStyleChars: 1200, resolvedBaseURL: '', hasKey: false, configured: false, requiresKey: true, requiresBaseURL: false, supportsStyle: true, reasonText: '', error: '' });
      const [saving, setSaving] = React.useState(false);
      const [saved, setSaved] = React.useState(false);
      const [dirty, setDirty] = React.useState(false);
      const [testing, setTesting] = React.useState(false);
      const [testState, setTestState] = React.useState({ tone: '', message: '' });
      const [externalNotice, setExternalNotice] = React.useState(false);
      // What the server actually holds, as opposed to what is typed in the inputs.
      const [stored, setStored] = React.useState({ providerLabel: '', voice: '', configured: false });
      const previewRef = React.useRef(null);
      const previewAbortRef = React.useRef(null);
      const previewSerialRef = React.useRef(0);
      const aliveRef = React.useRef(true);
      const dirtyRef = React.useRef(false);
      const ownConfigEventRef = React.useRef(null);
      const markDirty = (value) => { dirtyRef.current = value; setDirty(value); };
      const stopPreview = React.useCallback(() => {
        const current = previewRef.current;
        previewRef.current = null;
        if (!current) return;
        current.audio.onended = null;
        current.audio.onerror = null;
        current.audio.pause();
        current.audio.removeAttribute?.('src');
        URL.revokeObjectURL(current.url);
      }, []);
      const cancelPreview = React.useCallback(() => {
        previewAbortRef.current?.abort();
        previewAbortRef.current = null;
        previewSerialRef.current += 1;
        stopPreview();
        setTesting(false);
      }, [stopPreview]);
      React.useEffect(() => {
        aliveRef.current = true;
        fetch(TTS_CONFIG_ROUTE, { headers: { accept: 'application/json' }, credentials: 'same-origin' })
          .then((response) => response.json())
          .then((body) => {
            if (!aliveRef.current) return;
            if (!body.ok) throw new Error(body.error || 'config');
            setForm(speechForm(body));
            setStored({ providerLabel: body.providerLabel || '', voice: body.voice || '', configured: Boolean(body.configured) });
          })
          .catch((error) => { if (aliveRef.current) setForm((old) => ({ ...old, loading: false, error: error.message || String(error) })); });
        return () => {
          aliveRef.current = false;
          previewAbortRef.current?.abort();
          previewAbortRef.current = null;
          previewSerialRef.current += 1;
          stopPreview();
        };
      }, [stopPreview]);
      React.useEffect(() => {
        const onConfigChanged = (event) => {
          const body = event?.detail;
          if (!body?.ok) return;
          if (body === ownConfigEventRef.current) { ownConfigEventRef.current = null; return; }
          // The classroom dialog and this settings page can be mounted together.
          // A clean form follows the other panel; a dirty draft is never replaced
          // silently, because saving it later would overwrite the newer config.
          if (dirtyRef.current) { setExternalNotice(true); return; }
          cancelPreview();
          setForm(speechForm(body));
          setStored({ providerLabel: body.providerLabel || '', voice: body.voice || '', configured: Boolean(body.configured) });
          setExternalNotice(false);
          setTestState({ tone: '', message: '' });
          setSaved(false);
        };
        window.addEventListener('dlc:tts-config-changed', onConfigChanged);
        return () => window.removeEventListener('dlc:tts-config-changed', onConfigChanged);
      }, [cancelPreview]);
      const update = (patch) => { setSaved(false); markDirty(true); setForm((old) => ({ ...old, ...patch })); };
      const chooseProvider = (provider) => {
        const meta = form.providers.find((item) => item.id === provider) || {};
        cancelPreview();
        setTestState({ tone: '', message: '' });
        update({
          provider,
          key: '', baseURL: '', voice: '',
          model: meta.model || '', defaultModel: meta.model || '',
          format: meta.format || 'wav', formats: Array.isArray(meta.formats) ? meta.formats : [],
          requiresKey: Boolean(meta.requiresKey),
          requiresBaseURL: Boolean(meta.requiresBaseURL),
          supportsStyle: Boolean(meta.supportsStyle),
          configured: false,
          error: '',
        });
      };
      const submit = async (event) => {
        event.preventDefault();
        cancelPreview();
        setSaving(true);
        update({ error: '' });
        setTestState({ tone: '', message: '' });
        try {
          const payload = {
            provider: form.provider,
            baseURL: form.baseURL,
            model: form.model,
            voice: form.voice,
            format: form.format,
          };
          if (form.supportsStyle) payload.style = form.style;
          if (form.key.trim()) payload.apiKey = form.key.trim();
          const response = await fetch(TTS_CONFIG_ROUTE, {
            method: 'POST',
            headers: { 'content-type': 'application/json', accept: 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify(payload),
          });
          const body = await response.json();
          if (!response.ok || !body.ok) throw new Error(body.error || `${response.status}`);
          setForm(speechForm(body));
          setStored({ providerLabel: body.providerLabel || '', voice: body.voice || '', configured: Boolean(body.configured) });
          markDirty(false);
          setExternalNotice(false);
          setSaved(true);
          // Other already-mounted panels (classroom tab) refresh from this event.
          ownConfigEventRef.current = body;
          window.dispatchEvent(new CustomEvent('dlc:tts-config-changed', { detail: body }));
        } catch (error) {
          update({ error: error.message || String(error) });
        } finally {
          setSaving(false);
        }
      };
      const testVoice = async () => {
        if (testing || dirty || !stored.configured) return;
        cancelPreview();
        const serial = previewSerialRef.current;
        const controller = new AbortController();
        previewAbortRef.current = controller;
        setTesting(true);
        setTestState({ tone: '', message: t('ttsTestPlaying') });
        let url = '';
        const isCurrent = () => aliveRef.current && serial === previewSerialRef.current && !controller.signal.aborted;
        try {
          const response = await fetch(TTS_TEST_ROUTE, {
            method: 'POST',
            headers: { 'content-type': 'application/json', accept: '*/*' },
            credentials: 'same-origin',
            body: JSON.stringify({ text: t('ttsTestText') }),
            signal: controller.signal,
          });
          if (!isCurrent()) return;
          if (!response.ok) {
            const body = await response.json().catch(() => ({}));
            throw new Error(body.error || `${response.status}`);
          }
          const blob = await response.blob();
          if (!isCurrent()) return;
          if (!blob.size) throw new Error(t('ttsTestEmpty'));
          url = URL.createObjectURL(blob);
          const audio = new Audio(url);
          previewRef.current = { audio, url };
          audio.onended = () => {
            if (!isCurrent()) return;
            setTestState({ tone: 'ok', message: t('ttsTestOk', { format: form.format, bytes: blob.size }) });
            cancelPreview();
          };
          audio.onerror = () => {
            if (!isCurrent()) return;
            setTestState({ tone: 'error', message: t('ttsTestFailed') });
            cancelPreview();
          };
          await audio.play();
        } catch (error) {
          if (url) URL.revokeObjectURL(url);
          if (previewRef.current?.url === url) previewRef.current = null;
          if (previewAbortRef.current === controller) previewAbortRef.current = null;
          if (isCurrent()) {
            setTestState({ tone: 'error', message: error.message || String(error) });
            setTesting(false);
          }
        }
      };

      const summaryText = stored.configured
        ? t('settingsVoiceCurrent', { voice: `${stored.providerLabel}${stored.voice ? ` · ${stored.voice}` : ''}` })
        : t('ttsKeyMissingShort');
      const summaryBadge = stored.configured ? t('settingsVoiceReady') : t('settingsVoicePending');
      React.useEffect(() => { onSummary?.(summaryText, summaryBadge); }, [summaryText, summaryBadge, onSummary]);

      const providerOptions = form.providers.map((item) => ({ value: item.id, label: item.label }));
      const activeProvider = form.providers.find((item) => item.id === form.provider);
      const formatOptions = (form.formats.length ? form.formats : [form.format]).map((value) => ({ value, label: value.toUpperCase() }));
      const fields = h(React.Fragment, null,
        form.loading ? h('p', { className: 'dlc-muted' }, t('lectureLoading')) : null,
        !form.loading ? h('div', { className: `dlc-ttsReadiness ${form.configured ? 'is-ready' : 'is-missing'}`, role: 'status' },
          h('strong', null, form.configured ? t('settingsVoiceReady') : t('settingsVoicePending')),
          h('span', null, form.configured
            ? t('ttsReadinessReady', { provider: activeProvider?.label || form.provider, model: form.model, voice: form.voice || form.defaultVoice })
            : form.reasonText || t('ttsKeyMissing')),
        ) : null,
        !form.loading ? h('label', null, h('span', null, t('ttsProvider')),
          h(Select, {
            label: t('ttsProvider'),
            value: form.provider,
            options: providerOptions,
            onChange: chooseProvider,
          }),
        ) : null,
        activeProvider?.description ? h('p', { className: 'dlc-ttsHint' }, activeProvider.description) : null,
        h('label', null, h('span', null, form.requiresKey ? t('apiKey') : t('ttsKeyOptional')),
          h('input', {
            type: 'password', autoComplete: 'off', value: form.key,
            placeholder: form.hasKey ? t('apiKeySaved') : t(form.provider === 'mimo' ? 'apiKeyPlaceholder' : 'apiKeyLocalPlaceholder'),
            onChange: (event) => update({ key: event.target.value }),
          }),
        ),
        h('p', { className: 'dlc-ttsHint' }, form.requiresKey ? t('ttsKeyHint') : t('ttsKeyOptionalHint')),
        h('label', null, h('span', null, form.requiresBaseURL ? t('ttsBaseURLRequired') : t('baseURL')),
          h('input', {
            value: form.baseURL, placeholder: form.requiresBaseURL ? 'http://127.0.0.1:8880/v1' : (form.resolvedBaseURL || 'https://api.xiaomimimo.com/v1'),
            onChange: (event) => update({ baseURL: event.target.value }),
          }),
        ),
        h('p', { className: 'dlc-ttsHint' }, form.requiresBaseURL ? t('ttsBaseURLRequiredHint') : t('baseURLHint')),
        h('label', null, h('span', null, t('ttsModel')),
          h('input', {
            value: form.model, placeholder: form.defaultModel,
            onChange: (event) => update({ model: event.target.value }),
          }),
        ),
        h('p', { className: 'dlc-ttsHint' }, t('ttsModelHint')),
        h('label', null, h('span', null, t('voice')),
          h('input', {
            value: form.voice, placeholder: form.defaultVoice || t('voiceAuto'),
            onChange: (event) => update({ voice: event.target.value }),
          }),
        ),
        h('p', { className: 'dlc-ttsHint' }, form.requiresKey ? t('voiceHint') : t('ttsOpenAIVoiceHint')),
        form.formats.length > 1 ? h(React.Fragment, null,
          h('label', null, h('span', null, t('ttsFormat')),
            h(Select, {
              label: t('ttsFormat'),
              value: form.format,
              options: formatOptions,
              onChange: (format) => update({ format }),
            }),
          ),
          h('p', { className: 'dlc-ttsHint' }, t('ttsFormatHint')),
        ) : null,
        form.supportsStyle ? h(React.Fragment, null,
          h('label', null, h('span', null, t('ttsStyle')),
            h('textarea', {
              rows: 3, value: form.style, maxLength: form.maxStyleChars,
              placeholder: t('ttsStylePlaceholder'),
              onChange: (event) => update({ style: event.target.value }),
            }),
          ),
          h('p', { className: 'dlc-ttsHint' }, t('ttsStyleHint', { max: form.maxStyleChars })),
        ) : h('p', { className: 'dlc-ttsHint' }, t('ttsStyleUnsupported')),
        h('p', { className: 'dlc-ttsHint' }, t('settingsHint')),
      );
      return h('form', { className: 'dlc-settingsForm', onSubmit: submit },
        fields,
        form.error ? h('p', { className: 'dlc-ttsError', role: 'alert' }, form.error) : null,
        externalNotice ? h('p', { className: 'dlc-ttsHint', role: 'status' }, t('ttsExternalSaved')) : null,
        h('div', { className: 'dlc-ttsTestRow' },
          h('button', {
            className: 'dlc-button dlc-ttsTestButton', type: 'button',
            disabled: saving || testing || dirty || !stored.configured,
            onClick: testVoice,
          }, testing ? t('ttsTesting') : t('ttsTest')),
          h('span', { className: `dlc-ttsTestResult ${testState.tone ? `is-${testState.tone}` : ''}`, role: 'status' }, testState.message),
        ),
        dirty && stored.configured ? h('p', { className: 'dlc-ttsHint' }, t('ttsTestUnsaved')) : null,
        h('div', { className: 'dlc-settingsFormFoot' },
          h('span', { className: `dlc-settingsSaved ${saved ? 'is-visible' : ''}`, role: 'status' }, saved ? t('saved') : ''),
          h('button', { className: 'dlc-button dlc-primary', type: 'submit', disabled: saving }, saving ? t('saving') : t('save')),
        ),
      );
    }

    function ModelSettings({ t, onSummary }) {
      const [form, setForm] = React.useState({
        loading: true, providers: [], current: null, provider: '', model: '', effort: '',
        source: null, errors: [], error: '',
      });
      const [saving, setSaving] = React.useState(false);
      const [saved, setSaved] = React.useState(false);
      React.useEffect(() => {
        let alive = true;
        loadModelCatalog(
          (url, init) => fetch(url, init),
          { failed: t('lectureModelLoadFailed'), stale: t('lectureModelStale') },
          { sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)) },
        )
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
          setForm((old) => ({ ...old, current: body.current || old.current, source: body.source || old.source }));
          setSaved(true);
        } catch (error) {
          update({ error: error.message || String(error) });
        } finally {
          setSaving(false);
        }
      };

      const effortLabel = form.effort
        ? (activeModel?.reasoning || []).find((item) => item.id === form.effort)?.name || form.effort
        : '';
      const summaryText = form.loading
        ? t('lectureLoading')
        : (!form.provider || !form.model)
          ? t('lectureModelNeedPick')
          : [activeProvider?.name, activeModel?.name, effortLabel].filter(Boolean).join(' · ');
      const summaryBadge = form.source === 'default' ? t('lectureModelDefaultTag') : '';
      React.useEffect(() => { onSummary?.(summaryText, summaryBadge); }, [summaryText, summaryBadge, onSummary]);

      const providerOptions = form.providers.map((provider) => ({ value: provider.id, label: provider.name }));
      const modelOptions = (activeProvider?.models || []).map((model) => ({ value: model.id, label: model.name }));
      const effortOptions = activeModel?.reasoning?.length
        ? [{ value: '', label: t('lectureModelReasoningDefault') }]
          .concat(activeModel.reasoning.map((effort) => ({ value: effort.id, label: effort.name })))
        : [];

      const fields = h(React.Fragment, null,
        form.loading ? h('p', { className: 'dlc-muted' }, t('lectureLoading')) : null,
        !form.loading && form.providers.length === 0 ? h('p', { className: 'dlc-ttsHint' }, t('lectureModelEmpty')) : null,
        !form.loading && form.providers.length ? h('label', null,
          h('span', null, t('lectureModelProvider')),
          h(Select, {
            label: t('lectureModelProvider'),
            value: form.provider,
            options: providerOptions,
            onChange: chooseProvider,
          }),
        ) : null,
        !form.loading && activeProvider ? h('label', null,
          h('span', null, t('lectureModelName')),
          h(Select, {
            label: t('lectureModelName'),
            value: form.model,
            options: modelOptions,
            onChange: chooseModel,
          }),
        ) : null,
        !form.loading && activeModel?.reasoning?.length ? h('label', null,
          h('span', null, t('lectureModelReasoning')),
          h(Select, {
            label: t('lectureModelReasoning'),
            value: form.effort,
            options: effortOptions,
            onChange: (effort) => update({ effort }),
          }),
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

    function DataDirSettings({ t, onSummary }) {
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
      const summaryText = current;
      const summaryBadge = subjects > 0 ? t('settingsDataSubjects', { count: subjects }) : t('settingsDataEmpty');
      React.useEffect(() => { onSummary?.(summaryText, summaryBadge); }, [summaryText, summaryBadge, onSummary]);

      return h('div', { className: 'dlc-dataDirBody' },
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
      );
    }

    function PaletteSettings({ palette, onChange, t, onSummary }) {
      const current = PALETTE_LIST.find((item) => item.id === palette) || PALETTE_LIST[0];
      const summaryText = t(current.labelKey);
      const summaryBadge = t('paletteCurrentBadge');
      React.useEffect(() => { onSummary?.(summaryText, summaryBadge); }, [summaryText, summaryBadge, onSummary]);

      return h('div', { className: 'dlc-paletteCards', role: 'radiogroup', 'aria-label': t('paletteTitle') },
        ...PALETTE_LIST.map((item) => {
          const selected = item.id === current.id;
          return h('button', {
            key: item.id,
            type: 'button',
            role: 'radio',
            'aria-checked': selected ? 'true' : 'false',
            className: `dlc-paletteCard${selected ? ' is-selected' : ''}`,
            onClick: () => onChange?.(item.id),
          },
            h('span', { className: 'dlc-palettePreview', style: { background: item.paper }, 'aria-hidden': true },
              h('i', { className: 'dlc-palettePreviewAccent', style: { background: item.swatch } }),
              h('i', { className: 'dlc-palettePreviewNight', style: { background: item.darkSwatch } }),
            ),
            h('span', { className: 'dlc-paletteCardBody' },
              h('strong', null, t(item.labelKey)),
              h('small', null, t(item.descKey)),
            ),
            selected ? h(Icon, { name: 'check', size: 15, className: 'dlc-paletteCardCheck' }) : null,
          );
        }),
      );
    }

    function LearningSettings({ t }) {
      const [palette, setPalette] = usePalette();
      const [summaries, setSummaries] = React.useState({});
      const report = React.useCallback((key, text, badge) => {
        setSummaries((old) => {
          const previous = old[key];
          if (previous && previous.text === text && previous.badge === badge) return old;
          return { ...old, [key]: { text, badge } };
        });
      }, []);
      const reporters = React.useMemo(() => ({
        palette: (text, badge) => report('palette', text, badge),
        model: (text, badge) => report('model', text, badge),
        voice: (text, badge) => report('voice', text, badge),
        data: (text, badge) => report('data', text, badge),
      }), [report]);

      return h('section', { className: 'dlc-settingsPage', 'data-dlc-palette': palette },
        h('div', { className: 'dlc-settingsInner' },
          h('header', { className: 'dlc-settingsHead' },
            h('span', { className: 'dlc-slideKicker' }, 'LEARNING COACH'),
            h('h2', null, t('settingsTitle')),
            h('p', null, t('settingsIntro')),
          ),
          h('div', { className: 'dlc-foldList' },
            h(SettingsFold, {
              open: true,
              icon: 'palette',
              title: t('paletteTitle'),
              desc: t('paletteDesc'),
              summary: summaries.palette,
            }, h(PaletteSettings, { palette, onChange: setPalette, t, onSummary: reporters.palette })),
            h(SettingsFold, {
              open: true,
              icon: 'book',
              title: t('settingsModelTitle'),
              desc: t('settingsModelDesc'),
              summary: summaries.model,
            }, h(ModelSettings, { t, onSummary: reporters.model })),
            h(SettingsFold, {
              icon: 'volume',
              title: t('settingsVoiceTitle'),
              desc: t('settingsVoiceDesc'),
              summary: summaries.voice,
            }, h(SpeechSettings, { t, onSummary: reporters.voice })),
            h(SettingsFold, {
              icon: 'folder',
              title: t('settingsDataTitle'),
              desc: t('settingsDataDesc'),
              summary: summaries.data,
            }, h(DataDirSettings, { t, onSummary: reporters.data })),
          ),
          h('p', { className: 'dlc-settingsNote' }, t('settingsLocalOnly')),
        ),
      );
    }

    const STYLE = `
.dlc-figure{display:block;flex:1;min-height:0;max-height:100%;margin:12px 0 0;width:100%;height:auto;font-family:ui-sans-serif,system-ui,sans-serif}
.dlc-figRegion{fill:color-mix(in srgb,var(--dsw-alias-bg-layer-3,#f1f4f9) 70%,transparent);stroke:color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 18%,transparent);stroke-width:1.5;stroke-dasharray:4 4}
.dlc-figRegionLabel{fill:var(--dsw-alias-label-tertiary,#8b93a1);font-size:12px;font-weight:700;letter-spacing:.08em}
.dlc-figBox rect{fill:var(--dsw-alias-bg-layer-1,#fff);stroke:var(--dsw-alias-border-l2,#e5e7eb);stroke-width:1.5}
.dlc-figBox.is-focus rect{fill:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 16%,var(--dsw-alias-bg-layer-1,#fff));stroke:var(--dsw-alias-brand-primary,#4f6ef7);stroke-width:2.4;animation:dlc-codePulse 1.6s ease-in-out infinite}
.dlc-figBoxText{fill:var(--dsw-alias-label-primary,#1f2328);font:13px ui-monospace,SFMono-Regular,Consolas,monospace}
.dlc-figMarker{fill:var(--dsw-alias-brand-primary,#4f6ef7);font-size:11px;font-weight:700}
.dlc-figNode rect,.dlc-figNode circle{fill:var(--dsw-alias-bg-layer-1,#fff);stroke:var(--dsw-alias-border-l2,#e5e7eb);stroke-width:1.5;transition:fill .35s ease,stroke .35s ease,stroke-width .25s ease}
.dlc-figNode.is-focus rect,.dlc-figNode.is-focus circle{fill:color-mix(in srgb,var(--dsw-alias-state-success-primary,#297a4b) 14%,var(--dsw-alias-bg-layer-1,#fff));stroke:var(--dsw-alias-state-success-primary,#297a4b);stroke-width:2.4}
.dlc-figNodeText{fill:var(--dsw-alias-label-primary,#1f2328);font-size:12px}
.dlc-figBox,.dlc-figNode,.dlc-figShapeUnit,.dlc-figEdge{transform-box:fill-box;transform-origin:center}
.dlc-figBox,.dlc-figNode,.dlc-figShapeUnit{animation:dlc-figIn .46s cubic-bezier(.22,.8,.28,1) both}
.dlc-figEdge{animation:dlc-figEdgeIn .42s ease-out both}
.dlc-figBox rect{transition:fill .35s ease,stroke .35s ease,stroke-width .25s ease}
.dlc-figLink{fill:none;stroke:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 62%,var(--dsw-alias-border-l2,#e5e7eb));stroke-width:2;transition:stroke .35s ease,stroke-width .25s ease}
.dlc-figLink.is-reference{stroke-dasharray:6 4;animation:dlc-wireFlow 1.8s linear infinite}
.dlc-figLink.is-solid{stroke-dasharray:none;animation:none}
@keyframes dlc-figIn{0%{opacity:0;transform:translateY(7px) scale(.94)}55%{opacity:1}100%{opacity:1;transform:none}}
@keyframes dlc-figEdgeIn{0%{opacity:0}100%{opacity:1}}
@media (prefers-reduced-motion:reduce){.dlc-figBox,.dlc-figNode,.dlc-figShapeUnit,.dlc-figEdge{animation:none!important;opacity:1;transform:none}}
.dlc-figLink.is-focus{stroke:var(--dsw-alias-brand-primary,#4f6ef7);stroke-width:2.8}
.dlc-figLinkLabel{fill:var(--dsw-alias-brand-primary,#4f6ef7);font-size:11px;paint-order:stroke;stroke:#fffdf8;stroke-width:4px;stroke-linejoin:round}
.dlc-figArrow{fill:var(--dsw-alias-brand-primary,#4f6ef7)}
.dlc-figLine{fill:none;stroke:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 62%,var(--dsw-alias-border-l2,#e5e7eb));stroke-width:2;stroke-dasharray:6 4}
.dlc-figLine.is-focus{stroke:var(--dsw-alias-brand-primary,#4f6ef7);stroke-width:2.8}
.dlc-figShape{fill:none;stroke:var(--dsw-alias-border-l2,#e5e7eb);stroke-width:1.5}
.dlc-figShape.is-focus{stroke:var(--dsw-alias-brand-primary,#4f6ef7);stroke-width:2.4}
.dlc-figShapeText{fill:var(--dsw-alias-label-primary,#1f2328);font-size:13px}
.dlc-figText{fill:var(--dsw-alias-label-primary,#1f2328);font-weight:600}
.dlc-figText.is-focus{fill:var(--dsw-alias-brand-primary,#4f6ef7)}
.dlc-figLine.is-solid{stroke-dasharray:none}
.dlc-figBrace{fill:none;stroke:var(--dsw-alias-label-secondary,#5c6570);stroke-width:1.5;stroke-linejoin:round}
.dlc-figBrace.is-solid{stroke-dasharray:none}
.dlc-figBrace.is-focus{stroke:var(--dsw-alias-brand-primary,#4f6ef7);stroke-width:2}
.dlc-figBraceText{fill:var(--dsw-alias-label-secondary,#5c6570);font-size:12px;paint-order:stroke;stroke:#fffdf8;stroke-width:4px;stroke-linejoin:round}
.dlc-figShape.is-tone-brand{fill:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 10%,transparent);stroke:var(--dsw-alias-brand-primary,#4f6ef7)}
.dlc-figShape.is-tone-success{fill:color-mix(in srgb,var(--dsw-alias-state-success-primary,#297a4b) 10%,transparent);stroke:var(--dsw-alias-state-success-primary,#297a4b)}
.dlc-figShape.is-tone-warn{fill:color-mix(in srgb,var(--dsw-alias-state-warn-primary,#9a6700) 10%,transparent);stroke:var(--dsw-alias-state-warn-primary,#9a6700)}
.dlc-figShape.is-tone-danger{fill:color-mix(in srgb,var(--dsw-alias-state-error-primary,#c62828) 10%,transparent);stroke:var(--dsw-alias-state-error-primary,#c62828)}
.dlc-figShape.is-tone-neutral{fill:color-mix(in srgb,var(--dsw-alias-label-secondary,#5c6570) 10%,transparent);stroke:var(--dsw-alias-border-l2,#e5e7eb)}
.dlc-figShape.is-hollow{fill:none}
.dlc-figText.is-tone-brand,.dlc-figShapeText.is-tone-brand,.dlc-figBraceText.is-tone-brand{fill:var(--dsw-alias-brand-primary,#4f6ef7)}
.dlc-figText.is-tone-success,.dlc-figShapeText.is-tone-success,.dlc-figBraceText.is-tone-success{fill:var(--dsw-alias-state-success-primary,#297a4b)}
.dlc-figText.is-tone-warn,.dlc-figShapeText.is-tone-warn,.dlc-figBraceText.is-tone-warn{fill:var(--dsw-alias-state-warn-primary,#9a6700)}
.dlc-figText.is-tone-danger,.dlc-figShapeText.is-tone-danger,.dlc-figBraceText.is-tone-danger{fill:var(--dsw-alias-state-error-primary,#c62828)}
.dlc-figText.is-tone-neutral,.dlc-figShapeText.is-tone-neutral,.dlc-figBraceText.is-tone-neutral{fill:var(--dsw-alias-label-secondary,#5c6570)}
.dlc-figLine.is-tone-brand{stroke:var(--dsw-alias-brand-primary,#4f6ef7)}
.dlc-figLine.is-tone-success{stroke:var(--dsw-alias-state-success-primary,#297a4b)}
.dlc-figLine.is-tone-warn{stroke:var(--dsw-alias-state-warn-primary,#9a6700)}
.dlc-figLine.is-tone-danger{stroke:var(--dsw-alias-state-error-primary,#c62828)}
.dlc-figLine.is-tone-neutral{stroke:var(--dsw-alias-label-secondary,#5c6570)}
.dlc-figBrace.is-tone-brand{stroke:var(--dsw-alias-brand-primary,#4f6ef7)}
.dlc-figBrace.is-tone-success{stroke:var(--dsw-alias-state-success-primary,#297a4b)}
.dlc-figBrace.is-tone-warn{stroke:var(--dsw-alias-state-warn-primary,#9a6700)}
.dlc-figBrace.is-tone-danger{stroke:var(--dsw-alias-state-error-primary,#c62828)}
.dlc-codeScroll{display:block;flex:1;min-height:0;overflow-y:auto;overflow-x:auto;scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--dsw-alias-label-tertiary,#8b93a1) 60%,transparent) transparent}
.dlc-codeScroll::-webkit-scrollbar{width:6px}
.dlc-codeScroll::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--dsw-alias-label-tertiary,#8b93a1) 55%,transparent);border-radius:3px}
.dlc-codeScroll code{display:block;font:inherit;white-space:pre}
.dlc-codeLine{display:block;min-height:1.7em;border-radius:3px;padding:1px 4px}
.dlc-tok-keyword{color:var(--dlc-code-keyword);font-weight:600}
.dlc-tok-type{color:var(--dlc-code-type)}
.dlc-tok-function{color:var(--dlc-code-function)}
.dlc-tok-property{color:var(--dlc-code-property)}
.dlc-tok-string{color:var(--dlc-code-string)}
.dlc-tok-number{color:var(--dlc-code-number)}
.dlc-tok-comment{color:var(--dlc-code-comment);font-style:italic}
.dlc-tok-regex{color:var(--dlc-code-regex)}
.dlc-tok-decorator{color:var(--dlc-code-decorator)}
.dlc-tok-tag{color:var(--dlc-code-tag)}
.dlc-tok-attribute{color:var(--dlc-code-attribute)}
.dlc-tok-punct{color:inherit}
.dlc-tok-plain{color:inherit}
.dlc-codeLine.is-pulsing{animation:dlc-codePulse 1.65s ease-in-out infinite}
@keyframes dlc-codePulse{
  0%,100%{background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 11%,transparent);box-shadow:inset 3px 0 0 var(--dsw-alias-brand-primary,#4f6ef7)}
  50%{background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 22%,transparent);box-shadow:inset 3px 0 0 var(--dsw-alias-brand-primary,#4f6ef7),0 0 0 3px color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 18%,transparent)}
}
.dlc-wire.is-in.is-flow{stroke-dasharray:6 4;animation:dlc-wireFlow 1.8s linear infinite}
@keyframes dlc-wireFlow{0%{stroke-dashoffset:0}to{stroke-dashoffset:-10}}

.dlc-crash{height:100%;padding:26px;overflow:auto;background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,#1f2328);font:12px/1.6 ui-monospace,SFMono-Regular,Consolas,monospace}.dlc-crash h2{margin:0 0 12px;font:600 18px/1.4 inherit}.dlc-crash pre{white-space:pre-wrap;padding:14px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:8px;background:var(--dsw-alias-bg-layer-2,#f6f8fa)}.dlc-crash button{margin-top:12px;padding:6px 12px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:6px;background:var(--dsw-alias-bg-layer-2,#f6f8fa);color:inherit}
.dlc-host,.dlc-panel{height:100%;min-height:0;min-width:0}.dlc-panel{position:relative;display:flex;flex-direction:column;width:100%;background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,#1f2328);font-family:inherit;overflow:hidden}
.dlc-panel *{box-sizing:border-box}.dlc-panel button,.dlc-panel select{font:inherit}.dlc-panel button{cursor:pointer}.dlc-panel button:disabled{cursor:default;opacity:.55}
.dlc-topbar{flex:none;min-width:0;width:100%;min-height:82px;padding:16px 26px;display:flex;align-items:center;justify-content:space-between;gap:20px;border-bottom:1px solid var(--dsw-alias-border-l2,#e5e7eb);background:var(--dsw-alias-bg-layer-1,#fff)}
.dlc-heading,.dlc-titleRow,.dlc-topActions,.dlc-actions,.dlc-cardHead,.dlc-titleWithBadge,.dlc-currentFoot,.dlc-eyebrow,.dlc-chips,.dlc-progressMeta{display:flex;align-items:center}.dlc-heading{gap:12px;min-width:0}.dlc-mark{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;color:var(--dsw-alias-brand-primary,#4f6ef7);background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 10%,transparent)}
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
radial-gradient(circle at 82% 4%,rgba(47,107,82,.055),transparent 38%),
#eef2ea;overflow:hidden}
.dlc-lectureHead{flex:none;height:64px;padding:0 20px;display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:1px solid var(--dsw-alias-border-l2,#e5e7eb);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#fff) 88%,transparent);backdrop-filter:blur(10px);z-index:6}
.dlc-lectureTitle{display:flex;align-items:center;gap:12px;min-width:0}.dlc-lectureTitleText{min-width:0}
.dlc-lectureTitle h1{margin:2px 0 0;font-size:15px;line-height:20px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dlc-lectureBack{flex:none;width:34px;height:34px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:9px;background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-secondary,#5c6570);display:grid;place-items:center}
.dlc-lectureBack:hover{background:var(--dsw-alias-interactive-bg-hover,#f0f2f5);color:var(--dsw-alias-label-primary,#1f2328)}
.dlc-lectureActions{display:flex;align-items:center;gap:8px;min-width:0}.dlc-lectureMeta{font-size:10px;color:var(--dsw-alias-label-tertiary,#8b93a1);white-space:nowrap;font-variant-numeric:tabular-nums}
.dlc-outline{position:absolute;top:64px;right:18px;z-index:40;width:min(340px,calc(100% - 36px));max-height:64vh;display:flex;flex-direction:column;border-radius:14px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);background:var(--dsw-alias-bg-layer-1,#fff);box-shadow:0 18px 48px rgba(15,23,42,.18);overflow:hidden}
.dlc-outlineHead{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-bottom:1px solid var(--dsw-alias-border-l2,#e5e7eb);font-size:12px;font-weight:700;color:var(--dsw-alias-label-secondary,#5c6570);letter-spacing:.04em}
.dlc-outlineClose{width:24px;height:24px;border:0;background:none;color:inherit;display:grid;place-items:center;border-radius:7px}
.dlc-outlineClose:hover{background:var(--dsw-alias-interactive-bg-hover,#f0f2f5)}
.dlc-outlineList{list-style:none;margin:0;padding:6px;overflow:auto;display:flex;flex-direction:column;gap:2px}
.dlc-outlineItem{width:100%;display:grid;grid-template-columns:28px 1fr auto;align-items:center;gap:10px;padding:9px 10px;border:0;border-radius:9px;background:none;text-align:left;font:inherit;color:var(--dsw-alias-label-primary,#1f2328);font-size:13px}
.dlc-outlineItem:hover{background:var(--dsw-alias-interactive-bg-hover,#f0f2f5)}
.dlc-outlineItem.is-current{background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 10%,transparent);font-weight:650}
.dlc-outlineItem.is-done{color:var(--dsw-alias-label-secondary,#5c6570)}
.dlc-outlineNum{font-variant-numeric:tabular-nums;font-size:11px;font-weight:700;color:var(--dsw-alias-label-tertiary,#8a929c)}
.dlc-outlineTitle{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dlc-outlineState{font-size:11px;color:var(--dsw-alias-label-tertiary,#8a929c)}
.dlc-outlineItem.is-current .dlc-outlineState{color:var(--dsw-alias-brand-primary,#4f6ef7)}
.dlc-voicePill{height:32px;display:inline-flex;align-items:center;gap:6px;padding:0 10px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:999px;background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-secondary,#5c6570);font-size:11px;white-space:nowrap}
.dlc-voicePill:hover{background:var(--dsw-alias-interactive-bg-hover,#f0f2f5)}
.dlc-voicePill.is-static,.dlc-voicePill.is-static:hover{cursor:default;background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-tertiary,#8b93a1)}
/* Lesson switcher: a taught board must stay reachable after the plan moves on. */
.dlc-lessonPick{height:32px;min-width:0;display:inline-flex;align-items:center;gap:6px;padding:0 10px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:999px;background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-secondary,#5c6570);font-size:11px}
.dlc-lessonPick svg{flex:none;opacity:.8}
.dlc-lessonPick select{min-width:0;max-width:190px;border:0;background:transparent;color:inherit;font:inherit;padding:0;cursor:pointer;text-overflow:ellipsis}
.dlc-lessonPick select:focus-visible{outline:2px solid var(--dsw-alias-border-focus,#4f6ef7);outline-offset:2px;border-radius:6px}
.dlc-lessonPick:hover{background:var(--dsw-alias-interactive-bg-hover,#f0f2f5)}
.dlc-ghostButton{height:32px;display:inline-flex;align-items:center;gap:6px;padding:0 10px;border:1px solid transparent;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary,#5c6570);font-size:11px;white-space:nowrap}
.dlc-ghostButton:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,#f0f2f5);color:var(--dsw-alias-label-primary,#1f2328)}

.dlc-boardViewport{position:relative;flex:1;min-height:0;overflow:hidden;cursor:grab;touch-action:none;background:radial-gradient(120% 80% at 50% -12%,#f7f9f3 0%,transparent 58%),linear-gradient(180deg,#edf1e8 0%,#e6ece1 58%,#dfe6da 100%)}
.dlc-boardViewport.is-dragging{cursor:grabbing}
.dlc-boardSheet{position:absolute;border:1px solid #cbd6cb;border-left:3px solid #c9d9cb;border-radius:8px;background:#fffef9;box-shadow:0 30px 58px rgba(23,37,31,.13),0 3px 0 rgba(255,255,255,.9) inset,0 0 0 1px rgba(255,255,255,.7) inset;transition:opacity .4s ease,border-color .3s ease,box-shadow .3s ease}
.dlc-boardSheet:before{content:'';position:absolute;inset:30px 0 34px;border-radius:0 0 7px 7px;background-image:linear-gradient(90deg,rgba(83,112,92,.055) 1px,transparent 1px),linear-gradient(rgba(83,112,92,.045) 1px,transparent 1px);background-size:28px 28px;pointer-events:none}
.dlc-boardSheet.is-past{opacity:.82}
.dlc-boardSheet.is-current{border-color:#a9c4ad;border-left-color:#235c47;box-shadow:0 34px 64px rgba(23,37,31,.17),0 0 0 1px rgba(35,92,71,.08)}
.dlc-boardSheetHead{position:absolute;left:0;right:0;top:0;height:29px;display:flex;align-items:center;justify-content:space-between;padding:0 15px;border-bottom:1px solid #e7ede4;background:linear-gradient(180deg,#fbfcf8,#f5f8f1);border-radius:8px 8px 0 0;color:#93a194;font-family:'Segoe UI','PingFang SC',sans-serif;font-size:8px;line-height:10px;letter-spacing:.18em;font-weight:600}
.dlc-boardSheetHead b{font-family:Arial,'Microsoft YaHei',sans-serif;font-size:15px;line-height:17px;letter-spacing:-.02em;color:#235c47;font-variant-numeric:tabular-nums}
.dlc-boardSheetFoot{position:absolute;left:0;right:0;bottom:0;height:34px;display:flex;align-items:center;gap:10px;padding:0 15px;border-top:1px solid #edf1e8;background:#fbfcf8;border-radius:0 0 8px 8px;font-family:'Segoe UI','PingFang SC',sans-serif;color:#87958a;font-size:8px;line-height:11px}
.dlc-boardSheetTitle{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;letter-spacing:.02em}
.dlc-boardSheetDots{flex:none;display:flex;align-items:center;gap:3px;margin-left:auto}
.dlc-boardSheetDots i{width:4px;height:4px;border-radius:50%;background:#d7e0d5}
.dlc-boardSheetDots i.is-on{width:11px;border-radius:99px;background:#235c47}
.dlc-boardSheetPage{flex:none;color:#235c47;font-weight:650;font-variant-numeric:tabular-nums;letter-spacing:.05em}
.dlc-boardSheetTray{position:absolute;left:36px;bottom:-12px;width:182px;height:11px;display:flex;align-items:flex-start;gap:0;padding:0 22px;border:1px solid #c3ccc1;border-top:0;border-radius:0 0 5px 5px;background:linear-gradient(180deg,#e8ebe4,#c9d1c6);box-shadow:0 7px 12px rgba(23,37,31,.13)}
.dlc-boardSheetTray i{width:4px;height:13px;margin-top:-9px;border-radius:2px 2px 1px 1px;transform:rotate(-4deg)}
.dlc-boardSheetTray i.is-green{background:#235c47}.dlc-boardSheetTray i.is-amber{background:#d7a640;margin-left:9px}.dlc-boardSheetTray i.is-ink{background:#35413a;margin-left:7px}
.dlc-boardWorld{position:absolute;left:0;top:0;transform-origin:0 0;transition:transform .55s cubic-bezier(.2,.8,.2,1);will-change:transform}
.dlc-boardWorld,.dlc-boardWorld *{box-sizing:border-box}
.dlc-boardWorld.is-dragging{transition:none}
.dlc-boardWires{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}
.dlc-wire{fill:none;stroke:#b5c6b7;stroke-width:1.7;opacity:.2;stroke-dasharray:1;stroke-dashoffset:1;transition:opacity .6s ease,stroke-dashoffset 1.1s cubic-bezier(.3,.8,.3,1)}
.dlc-wire.is-in{opacity:.72;stroke-dashoffset:0}
.dlc-wire.is-chain{stroke:#6d9279;stroke-width:2}
.dlc-wireArrow{fill:#4f7d63}
.dlc-bnode{position:absolute;border:1px solid #e3e8df;border-radius:14px;background:#fffdf8;box-shadow:0 6px 18px rgba(37,52,42,.045);overflow:hidden;opacity:0;transform:translateY(16px) scale(.975);transition:opacity .46s ease,transform .46s cubic-bezier(.2,.8,.2,1),border-color .2s,box-shadow .2s;cursor:default}
.dlc-bnode.is-in{opacity:1;transform:none}
.dlc-bnode.is-in.is-dim{opacity:.14}
.dlc-bnode.is-active{border-color:rgba(47,107,82,.38);box-shadow:0 10px 24px rgba(47,107,82,.07)}
.dlc-bnode.is-title{padding:15px 22px;background:linear-gradient(135deg,rgba(47,107,82,.045),rgba(255,253,248,0) 64%)}
.dlc-bnodeKicker{color:#7a8a7e;font-size:9px;font-weight:600;letter-spacing:.14em;text-transform:uppercase}
.dlc-boardSheet ~ .dlc-bnode.is-title .dlc-bnodeKicker{display:none}
.dlc-bnode.is-title h3{margin:6px 0 0;font-size:20px;line-height:29px;letter-spacing:-.1px;font-weight:300;color:#2a382f}
.dlc-bnode.is-text{padding:18px 22px}
.dlc-bnode.is-text p{margin:0;color:#415046;font-size:14px;line-height:23px;font-weight:400}
.dlc-bnode.is-in.is-dim{opacity:.14;filter:saturate(.35);pointer-events:none;transition:opacity .3s ease}
.dlc-bnode.is-teachingTitle{padding:0 0 12px;border:0;border-bottom:1px solid rgba(35,49,42,.12);border-radius:0;background:transparent;box-shadow:none}
.dlc-bnode.is-teachingTitle.is-active{border:0;border-bottom:1px solid rgba(47,107,82,.34);box-shadow:none}
.dlc-bnode.is-teachingTitle h3{font-family:"Microsoft YaHei","PingFang SC","Noto Sans SC","Source Han Sans SC",system-ui,sans-serif;font-size:22px;line-height:31px;font-weight:300;color:#27352d;letter-spacing:-.1px}
.dlc-bnode.is-step{padding:7px 18px 7px 40px;border:0;border-radius:8px;background:transparent;box-shadow:none;overflow:visible;transition:background .3s ease}
.dlc-bnode.is-step.is-active{border:0;box-shadow:none;background:linear-gradient(90deg,rgba(47,107,82,.055),rgba(47,107,82,0) 68%)}
.dlc-bnode.is-step.is-speaking{background:linear-gradient(90deg,rgba(47,107,82,.095),rgba(47,107,82,0) 74%)}
.dlc-bnode.is-step.is-speaking .dlc-stepTick{background:#235c47;box-shadow:0 0 0 3px rgba(35,92,71,.1)}
.dlc-bnode.is-step.is-in:not(.is-active) .dlc-stepText{opacity:.75}
.dlc-stepTick{position:absolute;left:18px;top:12px;bottom:12px;width:2px;border-radius:2px;background:#d8dfd6;transform:scaleY(0);transform-origin:top;animation:dlc-stepTick .42s ease-out .08s forwards}
@keyframes dlc-stepTick{to{transform:scaleY(1)}}
.dlc-stepText{margin:0;color:#415046;font-family:"Microsoft YaHei","PingFang SC","Noto Sans SC","Source Han Sans SC",system-ui,sans-serif;font-size:17px;line-height:1.64;font-weight:300;letter-spacing:0;white-space:pre-line;transition:opacity .3s ease}
.dlc-bnode.is-question .dlc-stepTick,.dlc-bnode.is-check .dlc-stepTick{background:#c9a35c}
.dlc-bnode.is-conclusion .dlc-stepTick{background:#3f7359;width:3px}
.dlc-bnode.is-answer .dlc-stepTick{background:#3f7359}
.dlc-bnode.is-question .dlc-stepText{font-size:24px;line-height:1.44;font-weight:300;letter-spacing:-.2px;color:#24322a}
.dlc-bnode.is-example .dlc-stepText{font-size:19px;line-height:1.58;font-weight:300}
.dlc-bnode.is-compare .dlc-stepText{font-size:18px;line-height:1.62;font-weight:300}
.dlc-bnode.is-conclusion .dlc-stepText{font-size:20px;line-height:1.52;font-weight:400;color:#2f6b52;letter-spacing:-.1px}
.dlc-bnode.is-check .dlc-stepText{font-size:19px;line-height:1.55;font-weight:300;color:#3f4e45}
.dlc-bnode.is-answer .dlc-stepText{font-size:19px;line-height:1.55;font-weight:400;color:#2f6b52}
.dlc-inkMark{color:inherit;background-color:transparent;background-repeat:no-repeat;border:0;border-radius:0;font-weight:inherit;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.dlc-inkMark.is-underline{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 12' preserveAspectRatio='none'%3E%3Cpath d='M2 7 C 20 3 34 10 52 6 S 88 9 118 5' fill='none' stroke='%23b8863b' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E");background-position:0 96%;background-size:0 .52em;padding-bottom:.04em}
.dlc-bnode.is-in .dlc-inkMark.is-underline{animation:dlc-inkUnder .5s ease-out .35s both}
@keyframes dlc-inkUnder{from{background-size:0 .52em}to{background-size:100% .52em}}
.dlc-inkMark.is-circle{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 44' preserveAspectRatio='none'%3E%3Cpath d='M17 7 C 39 1 92 2 110 12 C 121 21 105 35 74 39 C 42 43 9 38 4 25 C 1 17 6 10 17 7 Z' fill='none' stroke='%23b8863b' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");background-position:center;background-size:0 100%;margin:0 .05em;padding:.08em .42em}
.dlc-bnode.is-in .dlc-inkMark.is-circle{animation:dlc-inkCircle .5s ease-out .35s both}
@keyframes dlc-inkCircle{from{background-size:0 100%}to{background-size:100% 100%}}
.dlc-inkMark.is-highlight{background-image:linear-gradient(180deg,rgba(255,214,102,0) 10%,rgba(255,214,102,.55) 10%,rgba(255,214,102,.55) 90%,rgba(255,214,102,0) 90%);background-position:0 55%;background-size:0 .9em;padding:0 .08em}
.dlc-bnode.is-in .dlc-inkMark.is-highlight{animation:dlc-inkHighlight .45s ease-out .3s both}
@keyframes dlc-inkHighlight{from{background-size:0 .9em}to{background-size:100% .9em}}
.dlc-codeLine.is-blank{color:transparent;user-select:none}
.dlc-streamCaret{display:inline-block;width:2px;height:14px;margin-left:3px;vertical-align:-3px;border-radius:1px;background:#3f7359;animation:dlc-caret 1s steps(1,end) infinite}
@keyframes dlc-caret{50%{opacity:0}}
.dlc-bnode.is-writing{border-color:rgba(47,107,82,.28)}
.dlc-bnode.is-bullet{display:flex;align-items:flex-start;padding:12px 20px;border-color:transparent;background:transparent;box-shadow:none}
.dlc-bnodeBullet{display:flex;gap:12px;margin:0;color:#35433b;font-size:13px;line-height:22px;font-weight:400}
.dlc-bnodeDot{flex:none;width:6px;height:6px;margin-top:8px;border-radius:50%;background:#6f9a83;box-shadow:0 0 0 4px rgba(47,107,82,.07)}
.dlc-bnode.is-figure{display:flex;flex-direction:column;padding:14px 16px;overflow:hidden}
.dlc-bnode.is-code{display:flex;flex-direction:column;padding:14px 16px;border-color:#e0e6dc;border-radius:10px;background:#f7f8f2;box-shadow:none;overflow:hidden;min-height:120px}
.dlc-bnodeCodeHead{flex:none;display:flex;align-items:center;justify-content:space-between;gap:10px;min-width:0;color:#7d8a80;font-size:8.5px;font-weight:600;letter-spacing:.13em}
.dlc-bnodeCodeHead span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dlc-bnodeCodeHead small{flex-shrink:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:right;color:#9aa69d;font-size:8.5px;font-weight:400;letter-spacing:.04em}
.dlc-bnode.is-code pre{flex:1;min-height:0;max-height:none;margin:10px 0 0;color:#35443b;font:11.5px/1.7 ui-monospace,SFMono-Regular,Consolas,monospace;font-weight:400;white-space:pre;overflow:auto}
.dlc-codeLine.is-marked{background:rgba(47,107,82,.075);box-shadow:inset 2px 0 0 #6f9a83;border-radius:2px;padding:1px 5px 1px 7px;margin-left:-7px}
.dlc-bnode.is-practice{padding:0 8px;border:0;border-radius:0;background:transparent;box-shadow:none;overflow:visible;cursor:default}
.dlc-bnode.is-practice.is-active{border:0;box-shadow:none}
.dlc-practiceMark{display:flex;align-items:center;gap:10px;color:#8b7442;font-size:9px;font-weight:600;letter-spacing:.16em;text-transform:uppercase}
.dlc-practiceMark:before{content:'';width:22px;height:2px;border-radius:2px;background:currentColor;transform:rotate(-2deg)}
.dlc-practiceMark small{margin-left:auto;color:#98a39b;font-size:9px;font-weight:400;letter-spacing:0;text-transform:none}
.dlc-bnode.is-practice h4{margin:11px 0 0;font-size:15.5px;line-height:22px;font-weight:400;color:#2c3a32;letter-spacing:0}
.dlc-practiceChoices{display:grid;margin-top:10px;border-top:1px dashed rgba(38,52,44,.16)}
.dlc-practiceChoice{display:flex;align-items:flex-start;gap:11px;width:100%;padding:7px 4px;border:0;border-bottom:1px dashed rgba(38,52,44,.12);background:transparent;color:#3b4941;font:inherit;font-size:12.5px;font-weight:400;line-height:18px;text-align:left;cursor:pointer;transition:background .16s,color .16s}
.dlc-practiceChoice:hover:not(:disabled){background:rgba(47,107,82,.045)}
.dlc-practiceChoice:disabled{opacity:1;cursor:default}
.dlc-practiceLetter{flex:none;display:grid;place-items:center;width:22px;height:22px;margin-top:-1px;border:1px solid rgba(38,52,44,.22);border-radius:50%;color:#637168;font-size:10px;font-weight:500;line-height:1;transition:border-color .16s,color .16s,background .16s}
.dlc-practiceChoice.is-chosen .dlc-practiceLetter{border-color:#3f7359;color:#2f6b52;background:rgba(47,107,82,.06)}
.dlc-practiceChoice.is-correct .dlc-practiceLetter{border-color:#3f7359;background:rgba(47,107,82,.1);color:#2f6b52}
.dlc-practiceChoice.is-wrong .dlc-practiceLetter{border-color:#b4595b;background:rgba(180,89,91,.08);color:#a34c4e}
.dlc-practiceChoice.is-correct .dlc-practiceOptionText{color:#2f6b52}
.dlc-practiceChoice.is-wrong .dlc-practiceOptionText{color:#a34c4e}
.dlc-practiceActions{display:flex;align-items:center;gap:18px;margin-top:15px}
.dlc-practiceSubmit,.dlc-practiceSkip,.dlc-practiceContinue{padding:3px 0;border:0;border-bottom:1px solid currentColor;background:transparent;font:inherit;font-size:12px;font-weight:500;cursor:pointer}
.dlc-practiceSubmit{color:#2f6b52}
.dlc-practiceSubmit:disabled{border-color:transparent;color:#a0aba3;cursor:default}
.dlc-practiceSkip{border-color:transparent;color:#7c8980;font-weight:400}
.dlc-practiceSkip:hover{color:#26342c}
.dlc-practiceReply{margin-top:15px;padding-top:13px;border-top:1px dashed rgba(38,52,44,.16)}
.dlc-practiceReply strong{display:block;font-size:13px;font-weight:500}
.dlc-practiceReply strong.is-correct{color:#2f6b52}
.dlc-practiceReply strong.is-wrong{color:#a34c4e}
.dlc-practiceReply strong.is-skipped{color:#7b6337}
.dlc-practiceContinue{display:inline-flex;align-items:center;gap:6px;margin-top:13px;color:#2f6b52}
.dlc-practiceContinue:hover{color:#25543f}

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
.dlc-generationHint.is-warning{color:var(--dlc-amber-ink)}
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
.dlc-startActions{display:flex;flex-wrap:wrap;align-items:center;gap:9px;margin-top:20px}
.dlc-startNext{display:flex;width:100%;min-height:42px;margin-top:20px;font-size:13px;letter-spacing:.01em}
.dlc-startNext+.dlc-startActions{margin-top:10px}

.dlc-boardStatus{position:absolute;left:18px;bottom:14px;z-index:4;display:flex;align-items:center;gap:8px;padding:6px 10px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#fff) 86%,transparent);backdrop-filter:blur(6px);color:var(--dsw-alias-label-secondary,#5c6570);font-size:10px;pointer-events:none}
.dlc-liveDot{width:7px;height:7px;border-radius:50%;background:var(--dsw-alias-label-tertiary,#8b93a1)}
.dlc-liveDot.is-live{background:var(--dsw-alias-state-success-primary,#297a4b);box-shadow:0 0 0 4px color-mix(in srgb,var(--dsw-alias-state-success-primary,#297a4b) 14%,transparent);animation:dlc-live 1.8s ease-in-out infinite}
@keyframes dlc-live{50%{opacity:.58}}
.dlc-boardRatio{font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-tertiary,#8b93a1)}
.dlc-boardZoom{position:absolute;right:16px;bottom:14px;z-index:4;display:flex;align-items:center;gap:5px;padding:4px 7px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#fff) 86%,transparent);backdrop-filter:blur(6px);color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:10px}
.dlc-boardZoom button{width:26px;height:26px;display:grid;place-items:center;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary,#5c6570)}
.dlc-boardZoom button:hover{background:var(--dsw-alias-interactive-bg-hover,#f0f2f5)}
.dlc-boardZoom.is-manual{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 36%,var(--dsw-alias-border-l2,#e5e7eb))}.dlc-boardManual{color:var(--dsw-alias-brand-primary,#4f6ef7);padding:0 3px}

.dlc-dock{position:relative;z-index:5;flex:none;padding:0 18px 12px;background:linear-gradient(180deg,transparent,color-mix(in srgb,var(--dsw-alias-bg-layer-2,#f6f8fa) 92%,transparent) 30%)}
.dlc-dockInner{max-width:980px;margin:0 auto;padding:10px 15px 11px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:15px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#fff) 94%,transparent);box-shadow:0 14px 38px color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 8%,transparent);backdrop-filter:blur(10px)}
.dlc-segments{display:flex;gap:5px}.dlc-segments span{flex:1;height:4px;border-radius:4px;background:color-mix(in srgb,var(--dsw-alias-label-primary,#1f2328) 11%,transparent);overflow:hidden}.dlc-segments span.is-done{background:var(--dsw-alias-state-success-primary,#297a4b)}.dlc-segments span.is-active{background:var(--dsw-alias-brand-primary,#4f6ef7);box-shadow:0 0 8px color-mix(in srgb,var(--dsw-alias-brand-primary,#4f6ef7) 60%,transparent)}.dlc-segments.is-readonly span{cursor:default}
.dlc-dockRow{display:flex;align-items:center;gap:13px;margin-top:9px}.dlc-dockControls{flex:none;display:flex;align-items:center;gap:7px}.dlc-dockPlay{width:42px;height:42px;border:0;border-radius:50%;display:grid;place-items:center;background:var(--dsw-alias-button-primary-fill,var(--dsw-alias-brand-primary,#4f6ef7));color:var(--dsw-alias-label-primary-foreground,#fff)}.dlc-dockPlay:hover:not(:disabled){filter:brightness(1.07)}
.dlc-dockControls.is-board{gap:8px}
.dlc-dockRateWrap{position:relative;display:inline-flex;flex:none}
.dlc-dockRate{min-width:58px;padding:0 9px;display:inline-flex;align-items:center;justify-content:center;gap:4px;font-variant-numeric:tabular-nums;letter-spacing:-.01em}
.dlc-dockRate[aria-expanded="true"]{border-color:var(--dlc-accent,#4f6ef7);background:var(--dlc-bg-surface,#fff);box-shadow:0 0 0 3px var(--dlc-focus-glow,rgba(79,110,247,.12))}
.dlc-dockRateChev{flex:none;color:var(--dlc-subtle-ink,#8b93a1);transition:transform .16s ease}
.dlc-dockRate[aria-expanded="true"] .dlc-dockRateChev{transform:rotate(180deg)}
.dlc-rateMenu{position:absolute;z-index:40;left:0;bottom:calc(100% + 8px);min-width:116px;max-width:calc(100vw - 24px);display:flex;flex-direction:column;gap:2px;padding:6px;border:1px solid var(--dlc-border-strong,#cfc8b8);border-radius:12px;background:var(--dlc-bg-surface,#fff);box-shadow:var(--dlc-shadow-soft,0 16px 40px rgba(34,42,38,.14));color:var(--dlc-ink,#1f2328);transform-origin:bottom left;animation:dlc-rateMenuIn .15s ease-out both}
.dlc-rateMenu[hidden]{display:none}
.dlc-rateOption{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:34px;padding:7px 10px;border:0;border-radius:8px;background:transparent;color:inherit;font-size:13px;font-weight:500;text-align:left;white-space:nowrap;font-variant-numeric:tabular-nums;cursor:pointer}
.dlc-rateOption:hover,.dlc-rateOption:focus-visible{background:var(--dlc-bg-subtle,#f0f2f5);outline:none}
.dlc-rateOption:focus-visible{box-shadow:inset 0 0 0 1px var(--dlc-accent,#4f6ef7)}
.dlc-rateOption.is-selected{color:var(--dlc-accent,#4f6ef7);font-weight:650}
.dlc-rateOptionText{flex:1;min-width:0;text-align:left}
.dlc-rateCheck{flex:none;visibility:hidden;color:var(--dlc-accent,#4f6ef7)}
.dlc-rateOption.is-selected .dlc-rateCheck{visibility:visible}
@keyframes dlc-rateMenuIn{from{opacity:0;transform:translateY(4px) scale(.98)}to{opacity:1;transform:none}}
.dlc-dockStep{height:38px;padding:0 14px;border-radius:10px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);background:var(--dsw-alias-bg-l1,#fff);color:var(--dsw-alias-label-primary,#1f2328);font-size:13px;font-weight:640;white-space:nowrap}
.dlc-dockStep:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary,#4f6ef7)}
.dlc-dockStep:disabled{opacity:.45}
.dlc-dockStep.is-primary{border-color:transparent;background:var(--dsw-alias-button-primary-fill,var(--dsw-alias-brand-primary,#4f6ef7));color:var(--dsw-alias-label-primary-foreground,#fff)}
.dlc-dockStep.is-primary:hover:not(:disabled){filter:brightness(1.07)}.dlc-dockPlay .dlc-spinner{width:16px;height:16px;border-color:color-mix(in srgb,var(--dsw-alias-label-primary-foreground,#fff) 32%,transparent);border-top-color:var(--dsw-alias-label-primary-foreground,#fff)}
.dlc-dockText{flex:1;min-width:0}.dlc-dockKicker{display:block;color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:9px;letter-spacing:.06em}.dlc-dockText strong{display:block;margin-top:1px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-primary,#1f2328);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dlc-dockText p{margin:2px 0 0;color:var(--dsw-alias-label-secondary,#5c6570);font-size:10px;line-height:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dlc-dockRatePending{display:block;margin-top:1px;color:var(--dsw-alias-brand-primary,#4f6ef7);font-size:9px;line-height:13px}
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
.dlc-askAnswer.is-refuse{margin-bottom:12px;border-style:dashed;background:var(--dsw-alias-bg-layer-2,#f6f8fa)}
.dlc-askAnswer.is-refuse.is-hard{border-color:color-mix(in srgb,var(--dsw-alias-border-l2,#e5e7eb) 60%,var(--dsw-alias-label-secondary,#5c6570))}
.dlc-askAnswer.is-refuse h4{color:var(--dsw-alias-label-secondary,#5c6570)}
.dlc-askAnswer.is-refuse .dlc-askSummary{color:var(--dsw-alias-label-secondary,#5c6570)}
.dlc-askRefuseHint{margin:8px 0 0;color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:10px;line-height:17px}
.dlc-askRefuseNext{margin:10px 0 0;padding-top:9px;border-top:1px dashed var(--dsw-alias-border-l2,#e5e7eb);color:var(--dsw-alias-label-secondary,#5c6570);font-size:10px;line-height:17px}
@media(max-width:900px){.dlc-dockRow{gap:9px}.dlc-dockMeta{display:none}.dlc-dockAsk span{display:none}.dlc-dockRateLabel{display:none}.dlc-lectureMeta{display:none}.dlc-ghostButton span{display:none}.dlc-lessonPick select{max-width:104px}}
@media(max-width:640px){.dlc-lectureHead{padding:0 12px}.dlc-lectureTitle h1{font-size:13px}.dlc-voicePill{display:none}.dlc-lessonPick{max-width:132px}.dlc-dock{padding:0 10px 10px}.dlc-lectureEmpty{padding:26px}.dlc-startCard{padding:24px}.dlc-startCard h2{font-size:22px;line-height:29px}.dlc-boardStatus{display:none}.dlc-askPanel{left:10px;right:10px;bottom:84px;width:auto;max-height:calc(100% - 110px)}.dlc-askHistory{max-height:140px}}
@media(max-width:640px){.dlc-dockRow{flex-wrap:wrap}.dlc-dockText{order:1}.dlc-dockAsk{order:2}.dlc-dockControls.is-board{order:3;flex:1 1 100%;width:100%}}
@media(max-width:480px){.dlc-dockControls.is-board{gap:6px}.dlc-dockControls.is-board .dlc-dockStep{flex:1;min-width:0;padding:0 4px;font-size:11px}.dlc-dockControls.is-board .dlc-dockRate{flex:0 0 48px;min-width:48px;padding:0 4px;gap:0}.dlc-dockRateChev{display:none}.dlc-dockStepLabel{display:block;overflow:hidden;font-size:11px;line-height:14px;white-space:normal}}
/* Calm, editorial learning workspace. Scoped to the redesigned pages so the
   lecture board and settings surfaces keep their existing look. */
.dlc-panel{background:#f6f8f5;color:#17251f;--dlc-ink:#17251f;--dlc-muted:#627069;--dlc-line:#d7ded8;--dlc-green:#235c47;--dlc-green-2:#dce9e0;--dlc-green-3:#e5eee7;--dlc-lime:#d9ef9f;--dlc-amber:#e7b85c;--dlc-amber-bg:#f2eadb;--dlc-amber-ink:#8c652c}
.dlc-topbar{position:relative;z-index:8;flex:none;min-height:80px;padding:0 38px;display:flex;align-items:stretch;gap:24px;border-bottom:1px solid var(--dlc-line);background:#f6f8f5;color:var(--dlc-ink)}
.dlc-brand{display:flex;align-items:center;gap:11px;flex:none;min-width:190px;color:var(--dlc-green)}
.dlc-brandMark{width:34px;height:34px;display:grid;place-items:center;color:var(--dlc-green)}
.dlc-brandCopy{display:flex;flex-direction:column;gap:1px;min-width:0}
.dlc-brandCopy strong{font-size:17px;line-height:22px;font-weight:700;letter-spacing:-.35px;color:var(--dlc-ink)}
.dlc-brandCopy span{font-size:9px;line-height:13px;color:var(--dlc-muted);letter-spacing:.06em;white-space:nowrap}
.dlc-mainNav{display:flex;align-items:stretch;gap:30px;height:auto;margin:0 auto;padding:0;border:0;border-radius:0;background:transparent;min-width:0}
.dlc-mainNav button{position:relative;height:79px;padding:0 1px;border:0;border-radius:0;background:transparent;color:var(--dlc-muted);font-size:12px;line-height:1;font-weight:500;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.dlc-mainNav button svg{display:none}.dlc-mainNav button:hover{color:var(--dlc-ink)}
.dlc-mainNav button.is-active{color:var(--dlc-ink);font-weight:650;background:transparent;box-shadow:none}.dlc-mainNav button.is-active:after{content:'';position:absolute;left:0;right:0;bottom:-1px;height:2px;background:var(--dlc-green)}
.dlc-topActions{display:flex;align-items:center;justify-content:flex-end;gap:10px;flex:none;min-width:0;flex-wrap:nowrap}
.dlc-subject{max-width:min(460px,34vw);height:36px;padding:0 30px 0 12px;border:1px solid var(--dlc-line);border-radius:10px;background:#f9fbf8;color:var(--dlc-ink);font-size:10.5px;line-height:34px;text-overflow:ellipsis;white-space:nowrap;overflow:hidden}
.dlc-iconButton{width:34px;height:34px;flex:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:0;border:1px solid var(--dlc-line);border-radius:50%;background:transparent;color:var(--dlc-muted);font-size:10.5px;font-weight:500}
.dlc-iconButton:hover:not(:disabled){border-color:#bfcfc2;background:#eef3ee;color:var(--dlc-green)}
.dlc-lectureButton{width:auto;padding:0 13px;border-radius:999px;background:#eef3ee;border-color:#d2e0d4;color:var(--dlc-green)}
.dlc-menuButton{display:none;width:auto;height:36px;align-items:center;gap:6px;padding:0 10px;border:1px solid var(--dlc-line);border-radius:9px;background:transparent;color:var(--dlc-ink);font-size:11px}
.dlc-menuButton>span{font-size:11px}
.dlc-mobileMenu{position:absolute;top:100%;left:0;right:0;z-index:12;padding:8px 20px 14px;border-bottom:1px solid var(--dlc-line);background:#f6f8f5;box-shadow:0 14px 30px rgba(23,37,31,.08)}
.dlc-mobileNav{display:flex;flex-direction:column;gap:2px}
.dlc-mobileNav button{display:flex;align-items:center;gap:8px;padding:12px 8px;border:0;border-radius:7px;background:transparent;color:var(--dlc-muted);text-align:left;font-size:12px}
.dlc-mobileNav button.is-active{background:var(--dlc-green-3);color:var(--dlc-green);font-weight:600}.dlc-mobileNav button svg{display:none}
.dlc-content{flex:1;min-width:0;width:100%;min-height:0;overflow:auto;padding:0;background:#f6f8f5;color:var(--dlc-ink)}
.dlc-page{width:100%;max-width:1284px;margin:0 auto;padding:24px 36px 20px;font-family:'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif;color:var(--dlc-ink)}
.dlc-page button{font-family:inherit}.dlc-overline{font-size:9px;line-height:15px;font-weight:650;letter-spacing:.18em;text-transform:uppercase;color:var(--dlc-green)}
.dlc-titleHighlight{position:relative;z-index:0;white-space:nowrap;color:var(--dlc-ink)}
.dlc-titleHighlight:before{content:'';position:absolute;z-index:-1;left:-8px;right:-8px;top:58%;bottom:6%;background:var(--dlc-lime);transform:rotate(-1deg);border-radius:2px}
.dlc-homeHero{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(280px,.72fr);gap:30px;min-height:328px;padding:34px 42px;border-radius:24px;background:var(--dlc-green-3);overflow:hidden}
.dlc-homeHeroCopy{min-width:0;display:flex;flex-direction:column;justify-content:center}
.dlc-homeHero h1{margin:16px 0 18px;font-family:Arial,'Microsoft YaHei',sans-serif;font-size:56px;line-height:.96;font-weight:700;letter-spacing:-.065em;color:var(--dlc-ink);overflow-wrap:anywhere}
.dlc-homeGoal{max-width:520px;margin:0 0 24px;color:#475a51;font-size:12px;line-height:20px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.dlc-homeNext{color:var(--dlc-green);font-weight:500}
.dlc-homeActions{display:flex;align-items:center;gap:16px;flex-wrap:wrap}
.dlc-primaryAction{min-height:44px;padding:0 20px;display:inline-flex;align-items:center;justify-content:center;gap:14px;border:1px solid var(--dlc-green);border-radius:999px;background:var(--dlc-green);color:#fff;font-size:11.5px;font-weight:600;letter-spacing:.01em}
.dlc-primaryAction:hover:not(:disabled){background:#194b3a;border-color:#194b3a}.dlc-primaryAction svg{opacity:.85}
.dlc-secondaryAction{min-height:44px;padding:0 4px;display:inline-flex;align-items:center;gap:7px;border:0;background:transparent;color:var(--dlc-green);font-size:11px;text-decoration:underline;text-underline-offset:5px;text-decoration-color:#a8bdab}
.dlc-secondaryAction:hover{color:#153f2f;text-decoration-color:var(--dlc-green)}
.dlc-homeProgress{min-width:0;display:flex;flex-direction:column;align-items:flex-end;justify-content:center;gap:11px}
.dlc-lessonNumber{font-size:8.5px;line-height:12px;letter-spacing:.14em;color:var(--dlc-green);font-weight:650}
.dlc-bigRing{position:relative;width:178px;height:178px;margin:2px 4px 0 0;flex:none}
.dlc-bigRing svg{display:block;width:100%;height:100%}
.dlc-bigRingText{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;pointer-events:none}
.dlc-bigRingText strong{font-family:Arial,'Microsoft YaHei',sans-serif;font-size:40px;line-height:44px;letter-spacing:-.05em;color:var(--dlc-green);font-weight:700}
.dlc-bigRingText span{font-size:8px;line-height:12px;letter-spacing:.05em;color:#62766a}
.dlc-homeProgressCopy{text-align:right;display:flex;flex-direction:column;gap:2px}
.dlc-homeProgressCopy strong{font-size:10.5px;line-height:16px;font-weight:600;color:var(--dlc-ink)}
.dlc-homeProgressCopy span{font-size:9.5px;line-height:14px;color:#62766a}
.dlc-pointBars{display:flex;align-items:center;gap:5px;width:154px;margin-top:1px}
.dlc-pointBars i{flex:1;height:3px;border-radius:99px;background:rgba(35,92,71,.17)}.dlc-pointBars i.is-done{background:var(--dlc-green)}
.dlc-briefs{display:grid;grid-template-columns:1.06fr 1fr .84fr;gap:0;padding:23px 4px 24px;border-bottom:1px solid var(--dlc-line)}
.dlc-brief{position:relative;min-width:0;padding:3px 27px;display:flex;flex-direction:column;gap:6px;border-left:1px solid var(--dlc-line)}
.dlc-brief:first-child{border-left:0;padding-left:8px}.dlc-briefNext{display:grid;grid-template-columns:33px minmax(0,1fr);gap:11px;align-items:start}
.dlc-briefNumber{font-size:20px;line-height:27px;font-weight:400;letter-spacing:-.04em;color:var(--dlc-green);font-variant-numeric:tabular-nums;padding-top:2px}
.dlc-briefLabel{display:block;font-size:8.5px;line-height:13px;letter-spacing:.1em;text-transform:uppercase;color:var(--dlc-muted)}
.dlc-brief h2{max-width:320px;margin:0;font-size:13.5px;line-height:20px;font-weight:550;letter-spacing:-.01em;color:var(--dlc-ink);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.dlc-brief p{max-width:340px;margin:0;font-size:9.5px;line-height:15px;color:var(--dlc-muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.dlc-inlineLink{display:inline-flex;align-items:center;gap:4px;width:fit-content;margin-top:2px;padding:0;border:0;background:transparent;color:var(--dlc-green);font-size:9.5px;line-height:14px;text-decoration:underline;text-underline-offset:3px}
.dlc-inlineLink:hover{color:#153f2f}
/* Review queue: a ledger of due points, so no default bullets and no
   browser button chrome leak into the editorial homepage. */
.dlc-reviewQueue{margin-top:20px;border:1px solid var(--dlc-line);border-radius:18px;background:#fff;overflow:hidden}
.dlc-reviewHead{display:flex;align-items:flex-start;justify-content:space-between;gap:22px;padding:18px 24px 16px;border-bottom:1px solid var(--dlc-line);background:linear-gradient(180deg,#fbfdfa,#fff)}
.dlc-reviewHeadCopy{min-width:0}
.dlc-reviewHead h2{margin:6px 0;font-family:Arial,'Microsoft YaHei',sans-serif;font-size:21px;line-height:27px;font-weight:700;letter-spacing:-.045em;color:var(--dlc-ink)}
.dlc-reviewHead p{max-width:540px;margin:0;color:var(--dlc-muted);font-size:9.5px;line-height:15px}
.dlc-reviewCount{flex:none;display:flex;flex-direction:column;align-items:flex-end;min-width:82px;padding-left:22px;border-left:1px solid var(--dlc-line)}
.dlc-reviewCount strong{font-family:Arial,'Microsoft YaHei',sans-serif;font-size:28px;line-height:30px;font-weight:700;letter-spacing:-.055em;color:var(--dlc-green);font-variant-numeric:tabular-nums}
.dlc-reviewCount span{font-size:8px;line-height:12px;letter-spacing:.08em;color:var(--dlc-muted)}
.dlc-reviewList{list-style:none;margin:0;padding:0}
.dlc-reviewList>li+li{border-top:1px solid var(--dlc-line)}
.dlc-reviewItem{display:grid;grid-template-columns:26px minmax(0,1fr) 140px 86px 16px;align-items:center;gap:14px;width:100%;padding:12px 24px;border:0;border-radius:0;background:transparent;color:inherit;text-align:left;cursor:pointer;transition:background .16s ease}
.dlc-reviewItem:hover{background:rgba(35,92,71,.045)}
.dlc-reviewItem:focus-visible{outline:2px solid var(--dlc-green);outline-offset:-2px}
.dlc-reviewOrder{font-family:Arial,'Microsoft YaHei',sans-serif;font-size:12.5px;line-height:16px;font-weight:700;letter-spacing:-.02em;color:#b7c5ba;font-variant-numeric:tabular-nums}
.dlc-reviewBody{display:flex;flex-direction:column;gap:3px;min-width:0}
.dlc-reviewLesson{display:flex;align-items:center;gap:7px;min-width:0}
.dlc-reviewLesson strong{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:9.5px;line-height:13px;font-weight:600;color:#5d6e64}
.dlc-reviewLesson em{flex:none;padding:0 6px;border:1px solid #d9e4da;border-radius:999px;background:#f5f9f4;color:var(--dlc-green);font-size:7px;line-height:14px;font-style:normal;letter-spacing:.04em}
.dlc-reviewPointText{font-size:12px;line-height:18px;font-weight:550;letter-spacing:-.01em;color:var(--dlc-ink);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.dlc-reviewMeta{display:flex;flex-direction:column;gap:4px;min-width:0;padding-left:16px;border-left:1px solid #e3ebe4}
.dlc-reviewMastery{display:flex;align-items:center;gap:6px}
.dlc-reviewMasteryTrack{flex:none;width:52px;height:3px;border-radius:99px;background:#e3ebe4;overflow:hidden}
.dlc-reviewMasteryTrack i{display:block;height:100%;border-radius:inherit;background:var(--dlc-green)}
.dlc-reviewMastery small{font-size:7.5px;line-height:11px;color:var(--dlc-muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.dlc-reviewTimes{font-size:7.5px;line-height:11px;color:#7d8b82;white-space:nowrap}
.dlc-reviewDue{justify-self:end;padding:0 8px;border:1px solid #dfe8df;border-radius:999px;background:#f8fbf7;color:#5f7066;font-size:7.5px;line-height:19px;white-space:nowrap}
.dlc-reviewDue.is-overdue{border-color:#e7d4ae;background:var(--dlc-amber-bg);color:var(--dlc-amber-ink)}
.dlc-reviewGo{color:#b0beb3;transition:transform .16s ease,color .16s ease}
.dlc-reviewItem:hover .dlc-reviewGo{transform:translateX(2px);color:var(--dlc-green)}
.dlc-reviewMore{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:12px 26px;border-top:1px solid var(--dlc-line);background:#fbfdfa;color:var(--dlc-muted);font-size:9px;line-height:14px}
.dlc-reviewMore .dlc-inlineLink{margin-top:0;flex:none}
.dlc-subjects{margin-top:24px}
.dlc-sectionIntro{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;margin-bottom:6px}
.dlc-sectionIntro h2{margin:0;font-size:22px;line-height:29px;letter-spacing:-.045em;font-weight:650;color:var(--dlc-ink)}
.dlc-sectionIntro>span{font-size:9px;line-height:15px;letter-spacing:.08em;color:var(--dlc-muted)}
.dlc-subjectList{border-bottom:1px solid var(--dlc-line)}
.dlc-subjectRow{width:100%;display:grid;grid-template-columns:43px minmax(0,1fr) 196px 110px;align-items:center;gap:18px;min-height:82px;padding:12px 7px;border:0;border-top:1px solid var(--dlc-line);border-radius:0;background:transparent;color:inherit;text-align:left}
.dlc-subjectRow:hover{background:rgba(35,92,71,.035)}.dlc-subjectRow.is-selected{background:rgba(35,92,71,.045)}
.dlc-subjectMark{width:35px;height:35px;border-radius:50%;display:grid;place-items:center;border:1px solid #b9cbbd;color:var(--dlc-green);background:transparent;font-size:8.5px;font-weight:700;letter-spacing:.04em}
.dlc-subjectMark.is-cs{border-color:#e4d0a8;background:var(--dlc-amber-bg);color:var(--dlc-amber-ink)}
.dlc-subjectName{display:flex;flex-direction:column;gap:3px;min-width:0}
.dlc-subjectName strong{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:13px;line-height:19px;font-weight:600;color:var(--dlc-ink)}
.dlc-subjectName>span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:9px;line-height:14px;color:var(--dlc-muted)}
.dlc-subjectProgress{display:flex;align-items:center;gap:13px;min-width:0}
.dlc-subjectProgress strong{min-width:36px;font-size:13px;font-weight:600;letter-spacing:-.03em;color:var(--dlc-green);font-variant-numeric:tabular-nums}
.dlc-subjectTrack{height:3px;flex:1;border-radius:99px;background:#dce4dd;overflow:hidden}.dlc-subjectTrack i{display:block;height:100%;border-radius:inherit;background:var(--dlc-green)}
.dlc-subjectRow:nth-child(n+2) .dlc-subjectTrack i{background:var(--dlc-amber)}
.dlc-subjectPlan{display:flex;flex-direction:column;align-items:flex-end;gap:2px;min-width:0}
.dlc-subjectPlan strong{font-size:10.5px;font-weight:600;color:var(--dlc-ink);font-variant-numeric:tabular-nums}.dlc-subjectPlan>span{max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:8.5px;color:var(--dlc-muted)}
.dlc-workspaceFooter{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:17px 2px 2px;border-top:1px solid var(--dlc-line);margin-top:24px;color:var(--dlc-muted);font-size:8.5px;line-height:13px;letter-spacing:.03em}
.dlc-pageHeading{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:36px;align-items:end;padding:12px 0 25px;border-bottom:1px solid var(--dlc-line);margin-bottom:24px}
.dlc-pageHeading h1{margin:14px 0 11px;font-family:Arial,'Microsoft YaHei',sans-serif;font-size:44px;line-height:1.04;font-weight:700;letter-spacing:-.065em;color:var(--dlc-ink)}
.dlc-pageHeading>div>p{max-width:560px;margin:0;color:var(--dlc-muted);font-size:11px;line-height:18px}
.dlc-headingStats{display:flex;align-items:stretch;gap:0;padding-bottom:2px}
.dlc-headingStat{display:flex;flex-direction:column;gap:2px;min-width:146px;padding:3px 20px;border-left:1px solid var(--dlc-line)}
.dlc-headingStat small{font-size:8px;line-height:12px;letter-spacing:.12em;color:var(--dlc-green);font-weight:650}
.dlc-headingStat strong{font-family:Arial,'Microsoft YaHei',sans-serif;font-size:18px;line-height:26px;letter-spacing:-.04em;font-weight:700;color:var(--dlc-ink)}
.dlc-headingStat>span{font-size:8.5px;line-height:13px;color:var(--dlc-muted)}
.dlc-routeCard{padding:25px 28px 0;border:1px solid var(--dlc-line);border-radius:23px;background:#fff}
.dlc-routeHeading{display:flex;align-items:flex-start;justify-content:space-between;gap:22px}
.dlc-routeTitle{display:flex;align-items:flex-start;gap:14px;min-width:0}
.dlc-routeMark{flex:none;width:34px;height:34px;display:grid;place-items:center;border-radius:50%;border:1px solid #b9cbbd;color:var(--dlc-green);font-size:8.5px;font-weight:700}
.dlc-routeTitle h2{margin:0;font-size:20px;line-height:27px;letter-spacing:-.04em;font-weight:650;color:var(--dlc-ink)}
.dlc-routeTitle p{margin:3px 0 0;color:var(--dlc-muted);font-size:9.5px;line-height:15px}
.dlc-routeProgress{display:flex;flex-direction:column;align-items:flex-end;gap:1px;flex:none}
.dlc-routeProgress strong{font-family:Arial,'Microsoft YaHei',sans-serif;font-size:27px;line-height:32px;font-weight:700;letter-spacing:-.05em;color:var(--dlc-green)}
.dlc-routeProgress span{font-size:8.5px;line-height:13px;color:var(--dlc-muted)}
.dlc-planPhases{display:grid;gap:0;margin-top:23px;border-top:1px solid var(--dlc-line)}
.dlc-planPhase{position:relative;min-width:0;padding:18px 18px 22px;border-left:1px solid var(--dlc-line)}.dlc-planPhase:first-child{border-left:0;padding-left:0}
.dlc-phaseTop{display:flex;align-items:center;gap:8px;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:var(--dlc-muted);font-size:8px;letter-spacing:.07em;text-transform:uppercase}
.dlc-phaseTop i{flex:none;width:20px;height:20px;display:grid;place-items:center;border:1px solid #c7d5ca;border-radius:50%;color:var(--dlc-green);font-style:normal;font-size:8px;letter-spacing:0}
.dlc-planPhase h3{min-height:36px;margin:11px 0 8px;font-size:11.5px;line-height:17px;font-weight:600;letter-spacing:-.01em;color:#34473e;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.dlc-planPhase p{margin:0;font-size:8.5px;line-height:13px;color:var(--dlc-muted)}
.dlc-planPhase.is-current h3{color:var(--dlc-green);font-weight:700}.dlc-planPhase.is-current .dlc-phaseTop i{border-color:var(--dlc-green);background:var(--dlc-green);color:#fff}
.dlc-planPhase.is-done .dlc-phaseTop i{background:#edf3ee;border-color:#cddacc}.dlc-planPhase.is-done h3{color:#78877d}
.dlc-phaseLine{position:absolute;left:18px;right:18px;bottom:-1px;height:2px;background:var(--dlc-green)}.dlc-planPhase:first-child .dlc-phaseLine{left:0;right:18px}
.dlc-planDetails{display:grid;grid-template-columns:minmax(0,1fr) 338px;gap:26px;margin-top:25px}
.dlc-planDetails.is-single{grid-template-columns:minmax(0,1fr)}
.dlc-sectionHeading{display:flex;align-items:end;justify-content:space-between;gap:12px;margin-bottom:9px}
.dlc-sectionHeading h2{margin:0;font-size:16px;line-height:23px;font-weight:650;letter-spacing:-.03em;color:var(--dlc-ink)}
.dlc-sectionHeading>span{color:var(--dlc-muted);font-size:8.5px;line-height:14px;text-align:right}.dlc-sectionHeading>span em{font-style:normal;color:var(--dlc-green)}
.dlc-nextList{border-bottom:1px solid var(--dlc-line)}
.dlc-nextItem{display:grid;grid-template-columns:31px minmax(0,1fr) auto;align-items:start;gap:10px;padding:14px 6px 14px 2px;border-top:1px solid var(--dlc-line)}
.dlc-nextItem.is-current{background:linear-gradient(90deg,rgba(35,92,71,.045),transparent 70%)}
.dlc-nextNumber{font-size:8.5px;line-height:15px;color:var(--dlc-muted);font-variant-numeric:tabular-nums;padding-top:2px}
.dlc-nextCopy h3{margin:0;font-size:11px;line-height:17px;font-weight:500;color:#35483f}
.dlc-nextItem.is-current .dlc-nextCopy h3{font-size:12px;font-weight:650;color:var(--dlc-ink)}
.dlc-nextCopy p{margin:4px 0 0;color:var(--dlc-muted);font-size:9px;line-height:15px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.dlc-nextTag{font-size:7.5px;line-height:15px;padding:0 7px;border:1px solid var(--dlc-line);border-radius:999px;color:var(--dlc-muted);white-space:nowrap}
.dlc-nextTag.is-current{background:var(--dlc-green);border-color:var(--dlc-green);color:#fff}
.dlc-otherRoute{padding:20px 22px;border:1px solid #e7d6b6;border-radius:21px;background:var(--dlc-amber-bg);color:#4a402e}
.dlc-otherRoute .dlc-sectionHeading h2{font-size:15px;color:#3f382c}.dlc-otherRoute .dlc-sectionHeading>span{color:#836f4d;white-space:nowrap}
.dlc-otherRhythm{display:flex;align-items:center;gap:9px;margin:13px 0 7px}.dlc-otherRhythm strong{font-family:Arial,'Microsoft YaHei',sans-serif;font-size:25px;line-height:29px;letter-spacing:-.045em;font-weight:700;color:#5e4b29}
.dlc-otherRoute>p{margin:0;color:#756449;font-size:9px;line-height:15px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.dlc-otherTopics{margin-top:13px;border-top:1px solid rgba(140,101,44,.23)}
.dlc-otherTopic{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 0;border-bottom:1px solid rgba(140,101,44,.16)}
.dlc-otherTopic>div{display:flex;align-items:center;gap:7px;min-width:0;color:#5f5138;font-size:9.5px;line-height:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dlc-otherTopic i{flex:none;width:4px;height:4px;border-radius:50%;background:#a88e62}.dlc-otherTopic.is-current>div{color:var(--dlc-amber-ink);font-weight:600}.dlc-otherTopic.is-current i{background:var(--dlc-amber-ink);box-shadow:0 0 0 3px rgba(140,101,44,.12)}
.dlc-otherTopic>span{flex:none;color:#877553;font-size:7.5px;line-height:12px}
.dlc-otherRoute .dlc-inlineLink{margin-top:12px;color:var(--dlc-amber-ink);text-decoration-color:#b9a17a}
.dlc-planBottom{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-top:22px;padding:11px 1px 0;border-top:1px solid var(--dlc-line);color:var(--dlc-muted);font-size:8.5px;line-height:14px}
.dlc-sourceRow{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-top:14px;padding-top:11px;border-top:1px dashed var(--dlc-line)}
.dlc-sourceLabel{color:var(--dlc-muted);font-size:8.5px;letter-spacing:.06em;text-transform:uppercase}
.dlc-sourceChip{display:inline-block;max-width:220px;overflow:hidden;padding:2px 8px;border:1px solid var(--dlc-line);border-radius:999px;color:var(--dlc-ink);font-size:9px;line-height:15px;white-space:nowrap;text-overflow:ellipsis;text-decoration:none}
a.dlc-sourceChip:hover{border-color:var(--dlc-green);color:var(--dlc-green)}
.dlc-sourceChip.is-more{color:var(--dlc-muted)}
.dlc-planResearch{color:var(--dlc-muted);font-size:8.5px}
.dlc-planResearch.is-empty{opacity:.7}
.dlc-planBottom>span{min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.dlc-emptyCopy{margin:14px 0;padding:18px;border:1px dashed var(--dlc-line);border-radius:12px;color:var(--dlc-muted);font-size:10.5px;line-height:17px}
.dlc-notesHeading{grid-template-columns:minmax(0,1fr) 326px;align-items:stretch}
.dlc-notesCurrent{display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-end;gap:3px;padding:3px 0 4px 24px;border-left:1px solid var(--dlc-line)}
.dlc-notesCurrent>span{font-size:8.5px;line-height:13px;letter-spacing:.1em;text-transform:uppercase;color:var(--dlc-muted)}
.dlc-notesCurrent strong{font-size:12px;line-height:19px;font-weight:650;color:var(--dlc-ink)}
.dlc-notesCurrent p{margin:0;color:var(--dlc-muted);font-size:9px;line-height:14px}
.dlc-notesFocus{display:grid;grid-template-columns:minmax(0,1fr) 356px;gap:25px;align-items:start}
.dlc-reviewSection{padding:22px 24px 10px;border:1px solid var(--dlc-line);border-radius:22px;background:#fff}
.dlc-reviewSection .dlc-sectionHeading{margin-bottom:11px}
.dlc-reviewTopic{display:grid;grid-template-columns:32px minmax(0,1fr);gap:10px;padding:16px 0;border-top:1px solid var(--dlc-line)}
.dlc-reviewNumber{font-size:8.5px;line-height:15px;color:var(--dlc-muted);font-variant-numeric:tabular-nums;padding-top:1px}
.dlc-reviewTopic h3,.dlc-reviewTopic>.dlc-reviewAnchor{grid-column:2}
.dlc-reviewTopic h3{margin:0 0 9px;font-size:13px;line-height:19px;font-weight:650;letter-spacing:-.01em;color:var(--dlc-ink)}
.dlc-reviewGap,.dlc-reviewAnchor{padding:9px 11px;border-radius:8px;background:#f4f7f2}
.dlc-reviewGap small,.dlc-reviewAnchor small{display:block;margin-bottom:3px;font-size:7.5px;line-height:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--dlc-green);font-weight:650}
.dlc-reviewGap p,.dlc-reviewAnchor p{margin:0;color:#4e6056;font-size:9.5px;line-height:15px}
.dlc-reviewAnchor{margin-top:0;background:#f7f3e9}.dlc-reviewAnchor small{color:var(--dlc-amber-ink)}
.dlc-reviewGroups{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;padding:14px 0 8px;border-top:1px solid var(--dlc-line)}
.dlc-reviewGroups.is-single{grid-template-columns:minmax(0,1fr)}
.dlc-reviewGroup{display:flex;flex-direction:column;gap:8px;min-width:0}
.dlc-reviewGroupHead{display:flex;align-items:center;justify-content:space-between;gap:8px}
.dlc-reviewGroupHead small{font-size:8px;line-height:12px;letter-spacing:.09em;text-transform:uppercase;color:var(--dlc-green);font-weight:650}
.dlc-reviewGroup.is-held .dlc-reviewGroupHead small{color:var(--dlc-amber-ink)}
.dlc-reviewGroupHead span{font-size:8.5px;line-height:14px;padding:0 6px;border-radius:999px;background:#f2f5f1;color:var(--dlc-muted);font-variant-numeric:tabular-nums}
.dlc-reviewListItems{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.dlc-reviewGapCard,.dlc-reviewAnchorCard{display:grid;grid-template-columns:24px minmax(0,1fr);gap:8px;align-items:start;padding:10px 12px;border-radius:10px;background:#f4f7f2}
.dlc-reviewAnchorCard{background:#f7f3e9}
.dlc-reviewGapCard p,.dlc-reviewAnchorCard p{margin:0;font-size:11px;line-height:17px;color:var(--dlc-ink);overflow-wrap:anywhere}
.dlc-principle{position:relative;overflow:hidden;padding:25px 26px 23px;border-radius:23px;background:var(--dlc-green);color:#eef4ef}
.dlc-principleLabel{font-size:8px;line-height:13px;letter-spacing:.14em;color:var(--dlc-lime)}
.dlc-principle h2{max-width:280px;margin:36px 0 14px;font-family:Arial,'Microsoft YaHei',sans-serif;font-size:31px;line-height:1.08;letter-spacing:-.055em;font-weight:700;color:#fff}
.dlc-principle>p{margin:0 0 21px;color:#d6e4da;font-size:10.5px;line-height:18px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.dlc-principleRule{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 0;border-top:1px solid rgba(231,243,234,.18)}
.dlc-principleRule span{font-size:8.5px;color:#bcd1c2}.dlc-principleRule strong{font-size:9.5px;font-weight:600;color:#fff;text-align:right}
.dlc-principleNext{margin-top:16px;padding:13px;border-radius:11px;background:rgba(217,239,159,.13)}
.dlc-principleNext small{display:block;margin-bottom:4px;font-size:7.5px;letter-spacing:.11em;text-transform:uppercase;color:var(--dlc-lime)}
.dlc-principleNext strong{display:block;font-size:10.5px;line-height:16px;font-weight:600;color:#fff}
.dlc-principleNext .dlc-inlineLink{margin-top:11px;color:var(--dlc-lime);text-decoration-color:#91b66d}
.dlc-noteRecords{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:38px;margin-top:28px}
.dlc-mistake{margin-top:12px;padding:15px 17px;border:1px solid var(--dlc-line);border-radius:12px;background:#fff}
.dlc-entryMeta{display:flex;align-items:center;gap:7px;color:var(--dlc-muted);font-size:7.5px;line-height:12px;letter-spacing:.02em}
.dlc-entryMeta i{width:5px;height:5px;border-radius:50%;background:var(--dlc-amber-ink)}.dlc-entryMeta time{font-variant-numeric:tabular-nums}.dlc-entryMeta b{font-weight:600;color:var(--dlc-green)}
.dlc-entryMeta>span{margin-left:auto;padding:0 6px;border:1px solid #e7d6b6;border-radius:999px;color:var(--dlc-amber-ink);font-size:7px;line-height:14px}
.dlc-mistake h3{margin:9px 0 6px;font-size:11.5px;line-height:17px;font-weight:650;color:var(--dlc-ink)}
.dlc-mistake p{margin:0;color:#526259;font-size:9.5px;line-height:16px}
.dlc-mistake code,.dlc-journalEntry code{padding:0 3px;border-radius:3px;background:#eef3ee;color:#285742;font:9px/15px ui-monospace,SFMono-Regular,Consolas,monospace;overflow-wrap:anywhere}
.dlc-journal{border-top:1px solid var(--dlc-line)}
.dlc-journalEntry{display:grid;grid-template-columns:44px 13px minmax(0,1fr);gap:10px;padding:12px 0 13px;border-bottom:1px solid var(--dlc-line)}
.dlc-journalDate{padding-top:1px;color:var(--dlc-muted);font-size:8px;line-height:12px;font-variant-numeric:tabular-nums}
.dlc-journalMark{position:relative;display:flex;justify-content:center;padding-top:3px}.dlc-journalMark i{width:5px;height:5px;border-radius:50%;background:var(--dlc-green)}
.dlc-journalMark:after{content:'';position:absolute;top:11px;bottom:-16px;width:1px;background:var(--dlc-line)}.dlc-journalEntry:last-child .dlc-journalMark:after{display:none}
.dlc-journalEntry h3{margin:0 0 4px;font-size:9px;line-height:13px;font-weight:650;letter-spacing:.03em;color:var(--dlc-ink)}
.dlc-journalEntry p{margin:0;color:#526259;font-size:9.5px;line-height:16px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.dlc-journalTag{display:inline-block;margin-top:6px;color:var(--dlc-muted);font-size:7.5px;line-height:11px;letter-spacing:.03em}
.dlc-homeNoteHint{display:block;margin-top:5px;color:#5a685f;font-size:9.5px;line-height:14px}
.dlc-recordHint{display:flex;align-items:flex-start;gap:10px;padding:12px 15px;margin:-8px 0 22px;border:1px solid #dce5dd;border-radius:12px;background:#eef4ee;color:var(--dlc-green)}
.dlc-recordHint>svg{flex:none;margin-top:1px}
.dlc-recordHint strong{display:block;font-size:10px;line-height:15px;font-weight:650;color:var(--dlc-green)}
.dlc-recordHint p{margin:3px 0 0;font-size:9.5px;line-height:16px;color:#526259}
.dlc-content>.dlc-inlineError{margin:16px 26px 0}.dlc-content>.dlc-loading{padding:44px}.dlc-content>.dlc-error,.dlc-content>.dlc-mapEmpty{margin:24px}.dlc-content>.dlc-card:first-child{margin-top:20px}
@media(max-width:1100px){
  .dlc-topbar{padding:0 26px}.dlc-mainNav{gap:21px}.dlc-brand{min-width:160px}
  .dlc-homeHero{grid-template-columns:minmax(0,1.35fr) minmax(265px,.75fr);padding:36px 36px;gap:24px}.dlc-homeHero h1{font-size:60px}
  .dlc-homeProgress{align-items:flex-end}.dlc-bigRing{width:180px;height:180px}.dlc-bigRingText strong{font-size:40px}
  .dlc-planPhases{grid-template-columns:repeat(auto-fit,minmax(115px,1fr))!important}
  .dlc-planPhase{padding:16px 12px 20px}.dlc-planDetails{grid-template-columns:minmax(0,1fr) 300px}
  .dlc-notesFocus{grid-template-columns:minmax(0,1fr) 320px}.dlc-notesHeading{grid-template-columns:minmax(0,1fr) 300px}
  .dlc-page{padding:26px 30px 20px}.dlc-pageHeading h1{font-size:39px}
}
@media(max-width:900px){
  .dlc-mainNav{display:none}.dlc-menuButton{display:inline-flex}.dlc-brand{min-width:0;margin-right:auto}
  .dlc-briefs{grid-template-columns:1fr;padding:4px 0;border-bottom:0}
  .dlc-brief,.dlc-brief:first-child{padding:18px 4px;border-left:0;border-top:1px solid var(--dlc-line)}.dlc-brief:first-child{border-top:0}
  .dlc-brief h2{max-width:600px;font-size:14px}.dlc-brief p{max-width:620px;font-size:10px}
  .dlc-reviewHead{padding:19px 20px 17px;gap:16px}.dlc-reviewHead h2{font-size:22px;line-height:28px}
  .dlc-reviewItem{grid-template-columns:26px minmax(0,1fr) auto;gap:8px 12px;padding:14px 20px;align-items:start}
  .dlc-reviewOrder{padding-top:2px}
  .dlc-reviewMeta{grid-column:2;grid-row:2;flex-direction:row;align-items:center;gap:12px;padding-left:0;border-left:0}
  .dlc-reviewDue{grid-column:3;grid-row:1;align-self:start}.dlc-reviewGo{display:none}
  .dlc-reviewMore{padding:11px 20px;flex-wrap:wrap}
  .dlc-subjects{margin-top:20px}.dlc-subjectRow{grid-template-columns:40px minmax(0,1fr) 150px;gap:13px;min-height:76px;padding:10px 3px}.dlc-subjectPlan{display:none}
  .dlc-pageHeading{grid-template-columns:1fr;gap:20px;align-items:start}.dlc-headingStats{padding-top:2px}.dlc-headingStat{padding-left:0;border-left:0;padding-right:34px}
  .dlc-pageHeading h1{font-size:38px}.dlc-planDetails{grid-template-columns:1fr;gap:24px}.dlc-otherRoute{max-width:520px}
  .dlc-notesHeading{grid-template-columns:1fr}.dlc-notesCurrent{padding:0 0 10px;border-left:0;border-bottom:1px solid var(--dlc-line);align-items:flex-start}
  .dlc-notesFocus{grid-template-columns:1fr}.dlc-principle{max-width:560px}.dlc-principle h2{margin-top:24px}
  .dlc-noteRecords{grid-template-columns:1fr;gap:26px}
  .dlc-page{padding:24px 24px 18px}
}
@media(max-width:760px){
  .dlc-homeHero{grid-template-columns:minmax(0,1fr);gap:28px;padding:34px 32px;min-height:0}
  .dlc-homeHero h1{font-size:56px;margin:18px 0 19px}
  .dlc-homeProgress{align-items:flex-start;display:grid;grid-template-columns:auto auto 1fr;grid-template-areas:'label ring copy' 'bars ring copy';gap:6px 18px}
  .dlc-lessonNumber{grid-area:label}.dlc-bigRing{grid-area:ring;width:156px;height:156px;margin:0;align-self:center}.dlc-bigRingText strong{font-size:36px;line-height:39px}.dlc-bigRingText span{font-size:7.5px}
  .dlc-homeProgressCopy{grid-area:copy;text-align:left;align-self:center}.dlc-pointBars{grid-area:bars;width:130px}
}
@media(max-width:640px){
  .dlc-topbar{min-height:70px;padding:0 16px;gap:10px}.dlc-brandCopy strong{font-size:15px}.dlc-brandCopy span{display:none}.dlc-brandMark{width:28px;height:28px}.dlc-brandMark svg{width:24px;height:24px}
  .dlc-subject{max-width:145px;height:33px;font-size:9.5px;padding:0 24px 0 9px}.dlc-iconButton{width:33px;height:33px}.dlc-lectureButton{display:none}.dlc-menuButton{height:33px;padding:0 8px}
  .dlc-page{padding:20px 16px 16px}
  .dlc-homeHero{padding:27px 22px 25px;border-radius:22px}.dlc-homeHero h1{font-size:42px;line-height:.98;letter-spacing:-.06em;margin:17px 0 18px}.dlc-homeGoal{font-size:11.5px;line-height:19px;margin-bottom:23px}
  .dlc-homeActions{gap:12px}.dlc-primaryAction{min-height:44px;padding:0 17px;font-size:11px}.dlc-secondaryAction{min-height:44px;font-size:10.5px}
  .dlc-homeProgress{grid-template-columns:auto 1fr;grid-template-areas:'ring copy' 'ring bars';gap:7px 15px;margin-top:5px}.dlc-bigRing{width:132px;height:132px}.dlc-bigRingText strong{font-size:31px;line-height:33px}.dlc-lessonNumber{display:none}.dlc-homeProgressCopy strong{font-size:9.5px}.dlc-homeProgressCopy span{font-size:8.5px}.dlc-pointBars{width:120px}
  .dlc-brief,.dlc-brief:first-child{padding:16px 2px}.dlc-briefNext{grid-template-columns:27px minmax(0,1fr);gap:8px}.dlc-briefNumber{font-size:17px;line-height:23px}.dlc-brief h2{font-size:12px;line-height:18px}
  .dlc-reviewQueue{border-radius:18px}.dlc-reviewHead{flex-direction:column;gap:11px;padding:17px 16px 15px}
  .dlc-reviewHead h2{font-size:20px;line-height:26px;margin:5px 0}.dlc-reviewHead p{font-size:9px;line-height:14px}
  .dlc-reviewCount{flex-direction:row;align-items:baseline;gap:7px;padding-left:0;border-left:0}
  .dlc-reviewCount strong{font-size:25px;line-height:27px}.dlc-reviewItem{grid-template-columns:22px minmax(0,1fr) auto;gap:7px 10px;padding:13px 16px}
  .dlc-reviewOrder{font-size:12px;line-height:16px}.dlc-reviewPointText{font-size:11.5px;line-height:17px}
  .dlc-reviewMasteryTrack{width:40px;height:3px}.dlc-reviewMore{padding:11px 15px;font-size:8.5px}
  .dlc-sectionIntro h2{font-size:19px}.dlc-subjectRow{grid-template-columns:36px minmax(0,1fr);gap:11px;min-height:70px;padding:10px 2px}.dlc-subjectMark{width:31px;height:31px;font-size:8px}.dlc-subjectProgress{grid-column:2;width:100%;gap:9px;padding-bottom:2px}.dlc-subjectProgress strong{font-size:10px;min-width:30px}.dlc-subjectName strong{font-size:11.5px}.dlc-subjectName>span{font-size:8.5px}
  .dlc-pageHeading h1{font-size:31px;line-height:1.07;margin:11px 0 9px}.dlc-pageHeading>div>p{font-size:10px;line-height:16px}.dlc-headingStats{display:grid;grid-template-columns:1fr 1fr;gap:11px}.dlc-headingStat{padding:0 8px 0 0;min-width:0}.dlc-headingStat strong{font-size:14px;line-height:21px}.dlc-headingStat>span{font-size:7.5px}
  .dlc-routeCard{padding:19px 16px 0;border-radius:18px}.dlc-routeHeading{gap:14px;flex-wrap:wrap}.dlc-routeMark{width:29px;height:29px}.dlc-routeTitle h2{font-size:16px;line-height:22px}.dlc-routeProgress strong{font-size:22px;line-height:27px}
  .dlc-planPhases{grid-template-columns:repeat(auto-fit,minmax(88px,1fr))!important;margin-top:17px}.dlc-planPhase{padding:14px 8px 18px}.dlc-planPhase h3{font-size:9.5px;line-height:14px;min-height:29px}.dlc-phaseTop{font-size:6.5px;gap:5px}.dlc-phaseTop i{width:17px;height:17px;font-size:7px}
  .dlc-planDetails{margin-top:20px}.dlc-sectionHeading h2{font-size:14px;line-height:20px}.dlc-nextItem{grid-template-columns:25px minmax(0,1fr);gap:7px;padding:12px 1px}.dlc-nextTag{grid-column:2;justify-self:start;margin-top:3px}.dlc-nextCopy h3{font-size:10px}.dlc-nextItem.is-current .dlc-nextCopy h3{font-size:11px}.dlc-otherRoute{padding:17px;border-radius:18px}.dlc-planBottom{font-size:8px;align-items:flex-start;flex-direction:column;gap:6px}
  .dlc-recordHint{padding:11px 12px;gap:8px;margin:-3px 0 18px}.dlc-recordHint p{font-size:9px;line-height:15px}
  .dlc-notesCurrent strong{font-size:11px}.dlc-reviewSection{padding:17px 15px 8px;border-radius:18px}.dlc-reviewTopic{padding:13px 0 14px}.dlc-reviewTopic h3{font-size:11.5px}.dlc-reviewGroups{grid-template-columns:1fr}.dlc-principle{padding:21px 19px}.dlc-principle h2{font-size:26px;margin-top:20px}.dlc-noteRecords{gap:22px}
  .dlc-workspaceFooter{font-size:7.5px;flex-direction:column;align-items:flex-start;gap:4px;margin-top:19px}
}
@media(max-width:520px){
  .dlc-topbar{min-height:0;height:auto;flex-wrap:wrap;align-items:center;padding:10px 16px 11px;gap:9px}
  .dlc-brand{width:100%;min-width:0;margin:0}
  .dlc-topActions{width:100%;flex:1 1 auto;min-width:0;flex-wrap:nowrap;justify-content:flex-start}
  .dlc-subject{flex:1 1 auto;width:auto;max-width:none;min-width:0}
  .dlc-menuButton{width:33px;padding:0;justify-content:center;margin-left:auto}
  .dlc-menuButton>span{display:none}
}

/* Knowledge map: a stage grid that fills the page instead of a clipped strip. */
.dlc-mapPage{width:100%;max-width:1284px;margin:0 auto;padding:30px 40px 22px}
.dlc-mapPage .dlc-eyebrow{color:var(--dlc-green)}
.dlc-mapPage .dlc-statusDot{background:var(--dlc-green)}
.dlc-mapView{display:flex;flex-direction:column;min-width:0}
.dlc-mapPage>.dlc-inlineError{margin:0 0 14px}
.dlc-mapPage .dlc-mapHero{display:flex;align-items:flex-start;justify-content:space-between;gap:28px;padding:26px 28px;border:1px solid #d7e1d8;border-radius:24px;background:var(--dlc-green-3);box-shadow:none}
.dlc-mapPage .dlc-mapHero>div:first-child{flex:1;min-width:0}
.dlc-mapPage .dlc-mapHero h2{margin:9px 0 7px;font-size:28px;line-height:1.18;font-weight:700;letter-spacing:-.045em;color:var(--dlc-ink)}
.dlc-mapPage .dlc-mapIntro{max-width:720px;margin:0;color:#526259;font-size:11.5px;line-height:19px}
.dlc-mapPage .dlc-mapStats{display:flex;flex-wrap:wrap;gap:8px;margin-top:15px}
.dlc-mapPage .dlc-mapStat{min-width:66px;padding:7px 10px;border:1px solid rgba(35,92,71,.12);border-radius:10px;background:rgba(255,255,255,.62)}
.dlc-mapPage .dlc-mapStat strong{display:block;font-size:17px;line-height:21px;font-weight:700;color:var(--dlc-green)}
.dlc-mapPage .dlc-mapStat span{display:block;margin-top:1px;font-size:8.5px;color:var(--dlc-muted)}
.dlc-mapPage .dlc-mapStat.is-warn strong{color:var(--dlc-amber-ink)}
.dlc-mapPage .dlc-mapBaseline{flex:none;width:min(338px,37%);display:flex;align-items:flex-start;gap:10px;padding:14px;border:1px solid #c9ddcf;border-radius:14px;background:rgba(255,255,255,.72);color:var(--dlc-green)}
.dlc-mapPage .dlc-mapBaseline>div{min-width:0;flex:1}
.dlc-mapPage .dlc-mapBaseline strong{display:block;font-size:9.5px;line-height:14px;font-weight:700;letter-spacing:.04em}
.dlc-mapPage .dlc-mapBaseline p{margin:4px 0 0;color:#42564b;font-size:10px;line-height:16px;-webkit-line-clamp:4}
.dlc-mapPage .dlc-baselineTags span{background:#eef4ee;color:#526259}
.dlc-mapPage .dlc-mapBody{display:grid;grid-template-columns:minmax(0,1fr) 286px;gap:18px;margin-top:18px;align-items:start}
.dlc-mapPage .dlc-mapCanvas{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));align-items:start;gap:12px;min-width:0;overflow:visible;padding:0}
.dlc-mapPage .dlc-mapStage{min-width:0;padding:13px;border:1px solid var(--dlc-line);border-radius:16px;background:#fff;box-shadow:none}
.dlc-mapPage .dlc-mapStageHead{display:flex;align-items:flex-start;gap:8px;padding:0 0 11px;border-bottom:1px solid #e2e9e3}
.dlc-mapPage .dlc-mapStageHead>span{flex:none;width:25px;height:25px;border-radius:8px;display:grid;place-items:center;font-size:9.5px;font-weight:700;color:var(--dlc-green);background:var(--dlc-green-3)}
.dlc-mapPage .dlc-mapStageHead>div{min-width:0;flex:1}
.dlc-mapPage .dlc-mapStageHead strong{display:block;font-size:12px;line-height:16px;font-weight:650;color:var(--dlc-ink);white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere}
.dlc-mapPage .dlc-mapStageHead small{display:block;margin-top:3px;font-size:8.5px;color:var(--dlc-muted)}
.dlc-mapPage .dlc-mapLesson{margin-top:10px;padding:9px;border:1px solid #e3eae4;border-radius:12px;background:#f7faf6}
.dlc-mapPage .dlc-mapLesson.is-todo{background:#f7faf6}
.dlc-mapPage .dlc-mapLessonHead{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:4px 5px;width:100%;padding:2px;border:0;border-radius:7px;background:transparent;text-align:left}
.dlc-mapPage .dlc-mapLessonHead:hover{background:#eef4ee}
.dlc-mapPage .dlc-mapLessonHead.is-selected{box-shadow:inset 0 0 0 1px var(--dlc-green)}
.dlc-mapPage .dlc-mapLessonHead strong{grid-column:1/-1;display:block;width:auto;margin-top:2px;font-size:10px;line-height:15px;font-weight:600;color:var(--dlc-ink);white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere}
.dlc-mapPage .dlc-mapLessonHead .dlc-lessonStatus{margin-left:0;justify-self:end}
.dlc-mapPage .dlc-mapPoints{margin-top:6px;padding-left:12px}
.dlc-mapPage .dlc-mapPoints:before{background:#d9e4db}
.dlc-mapPage .dlc-mapPoint{padding:5px 4px}
.dlc-mapPage .dlc-mapPoint:hover{background:#edf3ed}
.dlc-mapPage .dlc-mapPoint.is-selected{background:#e5eee7;color:var(--dlc-ink)}
.dlc-mapPage .dlc-pointDot{border-color:#cddacf;background:#fff;color:var(--dlc-muted)}
.dlc-mapPage .dlc-mapPoint.is-learned .dlc-pointDot{color:var(--dlc-green);border-color:#8fb59b;background:#eef5ef}
.dlc-mapPage .dlc-mapPoint.is-verified .dlc-pointDot{color:#fff;border-color:var(--dlc-green);background:var(--dlc-green)}
.dlc-mapPage .dlc-mapPointLabel{font-size:9.5px;line-height:14px;-webkit-line-clamp:3;color:#526259}
.dlc-mapPage .dlc-mapPoint.is-verified .dlc-mapPointLabel{color:var(--dlc-green)}
.dlc-mapPage .dlc-mapPointFlag{font-size:7.5px;line-height:13px;color:var(--dlc-amber-ink);background:var(--dlc-amber-bg)}
.dlc-mapPage .dlc-mapPoint.is-due .dlc-pointDot{border-color:var(--dlc-amber);color:var(--dlc-amber-ink)}
.dlc-mapPage .dlc-mapFilterBar{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:12px}
.dlc-mapPage .dlc-mapFilterBtn{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border:1px solid #c7d6ca;border-radius:999px;background:rgba(255,255,255,.78);color:var(--dlc-ink);font-size:10px;line-height:15px;font-weight:500}
.dlc-mapPage .dlc-mapFilterBtn:hover{border-color:var(--dlc-green);background:#fff}
.dlc-mapPage .dlc-mapFilterBtn.is-active{border-color:var(--dlc-green);background:var(--dlc-green);color:#fff}
.dlc-mapPage .dlc-mapFilterBtn em{font-style:normal;font-size:9px;opacity:.85}
.dlc-mapPage .dlc-mapFilterEmpty{grid-column:1/-1;padding:28px 20px;border:1px dashed var(--dlc-line);border-radius:14px;background:#fff;text-align:center}
.dlc-mapPage .dlc-mapFilterEmpty p{margin:0 0 12px;font-size:11px;color:var(--dlc-muted)}
.dlc-mapPage .dlc-mapReview{display:flex;flex-direction:column;gap:5px;margin-top:12px;padding:10px;border-radius:10px;background:#f5f8f4}
.dlc-mapPage .dlc-mapReviewHead{display:flex;align-items:center;justify-content:space-between;gap:8px}
.dlc-mapPage .dlc-mapReview strong{font-size:9px;text-transform:uppercase;letter-spacing:.3px;color:var(--dlc-muted)}
.dlc-mapPage .dlc-mapReview>span{font-size:10px;line-height:15px;color:var(--dlc-ink)}
.dlc-mapPage .dlc-mapNoPoints{color:var(--dlc-muted)}
.dlc-mapPage .dlc-mapDetail{position:sticky;top:16px;padding:18px;border:1px solid var(--dlc-line);border-radius:18px;background:#fff;box-shadow:none}
.dlc-mapPage .dlc-mapDetail .dlc-cardHead h2{font-size:11px;color:var(--dlc-muted);font-weight:600}
.dlc-mapPage .dlc-mapDetailTitle{margin:9px 0 5px;font-size:17px;line-height:24px;font-weight:700;letter-spacing:-.02em}
.dlc-mapPage .dlc-mapDetailLesson{font-size:10px;color:var(--dlc-muted)}
.dlc-mapPage .dlc-mapBadge{background:#eef4ee;color:var(--dlc-green)}
.dlc-mapPage .dlc-mapBadge.is-learned,.dlc-mapPage .dlc-mapBadge.is-done{background:#e5eee7;color:var(--dlc-green)}
.dlc-mapPage .dlc-mapBadge.is-verified{background:var(--dlc-green);color:#fff}
.dlc-mapPage .dlc-mapBadge.is-needs-work{background:var(--dlc-amber-bg);color:var(--dlc-amber-ink)}
.dlc-mapPage .dlc-mapEvidence{background:#f5f8f4;border-radius:10px}
.dlc-mapPage .dlc-mapEvidence span.is-ok{color:var(--dlc-green)}
.dlc-mapPage .dlc-mapGo{min-height:40px;margin-top:15px;border:1px solid var(--dlc-green);border-radius:10px;background:#fff;color:var(--dlc-green);font-size:11px}
.dlc-mapPage .dlc-mapGo:hover{background:var(--dlc-green);color:#fff}
.dlc-mapPage .dlc-mapHint{margin:18px 0 0;text-align:center;font-size:9px;line-height:15px;color:var(--dlc-muted)}
.dlc-mapPage .dlc-mapNote{margin:14px 0 0;padding:10px 12px;border-color:#e3d3b3;background:var(--dlc-amber-bg);color:var(--dlc-amber-ink)}
.dlc-mapPage .dlc-workspaceFooter{margin-top:24px}
@media(max-width:1100px){
  .dlc-mapPage .dlc-mapBody{grid-template-columns:minmax(0,1fr)}
  .dlc-mapPage .dlc-mapDetail{position:static;margin-top:0}
}
@media(max-width:900px){
  .dlc-mapPage .dlc-mapHero{flex-direction:column;padding:22px 24px;gap:18px}
  .dlc-mapPage .dlc-mapHero h2{font-size:25px}
  .dlc-mapPage .dlc-mapCanvas{grid-template-columns:repeat(auto-fit,minmax(235px,1fr))}
}
@media(max-width:640px){
  .dlc-mapPage{padding:20px 16px 16px}
  .dlc-mapPage .dlc-mapHero{padding:20px 18px;border-radius:20px}
  .dlc-mapPage .dlc-mapHero h2{font-size:22px;line-height:1.25;letter-spacing:-.03em}
  .dlc-mapPage .dlc-mapIntro{font-size:10.5px;line-height:17px}
  .dlc-mapPage .dlc-mapStats{gap:5px;margin-top:12px}
  .dlc-mapPage .dlc-mapStat{min-width:58px;padding:6px 8px;border-radius:8px}
  .dlc-mapPage .dlc-mapStat strong{font-size:15px;line-height:19px}
  .dlc-mapPage .dlc-mapStat span{font-size:7.5px}
  .dlc-mapPage .dlc-mapBaseline{padding:12px}
  .dlc-mapPage .dlc-mapCanvas{grid-template-columns:minmax(0,1fr)}
  .dlc-mapPage .dlc-mapStage{padding:13px 12px}
  .dlc-mapPage .dlc-mapDetail{padding:16px}
  .dlc-mapPage .dlc-mapDetailTitle{font-size:15px;line-height:21px}
}
/* Classroom palette: the lecture player and the whiteboard share one warm
   paper, deep ink, and muted green system. Accent colour carries meaning:
   green for conclusions and answers, amber only for a check mark. */
.dlc-lectureHead{background:rgba(251,252,248,.94);border-bottom-color:#e1e8de}
.dlc-lectureTitle h1{font-weight:500;color:#2c3a32}
.dlc-lectureBack{background:#fffdf8;border-color:#dfe6da;color:#6d7c71}
.dlc-voicePill{background:#fffdf8;border-color:#dfe6da;color:#5f6f64}
.dlc-voicePill:hover{background:#eef3ee}
.dlc-voicePill.is-static,.dlc-voicePill.is-static:hover{background:#fffdf8;color:#98a39b}
.dlc-lessonPick{background:#fffdf8;border-color:#dfe6da;color:#5f6f64}
.dlc-lessonPick:hover{background:#eef3ee}
.dlc-ghostButton{color:#6d7c71}
.dlc-ghostButton:hover:not(:disabled){background:#eef3ee;color:#2c3a32}
.dlc-lectureMeta{color:#8b998f}
.dlc-outline{background:#fffdf8;border-color:#dfe6da;box-shadow:0 18px 48px rgba(31,49,39,.16)}
.dlc-outlineHead{border-bottom-color:#e1e8de;color:#5f6f64}
.dlc-outlineItem.is-current{background:#edf3ed;color:#2f6b52}
.dlc-outlineItem.is-current .dlc-outlineState{color:#2f6b52}
.dlc-boardStatus{background:rgba(255,253,248,.9);border-color:#dfe6da;color:#6d7c71}
.dlc-boardZoom{background:rgba(255,253,248,.9);border-color:#dfe6da;color:#8b998f}
.dlc-boardZoom button:hover{background:#eef3ee}
.dlc-boardZoom.is-manual{border-color:#a8c3b0}
.dlc-boardManual{color:#2f6b52}
.dlc-dock{background:linear-gradient(180deg,transparent,#e9eee5 30%)}
.dlc-dockInner{background:rgba(255,253,248,.96);border-color:#dfe6da;box-shadow:0 14px 38px rgba(37,52,42,.09)}
.dlc-segments span{background:#dfe6da}
.dlc-segments span.is-done{background:#9bb9a6}
.dlc-segments span.is-active{background:#2f6b52;box-shadow:none}
.dlc-dockPlay{background:#2f6b52;color:#fff}
.dlc-dockPlay:hover:not(:disabled){filter:brightness(1.04)}
.dlc-dockStep{background:#fffdf8;border-color:#dfe6da;color:#2f3d35}
.dlc-dockStep:hover:not(:disabled){border-color:#8fb29b}
.dlc-dockStep.is-primary{background:#2f6b52;border-color:#2f6b52;color:#fff}
.dlc-dockKicker{color:#8b998f}
.dlc-dockText strong{color:#2f3d35}
.dlc-dockText p{color:#6d7c71}
.dlc-dockText p.dlc-caption.is-speaking{color:#2c3a32}
.dlc-dockMeta{color:#6d7c71}
.dlc-dockAsk{background:#edf3ed;border-color:#b7cdbd;color:#2f6b52}
.dlc-dockAsk:hover{background:#e3ece5}
.dlc-dockAsk.is-open{background:#2f6b52;border-color:#2f6b52;color:#fff}
.dlc-askPanel{background:#fffdf8;border-color:#c4d5c8}
.dlc-askHead{background:linear-gradient(120deg,#edf3ed,transparent 70%);border-bottom-color:#e1e8de}
.dlc-askKicker{color:#2f6b52}
.dlc-askField textarea{background:#f7f8f2;border-color:#dfe6da}
.dlc-askField textarea:focus{border-color:#7fa68d;box-shadow:0 0 0 3px rgba(47,107,82,.10)}
.dlc-askAnswer{border-color:#c9dccd;background:linear-gradient(140deg,#f0f5ef,#fffdf8 62%)}
.dlc-askCode{background:#f7f8f2;border-color:#e1e8de}
.dlc-askCode span{border-bottom-color:#e1e8de;color:#8b998f}
.dlc-askBullets li:before{background:#6d9a7c}
.dlc-askHistory{border-bottom-color:#e1e8de;background:#f7f8f2}
.dlc-askHistoryItem{border-top-color:#e5ebe1}
.dlc-askHistoryToggle.is-open{border-color:#b7cdbd;background:#edf3ed;color:#2f6b52}
.dlc-lecture .dlc-button.dlc-primary{background:#2f6b52;border-color:#2f6b52;color:#fff}
.dlc-lecture .dlc-button.dlc-primary:hover:not(:disabled){filter:brightness(1.04)}
/* Paper & ink: the workspace reads like a printed workbook. Warm paper,
   charcoal text, one ink-blue accent and a brass rule for time-sensitive
   items. Green is no longer the surface colour; component variables keep
   their old names so existing markup does not have to change. */
.dlc-panel{
  --dlc-ink:#24282a;--dlc-muted:#6f746d;--dlc-line:#ddd7ca;
  --dlc-green:#3d5964;--dlc-green-2:#e2e8e8;--dlc-green-3:#eef0ee;
  --dlc-lime:#e7d3a2;--dlc-amber:#b08042;--dlc-amber-bg:#f1e6d3;--dlc-amber-ink:#795728;
  background:#f2efe6;color:var(--dlc-ink)}
.dlc-topbar{background:#f2efe6;border-bottom-color:#ddd7ca}
.dlc-mobileMenu{background:#f2efe6;border-bottom-color:#ddd7ca;box-shadow:0 14px 30px rgba(36,40,42,.08)}
.dlc-content{background:#f2efe6}
.dlc-brand{color:#3d5964}
.dlc-brandCopy strong{font-weight:500;color:#24282a}
.dlc-brandCopy span{color:#7b7d75}
.dlc-mainNav button{font-weight:400;color:#73776f}
.dlc-mainNav button.is-active{font-weight:500;color:#24282a}
.dlc-iconButton{background:transparent;border-color:#d8d3c5}
.dlc-iconButton:hover:not(:disabled){background:#e9e9e3;border-color:#c5c9c1;color:#3d5964}
.dlc-lectureButton{background:#e7e9e7;border-color:#d4dad7;color:#3d5964;font-weight:400}
.dlc-subject{background:#faf8f2;border-color:#d8d3c5;color:#3c403d}
.dlc-page h1,.dlc-page h2,.dlc-page h3{font-weight:500}
.dlc-homeHero{background:linear-gradient(120deg,#eaeeee 0%,#f2efe6 68%);border:1px solid #e0dcd0;padding:38px 44px;min-height:312px}
.dlc-homeHero h1{font-size:47px;line-height:1.05;font-weight:500;letter-spacing:-.055em}
.dlc-overline{font-weight:500;letter-spacing:.15em;color:#7c6c50}
.dlc-homeGoal{color:#50554e;font-size:12px;line-height:20px}
.dlc-homeNext{color:#3d5964;font-weight:400}
.dlc-primaryAction{font-weight:400;background:#3d5964;border-color:#3d5964;letter-spacing:.02em}
.dlc-secondaryAction{font-weight:400;color:#3d5964;text-decoration-color:#b9b3a3}
.dlc-secondaryAction:hover{color:#263b43;text-decoration-color:#3d5964}
.dlc-lessonNumber{font-weight:500;color:#7c6c50}
.dlc-homeProgressCopy strong{font-weight:500}
.dlc-homeProgressCopy span{color:#74786f}
.dlc-bigRingText strong{font-weight:500;color:#3d5964}
.dlc-bigRingText span{color:#74786f}
.dlc-pointBars i{background:rgba(61,89,100,.16)}
.dlc-briefs{border-bottom-color:#ddd7ca}
.dlc-brief{border-left-color:#ddd7ca}
.dlc-briefNumber{color:#3d5964;font-weight:400}
.dlc-briefLabel{color:#7b7d74;font-weight:500;letter-spacing:.1em}
.dlc-brief h2{font-weight:500;color:#2a2f2d}
.dlc-brief p{color:#72766e}
.dlc-inlineLink{color:#6c5a3d;font-weight:400;text-decoration-color:#c6bda9}
.dlc-reviewQueue{background:#fcfaf4;border-color:#ddd7ca}
.dlc-reviewHead{background:linear-gradient(180deg,#fcfaf4,#f8f4ea);border-bottom-color:#ddd7ca;padding:20px 26px 17px}
.dlc-reviewHead h2{font-size:22px;line-height:28px;font-weight:500;letter-spacing:-.035em}
.dlc-reviewHead p{color:#74786f;font-size:9.5px}
.dlc-reviewCount{border-left-color:#ddd7ca}
.dlc-reviewCount strong{font-weight:500;color:#3d5964}
.dlc-reviewCount span{color:#7b7d74}
.dlc-reviewItem{padding:13px 26px}
.dlc-reviewItem:hover{background:rgba(61,89,100,.05)}
.dlc-reviewOrder{font-weight:400;color:#b8b3a6}
.dlc-reviewLesson strong{font-weight:400;font-size:9.5px;color:#6d7169}
.dlc-reviewLesson em{border-color:#dbd4c3;background:#f5f0e4;color:#7a6544;font-weight:400}
.dlc-reviewPointText{font-size:12px;line-height:19px;font-weight:400;letter-spacing:0;color:#24282a}
.dlc-reviewMeta{border-left-color:#e2ddcf}
.dlc-reviewMasteryTrack{background:#e2ddcf}
.dlc-reviewMasteryTrack i{background:#3d5964}
.dlc-reviewMastery small,.dlc-reviewTimes{color:#7a7e76}
.dlc-reviewDue{border-color:#ded8ca;background:#f7f3e9;color:#6b6f68;font-weight:400}
.dlc-reviewDue.is-overdue{border-color:#e4d2ad;background:#f1e6d3;color:#795728}
.dlc-reviewGo{color:#b6b1a4}
.dlc-reviewItem:hover .dlc-reviewGo{color:#3d5964}
.dlc-reviewMore{background:#f8f4ea;color:#74786f}
.dlc-subjects{margin-top:26px}
.dlc-sectionIntro h2{font-size:21px;font-weight:500;letter-spacing:-.03em}
.dlc-sectionIntro>span{color:#7b7d74}
.dlc-subjectList{border-bottom-color:#ddd7ca}
.dlc-subjectRow{border-top-color:#ddd7ca}
.dlc-subjectRow:hover{background:rgba(61,89,100,.04)}
.dlc-subjectRow.is-selected{background:rgba(61,89,100,.06)}
.dlc-subjectMark{border-color:#c6c3b8;color:#3d5964;font-weight:500}
.dlc-subjectMark.is-cs{border-color:#e0cba5;background:#f1e6d3;color:#795728}
.dlc-subjectName strong{font-weight:500}
.dlc-subjectName>span{color:#73776f}
.dlc-subjectProgress strong{font-weight:500;color:#3d5964}
.dlc-subjectTrack{background:#e2ddcf}
.dlc-subjectTrack i{background:#3d5964}
.dlc-subjectPlan strong{font-weight:500}
.dlc-subjectPlan>span{color:#73776f}
.dlc-workspaceFooter{color:#7b7d74;border-top-color:#ddd7ca}
.dlc-pageHeading{border-bottom-color:#ddd7ca}
.dlc-pageHeading h1{font-size:44px;line-height:1.06;font-weight:500;letter-spacing:-.055em}
.dlc-pageHeading>div>p{color:#6f746d}
.dlc-headingStat{border-left-color:#ddd7ca}
.dlc-headingStat small{font-weight:500;color:#7c6c50}
.dlc-headingStat strong{font-weight:500}
.dlc-routeCard{background:#fcfaf4;border-color:#ddd7ca}
.dlc-routeMark{border-color:#c6c3b8;color:#3d5964;font-weight:500}
.dlc-routeTitle h2{font-weight:500}
.dlc-routeTitle p{color:#73776f}
.dlc-primaryAction:hover:not(:disabled){background:#2d4853;border-color:#2d4853}
.dlc-mapPage .dlc-mapStat{border-color:rgba(61,89,100,.14)}
.dlc-mapPage .dlc-mapPoint.is-selected{background:#e7ebe9}
.dlc-mapPage .dlc-mapBadge.is-learned,.dlc-mapPage .dlc-mapBadge.is-done{background:#e7ebe9;color:#3d5964}
.dlc-mistake code,.dlc-journalEntry code{background:#eceeec;color:#35505a}
.dlc-nextItem.is-current{background:linear-gradient(90deg,rgba(61,89,100,.05),transparent 70%)}
.dlc-lecture{background:#f2efe6}
.dlc-boardViewport{background:radial-gradient(120% 80% at 50% -12%,#fbf9f2 0%,transparent 58%),linear-gradient(180deg,#f0ede3 0%,#eae5d9 58%,#e3ddcf 100%)}
.dlc-boardSheet{border-color:#d6cfbf;border-left-color:#dcd5c6}
.dlc-boardSheet:before{background-image:linear-gradient(90deg,rgba(84,77,62,.055) 1px,transparent 1px),linear-gradient(rgba(84,77,62,.045) 1px,transparent 1px)}
.dlc-boardSheet.is-current{border-color:#c6cbc5;border-left-color:#3d5964;box-shadow:0 34px 64px rgba(36,40,42,.16),0 0 0 1px rgba(61,89,100,.08)}
.dlc-boardSheetHead{border-bottom-color:#ece5d7;background:linear-gradient(180deg,#fdfbf5,#f8f3e8);color:#938d7f}
.dlc-boardSheetHead b{color:#3d5964}
.dlc-boardSheetFoot{border-top-color:#ece5d7;background:#fdfbf5;color:#8d877a}
.dlc-boardSheetDots i{background:#ddd6c7}
.dlc-boardSheetDots i.is-on{background:#3d5964}
.dlc-boardSheetPage{color:#3d5964}
.dlc-boardSheetTray{border-color:#cbc3b2;background:linear-gradient(180deg,#efeadd,#d4cdbd)}
.dlc-boardSheetTray i.is-green{background:#3d5964}.dlc-boardSheetTray i.is-amber{background:#b08042}.dlc-boardSheetTray i.is-ink{background:#24282a}
.dlc-bnode{border-color:#e5ded0;box-shadow:0 6px 18px rgba(50,48,40,.045)}
.dlc-bnode.is-active{border-color:rgba(61,89,100,.38);box-shadow:0 10px 24px rgba(61,89,100,.07)}
.dlc-bnode.is-title{background:linear-gradient(135deg,rgba(61,89,100,.05),rgba(255,253,248,0) 64%)}
.dlc-bnodeKicker{color:#7f837a}.dlc-bnode.is-title h3{color:#2a2c2b}
.dlc-bnode.is-text p{color:#3e4441}
.dlc-bnode.is-teachingTitle{border-bottom-color:rgba(61,89,100,.12)}.dlc-bnode.is-teachingTitle.is-active{border-bottom-color:rgba(61,89,100,.34)}
.dlc-bnode.is-teachingTitle h3{color:#272a29}
.dlc-bnode.is-step.is-active{background:linear-gradient(90deg,rgba(61,89,100,.055),rgba(61,89,100,0) 68%)}
.dlc-bnode.is-question .dlc-stepTick,.dlc-bnode.is-check .dlc-stepTick{background:#b08a48}
.dlc-bnode.is-conclusion .dlc-stepTick,.dlc-bnode.is-answer .dlc-stepTick{background:#3d5964}
.dlc-bnode.is-question .dlc-stepText{color:#24282a}.dlc-bnode.is-check .dlc-stepText{color:#3f4944}
.dlc-bnode.is-conclusion .dlc-stepText,.dlc-bnode.is-answer .dlc-stepText{color:#3d5964}
.dlc-bnode.is-writing{border-color:rgba(61,89,100,.28)}
.dlc-bnodeBullet{color:#39403d}.dlc-bnodeDot{background:#7f9095;box-shadow:0 0 0 4px rgba(61,89,100,.07)}
.dlc-bnode.is-code{border-color:#e4ddcf;background:#f7f4ec}
.dlc-bnodeCodeHead{color:#7d817a}.dlc-bnodeCodeHead small{color:#9aa19a}.dlc-bnode.is-code pre{color:#35403f}
.dlc-bnode.is-practice h4{color:#2c3030}
.dlc-practiceChoice{color:#3b4240;border-bottom-color:rgba(50,55,52,.12)}
.dlc-practiceChoice:hover:not(:disabled){background:rgba(61,89,100,.045)}
.dlc-practiceLetter{border-color:rgba(50,55,52,.22);color:#63706d}
.dlc-practiceChoice.is-chosen .dlc-practiceLetter{border-color:#4d6a75;color:#3d5964;background:rgba(61,89,100,.06)}
.dlc-practiceChoice.is-correct .dlc-practiceLetter{border-color:#4d6a75;background:rgba(61,89,100,.1);color:#3d5964}
.dlc-practiceChoice.is-correct .dlc-practiceOptionText{color:#3d5964}
.dlc-practiceSubmit,.dlc-practiceContinue{color:#3d5964}
.dlc-practiceReply strong.is-correct{color:#3d5964}
.dlc-lectureButton{background:#eceeec;border-color:#d9dcd6;color:#3d5964}
.dlc-lectureHead{background:rgba(252,250,244,.94);border-bottom-color:#e4ddcf}
.dlc-lectureTitle h1{color:#2b2f2e}
.dlc-lectureBack{background:#fffdf8;border-color:#e2dbcd;color:#6f7672}
.dlc-voicePill{background:#fffdf8;border-color:#e2dbcd;color:#5f6b67}
.dlc-voicePill:hover,.dlc-ghostButton:hover:not(:disabled),.dlc-boardZoom button:hover{background:#eceeec;color:#2b2f2e}
.dlc-lessonPick{background:#fffdf8;border-color:#e2dbcd;color:#5f6b67}
.dlc-lessonPick:hover{background:#eceeec;color:#2b2f2e}
.dlc-ghostButton{color:#6f7672}
.dlc-outlineItem.is-current{background:#e9edec;color:#3d5964}
.dlc-outlineItem.is-current .dlc-outlineState,.dlc-boardManual{color:#3d5964}
.dlc-boardStatus{background:rgba(255,253,248,.9);border-color:#e2dbcd;color:#6f7672}
.dlc-boardZoom{background:rgba(255,253,248,.9);border-color:#e2dbcd;color:#8d877a}
.dlc-boardZoom.is-manual{border-color:#a6b8bc}
.dlc-dock{background:linear-gradient(180deg,transparent,#e8e2d4 30%)}
.dlc-dockInner{background:rgba(255,253,248,.96);border-color:#e2dbcd;box-shadow:0 14px 38px rgba(50,48,40,.09)}
.dlc-segments span{background:#ddd6c7}.dlc-segments span.is-done{background:#a6b8bc}.dlc-segments span.is-active{background:#3d5964;box-shadow:none}
.dlc-dockPlay,.dlc-dockStep.is-primary,.dlc-dockAsk.is-open,.dlc-lecture .dlc-button.dlc-primary{background:#3d5964;border-color:#3d5964;color:#fff}
.dlc-dockStep{background:#fffdf8;border-color:#e2dbcd;color:#2b2f2e}
.dlc-dockStep:hover:not(:disabled){border-color:#a6b8bc}
.dlc-dockKicker{color:#8d877a}.dlc-dockText strong{color:#2b2f2e}.dlc-dockText p{color:#6f7672}.dlc-dockMeta{color:#6f7672}
.dlc-dockText p.dlc-caption.is-speaking{color:#2b2f2e}
.dlc-dockAsk{background:#eceeec;border-color:#c2c9c6;color:#3d5964}.dlc-dockAsk:hover{background:#e3e6e4}
.dlc-askPanel{background:#fffdf8;border-color:#c8ceca}
.dlc-askHead{background:linear-gradient(120deg,#eceeec,transparent 70%);border-bottom-color:#e4ddcf}
.dlc-askKicker{color:#3d5964}
.dlc-askField textarea{background:#f7f4ec;border-color:#e2dbcd}
.dlc-askField textarea:focus{border-color:#98acb0;box-shadow:0 0 0 3px rgba(61,89,100,.10)}
.dlc-askAnswer{border-color:#cbd5d3;background:linear-gradient(140deg,#f1f2ef,#fffdf8 62%)}
.dlc-askCode{background:#f7f4ec;border-color:#e6dfd1}.dlc-askCode span{border-bottom-color:#e6dfd1;color:#8d877a}
.dlc-askBullets li:before{background:#7f9095}
.dlc-askHistory{background:#f7f4ec;border-bottom-color:#e4ddcf}.dlc-askHistoryItem{border-top-color:#eee7da}
.dlc-askHistoryToggle.is-open{border-color:#c2c9c6;background:#eceeec;color:#3d5964}
.dlc-codeLine.is-marked{background:rgba(61,89,100,.08);box-shadow:inset 2px 0 0 #7f9095}
.dlc-mapPage .dlc-mapPoint:hover{background:#edf0ee}

/* ==========================================================================
   Soft Minimalist Design Spec v1.0 (Warm Paper & Pine-Smoke Sage)
   Unifies typography (>=11px), 4-tier buttons, calm whiteboard, and overlays.
   ========================================================================== */
/* The tokens also have to reach the settings section, which renders inside the
   DSH settings dialog rather than inside .dlc-panel. Without this every
   var(--dlc-*) there is undefined: the select menu loses its background, and a
   primary button keeps its white label on a transparent fill. */
.dlc-panel,.dlc-settingsPage{
  --dlc-bg-page:#f5f2eb;
  --dlc-bg-surface:#fcfbf7;
  --dlc-bg:#fcfbf7;
  --dlc-bg-subtle:#efece3;
  --dlc-border:#e2ddd0;
  --dlc-border-strong:#cfc8b8;
  --dlc-ink:#262b29;
  --dlc-muted:#666e69;
  --dlc-subtle-ink:#8a918b;
  --dlc-green:#355c5a;
  --dlc-accent:#355c5a;
  --dlc-accent-hover:#294a48;
  --dlc-accent-soft:#e7efec;
  --dlc-ring-track:#dfd9cc;
  --dlc-green-2:#e2ebe7;
  --dlc-green-3:#edf2ef;
  --dlc-lime:#e8d6a8;
  --dlc-amber:#c4974e;
  --dlc-amber-bg:#f5ecdc;
  --dlc-amber-ink:#8f652e;
  --dlc-danger:#b44b4b;
  --dlc-danger-bg:#faeded;
  --dlc-shadow-card:0 4px 16px rgba(34,42,38,.035);
  --dlc-shadow-soft:0 16px 40px rgba(34,42,38,.09),0 2px 10px rgba(34,42,38,.04);
  /* Semantic roles for the warm-paper look. Foreground accent and solid
     fills are separate: in the dark theme the sage accent is readable as
     text, while a solid fill gets a dark label instead of white on a pale
     green. The night palette lives in the dark block near the end. */
  --dlc-line:#ddd7ca;
  --dlc-accent-fill:#355c5a;
  --dlc-accent-fill-hover:#294a48;
  --dlc-on-accent:#fff;
  --dlc-accent-edge:#b8cbc7;
  --dlc-accent-edge-strong:#b2cac4;
  --dlc-accent-edge-soft:#cddbd7;
  --dlc-accent-pressed:#dce9e5;
  --dlc-accent-wash:rgba(53,92,90,.045);
  --dlc-accent-wash-soft:rgba(53,92,90,.04);
  --dlc-accent-wash-strong:rgba(53,92,90,.07);
  --dlc-focus-ring:rgba(53,92,90,.45);
  --dlc-focus-glow:rgba(53,92,90,.12);
  --dlc-link-underline:rgba(53,92,90,.35);
  --dlc-primary-shadow:0 2px 8px rgba(53,92,90,.16);
  --dlc-primary-shadow-hover:0 4px 12px rgba(53,92,90,.22);
  --dlc-topbar-bg:rgba(245,242,235,.92);
  --dlc-hero-start:#eef2ef;
  --dlc-hero-end:#f7f3e8;
  --dlc-hero-ink:#4f5853;
  --dlc-point-track:rgba(53,92,90,.16);
  --dlc-review-end:#f8f5ed;
  --dlc-review-order:#b2b9b2;
  --dlc-review-em-border:#d8dfd9;
  --dlc-mark-border:#c6d3cf;
  --dlc-amber-border:#e6d5b7;
  --dlc-map-baseline-border:#cad9d5;
  --dlc-map-lesson-bg:#f7f4ec;
  --dlc-map-lesson-border:#e8e3d7;
  --dlc-map-point-ink:#4a534e;
  --dlc-record-border:#d2e0dc;
  --dlc-confirm-border:#e5d2af;
  --dlc-danger-border:#ebc7c7;
  --dlc-learned-border:#8fb59b;
  --dlc-learned-bg:#eef5ef;
  --dlc-todo-border:#c8d0c9;
  --dlc-route-hover-border:#b9cbbd;
  --dlc-route-current-bg:rgba(35,92,71,.05);
  --dlc-progress-done:#9eb7b4;
  --dlc-progress-end:#6d9994;
  --dlc-principle-bg:#355c5a;
  --dlc-ask-answer-start:#eff5f3;
  --dlc-board-bg:#faf8f3;
  --dlc-board-head-bg:rgba(250,248,243,.92);
  --dlc-board-grid:rgba(53,92,90,.11);
  --dlc-board-wire:rgba(53,92,90,.24);
  --dlc-board-arrow:rgba(53,92,90,.38);
  --dlc-board-rule:rgba(53,92,90,.14);
  --dlc-board-rule-strong:rgba(53,92,90,.4);
  --dlc-board-region-stroke:rgba(53,92,90,.2);
  --dlc-board-fig-fill:rgba(239,236,227,.55);
  --dlc-board-fig-face:#fcfbf7;
  --dlc-board-fig-border:#d5cfc1;
  --dlc-board-body:#38403c;
  --dlc-board-code-border:rgba(226,221,208,.75);
  --dlc-code-keyword:#2f5b52;
  --dlc-code-type:#7a3e9c;
  --dlc-code-function:#315f9e;
  --dlc-code-property:#6d5a2f;
  --dlc-code-string:#b34732;
  --dlc-code-number:#2a5ea8;
  --dlc-code-comment:#626f68;
  --dlc-code-regex:#8a6416;
  --dlc-code-decorator:#7048a6;
  --dlc-code-tag:#1f5d73;
  --dlc-code-attribute:#8a5a1e;
  --dlc-board-step-active:linear-gradient(90deg,rgba(53,92,90,.055),rgba(53,92,90,0) 72%);
  --dlc-board-choice-bg:rgba(255,255,255,.65);
  --dlc-board-choice-border:#e6dfd2;
  --dlc-board-choice-hover:#c2d4d0;
  --dlc-board-disabled-bg:#d7d2c6;
  --dlc-board-disabled-ink:#fcfbf7;
  --dlc-float-bg:rgba(252,251,247,.92);
  --dlc-float-shadow:0 4px 14px rgba(34,42,38,.06);
  --dlc-dock-fade:rgba(245,242,235,.86);
  --dlc-dock-bg:rgba(252,251,247,.95);
  --dlc-dock-ask-border:#c5d6d2;
  --dlc-overlay-bg:rgba(245,242,235,.74);
  --dlc-quicklog-shadow:0 1px 2px rgba(0,0,0,.06);
  --dlc-surface-2:#f7f4ed;
  --dlc-inner-highlight:rgba(255,255,255,.78);
  --dlc-shadow-pill:0 1px 3px rgba(28,36,32,.07),0 1px 1px rgba(28,36,32,.04);
  --dlc-shadow-card-hover:0 2px 6px rgba(28,36,32,.045),0 14px 32px rgba(28,36,32,.065);
  background:var(--dlc-bg-page);
  color:var(--dlc-ink);
  font-family:'PingFang SC','Microsoft YaHei UI','Microsoft YaHei',system-ui,-apple-system,sans-serif;
  -webkit-font-smoothing:antialiased;
}
.dlc-panel button,.dlc-panel select,.dlc-panel input,.dlc-panel textarea,
.dlc-settingsPage button,.dlc-settingsPage select,.dlc-settingsPage input,.dlc-settingsPage textarea{
  font-family:inherit;
  transition:background-color .18s ease,border-color .18s ease,color .18s ease,box-shadow .18s ease,transform .14s ease,opacity .18s ease;
}
.dlc-panel button:active:not(:disabled),.dlc-settingsPage button:active:not(:disabled){transform:scale(.985)}
.dlc-panel button:focus-visible,.dlc-panel select:focus-visible,.dlc-panel input:focus-visible,.dlc-panel textarea:focus-visible,.dlc-panel a:focus-visible,
.dlc-settingsPage button:focus-visible,.dlc-settingsPage select:focus-visible,.dlc-settingsPage input:focus-visible,.dlc-settingsPage textarea:focus-visible,.dlc-settingsPage a:focus-visible,.dlc-settingsPage summary:focus-visible{
  outline:2px solid var(--dlc-focus-ring);
  outline-offset:2px;
}
.dlc-content{background:var(--dlc-bg-page);color:var(--dlc-ink)}
.dlc-page{max-width:1200px;padding:28px 36px 28px;font-family:inherit}

/* Topbar & Navigation */
.dlc-topbar{min-height:68px;padding:0 36px;background:var(--dlc-topbar-bg);backdrop-filter:blur(10px);border-bottom:1px solid var(--dlc-border)}
.dlc-brand{min-width:170px;color:var(--dlc-accent)}
.dlc-brandCopy strong{font-size:16px;line-height:22px;font-weight:600;letter-spacing:-.02em;color:var(--dlc-ink)}
.dlc-brandCopy span{font-size:11px;line-height:15px;color:var(--dlc-subtle-ink);letter-spacing:.02em}
.dlc-mainNav{gap:28px}
.dlc-mainNav button{height:68px;padding:0 2px;font-size:13.5px;font-weight:450;color:var(--dlc-muted)}
.dlc-mainNav button:hover{color:var(--dlc-ink)}
.dlc-mainNav button.is-active{color:var(--dlc-ink);font-weight:600}
.dlc-mainNav button.is-active:after{height:2px;border-radius:2px;background:var(--dlc-accent)}
.dlc-subject{height:36px;padding:0 30px 0 12px;border:1px solid var(--dlc-border);border-radius:10px;background:var(--dlc-bg-surface);color:var(--dlc-ink);font-size:12.5px;line-height:34px}
.dlc-subject:hover:not(:disabled){border-color:var(--dlc-border-strong)}

/* Unified 4-Tier Button System (L1 Primary, L2 Secondary, L3 Ghost, L4 Static) */
.dlc-button{min-height:38px;padding:0 16px;border-radius:11px;font-size:13px;font-weight:500;gap:7px}
.dlc-button.dlc-primary,.dlc-primaryAction,.dlc-lecture .dlc-button.dlc-primary{
  background:var(--dlc-accent-fill);border:1px solid var(--dlc-accent-fill);color:var(--dlc-on-accent);box-shadow:var(--dlc-primary-shadow);
}
.dlc-button.dlc-primary:hover:not(:disabled),.dlc-primaryAction:hover:not(:disabled),.dlc-lecture .dlc-button.dlc-primary:hover:not(:disabled){
  background:var(--dlc-accent-fill-hover);border-color:var(--dlc-accent-fill-hover);filter:none;box-shadow:var(--dlc-primary-shadow-hover);
}
.dlc-primaryAction{min-height:44px;padding:0 22px;border-radius:999px;font-size:13.5px;font-weight:550;gap:10px}
.dlc-button.dlc-secondary,.dlc-lecture .dlc-button.dlc-secondary,.dlc-dataDirGhost{
  background:var(--dlc-bg-surface);border:1px solid var(--dlc-border-strong);color:var(--dlc-ink);
}
.dlc-button.dlc-secondary:hover:not(:disabled),.dlc-lecture .dlc-button.dlc-secondary:hover:not(:disabled),.dlc-dataDirGhost:hover:not(:disabled){
  background:var(--dlc-accent-soft);border-color:var(--dlc-accent-edge);color:var(--dlc-accent-hover);
}
.dlc-secondaryAction{
  min-height:44px;padding:0 18px;border:1px solid var(--dlc-border-strong);border-radius:999px;background:var(--dlc-bg-surface);color:var(--dlc-accent);font-size:13.5px;font-weight:500;text-decoration:none;gap:8px;
}
.dlc-secondaryAction:hover:not(:disabled){
  background:var(--dlc-accent-soft);border-color:var(--dlc-accent-edge);color:var(--dlc-accent-hover);text-decoration:none;
}
.dlc-iconButton{width:36px;height:36px;border:1px solid transparent;border-radius:10px;background:transparent;color:var(--dlc-muted);font-size:12.5px}
.dlc-iconButton:hover:not(:disabled){background:var(--dlc-bg-subtle);border-color:transparent;color:var(--dlc-ink)}
.dlc-lectureButton{
  width:auto;height:36px;padding:0 14px;border:1px solid var(--dlc-accent-edge-soft);border-radius:999px;background:var(--dlc-accent-soft);color:var(--dlc-accent);font-size:12.5px;font-weight:550;
}
.dlc-lectureButton:hover:not(:disabled){background:var(--dlc-accent-pressed);border-color:var(--dlc-accent-edge-strong);color:var(--dlc-accent-hover)}
.dlc-ghostButton{height:34px;padding:0 11px;border-radius:10px;color:var(--dlc-muted);font-size:12.5px;font-weight:500}
.dlc-ghostButton:hover:not(:disabled),.dlc-ghostButton.is-active{background:var(--dlc-bg-subtle);color:var(--dlc-ink)}
.dlc-inlineLink{font-size:12.5px;line-height:18px;font-weight:500;color:var(--dlc-accent);text-decoration-color:var(--dlc-link-underline)}
.dlc-inlineLink:hover{color:var(--dlc-accent-hover);text-decoration-color:var(--dlc-accent)}
.dlc-voicePill.is-static,.dlc-voicePill.is-static:hover{
  height:28px;padding:0 10px;border:0;border-radius:999px;background:var(--dlc-bg-subtle);color:var(--dlc-muted);font-size:11.5px;pointer-events:none;
}

/* Shared Typography & Cards */
.dlc-overline{font-size:11px;line-height:16px;font-weight:600;letter-spacing:.12em;color:var(--dlc-accent)}
.dlc-homeHero{
  min-height:296px;padding:34px 38px;border:1px solid var(--dlc-border);border-radius:22px;
  background:linear-gradient(135deg,var(--dlc-hero-start) 0%,var(--dlc-bg-surface) 62%,var(--dlc-hero-end) 100%);
  box-shadow:var(--dlc-shadow-card);
}
.dlc-homeHero h1{margin:12px 0 14px;font-family:inherit;font-size:38px;line-height:1.18;font-weight:650;letter-spacing:-.025em;color:var(--dlc-ink)}
.dlc-homeGoal{font-size:13.5px;line-height:22px;color:var(--dlc-hero-ink);margin-bottom:22px}
.dlc-homeNext{color:var(--dlc-accent);font-weight:550}
.dlc-lessonNumber{font-size:11px;line-height:16px;letter-spacing:.1em;color:var(--dlc-muted)}
.dlc-bigRing{width:170px;height:170px}
.dlc-bigRingText strong{font-family:inherit;font-size:36px;line-height:40px;font-weight:650;color:var(--dlc-accent)}
.dlc-bigRingText span{font-size:11px;line-height:15px;color:var(--dlc-muted)}
.dlc-homeProgressCopy strong{font-size:13px;line-height:18px;font-weight:550}
.dlc-homeProgressCopy span{font-size:11.5px;line-height:16px;color:var(--dlc-muted)}
.dlc-pointBars{width:154px;gap:5px}
.dlc-pointBars i{height:4px;background:var(--dlc-point-track)}
.dlc-pointBars i.is-done{background:var(--dlc-accent)}

/* Briefs */
.dlc-briefs{padding:24px 0;border-bottom:1px solid var(--dlc-border)}
.dlc-brief{padding:4px 26px;border-left-color:var(--dlc-border);gap:7px}
.dlc-briefNumber{font-size:20px;line-height:26px;color:var(--dlc-accent);font-weight:600}
.dlc-briefLabel{font-size:11px;line-height:16px;letter-spacing:.06em;color:var(--dlc-subtle-ink)}
.dlc-brief h2{font-size:15px;line-height:22px;font-weight:550;color:var(--dlc-ink)}
.dlc-brief p,.dlc-homeNoteHint{font-size:12px;line-height:18px;color:var(--dlc-muted)}

/* Review Queue Overrides (preserve earlier test-matched block intact) */
.dlc-reviewQueue{border-radius:18px;background:var(--dlc-bg-surface);border-color:var(--dlc-border);box-shadow:var(--dlc-shadow-card)}
.dlc-reviewHead{background:linear-gradient(180deg,var(--dlc-bg-surface),var(--dlc-review-end));border-bottom-color:var(--dlc-border);padding:20px 26px}
.dlc-reviewHead h2{font-family:inherit;font-size:20px;line-height:27px;font-weight:600;letter-spacing:-.02em}
.dlc-reviewHead p{font-size:12px;line-height:18px;color:var(--dlc-muted)}
.dlc-reviewCount strong{font-family:inherit;font-size:26px;line-height:30px;font-weight:650;color:var(--dlc-accent)}
.dlc-reviewCount span{font-size:11px;line-height:15px;color:var(--dlc-muted)}
.dlc-reviewItem{padding:14px 26px}
.dlc-reviewItem:hover{background:var(--dlc-accent-wash)}
.dlc-reviewOrder{font-family:inherit;font-size:13px;font-weight:600;color:var(--dlc-review-order)}
.dlc-reviewLesson strong{font-size:12px;line-height:16px;color:var(--dlc-muted)}
.dlc-reviewLesson em{font-size:11px;line-height:16px;padding:0 8px;border-color:var(--dlc-review-em-border);background:var(--dlc-accent-soft);color:var(--dlc-accent)}
.dlc-reviewPointText{font-size:13.5px;line-height:20px;font-weight:500;color:var(--dlc-ink)}
.dlc-reviewMastery small,.dlc-reviewTimes{font-size:11px;line-height:15px;color:var(--dlc-muted)}
.dlc-reviewDue{font-size:11px;line-height:20px;padding:0 9px}
.dlc-reviewMore{font-size:12px;line-height:18px;padding:12px 26px;background:var(--dlc-review-end);border-top-color:var(--dlc-border)}

/* Subjects */
.dlc-sectionIntro h2{font-size:20px;line-height:28px;font-weight:600;letter-spacing:-.02em}
.dlc-sectionIntro>span{font-size:12px;line-height:16px;color:var(--dlc-muted)}
.dlc-subjectRow{min-height:78px;padding:12px 10px;border-radius:12px;border-top-color:var(--dlc-border)}
.dlc-subjectRow:hover{background:var(--dlc-accent-wash-soft)}
.dlc-subjectRow.is-selected{background:var(--dlc-accent-wash-strong)}
.dlc-subjectMark{width:38px;height:38px;font-size:11px;font-weight:600;border-color:var(--dlc-mark-border);color:var(--dlc-accent);background:var(--dlc-bg-surface)}
.dlc-subjectName strong{font-size:14.5px;line-height:21px;font-weight:550}
.dlc-subjectName>span{font-size:12px;line-height:17px;color:var(--dlc-muted)}
.dlc-subjectProgress strong{font-size:13.5px;color:var(--dlc-accent)}
.dlc-subjectTrack{height:4px;background:var(--dlc-ring-track)}
.dlc-subjectTrack i{background:var(--dlc-accent)}
.dlc-subjectPlan strong{font-size:13px}
.dlc-subjectPlan>span{font-size:11.5px}
.dlc-workspaceFooter{font-size:11.5px;line-height:17px;color:var(--dlc-subtle-ink);border-top-color:var(--dlc-border)}

/* Learning Plan Page */
.dlc-pageHeading{padding:10px 0 24px;border-bottom-color:var(--dlc-border)}
.dlc-pageHeading h1{font-family:inherit;font-size:34px;line-height:1.18;font-weight:650;letter-spacing:-.03em}
.dlc-pageHeading>div>p{font-size:13.5px;line-height:21px;color:var(--dlc-muted)}
.dlc-headingStat small{font-size:11px;line-height:15px}
.dlc-headingStat strong{font-family:inherit;font-size:18px;line-height:24px;font-weight:600}
.dlc-headingStat>span{font-size:11.5px;line-height:16px}
.dlc-routeCard{border-radius:20px;background:var(--dlc-bg-surface);border-color:var(--dlc-border);box-shadow:var(--dlc-shadow-card)}
.dlc-routeMark{width:38px;height:38px;font-size:11px;font-weight:600;border-color:var(--dlc-mark-border);color:var(--dlc-accent)}
.dlc-routeTitle h2{font-size:19px;line-height:26px;font-weight:600}
.dlc-routeTitle p{font-size:12.5px;line-height:18px;color:var(--dlc-muted)}
.dlc-routeProgress strong{font-family:inherit;font-size:26px;font-weight:650;color:var(--dlc-accent)}
.dlc-routeProgress span{font-size:11.5px;color:var(--dlc-muted)}
.dlc-phaseTop{font-size:11px;line-height:16px}
.dlc-phaseTop i{width:22px;height:22px;font-size:11px}
.dlc-planPhase h3{font-size:13.5px;line-height:19px;min-height:38px}
.dlc-planPhase p{font-size:11.5px;line-height:16px}
.dlc-sectionHeading h2{font-size:17px;line-height:24px;font-weight:600}
.dlc-sectionHeading>span{font-size:12px;line-height:16px}
.dlc-nextNumber{font-size:12px;font-weight:600}
.dlc-nextCopy h3{font-size:13.5px;line-height:20px}
.dlc-nextItem.is-current .dlc-nextCopy h3{font-size:14.5px}
.dlc-nextCopy p{font-size:12px;line-height:18px}
.dlc-nextTag{font-size:11px;line-height:18px;padding:1px 9px}
.dlc-sourceLabel,.dlc-sourceChip,.dlc-planResearch,.dlc-planBottom{font-size:12px;line-height:18px}
.dlc-otherRoute{border-radius:18px;background:var(--dlc-amber-bg);border-color:var(--dlc-amber-border)}
.dlc-otherRhythm strong{font-family:inherit;font-size:22px;font-weight:650}
.dlc-otherRoute>p,.dlc-otherTopic>div,.dlc-otherTopic>span{font-size:12px;line-height:18px}

/* Knowledge Map Page */
.dlc-mapPage{max-width:1200px;padding:28px 36px 28px}
.dlc-mapPage .dlc-mapHero{border-radius:20px;border-color:var(--dlc-border);background:linear-gradient(135deg,var(--dlc-hero-start) 0%,var(--dlc-bg-surface) 64%);box-shadow:var(--dlc-shadow-card)}
.dlc-mapPage .dlc-mapHero h2{font-size:26px;line-height:1.22;font-weight:650;letter-spacing:-.025em}
.dlc-mapPage .dlc-mapIntro{font-size:13.5px;line-height:21px;color:var(--dlc-muted)}
.dlc-mapPage .dlc-mapStat{min-width:74px;padding:8px 12px;border-radius:12px;background:var(--dlc-bg-surface);border-color:var(--dlc-border)}
.dlc-mapPage .dlc-mapStat strong{font-size:18px;line-height:22px;color:var(--dlc-accent)}
.dlc-mapPage .dlc-mapStat span{font-size:11px;line-height:15px}
.dlc-mapPage .dlc-mapBaseline{border-radius:14px;background:var(--dlc-bg-surface);border-color:var(--dlc-map-baseline-border)}
.dlc-mapPage .dlc-mapBaseline strong{font-size:12px;line-height:17px}
.dlc-mapPage .dlc-mapBaseline p,.dlc-mapPage .dlc-baselineTags span{font-size:12px;line-height:18px}
.dlc-mapPage .dlc-mapFilterBtn{padding:7px 14px;font-size:12px;line-height:16px}
.dlc-mapPage .dlc-mapFilterBtn em{font-size:11px}
.dlc-mapPage .dlc-mapStage{border-radius:16px;background:var(--dlc-bg-surface);border-color:var(--dlc-border);box-shadow:var(--dlc-shadow-card)}
.dlc-mapPage .dlc-mapStageHead>span{width:28px;height:28px;font-size:12px;border-radius:8px;background:var(--dlc-accent-soft);color:var(--dlc-accent)}
.dlc-mapPage .dlc-mapStageHead strong{font-size:14px;line-height:20px}
.dlc-mapPage .dlc-mapStageHead small{font-size:11.5px}
.dlc-mapPage .dlc-mapLesson{border-radius:12px;background:var(--dlc-map-lesson-bg);border-color:var(--dlc-map-lesson-border)}
.dlc-mapPage .dlc-mapLessonHead strong{font-size:12.5px;line-height:18px}
.dlc-mapPage .dlc-lessonId,.dlc-mapPage .dlc-lessonStatus{font-size:11px;line-height:18px}
.dlc-mapPage .dlc-mapPoint{padding:6px 6px}
.dlc-mapPage .dlc-mapPointLabel{font-size:12px;line-height:17px;color:var(--dlc-map-point-ink)}
.dlc-mapPage .dlc-mapPointFlag{font-size:11px;line-height:16px;padding:0 6px}
.dlc-mapPage .dlc-mapNoPoints{font-size:11.5px}
.dlc-mapPage .dlc-mapDetail{border-radius:18px;background:var(--dlc-bg-surface);border-color:var(--dlc-border);box-shadow:var(--dlc-shadow-card)}
.dlc-mapPage .dlc-mapDetail .dlc-cardHead h2{font-size:13px}
.dlc-mapPage .dlc-mapBadge{font-size:11px;line-height:20px;padding:0 9px}
.dlc-mapPage .dlc-mapDetailTitle{font-size:17px;line-height:24px}
.dlc-mapPage .dlc-mapDetailLesson,.dlc-mapPage .dlc-mapReview strong,.dlc-mapPage .dlc-mapReview>span,.dlc-mapPage .dlc-mapEvidence strong,.dlc-mapPage .dlc-mapEvidence span{font-size:12px;line-height:18px}
.dlc-mapPage .dlc-mapGo{min-height:40px;border-radius:11px;font-size:13px;font-weight:500}
.dlc-mapPage .dlc-mapHint,.dlc-mapPage .dlc-mapNote{font-size:12px;line-height:18px}

/* Notes & Mistakes Page */
.dlc-notesCurrent>span,.dlc-notesCurrent p{font-size:12px;line-height:17px}
.dlc-notesCurrent strong{font-size:14px;line-height:20px}
.dlc-recordHint{border-radius:14px;background:var(--dlc-accent-soft);border-color:var(--dlc-record-border);color:var(--dlc-accent)}
.dlc-recordHint strong{font-size:13px;line-height:18px}
.dlc-recordHint p{font-size:12.5px;line-height:19px}
.dlc-reviewSection{border-radius:20px;background:var(--dlc-bg-surface);border-color:var(--dlc-border);box-shadow:var(--dlc-shadow-card)}
.dlc-reviewGroupHead small,.dlc-reviewGroupHead span,.dlc-reviewNumber{font-size:11.5px;line-height:16px}
.dlc-reviewGapCard p,.dlc-reviewAnchorCard p{font-size:13px;line-height:19px}
.dlc-principle{border-radius:20px;background:var(--dlc-principle-bg);box-shadow:var(--dlc-shadow-card)}
.dlc-principleLabel{font-size:11px;color:var(--dlc-lime)}
.dlc-principle h2{font-family:inherit;font-size:26px;line-height:1.22;font-weight:600;margin:22px 0 12px}
.dlc-principle>p,.dlc-principleRule span,.dlc-principleRule strong,.dlc-principleNext small,.dlc-principleNext strong{font-size:12.5px;line-height:19px}
.dlc-mistake{border-radius:14px;background:var(--dlc-bg-surface);border-color:var(--dlc-border)}
.dlc-entryMeta,.dlc-entryMeta>span,.dlc-journalDate,.dlc-journalTag{font-size:11px;line-height:16px}
.dlc-mistake h3{font-size:14px;line-height:20px}
.dlc-mistake p,.dlc-journalEntry p{font-size:12.5px;line-height:19px}
.dlc-journalEntry{grid-template-columns:56px 14px minmax(0,1fr)}
.dlc-journalEntry h3{font-size:12.5px;line-height:18px}
.dlc-mistake code,.dlc-journalEntry code{font-size:11.5px;line-height:17px}
.dlc-emptyCopy{font-size:13px;line-height:20px;border-radius:14px}

/* Settings Page (Unified into Warm Paper & Pine-Smoke System) */
/* The settings section renders inside the DSH settings dialog, not inside
   .dlc-panel, so it cannot inherit that subtree's border-box. Without it,
   width:100% plus this padding overflowed the dialog and the right gutter was
   clipped. The container query adapts to the dialog's width — a viewport media
   query would not, because the dialog is ~560px wide on a 1366px screen. */
.dlc-settingsPage{
  box-sizing:border-box;width:100%;max-width:860px;margin:0 auto;padding:0;
  /* The token block above paints the panel's warm paper; inside the host's
     settings dialog that slab would fight the dialog surface, so it stays out. */
  background:transparent;
  container-type:inline-size;
}
.dlc-settingsPage *,.dlc-settingsPage *::before,.dlc-settingsPage *::after{box-sizing:border-box}
.dlc-settingsPage button{cursor:pointer}
.dlc-settingsPage button:disabled{cursor:not-allowed}
/* The gutter belongs to the dialog, so it is sized by the container query below
   rather than by 3.4vw: a 560px dialog on a 1366px screen kept the wide-screen
   padding and lost 40px of reading width. */
.dlc-settingsInner{display:flex;flex-direction:column;gap:20px;padding:28px 36px 32px}
.dlc-settingsHead h2{font-size:28px;line-height:1.22;font-weight:650;letter-spacing:-.025em;color:var(--dlc-ink)}
.dlc-settingsHead p{font-size:13.5px;line-height:21px;color:var(--dlc-muted);max-width:min(700px,100%)}
.dlc-settingsGrid{grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:18px}
.dlc-settingsCard{padding:24px;border:1px solid var(--dlc-border);border-radius:18px;background:var(--dlc-bg-surface);box-shadow:var(--dlc-shadow-card)}
.dlc-settingsIcon{width:38px;height:38px;border-radius:11px;background:var(--dlc-accent-soft);color:var(--dlc-accent)}
.dlc-settingsCardHead h3{font-size:16px;line-height:22px;font-weight:600;color:var(--dlc-ink)}
.dlc-settingsCardHead p{font-size:12.5px;line-height:18px;color:var(--dlc-muted)}
.dlc-settingsForm label,.dlc-dataDirField{font-size:12.5px;font-weight:500;color:var(--dlc-ink)}
.dlc-settingsForm input,.dlc-settingsForm select,.dlc-dataDirField input{
  height:40px;padding:0 13px;border:1px solid var(--dlc-border);border-radius:10px;background:var(--dlc-bg-subtle);color:var(--dlc-ink);font-size:13px;
}
.dlc-settingsForm input:focus,.dlc-settingsForm select:focus,.dlc-dataDirField input:focus{
  background:var(--dlc-bg-surface);border-color:var(--dlc-accent);box-shadow:var(--dlc-focus-glow);
}
.dlc-ttsHint,.dlc-settingsNote{font-size:12px;line-height:18px;color:var(--dlc-muted)}
.dlc-ttsError,.dlc-dataDirNotice.is-error{font-size:12.5px;line-height:18px;background:var(--dlc-danger-bg);color:var(--dlc-danger);border-radius:10px}
.dlc-settingsSaved,.dlc-dataDirNotice.is-ok{font-size:12.5px;color:var(--dlc-accent)}
.dlc-dataDirCurrent{background:var(--dlc-bg-subtle);border-color:var(--dlc-border);border-radius:12px;padding:14px 16px}
.dlc-dataDirLabel{font-size:11px;color:var(--dlc-subtle-ink)}
.dlc-dataDirPath{font-size:12.5px;line-height:19px}
.dlc-dataDirTag{font-size:11px;line-height:18px;padding:2px 9px;background:var(--dlc-accent-soft);color:var(--dlc-accent)}
.dlc-dataDirConfirm{border-radius:12px;border-color:var(--dlc-confirm-border);background:var(--dlc-amber-bg)}
.dlc-dataDirConfirm p{font-size:12.5px;line-height:19px;color:var(--dlc-ink)}

/* Settings: every section is a row that opens in place. The row carries the
   current value, since "is this configured?" is the question the page answers. */
.dlc-foldList{display:flex;flex-direction:column;border-top:1px solid var(--dlc-border)}
.dlc-fold{border-bottom:1px solid var(--dlc-border)}
.dlc-foldHead{display:flex;align-items:center;gap:12px;padding:16px 2px;list-style:none;cursor:pointer}
.dlc-foldHead::-webkit-details-marker{display:none}
.dlc-foldIcon{flex:none;width:34px;height:34px;display:grid;place-items:center;border-radius:10px;background:var(--dlc-accent-soft);color:var(--dlc-accent)}
.dlc-foldText{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.dlc-foldText strong{font-size:13.5px;line-height:20px;font-weight:600;color:var(--dlc-ink)}
.dlc-foldText small{font:11px/16px ui-monospace,SFMono-Regular,Consolas,monospace;color:var(--dlc-subtle-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dlc-foldTag{flex:none;padding:2px 9px;border-radius:999px;background:var(--dlc-accent-soft);color:var(--dlc-accent);font-size:11px;line-height:18px}
.dlc-foldMark{flex:none;display:inline-flex;align-items:center;color:var(--dlc-subtle-ink)}
.dlc-foldMark .dlc-icon{display:none}
.dlc-foldMark .dlc-icon:first-child{display:block}
.dlc-fold[open] .dlc-foldMark .dlc-icon:first-child{display:none}
.dlc-fold[open] .dlc-foldMark .dlc-icon:last-child{display:block}
.dlc-foldBody{padding:0 2px 22px 46px}
.dlc-foldDesc{margin:0 0 14px;max-width:min(62ch,100%);font-size:12px;line-height:18px;color:var(--dlc-muted)}
.dlc-dataDirCurrentText{min-width:0}

/* Settings: a select whose popup belongs to this panel. The native popup is
   drawn by the operating system and lands as a system-blue list, so the trigger
   and the menu are both drawn here instead. */
.dlc-select{position:relative;width:100%}
.dlc-selectTrigger{
  display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;height:40px;
  padding:0 11px;border:1px solid var(--dlc-border);border-radius:10px;
  background:var(--dlc-bg-subtle);color:var(--dlc-ink);font-size:13px;text-align:left;cursor:pointer;
  transition:border-color .16s ease,box-shadow .16s ease,background .16s ease;
}
.dlc-selectTrigger:hover{border-color:var(--dlc-border-strong)}
.dlc-selectTrigger[aria-expanded="true"]{background:var(--dlc-bg-surface);border-color:var(--dlc-accent);box-shadow:var(--dlc-focus-glow)}
.dlc-selectTrigger:disabled{opacity:.55;cursor:not-allowed}
.dlc-selectValue{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dlc-selectChev{flex:none;color:var(--dlc-subtle-ink)}
.dlc-selectMenu{
  position:absolute;z-index:40;top:calc(100% + 4px);left:0;right:0;
  display:flex;flex-direction:column;padding:4px;
  background:var(--dlc-bg-surface);border:1px solid var(--dlc-border-strong);
  border-radius:10px;box-shadow:var(--dlc-shadow-soft);
}
.dlc-selectMenu[hidden]{display:none}
.dlc-selectOption{display:flex;align-items:center;gap:8px;width:100%;min-height:34px;padding:7px 10px;border:0;border-radius:7px;background:transparent;color:var(--dlc-ink);font-size:13px;text-align:left;cursor:pointer}
.dlc-selectOption:hover,.dlc-selectOption:focus-visible{background:var(--dlc-bg-subtle);outline:none}
.dlc-selectOption.is-selected{font-weight:600}
.dlc-selectOptionText{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dlc-selectCheck{flex:none;visibility:hidden;color:var(--dlc-accent)}
.dlc-selectOption.is-selected .dlc-selectCheck{visibility:visible}

/* Narrow dialog: drop the indent the fold body reserves for its icon, and let
   the row keep the title instead of the stored-value line. */
@container (max-width:680px){
  .dlc-settingsInner{padding:22px 18px 26px;gap:16px}
  .dlc-foldBody{padding:0 2px 20px}
  .dlc-foldHead{gap:10px;padding:14px 2px}
  .dlc-foldIcon{width:30px;height:30px;border-radius:9px}
}
@container (max-width:540px){
  .dlc-foldText small{display:none}
  .dlc-foldTag{display:none}
  .dlc-settingsHead h2{font-size:22px}
  .dlc-settingsHead p{font-size:12.5px;line-height:19px}
  .dlc-dataDirCurrent{flex-direction:column;gap:8px}
  .dlc-dataDirTags{justify-content:flex-start;max-width:none}
}

/* Classroom / Whiteboard (Seamless Cardless Canvas, Crisp Legibility) */
.dlc-lecture{background:var(--dlc-board-bg)}
.dlc-lectureHead{height:62px;padding:0 22px;background:var(--dlc-board-head-bg);backdrop-filter:blur(12px);border-bottom:1px solid var(--dlc-border)}
.dlc-lectureBack{width:34px;height:34px;border-radius:10px;border-color:var(--dlc-border);background:var(--dlc-bg-surface);color:var(--dlc-muted)}
.dlc-lectureBack:hover{background:var(--dlc-bg-subtle);color:var(--dlc-ink)}
.dlc-slideKicker{font-size:11px;line-height:15px;letter-spacing:.08em;color:var(--dlc-accent);font-weight:600}
.dlc-lectureTitle h1{font-size:15.5px;line-height:21px;font-weight:600;color:var(--dlc-ink)}
.dlc-lectureMeta{font-size:12px;color:var(--dlc-muted)}
.dlc-lessonPick{height:34px;padding:0 12px;border-radius:10px;border-color:var(--dlc-border);background:var(--dlc-bg-surface);color:var(--dlc-ink);font-size:12.5px}
.dlc-lessonPick:hover{background:var(--dlc-bg-subtle)}
.dlc-boardViewport{
  background-color:var(--dlc-board-bg);
  background-image:radial-gradient(var(--dlc-board-grid) 1px,transparent 1px);
  background-size:24px 24px;
}
.dlc-boardSheet{border:0;border-left:0;border-radius:0;background:transparent;box-shadow:none}
.dlc-boardSheet.is-past{opacity:.92}
.dlc-boardSheet.is-current{border:0;border-left:0;box-shadow:none}
.dlc-boardSheet:before{display:none}
.dlc-boardSheetHead{
  height:28px;padding:0 24px;border:0;border-radius:0;background:transparent;
  justify-content:flex-start;gap:8px;color:var(--dlc-subtle-ink);font-size:11px;letter-spacing:.1em;
}
.dlc-boardSheetHead span{display:none}
.dlc-boardSheetHead b{
  display:inline-flex;align-items:center;justify-content:center;
  min-width:28px;height:22px;padding:0 9px;border-radius:999px;
  background:var(--dlc-bg-subtle);color:var(--dlc-muted);
  font-family:inherit;font-size:11.5px;line-height:1;font-weight:600;letter-spacing:.04em;
}
.dlc-boardSheet.is-current .dlc-boardSheetHead b{background:var(--dlc-accent-soft);color:var(--dlc-accent)}
.dlc-boardSheetFoot,.dlc-boardSheetTray{display:none}
.dlc-wire.is-chain{stroke:var(--dlc-board-wire);stroke-width:1.5;stroke-dasharray:5 5}
.dlc-wireArrow{fill:var(--dlc-board-arrow)}
.dlc-bnode{border:0;border-radius:0;background:transparent;box-shadow:none}
.dlc-bnode.is-active{border-color:transparent;box-shadow:none}
.dlc-bnode.is-title{padding:12px 0;background:transparent}
.dlc-bnode.is-text{padding:8px 0}
.dlc-bnode.is-text p{font-size:15px;line-height:1.68;color:var(--dlc-board-body)}
.dlc-bnode.is-figure{padding:6px 0;background:transparent;border:0;box-shadow:none}
.dlc-figRegion{fill:var(--dlc-board-fig-fill);stroke:var(--dlc-board-region-stroke);stroke-width:1.25;stroke-dasharray:4 4}
.dlc-figBox rect,.dlc-figNode rect,.dlc-figNode circle{fill:var(--dlc-board-fig-face);stroke:var(--dlc-board-fig-border)}
.dlc-bnode.is-teachingTitle{padding:0 0 12px;border-bottom:1px solid var(--dlc-board-rule)}
.dlc-bnode.is-teachingTitle.is-active{border-bottom:1px solid var(--dlc-board-rule-strong);box-shadow:none}
.dlc-bnode.is-teachingTitle h3{font-size:22px;line-height:31px;font-weight:600;color:var(--dlc-ink)}
.dlc-bnode.is-step.is-active{background:var(--dlc-board-step-active)}
.dlc-stepText{font-weight:400;color:var(--dlc-board-body)}
.dlc-bnode.is-question .dlc-stepText{font-size:22px;font-weight:500;color:var(--dlc-ink)}
.dlc-bnode.is-example .dlc-stepText,.dlc-bnode.is-compare .dlc-stepText,.dlc-bnode.is-check .dlc-stepText{font-weight:400}
.dlc-bnode.is-conclusion .dlc-stepText,.dlc-bnode.is-answer .dlc-stepText{font-weight:550;color:var(--dlc-accent)}
.dlc-bnode.is-conclusion .dlc-stepTick,.dlc-bnode.is-answer .dlc-stepTick{background:var(--dlc-accent)}
.dlc-bnode.is-code{padding:14px 18px;border:1px solid var(--dlc-board-code-border);border-radius:12px;background:var(--dlc-board-fig-fill);box-shadow:none}
.dlc-bnodeCodeHead{font-size:11px;letter-spacing:.08em}
.dlc-bnodeCodeHead small{font-size:11px}
.dlc-bnode.is-code pre{font-size:12.5px;line-height:1.7}
/* Whiteboard Practice Card */
.dlc-practiceMark{font-size:11.5px;letter-spacing:.1em;color:var(--dlc-amber-ink)}
.dlc-practiceMark small{font-size:11.5px}
.dlc-bnode.is-practice h4{font-size:16px;line-height:24px;font-weight:550;color:var(--dlc-ink)}
.dlc-practiceChoices{gap:6px;margin-top:12px;border-top:0}
.dlc-practiceChoice{padding:9px 12px;border:1px solid var(--dlc-board-choice-border);border-radius:10px;background:var(--dlc-board-choice-bg);font-size:13px;line-height:19px}
.dlc-practiceChoice:hover:not(:disabled){background:var(--dlc-accent-soft);border-color:var(--dlc-board-choice-hover)}
.dlc-practiceLetter{width:24px;height:24px;font-size:11.5px;font-weight:600}
.dlc-practiceActions{gap:10px;margin-top:14px}
.dlc-practiceSubmit,.dlc-practiceContinue{
  min-height:34px;padding:0 15px;border:1px solid var(--dlc-accent-fill);border-radius:9px;background:var(--dlc-accent-fill);color:var(--dlc-on-accent);font-size:12.5px;font-weight:500;text-decoration:none;
}
.dlc-practiceSubmit:hover:not(:disabled),.dlc-practiceContinue:hover{background:var(--dlc-accent-fill-hover);border-color:var(--dlc-accent-fill-hover);color:var(--dlc-on-accent)}
.dlc-practiceSubmit:disabled{background:var(--dlc-board-disabled-bg);border-color:var(--dlc-board-disabled-bg);color:var(--dlc-board-disabled-ink)}
.dlc-practiceSkip{min-height:34px;padding:0 12px;border:1px solid transparent;border-radius:9px;font-size:12.5px;color:var(--dlc-muted)}
.dlc-practiceSkip:hover{background:var(--dlc-bg-subtle);color:var(--dlc-ink)}
.dlc-practiceReply strong{font-size:13.5px}
.dlc-practiceAnswer,.dlc-practiceExplanation{font-size:12.5px;line-height:19px}

/* Floating Status, 4-in-1 Zoom Pill, and Dock */
.dlc-boardStatus{left:18px;bottom:14px;padding:6px 13px;border-color:var(--dlc-border);background:var(--dlc-float-bg);backdrop-filter:blur(10px);font-size:12px;color:var(--dlc-muted);box-shadow:var(--dlc-float-shadow)}
.dlc-boardRatio{font-size:12px;color:var(--dlc-ink);font-weight:550}
.dlc-boardZoom{
  right:18px;bottom:14px;padding:4px 6px;gap:2px;border-radius:999px;border:1px solid var(--dlc-border);
  background:var(--dlc-float-bg);backdrop-filter:blur(10px);color:var(--dlc-ink);font-size:12px;box-shadow:var(--dlc-float-shadow);
}
.dlc-boardZoom button{width:28px;height:28px;border-radius:999px;color:var(--dlc-muted)}
.dlc-boardZoom button:hover{background:var(--dlc-bg-subtle);color:var(--dlc-ink)}
.dlc-boardZoom button.dlc-zoomPct{width:auto;min-width:46px;padding:0 8px;font-size:12px;font-weight:550;font-variant-numeric:tabular-nums;color:var(--dlc-ink)}
.dlc-boardZoom button.dlc-zoomReset{width:auto;padding:0 8px;display:inline-flex;align-items:center;gap:5px}
.dlc-boardManual{font-size:11.5px;font-weight:550;color:var(--dlc-accent);padding:0}
.dlc-dock{padding:0 18px 14px;background:linear-gradient(180deg,transparent,var(--dlc-dock-fade) 45%)}
.dlc-dockInner{max-width:960px;padding:11px 16px 12px;border:1px solid var(--dlc-border);border-radius:18px;background:var(--dlc-dock-bg);backdrop-filter:blur(14px);box-shadow:var(--dlc-shadow-soft)}
.dlc-segments{gap:6px}
.dlc-segments span{height:4px;background:var(--dlc-ring-track)}
.dlc-segments span.is-done{background:var(--dlc-progress-done)}
.dlc-segments span.is-active{background:var(--dlc-accent)}
.dlc-dockStep{height:38px;padding:0 15px;border-radius:11px;border-color:var(--dlc-border-strong);background:var(--dlc-bg-surface);color:var(--dlc-ink);font-size:13px;font-weight:550}
.dlc-dockStep:hover:not(:disabled){background:var(--dlc-accent-soft);border-color:var(--dlc-accent-edge);color:var(--dlc-accent-hover)}
.dlc-dockStep.is-primary{background:var(--dlc-accent-fill);border-color:var(--dlc-accent-fill);color:var(--dlc-on-accent)}
.dlc-dockStep.is-primary:hover:not(:disabled){background:var(--dlc-accent-fill-hover);border-color:var(--dlc-accent-fill-hover);color:var(--dlc-on-accent)}
.dlc-dockPlay{width:42px;height:42px;background:var(--dlc-accent-fill);color:var(--dlc-on-accent)}
.dlc-dockPlay:hover:not(:disabled){background:var(--dlc-accent-fill-hover);filter:none}
.dlc-dockKicker{font-size:11px;color:var(--dlc-subtle-ink)}
.dlc-dockText strong{font-size:13.5px;line-height:20px;font-weight:550;color:var(--dlc-ink)}
.dlc-dockText p,.dlc-dockText p.dlc-caption{font-size:12.5px;line-height:19px}
.dlc-dockMeta{font-size:12px}.dlc-dockMeta small{font-size:11px}
.dlc-dockAsk{height:36px;padding:0 14px;border-radius:999px;border:1px solid var(--dlc-dock-ask-border);background:var(--dlc-accent-soft);color:var(--dlc-accent);font-size:12.5px;font-weight:550}
.dlc-dockAsk:hover{background:var(--dlc-accent-pressed);border-color:var(--dlc-accent-edge-strong)}
.dlc-dockAsk.is-open{background:var(--dlc-accent-fill);border-color:var(--dlc-accent-fill);color:var(--dlc-on-accent)}

/* Interactive Windows (Overlays, Ask Panel, Outline Drawer, Plan Dialog) */
@keyframes dlc-popIn{from{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:none}}
.dlc-startOverlay,.dlc-dialogBackdrop{background:var(--dlc-overlay-bg);backdrop-filter:blur(8px)}
.dlc-startCard,.dlc-generationCard,.dlc-dialog,.dlc-lectureEmpty{
  border:1px solid var(--dlc-border);border-radius:22px;background:var(--dlc-bg-surface);box-shadow:var(--dlc-shadow-soft);animation:dlc-popIn .22s ease-out;
}
.dlc-startCard{padding:32px 34px}
.dlc-generationKicker{font-size:11px;letter-spacing:.14em;color:var(--dlc-accent);font-weight:600}
.dlc-startCard h2,.dlc-generationCard h1,.dlc-lectureEmpty h1{font-size:25px;line-height:33px;font-weight:650;letter-spacing:-.02em;color:var(--dlc-ink)}
.dlc-startCard>p,.dlc-generationLead,.dlc-lectureEmpty p{font-size:13.5px;line-height:21px;color:var(--dlc-muted)}
.dlc-startPoints{border-radius:14px;background:var(--dlc-bg-subtle);padding:16px 18px;gap:8px}
.dlc-startPoints span{font-size:13px;line-height:20px;color:var(--dlc-ink)}
.dlc-lectureFoot,.dlc-generationMeta,.dlc-generationHint{font-size:12px!important;line-height:18px!important;color:var(--dlc-muted)!important}
.dlc-progressFill{background:linear-gradient(90deg,var(--dlc-accent-fill),var(--dlc-progress-end))}
.dlc-startNext+.dlc-startActions{justify-content:center;column-gap:16px;row-gap:2px;margin-top:10px}
.dlc-startBack{min-height:34px;padding:0 15px;font-size:12.5px}
.dlc-startLink{display:inline-flex;align-items:center;justify-content:center;min-height:34px;padding:0 4px;border:0;border-radius:6px;background:transparent;color:var(--dlc-muted);font:inherit;font-size:12.5px;font-weight:500;line-height:18px;text-align:center;text-decoration:underline;text-decoration-color:var(--dlc-link-underline);text-decoration-thickness:1px;text-underline-offset:4px;cursor:pointer}
.dlc-startLink:hover:not(:disabled){color:var(--dlc-accent);text-decoration-color:var(--dlc-accent)}
.dlc-startLink.dlc-startNextLesson{color:var(--dlc-accent)}
.dlc-startLink.dlc-startNextLesson:hover:not(:disabled){color:var(--dlc-accent-hover)}
.dlc-startLink:disabled{opacity:.45;cursor:default}
.dlc-startLink:focus-visible{outline:2px solid var(--dlc-accent);outline-offset:2px}

.dlc-srOnly{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important}
.dlc-shortcutBtn.is-active{background:var(--dlc-accent-soft);border-color:var(--dlc-accent-edge);color:var(--dlc-accent)}
.dlc-shortcutPanel{position:absolute;top:64px;right:18px;z-index:40;width:min(300px,calc(100% - 36px));padding-bottom:8px;border:1px solid var(--dlc-border);border-radius:16px;background:var(--dlc-bg-surface);box-shadow:var(--dlc-shadow-soft);animation:dlc-popIn .18s ease-out}
.dlc-shortcutHead{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border-bottom:1px solid var(--dlc-border);font-size:13px;font-weight:600;color:var(--dlc-ink)}
.dlc-shortcutList{display:grid;gap:9px;margin:0;padding:13px 16px 6px}
.dlc-shortcutList>div{display:grid;grid-template-columns:96px minmax(0,1fr);gap:10px;align-items:baseline}
.dlc-shortcutList dt{font-size:12px;font-weight:600;color:var(--dlc-ink)}
.dlc-shortcutList dd{margin:0;font-size:12px;line-height:18px;color:var(--dlc-muted)}

.dlc-outline{
  top:68px;right:20px;width:min(350px,calc(100% - 40px));border-radius:18px;border:1px solid var(--dlc-border);
  background:var(--dlc-bg-surface);box-shadow:var(--dlc-shadow-soft);animation:dlc-popIn .18s ease-out;
}
.dlc-outlineHead{padding:12px 16px;border-bottom-color:var(--dlc-border);font-size:13px;font-weight:600;color:var(--dlc-ink)}
.dlc-outlineItem{padding:10px 12px;border-radius:10px;font-size:13px}
.dlc-outlineItem:hover{background:var(--dlc-bg-subtle)}
.dlc-outlineItem.is-current{background:var(--dlc-accent-soft);color:var(--dlc-accent)}
.dlc-outlineNum,.dlc-outlineState{font-size:11.5px}

.dlc-askPanel{
  right:20px;bottom:96px;width:min(410px,calc(100% - 40px));border-radius:20px;border:1px solid var(--dlc-border);
  background:var(--dlc-bg-surface);box-shadow:var(--dlc-shadow-soft);animation:dlc-popIn .2s ease-out;
}
.dlc-askHead{padding:16px 18px 13px;background:linear-gradient(135deg,var(--dlc-accent-soft),transparent 75%);border-bottom-color:var(--dlc-border)}
.dlc-askKicker{font-size:11px;letter-spacing:.1em;color:var(--dlc-accent);font-weight:600}
.dlc-askHead h3{font-size:16px;line-height:22px;font-weight:600;color:var(--dlc-ink)}
.dlc-askHistoryToggle{height:28px;padding:0 10px;font-size:11.5px;border-color:var(--dlc-border-strong)}
.dlc-askHistoryToggle.is-open{background:var(--dlc-accent-soft);border-color:var(--dlc-accent-edge);color:var(--dlc-accent)}
.dlc-askLead{font-size:12.5px;line-height:19px;color:var(--dlc-muted)}
.dlc-askField{font-size:12px;font-weight:500;color:var(--dlc-muted)}
.dlc-askField textarea{padding:11px 13px;border-radius:12px;border-color:var(--dlc-border);background:var(--dlc-bg-subtle);font-size:13px;line-height:20px}
.dlc-askField textarea:focus{background:var(--dlc-bg-surface);border-color:var(--dlc-accent);box-shadow:var(--dlc-focus-glow)}
.dlc-askShortcut{margin-left:auto;font-size:11.5px;color:var(--dlc-subtle-ink)}
.dlc-askQuestion{border-radius:12px;background:var(--dlc-bg-subtle);padding:11px 13px}
.dlc-askQuestion span{font-size:11px;color:var(--dlc-subtle-ink)}
.dlc-askQuestion p{font-size:13px;line-height:19px}
.dlc-askAnswer{border-radius:14px;border-color:var(--dlc-accent-edge-soft);background:linear-gradient(150deg,var(--dlc-ask-answer-start),var(--dlc-bg-surface) 64%);padding:15px 16px}
.dlc-askAnswer h4{font-size:15px;line-height:22px}
.dlc-askSummary{font-size:13px;line-height:21px}
.dlc-askBullets li{font-size:12.5px;line-height:19px}
.dlc-askCode span,.dlc-askGrounded,.dlc-askHistoryLead,.dlc-askHistoryItem span{font-size:11px}
.dlc-askHistoryItem p{font-size:12.5px}
.dlc-askTextButton{font-size:12.5px;padding:6px 8px;border-radius:8px}
.dlc-askTextButton:hover{background:var(--dlc-bg-subtle)}
.dlc-askRefuseHint,.dlc-askRefuseNext{font-size:12px;line-height:18px}

.dlc-dialog>header{padding:20px 26px;border-bottom-color:var(--dlc-border)}
.dlc-dialog>header h2{font-size:20px;font-weight:600}
.dlc-goalSheet{border-radius:14px;background:var(--dlc-bg-subtle);padding:18px 20px}
.dlc-goalSheet h3,.dlc-goalSheet p,.dlc-goalSheet li,.dlc-goalSheet dl div{font-size:13px;line-height:21px}
.dlc-planStage>h3{font-size:15px;font-weight:600}
.dlc-planStage strong{font-size:13.5px}
.dlc-planStage p{font-size:12.5px;line-height:19px}

.dlc-ttsAlert{border-radius:14px;background:var(--dlc-danger-bg);border-color:var(--dlc-danger-border)}
.dlc-ttsAlertText strong{font-size:12.5px;color:var(--dlc-danger)}
.dlc-ttsAlertText p{font-size:12px;line-height:18px}
.dlc-ttsAlertButton{padding:6px 12px;border-radius:8px;font-size:12px}

@media(max-width:640px){
  .dlc-page,.dlc-mapPage{padding:20px 16px 20px}
  .dlc-topbar{padding:0 16px}
  .dlc-homeHero{padding:26px 20px}
  .dlc-homeHero h1{font-size:30px}
.dlc-askPanel{left:12px;right:12px;bottom:86px;width:auto}
  .dlc-askShortcut{display:none}
}

.dlc-boardStatus{max-width:calc(100% - 150px)}
.dlc-boardStatusMain{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dlc-boardRatio{flex:none;white-space:nowrap}

.dlc-mapLegend{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin-top:13px;padding-top:12px;border-top:1px solid var(--dlc-border);font-size:11.5px;line-height:17px;color:var(--dlc-muted)}
.dlc-mapLegendLabel{font-weight:600;color:var(--dlc-ink)}
.dlc-mapLegendItem{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.dlc-mapLegendItem i{display:inline-block;width:12px;height:12px;border-radius:50%;border:1.5px solid var(--dlc-border-strong);background:transparent;flex:none}
.dlc-mapLegendItem i.is-learned{color:var(--dlc-green);border-color:var(--dlc-learned-border);background:var(--dlc-learned-bg)}
.dlc-mapLegendItem i.is-verified{border-color:var(--dlc-green);background:var(--dlc-green)}
.dlc-mapLegendItem i.is-due{border-color:var(--dlc-amber);background:var(--dlc-amber-bg)}
.dlc-mapLegendItem i.is-todo{border-color:var(--dlc-todo-border);background:var(--dlc-bg-surface)}
.dlc-mapLegendNote{flex-basis:100%;margin:0;font-size:11px;line-height:17px;color:var(--dlc-subtle-ink)}

.dlc-boardViewport:focus{outline:none}

.dlc-routeSwitch{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;max-width:660px;padding-bottom:2px}
.dlc-routeSwitch .dlc-routeStat{min-width:0;padding:5px 12px;border:1px solid var(--dlc-line);border-radius:12px;background:var(--dlc-bg-surface);font:inherit;color:inherit;text-align:left;cursor:pointer;gap:1px}
.dlc-routeSwitch .dlc-routeStat:hover{border-color:var(--dlc-route-hover-border)}
.dlc-routeSwitch .dlc-routeStat.is-current{border-color:var(--dlc-green);background:var(--dlc-route-current-bg)}
.dlc-routeSwitch .dlc-routeStat small{font-size:10px;line-height:14px;letter-spacing:.08em}
.dlc-routeSwitch .dlc-routeStat strong{font-size:16px;line-height:21px;letter-spacing:-.03em}
.dlc-routeSwitch .dlc-routeStat span{font-size:11px;line-height:16px;white-space:nowrap}
.dlc-planSources{margin-top:18px}
.dlc-planSources .dlc-sourceChip{max-width:280px}

/* Responsive: the panel can be narrower than the window inside DSH. */
.dlc-panel{container-type:inline-size;container-name:dlcpanel}
@container dlcpanel (max-width:1180px){
  .dlc-topbar{padding:0 22px;gap:14px;min-height:68px}
  .dlc-brand{min-width:0}
  .dlc-brandCopy strong{font-size:15px}
  .dlc-mainNav{gap:16px}
  .dlc-mainNav button{font-size:12.5px}
  .dlc-subject{max-width:400px}
  .dlc-topActions{gap:8px}
  .dlc-lectureButton{padding:0 11px}
  .dlc-homeHero{grid-template-columns:minmax(0,1.35fr) minmax(240px,.75fr);padding:28px 28px;gap:20px}
  .dlc-page{padding:26px 30px 20px}
  .dlc-planDetails{grid-template-columns:minmax(0,1fr) 300px}
  .dlc-notesFocus{grid-template-columns:minmax(0,1fr) 320px}
  .dlc-notesHeading{grid-template-columns:minmax(0,1fr) 300px}
  .dlc-mapPage .dlc-mapBody{grid-template-columns:minmax(0,1fr)}
  .dlc-mapPage .dlc-mapDetail{position:static;margin-top:0}
}
@container dlcpanel (max-width:900px){
  .dlc-mainNav{display:none}
  .dlc-menuButton{display:inline-flex}
  .dlc-brand{margin-right:auto}
  .dlc-subject{max-width:400px}
  .dlc-briefs{grid-template-columns:1fr;padding:4px 0;border-bottom:0}
  .dlc-brief,.dlc-brief:first-child{padding:18px 4px;border-left:0;border-top:1px solid var(--dlc-line)}
  .dlc-brief:first-child{border-top:0}
  .dlc-pageHeading{grid-template-columns:1fr;gap:20px;align-items:start}
  .dlc-pageHeading h1{font-size:38px}
  .dlc-headingStats{padding-top:2px}
  .dlc-headingStat{padding-left:0;border-left:0;padding-right:34px}
  .dlc-routeSwitch{max-width:none;justify-content:flex-start;padding-bottom:0}
  .dlc-otherRoute{max-width:520px}
  .dlc-planDetails{grid-template-columns:1fr;gap:24px}
  .dlc-notesHeading{grid-template-columns:1fr}
  .dlc-notesCurrent{padding:0 0 10px;border-left:0;border-bottom:1px solid var(--dlc-line);align-items:flex-start}
  .dlc-notesFocus{grid-template-columns:1fr}
  .dlc-noteRecords{grid-template-columns:1fr;gap:26px}
  .dlc-mapPage .dlc-mapHero{flex-direction:column;padding:22px 24px;gap:18px}
  .dlc-mapPage .dlc-mapBaseline{width:100%;max-width:none}
  .dlc-mapPage .dlc-mapCanvas{grid-template-columns:repeat(auto-fit,minmax(235px,1fr))}
}
@container dlcpanel (max-width:760px){
  .dlc-topbar{padding:0 16px;gap:10px}
  .dlc-subject{max-width:200px;font-size:11px}
  .dlc-homeHero{grid-template-columns:minmax(0,1fr);gap:22px;padding:26px 24px;min-height:0}
  .dlc-homeHero h1{font-size:34px}
  .dlc-homeProgress{align-items:flex-start;display:grid;grid-template-columns:auto 1fr;grid-template-areas:'ring copy' 'ring bars';gap:6px 16px}
  .dlc-lessonNumber{display:none}
  .dlc-bigRing{grid-area:ring;width:132px;height:132px;margin:0;align-self:center}
  .dlc-homeProgressCopy{grid-area:copy;text-align:left;align-self:center}
  .dlc-pointBars{grid-area:bars;width:120px}
}
@media (prefers-reduced-motion: reduce){
  .dlc-boardWorld{transition:none}
  .dlc-liveDot.is-live{animation:none}
  .dlc-panel *,.dlc-settingsPage *{animation-duration:.001ms!important;animation-iteration-count:1!important;animation-delay:0s!important;transition-duration:.001ms!important;scroll-behavior:auto!important}
}

.dlc-quickLog{margin:0 26px 22px;padding:16px 18px;border:1px solid var(--dlc-line);border-radius:16px;background:var(--dlc-bg-surface)}
.dlc-quickLog .dlc-recordHint{margin:0 0 12px}
.dlc-quickLogForm{display:flex;flex-direction:column;gap:10px}
.dlc-quickLogTop{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.dlc-quickLogKinds{display:inline-flex;padding:2px;border:1px solid var(--dlc-line);border-radius:10px;background:var(--dlc-bg)}
.dlc-quickLogKinds button{border:0;background:transparent;border-radius:8px;padding:5px 12px;font:inherit;font-size:12px;color:var(--dlc-muted);cursor:pointer}
.dlc-quickLogKinds button.is-active{background:var(--dlc-bg-surface);color:var(--dlc-ink);font-weight:600;box-shadow:var(--dlc-quicklog-shadow)}
.dlc-quickLogMeta{font-size:11px;line-height:16px;color:var(--dlc-muted)}
.dlc-quickLogInput{width:100%;box-sizing:border-box;resize:vertical;min-height:68px;padding:10px 12px;border:1px solid var(--dlc-line);border-radius:10px;background:var(--dlc-bg);color:var(--dlc-ink);font:inherit;font-size:13px;line-height:20px}
.dlc-quickLogInput:focus{outline:2px solid color-mix(in srgb,var(--dlc-green) 40%,transparent);outline-offset:1px;border-color:var(--dlc-green)}
.dlc-quickLogActions{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.dlc-quickLogNotice,.dlc-quickLogError{margin:0;font-size:12px;line-height:18px}
.dlc-quickLogNotice{color:var(--dlc-green)}
.dlc-quickLogError{color:var(--dsw-alias-state-error-primary,#cf222e)}
@media (max-width:640px){.dlc-quickLog{margin:0 14px 18px;padding:13px}}

/* Night paper: DSH sets data-ds-dark-theme on <body> when its resolved theme
   is dark (System follows the OS automatically). Re-map the same semantic
   roles instead of inverting; typography, metrics and board geometry stay
   untouched. The accent as text is light sage, while a solid accent fill is
   paired with a dark label so white-on-pale-green never happens. */
body[data-ds-dark-theme] .dlc-panel,
body[data-ds-dark-theme] .dlc-settingsPage{
  --dlc-bg-page:#131816;
  --dlc-bg-surface:#1b221e;
  --dlc-bg-subtle:#242d28;
  --dlc-border:#303b35;
  --dlc-border-strong:#46544c;
  --dlc-line:#2f3a34;
  --dlc-ink:#e9ede6;
  --dlc-muted:#a3afa6;
  --dlc-subtle-ink:#87958b;
  --dlc-green:#8bbca8;
  --dlc-accent:#a6d5c0;
  --dlc-accent-hover:#c0e5d4;
  --dlc-accent-soft:#213730;
  --dlc-ring-track:#34413a;
  --dlc-green-2:#22362f;
  --dlc-green-3:#1c2f29;
  --dlc-lime:#e8d6a8;
  --dlc-amber:#d7b377;
  --dlc-amber-bg:#2d271b;
  --dlc-amber-ink:#e1bc82;
  --dlc-danger:#eb9c96;
  --dlc-danger-bg:#382222;
  --dlc-shadow-card:0 4px 16px rgba(0,0,0,.24);
  --dlc-shadow-soft:0 16px 40px rgba(0,0,0,.42),0 2px 10px rgba(0,0,0,.28);
  --dlc-accent-fill:#8fc7b1;
  --dlc-accent-fill-hover:#a8d7c3;
  --dlc-on-accent:#0e1c16;
  --dlc-accent-edge:#3d5b4d;
  --dlc-accent-edge-strong:#4d705f;
  --dlc-accent-edge-soft:#385347;
  --dlc-accent-pressed:#2b4a3d;
  --dlc-accent-wash:rgba(155,205,184,.07);
  --dlc-accent-wash-soft:rgba(155,205,184,.05);
  --dlc-accent-wash-strong:rgba(155,205,184,.12);
  --dlc-focus-ring:rgba(143,199,177,.55);
  --dlc-focus-glow:rgba(143,199,177,.14);
  --dlc-link-underline:rgba(143,199,177,.35);
  --dlc-primary-shadow:0 2px 8px rgba(0,0,0,.25);
  --dlc-primary-shadow-hover:0 4px 12px rgba(0,0,0,.32);
  --dlc-topbar-bg:rgba(19,24,22,.92);
  --dlc-hero-start:#182620;
  --dlc-hero-end:#1d241d;
  --dlc-hero-ink:#b7c3ba;
  --dlc-point-track:rgba(143,199,177,.18);
  --dlc-review-end:#1e2520;
  --dlc-review-order:#66766b;
  --dlc-review-em-border:#34473d;
  --dlc-mark-border:#3d594b;
  --dlc-amber-border:#4a3e29;
  --dlc-map-baseline-border:#334a3f;
  --dlc-map-lesson-bg:#1c2621;
  --dlc-map-lesson-border:#2b372f;
  --dlc-map-point-ink:#c2cec6;
  --dlc-record-border:#335146;
  --dlc-confirm-border:#4b3d28;
  --dlc-danger-border:#573539;
  --dlc-learned-border:#4f7b62;
  --dlc-learned-bg:#1e3329;
  --dlc-todo-border:#46554c;
  --dlc-route-hover-border:#4f6a5a;
  --dlc-route-current-bg:rgba(143,199,177,.08);
  --dlc-progress-done:#54766a;
  --dlc-progress-end:#7bb8aa;
  --dlc-principle-bg:#1f3b31;
  --dlc-ask-answer-start:#1b2d26;
  --dlc-board-bg:#121916;
  --dlc-board-head-bg:rgba(18,25,22,.88);
  --dlc-board-grid:rgba(155,205,184,.10);
  --dlc-board-wire:rgba(155,205,184,.26);
  --dlc-board-arrow:rgba(155,205,184,.38);
  --dlc-board-rule:rgba(155,205,184,.16);
  --dlc-board-rule-strong:rgba(155,205,184,.42);
  --dlc-board-region-stroke:rgba(155,205,184,.22);
  --dlc-board-fig-fill:rgba(143,199,177,.07);
  --dlc-board-fig-face:#1b241f;
  --dlc-board-fig-border:#3a4b42;
  --dlc-board-body:#dfe7e0;
  --dlc-board-code-border:rgba(143,199,177,.18);
  --dlc-code-keyword:#a6d5c0;
  --dlc-code-type:#d3b2ec;
  --dlc-code-function:#9ec8f2;
  --dlc-code-property:#d9c18b;
  --dlc-code-string:#e9a99a;
  --dlc-code-number:#93bdf5;
  --dlc-code-comment:#93a39a;
  --dlc-code-regex:#dfbd7d;
  --dlc-code-decorator:#c7a8f2;
  --dlc-code-tag:#8fd3d9;
  --dlc-code-attribute:#e3c07f;
  --dlc-board-step-active:linear-gradient(90deg,rgba(143,199,177,.1),rgba(143,199,177,0) 72%);
  --dlc-board-choice-bg:rgba(143,199,177,.05);
  --dlc-board-choice-border:#34463d;
  --dlc-board-choice-hover:#4f6a5b;
  --dlc-board-disabled-bg:#2a342f;
  --dlc-board-disabled-ink:#637269;
  --dlc-float-bg:rgba(25,34,29,.92);
  --dlc-float-shadow:0 4px 14px rgba(0,0,0,.3);
  --dlc-dock-fade:rgba(18,25,22,.86);
  --dlc-dock-bg:rgba(25,34,29,.95);
  --dlc-dock-ask-border:#385347;
  --dlc-overlay-bg:rgba(12,17,15,.74);
  --dlc-quicklog-shadow:0 1px 2px rgba(0,0,0,.3);
  --dlc-surface-2:#1f2724;
  --dlc-inner-highlight:rgba(255,255,255,.045);
  --dlc-shadow-pill:0 2px 6px rgba(0,0,0,.32);
  --dlc-shadow-card-hover:0 4px 12px rgba(0,0,0,.26),0 18px 38px rgba(0,0,0,.32);
  --dlc-bg:#141b17;
  color-scheme:dark;
}

/* Night paper — states still owned by the earlier layers. The final layer
   resets colours on many elements, but interactive / legacy states below
   were never re-declared, so they need an explicit night mapping. */
body[data-ds-dark-theme] .dlc-figLinkLabel,
body[data-ds-dark-theme] .dlc-figBraceText{stroke:var(--dlc-board-bg)}
body[data-ds-dark-theme] .dlc-codeLine.is-marked{background:rgba(143,199,177,.12);box-shadow:inset 2px 0 0 var(--dlc-accent)}
body[data-ds-dark-theme] .dlc-bnodeCodeHead{color:var(--dlc-muted)}
body[data-ds-dark-theme] .dlc-bnodeCodeHead small{color:var(--dlc-subtle-ink)}
body[data-ds-dark-theme] .dlc-bnode.is-code pre{color:var(--dlc-board-body)}
body[data-ds-dark-theme] .dlc-streamCaret{background:var(--dlc-accent-fill)}

/* Hand-drawn marks: warm gold ink, and a low-luminance highlight so the
   sentence stays readable (a bright yellow band would wash out light text). */
body[data-ds-dark-theme] .dlc-inkMark.is-underline{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 12' preserveAspectRatio='none'%3E%3Cpath d='M2 7 C 20 3 34 10 52 6 S 88 9 118 5' fill='none' stroke='%23d8b878' stroke-width='2.6' stroke-linecap='round'/%3E%3C/svg%3E")}
body[data-ds-dark-theme] .dlc-inkMark.is-circle{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 44' preserveAspectRatio='none'%3E%3Cpath d='M17 7 C 39 1 92 2 110 12 C 121 21 105 35 74 39 C 42 43 9 38 4 25 C 1 17 6 10 17 7 Z' fill='none' stroke='%23d8b878' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")}
body[data-ds-dark-theme] .dlc-inkMark.is-highlight{background-image:linear-gradient(180deg,rgba(216,182,120,0) 10%,rgba(216,182,120,.22) 10%,rgba(216,182,120,.22) 90%,rgba(216,182,120,0) 90%)}

/* Whiteboard reading + practice states */
body[data-ds-dark-theme] .dlc-bnode.is-title h3{color:var(--dlc-ink)}
body[data-ds-dark-theme] .dlc-bnode.is-title{background:transparent}
body[data-ds-dark-theme] .dlc-bnodeKicker{color:var(--dlc-subtle-ink)}
body[data-ds-dark-theme] .dlc-bnodeBullet{color:var(--dlc-muted)}
body[data-ds-dark-theme] .dlc-bnodeDot{background:var(--dlc-accent-fill);box-shadow:0 0 0 4px rgba(143,199,177,.1)}
body[data-ds-dark-theme] .dlc-bnode.is-writing{border-color:var(--dlc-accent-edge-strong)}
body[data-ds-dark-theme] .dlc-bnode.is-check .dlc-stepText{color:var(--dlc-board-body)}
body[data-ds-dark-theme] .dlc-bnode.is-step.is-speaking{background:linear-gradient(90deg,rgba(143,199,177,.12),rgba(143,199,177,0) 72%)}
body[data-ds-dark-theme] .dlc-bnode.is-step.is-speaking .dlc-stepTick{background:var(--dlc-accent-fill);box-shadow:0 0 0 3px rgba(143,199,177,.14)}
body[data-ds-dark-theme] .dlc-stepTick{background:var(--dlc-board-fig-border)}
body[data-ds-dark-theme] .dlc-bnode.is-question .dlc-stepTick,
body[data-ds-dark-theme] .dlc-bnode.is-check .dlc-stepTick{background:var(--dlc-amber)}
body[data-ds-dark-theme] .dlc-practiceMark{color:var(--dlc-amber-ink)}
body[data-ds-dark-theme] .dlc-practiceMark small{color:var(--dlc-subtle-ink)}
body[data-ds-dark-theme] .dlc-practiceChoice{color:var(--dlc-board-body)}
body[data-ds-dark-theme] .dlc-practiceLetter{border-color:var(--dlc-board-choice-border);color:var(--dlc-muted)}
body[data-ds-dark-theme] .dlc-practiceChoice.is-chosen .dlc-practiceLetter{border-color:var(--dlc-accent-fill);color:var(--dlc-accent);background:var(--dlc-accent-soft)}
body[data-ds-dark-theme] .dlc-practiceChoice.is-correct .dlc-practiceLetter{border-color:var(--dlc-accent-fill);background:var(--dlc-accent-soft);color:var(--dlc-accent)}
body[data-ds-dark-theme] .dlc-practiceChoice.is-correct .dlc-practiceOptionText{color:var(--dlc-accent)}
body[data-ds-dark-theme] .dlc-practiceChoice.is-wrong .dlc-practiceLetter{border-color:var(--dlc-danger);background:var(--dlc-danger-bg);color:var(--dlc-danger)}
body[data-ds-dark-theme] .dlc-practiceChoice.is-wrong .dlc-practiceOptionText{color:var(--dlc-danger)}
body[data-ds-dark-theme] .dlc-practiceReply{border-top-color:var(--dlc-border)}
body[data-ds-dark-theme] .dlc-practiceReply strong{color:var(--dlc-muted)}
body[data-ds-dark-theme] .dlc-practiceReply strong.is-correct{color:var(--dlc-accent)}
body[data-ds-dark-theme] .dlc-practiceReply strong.is-wrong{color:var(--dlc-danger)}
body[data-ds-dark-theme] .dlc-practiceReply strong.is-skipped{color:var(--dlc-amber-ink)}

/* Dock and overlay copy */
body[data-ds-dark-theme] .dlc-dockText p,
body[data-ds-dark-theme] .dlc-dockMeta{color:var(--dlc-muted)}
body[data-ds-dark-theme] .dlc-dockText p.dlc-caption.is-speaking{color:var(--dlc-ink)}
body[data-ds-dark-theme] .dlc-voicePill{background:var(--dlc-bg-surface);border-color:var(--dlc-border);color:var(--dlc-muted)}
body[data-ds-dark-theme] .dlc-voicePill:hover{background:var(--dlc-bg-subtle);color:var(--dlc-ink)}
body[data-ds-dark-theme] .dlc-boardZoom.is-manual{border-color:var(--dlc-accent-edge)}
body[data-ds-dark-theme] .dlc-outlineItem.is-current .dlc-outlineState{color:var(--dlc-accent)}
body[data-ds-dark-theme] .dlc-askCode{background:var(--dlc-bg-subtle);border-color:var(--dlc-border)}
body[data-ds-dark-theme] .dlc-askCode span{border-bottom-color:var(--dlc-border);color:var(--dlc-subtle-ink)}
body[data-ds-dark-theme] .dlc-askBullets li:before{background:var(--dlc-accent-fill)}
body[data-ds-dark-theme] .dlc-askHistory{background:var(--dlc-bg-subtle);border-bottom-color:var(--dlc-border)}
body[data-ds-dark-theme] .dlc-askHistoryItem{border-top-color:var(--dlc-border)}

/* Night paper — page-specific legacy rules. These predate the semantic
   token layer and win by specificity (or were never re-declared), so remap
   the remaining light literals on the pages that use them. */
body[data-ds-dark-theme] .dlc-inlineLink:hover{color:var(--dlc-accent-hover)}

/* Knowledge map */
body[data-ds-dark-theme] .dlc-mapPage .dlc-mapStageHead{border-bottom-color:var(--dlc-border)}
body[data-ds-dark-theme] .dlc-mapPage .dlc-mapBaseline p{color:var(--dlc-muted)}
body[data-ds-dark-theme] .dlc-mapPage .dlc-baselineTags span{background:var(--dlc-bg-subtle);color:var(--dlc-muted)}
body[data-ds-dark-theme] .dlc-mapPage .dlc-mapLesson.is-todo{background:var(--dlc-map-lesson-bg)}
body[data-ds-dark-theme] .dlc-mapPage .dlc-mapLessonHead:hover{background:var(--dlc-bg-subtle)}
body[data-ds-dark-theme] .dlc-mapPage .dlc-mapPoints:before{background:var(--dlc-border)}
body[data-ds-dark-theme] .dlc-mapPage .dlc-mapPoint:hover{background:var(--dlc-bg-subtle)}
body[data-ds-dark-theme] .dlc-mapPage .dlc-mapPoint.is-selected{background:var(--dlc-accent-soft);color:var(--dlc-ink)}
body[data-ds-dark-theme] .dlc-mapPage .dlc-pointDot{border-color:var(--dlc-todo-border);background:var(--dlc-bg-surface);color:var(--dlc-muted)}
body[data-ds-dark-theme] .dlc-mapPage .dlc-mapPoint.is-learned .dlc-pointDot{border-color:var(--dlc-learned-border);background:var(--dlc-learned-bg);color:var(--dlc-accent)}
body[data-ds-dark-theme] .dlc-mapPage .dlc-mapPoint.is-verified .dlc-pointDot{border-color:var(--dlc-accent-fill);background:var(--dlc-accent-fill);color:var(--dlc-on-accent)}
body[data-ds-dark-theme] .dlc-mapPage .dlc-mapFilterBtn{border-color:var(--dlc-border-strong);background:var(--dlc-bg-subtle);color:var(--dlc-ink)}
body[data-ds-dark-theme] .dlc-mapPage .dlc-mapFilterBtn:hover{border-color:var(--dlc-accent);background:var(--dlc-bg-surface)}
body[data-ds-dark-theme] .dlc-mapPage .dlc-mapFilterBtn.is-active{border-color:var(--dlc-accent-fill);background:var(--dlc-accent-fill);color:var(--dlc-on-accent)}
body[data-ds-dark-theme] .dlc-mapPage .dlc-mapFilterEmpty{background:var(--dlc-bg-surface)}
body[data-ds-dark-theme] .dlc-mapPage .dlc-mapReview{background:var(--dlc-bg-subtle)}
body[data-ds-dark-theme] .dlc-mapPage .dlc-mapBadge{background:var(--dlc-accent-soft);color:var(--dlc-accent)}
body[data-ds-dark-theme] .dlc-mapPage .dlc-mapBadge.is-learned,
body[data-ds-dark-theme] .dlc-mapPage .dlc-mapBadge.is-done{background:var(--dlc-learned-bg);color:var(--dlc-accent)}
body[data-ds-dark-theme] .dlc-mapPage .dlc-mapBadge.is-verified{background:var(--dlc-accent-fill);color:var(--dlc-on-accent)}
body[data-ds-dark-theme] .dlc-mapPage .dlc-mapEvidence{background:var(--dlc-bg-subtle)}
body[data-ds-dark-theme] .dlc-mapPage .dlc-mapGo{border-color:var(--dlc-accent-fill);background:var(--dlc-bg-surface);color:var(--dlc-accent)}
body[data-ds-dark-theme] .dlc-mapPage .dlc-mapGo:hover{background:var(--dlc-accent-fill);color:var(--dlc-on-accent)}
body[data-ds-dark-theme] .dlc-mapPage .dlc-mapNote{border-color:var(--dlc-amber-border)}

/* Learning plan */
body[data-ds-dark-theme] .dlc-planPhase h3{color:var(--dlc-ink)}
body[data-ds-dark-theme] .dlc-planPhase.is-done h3{color:var(--dlc-muted)}
body[data-ds-dark-theme] .dlc-phaseTop i{border-color:var(--dlc-border-strong)}
body[data-ds-dark-theme] .dlc-planPhase.is-current .dlc-phaseTop i{border-color:var(--dlc-accent-fill);background:var(--dlc-accent-fill);color:var(--dlc-on-accent)}
body[data-ds-dark-theme] .dlc-planPhase.is-done .dlc-phaseTop i{border-color:var(--dlc-border);background:var(--dlc-accent-soft)}
body[data-ds-dark-theme] .dlc-nextCopy h3{color:var(--dlc-ink)}
body[data-ds-dark-theme] .dlc-nextTag.is-current{color:var(--dlc-on-accent)}
body[data-ds-dark-theme] .dlc-otherRoute{color:var(--dlc-ink);border-color:var(--dlc-amber-border)}
body[data-ds-dark-theme] .dlc-otherRoute .dlc-sectionHeading h2{color:var(--dlc-amber-ink)}
body[data-ds-dark-theme] .dlc-otherRoute .dlc-sectionHeading>span{color:var(--dlc-muted)}
body[data-ds-dark-theme] .dlc-otherRhythm strong{color:var(--dlc-amber-ink)}
body[data-ds-dark-theme] .dlc-otherRoute>p{color:var(--dlc-muted)}
body[data-ds-dark-theme] .dlc-otherTopics{border-top-color:var(--dlc-amber-border)}
body[data-ds-dark-theme] .dlc-otherTopic{border-bottom-color:var(--dlc-amber-border)}
body[data-ds-dark-theme] .dlc-otherTopic>div{color:var(--dlc-muted)}
body[data-ds-dark-theme] .dlc-otherTopic i{background:var(--dlc-amber)}
body[data-ds-dark-theme] .dlc-otherTopic>span{color:var(--dlc-muted)}
body[data-ds-dark-theme] .dlc-otherRoute .dlc-inlineLink{text-decoration-color:var(--dlc-amber-border)}

/* Notes, review and mistakes */
body[data-ds-dark-theme] .dlc-reviewGap{background:var(--dlc-bg-subtle)}
body[data-ds-dark-theme] .dlc-reviewAnchor{background:var(--dlc-amber-bg)}
body[data-ds-dark-theme] .dlc-reviewGap p,
body[data-ds-dark-theme] .dlc-reviewAnchor p{color:var(--dlc-muted)}
body[data-ds-dark-theme] .dlc-reviewAnchor small{color:var(--dlc-amber-ink)}
body[data-ds-dark-theme] .dlc-reviewGroupHead span{background:var(--dlc-bg-subtle)}
body[data-ds-dark-theme] .dlc-reviewGapCard{background:var(--dlc-bg-subtle)}
body[data-ds-dark-theme] .dlc-reviewAnchorCard{background:var(--dlc-amber-bg)}
body[data-ds-dark-theme] .dlc-reviewGapCard p,
body[data-ds-dark-theme] .dlc-reviewAnchorCard p{color:var(--dlc-ink)}
body[data-ds-dark-theme] .dlc-recordHint p,
body[data-ds-dark-theme] .dlc-mistake p,
body[data-ds-dark-theme] .dlc-journalEntry p{color:var(--dlc-muted)}
body[data-ds-dark-theme] .dlc-mistake code,
body[data-ds-dark-theme] .dlc-journalEntry code{background:var(--dlc-bg-subtle);color:var(--dlc-accent)}
body[data-ds-dark-theme] .dlc-entryMeta>span{border-color:var(--dlc-amber-border)}
body[data-ds-dark-theme] .dlc-reviewMeta{border-left-color:var(--dlc-border)}
body[data-ds-dark-theme] .dlc-reviewMasteryTrack{background:var(--dlc-border)}
body[data-ds-dark-theme] .dlc-reviewDue{border-color:var(--dlc-border);background:var(--dlc-bg-subtle);color:var(--dlc-muted)}

/* Board workspace: a persistent contents rail and the whole-page overview */
.dlc-boardStage{position:relative;display:flex;flex:1;min-width:0;min-height:0}
.dlc-boardStage>.dlc-boardViewport{min-width:0}
.dlc-boardStage .dlc-outline.dlc-boardRail{position:relative;inset:auto;z-index:3;flex:0 0 clamp(196px,17vw,232px);align-self:stretch;width:clamp(196px,17vw,232px);max-height:none;border:0;border-right:1px solid var(--dlc-border);border-radius:0;background:var(--dlc-board-bg);box-shadow:none;animation:none}
.dlc-boardStage .dlc-outline.dlc-boardRail .dlc-outlineHead{flex:none;padding:15px 14px 12px;border-bottom-color:var(--dlc-border);color:var(--dlc-ink)}
.dlc-boardRailCount{font-size:11.5px;font-weight:550;font-variant-numeric:tabular-nums;color:var(--dlc-muted)}
.dlc-boardStage .dlc-outline.dlc-boardRail .dlc-outlineList{flex:1;min-height:0;padding:10px 10px 14px;gap:4px}
.dlc-boardStage .dlc-outline.dlc-boardRail .dlc-outlineItem{grid-template-columns:24px minmax(0,1fr) auto;grid-template-areas:"num title state" "num tags tags";row-gap:5px;column-gap:8px;align-items:start;padding:9px 8px;border-radius:10px;color:var(--dlc-ink);font-size:12.5px;line-height:18px}
.dlc-boardStage .dlc-outline.dlc-boardRail .dlc-outlineItem:hover{background:var(--dlc-bg-subtle)}
.dlc-boardStage .dlc-outline.dlc-boardRail .dlc-outlineItem.is-current{background:var(--dlc-accent-soft);color:var(--dlc-accent)}
.dlc-boardStage .dlc-outline.dlc-boardRail .dlc-outlineItem.is-done{color:var(--dlc-muted)}
.dlc-boardStage .dlc-outline.dlc-boardRail .dlc-outlineNum{grid-area:num;padding-top:1px;color:var(--dlc-muted)}
.dlc-boardStage .dlc-outline.dlc-boardRail .dlc-outlineTitle{grid-area:title;overflow:hidden;text-overflow:ellipsis;white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}
.dlc-boardStage .dlc-outline.dlc-boardRail .dlc-outlineState{grid-area:state;font-size:10.5px;white-space:nowrap;color:var(--dlc-muted)}
.dlc-boardStage .dlc-outline.dlc-boardRail .dlc-outlineItem.is-current .dlc-outlineState{color:var(--dlc-accent)}
.dlc-outlineTags{grid-area:tags;display:flex;flex-wrap:wrap;gap:4px}
.dlc-outlineTag{display:inline-flex;align-items:center;padding:0 6px;border:1px solid var(--dlc-border);border-radius:999px;background:var(--dlc-bg-subtle);color:var(--dlc-muted);font-size:10px;font-weight:500;line-height:16px}
.dlc-outlineTag.is-code{background:var(--dlc-accent-soft);border-color:var(--dlc-accent-edge);color:var(--dlc-accent)}
.dlc-outlineTag.is-figure,.dlc-outlineTag.is-practice{background:var(--dlc-amber-bg);border-color:var(--dlc-amber-border);color:var(--dlc-amber-ink)}
.dlc-boardZoom button.dlc-zoomOverview{width:auto;padding:0 8px;display:inline-flex;align-items:center;gap:4px;font-size:11.5px;font-weight:550}
.dlc-boardZoom button.dlc-zoomOverview.is-active{background:var(--dlc-accent-soft);color:var(--dlc-accent)}
.dlc-boardViewport.is-overview .dlc-bnode.is-practice{pointer-events:none}
@container dlcpanel (max-width:820px){
  .dlc-boardStage .dlc-outline.dlc-boardRail{position:absolute;left:0;top:0;bottom:0;z-index:30;width:min(270px,72%);box-shadow:var(--dlc-shadow-soft)}
}

/* CODE card: syntax colours live in the theme tokens; the copy action sits on
   the header's own 15px line so the card's geometric height does not move. */
.dlc-bnodeCodeMeta{display:flex;align-items:center;gap:8px;flex:none;min-width:0}
.dlc-codeCopy{display:inline-flex;align-items:center;justify-content:center;gap:4px;flex:none;min-width:54px;height:15px;padding:0 4px;border:1px solid transparent;border-radius:5px;background:transparent;color:var(--dlc-subtle-ink);font:inherit;font-size:9.5px;line-height:1;letter-spacing:.02em;white-space:nowrap;cursor:pointer}
.dlc-codeCopy:hover{color:var(--dlc-ink);background:var(--dlc-accent-wash-soft);border-color:var(--dlc-border)}
.dlc-codeCopy:focus-visible{outline:2px solid var(--dlc-focus-ring);outline-offset:1px}
.dlc-codeCopy.is-copied{color:var(--dlc-accent)}
.dlc-codeCopy.is-failed{color:var(--dlc-danger)}
.dlc-codeCopy .dlc-icon{flex:none}

/* Source materials: a lecture-scoped drawer, not a fifth top-level tab. */
@keyframes dlc-drawerIn{from{transform:translateX(26px);opacity:.55}to{transform:none;opacity:1}}
.dlc-materialBackdrop{position:absolute;inset:0;z-index:36;display:flex;justify-content:flex-end;background:var(--dlc-overlay-bg);backdrop-filter:blur(3px);animation:dlc-popIn .16s ease-out}
.dlc-materialDrawer{display:flex;flex-direction:column;width:min(540px,100%);height:100%;min-height:0;border-left:1px solid var(--dlc-border);background:var(--dlc-bg-surface);box-shadow:var(--dlc-shadow-soft);overflow:hidden;animation:dlc-drawerIn .2s ease-out}
.dlc-materialDrawerHead{flex:none;display:flex;align-items:flex-start;justify-content:space-between;gap:14px;padding:20px 20px 15px;border-bottom:1px solid var(--dlc-border);background:linear-gradient(135deg,var(--dlc-accent-soft),transparent 75%)}
.dlc-materialKicker{display:block;color:var(--dlc-accent);font-size:10px;font-weight:650;line-height:15px;letter-spacing:.12em;text-transform:uppercase}
.dlc-materialDrawerHead h2{margin:4px 0 6px;font-size:20px;line-height:26px;font-weight:650;letter-spacing:-.01em;color:var(--dlc-ink)}
.dlc-materialDrawerHead p{margin:0;max-width:410px;font-size:12.5px;line-height:19px;color:var(--dlc-muted)}
.dlc-materialDrawerBody{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:11px;padding:16px 18px 20px}
.dlc-materialUploadRow{display:flex;flex-wrap:wrap;align-items:center;gap:8px 11px}
.dlc-materialUploadBtn{flex:none;min-height:36px;padding:0 13px}
.dlc-materialFile{display:none!important}
.dlc-materialUploadHint{margin:0;flex:1 1 170px;font-size:11.5px;line-height:17px;color:var(--dlc-subtle-ink)}
.dlc-materialSelectHint{margin:0;font-size:12px;line-height:18px;color:var(--dlc-muted)}
.dlc-materialLoading{display:flex;align-items:center;justify-content:center;gap:8px;padding:26px 12px;font-size:12px;color:var(--dlc-muted)}
.dlc-materialEmpty{display:flex;flex-direction:column;align-items:center;gap:9px;padding:28px 18px;border:1px dashed var(--dlc-border-strong);border-radius:14px;background:var(--dlc-bg-subtle);color:var(--dlc-muted);text-align:center}
.dlc-materialEmpty p{margin:0;font-size:12.5px;line-height:19px}
.dlc-materialItem{display:flex;flex-direction:column;gap:10px;padding:12px 12px 11px;border:1px solid var(--dlc-border);border-radius:14px;background:var(--dlc-bg-subtle);min-width:0}
.dlc-materialItem.is-selected{border-color:var(--dlc-accent-edge);background:var(--dlc-accent-wash-soft)}
.dlc-materialItem.is-inactive{opacity:.76}
.dlc-materialItemHead{display:flex;align-items:flex-start;gap:9px;min-width:0}
.dlc-materialCheck{display:flex;align-items:flex-start;padding-top:1px;flex:none;cursor:pointer}
.dlc-materialCheck input{width:16px;height:16px;accent-color:var(--dlc-accent);cursor:pointer}
.dlc-materialItemText{flex:1;min-width:0}
.dlc-materialItemText strong{display:block;font-size:13px;line-height:19px;font-weight:600;color:var(--dlc-ink);overflow-wrap:anywhere}
.dlc-materialMeta{display:block;margin-top:2px;font-size:11.5px;line-height:17px;color:var(--dlc-muted)}
.dlc-materialWarning{display:block;margin-top:4px;font-size:11.5px;line-height:17px;color:var(--dlc-amber-ink)}
.dlc-materialDelete{flex:none;height:26px;padding:0 7px;border:0;border-radius:7px;background:transparent;color:var(--dlc-danger);font-size:11.5px;font-weight:500;white-space:nowrap}
.dlc-materialDelete:hover:not(:disabled){background:var(--dlc-danger-bg)}
.dlc-materialRange{display:flex;flex-direction:column;gap:8px;padding-top:10px;border-top:1px solid var(--dlc-border)}
.dlc-materialRangeFields{display:flex;align-items:flex-end;gap:8px;flex-wrap:wrap}
.dlc-materialField{display:flex;flex-direction:column;gap:4px;flex:1;min-width:74px;font-size:11.5px;line-height:16px;color:var(--dlc-muted)}
.dlc-materialFieldWide{width:100%}
.dlc-materialField input,.dlc-materialField select{width:100%;height:34px;min-width:0;border:1px solid var(--dlc-border-strong);border-radius:8px;background:var(--dlc-bg-surface);color:var(--dlc-ink);font:inherit;font-size:12.5px;line-height:32px;padding:0 9px;outline:none}
.dlc-materialField input:focus,.dlc-materialField select:focus{border-color:var(--dlc-accent);box-shadow:var(--dlc-focus-glow)}
.dlc-materialRangeDash{padding-bottom:8px;color:var(--dlc-subtle-ink);font-size:12px}
.dlc-materialRangeHint{margin:0;font-size:11.5px;line-height:17px;color:var(--dlc-subtle-ink)}
.dlc-materialRangeHint.is-error{color:var(--dlc-danger)}
.dlc-materialRangeHint.is-warning{color:var(--dlc-amber-ink)}
.dlc-materialError,.dlc-materialNotice{margin:0;padding:9px 11px;border:1px solid var(--dlc-danger-border);border-radius:10px;background:var(--dlc-danger-bg);color:var(--dlc-danger);font-size:12px;line-height:18px;overflow-wrap:anywhere}
.dlc-materialNotice{border-color:var(--dlc-accent-edge);background:var(--dlc-accent-soft);color:var(--dlc-accent-hover)}
.dlc-materialManageHint{margin:0;font-size:11.5px;line-height:17px;color:var(--dlc-subtle-ink)}
.dlc-materialDrawerFoot{flex:none;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:9px 14px;padding:12px 18px;border-top:1px solid var(--dlc-border);background:var(--dlc-bg-subtle)}
.dlc-materialFootCount{font-size:11.5px;line-height:17px;color:var(--dlc-muted)}
.dlc-materialFootActions{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;margin-left:auto}

/* In-class source panel shared by web citations and material citations. */
.dlc-materialSources{position:absolute;right:20px;bottom:96px;z-index:15;display:flex;flex-direction:column;width:min(430px,calc(100% - 40px));max-height:calc(100% - 130px);border:1px solid var(--dlc-border);border-radius:20px;background:var(--dlc-bg-surface);box-shadow:var(--dlc-shadow-soft);overflow:hidden;animation:dlc-popIn .2s ease-out}
.dlc-materialSourcesHead{flex:none;display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:16px 18px 13px;border-bottom:1px solid var(--dlc-border);background:linear-gradient(135deg,var(--dlc-accent-soft),transparent 75%)}
.dlc-materialSourcesHead h3{margin:3px 0 0;font-size:16px;line-height:22px;font-weight:600;color:var(--dlc-ink)}
.dlc-materialSourcesBody{display:flex;flex-direction:column;gap:10px;min-height:0;overflow-y:auto;padding:15px 16px 18px}
.dlc-materialSourcesSummary{margin:0;font-size:11.5px;line-height:17px;color:var(--dlc-muted)}
.dlc-citation{display:flex;flex-direction:column;gap:6px;padding:12px 13px;border:1px solid var(--dlc-border);border-left:3px solid var(--dlc-border-strong);border-radius:11px;background:var(--dlc-bg-subtle)}
.dlc-citation.is-verified{border-left-color:var(--dlc-accent)}
.dlc-citation.is-stale{border-left-color:var(--dlc-amber-border)}
.dlc-citation.is-missing,.dlc-citation.is-invalid{border-left-color:var(--dlc-danger)}
.dlc-citation.is-web{border-left-color:var(--dlc-accent-edge)}
.dlc-citationHead{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;min-width:0}
.dlc-citationHead strong{flex:1;min-width:0;font-size:12.5px;line-height:18px;font-weight:600;color:var(--dlc-ink);overflow-wrap:anywhere}
.dlc-citationStatus{flex:none;padding:1px 7px;border:1px solid var(--dlc-border);border-radius:999px;background:var(--dlc-bg-surface);color:var(--dlc-muted);font-size:10.5px;line-height:17px;white-space:nowrap}
.dlc-citationStatus.is-verified{border-color:var(--dlc-accent-edge);background:var(--dlc-accent-soft);color:var(--dlc-accent)}
.dlc-citationStatus.is-stale{border-color:var(--dlc-amber-border);background:var(--dlc-amber-bg);color:var(--dlc-amber-ink)}
.dlc-citationStatus.is-missing,.dlc-citationStatus.is-invalid{border-color:var(--dlc-danger-border);background:var(--dlc-danger-bg);color:var(--dlc-danger)}
.dlc-citationWhere{margin:0;font-size:11.5px;line-height:17px;color:var(--dlc-muted);overflow-wrap:anywhere}
.dlc-citationQuote{margin:0;padding:8px 10px;border-left:2px solid var(--dlc-accent-edge);border-radius:0 8px 8px 0;background:var(--dlc-bg-surface);font-size:12.5px;line-height:19px;color:var(--dlc-ink);white-space:pre-wrap;overflow-wrap:anywhere}
.dlc-citationReason{margin:0;font-size:11.5px;line-height:17px;color:var(--dlc-danger)}
.dlc-citationLink{font-size:12px;line-height:18px;color:var(--dlc-accent);text-decoration:underline;text-decoration-color:var(--dlc-link-underline);text-underline-offset:2px;overflow-wrap:anywhere}
.dlc-citationLink:hover{color:var(--dlc-accent-hover)}

@media(max-width:640px){
  .dlc-materialBackdrop{backdrop-filter:none}
  .dlc-materialDrawer{width:100%;border-left:0}
  .dlc-materialDrawerHead{padding:16px 15px 13px}
  .dlc-materialDrawerHead h2{font-size:18px;line-height:24px}
  .dlc-materialDrawerBody{padding:13px 14px 18px}
  .dlc-materialDrawerFoot{padding:11px 14px}
  .dlc-materialFootActions{width:100%}
  .dlc-materialFootActions .dlc-button{flex:1}
  .dlc-materialSources{left:12px;right:12px;bottom:86px;width:auto;max-height:calc(100% - 112px)}
}

/* Speech style is a multi-line field: same surface as the other settings inputs. */
.dlc-settingsForm textarea{min-height:84px;padding:10px 13px;border:1px solid var(--dlc-border);border-radius:10px;background:var(--dlc-bg-subtle);color:var(--dlc-ink);font-family:inherit;font-size:13px;line-height:1.55;resize:vertical;outline:none}
.dlc-settingsForm textarea::placeholder{color:var(--dlc-muted)}
.dlc-settingsForm textarea:focus{background:var(--dlc-bg-surface);border-color:var(--dlc-accent);box-shadow:var(--dlc-focus-glow)}

/* ==========================================================================
   Calm Paper Studio v2.0 — Multi-Palette (Oatmeal / Sage / Slate)
   Light & Night Eye-Care + Upward-Expanding Rate Capsule + Flexible Workspace
   ========================================================================== */

/* Palette 1 (Default): Editorial Oatmeal — 书卷燕麦 */
.dlc-panel[data-dlc-palette="oatmeal"],
.dlc-settingsPage[data-dlc-palette="oatmeal"]{
  --dlc-bg-page:#f5f1ea;
  --dlc-bg-surface:#fdfbf7;
  --dlc-bg:#fdfbf7;
  --dlc-surface-2:#f8f4ec;
  --dlc-bg-subtle:#ede7dc;
  --dlc-border:rgba(46,38,32,.09);
  --dlc-border-strong:rgba(46,38,32,.16);
  --dlc-line:#e2dad0;
  --dlc-ink:#2b2520;
  --dlc-muted:#62584f;
  --dlc-subtle-ink:#8e8378;
  --dlc-green:#9a5b3e;
  --dlc-accent:#9a5b3e;
  --dlc-accent-hover:#7f4930;
  --dlc-accent-fill:#9a5b3e;
  --dlc-accent-fill-hover:#7f4930;
  --dlc-on-accent:#fdfbf7;
  --dlc-accent-soft:#f4e9e1;
  --dlc-accent-pressed:#ecddd2;
  --dlc-accent-edge:rgba(154,91,62,.26);
  --dlc-accent-edge-strong:rgba(154,91,62,.38);
  --dlc-accent-edge-soft:rgba(154,91,62,.18);
  --dlc-accent-wash:rgba(154,91,62,.055);
  --dlc-accent-wash-soft:rgba(154,91,62,.045);
  --dlc-accent-wash-strong:rgba(154,91,62,.09);
  --dlc-focus-ring:rgba(154,91,62,.38);
  --dlc-focus-glow:rgba(154,91,62,.12);
  --dlc-link-underline:rgba(154,91,62,.35);
  --dlc-primary-shadow:0 2px 10px rgba(154,91,62,.22);
  --dlc-primary-shadow-hover:0 4px 16px rgba(154,91,62,.3);
  --dlc-ring-track:#e6dfd3;
  --dlc-green-2:#efe2d8;
  --dlc-green-3:#f4ebe3;
  --dlc-lime:#f0d7b4;
  --dlc-topbar-bg:rgba(245,241,234,.88);
  --dlc-hero-start:#f7eee6;
  --dlc-hero-end:#f9f4ea;
  --dlc-hero-ink:#5c5147;
  --dlc-point-track:rgba(154,91,62,.16);
  --dlc-review-end:#faf6ef;
  --dlc-review-order:#b7aba0;
  --dlc-review-em-border:#e6d5c8;
  --dlc-mark-border:#d8c4b4;
  --dlc-map-baseline-border:#dfcec0;
  --dlc-map-lesson-bg:#f8f4ec;
  --dlc-map-lesson-border:#ebe3d8;
  --dlc-map-point-ink:#534940;
  --dlc-record-border:#e2cfc1;
  --dlc-learned-border:#c49074;
  --dlc-learned-bg:#f6ece4;
  --dlc-todo-border:#cfc5b9;
  --dlc-route-hover-border:#caa28a;
  --dlc-route-current-bg:rgba(154,91,62,.06);
  --dlc-progress-done:#c79b83;
  --dlc-progress-end:#b57556;
  --dlc-principle-bg:linear-gradient(155deg,#4b382d 0%,#382920 100%);
  --dlc-ask-answer-start:#f7efe7;
  --dlc-board-bg:#fbf9f4;
  --dlc-board-head-bg:rgba(251,249,244,.9);
  --dlc-board-grid:rgba(154,91,62,.11);
  --dlc-board-wire:rgba(154,91,62,.26);
  --dlc-board-arrow:rgba(154,91,62,.4);
  --dlc-board-rule:rgba(154,91,62,.15);
  --dlc-board-rule-strong:rgba(154,91,62,.42);
  --dlc-board-region-stroke:rgba(154,91,62,.22);
  --dlc-board-fig-fill:rgba(244,239,230,.72);
  --dlc-board-fig-face:#fdfbf7;
  --dlc-board-fig-border:#dfd4c6;
  --dlc-board-body:#3d352e;
  --dlc-board-code-border:rgba(220,208,194,.8);
  --dlc-board-step-active:linear-gradient(90deg,rgba(154,91,62,.075),rgba(154,91,62,0) 76%);
  --dlc-board-choice-bg:rgba(253,251,247,.78);
  --dlc-board-choice-border:#e8ded2;
  --dlc-board-choice-hover:#d6b7a4;
  --dlc-float-bg:rgba(253,251,247,.93);
  --dlc-dock-fade:rgba(245,241,234,.86);
  --dlc-dock-bg:rgba(253,251,247,.94);
  --dlc-dock-ask-border:#dcc5b5;
  --dlc-overlay-bg:rgba(245,241,234,.74);
  --dlc-shadow-card:0 1px 2px rgba(46,38,32,.03),0 8px 24px rgba(46,38,32,.035);
  --dlc-shadow-card-hover:0 2px 6px rgba(46,38,32,.045),0 14px 32px rgba(46,38,32,.065);
  --dlc-shadow-soft:0 4px 12px rgba(46,38,32,.05),0 20px 44px rgba(46,38,32,.11);
}

body[data-ds-dark-theme] .dlc-panel[data-dlc-palette="oatmeal"],
body[data-ds-dark-theme] .dlc-settingsPage[data-dlc-palette="oatmeal"]{
  --dlc-bg-page:#171412;
  --dlc-bg-surface:#211d1a;
  --dlc-bg:#1b1714;
  --dlc-surface-2:#27221e;
  --dlc-bg-subtle:#2e2823;
  --dlc-border:rgba(240,228,218,.085);
  --dlc-border-strong:rgba(240,228,218,.16);
  --dlc-line:#37302a;
  --dlc-ink:#eee8e2;
  --dlc-muted:#b6aaa0;
  --dlc-subtle-ink:#8c8076;
  --dlc-green:#dfa07c;
  --dlc-accent:#dfa07c;
  --dlc-accent-hover:#ebb799;
  --dlc-accent-fill:#d6946f;
  --dlc-accent-fill-hover:#e3a784;
  --dlc-on-accent:#1d1510;
  --dlc-accent-soft:rgba(214,148,111,.14);
  --dlc-accent-pressed:rgba(214,148,111,.22);
  --dlc-accent-edge:rgba(214,148,111,.3);
  --dlc-accent-edge-strong:rgba(214,148,111,.44);
  --dlc-accent-edge-soft:rgba(214,148,111,.22);
  --dlc-accent-wash:rgba(216,154,118,.08);
  --dlc-accent-wash-soft:rgba(216,154,118,.055);
  --dlc-accent-wash-strong:rgba(216,154,118,.13);
  --dlc-focus-ring:rgba(223,160,124,.5);
  --dlc-focus-glow:rgba(223,160,124,.15);
  --dlc-link-underline:rgba(223,160,124,.38);
  --dlc-primary-shadow:0 2px 10px rgba(0,0,0,.32);
  --dlc-primary-shadow-hover:0 4px 16px rgba(0,0,0,.42);
  --dlc-ring-track:#38312b;
  --dlc-green-2:#31261f;
  --dlc-green-3:#29201a;
  --dlc-lime:#edd6b3;
  --dlc-topbar-bg:rgba(23,20,18,.88);
  --dlc-hero-start:#2a221d;
  --dlc-hero-end:#241e19;
  --dlc-hero-ink:#c4b8ae;
  --dlc-point-track:rgba(214,148,111,.18);
  --dlc-review-end:#24201c;
  --dlc-review-order:#7b6f66;
  --dlc-review-em-border:#4b3d33;
  --dlc-mark-border:#564236;
  --dlc-map-baseline-border:#4b3c32;
  --dlc-map-lesson-bg:#25201c;
  --dlc-map-lesson-border:#352e28;
  --dlc-map-point-ink:#cec3b9;
  --dlc-record-border:#4c3b30;
  --dlc-learned-border:#8e644c;
  --dlc-learned-bg:#33251d;
  --dlc-todo-border:#4b423b;
  --dlc-route-hover-border:#6a5141;
  --dlc-route-current-bg:rgba(214,148,111,.1);
  --dlc-progress-done:#87624d;
  --dlc-progress-end:#c48866;
  --dlc-principle-bg:linear-gradient(155deg,#35271f 0%,#281d17 100%);
  --dlc-ask-answer-start:#2d231d;
  --dlc-board-bg:#151210;
  --dlc-board-head-bg:rgba(21,18,16,.88);
  --dlc-board-grid:rgba(214,148,111,.11);
  --dlc-board-wire:rgba(214,148,111,.28);
  --dlc-board-arrow:rgba(214,148,111,.42);
  --dlc-board-rule:rgba(214,148,111,.16);
  --dlc-board-rule-strong:rgba(214,148,111,.42);
  --dlc-board-region-stroke:rgba(214,148,111,.22);
  --dlc-board-fig-fill:rgba(214,148,111,.07);
  --dlc-board-fig-face:#221d19;
  --dlc-board-fig-border:#473c35;
  --dlc-board-body:#e7dfd8;
  --dlc-board-code-border:rgba(214,148,111,.18);
  --dlc-board-step-active:linear-gradient(90deg,rgba(214,148,111,.11),rgba(214,148,111,0) 74%);
  --dlc-board-choice-bg:rgba(214,148,111,.05);
  --dlc-board-choice-border:#423831;
  --dlc-board-choice-hover:#6a5243;
  --dlc-float-bg:rgba(33,29,26,.93);
  --dlc-dock-fade:rgba(21,18,16,.86);
  --dlc-dock-bg:rgba(33,29,26,.95);
  --dlc-dock-ask-border:#554135;
  --dlc-overlay-bg:rgba(16,13,11,.76);
}

/* Palette 2: Pine-Smoke Sage — 松烟暖纸 (refines base tokens with hairline clarity) */
.dlc-panel[data-dlc-palette="sage"],
.dlc-settingsPage[data-dlc-palette="sage"]{
  --dlc-bg-page:#f4f1ea;
  --dlc-bg-surface:#fcfbf8;
  --dlc-surface-2:#f7f4ed;
  --dlc-bg-subtle:#ece8df;
  --dlc-border:rgba(38,46,42,.085);
  --dlc-border-strong:rgba(38,46,42,.15);
  --dlc-accent:#2f5d56;
  --dlc-green:#2f5d56;
  --dlc-accent-hover:#244b45;
  --dlc-accent-fill:#2f5d56;
  --dlc-accent-fill-hover:#244b45;
  --dlc-accent-soft:#e6efec;
  --dlc-accent-pressed:#dce8e4;
  --dlc-accent-edge:rgba(47,93,86,.24);
  --dlc-topbar-bg:rgba(244,241,234,.88);
  --dlc-principle-bg:linear-gradient(155deg,#2d5952 0%,#244742 100%);
  --dlc-shadow-card:0 1px 2px rgba(28,36,32,.03),0 8px 24px rgba(28,36,32,.035);
  --dlc-shadow-card-hover:0 2px 6px rgba(28,36,32,.045),0 14px 32px rgba(28,36,32,.065);
  --dlc-shadow-soft:0 4px 12px rgba(28,36,32,.05),0 20px 44px rgba(28,36,32,.11);
}

body[data-ds-dark-theme] .dlc-panel[data-dlc-palette="sage"],
body[data-ds-dark-theme] .dlc-settingsPage[data-dlc-palette="sage"]{
  --dlc-border:rgba(220,235,227,.085);
  --dlc-border-strong:rgba(220,235,227,.16);
  --dlc-accent:#95c9b4;
  --dlc-green:#95c9b4;
  --dlc-accent-fill:#89c1ab;
  --dlc-accent-fill-hover:#a1d2bf;
  --dlc-principle-bg:linear-gradient(155deg,#1d362e 0%,#162923 100%);
}

/* Palette 3: Mist Slate — 晨雾靛青 */
.dlc-panel[data-dlc-palette="slate"],
.dlc-settingsPage[data-dlc-palette="slate"]{
  --dlc-bg-page:#f2f3f5;
  --dlc-bg-surface:#fbfbfc;
  --dlc-bg:#fbfbfc;
  --dlc-surface-2:#f5f6f8;
  --dlc-bg-subtle:#e7eaee;
  --dlc-border:rgba(30,42,54,.085);
  --dlc-border-strong:rgba(30,42,54,.15);
  --dlc-line:#dde2e8;
  --dlc-ink:#1f2933;
  --dlc-muted:#52606d;
  --dlc-subtle-ink:#7b8794;
  --dlc-green:#3a5a78;
  --dlc-accent:#3a5a78;
  --dlc-accent-hover:#2d4862;
  --dlc-accent-fill:#3a5a78;
  --dlc-accent-fill-hover:#2d4862;
  --dlc-on-accent:#fbfbfc;
  --dlc-accent-soft:#e6eef5;
  --dlc-accent-pressed:#d9e5f0;
  --dlc-accent-edge:rgba(58,90,120,.25);
  --dlc-accent-edge-strong:rgba(58,90,120,.38);
  --dlc-accent-edge-soft:rgba(58,90,120,.18);
  --dlc-accent-wash:rgba(58,90,120,.055);
  --dlc-accent-wash-soft:rgba(58,90,120,.045);
  --dlc-accent-wash-strong:rgba(58,90,120,.09);
  --dlc-focus-ring:rgba(58,90,120,.38);
  --dlc-focus-glow:rgba(58,90,120,.12);
  --dlc-link-underline:rgba(58,90,120,.35);
  --dlc-primary-shadow:0 2px 10px rgba(58,90,120,.22);
  --dlc-primary-shadow-hover:0 4px 16px rgba(58,90,120,.3);
  --dlc-ring-track:#dfe4ea;
  --dlc-green-2:#e2ebf3;
  --dlc-green-3:#ebf1f6;
  --dlc-lime:#dbe8f4;
  --dlc-topbar-bg:rgba(242,243,245,.88);
  --dlc-hero-start:#ecf2f7;
  --dlc-hero-end:#f4f6f9;
  --dlc-hero-ink:#4a5866;
  --dlc-point-track:rgba(58,90,120,.16);
  --dlc-review-end:#f6f8fa;
  --dlc-review-order:#a9b3be;
  --dlc-review-em-border:#d1dde8;
  --dlc-mark-border:#c2d2e0;
  --dlc-map-baseline-border:#c8d8e6;
  --dlc-map-lesson-bg:#f5f7f9;
  --dlc-map-lesson-border:#e3e8ee;
  --dlc-map-point-ink:#43505c;
  --dlc-record-border:#cddbe7;
  --dlc-learned-border:#7ca0be;
  --dlc-learned-bg:#eaf1f7;
  --dlc-todo-border:#c5cdd6;
  --dlc-route-hover-border:#9eb7ce;
  --dlc-route-current-bg:rgba(58,90,120,.06);
  --dlc-progress-done:#8ba5bd;
  --dlc-progress-end:#5f83a3;
  --dlc-principle-bg:linear-gradient(155deg,#2e4860 0%,#223649 100%);
  --dlc-ask-answer-start:#edf3f8;
  --dlc-board-bg:#f8f9fa;
  --dlc-board-head-bg:rgba(248,249,250,.9);
  --dlc-board-grid:rgba(58,90,120,.11);
  --dlc-board-wire:rgba(58,90,120,.25);
  --dlc-board-arrow:rgba(58,90,120,.4);
  --dlc-board-rule:rgba(58,90,120,.15);
  --dlc-board-rule-strong:rgba(58,90,120,.4);
  --dlc-board-region-stroke:rgba(58,90,120,.22);
  --dlc-board-fig-fill:rgba(235,240,245,.72);
  --dlc-board-fig-face:#fbfbfc;
  --dlc-board-fig-border:#cfd7e0;
  --dlc-board-body:#2f3a45;
  --dlc-board-code-border:rgba(206,215,224,.8);
  --dlc-board-step-active:linear-gradient(90deg,rgba(58,90,120,.07),rgba(58,90,120,0) 76%);
  --dlc-board-choice-bg:rgba(251,251,252,.78);
  --dlc-board-choice-border:#dde3ea;
  --dlc-board-choice-hover:#afc4d7;
  --dlc-float-bg:rgba(251,251,252,.93);
  --dlc-dock-fade:rgba(242,243,245,.86);
  --dlc-dock-bg:rgba(251,251,252,.94);
  --dlc-dock-ask-border:#bfd0df;
  --dlc-overlay-bg:rgba(242,243,245,.74);
  --dlc-shadow-card:0 1px 2px rgba(24,35,48,.03),0 8px 24px rgba(24,35,48,.035);
  --dlc-shadow-card-hover:0 2px 6px rgba(24,35,48,.045),0 14px 32px rgba(24,35,48,.065);
  --dlc-shadow-soft:0 4px 12px rgba(24,35,48,.05),0 20px 44px rgba(24,35,48,.11);
}

body[data-ds-dark-theme] .dlc-panel[data-dlc-palette="slate"],
body[data-ds-dark-theme] .dlc-settingsPage[data-dlc-palette="slate"]{
  --dlc-bg-page:#121519;
  --dlc-bg-surface:#1a1f26;
  --dlc-bg:#161b21;
  --dlc-surface-2:#20262e;
  --dlc-bg-subtle:#262e38;
  --dlc-border:rgba(220,232,245,.085);
  --dlc-border-strong:rgba(220,232,245,.16);
  --dlc-line:#2e3743;
  --dlc-ink:#e7ecf2;
  --dlc-muted:#a5b1bf;
  --dlc-subtle-ink:#7c8999;
  --dlc-green:#95bde0;
  --dlc-accent:#95bde0;
  --dlc-accent-hover:#b2d2ee;
  --dlc-accent-fill:#8bb5da;
  --dlc-accent-fill-hover:#a3c7e6;
  --dlc-on-accent:#0f1720;
  --dlc-accent-soft:rgba(139,181,218,.14);
  --dlc-accent-pressed:rgba(139,181,218,.22);
  --dlc-accent-edge:rgba(139,181,218,.3);
  --dlc-accent-edge-strong:rgba(139,181,218,.44);
  --dlc-accent-edge-soft:rgba(139,181,218,.22);
  --dlc-accent-wash:rgba(146,184,216,.08);
  --dlc-accent-wash-soft:rgba(146,184,216,.055);
  --dlc-accent-wash-strong:rgba(146,184,216,.13);
  --dlc-focus-ring:rgba(149,189,224,.5);
  --dlc-focus-glow:rgba(149,189,224,.15);
  --dlc-link-underline:rgba(149,189,224,.38);
  --dlc-primary-shadow:0 2px 10px rgba(0,0,0,.32);
  --dlc-primary-shadow-hover:0 4px 16px rgba(0,0,0,.42);
  --dlc-ring-track:#303a47;
  --dlc-green-2:#1d2b3a;
  --dlc-green-3:#192532;
  --dlc-lime:#cfe2f3;
  --dlc-topbar-bg:rgba(18,21,25,.88);
  --dlc-hero-start:#1a2531;
  --dlc-hero-end:#1c2129;
  --dlc-hero-ink:#b4c0ce;
  --dlc-point-track:rgba(139,181,218,.18);
  --dlc-review-end:#1e242c;
  --dlc-review-order:#657384;
  --dlc-review-em-border:#334457;
  --dlc-mark-border:#3b5067;
  --dlc-map-baseline-border:#314458;
  --dlc-map-lesson-bg:#1d232b;
  --dlc-map-lesson-border:#2c3541;
  --dlc-map-point-ink:#c3ceda;
  --dlc-record-border:#32485e;
  --dlc-learned-border:#527699;
  --dlc-learned-bg:#1d2d3d;
  --dlc-todo-border:#404c5b;
  --dlc-route-hover-border:#4e6782;
  --dlc-route-current-bg:rgba(139,181,218,.1);
  --dlc-progress-done:#597a99;
  --dlc-progress-end:#7ea5c7;
  --dlc-principle-bg:linear-gradient(155deg,#213447 0%,#182736 100%);
  --dlc-ask-answer-start:#1d2b38;
  --dlc-board-bg:#111418;
  --dlc-board-head-bg:rgba(17,20,24,.88);
  --dlc-board-grid:rgba(139,181,218,.11);
  --dlc-board-wire:rgba(139,181,218,.28);
  --dlc-board-arrow:rgba(139,181,218,.42);
  --dlc-board-rule:rgba(139,181,218,.16);
  --dlc-board-rule-strong:rgba(139,181,218,.42);
  --dlc-board-region-stroke:rgba(139,181,218,.22);
  --dlc-board-fig-fill:rgba(139,181,218,.07);
  --dlc-board-fig-face:#1a2028;
  --dlc-board-fig-border:#374454;
  --dlc-board-body:#dce4ed;
  --dlc-board-code-border:rgba(139,181,218,.18);
  --dlc-board-step-active:linear-gradient(90deg,rgba(139,181,218,.11),rgba(139,181,218,0) 74%);
  --dlc-board-choice-bg:rgba(139,181,218,.05);
  --dlc-board-choice-border:#33404f;
  --dlc-board-choice-hover:#4f6882;
  --dlc-float-bg:rgba(26,31,38,.93);
  --dlc-dock-fade:rgba(17,20,24,.86);
  --dlc-dock-bg:rgba(26,31,38,.95);
  --dlc-dock-ask-border:#394f66;
  --dlc-overlay-bg:rgba(12,15,19,.76);
}

/* Smooth page enter & tactile surfaces */
@keyframes dlc-pageEnter{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}
.dlc-page{animation:dlc-pageEnter .22s cubic-bezier(.22,1,.36,1) both}
.dlc-titleHighlight:before{display:none}
.dlc-brandMark{border-radius:10px;background:var(--dlc-accent-soft);box-shadow:inset 0 1px 0 var(--dlc-inner-highlight)}

/* Topbar: Floating Segmented Pill Nav + Sliding Indicator */
.dlc-topbar{flex-direction:row;flex-wrap:nowrap;min-height:64px;height:auto;padding:0 24px;align-items:center;gap:14px}
.dlc-topActions{width:auto;flex:0 1 auto;min-width:0;flex-wrap:nowrap;gap:8px}
.dlc-mainNav.dlc-viewSwitch{
  position:relative;flex:0 0 auto;display:inline-flex;align-items:center;gap:2px;height:40px;margin:0 auto;padding:4px;
  border:1px solid var(--dlc-border);border-radius:999px;background:var(--dlc-bg-subtle);
  box-shadow:inset 0 1px 2px rgba(0,0,0,.03);overflow:hidden;
}
.dlc-navSlider{
  position:absolute;top:4px;bottom:4px;left:0;border-radius:999px;
  background:var(--dlc-bg-surface);box-shadow:var(--dlc-shadow-pill),inset 0 1px 0 var(--dlc-inner-highlight);
  transition:transform .26s cubic-bezier(.22,1,.36,1),width .26s cubic-bezier(.22,1,.36,1);
  pointer-events:none;z-index:0;
}
.dlc-mainNav.dlc-viewSwitch button{
  position:relative;z-index:1;height:30px;padding:0 14px;border-radius:999px;
  color:var(--dlc-muted);font-size:13px;font-weight:500;gap:6px;background:transparent;
}
.dlc-mainNav.dlc-viewSwitch button svg{display:inline-block;opacity:.72}
.dlc-mainNav.dlc-viewSwitch button:hover{color:var(--dlc-ink)}
.dlc-mainNav.dlc-viewSwitch button.is-active{color:var(--dlc-ink);font-weight:600;background:transparent;box-shadow:none}
.dlc-mainNav.dlc-viewSwitch button.is-active svg{color:var(--dlc-accent);opacity:1}
.dlc-mainNav.dlc-viewSwitch button.is-active:after{display:none}

/* Floating Custom Subject Picker & Palette Picker Popovers */
.dlc-popoverWrap{position:relative;flex:none}
.dlc-subjectWrap{flex:0 1 auto;min-width:0}
.dlc-subjectTrigger{
  width:100%;height:36px;max-width:min(248px,26vw);min-width:0;padding:0 11px 0 7px;border:1px solid var(--dlc-border);border-radius:999px;
  background:var(--dlc-bg-surface);color:var(--dlc-ink);font-size:12.5px;font-weight:500;
  display:inline-flex;align-items:center;gap:7px;box-shadow:var(--dlc-shadow-pill),inset 0 1px 0 var(--dlc-inner-highlight);
}
.dlc-subjectTrigger:hover:not(:disabled){border-color:var(--dlc-border-strong)}
.dlc-subjectTrigger.is-open{border-color:var(--dlc-accent-edge);box-shadow:0 0 0 3px var(--dlc-accent-soft)}
.dlc-subjectTriggerBadge{
  min-width:26px;height:22px;padding:0 6px;border-radius:999px;flex:none;display:inline-flex;align-items:center;justify-content:center;
  background:var(--dlc-accent-soft);color:var(--dlc-accent);font-size:9.5px;font-weight:700;letter-spacing:.03em;white-space:nowrap;
}
.dlc-subjectTriggerText{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dlc-subjectTriggerChev{flex:none;color:var(--dlc-subtle-ink);transition:transform .2s cubic-bezier(.22,1,.36,1)}
.dlc-subjectTrigger.is-open .dlc-subjectTriggerChev{transform:rotate(180deg);color:var(--dlc-accent)}
.dlc-floatPopover{
  position:absolute;top:calc(100% + 8px);right:0;z-index:60;padding:8px;border-radius:18px;
  border:1px solid var(--dlc-border-strong);background:var(--dlc-float-bg);
  backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);
  box-shadow:var(--dlc-shadow-soft),inset 0 1px 0 var(--dlc-inner-highlight);
  opacity:0;transform:translateY(-6px) scale(.98);pointer-events:none;
  transition:opacity .18s cubic-bezier(.22,1,.36,1),transform .2s cubic-bezier(.22,1,.36,1);
}
.dlc-floatPopover.is-open{opacity:1;transform:none;pointer-events:auto}
.dlc-subjectPopover{width:min(312px,82vw);max-height:60vh;overflow:auto}
.dlc-palettePopover{width:248px}
.dlc-popoverHead{padding:6px 10px 8px;font-size:11px;font-weight:600;color:var(--dlc-subtle-ink);letter-spacing:.04em}
.dlc-subjectOption,.dlc-paletteOption{
  width:100%;padding:9px 10px;border:0;border-radius:12px;background:transparent;
  display:flex;align-items:center;gap:10px;text-align:left;color:var(--dlc-ink);
}
.dlc-subjectOption:hover,.dlc-paletteOption:hover{background:var(--dlc-accent-wash-soft)}
.dlc-subjectOption.is-selected,.dlc-paletteOption.is-selected{background:var(--dlc-accent-soft)}
.dlc-subjectOptionBody,.dlc-paletteOptionText{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.dlc-subjectOptionBody strong,.dlc-paletteOptionText strong{font-size:13px;font-weight:600;color:var(--dlc-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dlc-subjectOptionBody>span,.dlc-paletteOptionText small{font-size:11.5px;color:var(--dlc-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dlc-subjectOptionTrack{height:3px;border-radius:99px;background:var(--dlc-border);overflow:hidden;margin-top:3px}
.dlc-subjectOptionTrack i{display:block;height:100%;border-radius:inherit;background:var(--dlc-accent)}
.dlc-subjectOptionPct{flex:none;font-size:12px;font-weight:650;color:var(--dlc-accent);font-variant-numeric:tabular-nums}
.dlc-popoverCheck{flex:none;color:var(--dlc-accent);opacity:0;transform:scale(.8);transition:opacity .16s ease,transform .18s ease}
.is-selected>.dlc-popoverCheck{opacity:1;transform:scale(1)}
.dlc-paletteTrigger{border:1px solid var(--dlc-border);border-radius:999px;background:var(--dlc-bg-surface);box-shadow:var(--dlc-shadow-pill)}
.dlc-paletteTrigger:hover:not(:disabled),.dlc-paletteTrigger.is-open{border-color:var(--dlc-accent-edge);background:var(--dlc-accent-soft)}
.dlc-paletteDot{width:14px;height:14px;border-radius:50%;box-shadow:inset 0 0 0 2px var(--dlc-bg-surface),0 0 0 1px var(--dlc-border-strong)}
.dlc-paletteSwatch{
  width:28px;height:28px;border-radius:9px;flex:none;border:1.5px solid var(--dlc-border-strong);
  display:grid;place-items:center;
}
.dlc-paletteSwatch i{width:12px;height:12px;border-radius:50%}

/* Settings Palette Radio Cards */
.dlc-paletteCards{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px}
.dlc-paletteCard{
  display:flex;align-items:center;gap:12px;padding:12px 13px;border:1px solid var(--dlc-border);border-radius:14px;
  background:var(--dlc-surface-2);color:var(--dlc-ink);text-align:left;
}
.dlc-paletteCard:hover{border-color:var(--dlc-accent-edge);background:var(--dlc-bg-surface);transform:translateY(-1px)}
.dlc-paletteCard.is-selected{border-color:var(--dlc-accent);background:var(--dlc-accent-soft);box-shadow:0 0 0 1px var(--dlc-accent-edge)}
.dlc-palettePreview{
  width:34px;height:34px;border-radius:10px;border:1px solid var(--dlc-border-strong);flex:none;
  position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;
}
.dlc-palettePreviewAccent{width:14px;height:14px;border-radius:50%}
.dlc-palettePreviewNight{position:absolute;right:3px;bottom:3px;width:8px;height:8px;border-radius:50%;box-shadow:0 0 0 1.5px rgba(255,255,255,.75)}
.dlc-paletteCardBody{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.dlc-paletteCardBody strong{font-size:13px;font-weight:600;color:var(--dlc-ink)}
.dlc-paletteCardBody small{font-size:11.5px;line-height:16px;color:var(--dlc-muted)}
.dlc-paletteCardCheck{flex:none;color:var(--dlc-accent)}

/* Home: Calm Bento Cards + Interactive Point Tooltips + 2-Column Subject Grid */
.dlc-homeHero{
  box-shadow:var(--dlc-shadow-card),inset 0 1px 0 var(--dlc-inner-highlight);
  background:radial-gradient(560px circle at 6% 0%,var(--dlc-accent-wash),transparent 62%),linear-gradient(135deg,var(--dlc-hero-start) 0%,var(--dlc-bg-surface) 60%,var(--dlc-hero-end) 100%);
}
.dlc-pointBars{gap:6px;width:176px}
.dlc-pointSeg{
  position:relative;flex:1;height:16px;padding:0;border:0;background:transparent;display:flex;align-items:center;
}
.dlc-pointSeg i{width:100%;height:5px;border-radius:99px;background:var(--dlc-point-track);transition:transform .18s cubic-bezier(.22,1,.36,1),background-color .18s ease}
.dlc-pointSeg i.is-done{background:var(--dlc-accent)}
.dlc-pointSeg i.is-next{background:var(--dlc-amber);box-shadow:0 0 0 2px var(--dlc-amber-bg)}
.dlc-pointSeg:hover i{transform:scaleY(1.45)}
.dlc-pointSegTip{
  position:absolute;bottom:calc(100% + 6px);left:50%;transform:translateX(-50%) translateY(4px);
  max-width:220px;padding:6px 10px;border-radius:9px;background:var(--dlc-ink);color:var(--dlc-bg-surface);
  font-size:11.5px;line-height:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  pointer-events:none;opacity:0;transition:opacity .16s ease,transform .18s cubic-bezier(.22,1,.36,1);
  box-shadow:var(--dlc-shadow-soft);z-index:20;
}
.dlc-pointSeg:hover .dlc-pointSegTip,.dlc-pointSeg:focus-visible .dlc-pointSegTip{opacity:1;transform:translateX(-50%) translateY(0)}

.dlc-briefs{gap:16px;padding:18px 0 6px;border-bottom:0}
.dlc-brief,.dlc-brief:first-child{
  padding:19px 21px;border:1px solid var(--dlc-border);border-radius:18px;background:var(--dlc-bg-surface);
  box-shadow:var(--dlc-shadow-card),inset 0 1px 0 var(--dlc-inner-highlight);
  transition:transform .2s cubic-bezier(.22,1,.36,1),box-shadow .2s ease,border-color .2s ease;
}
.dlc-briefInteractive{cursor:pointer}
.dlc-briefInteractive:hover{transform:translateY(-1.5px);border-color:var(--dlc-accent-edge);box-shadow:var(--dlc-shadow-card-hover),inset 0 1px 0 var(--dlc-inner-highlight)}
.dlc-briefHeadRow{display:flex;align-items:center;justify-content:space-between;gap:8px}
.dlc-briefArrow{
  width:24px;height:24px;border-radius:50%;display:grid;place-items:center;
  background:var(--dlc-bg-subtle);color:var(--dlc-muted);flex:none;
  transition:transform .18s cubic-bezier(.22,1,.36,1),background-color .18s ease,color .18s ease;
}
.dlc-briefInteractive:hover .dlc-briefArrow{background:var(--dlc-accent-soft);color:var(--dlc-accent);transform:translateX(2px)}
.dlc-rhythmBadge{padding:2px 9px;border-radius:999px;background:var(--dlc-accent-soft);color:var(--dlc-accent);font-size:11px;font-weight:600}
.dlc-rhythmDots{display:flex;align-items:center;gap:8px;margin-top:auto;padding-top:6px}
.dlc-rhythmDots i{width:9px;height:9px;border-radius:50%;background:var(--dlc-bg-subtle);border:1px solid var(--dlc-border)}
.dlc-rhythmDots i.is-on{background:var(--dlc-accent);border-color:var(--dlc-accent);box-shadow:0 0 0 3px var(--dlc-accent-soft)}

.dlc-subjectList{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;border-bottom:0;margin-top:6px}
.dlc-subjectRow{
  grid-template-columns:42px minmax(0,1fr);grid-template-rows:auto auto;gap:12px 14px;min-height:0;
  padding:18px 20px;border:1px solid var(--dlc-border);border-radius:18px;background:var(--dlc-bg-surface);
  box-shadow:var(--dlc-shadow-card),inset 0 1px 0 var(--dlc-inner-highlight);
}
.dlc-subjectRow:hover{transform:translateY(-1.5px);border-color:var(--dlc-accent-edge);background:var(--dlc-bg-surface);box-shadow:var(--dlc-shadow-card-hover)}
.dlc-subjectRow.is-selected{border-color:var(--dlc-accent-edge);background:linear-gradient(145deg,var(--dlc-accent-soft) 0%,var(--dlc-bg-surface) 52%)}
.dlc-subjectMark{border-radius:12px}
.dlc-subjectRow.is-selected .dlc-subjectMark{background:var(--dlc-accent-fill);border-color:var(--dlc-accent-fill);color:var(--dlc-on-accent)}
.dlc-subjectProgress{grid-column:1/-1;gap:12px}
.dlc-subjectPlan{grid-column:1/-1;flex-direction:row;align-items:center;justify-content:space-between;padding-top:8px;border-top:1px solid var(--dlc-border)}

/* Plan: Interactive Stage Tabs + Lesson Detail Cards + Multi-Subject Sidebar */
.dlc-planPhase{
  border:0;border-left:1px solid var(--dlc-border);background:transparent;text-align:left;cursor:pointer;
  transition:background-color .18s ease,color .18s ease;
}
.dlc-planPhase:hover{background:var(--dlc-accent-wash-soft)}
.dlc-planPhase.is-selected{background:var(--dlc-bg-surface)}
.dlc-planPhase.is-selected h3{color:var(--dlc-accent);font-weight:650}
.dlc-stagePanel{
  padding:22px 24px;border:1px solid var(--dlc-border);border-radius:20px;background:var(--dlc-bg-surface);
  box-shadow:var(--dlc-shadow-card),inset 0 1px 0 var(--dlc-inner-highlight);
}
.dlc-stageLessonsList{display:flex;flex-direction:column;gap:12px;margin-top:14px}
.dlc-planLessonCard{
  padding:15px 16px;border:1px solid var(--dlc-border);border-radius:14px;background:var(--dlc-surface-2);
  display:flex;flex-direction:column;gap:9px;
}
.dlc-planLessonCard.is-current{border-color:var(--dlc-accent-edge);background:linear-gradient(125deg,var(--dlc-accent-soft) 0%,var(--dlc-bg-surface) 70%)}
.dlc-planLessonHead{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.dlc-planLessonTitle{display:flex;align-items:center;gap:8px;min-width:0;flex-wrap:wrap}
.dlc-planLessonTitle h3{margin:0;font-size:14.5px;line-height:20px;font-weight:600;color:var(--dlc-ink)}
.dlc-planLessonGo{
  height:30px;padding:0 11px;border:1px solid var(--dlc-accent-edge);border-radius:999px;
  background:var(--dlc-accent-soft);color:var(--dlc-accent);font-size:11.5px;font-weight:600;
  display:inline-flex;align-items:center;gap:5px;flex:none;
}
.dlc-planLessonGo:hover{background:var(--dlc-accent-pressed);color:var(--dlc-accent-hover)}
.dlc-planLessonBrief{margin:0;font-size:12.5px;line-height:19px;color:var(--dlc-muted)}
.dlc-planLessonPoints{display:flex;flex-wrap:wrap;gap:6px}
.dlc-planPointChip{
  display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border:1px solid var(--dlc-border);
  border-radius:999px;background:var(--dlc-bg-surface);color:var(--dlc-muted);font-size:11.5px;line-height:16px;
}
.dlc-planPointChip em{font-style:normal;font-weight:700;font-size:10.5px;color:var(--dlc-subtle-ink);font-variant-numeric:tabular-nums}
.dlc-planPointChip.is-done{border-color:var(--dlc-accent-edge);background:var(--dlc-accent-soft);color:var(--dlc-accent)}
.dlc-planPointChip.is-done em{color:var(--dlc-accent)}
.dlc-planLessonMeta{font-size:11.5px;color:var(--dlc-subtle-ink)}
.dlc-nextTag.is-done{background:var(--dlc-accent-soft);border-color:var(--dlc-accent-edge);color:var(--dlc-accent)}
.dlc-otherRoutesHint{margin:0 0 10px;font-size:12px;line-height:18px;color:var(--dlc-muted)}
.dlc-otherSubjectList{display:flex;flex-direction:column;gap:9px}
.dlc-otherSubjectCard{
  width:100%;padding:12px 13px;border:1px solid var(--dlc-border);border-radius:13px;
  background:var(--dlc-bg-surface);color:var(--dlc-ink);text-align:left;display:flex;flex-direction:column;gap:5px;
}
.dlc-otherSubjectCard:hover{border-color:var(--dlc-accent-edge);transform:translateY(-1px)}
.dlc-otherSubjectTop{display:flex;align-items:center;justify-content:space-between;gap:8px}
.dlc-otherSubjectTop strong{font-size:13px;font-weight:600;color:var(--dlc-ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dlc-otherSubjectTop span{font-size:12px;font-weight:700;color:var(--dlc-accent);font-variant-numeric:tabular-nums}
.dlc-otherSubjectCard p{margin:0;font-size:11.5px;color:var(--dlc-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dlc-otherSubjectTrack{height:3px;border-radius:99px;background:var(--dlc-ring-track);overflow:hidden}
.dlc-otherSubjectTrack i{display:block;height:100%;border-radius:inherit;background:var(--dlc-accent)}
.dlc-otherSubjectCard small{font-size:11px;color:var(--dlc-subtle-ink)}

/* Map: Status Filter Pills + Search + Stage Collapse + Collapsible Inspector */
.dlc-mapPage .dlc-mapFilterBar{justify-content:space-between;gap:10px;margin-top:16px}
.dlc-mapFilterPills{
  display:inline-flex;align-items:center;flex-wrap:wrap;gap:3px;padding:3px;
  border:1px solid var(--dlc-border);border-radius:999px;background:var(--dlc-bg-subtle);
}
.dlc-mapPage .dlc-mapFilterPills .dlc-mapFilterBtn{
  padding:5px 11px;border:0;border-radius:999px;background:transparent;color:var(--dlc-muted);font-size:12px;font-weight:550;
}
.dlc-mapPage .dlc-mapFilterPills .dlc-mapFilterBtn:hover{color:var(--dlc-ink);background:transparent}
.dlc-mapPage .dlc-mapFilterPills .dlc-mapFilterBtn.is-active{
  background:var(--dlc-bg-surface);color:var(--dlc-ink);font-weight:600;box-shadow:var(--dlc-shadow-pill);
}
.dlc-mapToolbarTools{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-left:auto}
.dlc-mapSearch{
  position:relative;display:inline-flex;align-items:center;width:min(220px,100%);
}
.dlc-mapSearch svg{position:absolute;left:11px;color:var(--dlc-subtle-ink);pointer-events:none}
.dlc-mapSearch input{
  width:100%;height:34px;padding:0 12px 0 32px;border:1px solid var(--dlc-border);border-radius:999px;
  background:var(--dlc-bg-surface);color:var(--dlc-ink);font-size:12px;outline:none;
}
.dlc-mapSearch input:focus{border-color:var(--dlc-accent-edge);box-shadow:0 0 0 3px var(--dlc-accent-soft)}
.dlc-mapInspectorToggle{
  height:34px;padding:0 12px;border:1px solid var(--dlc-border);border-radius:999px;
  background:var(--dlc-bg-surface);color:var(--dlc-muted);font-size:12px;font-weight:550;
  display:inline-flex;align-items:center;gap:6px;white-space:nowrap;
}
.dlc-mapInspectorToggle:hover{border-color:var(--dlc-accent-edge);color:var(--dlc-ink)}
.dlc-mapPage .dlc-mapBody{transition:grid-template-columns .24s cubic-bezier(.22,1,.36,1)}
.dlc-mapPage .dlc-mapBody.is-inspector-hidden{grid-template-columns:minmax(0,1fr) 0px;gap:0}
.dlc-mapPage .dlc-mapBody.is-inspector-hidden .dlc-mapDetail{opacity:0;padding:0;border:0;overflow:hidden;pointer-events:none}
.dlc-mapStageToggle{width:100%;border:0;background:transparent;text-align:left;align-items:center;cursor:pointer}
.dlc-mapStage.is-collapsed .dlc-mapStageToggle{padding-bottom:0;border-bottom-color:transparent}
.dlc-mapStageChev{flex:none;color:var(--dlc-subtle-ink);transition:transform .2s cubic-bezier(.22,1,.36,1)}
.dlc-mapStage.is-collapsed .dlc-mapStageChev{transform:rotate(-90deg)}

/* Notes: Progressive Quick-Capture Bar + Mistake Filters + Expandable Log */
.dlc-quickLog{margin:0 0 22px;padding:13px 16px;border-radius:18px;box-shadow:var(--dlc-shadow-card),inset 0 1px 0 var(--dlc-inner-highlight)}
.dlc-quickLog.is-expanded{padding:16px 18px;border-color:var(--dlc-accent-edge);box-shadow:0 0 0 3px var(--dlc-accent-soft),var(--dlc-shadow-card)}
.dlc-quickLogBar{display:flex;align-items:center;gap:11px;cursor:pointer}
.dlc-quickLogPlus{
  width:28px;height:28px;border-radius:50%;flex:none;display:grid;place-items:center;
  background:var(--dlc-accent-soft);color:var(--dlc-accent);
}
.dlc-quickLogBarPrompt{flex:1;font-size:13px;color:var(--dlc-muted)}
.dlc-quickLogBarTitle{flex:1;font-size:13.5px;font-weight:600;color:var(--dlc-ink)}
.dlc-quickLogBarPill{padding:3px 10px;border-radius:999px;background:var(--dlc-bg-subtle);color:var(--dlc-muted);font-size:11.5px;font-weight:500}
.dlc-quickLogCollapse{height:28px;padding:0 10px;font-size:12px}
.dlc-quickLogDrawer{display:grid;grid-template-rows:0fr;transition:grid-template-rows .26s cubic-bezier(.22,1,.36,1)}
.dlc-quickLog.is-expanded .dlc-quickLogDrawer{grid-template-rows:1fr}
.dlc-quickLogDrawerInner{overflow:hidden;min-height:0}
.dlc-quickLog.is-expanded .dlc-quickLogDrawerInner{padding-top:12px;margin-top:12px;border-top:1px solid var(--dlc-border)}
.dlc-mistakeHeadTools{display:flex;align-items:center;gap:12px}
.dlc-mistakeFilters{
  display:inline-flex;align-items:center;flex-wrap:wrap;gap:3px;padding:3px;margin:8px 0 4px;
  border:1px solid var(--dlc-border);border-radius:999px;background:var(--dlc-bg-subtle);
}
.dlc-mistakeFilters button{
  height:28px;padding:0 11px;border:0;border-radius:999px;background:transparent;
  color:var(--dlc-muted);font-size:12px;font-weight:550;
}
.dlc-mistakeFilters button.is-active{background:var(--dlc-bg-surface);color:var(--dlc-ink);font-weight:600;box-shadow:var(--dlc-shadow-pill)}
.dlc-journalMore{padding:12px 0 4px;text-align:center}

/* Classroom: Focus / Zen Mode + Smooth Rail Collapse */
.dlc-lectureHead{transition:height .26s cubic-bezier(.22,1,.36,1),opacity .22s ease,border-color .22s ease}
.dlc-lecture.is-zen .dlc-lectureHead{height:0;opacity:0;overflow:hidden;border-bottom-color:transparent;pointer-events:none}
.dlc-zenRestore{
  position:absolute;top:14px;right:18px;z-index:35;height:34px;padding:0 13px;border:1px solid var(--dlc-border-strong);
  border-radius:999px;background:var(--dlc-float-bg);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);
  color:var(--dlc-ink);font-size:12px;font-weight:550;box-shadow:var(--dlc-shadow-card);
  display:inline-flex;align-items:center;gap:6px;animation:dlc-popIn .18s ease-out;
}
.dlc-zenRestore:hover{border-color:var(--dlc-accent-edge);color:var(--dlc-accent)}
.dlc-boardStage .dlc-outline.dlc-boardRail{transition:flex-basis .26s cubic-bezier(.22,1,.36,1),width .26s cubic-bezier(.22,1,.36,1),opacity .22s ease}
.dlc-lecture.is-rail-closed .dlc-boardStage .dlc-outline.dlc-boardRail{flex-basis:0;width:0;opacity:0;border-right-color:transparent;pointer-events:none;overflow:hidden}

/* Classroom: Silky Upward-Expanding Playback Rate Capsule */
.dlc-dockRateWrap{position:relative;width:96px;height:38px;flex:none;z-index:32}
.dlc-rateCapsule{
  position:absolute;left:0;bottom:0;width:96px;display:grid;grid-template-rows:0fr auto;
  border:1px solid var(--dlc-border-strong);border-radius:12px;background:var(--dlc-bg-surface);
  box-shadow:inset 0 1px 0 var(--dlc-inner-highlight);
  transition:
    grid-template-rows .3s cubic-bezier(.22,1,.36,1),
    width .28s cubic-bezier(.22,1,.36,1),
    border-radius .28s cubic-bezier(.22,1,.36,1),
    border-color .2s ease,
    background-color .2s ease,
    box-shadow .28s cubic-bezier(.22,1,.36,1);
}
.dlc-rateCapsule:hover{border-color:var(--dlc-accent-edge)}
.dlc-rateCapsule.is-open{
  width:158px;grid-template-rows:1fr auto;border-radius:16px;
  border-color:var(--dlc-accent-edge);background:var(--dlc-float-bg);
  backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);
  box-shadow:var(--dlc-shadow-soft),0 0 0 1px var(--dlc-accent-soft),inset 0 1px 0 var(--dlc-inner-highlight);
}
.dlc-rateDrawer{overflow:hidden;min-height:0}
.dlc-rateCapsule .dlc-rateMenu{
  position:static;left:auto;bottom:auto;min-width:0;max-width:none;width:100%;
  padding:8px 6px 6px;border:0;border-bottom:1px solid var(--dlc-border);border-radius:0;
  background:transparent;box-shadow:none;animation:none;
  display:flex;flex-direction:column;gap:4px;
  opacity:0;transform:translateY(8px);
  transition:opacity .2s cubic-bezier(.22,1,.36,1),transform .26s cubic-bezier(.22,1,.36,1);
}
.dlc-rateCapsule.is-open .dlc-rateMenu{opacity:1;transform:none;transition-delay:.04s}
.dlc-rateMenuHead{
  padding:2px 8px 4px;display:flex;align-items:center;justify-content:space-between;
  font-size:10.5px;font-weight:600;color:var(--dlc-subtle-ink);letter-spacing:.04em;white-space:nowrap;
}
.dlc-rateMenuList{display:flex;flex-direction:column-reverse;gap:3px}
.dlc-rateCapsule .dlc-rateOption{
  width:100%;height:34px;padding:0 9px;border:0;border-radius:10px;background:transparent;
  display:flex;align-items:center;justify-content:space-between;gap:8px;
  color:var(--dlc-muted);font-size:12.5px;white-space:nowrap;
  opacity:0;transform:translateY(5px);
  transition:background-color .16s ease,color .16s ease,opacity .22s cubic-bezier(.22,1,.36,1),transform .24s cubic-bezier(.22,1,.36,1);
}
.dlc-rateCapsule.is-open .dlc-rateOption{opacity:1;transform:none}
.dlc-rateCapsule.is-open .dlc-rateOption:nth-child(1){transition-delay:.03s}
.dlc-rateCapsule.is-open .dlc-rateOption:nth-child(2){transition-delay:.055s}
.dlc-rateCapsule.is-open .dlc-rateOption:nth-child(3){transition-delay:.08s}
.dlc-rateCapsule.is-open .dlc-rateOption:nth-child(4){transition-delay:.105s}
.dlc-rateCapsule .dlc-rateOption:hover,.dlc-rateCapsule .dlc-rateOption:focus-visible{background:var(--dlc-accent-wash-soft);color:var(--dlc-ink);outline:none}
.dlc-rateCapsule .dlc-rateOption.is-selected{background:var(--dlc-accent-soft);color:var(--dlc-accent);font-weight:600}
.dlc-rateOptionLeft{display:inline-flex;align-items:center;gap:7px;font-variant-numeric:tabular-nums}
.dlc-rateOptionDesc{font-size:11px;color:var(--dlc-subtle-ink);font-weight:450}
.dlc-rateOption.is-selected .dlc-rateOptionDesc{color:var(--dlc-accent);opacity:.85}
.dlc-rateOptionRight{display:inline-flex;align-items:center;gap:6px}
.dlc-rateBars{display:inline-flex;align-items:flex-end;gap:2px;height:11px}
.dlc-rateBars i{width:2.5px;border-radius:99px;background:var(--dlc-border-strong);transition:background-color .16s ease}
.dlc-rateBars i:nth-child(1){height:4px}
.dlc-rateBars i:nth-child(2){height:6px}
.dlc-rateBars i:nth-child(3){height:8.5px}
.dlc-rateBars i:nth-child(4){height:11px}
.dlc-rateBars i.is-lit{background:var(--dlc-subtle-ink)}
.dlc-rateOption.is-selected .dlc-rateBars i.is-lit{background:var(--dlc-accent)}
.dlc-rateCapsule .dlc-rateCheck{flex:none;color:var(--dlc-accent);opacity:0;transform:scale(.75);visibility:visible;transition:opacity .16s ease,transform .2s cubic-bezier(.22,1,.36,1)}
.dlc-rateCapsule .dlc-rateOption.is-selected .dlc-rateCheck{opacity:1;transform:scale(1)}
.dlc-rateCapsule .dlc-dockStep.dlc-dockRate{
  width:100%;height:36px;min-width:0;padding:0 10px;border:0;border-radius:11px;
  background:transparent;box-shadow:none;justify-content:space-between;gap:5px;
}
.dlc-rateCapsule .dlc-dockStep.dlc-dockRate:hover:not(:disabled){background:transparent;color:var(--dlc-accent)}
.dlc-rateCapsule.is-open .dlc-dockStep.dlc-dockRate{color:var(--dlc-accent)}
.dlc-dockRateMeta{display:inline-flex;align-items:center;gap:5px;font-variant-numeric:tabular-nums}
.dlc-dockRateLabel{font-size:11px;font-weight:500;color:var(--dlc-subtle-ink)}
.dlc-dockRateVal{font-size:12.5px;font-weight:600}
.dlc-rateCapsule .dlc-dockRateChev{transform:rotate(180deg);transition:transform .26s cubic-bezier(.22,1,.36,1),color .18s ease}
.dlc-rateCapsule.is-open .dlc-dockRateChev{transform:rotate(0deg);color:var(--dlc-accent)}

/* Page Heading safe minimum width so multi-subject route chips never crush the title */
.dlc-pageHeading{grid-template-columns:minmax(240px,1fr) auto;gap:24px 32px}

/* Responsive adjustments for v2.0 components (4-tier non-overlapping topbar & layouts) */
@container dlcpanel (max-width:1180px){
  .dlc-topbar{padding:0 20px;gap:12px}
  .dlc-brand{min-width:0}
  .dlc-brandCopy span{display:none}
  .dlc-mainNav.dlc-viewSwitch button{padding:0 11px;font-size:12.5px;gap:5px}
  .dlc-subjectTrigger{max-width:190px}
}
@container dlcpanel (max-width:1080px){
  .dlc-pageHeading{grid-template-columns:1fr;gap:18px;align-items:start}
  .dlc-routeSwitch{max-width:none;justify-content:flex-start;padding-bottom:0}
}
@container dlcpanel (max-width:1020px){
  .dlc-mainNav.dlc-viewSwitch button svg{display:none}
  .dlc-mainNav.dlc-viewSwitch button{padding:0 10px;font-size:12px;gap:0}
  .dlc-subjectTrigger{max-width:168px}
  .dlc-lectureButton{padding:0 10px;font-size:12px}
}
@container dlcpanel (max-width:860px){
  .dlc-topbar{flex-direction:row;flex-wrap:wrap;align-items:center;min-height:0;height:auto;padding:10px 18px 12px;gap:10px 12px}
  .dlc-brand{order:1;width:auto;flex:0 0 auto;min-width:0;margin:0 auto 0 0}
  .dlc-topActions{order:2;width:auto;flex:0 1 auto;min-width:0;flex-wrap:nowrap;justify-content:flex-end;gap:8px}
  .dlc-menuButton{display:none}
  .dlc-mainNav.dlc-viewSwitch{
    order:3;flex:1 0 100%;display:flex;width:100%;max-width:560px;margin:0 auto;height:38px;
  }
  .dlc-mainNav.dlc-viewSwitch button{flex:1 1 0;min-width:0;height:28px;padding:0 6px;justify-content:center;font-size:12.5px}
  .dlc-subjectTrigger{max-width:220px}
  .dlc-subjectList{grid-template-columns:1fr}
  .dlc-briefs{grid-template-columns:1fr;gap:12px}
}
@container dlcpanel (max-width:560px){
  .dlc-topbar{flex-direction:row;flex-wrap:wrap;align-items:center;padding:10px 14px 11px;gap:8px 8px}
  .dlc-brand{order:1;width:auto;flex:0 0 auto;margin:0}
  .dlc-brandCopy{display:none}
  .dlc-topActions{order:2;width:auto;flex:1 1 auto;min-width:0;flex-wrap:nowrap;justify-content:flex-end;gap:6px}
  .dlc-subjectWrap{flex:1 1 auto;min-width:0}
  .dlc-subjectTrigger{max-width:none}
  .dlc-lectureButton{display:none}
  .dlc-mainNav.dlc-viewSwitch{order:3;flex:1 0 100%;width:100%;max-width:none;height:36px;padding:3px}
  .dlc-navSlider{top:3px;bottom:3px;left:0}
  .dlc-mainNav.dlc-viewSwitch button{height:28px;padding:0 4px;font-size:11.5px}
}
@media(max-width:900px){
  .dlc-dockRateWrap,.dlc-rateCapsule{width:68px}
  .dlc-rateCapsule.is-open{width:152px}
}
@media(max-width:640px){
  .dlc-subjectList{grid-template-columns:1fr}
  .dlc-mapToolbarTools{width:100%;margin-left:0}
  .dlc-mapSearch{flex:1}
}

/* ==================== In-panel Verification Room (VerifyView) ==================== */
.dlc-verify{display:flex;flex-direction:column;height:100%;min-height:0;background:var(--dlc-bg-page);color:var(--dlc-ink)}
.dlc-verifyHead{flex:none;display:flex;align-items:center;justify-content:space-between;gap:14px;padding:12px 22px;border-bottom:1px solid var(--dlc-border);background:var(--dlc-topbar-bg);backdrop-filter:blur(8px)}
.dlc-verifyHeadActions{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.dlc-verifyProgressPill{display:inline-flex;align-items:center;height:28px;padding:0 11px;border-radius:999px;background:var(--dlc-accent-soft);border:1px solid var(--dlc-accent-edge);color:var(--dlc-accent);font-size:11.5px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
.dlc-verifyBar{flex:none;height:3px;width:100%;background:var(--dlc-bg-subtle);overflow:hidden}
.dlc-verifyBarFill{height:100%;background:var(--dlc-accent-fill);transition:width .36s cubic-bezier(.22,.8,.28,1)}
.dlc-verifyBody{flex:1;min-height:0;overflow:auto;padding:24px 22px 44px}
.dlc-verifyError{max-width:780px;margin:0 auto 16px}
.dlc-verifyEmpty{max-width:520px;margin:54px auto 0;padding:34px 28px;border:1px solid var(--dlc-border);border-radius:16px;background:var(--dlc-bg-surface);box-shadow:var(--dlc-shadow-card);text-align:center;display:flex;flex-direction:column;align-items:center;gap:10px}
.dlc-verifyEmpty h2{margin:4px 0 0;font-size:18px;font-weight:650;color:var(--dlc-ink)}
.dlc-verifyEmpty p{margin:0 0 6px;font-size:13px;line-height:21px;color:var(--dlc-muted);max-width:380px}
.dlc-verifyStage,.dlc-verifyAuto{max-width:780px;margin:0 auto;display:flex;flex-direction:column;gap:16px}
.dlc-verifyIntro{margin:0;padding:10px 14px;border-radius:10px;background:var(--dlc-surface-2);border:1px solid var(--dlc-border);color:var(--dlc-muted);font-size:12.5px;line-height:20px}
.dlc-verifyPills{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dlc-verifyPill{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 12px;border-radius:999px;border:1px solid var(--dlc-border);background:var(--dlc-bg-surface);color:var(--dlc-muted);font-size:12px;font-weight:600;transition:border-color .16s,background .16s,color .16s,box-shadow .16s}
.dlc-verifyPill small{font-size:11px;font-weight:500;opacity:.82}
.dlc-verifyPill:hover{border-color:var(--dlc-accent-edge);color:var(--dlc-ink)}
.dlc-verifyPill.is-passed{background:var(--dlc-learned-bg);border-color:var(--dlc-learned-border);color:var(--dlc-green)}
.dlc-verifyPill.is-wrong{background:var(--dlc-amber-bg);border-color:var(--dlc-amber-border);color:var(--dlc-amber-ink)}
.dlc-verifyPill.is-active{border-color:var(--dlc-accent);color:var(--dlc-accent);box-shadow:0 0 0 3px var(--dlc-focus-glow)}
.dlc-verifyPill.is-score{margin-left:auto;background:var(--dlc-accent-soft);border-color:var(--dlc-accent-edge);color:var(--dlc-accent)}
.dlc-verifyCard{padding:24px 26px;border:1px solid var(--dlc-border);border-radius:16px;background:var(--dlc-bg-surface);box-shadow:var(--dlc-shadow-card);display:flex;flex-direction:column;gap:18px}
.dlc-verifyCardMeta{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dlc-verifyTypeTag{display:inline-flex;align-items:center;height:24px;padding:0 9px;border-radius:6px;font-size:11px;font-weight:650;background:var(--dlc-accent-soft);color:var(--dlc-accent);border:1px solid var(--dlc-accent-edge)}
.dlc-verifyTypeTag.is-short{background:var(--dlc-amber-bg);color:var(--dlc-amber-ink);border-color:var(--dlc-amber-border)}
.dlc-verifyPointChip{display:inline-flex;align-items:center;height:24px;padding:0 8px;border-radius:6px;font-size:11px;color:var(--dlc-muted);background:var(--dlc-bg-subtle);border:1px solid var(--dlc-border)}
.dlc-verifyCounter{margin-left:auto;font-size:11.5px;color:var(--dlc-subtle-ink);font-variant-numeric:tabular-nums}
.dlc-verifyPrompt{font-size:17px;line-height:28px;font-weight:500;color:var(--dlc-ink);white-space:pre-wrap}
.dlc-verifyInlineCode{padding:1px 6px;border-radius:5px;background:var(--dlc-bg-subtle);border:1px solid var(--dlc-border);font:13px ui-monospace,SFMono-Regular,Consolas,monospace;color:var(--dlc-ink)}
.dlc-verifyCode{border:1px solid var(--dlc-border);border-radius:10px;background:var(--dlc-surface-2);overflow:hidden}
.dlc-verifyCodeHead{padding:6px 12px;border-bottom:1px solid var(--dlc-border);font-size:10px;font-weight:650;letter-spacing:.08em;color:var(--dlc-subtle-ink)}
.dlc-verifyCode pre{margin:0;padding:12px 14px;font:12.5px/1.65 ui-monospace,SFMono-Regular,Consolas,monospace;color:var(--dlc-ink);max-height:260px}
.dlc-verifyOptions{display:flex;flex-direction:column;gap:10px}
.dlc-verifyOption{display:flex;align-items:center;gap:12px;width:100%;padding:13px 15px;border:1.5px solid var(--dlc-border);border-radius:12px;background:var(--dlc-bg-surface);color:var(--dlc-ink);font-size:14px;line-height:22px;text-align:left;transition:border-color .15s,background .15s,transform .12s,box-shadow .15s}
.dlc-verifyOption:hover:not(:disabled){border-color:var(--dlc-accent-edge);background:var(--dlc-accent-wash)}
.dlc-verifyOption:focus-visible{outline:2px solid var(--dlc-focus-ring);outline-offset:2px}
.dlc-verifyOption.is-selected{border-color:var(--dlc-accent);background:var(--dlc-accent-soft);box-shadow:0 0 0 3px var(--dlc-focus-glow)}
.dlc-verifyOption.is-correct{border-color:var(--dlc-learned-border);background:var(--dlc-learned-bg);color:var(--dlc-green)}
.dlc-verifyOption.is-wrong{border-color:var(--dlc-danger-border);background:var(--dlc-danger-bg);color:var(--dlc-danger)}
.dlc-verifyOptKey{flex:none;width:26px;height:26px;border-radius:8px;display:grid;place-items:center;font-size:12px;font-weight:700;background:var(--dlc-bg-subtle);color:var(--dlc-muted);border:1px solid var(--dlc-border)}
.dlc-verifyOption.is-selected .dlc-verifyOptKey{background:var(--dlc-accent-fill);border-color:var(--dlc-accent-fill);color:var(--dlc-on-accent)}
.dlc-verifyOption.is-correct .dlc-verifyOptKey{background:var(--dlc-green);border-color:var(--dlc-green);color:var(--dlc-on-accent)}
.dlc-verifyOption.is-wrong .dlc-verifyOptKey{background:var(--dlc-danger);border-color:var(--dlc-danger);color:var(--dlc-on-accent)}
.dlc-verifyOptText{flex:1;min-width:0}
.dlc-verifyOptMark{flex:none;display:inline-flex;align-items:center}
.dlc-verifyShortWrap{display:flex;flex-direction:column;gap:6px}
.dlc-verifyTextarea{width:100%;min-height:112px;padding:12px 14px;border:1.5px solid var(--dlc-border);border-radius:12px;background:var(--dlc-bg-surface);color:var(--dlc-ink);font:inherit;font-size:14px;line-height:22px;resize:vertical;transition:border-color .15s,box-shadow .15s}
.dlc-verifyTextarea:focus{outline:0;border-color:var(--dlc-accent);box-shadow:0 0 0 3px var(--dlc-focus-glow)}
.dlc-verifyTextareaHint{font-size:11px;color:var(--dlc-subtle-ink);text-align:right}
.dlc-verifyHintsList{display:flex;flex-direction:column;gap:8px}
.dlc-verifyHintItem{padding:11px 14px;border-radius:10px;background:var(--dlc-amber-bg);border:1px solid var(--dlc-amber-border);color:var(--dlc-amber-ink);font-size:13px;line-height:20px}
.dlc-verifyHintItem strong{display:block;font-size:11.5px;margin-bottom:3px;font-weight:650}
.dlc-verifyHintBody{color:var(--dlc-ink)}
.dlc-verifyFeedback{padding:14px 16px;border-radius:12px;border:1px solid var(--dlc-border);display:flex;flex-direction:column;gap:8px}
.dlc-verifyFeedback.is-pass{background:var(--dlc-learned-bg);border-color:var(--dlc-learned-border)}
.dlc-verifyFeedback.is-fail{background:var(--dlc-danger-bg);border-color:var(--dlc-danger-border)}
.dlc-verifyFeedbackHead{display:flex;align-items:center;gap:7px;font-size:13.5px}
.dlc-verifyFeedback.is-pass .dlc-verifyFeedbackHead{color:var(--dlc-green)}
.dlc-verifyFeedback.is-fail .dlc-verifyFeedbackHead{color:var(--dlc-danger)}
.dlc-verifyFeedbackText{margin:0;font-size:13.5px;line-height:21px;color:var(--dlc-ink)}
.dlc-verifyRubric{margin:2px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px}
.dlc-verifyRubric li{display:flex;align-items:flex-start;gap:7px;font-size:12.5px;line-height:19px;padding:6px 10px;border-radius:8px;background:var(--dlc-bg-surface);border:1px solid var(--dlc-border)}
.dlc-verifyRubric li.is-hit{color:var(--dlc-green);border-color:var(--dlc-learned-border)}
.dlc-verifyRubric li.is-miss{color:var(--dlc-amber-ink);border-color:var(--dlc-amber-border)}
.dlc-verifyRubric li svg{flex:none;margin-top:3px}
.dlc-verifyExplain{padding-top:8px;border-top:1px dashed var(--dlc-border-strong);font-size:13px;line-height:20px;color:var(--dlc-ink);display:flex;flex-direction:column;gap:3px}
.dlc-verifyExplainLabel{font-size:11px;font-weight:650;color:var(--dlc-muted);letter-spacing:.04em}
.dlc-verifyActions{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-top:6px;border-top:1px solid var(--dlc-line)}
.dlc-verifyActionsLeft,.dlc-verifyActionsRight{display:flex;align-items:center;gap:8px;flex-wrap:wrap}

/* Lightweight math typography inside VerifyView */
.dlc-vmath{display:inline-flex;align-items:center;gap:2px;font-family:'Cambria Math','Times New Roman',Georgia,serif;font-size:1.05em;padding:0 2px}
.dlc-vmath.is-display{display:flex;justify-content:center;margin:8px 0;padding:10px 14px;border-radius:10px;background:var(--dlc-surface-2);border:1px solid var(--dlc-border);font-size:1.15em}
.dlc-vfrac{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.15;margin:0 3px;font-size:.9em}
.dlc-vfracNum{padding:0 4px 1px;border-bottom:1px solid currentColor}
.dlc-vfracDen{padding:1px 4px 0}
.dlc-vlim{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.05;margin:0 3px}
.dlc-vlimOp{font-style:normal;font-weight:500}
.dlc-vlimSub{font-size:.68em;line-height:1.1;margin-top:1px}
.dlc-vsqrt{display:inline-flex;align-items:baseline;margin:0 2px}
.dlc-vsqrtBody{border-top:1px solid currentColor;padding:0 3px;margin-left:1px}
.dlc-vscript{font-size:.74em;line-height:0}

/* Coding acceptance workbench */
.dlc-verifyAutoTitle{margin:0;font-size:19px;font-weight:650;color:var(--dlc-ink)}
.dlc-verifyAutoOutline{margin:0;font-size:13.5px;line-height:21px;color:var(--dlc-muted)}
.dlc-verifyMetaGrid{display:flex;flex-direction:column;gap:8px;padding:12px 14px;border-radius:10px;background:var(--dlc-surface-2);border:1px solid var(--dlc-border)}
.dlc-verifyMetaRow{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:12.5px}
.dlc-verifyMetaLabel{flex:none;min-width:68px;color:var(--dlc-muted);font-weight:600}
.dlc-verifyMetaCode{padding:3px 8px;border-radius:6px;background:var(--dlc-bg-surface);border:1px solid var(--dlc-border);font:12px ui-monospace,SFMono-Regular,Consolas,monospace;color:var(--dlc-ink);word-break:break-all}
.dlc-verifyTerminal{border-radius:12px;border:1px solid var(--dlc-border);overflow:hidden;background:var(--dlc-surface-2)}
.dlc-verifyTerminal.is-pass{border-color:var(--dlc-learned-border)}
.dlc-verifyTerminal.is-fail{border-color:var(--dlc-danger-border)}
.dlc-verifyTerminalHead{display:flex;align-items:center;justify-content:space-between;padding:8px 14px;border-bottom:1px solid var(--dlc-border);font-size:12px}
.dlc-verifyTerminal.is-pass .dlc-verifyTerminalHead{background:var(--dlc-learned-bg);color:var(--dlc-green)}
.dlc-verifyTerminal.is-fail .dlc-verifyTerminalHead{background:var(--dlc-danger-bg);color:var(--dlc-danger)}
.dlc-verifyTerminal pre{margin:0;padding:12px 14px;max-height:280px;font:12px/1.6 ui-monospace,SFMono-Regular,Consolas,monospace;color:var(--dlc-ink);white-space:pre-wrap;word-break:break-word}

/* Scorecard */
.dlc-verifyScorecard{padding:28px 26px;border:1px solid var(--dlc-border);border-radius:16px;background:var(--dlc-bg-surface);box-shadow:var(--dlc-shadow-card);display:flex;flex-direction:column;gap:20px}
.dlc-verifyScoreHead{display:flex;flex-direction:column;align-items:flex-start;gap:8px}
.dlc-verifyScoreHead h2{margin:0;font-size:21px;font-weight:680;color:var(--dlc-ink)}
.dlc-verifyScoreHead p{margin:0;font-size:13.5px;line-height:21px;color:var(--dlc-muted)}
.dlc-verifyBadge{display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 10px;border-radius:999px;font-size:11.5px;font-weight:650}
.dlc-verifyBadge.is-pass{background:var(--dlc-learned-bg);border:1px solid var(--dlc-learned-border);color:var(--dlc-green)}
.dlc-verifyStats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.dlc-verifyStat{padding:14px 16px;border-radius:12px;background:var(--dlc-surface-2);border:1px solid var(--dlc-border);display:flex;flex-direction:column;gap:4px}
.dlc-verifyStat strong{font-size:22px;line-height:26px;font-weight:700;color:var(--dlc-accent);font-variant-numeric:tabular-nums}
.dlc-verifyStat span{font-size:11.5px;color:var(--dlc-muted)}
.dlc-verifyPointsBox{display:flex;flex-direction:column;gap:10px}
.dlc-verifyPointsBox h3{margin:0;font-size:13px;font-weight:650;color:var(--dlc-muted)}
.dlc-verifyPointsList{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:7px}
.dlc-verifyPointsList li{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:10px;background:var(--dlc-surface-2);border:1px solid var(--dlc-border);font-size:13px}
.dlc-verifyPointsList li.is-solid .dlc-verifyPointIcon{color:var(--dlc-green)}
.dlc-verifyPointsList li.is-weak{background:var(--dlc-amber-bg);border-color:var(--dlc-amber-border)}
.dlc-verifyPointsList li.is-weak .dlc-verifyPointIcon{color:var(--dlc-amber-ink)}
.dlc-verifyPointIcon{flex:none;display:inline-flex;align-items:center}
.dlc-verifyPointText{flex:1;min-width:0;color:var(--dlc-ink)}
.dlc-verifyPointTag{flex:none;font-size:11px;font-weight:600;color:var(--dlc-muted)}
.dlc-verifyPointsList li.is-weak .dlc-verifyPointTag{color:var(--dlc-amber-ink)}
.dlc-verifyScoreActions{display:flex;flex-direction:column;gap:10px;padding-top:6px;border-top:1px solid var(--dlc-line)}
.dlc-verifyMainBtn{width:100%;min-height:40px;font-size:13.5px}
.dlc-verifyScoreSubActions{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap}

@media(max-width:640px){
  .dlc-verifyHead{padding:10px 14px;flex-wrap:wrap}
  .dlc-verifyBody{padding:16px 14px 32px}
  .dlc-verifyCard,.dlc-verifyScorecard{padding:18px 16px}
  .dlc-verifyStats{grid-template-columns:1fr}
}

/* Speech provider settings: status first, credentials second, preview last. */
.dlc-ttsReadiness{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 10px;padding:10px 12px;border:1px solid var(--dlc-border);border-radius:11px;background:var(--dlc-bg-subtle);font-size:12px;line-height:18px;color:var(--dlc-muted)}
.dlc-ttsReadiness strong{flex:none;font-size:11.5px;color:var(--dlc-ink)}
.dlc-ttsReadiness.is-ready{border-color:var(--dlc-accent-edge);background:var(--dlc-accent-soft);color:var(--dlc-ink)}
.dlc-ttsReadiness.is-missing{border-color:var(--dlc-danger-border);background:var(--dlc-danger-bg)}
.dlc-ttsReadiness.is-missing strong{color:var(--dlc-danger)}
.dlc-ttsTestRow{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;padding-top:2px}
.dlc-ttsTestButton{min-height:36px;padding:0 14px;border:1px solid var(--dlc-accent-edge);border-radius:9px;background:var(--dlc-accent-soft);color:var(--dlc-accent);font:inherit;font-size:12.5px;font-weight:550;cursor:pointer}
.dlc-ttsTestButton:hover:not(:disabled){border-color:var(--dlc-accent);background:var(--dlc-bg-surface)}
.dlc-ttsTestButton:focus-visible{outline:none;box-shadow:var(--dlc-focus-glow)}
.dlc-ttsTestButton:disabled{opacity:.5;cursor:default}
.dlc-ttsTestResult{font-size:12px;line-height:18px;color:var(--dlc-muted)}
.dlc-ttsTestResult.is-ok{color:var(--dlc-accent)}
.dlc-ttsTestResult.is-error{color:var(--dlc-danger)}
@media(prefers-reduced-motion:reduce){.dlc-ttsTestButton{transition:none}}

/* Classroom voice readiness: always explain text-only mode, and offer the next step in place. */
.dlc-startVoice{display:flex;flex-direction:column;align-items:flex-start;gap:7px;margin:12px 0 4px;padding:12px 14px;border:1px solid var(--dlc-accent-edge);border-radius:12px;background:var(--dlc-accent-soft);color:var(--dlc-ink)}
.dlc-startVoice strong{font-size:13px;line-height:19px}
.dlc-startVoice p{margin:0;font-size:12px;line-height:19px;color:var(--dlc-muted)}
.dlc-voiceConfigButton{min-height:34px;padding:0 13px;font-size:12px}
.dlc-voiceNotice{flex:none;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px 14px;width:calc(100% - 36px);max-width:980px;margin:0 auto 8px;padding:9px 12px;border:1px solid var(--dlc-accent-edge);border-radius:12px;background:var(--dlc-accent-soft);color:var(--dlc-ink);font-size:12px;line-height:18px}
.dlc-voiceNoticeText{flex:1;min-width:180px;display:flex;align-items:baseline;flex-wrap:wrap;gap:3px 9px}
.dlc-voiceNoticeText strong{flex:none;font-size:12px;color:var(--dlc-ink)}
.dlc-voiceNoticeText span{color:var(--dlc-muted)}
.dlc-voiceNoticeButton{flex:none;min-height:32px;padding:0 12px;border:1px solid var(--dlc-accent-edge);border-radius:8px;background:var(--dlc-bg-surface);color:var(--dlc-accent);font:inherit;font-size:12px;font-weight:600;cursor:pointer}
.dlc-ttsConfigBackdrop{position:fixed;inset:0;z-index:90;display:grid;place-items:center;padding:24px;background:color-mix(in srgb,var(--dlc-ink) 28%,transparent);backdrop-filter:blur(4px)}
.dlc-ttsConfigDialog{display:flex;flex-direction:column;width:min(640px,100%);max-height:min(760px,90vh);border:1px solid var(--dlc-border);border-radius:18px;background:var(--dlc-bg-surface);box-shadow:0 24px 70px color-mix(in srgb,var(--dlc-ink) 24%,transparent);overflow:hidden}
.dlc-ttsConfigHead{flex:none;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px 12px;border-bottom:1px solid var(--dlc-line)}
.dlc-ttsConfigHead h3{margin:0;font-size:17px;line-height:24px;font-weight:650;color:var(--dlc-ink)}
.dlc-ttsConfigClose{flex:none}
.dlc-ttsConfigHint{flex:none;margin:0;padding:10px 20px 0;font-size:12px;line-height:18px;color:var(--dlc-muted)}
.dlc-ttsConfigBody{flex:1;min-height:0;overflow:auto;padding:14px 20px 20px}
.dlc-ttsConfigBody form{margin:0}
.dlc-voiceConfigButton:focus-visible,.dlc-voiceNoticeButton:focus-visible,.dlc-ttsConfigClose:focus-visible{outline:none;box-shadow:var(--dlc-focus-glow)}
.dlc-voiceConfigButton,.dlc-voiceNoticeButton,.dlc-ttsConfigClose{transition:background-color 140ms cubic-bezier(.16,1,.3,1),border-color 140ms cubic-bezier(.16,1,.3,1)}
.dlc-voiceNoticeButton:hover,.dlc-voiceConfigButton:hover{border-color:var(--dlc-accent);background:var(--dlc-bg-surface)}
@media(max-width:520px){.dlc-voiceNotice{width:calc(100% - 20px);align-items:flex-start}.dlc-ttsConfigBackdrop{padding:10px}.dlc-ttsConfigDialog{max-height:94vh}.dlc-ttsConfigHead,.dlc-ttsConfigBody{padding-left:14px;padding-right:14px}}
@media(prefers-reduced-motion:reduce){.dlc-voiceConfigButton,.dlc-voiceNoticeButton,.dlc-ttsConfigClose{transition:none}.dlc-ttsConfigBackdrop{backdrop-filter:none}}

/* A written sentence is also the control for reading just that sentence. */
.dlc-stepSpeak{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;width:100%;margin:0;padding:0;border:0;border-radius:6px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
.dlc-stepSpeak .dlc-stepText{flex:1;min-width:0}
.dlc-stepReadCue{flex:none;margin-top:5px;font-size:10px;line-height:16px;font-weight:600;letter-spacing:.05em;color:var(--dlc-muted);white-space:nowrap;transition:color 140ms ease-out}
.dlc-stepSpeak:hover .dlc-stepReadCue,.dlc-stepSpeak:focus-visible .dlc-stepReadCue,.dlc-bnode.is-speaking .dlc-stepReadCue{color:var(--dlc-accent)}
.dlc-stepSpeak:focus-visible{outline:none;box-shadow:var(--dlc-focus-glow)}
@media(prefers-reduced-motion:reduce){.dlc-stepReadCue{transition:none}}

/* ==================== Desk polish: topbar pairs, balanced hero, wrapped route metadata ==================== */
.dlc-topActions>.dlc-iconButton.dlc-refreshButton{
  border:1px solid var(--dlc-border);border-radius:999px;background:var(--dlc-bg-surface);
  box-shadow:var(--dlc-shadow-pill),inset 0 1px 0 var(--dlc-inner-highlight);
}
.dlc-topActions>.dlc-iconButton.dlc-refreshButton:hover:not(:disabled){
  border-color:var(--dlc-accent-edge);background:var(--dlc-accent-soft);color:var(--dlc-accent);
}
.dlc-topActions>.dlc-iconButton.dlc-refreshButton:disabled{opacity:.55;cursor:default}

/* Subject trigger: room for the short route name without stealing nav width. */
.dlc-subjectTrigger{max-width:min(248px,30vw)}
.dlc-subjectTriggerText{flex:0 1 auto}

/* Home hero: balance long Chinese titles instead of leaving a 2-3 glyph orphan. */
.dlc-homeHero h1{
  font-size:clamp(28px,3.85cqw,38px);line-height:1.16;letter-spacing:-.022em;
  text-wrap:balance;overflow-wrap:break-word;
}
.dlc-homeHeroCopy>.dlc-homeNext{
  display:block;max-width:520px;margin:-14px 0 20px;font-size:12px;line-height:20px;
}
.dlc-briefRhythm h2{max-width:100%;-webkit-line-clamp:3;line-clamp:3}

/* Home subject cards: titles may take a second line; the plan meta stacks so
   neither the completion count nor the rhythm sentence gets crushed. */
.dlc-subjectName strong,.dlc-subjectName>span{
  display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;
  white-space:normal;overflow:hidden;text-overflow:clip;
}
.dlc-subjectRow{align-content:start}
.dlc-subjectPlan{
  flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:3px;
  padding-top:10px;margin-top:2px;
}
.dlc-subjectPlan strong{white-space:nowrap;font-weight:600;letter-spacing:.005em}
.dlc-subjectPlan>span{
  max-width:100%;white-space:normal;overflow:visible;text-overflow:clip;
  line-height:17px;color:var(--dlc-muted);
}

/* Plan page: the parallel-subject rail hugs its content instead of stretching
   into a tall empty wash; long route names and rhythm copy wrap in full. */
.dlc-planDetails{align-items:start}
.dlc-otherRoute{align-self:start}
.dlc-otherSubjectTop{align-items:flex-start}
.dlc-otherSubjectTop strong{
  display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;
  white-space:normal;overflow:hidden;text-overflow:clip;line-height:19px;
}
.dlc-otherSubjectTop span{flex:none;margin-top:1px}
.dlc-otherSubjectCard p{
  display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;
  white-space:normal;overflow:hidden;text-overflow:clip;line-height:18px;
}
.dlc-otherSubjectCard small{line-height:17px;white-space:normal}

.dlc-planBottom{
  display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;
  gap:4px 20px;padding-top:13px;font-size:12px;line-height:19px;
}
.dlc-planBottom>span{min-width:0;white-space:normal;overflow:visible;text-overflow:clip}
.dlc-planBottom>.dlc-planResearch{grid-column:1;grid-row:2;font-size:11.5px;color:var(--dlc-muted)}
.dlc-planBottom>.dlc-inlineLink{
  grid-column:2;grid-row:1 / span 2;align-self:center;justify-self:end;
  margin-top:0;white-space:nowrap;
}

/* Notes quick log: the collapsed bar is keyboard-operable and the closed
   drawer leaves the tab order instead of keeping hidden inputs focusable. */
.dlc-quickLogDrawer{
  visibility:hidden;
  transition:grid-template-rows .26s cubic-bezier(.22,1,.36,1),visibility 0s linear .26s;
}
.dlc-quickLog.is-expanded .dlc-quickLogDrawer{
  visibility:visible;
  transition:grid-template-rows .26s cubic-bezier(.22,1,.36,1),visibility 0s linear 0s;
}
.dlc-quickLogBar[role="button"]:focus-visible{
  outline:2px solid var(--dlc-accent);outline-offset:3px;border-radius:12px;
}

@container dlcpanel (max-width:1180px){
  .dlc-subjectTrigger{max-width:230px}
  .dlc-mapToolbarTools{width:100%;margin-left:0;justify-content:flex-start}
}
@container dlcpanel (max-width:1020px){
  .dlc-subjectTrigger{max-width:208px}
}
@container dlcpanel (max-width:860px){
  .dlc-subjectTrigger{max-width:220px}
}
@container dlcpanel (max-width:560px){
  .dlc-subjectTrigger{max-width:none}
  .dlc-planBottom{grid-template-columns:1fr;gap:5px}
  .dlc-planBottom>.dlc-inlineLink{grid-column:1;grid-row:3;justify-self:start;margin-top:3px}
  .dlc-otherRoute{max-width:none}
}
@media(prefers-reduced-motion:reduce){
  .dlc-quickLogDrawer,.dlc-quickLog.is-expanded .dlc-quickLogDrawer{transition:none}
}
.dlc-otherSubjectCard p,.dlc-subjectName>span,.dlc-subjectPlan>span{text-wrap:balance}
@media (max-width:860px){
  .dlc-homeHeroCopy>.dlc-homeNext{font-size:11.5px;line-height:19px}
}

/* Second-pass polish from the live UX review. */
.dlc-routeSwitch .dlc-routeStat small{
  max-width:12em;font-size:11px;font-weight:600;letter-spacing:.02em;color:var(--dlc-accent);
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.dlc-quickLog.is-expanded .dlc-recordHint{padding:9px 12px;margin-bottom:8px}
.dlc-quickLog.is-expanded .dlc-recordHint strong{display:none}
.dlc-quickLog.is-expanded .dlc-recordHint p{margin-top:0}
.dlc-briefInteractive{position:relative}
.dlc-briefOverlay{
  position:absolute;inset:0;z-index:2;width:100%;height:100%;padding:0;border:0;border-radius:inherit;
  background:transparent;cursor:pointer;
}
.dlc-briefOverlay:active:not(:disabled){transform:none}
.dlc-briefOverlay:focus-visible{outline:2px solid var(--dlc-focus-ring);outline-offset:2px}
.dlc-briefInteractive:has(.dlc-briefOverlay:focus-visible) .dlc-briefArrow{
  background:var(--dlc-accent-soft);color:var(--dlc-accent);transform:translateX(2px);
}
`;

    // --- lib/client/index.js ---
    let lectureViewMemory = false;
    let lectureSessionMemory = null;
    let lectureLessonMemory = null;
    let verifyViewMemory = false;
    let verifyLessonMemory = null;
    let deskViewMemory = 'panel';
    let layoutService = null;

    function useOverview() {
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

    function App({ ctx, t }) {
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

    function apply(ctx) {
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
    return module.exports;
  },
});
