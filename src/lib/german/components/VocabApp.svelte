<script>
  import Rich from '#lib/components/Rich.svelte';
  import Choices from './Choices.svelte';
  import Collection from './Collection.svelte';
  import Feedback from './Feedback.svelte';
  import GameApp from './GameApp.svelte';
  import HomeEnd from './HomeEnd.svelte';
  import Launch from './Launch.svelte';
  import ResultScreen from './ResultScreen.svelte';
  import Route from './Route.svelte';
  import SpeakButton from './SpeakButton.svelte';
  import Topbar from './Topbar.svelte';
  import TypeForm from './TypeForm.svelte';

  /**
   * Un juego de vocabulario entero. Cada uno pone sus textos y, como snippets, lo que tiene de propio: `badge`
   * (la señal del nivel), `hero`, `modes`, `extra` (bloques de más en la portada), `legend` y `tip` de la
   * colección, `face` (una ficha), `board` (el cartel), `tap` (respuestas con botones propios), `before` y `keys`
   * (en la caja de texto), `solution` (dentro de la corrección) y `mistakeMain`. `front` sustituye a `hero`, el botón
   * de empezar y `modes` por otra primera pantalla.
   */
  let {
    game, playerId, badge, hero, choice, options, go, modes, extra, routeTitle = 'Ruta', stopName, legend, tip, face,
    tileClass, tileGender, tileName, board, placeholder, tap, before, keysClass, keys, solution, solutionClass, arrival,
    levelId, scroll, mistakeMain, mistakeSub = () => null, front
  } = $props();
  const { Q } = $derived(game);
</script>

<GameApp {game} {board}>
  {#snippet topbar()}<Topbar {game} {badge} id={playerId} />{/snippet}

  {#snippet home()}
    {#if front}
      {@render front()}
    {:else}
      <div class="hero">{@render hero()}</div>

      <Launch {game} label={choice} {options} {go} sub={game.trainText} warn={game.warns.train} />

      <ul class="modes">{@render modes()}</ul>
    {/if}

    {@render extra?.()}

    <Route {game} title={routeTitle} {stopName} />

    <section class="block">
      <div class="block-head">
        <h2>Colección</h2>
        <span class="legend">{@render legend()}</span>
      </div>
      <p class="muted small">{tip}</p>
      <Collection {game} {face} {tileClass} {tileGender} {tileName} />
    </section>

    <HomeEnd {game} />
  {/snippet}

  {#snippet answer()}
    {#if Q.mc}<Choices {game} />
    {:else if Q.typed}<TypeForm {game} placeholder={placeholder(Q)} {before} {keysClass} {keys} />
    {:else}{@render tap()}{/if}

    <Feedback {game}>
      {#snippet children(fb)}
        <p class="fb-msg"><Rich parts={fb.msg} /></p>
        <div class={solutionClass}>
          <SpeakButton {game} />
          <div>
            {@render solution(Q.word)}
            <div class="fb-note">{Q.word.note}</div>
          </div>
        </div>
      {/snippet}
    </Feedback>
  {/snippet}

  {#snippet result()}
    <ResultScreen {game} {arrival} {levelId} {scroll} warns={game.resultWarns}>
      {#snippet mistake({ card, given })}
        {@const word = game.spec.words[card.i]}
        <span class="m-dir">{game.spec.dirShort[card.dir]}</span><div><div class="m-main">{@render mistakeMain(word)}</div><div class="m-sub">{mistakeSub(word, card) || word.es}{#if given}{' · tú: '}<s>{given}</s>{/if}</div></div>
      {/snippet}
    </ResultScreen>
  {/snippet}
</GameApp>
