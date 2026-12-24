<script>
  import Head from '#lib/components/Head.svelte';
  import HomeLink from '#lib/components/HomeLink.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import { onReady } from '#lib/ready.js';
  import { Game } from './game.svelte.js';
  import History from './History.svelte';
  import Play from './Play.svelte';
  import Settings from './Settings.svelte';
  import css from './styles.css?inline';

  const game = new Game();
  onReady(() => game.start());
</script>

<Head
  title="DNI a ciegas — Retención y cálculo"
  description="Un DNI de 8 cifras aparece a trozos y en voz alta, luego se oculta. Retenlo, divide entre 23 y teclea la letra contra el reloj."
  robots="noindex, nofollow"
  themeColor="#efe9dc"
  installable
  fonts="Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800|IBM+Plex+Mono:wght@400;600"
  og={{"title":"DNI a ciegas — Retención y cálculo","description":"Ocho cifras, a trozos y en voz alta. Luego, a ciegas: ¿qué letra le toca?"}}
/>
<Styles {css} />
<svelte:document onkeydown={game.onkeydown} />

<HomeLink title="Volver a jorgellaneza.es" />
<main class="scene">
  {#if game.dni}
    <Play {game} />
  {:else}
    <section class="screen" data-active="true" aria-labelledby="intro-title">
      <p class="eyebrow">Retención y cálculo · módulo 23</p>
      <h1 id="intro-title">DNI<br>a ciegas</h1>

      <ol class="steps">
        <li><b>Escucha.</b> Las 8 cifras salen en trozos de 1, 2 o 3, uno cada vez, y una voz los lee. El resto queda tapado con <code>?</code>.</li>
        <li><b>Retén.</b> Tras el último trozo se oculta todo. El número tienes que llevarlo tú.</li>
        <li><b>Calcula.</b> Divide entre 23 y teclea la letra. El reloj corre desde el primer trozo hasta tu tecla.</li>
      </ol>

      <button class="btn btn-start" type="button" onclick={() => game.play()}>Empezar <kbd>Enter</kbd></button>

      <Settings {game} />
      <History {game} />
    </section>
  {/if}
</main>
