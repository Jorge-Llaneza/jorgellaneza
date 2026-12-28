<script>
  import Rich from '#lib/components/Rich.svelte';
  import CardCorner from './CardCorner.svelte';
  import LevelBar from './LevelBar.svelte';
  import VocabApp from './VocabApp.svelte';
  import { restart } from '#lib/restart.js';

  /** Los juegos de palabras sin artículo, con su cartel de carretera (ver WordsGame). `more`: tras la palabra, en la corrección. */
  let { game, more, mistakeMain, ...rest } = $props();
  const { Q } = $derived(game);
</script>

<VocabApp
  {game}
  playerId="player"
  levelId="res-level"
  choice="Sentido de la traducción"
  options={[['esde', 'ES → DE'], ['dees', 'DE → ES'], ['mix', 'Mixto']]}
  placeholder={(Q) => game.placeholder(Q)}
  keysClass="umlauts"
  solutionClass="fb-verb"
  arrival={{ label: 'Nueva parada' }}
  back="Volver a la ruta"
  mistakeMain={mistakeMain ?? justWord}
  {...rest}
>
  {#snippet badge(L)}<span class="mini-sign"><span class="mini-lvl">{L.lvl}</span><span id="lvl-city">{L.stop}</span></span>{/snippet}
  {#snippet face(w)}<span class="tile-de">{w.de}</span><span class="tile-tr">{game.tileNote(w)}</span>{/snippet}
  {#snippet board()}
    <div class={['sign', game.mood]} data-dir={Q.card.dir} {@attach restart(() => game.shakes)}>
      <span class="sign-dir">{Q.def ? 'Beschreibung' : game.spec.dirLabel[Q.card.dir]}</span>
      {#if Q.def}<div class="card-def" lang="de">{Q.def}</div>
      {:else}<div class="sign-word">{Q.card.dir === 'esde' ? Q.word.es : Q.word.de}</div>{/if}
      <span class="sign-hint"><Rich parts={Q.line ?? game.hintLine(Q)} /></span>
      <LevelBar {game} />
      <CardCorner {game} />
    </div>
  {/snippet}
  {#snippet solution(w)}
    <div class="fb-de"><b>{w.de}</b>{@render more?.(w)}</div>
    <div class="fb-tr">{w.ok.join(', ')}</div>
  {/snippet}
</VocabApp>

{#snippet justWord(w)}<b>{w.de}</b>{/snippet}
