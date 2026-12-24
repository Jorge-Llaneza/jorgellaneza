<script>
  import { innerHeight } from 'svelte/reactivity/window';
  import { LANES, SHORT, clean, describe } from './course.js';
  import { composite } from './engine.js';

  /**
   * The rhythm as a row per hand: circle right, square left, diamond foot. comp: all in one row;
   * mine: lanes the player takes (the others are dimmed); words: a syllable under each hit;
   * head: where the line is; lit: light the hits just passed; taps: { lane, f, tone }; spot: hit to circle.
   */
  let { p, big = false, comp = false, mine = null, words = null, head = null, lit = null, taps = [], spot = null } = $props();

  const padL = 46, padR = 22, top = 26;
  let width = $state(0);
  const W = $derived(Math.max(300, width || 600));
  const small = $derived(innerHeight.current < 480);
  const H = $derived(big && !small ? (p.lanes.F ? 58 : 74) : small ? 42 : 54);
  const rows = $derived(comp ? ['C'] : LANES.filter((l) => p.lanes[l]));
  const h = $derived(top + rows.length * H + (words ? 26 : 0));
  const gap = $derived((W - padL - padR) / p.grid);
  const r = $derived(Math.min(big ? 13 : 9, Math.max(4, gap * p.minGap * 0.42 + 3)));
  const x = (pos) => padL + (pos / p.grid) * (W - padL - padR);
  const y = (l) => top + rows.indexOf(comp ? 'C' : l) * H + H / 2;

  // Numbered like the text under it: the cycle's steps from 1.
  const numbers = $derived(p.grid > 40 ? [] : Array.from({ length: p.grid }, (_, i) => ({ i, on: p.comp.includes(i) })).filter(({ on }) => gap >= 19 || (on && gap * p.minGap >= 17)));
  const hits = $derived(comp
    ? composite(p).flatMap(({ pos, who }) => (who.length > 1 ? [{ l: 'L', pos, r }, { l: 'R', pos, r: r * 0.6 }] : [{ l: who, pos, r }]))
    : rows.flatMap((l) => p.lanes[l].map((pos) => ({ l, pos, r, off: mine && !mine.includes(l) }))));
  const isLit = (pos) => lit !== null && (lit - pos / p.grid + 1) % 1 < 0.055;
  // The two of a close pair grow away from each other.
  const syllables = $derived((words ?? []).map((w, i) => {
    const tight = (k) => k >= 0 && k + 1 < p.comp.length && p.comp[k + 1] - p.comp[k] === p.minGap;
    const room = Math.min(r, gap * p.minGap / 2 - 2), [side, push] = tight(i) ? ['end', room] : tight(i - 1) ? ['start', -room] : ['middle', 0];
    return { text: clean(w), on: w[1], side, x: x(p.comp[i]) + push };
  }));
</script>

<svg class="lanes" role="img" aria-label={describe(p)} viewBox="0 0 {W} {h}" style:height="{h}px" bind:clientWidth={width}>
  {#if gap >= 5}{#each { length: p.grid + 1 } as _, i}<line class="tick" x1={x(i)} x2={x(i)} y1={top} y2={h} />{/each}{/if}
  {#each p.lanes[p.pulse] as i}<line class="beat" x1={x(i)} x2={x(i)} y1={top} y2={h} />{/each}
  {#each numbers as { i, on }}<text class={{ on }} x={x(i)} y="16">{i + 1}</text>{/each}
  {#each rows as l}{#each p.bars?.[l] ?? [] as i}<line class="bar" style:stroke="var(--{l})" x1={x(i)} x2={x(i)} y1={y(l) - H / 2 + 3} y2={y(l) + H / 2 - 3} />{/each}{/each}
  {#each rows as l}
    <line class="rail" x1={x(0)} x2={x(p.grid)} y1={y(l)} y2={y(l)} />
    {#if !comp}<text class="side" x="0" y={y(l) + 4} style:fill="var(--{l})">{SHORT[l]}</text>{/if}
  {/each}
  {#each hits as { l, pos, r, off }}
    {@const cx = x(pos)}{@const cy = y(l)}{@const cls = ['hit', l, { off, lit: isLit(pos) }]}
    {#if l === 'L'}<rect class={cls} x={cx - r} y={cy - r} width={2 * r} height={2 * r} />
    {:else if l === 'F'}<path class={cls} d="M{cx} {cy - r * 1.3}L{cx + r * 1.3} {cy}L{cx} {cy + r * 1.3}L{cx - r * 1.3} {cy}Z" />
    {:else}<circle class={cls} {cx} {cy} {r} />{/if}
  {/each}
  {#each syllables as s}<text class={['syl', { on: s.on }]} style:text-anchor={s.side} x={s.x} y={h - 8}>{s.text}</text>{/each}
  <g class="taps">
    {#if spot}<circle class="point" cx={x(spot.pos)} cy={y(spot.lane)} r={r + 13} />{/if}
    {#each taps as { lane, f, tone }}<line class="tap {tone}" x1={x(f * p.grid)} x2={x(f * p.grid)} y1={y(lane) - r - 8} y2={y(lane) + r + 8} />{/each}
  </g>
  <line class="head" y1={top - 4} y2={h} x1={head === null ? 0 : x(head * p.grid)} x2={head === null ? 0 : x(head * p.grid)} visibility={head === null ? 'hidden' : 'visible'} />
</svg>
