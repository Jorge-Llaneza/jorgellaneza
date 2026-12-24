<script>
  import { TYPE_ES, TYPE_LABEL, TYPES } from './grammar.js';
  import { fmtTime } from './game.svelte.js';

  /** El modo Raster en la portada: un botón por tabla con su mejor tiempo. */
  let { game } = $props();
  const MEDAL_NAME = ['', 'Bronce', 'Plata', 'Oro'];
</script>

<li class="raster-row">
  <div class="mode raster-mode">
    <span class="mode-name">Raster</span>
    <span class="mode-desc">Una tabla entera, las 16 casillas contra el reloj. Cada fallo suma 5 segundos.</span>
    <span class="raster-btns">
      {#each TYPES as T}
        {@const rec = game.S.raster[T]}
        <button type="button" class="raster-btn" data-medal={rec ? rec.medal : 0} title="Raster {TYPE_ES[T]}" onclick={() => game.startRound('raster', null, T)}><b>{TYPE_LABEL[T]}</b><small>{rec ? `${fmtTime(rec.time)} · ${MEDAL_NAME[rec.medal]}` : 'sin tiempo'}</small></button>
      {/each}
    </span>
  </div>
</li>
