# dsh-learning-coach

给 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 用的学习教练插件：按科目保存一份可验收的学习计划，agent 按小节教学、出练习、跑验收、记错题，下次会话接着上次继续。

它解决的是“学一半就散”的问题：进度落成本地纯文本，不依赖聊天记录；每节尽量有能跑的命令验收，而不是“看完了就算学会”。

## 功能

- **按科目隔离**：`vue`、`java-web` 各自一份计划、日志和练习目录。
- **计划驱动**：阶段 → 小节，每节 4-8 个学习点，有目标、大纲和验收方式；改计划要带 revision，防止盲覆盖。
- **可执行验收**：`learn_verify` 在练习目录运行白名单命令；失败会记录，不能直接标记完成。
- **验收脚本先自证**：每份自动验收都要求配 `acceptance.selfTest`；`learn_verify` 会先确认自测通过，自测失败就中止并明确“与用户代码无关”，不拿用户当小白鼠。
- **完成门槛**：有验收的小节必须先通过验收，且验收后结构没被改过；没有自动验收的小节必须写 `evidence`。
- **讲完必须停**：验收通过后只做小结并询问“先拓展 / 进下一节”，不自动开讲下一节。
- **调研与拓展**：写计划前用 `web_search` / `web_fetch` 核对大纲与常见坑，链接记进 `sources`；核心点讲完后可按兴趣拓展，每节最多 2 块，讲完再要拓展会明确告知“本节知识点已讲完”。
- **规划用面板**：定目标、基础、时间、成功标准和计划确认都走 `ask_user_question` 的可点选项，用户也可以直接在面板里自定义回复；答完再调研、再落盘。
- **不刷任务清单**：学习过程不调用 `todo_write`，避免 DSH 任务卡一直挂着“进行中”；进度由 `learn_*` 记录并在正文里汇报。
- **纯文字输出**：不用 emoji 或符号当标签，重点、易错都用文字写。
- **错题与卡点**：`learn_note` 追加到 `log.jsonl`，下次开场自动带出来。
- **教练技能**：内置 `learning-coach` 技能，规定开场、定目标、讲解、提示分级、卡住拆节等流程。

v1 不含：插件自建的客户端面板、图表、间隔重复算法、打卡、云端同步、多用户。规划选项复用 DSH 内置的 `ask_user_question`，不是插件自己的 UI。

## 安装

要求 DSH 0.2.x、Node.js ≥ 22.19。

从 GitHub 克隆：

```bash
git clone https://github.com/1194868144/dsh-learning-coach.git
```

然后在 DSH 会话里用插件管理器安装克隆下来的目录（换成你的绝对路径）：

```text
plugin_manager install_bundle target="C:/Users/you/dsh-learning-coach"
```

安装后**新开一个会话**，说“教我 Vue”或“继续学 Vue”，agent 会加载 `learning-coach` 技能并调用 `learn_*` 工具。

升级时重新执行 `install_bundle` 即可；卸载用 `remove_bundle`，不会删除学习数据。

## 配置

`cordis.patch.yml` 默认：

```yaml
- insert:
    - id: learning-coach
      name: dsh-learning-coach
      config:
        dataDir: D:/study/learning
```

`D:/study/learning` 是开发机上的默认值，装到别的机器请覆盖成自己的目录（Windows 路径用正斜杠或双反斜杠）。

可在 profile 的 Cordis 配置里覆盖：

| 键 | 默认 | 说明 |
| --- | --- | --- |
| `dataDir` | `D:/study/learning` | 科目目录的父目录 |
| `verifyAllow` | 见下 | 允许的验收命令首个可执行名 |
| `defaultTimeoutMs` | `120000` | 验收默认超时（1000–600000） |
| `outputTailChars` | `12000` | 返回给模型的输出尾部字符数（2000–100000） |

默认白名单：`npm`、`pnpm`、`yarn`、`bun`、`npx`、`node`、`deno`、`go`、`cargo`、`python`、`python3`、`py`、`pytest`、`mvn`、`mvnw`、`gradle`、`gradlew`、`java`、`javac`、`dotnet`。

## 数据布局

```text
D:/study/learning/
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
- `progress.learnedPoints`：已讲学习点的 1-based 编号；`progress.extensions`：本节拓展，最多 2 块。
- `revision`：每次写计划 +1；`learn_plan_set` 对已有计划强制 `expectedRevision`。
- `structureKey`：标题/大纲/points/验收命令（含 selfTest）的指纹。改这些字段会让该节重开为 `todo`，旧自测与验收失效；只改阶段标题不会。
- 手改 `plan.json` 后建议调用一次 `learn_plan_set` 让 revision 和 `plan.md` 对齐；不要让 agent 用普通编辑工具改它。

## 工具

| 工具 | 作用 |
| --- | --- |
| `learn_status(subject?)` | 无参数列科目与进度；有参数返回目标、当前小节、学习点覆盖、拓展、自测状态、完整计划、最近日志与错题。 |
| `learn_plan_set(subject, plan, expectedRevision?)` | 创建或整表替换计划；新/改小节须 4-8 个点，自动验收须带 `selfTest`；命令须合法，未变动的旧小节保留原样。 |
| `learn_lesson_progress(subject, lessonId?, action, points?, title?)` | `teach` 标记学习点已讲；`extend` 记录拓展（先讲完核心点，最多 2 块）。 |
| `learn_self_test(subject, lessonId?, timeoutMs?)` | 跑 `acceptance.selfTest`，证明验收脚本“正解过、骨架挂”；结果写入 `lastSelfTest`。 |
| `learn_verify(subject, lessonId?, timeoutMs?)` | 自测未通过或已失效时先自动自测；通过后才跑验收命令，写 `lastVerify` 和日志。 |
| `learn_complete_lesson(subject, lessonId?, skipped?, reason?, evidence?)` | 完成/跳过；有验收时必须先通过验收，无验收时必须给 evidence；还有没标已讲的学习点时会警告。 |
| `learn_note(subject, lessonId?, kind, text)` | 追加 `note` / `mistake` / `blocker` / `idea`。 |

`learn_self_test` / `learn_verify` 返回失败时，说明的是**脚本**或**练习题面**的问题，要先修脚本再验用户代码；只有自测通过后跑出的失败才是用户代码的问题。

验收命令限制：

- 首个可执行名必须在白名单内（大小写不敏感，去掉路径和 `.exe`/`.cmd` 后缀）。
- 不允许 `;`、`&`、`|`、`<`、`>`、反引号、`$(` 和换行；引号内的这些字符会被忽略。
- 需要多步就写进 `package.json` 的 script 或一个脚本文件。
- 工作目录必须位于科目目录内（不允许 `..` 或绝对路径）。
- 输出只保留尾部，超时默认 120 秒；超时会杀掉整个进程树（Windows 用 `taskkill /T`）。

## 典型流程

1. 新会话说“教我 Vue”。
2. 教练用可选面板问目标、基础、时间、成功标准（也可以直接输入自定义答案），先联网核对大纲和常见坑，给出计划草案（每节 4-8 个学习点），再用面板确认。
3. 确认后 `learn_plan_set` 落盘（自动验收的小节必须带 `selfTest`）。
4. 建练习目录与 `selftest.mjs`，先 `learn_self_test` 证明脚本严谨（正解过、骨架/半对挂）。
5. 每节：讲一个学习点 → 小练习 → 标记 `learn_lesson_progress` … 讲完做整节练习 → `learn_verify` → 通过后 `learn_complete_lesson`。
6. 通过后停下小结，用面板问“先拓展本节、进入下一节，还是做两道综合题”；拓展最多 2 块，讲完再要拓展会告知本节知识点已讲完。
7. 下次会话：`learn_status` 自动带出进度、上次卡点和错题。

## 开发

```bash
cd E:/dsh-pugs-cj/dsh-learning-coach
node --test --test-isolation=none test/store.test.mjs test/verify.test.mjs test/tools.test.mjs test/skill.test.mjs
```

无构建步骤，`lib/` 直接是 ESM 源码。测试覆盖计划规范化/原子写/revision 保护/状态重开、学习点与拓展上限、命令白名单/超时/输出截断、自测门禁、工具层完成门槛与日志，以及技能文本约束（规划面板、禁用任务清单、无 emoji）。

## 已知限制

- 单用户、本地文件；并发写不同科目没问题，同一科目由进程内锁串行化，跨进程不锁。
- 规划面板复用 DSH 的 `ask_user_question`；当前预设没有这个工具时，教练退回“编号选项 + 自定义回复”的文字提问。
- 学习会话不再生成 DSH 任务清单；旧会话里已经出现的任务卡属于历史消息，不会自动消失，新会话不会再有。
- `learn_verify` 每次都会让 revision +1（因为写了 `lastVerify`）；自动补跑自测时会再 +1；改计划前重新 `learn_status`。
- 白名单挡的是计划/prompt 注入带来的 shell 串联，不是安全沙箱：`node -e`、`npm run` 本身就能执行任意代码。只运行你信得过的计划。
- Windows 为主要开发环境；Linux/macOS 理论可用，但超时杀进程树只在 Windows 特判。
- `plan.md` 是生成物，不要手改。
- 升级到 0.2 后，旧计划的 `structureKey` 因纳入 points/selfTest 会变化，可能需要重新自测与验收一次。
- 0.1 的旧计划（有自动验收、没有 `selfTest`）仍可原样读取和保存；但 `learn_verify` 会拒绝它，直到补上 `selftest.mjs` 与 `acceptance.selfTest`。一旦改动这一节（标题/大纲/points/验收命令），`learn_plan_set` 就会要求同时补 `selfTest`。

## License

MIT
