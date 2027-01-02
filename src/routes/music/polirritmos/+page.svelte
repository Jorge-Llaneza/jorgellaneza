<script>
  import Head from '#lib/components/Head.svelte';
  import HomeLink from '#lib/components/HomeLink.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import { joinSession } from '#lib/music/guest.js';
  import { onReady } from '#lib/ready.js';
  import Ear from './Ear.svelte';
  import Lab from './Lab.svelte';
  import List from './List.svelte';
  import Menu from './Menu.svelte';
  import Result from './Result.svelte';
  import Settings from './Settings.svelte';
  import Stand from './Stand.svelte';
  import css from './styles.css?inline';
  import { Trainer } from './trainer.svelte.js';
  import { tr } from './i18n.js';

  const SCREENS = { menu: Menu, item: Stand, play: Stand, result: Result, lab: Lab, ear: Ear, settings: Settings };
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
  description={tr('Aprende ritmos tocándolos, cada uno con su nombre y su pentagrama: figuras, síncopas, claves, compases cruzados y polirritmos. Cada mano por separado, las dos juntas y sin guía, con los milisegundos que se va cada golpe.')}
  cover
  themeColor="#18201d"
  installable
  fonts="Archivo:wdth,wght@75..100,400..800|Abril+Fatface"
  og={{"title":tr('Ritmos'),"description":tr('De las corcheas al trece contra ocho, primero una mano, luego la otra, luego las dos y sin guía.'),"url":"https://jorgellaneza.es/music/polirritmos/"}}
  twitter={{"description":tr('De las corcheas al trece contra ocho, tocando con las dos manos.')}}
/>
<Styles {css} />
<svelte:window onhashchange={() => { if (app.view) app.route(); }} />
<svelte:document onvisibilitychange={app.onvisibilitychange} />

{#if app.view && app.view.name !== 'menu'}
  <HomeLink href="./" label={tr('Ritmos')} onback={() => app.home()} />
{:else}
  <HomeLink href="/music/" label={tr('Música')} />
{/if}
<noscript><p style="padding:80px 24px">{tr('Esta página necesita JavaScript para sonar y para medir tus golpes.')}</p></noscript>
<div class="app" data-view={app.view?.name}>
  {#if app.view}<List {app} />{/if}
  <main>
    {#key app.view}<Screen {app} />{/key}
  </main>
</div>
