<script>
  import { fmtClock, fmtM, fmtMin } from './plan.js';

  let { app } = $props();
  const { run, total } = app.done;
  const planned = run.stages.reduce((a, s) => a + (s.rest ? 0 : s.min), 0) * 60000;
  const rows = run.stages.map((s, i) => ({ ...s, ms: run.base[i], short: run.base[i] < s.min * 60000 * 0.9 }));
  const cut = [...new Set(rows.filter((s) => s.keep && s.short).map((s) => s.name.toLowerCase()))];
  const date = new Date(run.start).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  const note = total < 60000 ? 'Menos de un minuto: no se guarda en la semana.'
    : cut.length === 1 ? `Ojo: ${cut[0]} se quedó corta, y el plan dice no recortarla.`
    : cut.length ? `Ojo: ${cut.join(' y ')} se quedaron cortas, y el plan dice no recortarlas.`
    : 'Guardada en tu semana.';
</script>

<section class="screen" data-active="true" aria-labelledby="d-title">
  <p class="eyebrow">{date}{run.ear ? ' · día de oído' : ''}</p>
  <h2 class="d-title" id="d-title">{total >= planned * 0.97 ? `${fmtMin(total)}. Hecho.` : `${fmtMin(total)} de ${fmtMin(planned)}.`}</h2>
  <table class="d-table">
    <thead><tr><th>Etapa</th><th class="num">Plan</th><th class="num">Tocado</th></tr></thead>
    <tbody>
      {#each rows as s}<tr class={{ short: s.short && !s.rest }}><td>{s.name}</td><td class="num">{fmtM(s.min)} min</td><td class="num">{fmtClock(s.ms)}</td></tr>{/each}
    </tbody>
    <tfoot><tr><td>Total</td><td class="num">{fmtMin(planned)}</td><td class="num">{fmtClock(total)}</td></tr></tfoot>
  </table>
  <p class="hint">{note}</p>
  <div class="plan-actions">
    <button type="button" class="start" onclick={() => app.backToPlan()}>Volver al plan <kbd>Enter</kbd></button>
  </div>
</section>
