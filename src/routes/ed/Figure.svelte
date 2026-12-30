<script>
  import { NAMES } from './kit.js';
  import { tr } from './i18n.js';

  let { figure } = $props();
  const id = $props.id();

  // Nodes on an ellipse, A on the left.
  const at = (i, n) => {
    const a = Math.PI + (2 * Math.PI * i) / n;
    return [230 + 185 * Math.cos(a), 150 + 115 * Math.sin(a)];
  };

  const edges = $derived.by(() => {
    const g = figure.graph;
    if (!g) return [];
    return g.edges.map(([a, b, w]) => {
      const [x1, y1] = at(a, g.n), [x2, y2] = at(b, g.n), l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l, uy = (y2 - y1) / l;
      // Two edges between the same nodes, one each way, run side by side.
      const off = g.directed && g.edges.some((e) => e[0] === b && e[1] === a) ? 7 : 0, ox = -uy * off, oy = ux * off;
      return {
        x1: x1 + ux * 20 + ox, y1: y1 + uy * 20 + oy, x2: x2 - ux * 21 + ox, y2: y2 - uy * 21 + oy,
        tx: x1 + (x2 - x1) * 0.3 - uy * 10 + ox, ty: y1 + (y2 - y1) * 0.3 + ux * 10 + oy + 5, w
      };
    });
  });
</script>

{#if figure.code}
  <pre>{figure.code}</pre>
{:else if figure.graph}
  <svg viewBox="0 0 460 300" role="img" aria-label={tr('Grafo: {edges}', { edges: figure.graph.edges.map(([a, b, w]) => `${NAMES[a]}${figure.graph.directed ? '→' : '–'}${NAMES[b]}${figure.graph.unweighted ? '' : ' ' + w}`).join(', ') })}>
    <defs>
      <marker id="{id}-tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="tip" /></marker>
    </defs>
    {#each edges as e}
      <line x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} marker-end={figure.graph.directed ? `url(#${id}-tip)` : null} />
      {#if !figure.graph.unweighted}<text x={e.tx} y={e.ty} class="w">{e.w}</text>{/if}
    {/each}
    {#each Array(figure.graph.n) as _, i}
      {@const [x, y] = at(i, figure.graph.n)}
      <circle cx={x} cy={y} r="19" />
      <text {x} y={y + 5}>{NAMES[i]}</text>
    {/each}
  </svg>
{/if}
