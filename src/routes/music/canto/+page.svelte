<script>
  import Head from '#lib/components/Head.svelte';
  import HomeLink from '#lib/components/HomeLink.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import { joinSession } from '#lib/music/guest.js';
  import { onReady } from '#lib/ready.js';
  import { screenRoute } from '#lib/screen-route.js';
  import Menu from './Menu.svelte';
  import Result from './Result.svelte';
  import Sing from './Sing.svelte';
  import { Singer } from './singer.svelte.js';
  import css from './styles.css?inline';
  import { tr } from './i18n.js';

  const app = new Singer();
  let ready = false;
  onReady(() => {
    const stop = app.start();
    if (joinSession({ begin: () => app.sing(), busy: () => !!app.stage?.closing, end: () => { app.back(); stop(); } })) return stop;
    app.nav = screenRoute({ open: () => false, close: app.back });
    ready = true;
    app.nav.sync(true);
    return stop;
  });
</script>

<Head
  title={tr('Canto · ¿la estás dando?')}
  description={tr('Suena una nota, un intervalo o una escala en el piano, la cantas al micrófono y te dice cuántos cents te desvías, si la nota se mueve al sostenerla y si entras desde abajo.')}
  cover
  themeColor={{"light":"#f3eee6","dark":"#161314"}}
  installable
  fonts="Instrument+Serif:ital@0;1|IBM+Plex+Mono:wght@400;600|IBM+Plex+Sans:wght@400;600"
  og={{"title":tr('Canto · ¿la estás dando?'),"description":tr('El piano da la nota, tú la cantas y ves la línea de tu voz contra la franja de ±10 cents.'),"url":"https://jorgellaneza.es/music/canto/"}}
  twitter={{"description":tr('Notas, intervalos y escalas cantadas, medidas en cents.')}}
/>
<Styles {css} />
<svelte:document onkeydown={app.onkeydown} onvisibilitychange={app.onvisibilitychange} onpointerdowncapture={app.sound.wake} onkeydowncapture={app.sound.wake} />
<svelte:window onhashchange={() => { if (ready) app.nav.sync(); }} onpagehide={() => app.mic.stop()} onresize={() => app.stage?.trace.redraw()} />

{#if !app.inMenu}
  <HomeLink href="./" label={tr('Canto')} onback={app.back} />
{:else}
  <HomeLink href="/music/" label={tr('Música')} />
{/if}
<main class="app">
  {#if app.stage}{#key app.stage}<Sing {app} />{/key}{:else if app.result}<Result {app} />{:else}<Menu {app} />{/if}
</main>

<noscript><p class="noscript">{tr('Esta app funciona con JavaScript. Actívalo para cantar.')}</p></noscript>
