<script>
  import { focus } from './focus.js';
  import { spotsOf } from './faults.js';
  import Spot from './Spot.svelte';
  import Window from './Window.svelte';
  import { tr } from './i18n.js';

  let { app } = $props();
  const found = $derived(spotsOf(app.item).filter((s) => s.why));
  const fine = $derived(spotsOf(app.item).filter((s) => !s.why && app.marked.has(s.key)));
</script>

<p class="muted">{tr('{i} de {n}', { i: app.index + 1, n: app.queue.length })}</p>
{#key app.item}<h1 class="ask" tabindex="-1" {@attach focus}>{app.item.title}</h1>{/key}
<p>{tr('Hay {n} fallos: toca cada uno.', { n: found.length })} {#if app.item.kind === 'code'}{tr('Lo que falta se marca en la línea anterior a su sitio.')}{:else}{tr('La letra subrayada es el mnemónico.')}{/if}</p>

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
  <div class="verdict" class:clean={app.result.clean} tabindex="-1" role="group" aria-labelledby="verdict-t" {@attach focus}>
    <p id="verdict-t"><b>{app.result.clean ? tr('Todos, y ninguno de más.') : tr('Has visto {hits} de {total}.', app.result)}</b>
      {#if app.result.wrong}{tr('Marcados que estaban bien: {n}.', { n: app.result.wrong })}{/if}</p>
    <ol>
      {#each found as s, i (s.key)}
        <li class:missed={!app.marked.has(s.key)}><b>{i + 1}</b> <span><q>{s.name}</q> {s.why} {#if !app.marked.has(s.key)}<em>{tr('Se te pasó.')}</em>{/if}</span></li>
      {/each}
      {#each fine as s (s.key)}
        <li class="fine"><b aria-hidden="true">✕</b> <span><q>{s.name}</q> {s.note ?? tr('Estaba bien.')}</span></li>
      {/each}
    </ol>
  </div>
  <button class="main" id="next" onclick={app.next}>{app.index + 1 < app.queue.length ? tr('Siguiente') : tr('Terminar')}</button>
{/if}
