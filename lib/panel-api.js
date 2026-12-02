/**
 * HTTP layer for the learning-coach panel.
 *
 * The panel is rendered inside the host webview; every route is same-origin.
 * This module centralizes fetch construction (JSON headers, error surfacing)
 * so client.js stays about rendering and hooks stay about scheduling.
 *
 * @module dsh-learning-coach/panel-api
 */

const ACCEPT_JSON = { accept: 'application/json' }

/** @param {{body?: unknown}} [init] */
export function jsonHeaders(init = {}) {
  return 'body' in init && init.body !== undefined
    ? { ...ACCEPT_JSON, 'content-type': 'application/json' }
    : { ...ACCEPT_JSON }
}

/**
 * @param {{fetchImpl?: typeof fetch, base?: string}} options
 */
export function createPanelApi({ fetchImpl = fetch, base = '' } = {}) {
  async function call(path, init = {}) {
    const response = await fetchImpl(base + path, {
      credentials: 'same-origin',
      ...init,
      headers: { ...jsonHeaders(init), ...(init.headers ?? {}) },
    })
    const body = await response.json().catch(async () => ({ ok: false, error: await response.text().catch(() => '') }))
    if (!response.ok) {
      throw new Error(body?.error || `HTTP ${response.status}`)
    }
    if (body && body.ok === false) {
      throw new Error(body.error || 'panel request failed')
    }
    return body
  }

  return {
    get: (path) => call(path),
    post: (path, payload) => call(path, { method: 'POST', body: JSON.stringify(payload ?? {}) }),
    overview: (subject) => call(`/dsh-learning-coach/api/overview${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`),
    knowledge: (subject) => call(`/dsh-learning-coach/api/knowledge?subject=${encodeURIComponent(subject)}`),
    progress: (payload) => call('/dsh-learning-coach/api/lecture/progress', { method: 'POST', body: JSON.stringify(payload) }),
    ttsConfig: () => call('/dsh-learning-coach/api/tts/config'),
    modelCatalog: () => call('/dsh-learning-coach/api/lecture/model'),
    askStream: (payload) => call('/dsh-learning-coach/api/lecture/ask', { method: 'POST', body: JSON.stringify(payload) }),
    lectureGenerate: (payload) => call('/dsh-learning-coach/api/lecture/generate', { method: 'POST', body: JSON.stringify(payload) }),
  }
}
