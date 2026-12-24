<script>
  import { ADJ_END, CASES, GEN_SHORT, GENS } from './grammar.js';

  /** Mini tabla de Raster: se va rellenando casilla a casilla. */
  let { game } = $props();
  const { Q, R: { table }, rasterResults: results } = $derived(game);
  const state = (k) => (k in results ? (results[k] ? 'ok' : 'ko') : Q.card.k === k && !Q.answered ? 'cur' : null);
</script>

<div class="minimap">
  <table>
    <thead><tr><th></th>{#each GENS as G}<th class="g-{G}">{GEN_SHORT[G]}</th>{/each}</tr></thead>
    <tbody>
      {#each CASES as C}
        <tr><th>{C}</th>{#each GENS as G}{@const k = `a:${table}:${C}:${G}`}<td class={state(k)}>{k in results ? '-' + ADJ_END[table][C][G] : ''}</td>{/each}</tr>
      {/each}
    </tbody>
  </table>
</div>
