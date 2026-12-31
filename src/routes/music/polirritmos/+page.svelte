<script>
  import Head from '#lib/components/Head.svelte';
  import HomeLink from '#lib/components/HomeLink.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import { joinSession } from '#lib/music/guest.js';
  import { onReady } from '#lib/ready.js';
  import Ear from './Ear.svelte';
  import Item from './Item.svelte';
  import Lab from './Lab.svelte';
  import Menu from './Menu.svelte';
  import Play from './Play.svelte';
  import Result from './Result.svelte';
  import Settings from './Settings.svelte';
  import css from './styles.css?inline';
  import { Trainer } from './trainer.svelte.js';
  import { tr } from './i18n.js';

  const SCREENS = { menu: Menu, item: Item, play: Play, result: Result, lab: Lab, ear: Ear, settings: Settings };
  const app = new Trainer();
  const Screen = $derived(SCREENS[app.view?.name]);
  onReady(() => {
    const stop = app.start();
    app.guest = joinSession({ begin: () => app.practise(), busy: () => !!app.take?.on, end: stop });
    return stop;
  });
</script>

<Head
  title={app.title}
  description={tr('Aprende polirritmos tocándolos: del tres contra dos al trece contra ocho, claves, polimetrías y tres voces. Cada mano por separado, las dos juntas y sin guía, con los milisegundos que se va cada golpe.')}
  cover
  themeColor={{"light":"#efebe0","dark":"#131516"}}
  installable
  fonts="Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,800|IBM+Plex+Mono:wght@400;600"
  og={{"title":tr('Polirritmos'),"description":tr('Del tres contra dos al trece contra ocho, primero una mano, luego la otra, luego las dos y sin guía.'),"url":"https://jorgellaneza.es/music/polirritmos/"}}
  twitter={{"description":tr('Del tres contra dos al trece contra ocho, tocando con las dos manos.')}}
/>
<Styles {css} />
<svelte:window onhashchange={() => { if (app.view) app.route(); }} />
<svelte:document onvisibilitychange={app.onvisibilitychange} />

{#if app.view && app.view.name !== 'menu'}
  <HomeLink href="./" label={tr('Polirritmos')} onback={() => app.home()} />
{:else}
  <HomeLink href="/music/" label={tr('Música')} />
{/if}
<noscript><p style="padding:80px 24px">{tr('Esta página necesita JavaScript para sonar y para medir tus golpes.')}</p></noscript>
<main class="app">
  {#key app.view}<Screen {app} />{/key}
</main>
