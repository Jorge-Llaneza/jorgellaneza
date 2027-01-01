<script>
  import { focus, keyboard, reach } from './focus.js';
  import { rowsOf } from './match.js';
  import { tr } from './i18n.js';

  let { app } = $props();
  const rows = $derived(rowsOf(app.item));
  const typing = keyboard();

  // Enter checks the line; on an empty one it does nothing, so that a second Enter doesn't give it up.
  function onkeydown(e) {
    if (e.key !== 'Enter' || e.isComposing) return;
    e.preventDefault();
    if (!e.repeat && app.draft.trim()) app.check();
  }
</script>

<p class="muted">{tr('{i} de {n}', { i: app.index + 1, n: app.queue.length })} · {app.item.piece.from}</p>
{#key app.item}
  <h1 class="ask goal" id="goal" tabindex="-1" {@attach !typing && focus}>{app.item.goal}</h1>
  <div class="code" role="group" aria-label={tr('Componente con una línea en blanco')}>
    {#each rows as row, i (i)}
      <div class="row" class:gap={row.gap} class:right={row.gap && app.checked && app.right} class:wrong={row.gap && app.checked && !app.right} style:--indent={row.indent}>
        {#if row.gap && !app.checked}
          <textarea rows="1" id="line" bind:value={() => app.draft, app.write} {onkeydown} {@attach typing && reach} aria-labelledby="goal" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" enterkeyhint="done" placeholder={tr('Escribe aquí la línea')}></textarea>
        {:else}<code>{row.hidden && !app.checked ? '…' : row.text}</code>{/if}
      </div>
    {/each}
  </div>
{/key}
{#if !app.checked}
  <button class="main" id="check" onclick={app.check}>{app.draft.trim() ? tr('Comprobar') : tr('No la sé')}</button>
{:else}
  <div class="verdict" class:clean={app.right} id="verdict">
    {#if app.right}
      <p><b>{tr('Correcta.')}</b></p>
    {:else if app.draft.trim()}
      <p><b>{tr('No coincide con la solución.')}</b></p>
      <p>{tr('Tu línea:')} <code>{app.draft.trim()}</code></p>
    {:else}
      <p><b>{tr('Era la línea marcada.')}</b></p>
    {/if}
    <p>{app.item.why}</p>
  </div>
  <div class="row-actions">
    <button class="main" id="next" aria-describedby="verdict" onclick={app.next} {@attach reach}>{app.index + 1 < app.queue.length ? tr('Siguiente') : tr('Terminar')}</button>
    {#if !app.right && app.draft.trim()}<button id="accept" onclick={app.accept}>{tr('La mía también vale')}</button>{/if}
  </div>
{/if}
