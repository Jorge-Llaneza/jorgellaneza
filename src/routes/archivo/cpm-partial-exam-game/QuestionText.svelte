<script>
  let { q } = $props();
</script>

<div class="qtext">{q.q}</div>{#if q.c}<pre>{q.c}</pre>{/if}
