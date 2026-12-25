<script>
  import { ND } from './data-extra.js';
  import Proof from './Proof.svelte';
  import { tr } from './i18n.js';

  /** Workshop of natural deduction proofs with gaps: the list, and the proof that is open. */
  let { app } = $props();
  let open = $state.raw(null); // { i }: a new object each time, so opening a proof always starts it afresh
  const { nd } = $derived(app.S);
  const best = (i) => nd[i]?.best || 0;
  const gaps = (proof) => proof.lines.filter((l) => l[3]).length;

  function openProof(i) { open = { i }; window.scrollTo(0, 0); }
  function another() {
    const [next] = ND.keys().filter((i) => i !== open.i).toArray().sort((a, b) => best(a) - best(b));
    openProof(next);
  }
</script>

{#snippet proofs(topic)}{#each ND as p, i}{#if p.t === topic}<button class="opt" onclick={() => openProof(i)}><span class="let">{i + 1}</span><span style="flex:1"><span class="fx">{p.goal}</span><br><span class="small muted">{tr('{src} · {a} gaps{b}', { src: tr(p.src), a: gaps(p), b: nd[i]?.best != null ? tr(' · best: {a}%', { a: Math.round(nd[i].best * 100) }) : '' })}</span></span></button>{/if}{/each}{/snippet}

{#if open}
  {#key open}<Proof {app} i={open.i} onback={() => (open = null)} onnext={another} />{/key}
{:else}
  <div class="row"><button class="btn ghost sm" onclick={() => app.go('lab')}>{tr('← Workshops')}</button></div><h1 style="margin-top:.4em">{tr('Natural deduction: fill in the gaps')}</h1>
  <p class="muted">{tr('Pick the missing formula or justification in each drop-down. Before looking at the options, try to write it yourself: that is what the written exam asks for.')}</p>
  <h2>{tr('Propositional logic')}</h2>{@render proofs('p3')}
  <h2>{tr('Predicate logic')}</h2>{@render proofs('q4')}
{/if}
