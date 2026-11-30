# dsh-learning-coach

给 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 用的通用学习教练插件：编程和非编程科目都能带。按科目保存一份可验收的学习计划，agent 按小节教学、出练习、验收、记错题，下次会话接着上次继续。

它解决的是“学一半就散”的问题：进度落成本地纯文本，不依赖聊天记录；编程类尽量用能跑的命令验收，非编程类用讲解、练习和口头验收，而不是“看完了就算学会”。

## 功能

- **通用科目**：`vue`、`python`、`english`、`math`、`politics` 各自一份计划、日志和练习目录。
- **两条验收路径**：
  - 编程类：`learn_verify` 在练习目录运行白名单命令，失败会记录，不能直接标记完成；
  - 非编程类：讲解 + 练习 + 2-3 道口头/书面题，通过后把用户的具体表现写进 `evidence`。
- **计划驱动**：阶段 → 小节，每节 4-8 个学习点，有目标、大纲和验收方式；改计划要带 revision，防止盲覆盖。
- **验收脚本先自证**：每份自动验收都要求配 `acceptance.selfTest`；`learn_verify` 会先确认自测通过，自测失败就中止并明确“与用户代码无关”，不拿用户当小白鼠。
- **完成门槛**：有自动验收的小节必须先通过验收，且验收后结构没被改过；没有自动验收的小节必须写 `evidence`。
- **讲完必须停**：每个学习点练完都发一张节奏卡，“继续下一个点 / 这个点再讲透一点 / 先停”，不选继续就不讲下一个点；整节验收通过后也只做小结并询问下一步，不自动开讲下一节。
- **暂停是正常操作**：点“先停，今天到这”或直接说暂停即可，不要求理由；教练会记录停点，下次从下一个未讲点接着来。用户明确要求加快时，一次最多连讲两个点。
- **调研与拓展**：写计划前用 `web_search` / `web_fetch` 核对大纲（编程看官方文档，非编程看大纲/教材/课程标准）与常见坑，链接记进 `sources`；核心点讲完后可按兴趣拓展，每节最多 2 块。
- **规划与练习用面板**：定目标、基础、时间、成功标准和计划确认都走 `ask_user_question` 的可点选项；随堂练习、口头验收也出成单选、多选卡片，解释题用自定义回答。答完再调研、再落盘或判定。
- **不刷任务清单**：学习过程不调用 `todo_write`，避免 DSH 任务卡一直挂着“进行中”；进度由 `learn_*` 记录并在正文里汇报。
- **纯文字输出**：不用 emoji 或符号当标签，重点、易错都用文字写。
- **错题与卡点**：`learn_note` 追加到 `log.jsonl`，下次开场自动带出来。
- **教练技能**：内置 `learning-coach` 技能，规定开场、定目标、讲解、提示分级、卡住拆节等流程。
- **只读学习面板**：侧边栏“学习面板”入口，一屏看总进度、当前小节与学习点、学习路线和最近记录；只读展示，不直接改计划或日志。
- **面板与教练分工**：面板负责“看清到哪了、下一步学什么”，改学习状态仍然在对话里走教练的教学与验收流程。
- **AI 发声讲义**：把一节做成可播放的无限画布，一页一个学习点；屏幕上放短讲义，耳机里听小米 MiMo TTS 的讲解。新讲义可用 `steps` 把一页拆成 3–6 个讲解步：每步先 `say` 再 `write`，旁白由步骤拼成，黑板按讲课顺序一行行长出来，而不是先写一份总结再逐字念。只有页面显式给出 `highlight` 时才用手写高亮标出关键词；一页讲完自动进入下一页，带练习的页要答完才继续。支持拖动/缩放/导出 JPG；拖动或缩放后进入手动浏览，TTS 继续播放但镜头不再抢，双击或点右下角路线按钮恢复跟随。回看上一页会恢复该页最后进度并暂停，不会清空重写；整页会缩放适配，未讲到的页不显示。播放时不再提供上下节按钮或可拖动的进度条，一页讲完自动进入下一节；生成时面板内显示真实进度，生成或 TTS 出错会直接给出错误原因和重试入口。
- **讲义里的小练习**：需要检查理解时，某一页可以带一道单选题；题目和选项直接写在画布上，选完提交，答案、解释和“继续讲”都留在当前页面，不再弹出卡片；答完或跳过才能进入下一页。
- **课堂举手提问（P0）**：听到不懂的地方，点底部“举手提问”，播放会暂停在当前页并记住精确进度；回答直接出现在课堂的小答疑窗里，含短回答、2–4 条要点、可选代码和重点高亮，不再插入讲义或推动后面的页。可以“继续听课”从原句接着播放，或“再问一句”；本次讲义内保留最近 20 条问答历史，可随时回看，关闭讲义或刷新即清空，不写回讲义文件。

0.5 起提供只读学习面板；0.5.2 起每个学习点后默认停一次，并可点卡片暂停；0.6.0 起支持小米 MiMo 发声讲义和讲义内小练习；0.6.1 起音色不再写死，并增加讲义生成进度与接口错误提示；0.6.2 起生成超过 3 分钟没有新进度会提示停住；0.7.0 起讲义改为流式语音驱动的生长画布，并支持面板内生成和导出 JPG；0.7.1 起画布按音频线程实际播放进度推进，已写出的文字不会回退；0.7.2 起取消默认圈代码、改为显式 `highlight` 关键词，底部字幕只显示当前一句，并支持手动浏览时不被自动镜头拉回；0.7.3 起随堂练习直接写在画布上，不再弹出卡片，并禁用空格暂停；0.8.0 起讲义支持 `steps` 讲解步（说一步、写一步），强调标记更醒目，回看上一页恢复原进度而不重写，整页自动适配视野；0.9.0 起播放改为自动连播，移除上下节按钮和可拖动的进度跳转；0.9.1 起讲义模型可在面板内显式选择并调节推理强度；0.9.2 起移除旧版课堂问答面板，只保留讲义播放和内联练习；0.9.3 起课堂顶部不再显示模型选择，模型设置只在生成失败时进入；0.9.4 起加入 P0 课堂举手提问，暂停在当前页，继续听课时从原句接着播放；0.9.5 起答疑改为小窗内直接回答，不再插入讲义，未讲到的页不再提前显示，并要求回答不得照抄讲义；0.9.6 起课堂答疑保留本次讲义内的提问历史，可点“历史”回看最近 20 条，关闭讲义或刷新清空；0.9.7 起学习面板的“继续本节/开始本节”直接交给 workspace 新建会话，不再提前关闭面板中止导航，失败时会显示错误。不含图表、间隔重复算法、打卡、云端同步、多用户、声音克隆或语音输入。规划和练习的选项卡复用 DSH 内置的 `ask_user_question`，不是插件自己的 UI。

## 安装

要求 DSH 0.2.x、Node.js ≥ 22.19。

### 从 npm 安装（推荐）

在 DSH 会话里让 agent 执行：

```text
plugin_manager install_bundle target="dsh-learning-coach@0.9.7"
```

npm 包页：https://www.npmjs.com/package/dsh-learning-coach

### 从源码安装

从 GitHub 克隆：

```bash
git clone https://github.com/1194868144/dsh-learning-coach.git
```

然后在 DSH 会话里用插件管理器安装克隆下来的目录（换成你的绝对路径）：

```text
plugin_manager install_bundle target="C:/Users/you/dsh-learning-coach"
```

安装后**新开一个会话**，说“教我 Vue”“教我英语四级”或“继续学数学”，agent 会加载 `learning-coach` 技能并调用 `learn_*` 工具。

升级时重新执行 `install_bundle` 即可；卸载用 `remove_bundle`，不会删除学习数据。

## 学习面板

安装并启用插件后，左侧边栏会出现“学习面板”。打开后是当前科目的只读仪表盘：

- 顶部切换科目、刷新数据；有多个科目时按 `plan.json` 自动列出。
- 第一屏：计划标题、目标、基础与节奏、总进度、当前阶段和“继续本节”入口。
- 当前小节：下一步学习点、验收命令、最近一次自测状态；右侧列出本节全部学习点。
- 学习路线：各阶段完成度、当前阶段的三个小节，以及计划里缺学习点的小节提示。
- 最近记录：完成、自测、验收、错题、笔记等时间线；数据目录显示在最底部。

面板只读：所有按钮只做导航或打开新会话，不会修改 `plan.json` / `log.jsonl`。“继续当前小节”和“开始本节”会打开一个新会话，并把“继续某科目某小节”的提示预填到输入框，由你确认后发送。要标记完成、记录错题或调整计划，仍在对话里让教练调用 `learn_*` 工具。

主题跟随 DSH 的浅色/深色设置，不单独保存主题。新增或升级插件后，若侧边栏还没有入口，刷新一次页面或重启 DSH；安装后第一次打开需要先加载一次客户端 bundle。

数据由 Host 的只读接口 `GET /dsh-learning-coach/api/overview` 提供，浏览器端不直接读文件。没有计划时会显示空状态，引导去对话里创建第一份计划。

## AI 发声讲义（0.6.1+）

讲义不是把聊天记录直接念出来。教练会先写一份结构化分镜：每页有屏幕上的短讲义 `body`、TTS 朗读稿 `narration`、可选的代码 `code` 和单选题 `practice`，再用小米 MiMo TTS 逐页发声。一页一个学习点，画布上只显示当前正在讲的页，未讲到的页不会提前露出；讲完自动进入下一节，底部只保留播放/暂停，不再提供上下节或可点击的进度跳转。

更推荐用 `steps` 写教学页：一页 3–6 步，每步只有 `say`（这一步讲什么，1–3 句口语）和 `write`（讲完以后黑板上新增的短句或短行）。旁白由 `say` 自动拼接，黑板按 `write` 一步步长出来，所以“讲到哪、写到哪”是同一份内容，不再是一份黑板总结配另一份讲稿。可选的 `highlight` 必须逐字出现在某一步的 `write` 里，一页最多标一处；没有真正的重点就省略，不要因为页面上有代码就标。

课堂交互由两部分组成。内联练习每 2–3 页最多一道单选题，题目和选项直接写在画布上，答完或跳过才能继续。举手提问在底部 dock：点一下先暂停当前音频并记住页内进度，再把问题发给讲义模型；回答直接显示在右下的小答疑窗里，不插入讲义、不移动当前页，也不会提前露出后面的页。点“继续听课”会从刚才那句话接着播放，“再问一句”则清掉上一次回答重新提问。小窗右上角的“历史 N”会列出本次讲义问过的问题，点一条即可回看原回答；历史跨页保留，最多 20 条。播放器仍不提供拖动跳页。

答疑内容是这次讲义的内存状态，不写入 `lectures/<lessonId>.json`，也不改变学习进度。当前回答在切换页或收起小窗时清掉，但本次讲义内的历史会保留；只有关闭讲义、刷新页面或重新载入另一份讲义才全部清空。每次提问只带当前页和刚才的讲解作背景，并明确要求模型给新的解释、类比或例子，不能整句照抄讲义。

### 选择讲义模型与推理强度

DSH 本身不保证有默认模型，所以插件不把“默认模型”当成唯一答案。课堂播放页不再放模型入口；需要在生成失败时，点错误卡上的“更换模型”打开设置：

1. 先选服务商，再选模型；只会列出当前 DSH 已经配置好的 provider 和模型。
2. 模型支持推理强度时，可以单独选低/中/高；留空表示由模型自己决定。
3. 保存后，生成讲义使用这个选择。设置只写本机学习目录的 `.lecture-model.json`（权限 0600），不保存任何 API Key。
4. 如果还没选过，会临时回退到 DSH 默认模型；默认模型也为空时会明确提示先选模型，不再返回空回答。模型调用失败会显示上游错误原因。

生成讲义需要结构化输出，通常用模型默认强度或中档即可；强度越高，等待时间越长。

### 配置小米 MiMo TTS

1. 打开“学习面板”，点顶部“讲义”，再点右上角“音色与接口”。
2. 填小米 MiMo 的 API Key。`sk-` 开头的 Key 走 `https://api.xiaomimimo.com/v1`，`tp-` 开头的 Key 自动走 `https://token-plan-cn.xiaomimimo.com/v1`；也可以手填 Base URL。
3. 音色留空就用 `mimo_default`（由小米按集群选择实际音色）；也可以按官方文档填写任意 Voice ID，例如 `冰糖`、`Mia`、`Chloe`。插件不再内置固定音色列表。
4. 保存后回到讲义，点“开始讲课”。播放走 24 kHz PCM16 流式接口，第一块音频到达就开始出声；面板会按语音进度逐节点展开，不需要等整页合成完。

音色和请求格式以小米文档为准：https://mimo.mi.com/docs/zh-CN/quick-start/usage-guide/audio/speech-synthesis-v2.5 。播放使用 `mimo-v2.5-tts` 的流式 `pcm16`；旧的 `/api/tts` 非流式 `wav` 接口仍保留给脚本调用，并继续使用本地缓存。

API Key 只写入本机学习目录的 `.tts-config.json`（权限 0600），浏览器只拿得到“是否已配置”，拿不到 Key 本身。非流式 WAV 缓存在 `.tts-cache/`；流式播放为了尽快出声不落缓存。合成本身会产生小米账号的调用费用。

### 生成进度与报错

- 点“生成讲义”后，面板原地显示进度卡，不会跳走；Host 用你选定的讲义模型拆学习点、逐页写分镜，进度条按已写页数前进，完成后自动加载新讲义。
- 如果生成失败，进度卡会显示接口或保存错误，并提供“去对话查看”“重新生成”；超过 3 分钟没有新进度会提示可能卡住。
- 播放时的 TTS 错误显示在画布下方，不会只闪一下；可以重试当前页，或直接打开“音色与接口”检查 Key、Base URL 和音色。

### 怎么用

- 在对话里说“把这一节做成讲义 / 我想听你讲这一节”，教练会调用 `learn_lecture_save` 保存分镜。
- 打开学习面板，点“讲义”，按“开始讲课”；节点会随着这页语音依次出现，讲完自动进入下一页。
- 带练习的页在语音结束后把题目和选项写到画布上；要选一个答案并提交（或点“不会，先看解释”）才能继续。答错会显示正确答案和解释，但不会自动跳页。
- 听到不懂的地方，点底部“举手提问”。播放会暂停并记住当前句；提交问题后，回答出现在右下的小答疑窗，讲义页保持原位。点“继续听课”从原句接着讲，或点“再问一句”继续追问；点“收起答疑”收起小窗并回到当前页。问过的问题会留在本次讲义的历史里，点小窗右上角“历史 N”可以回看。
- 画布可以拖动、滚轮缩放；手动浏览后 TTS 继续播放，镜头不会再自动拉回，双击画布或点右下角路线按钮恢复跟随；点“导出 JPG”把整节课的画布导出成图片。
- 课堂播放页保留播放、举手提问、音色、导出和返回，不放模型选择；模型只在生成失败时通过“更换模型”进入。Esc 优先收起答疑，再返回面板；空格不会暂停，播放/暂停用底部按钮。进度段只显示位置，不能点击跳页。
- 讲义是教学材料，不是进度：完成小节仍然要走 `learn_verify` 或 `learn_complete_lesson`。

数据位置：

```text
<dataDir>/<subject>/plan.json
<dataDir>/<subject>/lectures/<lessonId>.json
<dataDir>/<subject>/lectures/<lessonId>.lecture-progress.json
<dataDir>/.tts-config.json
<dataDir>/.lecture-model.json
<dataDir>/.tts-cache/<hash>.wav
```

`.lecture-model.json` 只保存 `provider`、`model`、可选的 `reasoningEffort` 和更新时间；API Key 仍由 DSH 的模型服务商配置管理。举手提问的回答和历史只活在本次讲义的内存里，不新增数据文件；本次讲义内可回看，关闭讲义或刷新即清空。

第一版只支持小米 MiMo TTS，不做声音克隆、语音输入、多说话人；一页音频播完自动进入下一节，遇到练习页则等答完或跳过再继续。

## 配置：数据目录设在哪里

插件包里的 `cordis.patch.yml` 只负责把插件注册进 DSH，**不含 `dataDir`**。你自己的数据目录要写在**当前 profile 的 `cordis.patch.yml`** 里；升级或重装插件不会覆盖这个文件。

配置文件位置（DSH 配置目录下的 `profiles/<profile>/cordis.patch.yml`）：

| 系统 / 安装方式 | 文件 |
| --- | --- |
| Windows 桌面版（默认 `desktop` profile） | `C:\Users\<你的用户名>\.dsh\profiles\desktop\cordis.patch.yml` |
| macOS / Linux 桌面版 | `~/.dsh/profiles/desktop/cordis.patch.yml` |
| 其他 profile | `~/.dsh/profiles/<profile>/cordis.patch.yml` |

打开这个文件，在顶层数组里加一项（如果已经有 `learning-coach`，把 `config` 合并进去，不要重复加）：

```yaml
- id: learning-coach
  name: dsh-learning-coach
  config:
    dataDir: ~/study/learning
```

- Windows 路径用正斜杠（`D:/study/learning`）或双反斜杠（`D:\\study\\learning`）；YAML 里不要用单反斜杠转义。
- 也可以写 `~/study/learning`，插件会展开成当前用户的主目录。
- 建议写绝对路径；相对路径会相对 DSH 进程的工作目录解析，容易跑偏。

**默认值**：不配置时使用 `~/study/learning`（Windows 为 `C:\Users\<你>\study\learning`）。`dataDir` 下每个科目一个子目录。

从 0.3 及更早版本升级：旧默认值是开发机的 `D:/study/learning`。如果你的进度在那里，要么把目录搬到新的默认位置，要么在 profile 的 `cordis.patch.yml` 里把 `dataDir` 设成 `D:/study/learning`。改完重启 DSH 生效。

| 键 | 默认 | 说明 |
| --- | --- | --- |
| `dataDir` | `~/study/learning` | 科目目录的父目录 |
| `verifyAllow` | 见下 | 允许的验收命令首个可执行名 |
| `defaultTimeoutMs` | `120000` | 验收默认超时（1000–600000） |
| `outputTailChars` | `12000` | 返回给模型的输出尾部字符数（2000–100000） |

默认白名单覆盖常见技术栈：`node`、`npm`、`pnpm`、`yarn`、`bun`、`npx`、`deno`、`python`、`python3`、`py`、`pytest`、`go`、`cargo`、`rustc`、`java`、`javac`、`mvn`、`mvnw`、`gradle`、`gradlew`、`kotlin`、`kotlinc`、`scala`、`sbt`、`dotnet`、`gcc`、`g++`、`clang`、`clang++`、`make`、`cmake`、`ruby`、`php`、`swift`、`elixir`、`mix`、`lua`、`rscript`、`r`、`julia`。

需要别的运行器时，在 profile 的 `cordis.patch.yml` 里加 `verifyAllow`，它会**替换**默认白名单，所以要把还要用的运行器一起写上：

```yaml
- id: learning-coach
  name: dsh-learning-coach
  config:
    dataDir: ~/study/learning
    verifyAllow: [node, npm, python, gcc, make]
```

## 数据布局

```text
~/study/learning/
└── vue/
    ├── plan.json        # 计划与进度（唯一事实来源）
    ├── plan.md          # 自动生成的人读视图，可随时删掉重建
    ├── log.jsonl        # 追加日志：plan_set / verify / complete / note / mistake / blocker / idea
    └── exercises/
        └── s1-l1/       # 练习、骨架、验收脚本（由 agent 用普通文件工具创建）
```

`plan.json` 主要字段：

```json
{
  "subject": "vue",
  "title": "Vue 3 前端开发",
  "goal": { "summary": "...", "level": "...", "timeBudget": "...", "success": ["..."] },
  "revision": 3,
  "createdAt": "2026-01-01T00:00:00.000Z",
  "updatedAt": "2026-01-01T00:00:00.000Z",
  "stages": [
    {
      "id": "s1",
      "title": "基础",
      "lessons": [
        {
          "id": "s1-l1",
          "title": "第一个组件",
          "outline": "写一个计数器",
          "points": ["模板语法", "ref 与响应式", "事件绑定", "组件拆分"],
          "sources": ["https://vuejs.org/guide/"],
          "acceptance": {
            "command": "node check.mjs",
            "cwd": "exercises/s1-l1",
            "timeoutMs": 120000,
            "selfTest": { "command": "node selftest.mjs" }
          },
          "status": "todo",
          "progress": { "learnedPoints": [1, 2], "extensions": [{ "title": "对比 ref 与 reactive", "at": "..." }] },
          "lastSelfTest": { "pass": true, "at": "...", "exitCode": 0, "exerciseKey": "..." },
          "lastVerify": { "pass": true, "at": "...", "exitCode": 0, "structureKey": "..." }
        }
      ]
    }
  ]
}
```

- `status`：`todo` / `done` / `skipped`；当前小节 = 第一个 `todo`。
- `points`：4-8 个可独立讲清、可单独检查的学习点；少于 4 或多余 8 会被拒绝（v0.1 旧计划可暂时没有，补写时按新规则）。
- `acceptance`：可选。编程类写验收命令与 `selfTest`；非编程类省略，把练习交付物和 2-3 个口头题写进 `outline`。
- `progress.learnedPoints`：已讲学习点的 1-based 编号；`progress.extensions`：本节拓展，最多 2 块。
- `revision`：每次写计划 +1；`learn_plan_set` 对已有计划强制 `expectedRevision`。
- `structureKey`：标题/大纲/points/验收命令（含 selfTest）的指纹。改这些字段会让该节重开为 `todo`，旧自测与验收失效；只改阶段标题不会。
- 手改 `plan.json` 后建议调用一次 `learn_plan_set` 让 revision 和 `plan.md` 对齐；不要让 agent 用普通编辑工具改它。

非编程科目的练习目录不需要构建工程，例如：

```text
~/study/learning/english/exercises/s1-l1/
├── README.md      # 材料、题目、要求
├── answer.md      # 用户作答（也可以直接在对话里答）
└── rubric.md      # 评分点、参考答案、常见错误
```

## 工具

| 工具 | 作用 |
| --- | --- |
| `learn_status(subject?)` | 无参数列科目与进度；有参数返回目标、当前小节、学习点覆盖、拓展、自测状态、完整计划、最近日志与错题。 |
| `learn_plan_set(subject, plan, expectedRevision?)` | 创建或整表替换计划；新/改小节须 4-8 个点，自动验收须带 `selfTest`；命令须合法，未变动的旧小节保留原样。 |
| `learn_lesson_progress(subject, lessonId?, action, points?, title?)` | `teach` 标记学习点已讲；`extend` 记录拓展（先讲完核心点，最多 2 块）。 |
| `learn_self_test(subject, lessonId?, timeoutMs?)` | 仅自动验收：跑 `acceptance.selfTest`，证明验收脚本“正解过、骨架挂”；结果写入 `lastSelfTest`。 |
| `learn_verify(subject, lessonId?, timeoutMs?)` | 仅自动验收：自测未通过或已失效时先自动自测；通过后才跑验收命令，写 `lastVerify` 和日志。 |
| `learn_complete_lesson(subject, lessonId?, skipped?, reason?, evidence?)` | 完成/跳过；有自动验收时必须先通过验收，无自动验收时必须给 evidence；还有没标已讲的学习点时会警告。 |
| `learn_note(subject, lessonId?, kind, text)` | 追加 `note` / `mistake` / `blocker` / `idea`。 |
| `learn_lecture_progress(subject, lessonId, phase, done?, total?, message?, error?)` | 更新讲义生成进度（`planning` / `writing` / `saving` / `error`），供面板进度条读取。 |
| `learn_lecture_save(subject, lessonId, title, slides, ...)` | 保存结构化讲义分镜，校验学习点、练习与代码；成功后把进度标记为完成。 |

`learn_self_test` / `learn_verify` 返回失败时，说明的是**脚本**或**练习题面**的问题，要先修脚本再验用户代码；只有自测通过后跑出的失败才是用户代码的问题。

验收命令限制：

- 首个可执行名必须在白名单内（大小写不敏感，去掉路径和 `.exe`/`.cmd` 后缀）。
- 不允许 `;`、`&`、`|`、`<`、`>`、反引号、`$(` 和换行；引号内的这些字符会被忽略。
- 需要多步就写进 `package.json` 的 script 或一个脚本文件。
- 工作目录必须位于科目目录内（不允许 `..` 或绝对路径）。
- 输出只保留尾部，超时默认 120 秒；超时会杀掉整个进程树（Windows 用 `taskkill /T`）。

## 典型流程

1. 新会话说“教我 Vue”或“教我英语四级”。
2. 教练用可选面板问目标、基础、时间、成功标准（也可以直接输入自定义答案），先联网核对大纲和常见坑，给出计划草案（每节 4-8 个学习点），再用面板确认。
3. 确认后 `learn_plan_set` 落盘（自动验收的小节必须带 `selfTest`）。
4. 编程类：建练习目录与 `selftest.mjs`，先 `learn_self_test` 证明脚本严谨（正解过、骨架/半对挂）。非编程类：建 `README.md`、作答文件和 `rubric.md`，不建验收脚本。
5. 每节：讲一个学习点 → 小练习 → 标记 `learn_lesson_progress` … 讲完做整节练习。
6. 验收：
   - 编程类：`learn_verify` → 通过后 `learn_complete_lesson`；
   - 非编程类：按 `rubric.md` 问 2-3 道题 → 通过后 `learn_complete_lesson(evidence:"...")`。
7. 通过后停下小结，用面板问“先拓展本节、进入下一节，还是做两道综合题”；拓展最多 2 块，讲完再要拓展会告知本节知识点已讲完。
8. 下次会话：`learn_status` 自动带出进度、上次卡点和错题。

## 开发

```bash
cd E:/dsh-pugs-cj/dsh-learning-coach
node --test --test-isolation=none test/store.test.mjs test/verify.test.mjs test/tools.test.mjs test/skill.test.mjs test/config.test.mjs test/panel.test.mjs
```

无构建步骤，`lib/` 直接是 ESM 源码；客户端文件 `lib/client.js` 由 DSH 的模块加载器直接加载。测试覆盖计划规范化/原子写/revision 保护/状态重开、学习点与拓展上限、命令白名单/超时/输出截断、自测门禁、工具层完成门槛与日志、数据目录默认值/`~` 展开、只读 overview 路由与空状态、客户端 manifest，以及技能文本约束（通用科目、两条验收路径、规划与练习面板、禁用任务清单、无 emoji）。

## 已知限制

- 单用户、本地文件；并发写不同科目没问题，同一科目由进程内锁串行化，跨进程不锁。
- 非编程科目的验收是主观判断：教练按 `rubric.md` 对照，可能有偏差；把评分点写具体、evidence 写具体，能减少争议。
- 数据目录默认是 `~/study/learning`；从 0.3 升级且旧数据在 `D:/study/learning` 时，按“配置”一节把 `dataDir` 指过去，否则会看不到旧进度。
- 规划和练习面板复用 DSH 的 `ask_user_question`；当前预设没有这个工具时，教练退回“编号选项 + 自定义回复”的文字提问。
- 学习会话不再生成 DSH 任务清单；旧会话里已经出现的任务卡属于历史消息，不会自动消失，新会话不会再有。
- `learn_verify` 每次都会让 revision +1（因为写了 `lastVerify`）；自动补跑自测时会再 +1；改计划前重新 `learn_status`。
- 白名单挡的是计划/prompt 注入带来的 shell 串联，不是安全沙箱：`node -e`、`npm run` 本身就能执行任意代码。只运行你信得过的计划。
- Windows 为主要开发环境；Linux/macOS 理论可用，但超时杀进程树只在 Windows 特判。
- `plan.md` 是生成物，不要手改。
- 升级到 0.2 后，旧计划的 `structureKey` 因纳入 points/selfTest 会变化，可能需要重新自测与验收一次。
- 0.1 的旧计划（有自动验收、没有 `selfTest`）仍可原样读取和保存；但 `learn_verify` 会拒绝它，直到补上 `selftest.mjs` 与 `acceptance.selfTest`。一旦改动这一节（标题/大纲/points/验收命令），`learn_plan_set` 就会要求同时补 `selfTest`。

## License

MIT
