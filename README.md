# dsh-learning-coach

一个给 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 用的学习教练插件。

它把「学到哪了」从聊天记录里拿出来，落成本地计划；把「学会没有」变成可运行的验收或具体口头证据；再配一个只读学习面板、一张把学习点连起来的知识地图，和一节能听的 AI 讲义。下次打开 DSH，还能从上次停下的地方继续。

支持编程和非编程科目。编程类用命令验收，非编程类用讲解、练习和口头验收。

## 快速开始

要求 DSH 0.2.x、Node.js ≥ 22.19。

在 DSH 会话里安装：

```text
plugin_manager install_bundle target="dsh-learning-coach@0.10.1"
```

也可以从源码安装：

```bash
git clone https://github.com/1194868144/dsh-learning-coach.git
```

```text
plugin_manager install_bundle target="C:/Users/you/dsh-learning-coach"
```

然后**新开一个会话**，直接说：

- 「教我 Vue」
- 「带我学英语四级」
- 「继续学数学」

教练会先确认目标、基础和可投入时间，再用几个小问题探测起点，然后给出一份带阶段、小节、学习点和验收方式的计划。确认后才开始教学。

安装后左侧边栏会出现「学习面板」；顶部「讲义」进入发声课堂。升级时重新执行 `install_bundle` 即可，卸载不会删除学习数据。

npm 包页：https://www.npmjs.com/package/dsh-learning-coach

## 学习面板

侧边栏「学习面板」是当前科目的只读仪表盘，一屏回答四个问题：学什么、到哪了、下一步是什么、最近为什么卡住。

- **顶部**：在「面板 / 知识地图」之间切换、切换科目、刷新数据、进入讲义。
- **总览**：计划标题、目标、起点、基础与节奏、总进度、当前阶段，以及「继续本节」。
- **当前小节**：下一步学习点、验收命令、自测状态，右侧列出本节全部学习点。
- **学习路线**：各阶段完成度、当前阶段的小节，以及计划里缺学习点的地方。
- **最近记录**：完成、自测、验收、错题、笔记和起点探测的时间线。

面板不直接改学习状态。所有按钮只做导航或打开新会话；「继续本节」「开始本节」会打开一个新会话并预填提示，由你确认后发送。标记完成、记录错题、调整计划仍然在对话里走教练流程。

数据由 Host 的只读接口提供，浏览器端不直接读文件。主题跟随 DSH，不单独保存。

## 知识地图与起点探测

「知识地图」把计划里的阶段、小节和学习点连成一张可点的图，用来回答“这个点从哪来、学到哪、哪里还不稳”。

- 每个学习点是一个节点，绿色对勾表示已学，实心点表示已通过验收，橙色表示学过但验收没过；灰色是还没学。
- 点节点看详情：属于哪一节、验收和自测是否通过、证据是否因为改计划而失效，并可以直接「去这一节」。
- 地图只读；它展示的是 `plan.json` 里的事实，不额外推断并不存在的知识关系。
- 顶部会显示起点探测的结论：已经会什么、哪里是缺口。没有探测过时，可以直接从面板打开一段探测对话。

第一次建计划时，教练会先问 3-5 个短问题：回忆一个概念、解释一个“为什么”、做一次小迁移、说说自己最没把握的地方。探测不打分，也不在探测阶段开讲；用户不想做或完全零基础时可以跳过。

探测结果写进计划的 `goal.baseline`，后续排课会用它合并已经会的内容、把缺口排前面。还没有计划时，结果会暂存在 `probe.json`，创建计划时自动并入。

## AI 发声讲义

讲义不是把聊天记录念一遍，而是一份重新编排的分镜：一页一个学习点，画布上显示正在讲的口播稿，耳机里听的是同一段内容。

- 普通页面以 `narration` 为主文本：它既是 TTS 朗读稿，也是画布上的段落；`body` 和 `bullets` 只作导出/兼容备份，不再上画布。
- `code` 仍然单独显示为辅助材料；练习页显示题干和选项，不把答案提前写出来。
- 只有页面显式给出 `highlight` 时才标关键词，一页最多一处，且必须逐字出现在 `narration` 或 `code` 里。
- `steps` 是可选的黑板模式：一页 3–6 步，每步先 `say` 再 `write`，旁白由 `say` 拼接、画布按 `write` 一行行长出来。它适合明确要“板书”的时候；普通讲义不要用，否则画布显示的是板书而不是完整口播稿。
- 画布只显示当前正在讲的页；没讲到的内容不会提前透出。
- 一页讲完自动进入下一页；带练习的页要答完或跳过才继续。
- 语音播放到尾就翻页，不需要点两次播放。语音流卡住时会停止播放并提示点一次播放重试，不会一直假装“正在讲”。
- 支持拖动、滚轮缩放、导出 JPG。手动浏览后镜头不再抢，双击画布或点右下角路线按钮恢复跟随。
- 课堂不提供拖动跳页；回看上一页会恢复该页最后进度并暂停，不会清空重写。

### 课堂举手提问

听到不懂的地方，点底部「举手提问」：

1. 当前音频暂停，并记住页内精确进度。
2. 问题只围绕当前页和刚才的讲解发送。
3. 回答出现在右下角的小答疑窗里，不插入讲义、不移动当前页。
4. 「继续听课」从刚才那句接着播放，「再问一句」重新追问，「收起答疑」回到课堂。

本次讲义内保留最近 20 条问答，可点「历史」回看。历史只活在内存里：关闭讲义、刷新页面或载入另一份讲义即清空，不写入讲义文件，也不改变学习进度。

### 生成讲义

有两种入口：

- 在面板点「讲义」→「生成讲义」，进度直接显示在面板里，不会跳走。
- 在对话里说「把这一节做成讲义」，教练会调用 `learn_lecture_save` 保存分镜。

生成时会调用你选择的讲义模型，按学习点拆分页面；播放时逐页调用小米 MiMo TTS。生成或语音出错会显示原因和重试入口，不会只闪一下。

讲义是教学材料，不等于完成小节。完成仍然要走验收或 `learn_complete_lesson`。

## 设置：学习面板设置

讲义需要的模型和语音集中在 **DSH 设置 → 学习面板设置**，课堂播放页不再放设置按钮。

### 讲义模型

1. 选择服务商，再选择模型；只列出当前 DSH 已经配置好的 provider 和模型。
2. 模型支持推理强度时，可单独选择；留空表示由模型决定。
3. 保存后，生成讲义使用该选择。
4. 没有固定过模型时，会回退到 DSH 默认模型；模型调用失败会显示上游错误。

选择只写入本机学习目录的 `.lecture-model.json`，不保存 API Key。生成讲义通常用默认或中档强度即可，强度越高越慢。

### 小米 MiMo 语音

1. 填入小米 MiMo 的 API Key。
2. `sk-` 开头使用 `https://api.xiaomimimo.com/v1`；`tp-` 开头自动使用 `https://token-plan-cn.xiaomimimo.com/v1`。也可以手填 Base URL。
3. 音色留空使用 `mimo_default`；也可以填写官方 Voice ID，例如 `冰糖`、`Mia`、`Chloe`。
4. 回到讲义点「开始讲课」。

播放使用 24 kHz PCM16 流式接口，第一块音频到达就出声；非流式 WAV 仍保留给脚本调用，并带本地缓存。

API Key 只写入 `.tts-config.json`（权限 0600），浏览器只能读到「是否已配置」，读不到 Key 本身。语音合成会产生小米账号的调用费用。

音色与请求格式以[小米官方文档](https://mimo.mi.com/docs/zh-CN/quick-start/usage-guide/audio/speech-synthesis-v2.5)为准。

## 学习是怎么进行的

每个科目一份计划：阶段 → 小节。每节 4–8 个可独立讲清、可单独检查的学习点。

- **编程类**：在练习目录运行白名单验收命令，失败会记录，不能直接标完成。
- **非编程类**：按评分点问 2–3 道题，通过后把用户的具体表现写进 `evidence`。

两条硬规则：

1. **验收脚本先自证**：自动验收必须配 `acceptance.selfTest`。先证明「正解能过、骨架会挂」，再拿它验用户代码；自测失败会明确说明与用户代码无关。
2. **讲完必须停**：每个学习点结束发一张节奏卡——继续下一个点、这个点再讲透、先停。不选继续就不讲下一个点；整节结束也只做小结并询问下一步。

暂停是正常操作，不要求理由。下次从下一个未讲点接着来。

## 数据放在哪里

默认目录是 `~/study/learning`，每个科目一个子目录：

```text
~/study/learning/vue/
├── plan.json        # 计划与进度，唯一事实来源
├── plan.md          # 自动生成的人读视图，可删可重建
├── log.jsonl        # 追加日志：计划、起点探测、验收、完成、错题、笔记
├── probe.json       # 建计划前暂存的起点探测，并入计划后删除
├── lectures/        # 讲义分镜、生成进度
└── exercises/       # 练习、骨架、验收脚本
```

讲义相关文件：

```text
<dataDir>/<subject>/lectures/<lessonId>.json
<dataDir>/<subject>/lectures/<lessonId>.lecture-progress.json
<dataDir>/.tts-config.json
<dataDir>/.lecture-model.json
<dataDir>/.tts-cache/<hash>.wav
```

### 修改数据目录

插件包里的 `cordis.patch.yml` 只负责注册，不含 `dataDir`。自己的数据目录写在**当前 profile 的 `cordis.patch.yml`**：

| 系统 | 文件 |
| --- | --- |
| Windows 桌面版 | `C:\Users\<你>\.dsh\profiles\desktop\cordis.patch.yml` |
| macOS / Linux 桌面版 | `~/.dsh/profiles/desktop/cordis.patch.yml` |
| 其他 profile | `~/.dsh/profiles/<profile>/cordis.patch.yml` |

在顶层数组加一项：

```yaml
- id: learning-coach
  name: dsh-learning-coach
  config:
    dataDir: ~/study/learning
```

- Windows 路径用正斜杠（`D:/study/learning`）或双反斜杠，不要用单反斜杠。
- `~` 会展开成当前用户主目录。
- 建议写绝对路径；相对路径相对 DSH 进程的工作目录，容易跑偏。
- 从 0.3 及更早版本升级、旧数据在 `D:/study/learning` 的，把 `dataDir` 指过去再重启。

其他配置：

| 键 | 默认 | 说明 |
| --- | --- | --- |
| `dataDir` | `~/study/learning` | 科目目录的父目录 |
| `verifyAllow` | 见下 | 允许的验收命令首个可执行名 |
| `defaultTimeoutMs` | `120000` | 验收默认超时 |
| `outputTailChars` | `12000` | 返回给模型的输出尾部字符数 |

默认白名单覆盖常见技术栈：`node`、`npm`、`pnpm`、`yarn`、`bun`、`npx`、`deno`、`python`、`python3`、`pytest`、`go`、`cargo`、`rustc`、`java`、`javac`、`mvn`、`gradle`、`kotlin`、`dotnet`、`gcc`、`g++`、`clang`、`make`、`cmake`、`ruby`、`php`、`swift`、`elixir`、`lua`、`r`、`julia`。

加自己的运行器时，`verifyAllow` 会**替换**默认白名单，要把还需要的一起写上：

```yaml
- id: learning-coach
  name: dsh-learning-coach
  config:
    dataDir: ~/study/learning
    verifyAllow: [node, npm, python, gcc, make]
```

验收命令不允许 shell 串联、重定向、替换和换行；需要多步就写进 `package.json` 的 script 或独立脚本。工作目录必须在科目目录内，输出只保留尾部，超时会杀掉整个进程树。

## 常用工具

| 工具 | 作用 |
| --- | --- |
| `learn_status` | 列科目与进度，或读取某科目的完整计划和最近记录。 |
| `learn_probe` | 先测后学：给出探测题，或把已问到的起点写进 `goal.baseline`。 |
| `learn_plan_set` | 创建或整表替换计划；已有计划必须带 `expectedRevision`。 |
| `learn_lesson_progress` | 标记学习点已讲，或记录一条拓展。 |
| `learn_self_test` | 跑验收脚本自测，证明脚本本身严谨。 |
| `learn_verify` | 先确认自测有效，再运行验收命令。 |
| `learn_complete_lesson` | 完成或跳过；有自动验收时必须先通过，无自动验收时必须给 `evidence`。 |
| `learn_note` | 记录笔记、错题、卡点或想法。 |
| `learn_lecture_progress` | 更新讲义生成进度。 |
| `learn_lecture_save` | 保存结构化讲义分镜。 |

`learn_self_test` / `learn_verify` 失败时，先分清是**验收脚本**的问题还是用户代码的问题：自测没过就修脚本，不要拿用户当小白鼠。

## 开发

无构建步骤，`lib/` 直接是 ESM 源码，`lib/client.js` 由 DSH 模块加载器加载。

```bash
cd dsh-learning-coach
node --check lib/client.js
npm test
```

测试覆盖计划规范化、原子写、revision 保护、学习点与拓展上限、起点探测并入计划、知识地图节点与证据、命令白名单、超时、自测门禁、完成门槛、只读 overview/knowledge 路由、客户端 bundle、导航回归、讲义提示词与技能文本约束。

## 更新记录

- **0.10.1**：讲义画布改为显示口播稿，看到的和听到的是同一段讲解；`body`/`bullets` 退为导出备份，`steps` 保留为可选板书模式。
- **0.10.0**：新增知识地图：按阶段、小节展开学习点，显示已学、已验收、待巩固和证据失效；新增 `learn_probe` 先测后学，探测结果写进 `goal.baseline` 并影响排课。
- **0.9.9**：修复讲义自动翻页停在 99.9%、状态仍显示“正在讲”的问题；语音流卡住时明确停止并给出一次重试入口。
- **0.9.8**：讲义模型与 MiMo 语音迁入 DSH「学习面板设置」，课堂页移除设置入口；README 重写。

## 已知限制

- 单用户、本地文件；同科目写入由进程内锁串行化，跨进程不锁。
- 知识地图 v1 只连计划里已有的阶段、小节和学习点，不自动推断“先修关系”；缺口与顺序仍由教练在计划里表达。
- 非编程科目的验收是主观判断；评分点和 evidence 写具体，能减少争议。
- 规划与练习复用 DSH 的 `ask_user_question`；当前预设没有该工具时，退回文字选项。
- 学习过程不生成 DSH 任务清单；旧会话里的任务卡属于历史消息，不会自动消失。
- 白名单挡的是计划/prompt 注入带来的 shell 串联，不是安全沙箱；只运行你信得过的计划。
- Windows 是主要开发环境；Linux/macOS 理论可用，但超时杀进程树只在 Windows 特判。
- `plan.md` 是生成物，不要手改。

## License

MIT
