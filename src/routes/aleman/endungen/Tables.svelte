<script>
  import Pips from './Pips.svelte';
  import { POSS } from './data.js';
  import { ADJ_CELLS, ADJ_END, CASE_DE, CASES, DEF, EIN, GEN_ES, GEN_SHORT, GENS, TYPE_ES, TYPE_LABEL, TYPES } from './grammar.js';

  /** Las tablas de la portada: cada casilla muestra el artículo y la terminación cuando ya se ha acertado. */
  let { game } = $props();
  const { peek } = $derived(game.S);

  const article = (T, C, G) => (T === 'def' ? DEF[C][G] : T === 'ein' ? (G === 'pl' ? 'kein' : 'ein') + EIN[C][G] : '');
  const isException = (T, C, G) => T === 'none' && C === 'G' && (G === 'm' || G === 'n');
</script>

<section class="block">
  <div class="block-head">
    <h2>Tablas</h2>
    <button type="button" class="peek" aria-pressed={peek} onclick={() => game.togglePeek()}>{peek ? 'Tapar' : 'Ver todas'}</button>
  </div>
  <p class="muted small">{game.open}/{ADJ_CELLS.length} casillas destapadas. Cada una se destapa la primera vez que la aciertas y se rellena con cinco aciertos en días distintos.</p>
  <div class="tables">
    {#each TYPES as T}
      <div class="tbl">
        <div class="tbl-head"><span class="tbl-name">{TYPE_LABEL[T] === '—' ? 'ohne' : TYPE_LABEL[T]}</span><span class="tbl-sub">{TYPE_ES[T]}</span></div>
        <table>
          <thead><tr><th></th>{#each GENS as G}<th scope="col" class="g-{G}">{GEN_SHORT[G]}</th>{/each}</tr></thead>
          <tbody>
            {#each CASES as C}
              <tr>
                <th scope="row">{C}</th>
                {#each GENS as G}
                  {@const k = `a:${T}:${C}:${G}`}
                  {@const m = game.lvlOf(k)}
                  {@const art = article(T, C, G)}
                  {@const end = ADJ_END[T][C][G]}
                  {#if peek || game.unlocked(k)}
                    <td class={['lv' + m, { exc: isException(T, C, G) }]} title="{CASE_DE[C]} {GEN_ES[G]}: {art ? art + ' ' : ''}…{end}"><span class="art">{art || '\u00a0'}</span><b>-{end}</b><Pips level={m} /></td>
                  {:else}
                    <td class="locked" title="{CASE_DE[C]} {GEN_ES[G]}: sin destapar"><span class="art">&nbsp;</span><b>?</b><Pips level={0} /></td>
                  {/if}
                {/each}
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/each}
  </div>
  <h3 class="sub-h">Posesivos</h3>
  <div class="poss-grid">
    {#each POSS as P, i}
      {@const k = 'p:' + i}
      {@const m = game.lvlOf(k)}
      {@const show = peek || game.unlocked(k)}
      <div class={['poss', 'lv' + m, { locked: !show }]}><span class="pp">{P.p.replace(' ·pl', ' (pl)')}</span><b>{show ? P.stem : '?'}</b><small>{P.es}</small><Pips level={m} /></div>
    {/each}
  </div>
</section>
