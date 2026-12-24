<script>
  /** Enunciado y código. */
  let { app, q } = $props();
</script>

{#snippet code()}{#if q.c}<pre>{q.c}</pre>{/if}{/snippet}

{#if app.spec.codeFirst}{@render code()}{/if}
<div class="qtext">{q.q}</div>
{#if !app.spec.codeFirst}{@render code()}{/if}
{#if q.m}<div class="small muted">{app.T.severalRight}</div>{/if}
