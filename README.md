# dsh-learning-coach

> **给 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 装一位不会忘事的私人学习教练。**

[![npm](https://img.shields.io/npm/v/dsh-learning-coach)](https://www.npmjs.com/package/dsh-learning-coach)
[![license](https://img.shields.io/github/license/1194868144/dsh-learning-coach)](LICENSE)

支持 **Windows / Linux**（DSH `0.2.x`、`0.3.x` & `0.4.x`，Node.js `>= 22.19.0`；不运行于 macOS），编程与非编程科目通用。把「学到哪了」从聊天记录里拿出来，把「学会没有」变成可验证的事实。

---

## 实机预览

### AI 发声板书课堂（支持本地资料溯源、手绘重点与代码显影）

![AI 发声板书课堂](assets/screenshot-board.png)

### 面板内沉浸式验收室（互动闯关、公式排版、Rubric 批改与 3 级提示）

![面板内沉浸式验收室](assets/screenshot-verify.png)

---

## 核心能力

- **起点探测与学习计划**：输入 `/learning-coach` 启动教练，先做 3–5 题摸清起点，再生成分阶段、每节 4–8 个核心学习点的可执行计划，跳过已会内容、前置补缺。
- **AI 发声板书课堂**：一页一个学习点，支持小米 MiMo 与标准 OpenAI 兼容 `/audio/speech`（含无需 Key 的本机服务）边讲边写；可点任意一句单独朗读，也可用 4 档倍速连续播放，预合成不卡顿，带手绘重点标记、代码语法高亮与一键复制、断点续播、随时「举手提问」与浅色纸面导出 JPG。
- **用自己的资料备课**：支持导入本地 Markdown、DOCX 与带文字层 PDF（≤25 MB），按章节/物理页选范围备课；严格服务端字数预算，每页引文逐字核验原文出处，防编造、防越界。
- **面板内沉浸式验收室**：
  - **非编程 / 概念节**：面板内直接出 3–5 道互动题（单选 / 多选 / 判断零延迟判分，简答 / 计算 / 迁移题按 Rubric 逐条要点批改），内置轻量数学公式排版、键盘快选、3 级渐进提示与通关成绩单；
  - **编程实操节**：面板内一键跑通自测与验收脚本，失败时按报错日志获取 1–3 级引导提示；
  - 顶栏保留「去对话验收」兜底入口；通关后自动写回计划进度、结构化 `evidence`、错题本与间隔重复复习卡。
- **知识地图与错题复习**：可视化查看每个学习点的已学 / 已验收 / 待巩固状态；支持三套护眼纸面色板与 DSH 深浅色自动跟随。

---

## 快速安装与使用

### 1. 安装（推荐 npm）

在 DSH 的 **插件 → 添加插件** 输入 `dsh-learning-coach` 安装，或在命令行执行：

```bash
dsh plugin --profile web add dsh-learning-coach
```

> 也支持直接填入仓库地址 `https://github.com/1194868144/dsh-learning-coach`；卸载不会删除你的本地学习数据。

### 2. 开始第一课

新开一个会话，先输入 `/learning-coach` 唤起教练（**仅手动触发**，平时不打扰普通对话），再说出目标即可：

```text
/learning-coach
教我高等数学 / 教我 Vue 3 / 带我学英语四级
```

之后点左侧边栏 **学习面板**，即可在「学习首页 / 知识地图 / 学习计划 / 错题与笔记 / 板书课堂 / 验收室」之间完整闭环。

### 3. 课堂里的语音与点读

- **还没有配置语音**：板书课堂会显示「语音还没准备好」，可以直接点「配置语音」在课堂内完成设置，也可以选择「仅看文字」继续阅读；不会拦住学习进度。
- **连续播放**：点「播放」或按空格，声音讲到哪里、板书写到哪里；暂停、继续、4 档倍速和跨页续播都用于连续课堂。
- **逐句点读**：点任意一句已出现的板书，只重读这一句，不移动步骤；点「下一步」或 `→` / `↓`，会先停下当前声音、亮出新的一句并只读这一句，读完自动停住。跨页时读新页的第一句；随堂练习未完成时停在本题，做到最后一步则不再发声；`←` / `↑` 只回看，不朗读。
- **选择语音服务**：小米 MiMo 保留原有账号与口播风格；标准 OpenAI 兼容服务使用 `/audio/speech`，支持本机无需 Key 的 TTS，也可以填写云端服务的 Base URL、可选 Key、模型、音色与输出格式。保存后可先试听，课堂会立即使用新配置。

---

## 数据与配置

- **数据位置**：默认保存在本机 `~/study/learning/<subject>/`（纯文本 `plan.json`、`log.jsonl`、`lectures/`、`materials/`、`verifies/`、`exercises/`），可在 **DSH 设置 → 学习面板设置** 中一键迁移目录、选择讲义模型，以及配置小米 MiMo 或 OpenAI 兼容 TTS 的地址、模型、音色、格式与试听。
- **本地访问保护**：全部面板路由（`/dsh-learning-coach/api/*`）均经 `auth: 'required'` 与同源准入校验（同时兼容 DSH 0.2、0.3 与 0.4），外部网页无法读写学习数据；API Key 仅存本机、不回传浏览器，切换提供方或修改 Base URL 时会清空旧 Key，且不跟随上游重定向。

<details>
<summary>手动修改数据目录与发布说明（进阶）</summary>

- **手动指定 `dataDir`**：在当前 profile 的 `cordis.patch.yml` 顶层数组追加：
  ```yaml
  - id: learning-coach
    name: dsh-learning-coach
    config:
      dataDir: ~/study/learning
  ```
- **发布流程**：推送 `vX.Y.Z` 标签触发 GitHub Actions 双平台测试、npm 发布与 GitHub Release，详见 [docs/RELEASING.md](docs/RELEASING.md)。

</details>

---

## 更新记录

- **0.19.2**：修复板书单句校验对阶乘与代码式感叹号的误判（[#9](https://github.com/1194868144/dsh-learning-coach/pull/9)）。
  - **阶乘不再截断整节板书**：`n!`、`(n+1)!`、`n!!` 等写在自然语言里时不再被当成句末；像 `先看 n! 再算。第一步。` 这样的真实多句仍会拒绝，保存原文不变。感谢 @chenoye 从高数复习场景贡献的修复。
  - **代码里的 `!` 不再当句末**：`a != b`、`!flag`、`!(a && b)`、`red!important` 这类 `say` 可以正常保存，`Stop! Important.` 等真实感叹句仍会被拒绝；只放宽校验，不改写原文。新增 12 项边界测试，板书测试 80 项通过。
- **0.19.1**：补全板书「逐句点读」的下一步行为，并补充课堂语音使用说明（[#6](https://github.com/1194868144/dsh-learning-coach/issues/6)）。
  - **下一步只读新的一句**：点「下一步」或按 `→` / `↓` 会停止当前声音、只播放刚出现的那一句，然后自动停住；跨页读新页第一句，未完成的随堂练习与讲义末尾不会自动开读，`←` / `↑` 只回看。连续播放、句内暂停/继续、倍速和重试语义不变。
  - **更清楚的首次使用路径**：README 新增课堂语音与点读指南，区分「播放」的连续课堂和单句朗读/下一步的点读节奏，并说明未配置语音时如何在课堂内配置、试听或仅看文字。
- **0.19.0**：让语音配置更容易发现，也让课堂支持多家 TTS（[#5](https://github.com/1194868144/dsh-learning-coach/issues/5)、[#6](https://github.com/1194868144/dsh-learning-coach/issues/6)、[#7](https://github.com/1194868144/dsh-learning-coach/issues/7)）。
  - **未配置语音引导**：板书课堂在语音未就绪时显示明确提示与「配置语音」入口；可直接在课堂内打开同一套语音设置、保存并试听，新配置立即同步到已打开的面板。仍可选择仅看文字，工具说明会如实报告语音状态。
  - **逐句点读**：每一句已出现的板书都有独立的朗读按钮，只重读这一句，不移动进度、不自动跳下一页；连续播放、暂停/继续、倍速与断点行为保持不变。
  - **多 TTS 后端**：新增标准 OpenAI 兼容 `/audio/speech` 提供方，可连接无需 Key 的本机服务（如 Kokoro），也可使用云端 Bearer Key；按服务支持配置模型、音色、格式与 PCM→WAV，缓存按提供方、地址、模型、音色、格式和凭据隔离。
> 完整历史见 [docs/CHANGELOG.md](docs/CHANGELOG.md)。

---

## 设计致谢

视觉与画布交互风格受 [**dsh-lan-canvas**](https://github.com/lanlan0811/dsh-lan-canvas) 启发（无代码依赖）。

## License

MIT
