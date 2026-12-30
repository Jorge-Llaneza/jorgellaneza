<script>
  // The text of a component, with its mnemonic underlined: "_" goes before the letter. What the underline
  // says to the eye is said to screen readers too.
  import { tr } from './i18n.js';

  let { text } = $props();
  const at = $derived(text.indexOf('_'));
</script>

{#if at < 0}{text}<span class="sr">({tr('sin mnemónico')})</span>{:else}{text.slice(0, at)}<u>{text[at + 1]}</u>{text.slice(at + 2)}<span class="sr">({tr('mnemónico {letter}', { letter: text[at + 1].toUpperCase() })})</span>{/if}
