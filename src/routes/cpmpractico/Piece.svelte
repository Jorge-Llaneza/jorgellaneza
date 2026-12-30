<script>
  import { focus } from './focus.js';
  import { tr } from './i18n.js';

  let { app } = $props();
  const all = $derived(app.ticked.size === app.item.checks.length);
</script>

<p class="muted">{tr('{i} de {n}', { i: app.index + 1, n: app.queue.length })} · {app.item.from}</p>
{#key app.item}<h1 class="ask" tabindex="-1" {@attach focus}>{app.item.ask}</h1>{/key}
<div class="compare" class:revealed={app.revealed}>
  <textarea bind:value={() => app.draft, app.write} spellcheck="false" autocapitalize="off" autocomplete="off" aria-label={tr('Tu código')} placeholder={tr('Escríbelo como en Eclipse, sin mirar.')}></textarea>
  {#if app.revealed}
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre {@attach focus} class="solution" tabindex="0" role="region" aria-label={tr('Solución')}><code>{app.item.code}</code></pre>
  {/if}
</div>
{#if !app.revealed}
  <button class="main" id="reveal" onclick={app.reveal}>{tr('Comparar con la solución')}</button>
{:else}
  <fieldset>
    <legend>{tr('Marca lo que tenía tu respuesta')}</legend>
    {#each app.item.checks as text, i (i)}
      <label><input type="checkbox" checked={app.ticked.has(i)} onchange={() => app.tick(i)}><span>{text}</span></label>
    {/each}
  </fieldset>
  <p class="muted" aria-live="polite">{all ? tr('Completa.') : tr('Incompleta: volverá en otra ronda.')}</p>
  <button class="main" id="next" onclick={app.next}>{app.index + 1 < app.queue.length ? tr('Siguiente') : tr('Terminar')}</button>
{/if}
