<script>
  let { value = $bindable(), max, name, label } = $props();
</script>

<div class="timeout-control">
  <span class="timeout-value">{value.toFixed(1)}s</span>
  <input type="range" class="timeout-slider" min="0.5" {max} step="0.5" bind:value aria-label={label}>
  <span class="timeout-label">{name}</span>
</div>
