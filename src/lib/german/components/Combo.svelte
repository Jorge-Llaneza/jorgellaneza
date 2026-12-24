<script>
  /** Racha de aciertos y su multiplicador, que salta al cambiar. */
  let { game } = $props();
</script>

{#if game.R.combo >= 2}
  <div class={['combo', { pop: game.mult > 1 }]} data-mult={game.mult}><b>{game.R.combo}</b> seguidos {#key game.mult}<span>×{game.mult}</span>{/key}</div>
{/if}
