import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const root = new URL('../', import.meta.url)
const read = (relative) => readFile(new URL(relative, root), 'utf8')
const zh = JSON.parse(await read('locale/zh.json'))
const en = JSON.parse(await read('locale/en.json'))

test('#5 settings expose provider readiness, protect preview, and notify a mounted classroom', async () => {
  const settings = await read('lib/client/pages/settings.js')
  const lecture = await read('lib/client/pages/lecture.js')
  const css = await read('lib/client/styles.css')

  assert.match(settings, /dlc-ttsReadiness \$\{form\.configured \? 'is-ready' : 'is-missing'\}/)
  assert.match(settings, /form\.reasonText \|\| t\('ttsKeyMissing'\)/)
  assert.match(settings, /disabled: saving \|\| testing \|\| dirty \|\| !stored\.configured/)
  assert.match(settings, /const cancelPreview = React\.useCallback\(\(\) => \{\s*previewAbortRef\.current\?\.abort\(\);[\s\S]*?previewSerialRef\.current \+= 1;[\s\S]*?stopPreview\(\);\s*setTesting\(false\);/)
  assert.match(settings, /body: JSON\.stringify\(\{ text: t\('ttsTestText'\) \}\),\s*signal: controller\.signal,/)
  assert.match(settings, /const blob = await response\.blob\(\)/)
  assert.match(settings, /window\.dispatchEvent\(new CustomEvent\('dlc:tts-config-changed', \{ detail: body \}\)\)/)

  assert.match(lecture, /window\.addEventListener\('dlc:tts-config-changed', onConfigChanged\)/)
  assert.match(lecture, /const onConfigChanged = \(event\) => \{[\s\S]*?boardStopVoice\(\);[\s\S]*?clearBoardVoiceCache\(\);[\s\S]*?setConfig\(body\);/)
  assert.match(lecture, /config && !config\.configured && deck && !ended \? h\('div', \{ className: 'dlc-voiceNotice', role: 'status' \}/)
  assert.match(lecture, /ttsConfigOpen \? h\('div', \{\s*className: 'dlc-ttsConfigBackdrop'/)
  assert.match(lecture, /h\(SpeechSettings, \{ t \}\)/)
  assert.match(lecture, /if \(ttsConfigOpen\) \{ closeTtsSettings\(\); return; \}/)
  assert.match(lecture, /if \(ttsConfigOpen \|\| askOpen \|\| shortcutOpen \|\| materialOpen \|\| sourcesOpen\) return;|if \(askOpen \|\| shortcutOpen \|\| materialOpen \|\| sourcesOpen \|\| ttsConfigOpen\) return;/)
  assert.match(lecture, /h\('button', \{ className: 'dlc-button dlc-secondary dlc-voiceConfigButton', type: 'button', onClick: openTtsSettings \}, t\('ttsConfigure'\)\)/)
  assert.match(lecture, /boardMode && config && !config\.configured \? t\('boardStartTextOnly'\) : t\('boardStart'\)/)
  assert.match(css, /\.dlc-ttsReadiness\{/)
  assert.match(css, /\.dlc-ttsReadiness\.is-missing\{/)
  assert.match(css, /\.dlc-ttsTestRow\{/)
  assert.match(css, /@media\(max-width:520px\)\{[^\n]*\.dlc-ttsConfigBackdrop\{padding:10px\}/)
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)\{[^\n]*\.dlc-ttsConfigBackdrop\{backdrop-filter:none\}/)
  for (const locale of [zh, en]) {
    for (const key of ['ttsConfigure', 'ttsConfigTitle', 'ttsConfigClose', 'ttsConfigInPlayerHint', 'ttsInClassMissing', 'ttsNotConfiguredTitle', 'ttsTestUnsaved', 'ttsTestPlaying', 'ttsTestEmpty', 'ttsOpenAIVoiceHint']) {
      assert.ok(locale.panel[key], `missing locale key ${key}`)
    }
  }
})

test('#6 every visible board sentence has an explicit read action with its own playback mode', async () => {
  const board = await read('lib/client/board.js')
  const lecture = await read('lib/client/pages/lecture.js')
  const css = await read('lib/client/styles.css')

  assert.match(board, /export function BoardNode\([\s\S]*?onSpeak = null/)
  assert.match(board, /const readable = visible && typeof onSpeak === 'function'/)
  assert.match(board, /readable\s*\? h\('button', \{[\s\S]*?className: 'dlc-stepSpeak'[\s\S]*?onClick: \(\) => onSpeak\(node\)[\s\S]*?className: 'dlc-stepText'[\s\S]*?className: 'dlc-stepReadCue'[\s\S]*?t\('boardSentencePlay'\)/)
  assert.match(board, /\)\s*:\s*h\('p', \{ className: 'dlc-stepText' \}, inkText\(node\.text\), caret\)/)
  assert.match(lecture, /onSpeak: boardMode && started && !ended \? playBoardSentence : null/)
  assert.match(lecture, /const positions = single\s*\? \[\[target, cursor\]\]\s*: boardVoiceSequence\(/)

  const singleStart = lecture.indexOf('if (single) {', lecture.indexOf('onEnded: () =>'))
  const continuousStart = lecture.indexOf('// The final clip of this run', singleStart)
  assert.ok(singleStart > 0 && continuousStart > singleStart, 'single and continuous endings must both exist')
  const singleEnding = lecture.slice(singleStart, continuousStart)
  assert.match(singleEnding, /boardSingleRef\.current = false/)
  assert.match(singleEnding, /setBoardPlaying\(false\)/)
  assert.match(singleEnding, /return;/)
  assert.equal(singleEnding.includes('boardStepRef'), false)
  assert.match(lecture.slice(continuousStart), /boardStepRef\.current\?\.\(1, \{ keepOverview: true \}\)/)
  assert.match(lecture, /if \(boardPlaying && !boardSingleRef\.current\) boardAutoRef\.current = true/)
  assert.match(lecture, /startBoardVoice\(index, Math\.max\(0, boardCursorRef\.current\), \{ single \}\)/)
  assert.match(lecture, /startBoardVoice\(index, Math\.max\(0, boardCursorRef\.current\), \{ single: boardSingleRef\.current \}\)/)
  assert.match(lecture, /startBoardVoice\(index, cursor, \{ single: true \}\)/)
  assert.match(lecture, /if \(!config\?\.configured\) \{\s*openTtsSettings\(\);\s*return;\s*\}/)
  assert.ok([...lecture.matchAll(/provider: config\?\.provider, baseURL: config\?\.resolvedBaseURL \|\| config\?\.baseURL,/g)].length >= 2, 'both prepare and retry must key by provider identity')
  for (const key of ['boardSentencePlay', 'boardSentencePlayHint']) {
    assert.ok(zh.panel[key] && en.panel[key])
  }
  assert.match(css, /\.dlc-stepSpeak\{/)
  assert.match(css, /\.dlc-stepReadCue\{/)
  assert.match(css, /\.dlc-stepSpeak:focus-visible\{/)
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)\{\.dlc-stepReadCue\{transition:none\}\}/)
})
