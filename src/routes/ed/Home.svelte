<script>
  import { decimal } from '#lib/lang.js';
  import SyncNotice from '#lib/sync/SyncNotice.svelte';
  import Icon from './Icon.svelte';
  import { TOPICS } from './topics.js';
  import { tr } from './i18n.js';

  let { app } = $props();

  const grades = $derived(Object.values(app.saved.grades));
  const how = (kind) => {
    const k = app.saved.kinds[kind];
    if (!k) return tr('Sin hacer');
    return k.score >= 0.75 ? tr('Va bien') : k.score >= 0.4 ? tr('A medias') : tr('Flojo');
  };
</script>

<h1>{tr('Estructuras de Datos, teoría')}</h1>

<section class="exam" aria-labelledby="exam-title">
  <div class="head">
    <h2 id="exam-title">{tr('Hoja de examen')}</h2>
    <p class="days" title={tr('Examen el 20 de enero')}><b>{app.days}</b> {tr('días')}</p>
  </div>
  <p>{tr('Seis ejercicios y diez de test, 90 minutos, a boli.')}</p>
  <div class="row">
    <button class="btn" onclick={app.newPaper}>{tr('Sacar un examen nuevo')}</button>
    {#if app.sheet && !app.sheet.done}<button class="btn ghost" onclick={() => app.sit(app.sheet.seed)}>{tr('Seguir con el último')}</button>{/if}
  </div>
  {#if grades.length}<p class="muted">{tr('Últimas notas: {list}', { list: grades.slice(-5).map((g) => decimal(g)).join(' · ') })}</p>{/if}
</section>

<h2>{tr('Jugar')}</h2>
<p class="muted">{tr('Paso a paso sobre el dibujo. Lo que falles sale más en los exámenes.')}</p>
<ul class="cards">
  {#each TOPICS as t}
    <li>
      <button onclick={() => app.play(t.kind)}>
        <Icon kind={t.kind} /><b>{t.name}</b><span>{t.asks}</span><em data-score={app.saved.kinds[t.kind]?.score}>{how(t.kind)}</em>
      </button>
    </li>
  {/each}
</ul>

<SyncNotice />
