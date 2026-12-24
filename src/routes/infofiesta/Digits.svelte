<script>
  import { untrack } from 'svelte';

  /** Two digits or more. Once `live`, the ones that change drop in. */
  let { text, live } = $props();
</script>

{#each text as ch, i (i)}{#key ch}<span class={['d', { tick: untrack(() => live) }]}>{ch}</span>{/key}{/each}
