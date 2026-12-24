<script>
  import { BLITZ_SECS } from '../game.svelte.js';

  /** Cabecera de la ronda: salir, modo, reloj o vidas, puntos y barra de avance. `clock`: { text, pct } de los modos con reloj propio. */
  let { game, detail = '', clock } = $props();
  const { R, Q } = $derived(game);
  const HEART = '<path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.1 0 3.6 1.2 5.4 3.2 1.8-2 3.3-3.2 5.4-3.2 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"/>';

  // En las rondas de cartas fijas: por dónde vas.
  const asking = $derived(Q && !Q.answered ? 1 : 0);
  const total = $derived(R.done + R.queue.length + asking);
  const view = $derived.by(() => {
    if (R.mode === 'blitz') return { text: `0:${String(Math.ceil(R.left)).padStart(2, '0')}`, pct: (R.left / BLITZ_SECS) * 100, timer: true, low: R.left <= 10, warn: R.left <= 10 };
    if (R.mode === 'survival') {
      const left = asking ? Q.left : 0;
      return { pct: Q ? (left / Q.limit) * 100 : 0, timer: true, low: left <= 3 };
    }
    return clock || { text: `${Math.min(total, R.done + asking)} / ${total}`, pct: total ? (R.done / total) * 100 : 0 };
  });
</script>

<div class="hud">
  <button type="button" class="quit" aria-label="Salir de la ronda" onclick={() => game.quitRound()}>&times;</button>
  <span class="hud-mode">{game.spec.modeLabel[R.mode]}{detail}</span>
  <span class={['hud-status', { warn: view.warn }]}>{#if R.mode === 'survival'}<span class="hearts">{#each [0, 1, 2] as k}<svg viewBox="0 0 24 24" class={{ lost: k >= R.lives, broke: k === R.lives }}>{@html game.spec.life || HEART}</svg>{/each}</span>{:else}{view.text}{/if}</span>
  <span class="hud-score">{#key R.score}<b class={{ bump: R.score > 0 }}>{R.score}</b>{/key} pts</span>
</div>
<div class="track"><div class={['track-fill', { timer: view.timer, low: view.low }]} style:width="{view.pct}%"></div></div>
