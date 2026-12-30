<script>
  import { spotsOf } from './faults.js';
  import Spot from './Spot.svelte';
  import Window from './Window.svelte';
  import { tr } from './i18n.js';

  let { app } = $props();
  const total = $derived(spotsOf(app.item).filter((s) => s.why).length);
  const found = $derived(spotsOf(app.item).filter((s) => s.why));
</script>

<p class="muted">{tr('{i} de {n}', { i: app.index + 1, n: app.queue.length })}</p>
<h1 class="ask">{app.item.title}</h1>
<p>{tr('Hay {n} fallos: toca cada uno.', { n: total })} {#if app.item.kind === 'code'}{tr('Lo que falta se marca en la línea anterior a su sitio.')}{:else}{tr('La letra subrayada es el mnemónico.')}{/if}</p>

{#key app.item}
  {#if app.item.kind === 'window'}
    <Window {app} parts={app.item.parts} />
  {:else}
    <div class="listing">
      {#each app.item.lines as line, i (i)}
        {#if line.text.trim()}<Spot {app} id={String(i)} why={line.why}><code>{line.text}</code></Spot>{:else}<div class="blank"></div>{/if}
      {/each}
    </div>
  {/if}
{/key}

{#if !app.checked}
  <p class="muted" aria-live="polite">{tr('Marcados: {n}', { n: app.marked.size })}</p>
  <button class="main" id="check" disabled={!app.marked.size} onclick={app.check}>{tr('Corregir')}</button>
{:else}
  <div class="verdict" class:clean={app.result.clean} role="status">
    <p><b>{app.result.clean ? tr('Todos, y ninguno de más.') : tr('Has visto {hits} de {total}.', app.result)}</b>
      {#if app.result.wrong}{tr('Marcados que estaban bien: {n}.', { n: app.result.wrong })}{/if}</p>
    <ol>
      {#each found as s, i (s.key)}
        <li class:missed={!app.marked.has(s.key)}><b>{i + 1}</b> <span>{s.why} {#if !app.marked.has(s.key)}<em>{tr('Se te pasó.')}</em>{/if}</span></li>
      {/each}
    </ol>
  </div>
  <button class="main" id="next" onclick={app.next}>{app.index + 1 < app.queue.length ? tr('Siguiente') : tr('Terminar')}</button>
{/if}
