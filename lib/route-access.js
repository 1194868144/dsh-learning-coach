/**
 * Access control for the HTTP routes this plugin registers.
 *
 * DSH fences Web routes in one of two places, and this module fills only the
 * gap the running line leaves open.
 *
 * - DSH 0.3 moved the fence onto the Web server itself: `webServer.register`
 *   defaults every route to `auth: 'required'`, and `webServer.authorize` runs
 *   the Connection Host/Origin check (cross-site pages, DNS rebinding) together
 *   with the credential verdict *before* the route handler, answering 401/403/503
 *   on its own. That line publishes `connection.admit` and no longer publishes
 *   `requestRejection`. A request that reaches a route handler there has already
 *   been admitted, so asking again with a hand-built request shape can only
 *   refuse real users — which is exactly what the settings panel reported as
 *   "Route admission unavailable".
 * - DSH 0.2 had no fence of its own: `connection.requestRejection` was the only
 *   way for a plugin route to learn the Host's verdict, so the route has to ask
 *   it and refuse on its own.
 *
 * `admit` therefore marks a Host that already decided, and the guard defers to
 * that decision. Routes also register with `auth: 'required'` so the fence is
 * explicit instead of implied by a default. A Host with neither primitive has
 * no decision to defer to and nothing to ask: those routes answer 503 rather
 * than run unguarded, and registration still waits for `webServer` +
 * `connection`.
 */

/** Status used when the host exposes no usable access check. */
export const ROUTES_UNAVAILABLE = 503

/**
 * The Host's verdict for one request, as far as this plugin has to care.
 * @param {object} host context the route was registered on
 * @param {import('node:http').IncomingMessage} request
 * @returns {number | undefined} HTTP status to refuse with, or undefined to proceed
 */
export function routeRejection(host, request) {
  const connection = host?.connection
  if (connection === undefined || connection === null) return ROUTES_UNAVAILABLE
  // 0.3: the Web server already ran this check before dispatching to us.
  if (typeof connection.admit === 'function') return undefined
  const check = connection.requestRejection
  if (typeof check !== 'function') return ROUTES_UNAVAILABLE
  try {
    const rejection = check(request)
    return typeof rejection === 'number' ? rejection : undefined
  } catch {
    return ROUTES_UNAVAILABLE
  }
}

/** Refuse one request without touching the learning store. */
function refuse(response, status) {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  })
  response.end(JSON.stringify({
    ok: false,
    error: status === ROUTES_UNAVAILABLE ? 'Route admission unavailable' : 'Unauthorized',
  }))
}

/**
 * Wrap a route handler so access control runs before any handler work.
 * @param {object} host context the route was registered on
 * @param {(request: import('node:http').IncomingMessage, response: import('node:http').ServerResponse) => unknown} handler
 */
export function guardRoute(host, handler) {
  return function guardedRoute(request, response) {
    const rejection = routeRejection(host, request)
    if (rejection !== undefined) {
      refuse(response, rejection)
      return undefined
    }
    return handler(request, response)
  }
}
