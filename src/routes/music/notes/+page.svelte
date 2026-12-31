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
  import css from './styles.css?inline';
  import { Trainer } from './trainer.svelte.js';
  import { tr } from './i18n.js';

  const trainer = new Trainer();
  let ready = false;
  onReady(() => {
    const stop = trainer.start();
    if (joinSession({ begin: () => trainer.play(), end: () => { trainer.back(); stop(); } })) return stop;
    trainer.nav = screenRoute({ open: () => false, close: trainer.back });
    ready = true;
    trainer.nav.sync(true);
    return stop;
  });
</script>

<Head
  title={tr('Notes · sight-reading trainer')}
  description={tr('A note appears on the staff, you play it: on a MIDI keyboard, a real piano through the microphone, your computer keyboard or the piano on screen. Starts with three notes and adds more as you get fast.')}
  cover
  themeColor="#f3eee3"
  installable
  fonts="Fraunces:opsz,wght@9..144,500;9..144,800|IBM+Plex+Mono:wght@400;600|IBM+Plex+Sans:wght@400;500;600|Noto+Music"
  og={{"title":tr('Notes · sight-reading trainer'),"description":tr('Read the note, play it. MIDI, microphone, computer keyboard or on-screen piano. Treble, bass or grand staff.'),"url":"https://jorgellaneza.es/music/notes/"}}
  twitter={{"description":tr('Read the note, play it. MIDI, microphone, computer keyboard or on-screen piano.')}}
/>
<Styles {css} />
<svelte:document onkeydown={trainer.onkeydown} onkeyup={trainer.onkeyup} />
<svelte:window onhashchange={() => { if (ready) trainer.nav.sync(); }} onblur={trainer.onblur} onpagehide={trainer.leave} />

{#if trainer.round || trainer.result}
  <HomeLink href="./" label={tr('Notes')} onback={trainer.back} />
{:else}
  <HomeLink href="/music/" label={tr('Music')} />
{/if}
<main class="app">
  {#if trainer.round}{#key trainer.round}<Play {trainer} />{/key}{:else if trainer.result}<Result {trainer} />{:else}<Menu {trainer} />{/if}
</main>

<noscript><p class="noscript">{tr('This trainer runs in JavaScript. Turn it on to play.')}</p></noscript>
