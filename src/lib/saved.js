import KV from './kv.js';

/** Guarda un objeto en KV; si el navegador no deja, la app sigue sin guardar. */
export function saveJSON(key, value) {
  try { KV.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
}
