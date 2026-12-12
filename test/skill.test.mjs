import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const skill = await readFile(new URL('../skills/learning-coach.md', import.meta.url), 'utf8')

test('planning questions use the ask_user_question panel with custom replies', () => {
  assert.match(skill, /ask_user_question/)
  assert.match(skill, /自定义回复/)
  assert.match(skill, /multi_select/)
  assert.match(skill, /id:"goal"/)
})

test('new subjects start with a baseline probe instead of a self-reported level', () => {
  assert.match(skill, /先探测起点/)
  assert.match(skill, /先探测后规划/)
  assert.match(skill, /learn_probe/)
  assert.match(skill, /goal\.baseline/)
  assert.match(skill, /probe\.json/)
  assert.match(skill, /不打分、不评判/)
  assert.match(skill, /探测结果要真的影响计划/)
})

test('practice and oral checks use single, multi, and custom-answer cards', () => {
  assert.match(skill, /小练习与口头验收：选项卡优先/)
  assert.match(skill, /multi_select:true/)
  assert.match(skill, /省略 `options`/)
  assert.match(skill, /跳过不是答对/)
  assert.match(skill, /不能标成“\(Recommended\)”/)
  assert.match(skill, /l07-p1-q5/)
  assert.match(skill, /有 `ask_user_question`，却把小练习或口头验收写成/)
})

test('coach hard-stops after every point and makes pausing a first-class choice', () => {
  assert.match(skill, /每个点后的呼吸点/)
  assert.match(skill, /一条 assistant 消息只推进一个点/)
  assert.match(skill, /开场卡发完停下/)
  assert.match(skill, /还是先停/)
  assert.match(skill, /pace-<lessonId>-p<n>/)
  assert.match(skill, /继续下一个点/)
  assert.match(skill, /进入整节练习/)
  assert.match(skill, /这个点再讲透一点/)
  assert.match(skill, /先停，今天到这/)
  assert.match(skill, /暂停与收尾/)
  assert.match(skill, /不要求理由/)
  assert.match(skill, /节奏卡只当摆设/)
})

test('lectures are a board classroom: one written line per step, practice holds, playback rules', () => {
  assert.match(skill, /## 讲义与发声播放/)
  assert.match(skill, /板书课堂/)
  assert.match(skill, /一页一个学习点/)
  assert.match(skill, /说一句、板上就出现这一句/)
  assert.match(skill, /`codeLines`/)
  assert.match(skill, /`figureFrame`/)
  assert.match(skill, /`marks`/)
  assert.match(skill, /必须写 `covers`/)
  assert.match(skill, /不要念答案/)
  assert.match(skill, /答完或跳过才能继续/)
  assert.match(skill, /不要在聊天里复述讲义/)
  assert.match(skill, /讲义不是进度事实/)
  assert.match(skill, /learn_lecture_save\(subject:"vue", lessonId:"l07"/)
})

test('coach covers both programming and non-programming subjects', () => {
  assert.match(skill, /编程和非编程/)
  assert.match(skill, /非编程科目/)
  assert.match(skill, /口头验收/)
  assert.match(skill, /evidence/)
  assert.match(skill, /rubric\.md/)
  assert.match(skill, /非编程小节不写 `acceptance`/)
  assert.doesNotMatch(skill, /你的角色是编程学习教练/)
})

test('programming acceptance is chosen by technology stack', () => {
  assert.match(skill, /按技术栈选命令/)
  for (const command of ['node check\\.mjs', 'pytest', 'mvn test', 'go test', 'cargo test', 'dotnet test', 'make test']) {
    assert.match(skill, new RegExp(command))
  }
})

test('coaching never creates a DSH todo list', () => {
  assert.match(skill, /不要调用 `todo_write`/)
  assert.match(skill, /不建任务清单/)
})

test('skill uses no emoji or decorative markers', () => {
  const found = skill.match(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}]/gu)
  assert.equal(found, null, `found: ${found?.join(' ')}`)
})

test('saying "start" opens the classroom instead of probing again', () => {
  assert.match(skill, /learn_enter_classroom/)
  assert.match(skill, /进课堂/)
  assert.match(skill, /只回一句“课堂已打开，按开始上课”/)
  assert.match(skill, /已经记录过 `goal\.baseline` 的科目不要再探测/)
  assert.match(skill, /用户说“开始”不是探测信号/)
  assert.match(skill, /不要先出一张摸底题/)
})
test('the standard lesson loop enters the classroom before it teaches', () => {
  assert.match(skill, /4\. \*\*进课堂\*\*/)
  assert.match(skill, /5\. \*\*逐点教学\*\*（核心循环，每点一轮；讲解发生在课堂里）/)
  assert.match(skill, /讲解发生在课堂里/)
  assert.match(skill, /不要先在聊天里写练习脚手架/)
  assert.match(skill, /就在聊天里讲 \/ 不要讲义/)
  assert.match(skill, /生成了讲义却没进课堂/)
})

test('board authoring requires codeLines whenever a page has code', () => {
  assert.match(skill, /这一页有 `code` 就必须至少一步写 `codeLines`/)
  assert.match(skill, /那是漏写，不是排版选择/)
})
