<script>
  import { fmtClock, fmtM, fmtMin, fmtPlayed } from './plan.js';
  import { localeOf } from '#lib/lang.js';
  import { tr } from './i18n.js';

  let { app } = $props();
  const { run, total } = app.done;
  const planned = run.stages.reduce((a, s) => a + (s.rest ? 0 : s.min), 0) * 60000;
  const rows = run.stages.map((s, i) => ({ ...s, ms: run.base[i], played: fmtPlayed(run.played?.[i]), short: run.base[i] < s.min * 60000 * 0.9 }));
  const cut = [...new Set(rows.filter((s) => s.keep && s.short).map((s) => s.name.toLowerCase()))];
  const date = new Date(run.start).toLocaleDateString(localeOf('es'), { weekday: 'long', day: 'numeric', month: 'long' });
  const note = total < 60000 ? tr('Menos de un minuto: no se guarda en la semana.')
    : cut.length === 1 ? tr('Ojo: {a} se quedó corta, y el plan dice no recortarla.', { a: cut[0] })
    : cut.length ? tr('Ojo: {a} se quedaron cortas, y el plan dice no recortarlas.', { a: cut.join(tr(' y ')) })
    : tr('Guardada en tu semana.');
</script>

<section class="screen" data-active="true" aria-labelledby="d-title">
  <p class="eyebrow">{date}{run.ear ? tr(' · día de oído') : ''}</p>
  <h2 class="d-title" id="d-title">{total >= planned * 0.97 ? tr('{a}. Hecho.', { a: fmtMin(total) }) : tr('{a} de {b}.', { a: fmtMin(total), b: fmtMin(planned) })}</h2>
  <table class="d-table">
    <thead><tr><th>{tr('Etapa')}</th><th class="num">Plan</th><th class="num">{tr('Tocado')}</th></tr></thead>
    <tbody>
      {#each rows as s}<tr class={{ short: s.short && !s.rest }}><td>{s.name}{#if s.played}<small>{s.played}</small>{/if}</td><td class="num">{fmtM(s.min)} min</td><td class="num">{fmtClock(s.ms)}</td></tr>{/each}
    </tbody>
    <tfoot><tr><td>Total</td><td class="num">{fmtMin(planned)}</td><td class="num">{fmtClock(total)}</td></tr></tfoot>
  </table>
  <p class="hint">{note}</p>
  <div class="plan-actions">
    <button type="button" class="start" onclick={() => app.backToPlan()}>{tr('Volver al plan')} <kbd>Enter</kbd></button>
  </div>
</section>
