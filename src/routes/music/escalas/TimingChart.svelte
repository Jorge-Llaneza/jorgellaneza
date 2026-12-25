<script>
  import { spell } from './analysis.js';
  import Chart from './Chart.svelte';
  import { fmt } from './spec.js';
  import { tr } from './i18n.js';

  let { app } = $props();
  const { res: { time }, steps, spec } = app.result;
  const top = 12, plot = 126;
  const band = time.band || time.ref / Math.SQRT2;
  const lim = Math.ceil(Math.max(40, band * 2, ...time.devs.map((d) => Math.abs(d.dev))) / 20) * 20;
  const y = (v) => top + plot / 2 - (plot / 2) * (v / lim);

  const bandText = tr('La franja (±{a} ms) es lo que se aparta del pulso un pianista profesional a este tempo; equivale a los ±{b} ms de variación entre notas que se citan arriba.', { a: fmt(band), b: fmt(time.ref) });
  const note = time.grid
    ? tr('Arriba, la nota llegó tarde respecto a su sitio en el clic; abajo, antes (ms). La nota de ritmo no mira esta distancia sino lo regular que es el intervalo entre notas: una fila de puntos paralela a la línea del 0 está bien aunque vaya por delante. {bandText}', { bandText })
    : tr('{a} con la recta que mejor encaja con lo que tocaste (♩≈{b}). Arriba, tarde; abajo, antes (ms). {bandText}', { a: time.subPlayed ? tr('Como la figura no era la pedida, se compara') : tr('Sin clic se compara'), b: fmt(time.bpm), bandText });
  function tipFor(s) {
    const { notes } = steps[s], nm = spell(spec.key, notes[notes.length - 1].pitch, app.settings.names);
    const v = time.devs.findLast((d) => d.s === s)?.dev;
    return `${nm}: ${v == null ? tr('sin nota correcta') : Math.abs(v) < 1 ? tr('en su sitio') : `${fmt(Math.abs(v))} ms ${v > 0 ? tr('tarde') : tr('antes')}`}`;
  }
</script>

<section class="chart-block">
  <h3>{tr('Ritmo: cada nota contra {a}', { a: time.grid ? tr('el clic') : tr('un pulso regular') })}</h3>
  <p class="chart-note">{note}</p>
  <Chart {app} height={170} {top} {plot} {y} ticks={[-lim, -lim / 2, 0, lim / 2, lim]} tickText={(v) => (v > 0 ? '+' : '') + v} {tipFor}>
    {#snippet under({ left, right })}<rect x={left} width={right - left} y={y(band)} height={y(-band) - y(band)} class="band neutral" />{/snippet}
    {#snippet children({ x })}
      {#each time.devs as d}
        <line x1={x(d.s)} x2={x(d.s)} y1={y(0)} y2={y(d.dev)} class="stem" />
        <circle cx={x(d.s)} cy={y(d.dev)} r="4" class="dot t" />
      {/each}
    {/snippet}
  </Chart>
</section>
