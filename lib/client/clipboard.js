/**
 * Copy text to the clipboard without a dependency.
 *
 * navigator.clipboard is the normal path, but the DSH web shell can be served
 * from a context where it is unavailable or denied. The textarea fallback is
 * the classic way to still copy in that case. The caller only decides what to
 * show; this helper never throws.
 */

/* global navigator, document */

/**
 * @param {string} text
 * @param {{navigator?: any, document?: any}} [env]
 * @returns {Promise<boolean>}
 */
export async function copyText(text, env = globalThis) {
  const value = String(text ?? '');
  const clipboard = env?.navigator?.clipboard;
  if (clipboard && typeof clipboard.writeText === 'function') {
    try {
      await clipboard.writeText(value);
      return true;
    } catch {
      // Permission denied, unfocused document, or a non-secure context:
      // fall through to the selection-based path.
    }
  }
  const doc = env?.document;
  if (!doc || typeof doc.createElement !== 'function' || typeof doc.execCommand !== 'function') return false;
  const area = doc.createElement('textarea');
  if (!area) return false;
  const active = doc.activeElement;
  area.value = value;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.top = '0';
  area.style.left = '-9999px';
  area.style.opacity = '0';
  area.style.pointerEvents = 'none';
  try {
    (doc.body || doc.documentElement)?.appendChild(area);
    area.focus?.();
    area.select?.();
    try { area.setSelectionRange?.(0, value.length); } catch { /* not every element supports it */ }
    return doc.execCommand('copy') === true;
  } catch {
    return false;
  } finally {
    try { area.remove?.(); } catch { /* ignore */ }
    try { active?.focus?.(); } catch { /* ignore */ }
  }
}
