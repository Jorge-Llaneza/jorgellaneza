<script>
  /** Botones de una respuesta: pista, `middle` (opcional), «No lo sé» y `children`. */
  let { game, hint = true, hintOff = false, skip = true, skipOff = false, middle, children } = $props();
</script>

<div class="actions">
  {#if hint}<button type="button" class="btn-ghost" disabled={hintOff} onclick={() => game.hint()}>Tipp <small>½ pts</small></button>{/if}
  {@render middle?.()}
  {#if skip}<button type="button" class="btn-ghost" id="btn-skip" disabled={skipOff} onclick={() => game.giveUp()}>No lo sé</button>{/if}
  {@render children?.()}
</div>
