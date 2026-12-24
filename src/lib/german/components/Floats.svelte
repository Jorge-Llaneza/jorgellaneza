<script>
  /** Puntos que suben desde el cartel. */
  let { game } = $props();
</script>

<div class="float-layer" aria-hidden="true">{#each game.floats as f (f.id)}<span class={['float', { big: f.big }]} onanimationend={() => game.endFloat(f.id)}>{f.text}</span>{/each}</div>
