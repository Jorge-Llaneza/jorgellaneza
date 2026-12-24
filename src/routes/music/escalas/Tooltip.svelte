<script>
  /** Una nota junto al puntero, sin salirse de la ventana. */
  let { tip } = $props();
  const PAD = 14;
  let w = $state(0), h = $state(0);
  const left = $derived(Math.max(8, tip.x + PAD + w > window.innerWidth - 8 ? tip.x - w - PAD : tip.x + PAD));
  const top = $derived(Math.max(8, tip.y + PAD + h > window.innerHeight - 8 ? tip.y - h - PAD : tip.y + PAD));
</script>

<div class="tip" role="tooltip" bind:offsetWidth={w} bind:offsetHeight={h} style:left="{left}px" style:top="{top}px">{tip.text}</div>
