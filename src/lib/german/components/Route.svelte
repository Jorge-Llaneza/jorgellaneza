<script>
  import Rich from '#lib/components/Rich.svelte';

  /** Bloque con la ruta de paradas. `stopName`: la clase de sus nombres. */
  let { game, title, stopName = 'city' } = $props();
  const L = $derived(game.level);
  const { stops, stopClass } = $derived(game.spec);
  const progress = $derived(((L.lvl - 1 + (L.need ? L.into / L.need : 0)) / (stops.length - 1)).toFixed(4));
</script>

<section class="block">
  <h2>{title}</h2>
  <p class="route-text"><Rich parts={L.need ? game.texts.here(L) : game.texts.arrived(L, game.S.xp)} /></p>
  <ol class="route" style:--progress={progress}>
    {#each stops as stop, k}<li class={[{ passed: k + 1 < L.lvl, here: k + 1 === L.lvl }, stopClass?.(k + 1, L)]} title="{k + 1}. {stop}"><span class="dot"></span><span class={stopName}>{stop}</span></li>{/each}
  </ol>
</section>
