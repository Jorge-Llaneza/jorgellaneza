<script>
  import Head from '#lib/components/Head.svelte';
  import HomeLink from '#lib/components/HomeLink.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import { onReady } from '#lib/ready.js';
  import { screenRoute } from '#lib/screen-route.js';
  import { Ed } from './ed.svelte.js';
  import Game from './Game.svelte';
  import Home from './Home.svelte';
  import Paper from './Paper.svelte';
  import Trace from './Trace.svelte';
  import css from './styles.css?inline';
  import { tr } from './i18n.js';

  const SCREENS = { home: Home, play: Game, trace: Trace, paper: Paper };
  const app = new Ed();
  app.nav = screenRoute({ open: app.open, close: () => app.home() });
  const Screen = $derived(SCREENS[app.view?.name]);
  onReady(() => app.start());
</script>

<Head
  title={tr('ED teoría — trazas y simulacros')}
  description={tr('Para el examen teórico de Estructuras de Datos: trazas de grafos, árboles, montículos y tablas hash, y hojas de examen de 90 minutos.')}
  robots="noindex, nofollow"
  themeColor={{ light: '#f5f6fa', dark: '#10131b' }}
  installable
  og={{ title: tr('ED teoría — trazas y simulacros'), description: tr('Trazas corregidas y hojas de examen.') }}
/>
<Styles {css} />
<svelte:window onhashchange={() => app.view && app.nav.sync()} />

{#if app.view && app.view.name !== 'home'}
  <HomeLink href="./" label={tr('Menú de ED')} onback={app.home} />
{:else}
  <HomeLink href="/examenes/" label={tr('Exámenes')} />
{/if}
<noscript><p style="padding:80px 24px">{tr('Esta página necesita JavaScript.')}</p></noscript>
<main>
  {#if Screen}<Screen {app} />{/if}
</main>
