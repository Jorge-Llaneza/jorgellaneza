<script>
  import { localeOf } from '#lib/lang.js';
  import { tr } from './i18n.js';

  let { app } = $props();
  const { S } = $derived(app);
  const { settings } = app.S;
  let n = $state(settings.n), minutes = $state(settings.minutes), plus = $state(settings.plus), minus = $state(settings.minus);

  function start() {
    Object.assign(S.settings, { n, minutes: minutes || 30, plus: plus || 4, minus: minus ?? 0 });
    app.save();
    app.startExam();
  }
</script>

<h1>{tr('Simulacro de examen')}</h1>
<p class="muted">{tr('Condiciones de examen: sin feedback hasta entregar, con tiempo y con penalización. Puedes dejar preguntas en blanco y marcar las dudosas. Al final verás tu nota y cómo habría cambiado si dejabas en blanco las dudosas.')}</p>
<div class="card"><h3 style="margin-top:0">{tr('Configuración')}</h3><div class="row">
  <label>{tr('Preguntas')} <select bind:value={n}>{#each [10, 15, 20, 25, 30] as size}<option value={size}>{size}</option>{/each}</select></label>
  <label>{tr('Minutos')} <input type="number" bind:value={minutes} min="5" max="120" style="width:70px"></label>
  <label>{tr('Acierto +')} <input type="number" bind:value={plus} step="0.25" style="width:70px"></label>
  <label>{tr('Fallo −')} <input type="number" bind:value={minus} step="0.25" style="width:70px"></label></div>
  <p class="small muted">{tr('Por defecto: formato histórico de la EII (20 preguntas, +4/−1). Las preguntas se reparten entre los 5 temas en proporción.')}</p>
  <button class="btn" onclick={start}>{tr('Empezar simulacro')}</button></div>
{#if S.sims.length}<div class="card"><h3 style="margin-top:0">{tr('Historial')}</h3><table><tbody><tr><th>{tr('Fecha')}</th><th>{tr('Nota')}</th><th>✔ / ✘ / —</th><th>{tr('Si dejas en blanco las dudosas')}</th></tr>{#each S.sims.slice(-10).reverse() as x}<tr><td>{new Date(x.date).toLocaleString(localeOf('es'))}</td><td><b>{x.grade.toFixed(2)}</b></td><td>{x.right} / {x.wrong} / {x.blank}</td><td>{x.alt != null ? x.alt.toFixed(2) : '—'}</td></tr>{/each}</tbody></table></div>{/if}
