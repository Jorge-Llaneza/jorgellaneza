<script>
  import Rich from '#lib/components/Rich.svelte';
  import CardCorner from '#lib/german/components/CardCorner.svelte';
  import { restart } from '#lib/restart.js';
  import { TENSES } from './game.svelte.js';
  import Flaps from './Flaps.svelte';

  /** El panel: el tiempo que se pide, el infinitivo (que gira a la forma al corregir) y la persona o la frase con su hueco. */
  let { game } = $props();
  const { Q } = $derived(game);
  const { dir } = $derived(Q.card);
</script>

<div class={['sign', game.mood]} data-dir={dir} {@attach restart(() => game.shakes)}>
  <span class="sign-dir">{TENSES[dir]}</span>
  <Flaps word={Q.answered ? Q.form : Q.word.de} tone={Q.answered && (game.mood.includes('good') ? 'good' : 'bad')} />
  <span class="sign-es">{Q.word.es}</span>
  {#if Q.sentence}
    <p class="sign-sentence" lang="de">{#each Q.sentence as p}{#if p.gap}<span class={['gap', { filled: Q.answered }]}>{Q.answered ? p.gap : ''}</span>{:else}{p.text}{/if}{/each}</p>
  {/if}
  <span class="sign-hint">
    {#if Q.line}<Rich parts={Q.line} />
    {:else if !Q.sentence}{#if dir === 'pp'}<b>hat</b> o <b>ist</b> + participio{:else}<b>{Q.person}</b> …{/if}{/if}
  </span>
  <CardCorner {game} />
</div>
