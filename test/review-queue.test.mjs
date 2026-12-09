import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'

/**
 * Regression coverage for the homepage "今日复习" queue.
 *
 * Reported defect (screenshot): the queue rendered as a default bullet list
 * whose rows were native <button> boxes — browser chrome, no hierarchy, and a
 * "共 8 项" header that silently showed 5 rows. This is a plain render function
 * plus CSS inside the browser bundle, so the contract is read from source.
 */

const SOURCE = await fs.readFile(new URL('../lib/client.js', import.meta.url), 'utf8')

function between(start, end) {
  const from = SOURCE.indexOf(start)
  assert.ok(from > 0, `missing source anchor: ${start}`)
  const to = SOURCE.indexOf(end, from)
  assert.ok(to > from, `missing source anchor after ${start}: ${end}`)
  return SOURCE.slice(from, to)
}

const CSS = between('/* Review queue: a ledger of due points', '.dlc-subjects{margin-top:24px}')
const MARKUP = between('dueTop.length > 0 ? h(\'section\'', "h('section', { className: 'dlc-subjects'")

test('the review queue is a ledger, not a bulleted list of native buttons', () => {
  assert.match(CSS, /\.dlc-reviewList\{list-style:none;margin:0;padding:0\}/)
  assert.match(CSS, /\.dlc-reviewItem\{[^}]*border:0/)
  assert.match(CSS, /\.dlc-reviewItem\{[^}]*background:transparent/)
  assert.match(CSS, /\.dlc-reviewItem\{[^}]*grid-template-columns:26px minmax\(0,1fr\) 140px 86px 16px/)
  assert.match(CSS, /\.dlc-reviewItem:hover\{background:rgba\(35,92,71,\.045\)\}/)
  assert.match(CSS, /\.dlc-reviewItem:focus-visible\{outline:2px solid var\(--dlc-green\)/)
  assert.match(CSS, /\.dlc-reviewMeta\{[^}]*border-left:1px solid #e3ebe4/)
  assert.match(CSS, /\.dlc-reviewPointText\{[^}]*font-size:12px/)
})

test('each row carries lesson, point, mastery and due status with editorial styling', () => {
  for (const className of [
    'dlc-reviewHead', 'dlc-reviewCount', 'dlc-reviewOrder', 'dlc-reviewBody',
    'dlc-reviewLesson', 'dlc-reviewPointText', 'dlc-reviewMeta', 'dlc-reviewMastery',
    'dlc-reviewMasteryTrack', 'dlc-reviewTimes', 'dlc-reviewDue', 'dlc-reviewGo',
  ]) {
    assert.ok(MARKUP.includes(className), `markup must use ${className}`)
  }
  assert.match(CSS, /\.dlc-reviewDue\.is-overdue\{[^}]*var\(--dlc-amber-bg\)/)
  assert.match(CSS, /\.dlc-reviewMasteryTrack i\{[^}]*background:var\(--dlc-green\)/)
  assert.ok(MARKUP.includes("item.overdueDays > 0 ? t('reviewOverdue'"), 'overdue rows keep their own pill')
  assert.ok(MARKUP.includes("t('reviewDueToday')"), 'rows due today must not claim an overdue day count')
})

test('the header count is honest and remaining rows are reachable', () => {
  assert.ok(MARKUP.includes("'aria-labelledby': 'dlc-review-title'"))
  assert.ok(MARKUP.includes("h('h2', { id: 'dlc-review-title' }, t('reviewQueueTitle'))"))
  assert.ok(MARKUP.includes('String(dueReview.length).padStart(2, \'0\')'))
  assert.ok(MARKUP.includes('dueReview.length > dueTop.length'), 'a truncated list needs a footer')
  assert.ok(MARKUP.includes("t('reviewQueueMore'"))
  assert.ok(MARKUP.includes("onNavigate('map', { dueOnly: true })"), 'the footer must lead to the due-filtered knowledge map')
  assert.equal(MARKUP.includes("className: 'dlc-card dlc-reviewQueue'"), false)
})

test('the queue stays readable at tablet and phone widths', () => {
  const narrow = between('@media(max-width:900px)', '@media(max-width:760px)')
  assert.match(narrow, /\.dlc-reviewItem\{grid-template-columns:26px minmax\(0,1fr\) auto[^}]*align-items:start/)
  assert.match(narrow, /\.dlc-reviewOrder\{padding-top:2px\}/)
  assert.match(narrow, /\.dlc-reviewMeta\{grid-column:2;grid-row:2/)
  assert.match(narrow, /\.dlc-reviewGo\{display:none\}/)

  const phone = between('@media(max-width:640px)', '@media(max-width:520px)')
  assert.match(phone, /\.dlc-reviewHead\{flex-direction:column/)
  assert.match(phone, /\.dlc-reviewItem\{grid-template-columns:22px minmax\(0,1fr\) auto/)
})

test('clicking a review row jumps to chat prefilled with that learning point for learn_review', () => {
  assert.ok(MARKUP.includes('onReviewLesson(item)'), 'review row must pass the full review item including point')
  assert.ok(SOURCE.includes('onReviewLesson: openReview'), 'home must wire review queue clicks to openReview')
  assert.ok(SOURCE.includes("t('reviewPointPrompt'"), 'openReview must prefill the review point prompt')
})
