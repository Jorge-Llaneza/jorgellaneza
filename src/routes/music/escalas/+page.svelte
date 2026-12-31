<script>
  import Head from '#lib/components/Head.svelte';
  import HomeLink from '#lib/components/HomeLink.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import { joinSession } from '#lib/music/guest.js';
  import { onReady } from '#lib/ready.js';
  import { screenRoute } from '#lib/screen-route.js';
  import Menu from './Menu.svelte';
  import Play from './Play.svelte';
  import Result from './Result.svelte';
  import Tooltip from './Tooltip.svelte';
  import { Practice } from './practice.svelte.js';
  import css from './styles.css?inline';
  import { tr } from './i18n.js';

  const app = new Practice();
  let ready = false;
  onReady(() => {
    const stop = app.start();
    if (joinSession({ begin: () => app.begin(), busy: () => app.playing, end: stop })) return stop;
    app.nav = screenRoute({ open: () => false, close: () => app.toMenu() });
    ready = true;
    app.nav.sync(true);
    return stop;
  });
</script>

<Head
  title={tr('Escalas · ¿suenan parejas?')}
  description={tr('Te pide una escala (mayor, menor o cromática) y un tempo, la tocas en un teclado MIDI y mide lo pareja que sale: intensidad nota a nota, ritmo contra el clic y articulación.')}
  cover
  themeColor={{"light":"#f2efe8","dark":"#141517"}}
  installable
  fonts="Atkinson+Hyperlegible:wght@400;700|Instrument+Serif:ital@0;1|JetBrains+Mono:wght@400;600"
  og={{"title":tr('Escalas · ¿suenan parejas?'),"description":tr('Toca la escala que te pide en un teclado MIDI y mira, nota a nota, qué dedo pega más fuerte, dónde se corre el ritmo y dónde se rompe el legato.'),"url":"https://jorgellaneza.es/music/escalas/"}}
  twitter={{"description":tr('Escalas en teclado MIDI: intensidad, ritmo y articulación nota a nota.')}}
/>
<Styles {css} />
<svelte:document onkeydown={app.onkeydown} onvisibilitychange={app.onvisibilitychange} />
<svelte:window onhashchange={() => { if (ready) app.nav.sync(); }} onscroll={app.hideTip} />

{#if app.take || app.result}
  <HomeLink href="./" label={tr('Escalas')} onback={() => app.toMenu()} />
{:else}
  <HomeLink href="/music/" label={tr('Música')} />
{/if}
<main class="app">
  {#if app.result}<Result {app} />{:else if app.take}{#key app.take}<Play {app} />{/key}{:else}<Menu {app} />{/if}
</main>
{#if app.tip}<Tooltip tip={app.tip} />{/if}

<noscript><p class="noscript">{tr('Esta app funciona con JavaScript. Actívalo para tocar.')}</p></noscript>
