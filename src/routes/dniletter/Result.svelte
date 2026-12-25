<script>
  import { LETTERS } from '#lib/dni/dni.js';
  import Numbers from '#lib/dni/Numbers.svelte';
  import { shortTime, totalTime } from './game.svelte.js';
  import Strip from './Strip.svelte';
  import { tr } from './i18n.js';

  let { game } = $props();
  const g = game.result; // it doesn't change while this screen is up
  const slow = g.byR.filter((i) => i.ms != null).sort((a, b) => b.ms - a.ms).slice(0, 3);
  const missed = g.byR.filter((i) => i.err).map((i) => `${i.r}→${LETTERS[i.r]}`);
  const title = { round: totalTime(g.total), sprint: g.right + tr(' aciertos'), weak: shortTime(g.median) }[g.mode];
</script>

<section class="screen" data-active="true" aria-labelledby="result-title">
  <p class="eyebrow">{g.title}</p>
  <h2 class="result-big" id="result-title">{title}</h2>
  <p class="result-sub">{#if g.mode === 'weak'}{tr('Mediana en tus restos más flojos.')}{:else}{#if g.record}<span class="pb">{tr('Mejor marca.')}</span>{:else}{tr('Tu mejor: {a}.', { a: g.mode === 'round' ? totalTime(g.prev) : g.prev })}{/if} {g.mode === 'round' ? tr('Suma de los tiempos de reacción, fallos incluidos.') : tr('En 60 segundos.')}{/if}</p>

  <Numbers pairs={[[tr('mediana'), shortTime(g.median)], [tr('media'), shortTime(g.mean)], [tr('más rápida'), shortTime(g.fastest)], [tr('acierto'), `${g.accuracy}% (${g.errors} ✗)`]]} />

  <section class="map" aria-labelledby="session-map-title">
    <div class="map-head">
      <h2 id="session-map-title">{tr('Esta partida, resto a resto')}</h2>
    </div>
    <p class="map-note">{tr('Color más intenso = más lento. Subrayado rojo = fallado al menos una vez.')}</p>
    <Strip items={g.byR} />
  </section>

  <p class="slowest">{#if slow.length >= 3}{tr('Más lentos:')} {#each slow as { r, ms }, i}{i ? ', ' : ''}<b>{r}→{LETTERS[r]}</b> ({Math.round(ms)} ms){/each}.{' '}{/if}{#if missed.length}{tr('Fallados: {a}.', { a: missed.join(', ') })}{/if}</p>

  <div class="result-actions">
    <button class="btn" onclick={() => game.play()} {@attach (el) => el.focus()}>{tr('Otra vez')} <kbd>Enter</kbd></button>
    <button class="btn btn-ghost" onclick={() => game.menu()}>{tr('Menú')} <kbd>Esc</kbd></button>
  </div>
</section>
