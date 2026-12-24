import { onMount } from 'svelte';
import KV from './kv.js';

/** Runs `fn` once the page is on screen and its saved data is ready. What it returns runs when leaving the page. */
export function onReady(fn) {
  onMount(() => {
    let alive = true, stop;
    KV.enter().then(() => { if (alive) stop = fn(); });
    return () => { alive = false; stop?.(); };
  });
}
