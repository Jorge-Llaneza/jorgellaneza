<script>
  import { clamp } from '#lib/math.js';
  import { signed, toneOf } from './theory.js';
  import { tr } from './i18n.js';

  /** Cents per note as dots on a ±60 band, misses as crosses on the axis. */
  let { items, noteName } = $props();
  const step = 30, padL = 40, padR = 14, h = 200, mid = h / 2, R = 60;
  const w = $derived(Math.max(320, padL + padR + items.length * step));
  const y = (c) => mid - (clamp(c, -R, R) / R) * (mid - 14);
</script>

{#snippet strip(cents, cls)}<rect x={padL} y={y(cents)} width={w - padL - padR} height={y(-cents) - y(cents)} class={cls} />{/snippet}

<svg id="x-chart" role="img" viewBox="0 0 {w} {h}" width={w} height={h} aria-label={tr('Desviación en cents de cada nota: ') + items.map((it) => `${noteName(it.target)} ${it.h ? signed(it.c) : tr('fallada')}`).join(', ')}>
  {@render strip(25, 'band')}
  {@render strip(10, 'band-strong')}
  {#each [-50, -25, 0, 25, 50] as c}
    <line x1={padL} x2={w - padR} y1={y(c)} y2={y(c)} class={c ? 'grid' : 'axis'} />
    <text x={padL - 6} y={y(c) + 4} class="tick" text-anchor="end">{c ? signed(c) : '0'}</text>
  {/each}
  {#each items as it, i}
    {@const x = padL + step / 2 + i * step}
    {#if it.h}<circle cx={x} cy={y(it.c)} r="6" class={['dot', toneOf(it.c), { late: !it.f }]}><title>{tr('{a}: {b} cents{c}{d}', { a: noteName(it.target), b: signed(it.c), c: it.f ? '' : tr(' (no a la primera)'), d: it.vib ? tr(', vibrato ±{a}', { a: Math.round(it.vib.amp) }) : '' })}</title></circle>
    {:else}<text {x} y={mid + 5} class="miss" text-anchor="middle">×<title>{tr('{a}: no acertada', { a: noteName(it.target) })}</title></text>{/if}
    <text {x} y={h - 2} class="xl" text-anchor="middle">{noteName(it.target, false)}</text>
  {/each}
</svg>
