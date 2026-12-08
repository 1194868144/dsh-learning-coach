/**
 * Host admission for the HTTP routes this plugin registers.
 *
 * Every route asks the composition's Connection service first:
 * `connection.requestRejection` applies the Web carrier's Host/Origin fence
 * (cross-site pages and DNS rebinding) together with its browser-session
 * authentication, so another origin can neither read nor drive the learning
 * store. The check runs before any handler work, so a refused request never
 * touches the data directory.
 *
 * A host without that service fails closed: registration waits for both
 * `webServer` and `connection`, and a handler that is reached without a usable
 * check answers 503 instead of running unguarded.
 */

/** Status used when the host exposes no usable admission check. */
export const ROUTES_UNAVAILABLE = 503

/**
 * The host's admission verdict for one request.
 * @param {object} host context the route was registered on
 * @param {import('node:http').IncomingMessage} request
 * @returns {number | undefined} HTTP status to refuse with, or undefined to proceed
 */
export function routeRejection(host, request) {
  const connection = host?.connection
  const check = connection?.requestRejection
  if (typeof check !== 'function') return ROUTES_UNAVAILABLE
  try {
    // The check reads request headers only; it must never throw into a route.
    const rejection = check.call(connection, { headers: request?.headers ?? {} })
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
 * Wrap a route handler so admission runs first.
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
