<script>
  import { ARTS, spell } from './analysis.js';
  import Chart from './Chart.svelte';
  import { fmt, signed } from './spec.js';
  import { tr } from './i18n.js';

  let { app } = $props();
  const { res: { leg, nh }, spec } = app.result;
  const art = leg.art || 'legato';
  const top = 12, plot = 126;
  const lim = Math.ceil(Math.max(20, ...leg.trans.map((t) => Math.abs(t.pct))) / 10) * 10;
  const y = (v) => top + plot / 2 - (plot / 2) * (v / lim);
  const name = (n) => spell(spec.key, n.pitch, app.settings.names);

  const GOOD = {
    nonlegato: tr(' En non legato lo bueno es un silencio corto e igual: barras algo por debajo de 0, todas a la misma altura.'),
    staccato: tr(' En staccato cada nota dura la mitad o menos: barras por debajo de −50 %, todas a la misma altura.'),
  };
  /** La barra va entre las dos notas que une. */
  function bar(t, x, col) {
    const w = Math.max(4, (col - 8) / nh), y0 = y(0), y1 = y(t.pct);
    const cx = x(t.s) + col / 2 + (nh > 1 ? (t.hand === 'l' ? -w / 2 - 1 : w / 2 + 1) : 0);
    return { x: cx - w / 2, y: Math.min(y0, y1), width: w, height: Math.max(1.5, Math.abs(y1 - y0)) };
  }
  const tipFor = (s) => leg.trans.filter((t) => t.s === s).map((t) =>
    tr('{a}{b} → {c}: {d} ({e} % del intervalo)', { a: nh > 1 ? (t.hand === 'l' ? tr('MI · ') : tr('MD · ')) : '', b: name(t.a), c: name(t.b), d: t.ov >= 0 ? tr('{a} ms de solape', { a: fmt(t.ov) }) : tr('{a} ms de silencio', { a: fmt(-t.ov) }), e: signed(t.pct) })).join('\n') || tr('Sin datos de legato aquí');
</script>

<section class="chart-block">
  <h3>{tr('{a} entre una nota y la siguiente', { a: art === 'legato' ? 'Legato' : tr('Articulación ({a})', { a: ARTS[art] }) })}</h3>
  <p class="chart-note">{tr('Hacia arriba, la nota sigue pulsada después de tocar la siguiente; hacia abajo, silencio entre las dos. En % del intervalo entre notas, para que tempos distintos se puedan comparar.{a}', { a: GOOD[art] ?? '' })}</p>
  <Chart {app} height={170} {top} {plot} {y} ticks={[-lim, -lim / 2, 0, lim / 2, lim]} tickText={(v) => (v > 0 ? '+' : '') + v + '%'} {tipFor}>
    {#snippet children({ x, col })}{#each leg.trans as t}<rect {...bar(t, x, col)} rx="2" class="bar {t.hand}" />{/each}{/snippet}
  </Chart>
</section>
