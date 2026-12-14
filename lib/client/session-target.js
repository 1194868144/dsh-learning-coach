/**
 * Resolve where a chat opened from the learning panel should start, and hand
 * the prompt to that session without leaving an unsent draft behind.
 *
 * The panel is a workspace-side view, not a session surface. Opening a chat
 * from it therefore has to select a workspace's session first (the same
 * choice the workspace's own New Session makes), then use the session-scoped
 * conversation service to submit the prompt.
 */

function recentWorkspaceId(items, sessionsById) {
  let selected;
  let selectedTime = Number.NEGATIVE_INFINITY;
  for (const workspace of items) {
    let latest = Number.NEGATIVE_INFINITY;
    for (const sessionId of workspace.sessionIds || []) {
      const session = sessionsById?.[sessionId];
      if (session && Number.isFinite(session.updatedAt)) latest = Math.max(latest, session.updatedAt);
    }
    if (latest === Number.NEGATIVE_INFINITY) {
      const created = Date.parse(workspace.createdAt);
      latest = Number.isFinite(created) ? created : Number.NEGATIVE_INFINITY;
    }
    if (selected === undefined || latest > selectedTime) {
      selected = workspace.workspaceId;
      selectedTime = latest;
    }
  }
  return selected;
}

/**
 * Pick the workspace that owns the current main-view session, or fall back to
 * the most recently active workspace when the panel has no session context.
 */
export function targetWorkspaceId(workspacesSnapshot, sessionsSnapshot) {
  const items = workspacesSnapshot?.items;
  if (!Array.isArray(items) || !items.length) return undefined;
  const sessionsById = sessionsSnapshot?.byId || {};
  const main = Object.values(sessionsById)
    .find((session) => (session?.retainedBy?.mainView ?? 0) > 0);
  if (main?.id) {
    const currentWorkspace = items.find((workspace) => (
      Array.isArray(workspace.sessionIds) && workspace.sessionIds.includes(main.id)
    ));
    if (currentWorkspace) return currentWorkspace.workspaceId;
  }
  if (workspacesSnapshot.phase === 'ready' && sessionsSnapshot?.phase === 'ready') {
    return recentWorkspaceId(items, sessionsById);
  }
  return undefined;
}

function conversationOnScope(scope) {
  if (!scope) return undefined;
  return typeof scope.get === 'function' ? scope.get('conversation') : scope.conversation;
}

/**
 * Submit the prompt into the opened session's own conversation service. If
 * direct submission is refused, leave the prompt in that session's draft so
 * the user can see and resend it instead of losing the request.
 */
export async function deliverPromptToSession(ctx, sessionId, prompt) {
  const sessions = typeof ctx?.get === 'function' ? ctx.get('sessions') : undefined;
  let scope;
  if (typeof sessions?.scope === 'function') scope = sessions.scope(sessionId);
  if (!scope && typeof sessions?.binding === 'function') scope = sessions.binding(sessionId)?.ctx;
  const conversation = conversationOnScope(scope);
  if (!conversation) return false;
  try {
    if (typeof conversation.send === 'function') {
      await conversation.send(prompt);
      return true;
    }
    const input = conversation.input?.for?.(scope);
    if (input && typeof input.setDraft === 'function' && typeof input.submit === 'function') {
      input.setDraft(prompt);
      input.submit();
      return true;
    }
    return false;
  } catch (error) {
    console.warn('learning-coach: could not send prompt into session', error);
    try {
      const input = conversation.input?.for?.(scope);
      if (input && typeof input.setDraft === 'function') input.setDraft(prompt);
    } catch { /* the prompt can only be reported through the console here */ }
    return false;
  }
}
