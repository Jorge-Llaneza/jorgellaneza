<script>
  /** Corrección de la respuesta. `children`: lo propio de cada juego. */
  let { game, children } = $props();
  const fb = $derived(game.Q?.feedback);
  const focus = (el) => { if (fb?.focus) el.focus({ preventScroll: true }); };
</script>

{#if fb}
  <div class={['feedback', fb.class]}>
    <div class="fb-head">
      <strong>{fb.title}</strong>
      <span class="fb-points">{fb.points}</span>
    </div>
    {@render children(fb)}
    <button type="button" class="btn-next" {@attach focus} onclick={() => game.goOn()}>{#if game.dead}Ver resultado →{:else}Weiter <span>&rarr;</span>{/if}</button>
  </div>
{/if}
