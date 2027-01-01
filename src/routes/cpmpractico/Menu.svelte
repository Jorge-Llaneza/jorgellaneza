<script>
  import SyncNotice from '#lib/sync/SyncNotice.svelte';
  import { EXAM } from './app.svelte.js';
  import { focus } from './focus.js';
  import { CASES } from './faults.js';
  import { BLOCKS, LINES } from './pieces.js';
  import { today } from './schedule.js';
  import Strip from './Strip.svelte';
  import { tr } from './i18n.js';

  let { app, ready } = $props();
  const pieces = $derived(app.halfway('piezas')), cases = $derived(app.halfway('fallos'));
  const left = $derived(ready ? today(EXAM) - app.day : 0);
</script>

<h1 tabindex="-1" {@attach app.round && focus}>{tr('CPM, examen práctico')}</h1>
<p class="lead">
  {tr('Entran todas las prácticas. Lunes 11 de enero de 2027.')}
  {#if left > 1}<b>{tr('Quedan {n} días.', { n: left })}</b>{:else if left === 1}<b>{tr('Es mañana.')}</b>{/if}
</p>

<section aria-labelledby="t-pieces">
  <h2 id="t-pieces">{tr('Escribir la línea que falta')}</h2>
  <p>{tr('Ves un componente con una línea en blanco y lo que tiene que conseguir. La escribes de memoria y la app la corrige.')}</p>
  <button class="main" id="go-pieces" disabled={!ready} onclick={() => app.open('piezas')}>{pieces ? tr('Seguir la ronda: línea {at} de {total}', pieces) : tr('Ronda de 10 líneas')}</button>
  <p class="muted">{tr('O un bloque entero:')}</p>
  <ul class="blocks">
    {#each BLOCKS as [id, name] (id)}
      <li>
        <button disabled={!ready} onclick={() => app.open('piezas/' + id)}>
          <span>{name}</span>
          <Strip {app} items={LINES.filter((l) => l.block === id)} />
        </button>
      </li>
    {/each}
  </ul>
</section>

<section aria-labelledby="t-faults">
  <h2 id="t-faults">{tr('Cazar fallos')}</h2>
  <p>{tr('Una ventana o un trozo de código con errores de usabilidad, de eventos o de lógica mezclada con la interfaz. Señálalos todos, y solo esos.')}</p>
  <button class="main" id="go-faults" disabled={!ready} onclick={() => app.open('fallos')}>{cases ? tr('Seguir la ronda: caso {at} de {total}', cases) : tr('Ronda de 6 casos')}</button>
  <Strip {app} items={CASES} />
</section>

<p class="muted note">{tr('Lo que sale bien vuelve en 1, 2 y 4 días; lo que falla, en las próximas rondas. Los enunciados y los casos están escritos para esta app a partir de las prácticas: no son preguntas de examen.')}</p>

<SyncNotice />
