<script>
  import { spell } from './analysis.js';

  /**
   * Marco de los tres gráficos: una columna por paso de la escala, rejilla, nombres de las notas y lo
   * que se lee al señalar cada columna. `y` pasa un valor a píxeles; `children({ x, col, left, right })`
   * pinta los datos, `under` lo que va detrás de la rejilla y `over` lo que va encima de los nombres.
   */
  let { app, height, top, plot, y, ticks, tickText = null, fingers = false, hitHeight = plot, tipFor, under = null, over = null, children } = $props();
  const { steps, spec } = app.result, { names } = app.settings;
  const col = steps.length > 40 ? 20 : 26;
  const left = 44, width = left + 12 + col * steps.length, right = width - 12;
  const x = (s) => left + col * (s + 0.5);
  const box = { x, col, left, right };
  const point = (s) => (e) => { app.tip = { text: tipFor(s), x: e.clientX, y: e.clientY }; };
</script>

<div class="chart-scroll">
  <svg role="img" viewBox="0 0 {width} {height}" {width} {height}>
    {@render under?.(box)}
    {#each ticks as v}
      <line x1={left} x2={right} y1={y(v)} y2={y(v)} class={v === 0 && tickText ? 'zero' : 'grid'} />
      <text x={left - 6} y={y(v) + 4} class="ax-lab" text-anchor="end">{tickText ? tickText(v) : v}</text>
    {/each}
    {@render children(box)}
    {#each steps as { s, notes }}
      <text x={x(s)} y={top + plot + 18} class="ax-lab" text-anchor="middle">{spell(spec.key, notes[notes.length - 1].pitch, names)}</text>
      {#if fingers}{#each notes as n, i}<text x={x(s)} y={top + plot + 31 + 12 * i} class={['fing', n.hand, { thumb: n.finger === 1 }]} text-anchor="middle">{n.finger}</text>{/each}{/if}
    {/each}
    {@render over?.(box)}
    {#each steps as { s }}
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <rect x={x(s) - col / 2} y={top} width={col} height={hitHeight} class="hit" onpointerenter={point(s)} onpointermove={point(s)} onpointerleave={app.hideTip} onclick={point(s)} />
    {/each}
  </svg>
</div>
