<script>
  import { MAX_M } from '#lib/german/mastery.js';
  import { VERBS } from './data.js';
  import { TENSES } from './game.svelte.js';
  import { perfect } from './forms.js';

  /** Las familias de verbos con su regla y su tabla. La última abierta sale desplegada. */
  let { game } = $props();

  const verbsOf = (id) => VERBS.flatMap((v, i) => (v.fam === id ? [{ v, i }] : []));
</script>

{#snippet form(i, dir, text)}
  {@const m = game.getM({ i, dir })}
  <td class={{ gold: m >= MAX_M }} data-dir={dir}><span lang="de">{text}</span><span class="meter" role="img" aria-label="Nivel {m} de {MAX_M}">{#each { length: MAX_M } as _, j}<i class={{ on: j < m }}></i>{/each}</span></td>
{/snippet}

<section class="block">
  <div class="block-head">
    <h2>Familias</h2>
    <span class="muted">{game.S.open.length}/{game.families.length} abiertas</span>
  </div>
  <p class="muted small">Training y los modos usan solo las abiertas. La siguiente se abre cuando dominas a medias las que tienes; si ya te la sabes, practícala y se abre ahora.</p>

  <ol class="fams">
    {#each game.families as f, k (f.id)}
      <li>
        <details name="fam" class={{ shut: !f.open }} open={f.id === game.current.id}>
          <summary>
            <span class="fam-n">{k + 1}</span>
            <span class="fam-name" lang="de">{f.name}</span>
            <span class="fam-pattern">{f.pattern}</span>
            <span class="fam-state">{#if f.open}{f.done}/{f.total}{:else}cerrada{/if}</span>
            <span class="fam-bar"><span style:width="{f.sum * 100}%"></span></span>
          </summary>
          <div class="fam-body">
            <p>{f.rule}</p>
            <div class="fam-table">
              <table>
                <thead><tr><th>Infinitiv</th><th data-dir="pres">{TENSES.pres} (er)</th><th data-dir="prat">{TENSES.prat}</th><th data-dir="pp">Perfekt</th></tr></thead>
                <tbody>
                  {#each verbsOf(f.id) as { v, i }}
                    <tr>
                      <th scope="row"><button type="button" aria-label="Escuchar {v.de}" onclick={() => game.speak(game.spokenWord(v), true)}><span lang="de">{v.de}</span></button><small>{v.es}</small></th>
                      {#if v.pres}{@render form(i, 'pres', v.pres.er)}{:else}<td class="regular">regular</td>{/if}
                      {@render form(i, 'prat', v.prat)}
                      {@render form(i, 'pp', perfect(v))}
                    </tr>
                  {/each}
                </tbody>
              </table>
            </div>
            <button type="button" class="btn-fam" onclick={() => game.startRound('fam', null, f.id)}>{f.open ? 'Practicar esta familia' : 'Abrir y practicar'}</button>
          </div>
        </details>
      </li>
    {/each}
  </ol>
</section>
