<script>
  import Head from '#lib/components/Head.svelte';
  import HomeLink from '#lib/components/HomeLink.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import { onReady } from '#lib/ready.js';
  import { screenRoute } from '#lib/screen-route.js';
  import { App } from './app.svelte.js';
  import End from './End.svelte';
  import Faults from './Faults.svelte';
  import Menu from './Menu.svelte';
  import Piece from './Piece.svelte';
  import css from './styles.css?inline';
  import { tr } from './i18n.js';

  const SCREENS = { menu: Menu, pieces: Piece, faults: Faults, end: End };
  const app = new App();
  const Screen = $derived(SCREENS[app.screen]);
  let ready = $state(false);
  onReady(() => {
    const stop = app.start();
    app.nav = screenRoute({ open: app.open, close: app.menu });
    ready = true;
    app.nav.sync(true);
    return stop;
  });
</script>

<Head
  title={tr('CPM · Examen práctico')}
  description={tr('Para el segundo parcial práctico de Comunicación Persona-Máquina (Uniovi): código Swing para escribir de memoria y ventanas con fallos que señalar.')}
  themeColor={{ light: '#f5f6fa', dark: '#10131b' }}
  robots="noindex, nofollow"
  installable
  fonts="IBM+Plex+Sans:wght@400;600;700|IBM+Plex+Mono:wght@400;600"
  og={{ title: tr('CPM · Examen práctico'), description: tr('Escribe Swing de memoria y encuentra los fallos de cada ventana.') }}
/>
<Styles {css} />
<svelte:window onhashchange={() => { if (ready) app.nav.sync(); }} />

<div class="topbar">
  {#if app.screen === 'menu'}
    <HomeLink href="/examenes/" label={tr('Exámenes')} />
  {:else}
    <HomeLink href="./" label={tr('CPM · Examen práctico')} onback={app.menu} />
  {/if}
</div>
<main>
  <Screen {app} {ready} />
</main>
