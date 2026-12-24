<script>
  import { restart } from '#lib/restart.js';
  import { cap, CASE_DE, GEN_ES } from './grammar.js';

  /** El letrero con la frase, sus huecos y las etiquetas de caso y género. */
  let { game } = $props();
  const { Q, R } = $derived(game);
  const owner = (gap) => gap.owner.p.replace(' ·pl', ' (pl)');
</script>

{#snippet gapButton(gap, n, upper)}
  {@const word = (w) => (upper ? cap(w) : w)}
  {@const chosen = gap.chosen != null && gap.type === 'word' ? word(gap.chosen) : (gap.chosen ?? '')}
  {@const right = gap.chosen === gap.answer}
  <button type="button" class={['gap', gap.type, { active: n === Q.active && !Q.answered, ok: Q.answered && right, ko: Q.answered && !right }]} onclick={() => game.goTo(n)}>{#if gap.owner}<span class="owner">{owner(gap)}</span>{/if}{#if gap.type === 'end'}<span class="stem">{word(gap.stem)}</span>{/if}<span class={['slot', { 'empty-end': gap.chosen === '' }]}>{chosen}</span>{#if Q.answered && !right}<span class="fix">{gap.type === 'end' ? gap.answer || '∅' : word(gap.answer)}</span>{/if}</button>
{/snippet}

<div class={['board', game.mood]} {@attach restart(() => game.shakes)}>
  <div class="tags">
    {#if Q.tagsOpen}<span class="tag case">{CASE_DE[Q.C]}</span><span class="tag g-{Q.G}">{GEN_ES[Q.G]}</span>{#if R.mode !== 'blitz'}<span class="tag why">{Q.tpl.why}</span>{/if}{/if}
  </div>
  {#key Q}
    <p class="sentence" lang="de">{Q.before}{#each Q.tokens as tok, i}{@const upper = i === 0 && Q.initial}{#if i > 0}{' '}{/if}{#if tok.text != null}<span class={['fixed', i === Q.tokens.length - 1 && 'noun g-' + Q.G]}>{upper ? cap(tok.text) : tok.text}</span>{:else}{@render gapButton(Q.gaps[tok.gap], tok.gap, upper)}{/if}{/each}{Q.after}</p>
  {/key}
  <span class="gloss">{Q.adj ? `${Q.adj.w} = ${Q.adj.es} · ` : ''}{Q.noun.w} = {Q.noun.es}</span>
</div>
