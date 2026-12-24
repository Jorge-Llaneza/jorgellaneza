<script>
  /** Una palabra en paletas de panel de estación, que giran al cambiar. `tone`: good o bad cuando se ha corregido. */
  let { word, tone } = $props();
</script>

<div class={['flaps', tone]} style:--n={Math.max(6, word.length)} role="img" aria-label={word} lang="de">
  {#each word as ch, k}{#key ch}<span class="flap" style:--k={k} aria-hidden="true">{ch}</span>{/key}{/each}
</div>
