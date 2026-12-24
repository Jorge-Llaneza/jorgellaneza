<script>
  import { spell } from './analysis.js';
  import Chart from './Chart.svelte';
  import { fmt } from './spec.js';

  let { app } = $props();
  const { res: { time }, steps, spec } = app.result;
  const top = 12, plot = 126;
  const band = time.band || time.ref / Math.SQRT2;
  const lim = Math.ceil(Math.max(40, band * 2, ...time.devs.map((d) => Math.abs(d.dev))) / 20) * 20;
  const y = (v) => top + plot / 2 - (plot / 2) * (v / lim);

  const bandText = `La franja (±${fmt(band)} ms) es lo que se aparta del pulso un pianista profesional a este tempo; equivale a los ±${fmt(time.ref)} ms de variación entre notas que se citan arriba.`;
  const note = time.grid
    ? `Arriba, la nota llegó tarde respecto a su sitio en el clic; abajo, antes (ms). La nota de ritmo no mira esta distancia sino lo regular que es el intervalo entre notas: una fila de puntos paralela a la línea del 0 está bien aunque vaya por delante. ${bandText}`
    : `${time.subPlayed ? 'Como la figura no era la pedida, se compara' : 'Sin clic se compara'} con la recta que mejor encaja con lo que tocaste (♩≈${fmt(time.bpm)}). Arriba, tarde; abajo, antes (ms). ${bandText}`;
  function tipFor(s) {
    const { notes } = steps[s], nm = spell(spec.key, notes[notes.length - 1].pitch, app.settings.names);
    const v = time.devs.findLast((d) => d.s === s)?.dev;
    return `${nm}: ${v == null ? 'sin nota correcta' : Math.abs(v) < 1 ? 'en su sitio' : `${fmt(Math.abs(v))} ms ${v > 0 ? 'tarde' : 'antes'}`}`;
  }
</script>

<section class="chart-block">
  <h3>Ritmo: cada nota contra {time.grid ? 'el clic' : 'un pulso regular'}</h3>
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
