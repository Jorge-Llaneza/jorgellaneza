<script>
  import { SECTIONS } from './data.js';
  import Row from './Row.svelte';
  import { tr } from './i18n.js';

  /** Every rhythm by sections, one open at a time. Beside the stand on a wide screen; on a phone, the first screen. */
  let { app } = $props();
  const { progress } = app;
  const idsOf = (s) => s.families.flatMap((f) => f.items.map((i) => i.id));
  const sectionOf = (id) => SECTIONS.find((s) => idsOf(s).includes(id))?.id;
  const measured = Object.values(progress.lat).some((v) => v);

  let open = $state(sectionOf(app.current));
  let list;
  // Follows the rhythm on the stand, also when it is opened from elsewhere.
  $effect(() => {
    const id = app.current, home = app.view.name === 'menu';
    if (sectionOf(id)) open = sectionOf(id);
    if (!home || app.moved) requestAnimationFrame(() => list?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: home ? 'center' : 'nearest' }));
  });
  function toggle(e, id) {
    e.preventDefault();
    open = open === id ? null : id;
    const head = e.currentTarget;
    // What was open above it has just folded: keep the heading in sight.
    requestAnimationFrame(() => { if (head.getBoundingClientRect().top < 60) head.scrollIntoView({ block: 'start' }); });
  }
</script>

<nav class="folder" aria-label={tr('Ritmos')} bind:this={list}>
  <h1>{tr('Ritmos')}</h1>
  {#each SECTIONS as s}
    {@const ids = idsOf(s)}
    <details open={open === s.id}>
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <summary onclick={(e) => toggle(e, s.id)}>{s.title} <span class="of">{tr('{n} de {total}', { n: ids.filter((id) => progress.learned(id)).length, total: ids.length })}</span></summary>
      <p class="about">{s.note}</p>
      {#each s.families as f}
        {#if f.title}<h2>{f.title}</h2>{/if}
        <ul class="rows">{#each f.items as { id } (id)}<Row {id} {app} />{/each}</ul>
      {/each}
    </details>
  {/each}
  <ul class="extras">
    <li><a href="#/lab" aria-current={app.view.name === 'lab' ? 'page' : null}><strong>{tr('Laboratorio')}</strong><span>{tr('Monta el tuyo: cualquier división hasta 16, con tercera voz, desplazado o por grupos (2+2+3 contra 2).')}</span></a></li>
    <li><a href="#/oido" aria-current={app.view.name === 'ear' ? 'page' : null}><strong>{tr('De oído')}</strong><span>{tr('Suena un polirritmo y dices cuál es. Diez preguntas.')}</span></a></li>
    <li><a href="#/ajustes" aria-current={app.view.name === 'settings' ? 'page' : null}><strong>{tr('Ajustes')}</strong><span>{tr('Sonido, teclado MIDI y retardo de los auriculares.')} {measured ? '' : tr('Si usas Bluetooth, mide el retardo antes de empezar.')}</span></a></li>
  </ul>
</nav>
