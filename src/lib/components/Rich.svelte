<script>
  /** `parts`: una cadena o una lista de trozos (ver #lib/rich.js). */
  let { parts } = $props();
  const list = $derived(Array.isArray(parts) ? parts : [parts ?? '']);
</script>

{#each list as p}{#if p?.tag}<svelte:element this={p.tag} class={p.class}>{p.text}</svelte:element>{:else}{p}{/if}{/each}
