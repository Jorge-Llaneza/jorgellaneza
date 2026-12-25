<script>
  import { onMount } from 'svelte';
  import { beforeNavigate } from '$app/navigation';
  import { page } from '$app/state';
  import KV from '#lib/kv.js';
  import { isTranslated, lang, langOf, writtenIn } from '#lib/lang.js';

  let { children } = $props();

  // The page arrives in the language it was written in. For a visitor who reads the other one it is
  // painted again from nothing, instead of picking up the markup: the two don't match. Settled once,
  // so that going to another page doesn't paint anything twice.
  const asWritten = !lang || !isTranslated(page.route.id) || lang === writtenIn(page.route.id);
  if (!asWritten) document.head.querySelectorAll('title, style, meta[name], meta[property], link[rel="icon"], link[rel="manifest"], link[rel="apple-touch-icon"], link[href*="fonts.g"]').forEach((e) => e.remove());
  onMount(() => { document.documentElement.style.visibility = ''; });

  $effect(() => { document.documentElement.lang = langOf(page.route.id); });
  beforeNavigate(({ willUnload, from, to }) => { if (!willUnload && from?.url.pathname !== to?.url.pathname) KV.leave(); });
</script>

{#if asWritten}{@render children()}{:else}{@render children()}{/if}
