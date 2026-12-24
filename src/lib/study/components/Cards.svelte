<script>
  import TopicPill from './TopicPill.svelte';

  /** Una tanda de flashcards (app.round); al acabar, qué hacer luego. */
  let { app, texts: T, backClass } = $props();
  const { round } = $derived(app);
  const card = $derived(round.card);
  const RATES = $derived([['ko', T.knewNot], ['warn', T.knewPartly], ['ok', T.knewIt]]);
</script>

<h1>Flashcards</h1>
{#if card}
  <div class="row" style="justify-content:space-between"><TopicPill topic={app.topics[card.t]} /><span class="small muted">{round.i + 1}/{round.cards.length}</span></div>
  <div class="card flash" onclick={() => { round.flip = true; }}><div class="front">{card.f}</div>{#if round.flip}<div class={['back', backClass]}>{card.b}</div>{:else}<div class="small muted" style="margin-top:14px">{T.flip} <span class="kbd">{T.space}</span></div>{/if}</div>
  {#if round.flip}<div class="row" style="justify-content:center">{#each RATES as [cls, name], r}<button class="btn {cls}" onclick={() => app.rateCard(r)}>{name} <span class="kbd">{r + 1}</span></button>{/each}</div>{/if}
{:else}
  <div class="card"><p>{T.cardsDone(round.done)}</p><div class="row"><button class="btn" onclick={() => app.show('flash')}>{T.back}</button><button class="btn ghost" onclick={() => app.practise('smart')}>{T.nowQuestions}</button></div></div>
{/if}
