<script>
  /** Un modo de juego en la portada, con su récord. `children`: la descripción. `warn`: aviso de pocas subidas. */
  let { game, mode, name, record = `Récord ${game.S.best[mode]}`, warn, children } = $props();
</script>

<li>
  <button type="button" class="mode" data-mode={mode} onclick={() => game.startRound(mode)}>
    <span class="mode-name">{name}</span>
    <span class="mode-desc">{@render children()}</span>
    <span class="mode-rec">{record}</span>
    {#if warn}<span class="mode-warn">{warn}</span>{/if}
  </button>
</li>
