import { browser } from '$app/environment';

/**
 * An app opened by the session (/music/session/) in a frame of its own page. The session leaves a
 * `host` on the frame's element: { kv, join(app) }. The data comes from host.kv (see kv.js).
 */
const host = browser ? window.frameElement?.host ?? null : null;

/**
 * Each app calls it once its data is ready; false when it isn't inside a session.
 * begin(): start practising, as the menu's main button does. busy() (optional): something is under way
 * that would be lost if the session moved on now. end(): stop everything, keeping what counts.
 */
export function joinSession(app) {
  if (!host) return false;
  // Hides the way out to the hub (HomeLink): the way out is the session's.
  document.documentElement.dataset.guest = '';
  host.join(app);
  return true;
}
