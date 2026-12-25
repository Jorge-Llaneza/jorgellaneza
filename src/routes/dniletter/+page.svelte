<script>
  import Head from '#lib/components/Head.svelte';
  import HomeLink from '#lib/components/HomeLink.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import { onReady } from '#lib/ready.js';
  import { Game } from './game.svelte.js';
  import Home from './Home.svelte';
  import Play from './Play.svelte';
  import Result from './Result.svelte';
  import css from './styles.css?inline';
  import { tr } from './i18n.js';

  const game = new Game();
  let tableOpen = $state(false); // the full table stays open between games
  onReady(() => game.start());
</script>

<Head
  title={tr('Letra del DNI — Entrenador de velocidad')}
  description={tr('Te sale un resto entre 0 y 22 y tecleas la letra del DNI que le toca. Se mide cada respuesta en milisegundos.')}
  robots="noindex, nofollow"
  themeColor="#efe9dc"
  installable
  fonts="Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800|IBM+Plex+Mono:wght@400;600"
  og={{"title":tr('Letra del DNI — Entrenador de velocidad'),"description":tr('Resto 0–22 → letra del DNI. Cada respuesta cronometrada en milisegundos.')}}
/>
<Styles {css} />
<svelte:document onkeydown={game.onkeydown} onvisibilitychange={game.onvisibilitychange} />

<HomeLink title={tr('Volver a jorgellaneza.es')} />
<main class="scene">
  {#if game.round}<Play {game} />{:else if game.result}<Result {game} />{:else}<Home {game} bind:tableOpen />{/if}
</main>
