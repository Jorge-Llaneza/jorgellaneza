<script>
  import { innerHeight } from 'svelte/reactivity/window';
  import { LANES, clean, describe } from './course.js';
  import { write } from './notation.js';
  import { engrave, natural } from './staff.js';

  /**
   * The rhythm on a staff: right hand with its stems up, left hand down. It fills its box: on a wide one
   * each hand has its staff; on a phone a rhythm of several bars is cut into lines instead of shrinking.
   * mini: small and still, for the lists. flat: both hands on one staff, drawn no bigger than this. mine: the voices the player takes (the others are dimmed);
   * comp: all of them on one pad; same: both hands on the pulse; words: a syllable under each hit;
   * head: where the line is, 0 to 1; lit: light the notes just struck; taps: { lane, f, tone }, the
   * player's hits, over and under the staff; spot: the hit to circle, { lane, pos }.
   */
  let { p, mini = false, flat = 0, same = false, mine = null, comp = false, words = null, head = null, lit = null, taps = null, spot = null } = $props();

  let box = $state(0);
  const score = $derived(write(p, { same }));
  const fit = $derived.by(() => {
    if (mini) return { k: 0.52, systems: 1, apart: false, width: natural(score) };
    const W = Math.max(260, box || 600), narrow = W < 560, bars = score.bars.length - 1;
    let systems = 1;
    while (narrow && !flat && systems < bars && W / natural(score, { systems }) < 0.8) systems++;
    // On a wide screen the sheet leaves room for the pads under it.
    const k = Math.min(flat || (narrow ? 1.05 : Math.max(0.9, Math.min(1.5, innerHeight.current * 0.0017))), Math.max(0.55, W / natural(score, { systems })));
    return { k, systems, apart: !flat && systems === 1, width: W / k };
  });
  const d = $derived(engrave(score, { ...fit, track: !!taps }));
  const height = $derived(d.height + (words ? 24 : 0));
  const at = $derived(head === null ? null : d.place(head));
  const isLit = (f) => lit !== null && (lit - f + 1) % 1 < 0.055;
  // The exact places the hits are compared with.
  const targets = $derived(taps ? (comp ? [['C', p.comp]] : LANES.filter((l) => p.lanes[l] && (!mine || mine.includes(l))).map((l) => [l, p.lanes[l]])).flatMap(([l, all]) => all.map((pos) => { const { x, system } = d.place(pos / p.grid); return { l, x, y: d.lane(l, system) }; })) : []);
  const marks = $derived((taps ?? []).map(({ lane, f, tone }) => { const { x, system } = d.place(Math.max(0, f)); return { x: x + Math.min(0, f) * d.width * 0.8, y: d.lane(lane, system), tone }; }));
  const ring = $derived.by(() => { if (!spot || !taps) return null; const { x, system } = d.place(spot.pos / p.grid); return { x, y: d.lane(spot.lane, system) }; });
  const said = $derived((words ?? []).map((w, i) => ({ text: clean(w), on: w[1], ...d.place(p.comp[i] / p.grid) })));
</script>

{#snippet drawing()}
  <path class="lines" d={d.lines} /><path class="bar" d={d.bars} /><path class="clef" d={d.clefs} />
  {#each d.meter as m}<text class="meter" x={m.x} y={m.y}>{m.text}</text>{/each}
  {#each d.voices as v}
    <g class={['voice', v.lane, { off: mine && !comp && !mine.includes(v.lane) }]}>
      <path class="stem" d={v.stems} /><path class="ink" d={v.fill} /><path class="thin" d={v.stroke} /><path class="rest" d={v.rests} />
      {#each v.numbers as n}<text class="number" x={n.x} y={n.y}>{n.text}</text>{/each}
      {#each v.notes as n}
        <g class={{ lit: n.f !== null && isLit(n.f) }}>
          <ellipse class={n.open ? 'open' : 'ink'} cx={n.x} cy={n.y} rx={n.open ? 5.4 : 6.2} ry={n.open ? 3.6 : 4.3} transform="rotate(-22 {n.x} {n.y})" />
          {#if n.dot}<circle class="ink" cx={n.x + 11} cy={n.y} r="1.9" />{/if}
        </g>
      {/each}
    </g>
  {/each}
{/snippet}

{#if mini}
  <svg class="staff mini" aria-hidden="true" viewBox="0 {d.top} {d.width} {d.height}" width={d.width * fit.k} height={d.height * fit.k}>{@render drawing()}</svg>
{:else}
  <div class="staff-box" bind:clientWidth={box}>
    <svg class="staff" role="img" aria-label={describe(p)} viewBox="0 {d.top} {d.width} {height}" style:height="{height * fit.k}px">
      {@render drawing()}
      {#each targets as { l, x, y }}
        {#if l === 'L'}<rect class="target L" x={x - 5} y={y - 5} width="10" height="10" />
        {:else if l === 'F'}<path class="target F" d="M{x} {y - 6.5}l6.5 6.5l-6.5 6.5l-6.5 -6.5Z" />
        {:else}<circle class="target {l}" cx={x} cy={y} r="5" />{/if}
      {/each}
      {#if ring}<circle class="point" cx={ring.x} cy={ring.y} r="13" />{/if}
      {#each marks as { x, y, tone }}<line class="tap {tone}" x1={x} x2={x} y1={y - 9} y2={y + 9} />{/each}
      {#each said as s}<text class={['syl', { on: s.on }]} x={s.x} y={s.y + d.top + d.height + 14}>{s.text}</text>{/each}
      {#if at}<line class="head" x1={at.x} x2={at.x} y1={at.y0} y2={at.y1} />{/if}
    </svg>
  </div>
{/if}
