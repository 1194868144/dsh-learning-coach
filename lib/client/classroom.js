/**
 * Classroom commands: keep asking the host whether it wants the panel opened.
 *
 * The watcher lives at module level, not inside the panel. The user is usually
 * reading the conversation when the coach decides to take them into class, and
 * the panel is not mounted at that moment — a watcher owned by the panel would
 * simply not be running, which is exactly how a command could sit in the file
 * forever.
 *
 * Reading a command consumes it on the host, so a page that polls slowly cannot
 * replay an old "open the classroom" a minute later.
 */

/* global fetch, document */

import { PANEL_COMMAND_ROUTE, PANEL_ID } from './api.js';

/** How often an open page asks whether class has been called. */
export const CLASSROOM_POLL_MS = 3000;

/** A command that arrived while the panel was closed, kept for its next mount. */
let pending = null;
/** Panels that are mounted right now and can act immediately. */
const listeners = new Set();
let timer = null;
let revealPanel = () => {};

/** Act on the next command; returns the unsubscribe function. */
export function subscribeClassroom(listener) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

/** Claim a command that arrived before the panel existed (or before this mount). */
export function takePendingClassroomCommand() {
  const command = pending;
  pending = null;
  return command;
}

function deliver(command) {
  // Reveal first: a panel that is switched while closed leaves the user on the
  // conversation page with a classroom they never saw.
  try {
    revealPanel();
  } catch (error) {
    console.warn('learning-coach: could not reveal the panel', error);
  }
  if (listeners.size === 0) {
    pending = command;
    return;
  }
  for (const listener of [...listeners]) {
    try {
      listener(command);
    } catch (error) {
      console.warn('learning-coach: classroom listener failed', error);
    }
  }
}

async function pollOnce() {
  // A hidden page is not where the user is looking, and polling in the
  // background only burns requests.
  if (typeof document !== 'undefined' && document.hidden) return;
  let body;
  try {
    const response = await fetch(PANEL_COMMAND_ROUTE, {
      headers: { accept: 'application/json' },
      credentials: 'same-origin',
    });
    if (!response.ok) return;
    body = await response.json();
  } catch {
    // The host may be restarting (a data-dir switch does exactly that).
    return;
  }
  if (body?.ok && body.command) deliver(body.command);
}

/**
 * Start polling for classroom commands.
 * @param {{get?: (name: string) => unknown}} ctx client context
 * @param {{intervalMs?: number, layout?: () => {selectPanel?: (id: string) => void} | null}} [options]
 */
export function startClassroomWatch(ctx, options = {}) {
  if (timer !== null) return stopClassroomWatch;
  // A host rendering the client without timers (the module tests do exactly
  // that) simply gets no watcher instead of a crash during apply().
  if (typeof setInterval !== 'function') return stopClassroomWatch;
  const interval = Number(options.intervalMs) > 0 ? options.intervalMs : CLASSROOM_POLL_MS;
  const layout = typeof options.layout === 'function'
    ? options.layout
    : () => (typeof ctx?.get === 'function' ? ctx.get('layout') : null);
  revealPanel = () => {
    const service = layout();
    if (typeof service?.selectPanel === 'function') service.selectPanel(PANEL_ID);
  };
  timer = setInterval(pollOnce, interval);
  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('visibilitychange', pollOnce);
  }
  return stopClassroomWatch;
}

export function stopClassroomWatch() {
  if (timer !== null && typeof clearInterval === 'function') clearInterval(timer);
  timer = null;
  if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
    document.removeEventListener('visibilitychange', pollOnce);
  }
}
