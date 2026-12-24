<script>
  let { game, label = 'Escuchar en alemán' } = $props();
</script>

<button type="button" class="speak" aria-label={label} onclick={() => game.listen()}>
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a5 5 0 0 1 0 7" fill="none"/></svg>
</button>
