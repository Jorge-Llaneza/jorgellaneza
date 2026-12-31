<script>
  import { onReady } from '#lib/ready.js';
  import { screenRoute } from '#lib/screen-route.js';
  import Overlays from './Overlays.svelte';
  import PlayHud from './PlayHud.svelte';
  import Combo from './Combo.svelte';
  import Floats from './Floats.svelte';
  import Cargo from './Cargo.svelte';

  /**
   * El marco de un juego: barra de arriba, y la portada (`home`), la ronda (`board`, el cartel, y `answer`) o el
   * resultado (`result`), según game.screen.
   */
  let { game, topbar, home, board, answer, result, mode, detail, clock } = $props();
  const marked = $derived(game.spec.marksAnswered && game.Q?.answered);

  let ready = false;
  onReady(() => {
    const stop = game.start();
    game.nav = screenRoute({ open: (id) => game.openRound(id), close: () => game.quitRound() });
    ready = true;
    game.nav.sync(true);
    return stop;
  });
</script>

<svelte:document onkeydown={game.onkeydown} />
<svelte:window onhashchange={() => { if (ready) game.nav.sync(); }} />

{@render topbar()}

<main class={{ 'with-cargo': game.screen === 'play' }}>
  <!-- Fuera de .screen: su animación de entrada movería la barra, que va fija a la derecha. -->
  {#if game.screen === 'play' && game.day}<Cargo {game} />{/if}

  {#if game.screen === 'home'}
    <section class="screen" id="screen-home" data-active="true">{@render home()}</section>
  {:else if game.screen === 'play' && game.Q}
    <section class={['screen', { answered: marked }]} id="screen-play" data-active="true" data-mode={mode}>
      <PlayHud {game} {detail} {clock} />

      <div class="stage">
        <Combo {game} />
        {@render board()}
        <Floats {game} />
      </div>

      <div class="answer">{@render answer()}</div>
    </section>
  {:else if game.screen === 'result'}
    {#key game.result}{@render result()}{/key}
  {/if}
</main>

<Overlays {game} />
