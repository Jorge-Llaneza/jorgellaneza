<script>
  /** Big numbers with their name: [[name, value], …]. */
  let { pairs } = $props();
</script>

<dl class="numbers">{#each pairs as [name, value]}<div><dt>{name}</dt><dd>{value}</dd></div>{/each}</dl>
