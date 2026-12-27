/**
 * Client-side API routes, abortable fetch helpers, and local persistence
 * for the browser panel.
 */

export const NS = 'learning-coach';
export const PANEL_ID = 'dsh-learning-coach';
export const ROUTE = '/dsh-learning-coach/api/overview';
export const KNOWLEDGE_ROUTE = '/dsh-learning-coach/api/knowledge';
export const LECTURE_ROUTE = '/dsh-learning-coach/api/lecture';
export const PROGRESS_ROUTE = '/dsh-learning-coach/api/lecture/progress';
export const GENERATE_ROUTE = '/dsh-learning-coach/api/lecture/generate';
export const MATERIAL_ROUTE = '/dsh-learning-coach/api/material';
export const PLAY_ROUTE = '/dsh-learning-coach/api/lecture/play';
export const MODEL_ROUTE = '/dsh-learning-coach/api/lecture/model';
export const ASK_ROUTE = '/dsh-learning-coach/api/lecture/ask';
export const TTS_ROUTE = '/dsh-learning-coach/api/tts';
export const TTS_STREAM_ROUTE = '/dsh-learning-coach/api/tts/stream';
export const TTS_CONFIG_ROUTE = '/dsh-learning-coach/api/tts/config';
export const TTS_TEST_ROUTE = '/dsh-learning-coach/api/tts/test';
export const DATA_DIR_ROUTE = '/dsh-learning-coach/api/settings/data-dir';
/** One-shot host → panel commands (the classroom opens through this). */
export const PANEL_COMMAND_ROUTE = '/dsh-learning-coach/api/panel-command';
export const PANEL_LOG_ROUTE = '/dsh-learning-coach/api/panel-log';
export const VERIFY_ROUTE = '/dsh-learning-coach/api/verify';
export const VERIFY_GENERATE_ROUTE = '/dsh-learning-coach/api/verify/generate';
export const VERIFY_ANSWER_ROUTE = '/dsh-learning-coach/api/verify/answer';
export const VERIFY_RUN_ROUTE = '/dsh-learning-coach/api/verify/run';
export const VERIFY_COMPLETE_ROUTE = '/dsh-learning-coach/api/verify/complete';
export const DATA_DIR_TIMEOUT_MS = 20000;
// The settings section can mount before the host has finished wiring this
// plugin's webServer routes, and the browser bundle can outlive the server
// module generation that registers them. A 404 in either window means
// "route not mounted", not "your provider is broken", so the model card
// retries briefly before it reports anything.
export const MODEL_ROUTE_RETRY_MS = 600;
export const MODEL_ROUTE_RETRIES = 2;

/* Keep the desk surface and the lecture page across panel remounts. */
export const lastOverviewSurface = { subject: null, data: null };
// The knowledge map is a second surface; reopening the panel on it should
// paint the same graph instead of an empty canvas while it revalidates.
export const lastKnowledgeSurface = { subject: null, data: null };

/**
 * The desk remembers its last subject across panel remounts. If that subject
 * was removed from the data directory while the desk was closed, the overview
 * comes back with a null plan while other real subjects remain. That is a
 * stale selection, not an empty workspace: let the caller fall back to the
 * overview's normal default instead of painting the "no plan" screen.
 */
export function overviewNeedsFallback(body, requestedSubject) {
  if (!requestedSubject || !body || body.plan) return false;
  const subjects = Array.isArray(body.subjects) ? body.subjects : [];
  return subjects.length > 0 && !subjects.some((item) => item?.subject === requestedSubject);
}

// Writes still in flight. A remount waits for them before asking for the
// overview, otherwise the GET can land first and read pre-exit progress.
export const pendingLectureWrites = new Set();

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

// Saving dataDir restarts the plugin, and the webServer can swallow the
// request without ever resolving or rejecting it. Every data-dir call
// carries a deadline so the settings form always unlocks again.
export async function requestDataDir(fetchImpl, { method = 'GET', body, timeoutMs = DATA_DIR_TIMEOUT_MS } = {}) {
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
export async function readJsonResponse(response, fallbackMessage) {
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
export async function loadModelCatalog(fetchImpl, messages, options = {}) {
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

export function lectureMarkerKey(subject, lessonId) {
  return `dlc:lecture-request:${subject}:${lessonId}`;
}

export function readLectureMarker(subject, lessonId) {
  try {
    const raw = window.localStorage.getItem(lectureMarkerKey(subject, lessonId));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Number.isFinite(parsed?.startedAt) ? parsed : null;
  } catch {
    return null;
  }
}

export function writeLectureMarker(subject, lessonId) {
  const marker = { startedAt: Date.now() };
  try { window.localStorage.setItem(lectureMarkerKey(subject, lessonId), JSON.stringify(marker)); } catch { /* private mode */ }
  return marker;
}

/**
 * Where the learner stopped in a lesson, so reopening the player resumes
 * the same page at the same second instead of replaying from page one.
 * Stored per subject+lesson; pageRatio is 0..1 within that page.
 */
export function lectureResumeKey(subject, lessonId) {
  return `dlc:lecture-resume:${subject}:${lessonId}`;
}

export function readLectureResume(subject, lessonId) {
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

export function writeLectureResume(subject, lessonId, pageIndex, pageRatio) {
  if (!subject || !lessonId || !Number.isInteger(pageIndex) || pageIndex < 0) return;
  try {
    window.localStorage.setItem(
      lectureResumeKey(subject, lessonId),
      JSON.stringify({ pageIndex, pageRatio: clamp(Number(pageRatio) || 0, 0, 1) }),
    );
  } catch { /* private mode */ }
}

export function clearLectureResume(subject, lessonId) {
  try { window.localStorage.removeItem(lectureResumeKey(subject, lessonId)); } catch { /* private mode */ }
}

export function clearLectureMarker(subject, lessonId) {
  try { window.localStorage.removeItem(lectureMarkerKey(subject, lessonId)); } catch { /* private mode */ }
}

/**
 * Persist one lecture position. Kept outside LectureView so the unmount and
 * pagehide paths can save without touching React state (the parent may
 * already be unmounted by then). Best-effort: playback must never stall on
 * a progress write.
 */
export function postLecturePosition(position) {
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
