<script>
  /** La explicación de una pregunta; las de los generadores (`eh`) ya vienen en HTML. */
  let { q } = $props();
</script>

{#if q.eh}{@html q.e}{:else}<p style="margin:.4em 0 0">{q.e}</p>{/if}
