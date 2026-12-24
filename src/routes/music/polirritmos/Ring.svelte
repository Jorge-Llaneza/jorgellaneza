<script>
  import { LANES, describe } from './course.js';
  import Shapes from './Shapes.svelte';

  /** The cycle as a clock. turn: where the hand is, 0 to 1; null = no hand. */
  let { p, turn = null } = $props();
  const RADIUS = { R: 131, L: 118, F: 143 };
  const pt = (r, f) => { const a = f * 2 * Math.PI - Math.PI / 2; return [150 + r * Math.cos(a), 150 + r * Math.sin(a)]; };
  const hand = $derived(turn === null ? [150, 32] : pt(118, turn));
</script>

<svg class="ring" viewBox="0 0 300 300" role="img" aria-label={p && describe(p)}>
  {#if p}
    <Shapes {p} radius={118} />
    {#each LANES as l}{#each p.lanes[l] ?? [] as x}
      {@const [cx, cy] = pt(RADIUS[l], x / p.grid)}
      <circle class="dot {l}" cx={cx.toFixed(1)} cy={cy.toFixed(1)} r="6" />
    {/each}{/each}
    <line class="hand" x1="150" y1="150" x2={hand[0]} y2={hand[1]} visibility={turn === null ? 'hidden' : 'visible'} />
  {/if}
</svg>
