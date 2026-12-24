<script>
  /** Avisos y confeti, por encima de todo. */
  let { game } = $props();
  const plain = $derived(game.spec.plainIcons);
  const canvas = (el) => { game.canvas = el; return () => { game.canvas = null; }; };
</script>

<div class="toasts" aria-live="polite">{#each game.toasts as t (t.id)}<div class="toast"><span class="toast-icon">{#if plain}{t.icon}{:else}<span>{t.icon}</span>{/if}</span><div><b>{t.title}</b><small>{t.sub}</small></div></div>{/each}</div>
<canvas class="confetti" aria-hidden="true" {@attach canvas}></canvas>
