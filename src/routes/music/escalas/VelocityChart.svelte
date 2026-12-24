<script>
  import { clamp } from '#lib/math.js';
  import { spell } from './analysis.js';
  import Chart from './Chart.svelte';
  import { signed } from './spec.js';

  let { app } = $props();
  const { res, steps, spec } = app.result, { names } = app.settings;
  const { nh, exp, vel } = res;
  const top = 14, plot = 170;
  const name = (pitch) => spell(spec.key, pitch, names);
  const handName = (h) => (h === 'l' ? 'MI' : 'MD');
  const having = (st) => exp.filter((e) => e.st === st);

  const vs = exp.filter((e) => e.v != null).map((e) => e.v);
  let lo = Math.max(0, Math.floor(((vs.length ? Math.min(...vs) : 40) - 8) / 10) * 10);
  let hi = Math.min(127, Math.ceil(((vs.length ? Math.max(...vs) : 100) + 8) / 10) * 10);
  if (hi - lo < 30) { lo = Math.max(0, Math.round((hi + lo) / 2 - 15)); hi = Math.min(127, lo + 30); }
  const y = (v) => top + plot * (1 - (v - lo) / (hi - lo));
  const gap = hi - lo > 60 ? 20 : 10, ticks = [];
  for (let v = Math.ceil(lo / gap) * gap; v <= hi; v += gap) ticks.push(v);

  const bands = vel ? Object.entries(vel.byHand).filter(([, b]) => b.n >= 2).map(([hand, b]) => {
    const from = y(Math.min(hi, b.mean + b.sd));
    return { hand, y: from, height: Math.max(1, y(Math.max(lo, b.mean - b.sd)) - from), mean: y(b.mean) };
  }) : [];
  // Top of the scale: a faint divider between going up and coming down.
  const turn = steps.find((st) => st.dir === 'down');
  const series = (nh > 1 ? ['l', 'r'] : [exp[0].hand]).map((hand) => ({ hand, pts: having('ok').filter((e) => e.hand === hand) }));
  /** Una línea que se corta donde falta una nota. */
  const line = (pts, x) => pts.map((e, i) => (i && e.s === pts[i - 1].s + 1 ? 'L' : 'M') + x(e.s).toFixed(1) + ' ' + y(e.v).toFixed(1)).join('');
  const cross = (x, y) => `M${x - 4} ${y - 4}L${x + 4} ${y + 4}M${x + 4} ${y - 4}L${x - 4} ${y + 4}`;
  const plus = (x, y) => `M${x - 4} ${y}L${x + 4} ${y}M${x} ${y - 4}L${x} ${y + 4}`;

  const tipFor = (s) => exp.filter((e) => e.s === s).map((e) => {
    const nm = name(e.pitch), who = nh > 1 ? handName(e.hand) + ' · ' : '';
    if (e.st === 'missed') return `${who}${nm} (dedo ${e.finger}): no llegó`;
    if (e.st === 'wrong') return `${who}${name(e.played)} en vez de ${nm} · velocity ${e.v}`;
    return `${who}${nm} ${e.dir === 'up' ? '↑' : '↓'} · dedo ${e.finger} · velocity ${e.v} (${signed(e.r)} sobre la media)`;
  }).join('\n');
  const note = vel
    ? `Cada punto es una nota (velocity 0–127). La franja marca la intensidad típica de cada mano ± su desviación; cuanto más estrecha y más dentro caen los puntos, más pareja. Los números de abajo son los dedos; el pulgar va en negrita.${res.wrong ? ' × es una nota falsa' : ''}${res.wrong && res.extra ? ';' : res.wrong ? '.' : ''}${res.extra ? ' + es una nota de más, entre las dos en que cayó.' : ''}`
    : 'Sin notas suficientes para dibujar la intensidad.';
</script>

<section class="chart-block">
  <h3>Intensidad nota a nota</h3>
  <p class="chart-note">{note}</p>
  <Chart {app} height={230 + 12 * nh} {top} {plot} {y} {ticks} fingers hitHeight={plot + 20} {tipFor}>
    {#snippet children({ x, col, left, right })}
      {#each bands as b}
        <rect x={left} width={right - left} y={b.y} height={b.height} class="band {b.hand}" />
        <line x1={left} x2={right} y1={b.mean} y2={b.mean} class="mean {b.hand}" />
      {/each}
      {#if turn}<line x1={x(turn.s) - col / 2} x2={x(turn.s) - col / 2} y1={top} y2={top + plot} class="turn" />{/if}
      {#each series as { hand, pts }}
        {#if pts.length}<path d={line(pts, x)} class="series {hand}" />{/if}
        {#each pts as e}<circle cx={x(e.s)} cy={y(e.v)} r={e.finger === 1 ? 5 : 4} class={['dot', hand, { thumb: e.finger === 1 }]} />{/each}
      {/each}
      {#each having('wrong') as e}<path d={cross(x(e.s), y(e.v))} class="wrong" />{/each}
      {#each having('missed') as e}<text x={x(e.s)} y={top + plot - 4} class="missed" text-anchor="middle">–</text>{/each}
      <!-- Extra notes: between the step played before them and the next one. -->
      {#each res.extras ?? [] as e}<path d={plus(x(e.after + 0.5), y(clamp(e.v, lo, hi)))} class="extra" />{/each}
    {/snippet}
    {#snippet over({ right })}
      {#if nh > 1 && vel}{#each series.filter((s) => s.pts.length) as { hand }}<text x={right} y={y(vel.byHand[hand].mean) - 5} class="direct" text-anchor="end">{handName(hand)}</text>{/each}{/if}
    {/snippet}
  </Chart>
</section>
