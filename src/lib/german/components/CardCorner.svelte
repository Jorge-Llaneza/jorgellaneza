<script>
  /** Esquina del cartel: sello del repaso periódico y botón de Instadominar. */
  let { game } = $props();
  const { Q } = $derived(game);
</script>

{#if Q.revision}{#key Q}<span class="rev-stamp press" title="Repaso de {Q.revision} días: esta palabra ya estaba dominada y toca comprobar que la recuerdas"><small>Repaso</small><b>{Q.revision}</b><span>Tage</span></span>{/key}{/if}
<button type="button" class={['insta', { done: Q.insta }]} disabled={Q.insta} title="Instadominar: lo que se pregunta pasa al nivel 5 (tecla 9)" aria-label="Instadominar: pasa al nivel 5 (tecla 9)" onmousedown={(e) => e.preventDefault()} onclick={() => game.instaMaster()}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8 8 3.5 12.5 8M3.5 12.5 8 8l4.5 4.5"/></svg><span class="insta-txt">{Q.insta ? 'Dominada' : 'Instadominar'}</span><kbd class="kbd-hint">9</kbd></button>
