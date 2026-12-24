<script>
  import AnswerActions from '#lib/german/components/AnswerActions.svelte';
  import { cap } from './grammar.js';

  /** Las opciones del hueco activo. */
  let { game } = $props();
  const { Q, R } = $derived(game);
  const gap = $derived(Q.gaps[Q.active]);
  const upper = $derived(gap.type === 'word' && game.isFirst(Q.active));
</script>

<div class="picker">
  <div class="choices" data-type={gap.type}>
    {#key gap}{#each gap.options as opt, k}{@const picked = gap.chosen === opt.val}<button type="button" class={['choice', { picked, right: picked && Q.answered }]} data-key={k + 1} disabled={Q.answered} onclick={() => game.choose(opt)}><span class="lbl">{upper ? cap(opt.label) : opt.label}</span><kbd class="kbd-hint">{k + 1}</kbd></button>{/each}{/key}
  </div>
  <AnswerActions {game} hint={!Q.hint && !Q.tagsOpen && R.mode !== 'survival'} skip={R.mode !== 'blitz'}>
    {#snippet middle()}{#if Q.gaps.length > 1 && R.mode !== 'blitz'}<button type="button" class="btn-ghost" disabled={Q.active === 0} title="Volver al hueco anterior (Retroceso)" onclick={() => game.goBack()}>&larr; Hueco anterior</button>{/if}{/snippet}
  </AnswerActions>
</div>
