<script>
  import Numbers from '#lib/dni/Numbers.svelte';
  import { median } from '#lib/math.js';
  import { seconds } from './game.svelte.js';
  import { tr } from './i18n.js';

  let { game } = $props();
  const { history } = $derived(game);
  const times = $derived(history.filter((e) => e.ans === e.l).map((e) => e.ms));
</script>

<section class="history" aria-labelledby="hist-title">
  <div class="hist-head">
    <h2 id="hist-title">{tr('Tus DNIs')}</h2>
    {#if history.length}<button class="link" type="button" onclick={() => game.clearHistory()}>{tr('Borrar historial')}</button>{/if}
  </div>
  {#if history.length}
  <Numbers pairs={[
    [tr('hechos'), history.length],
    [tr('acierto'), Math.round((times.length / history.length) * 100) + '%'],
    [tr('mediana (20)'), seconds(median(times.slice(-20), null))],
    [tr('mejor'), seconds(times.length ? Math.min(...times) : null)]
  ]} />
  <ol class="log">{#each history.slice(-10).reverse() as e}<li><span>{e.n}-{e.l}</span><span class="t">{seconds(e.ms)}</span>{#if e.ans == null}<span class="bad">{tr('sin responder')}</span>{:else if e.ans === e.l}<span class="ok">✓</span>{:else}<span class="bad">✗ {e.ans}</span>{/if}</li>{/each}</ol>
  {:else}
  <dl class="numbers"></dl>
  <p class="note">{tr('Aún no has hecho ninguno. Los tiempos se guardan sólo en este navegador.')}</p>
  <ol class="log"></ol>
  {/if}
</section>
