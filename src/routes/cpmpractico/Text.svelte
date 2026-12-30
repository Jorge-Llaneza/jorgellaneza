<script>
  // The text of a component, with its mnemonic underlined: "_" goes before the letter.
  let { text } = $props();
  const at = $derived(text.indexOf('_'));
</script>

{#if at < 0}{text}{:else}{text.slice(0, at)}<u>{text[at + 1]}</u>{text.slice(at + 2)}{/if}
