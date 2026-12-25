<script>
  import Head from '#lib/components/Head.svelte';
  import HomeLink from '#lib/components/HomeLink.svelte';
  import HubItem from './HubItem.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import css from './styles.css?inline';
  import { tr } from './i18n.js';
</script>

<Head
  title={tr('Music · piano and voice practice')}
  description={tr('Piano and voice practice: Notes, for sight-reading on treble, bass and grand staff; Scales, which measures on a MIDI keyboard how even your scales are note by note; Polyrhythms, for playing one rhythm in each hand; Singing, which measures in cents how in tune you sing; and Session, a timer for the daily practice hour.')}
  cover
  themeColor={{"light":"#f2eee5","dark":"#141413"}}
  fonts="Instrument+Serif:ital@0;1|IBM+Plex+Mono:wght@400;600|IBM+Plex+Sans:wght@400;500"
  og={{"title":tr('Music'),"description":tr('Read the note and play it; play the scale and see which finger hits too hard; sing the note and see how many cents off you are.'),"url":"https://jorgellaneza.es/music/"}}
  twitter={{}}
/>
<Styles {css} />

  <div class="wrap">
    <HomeLink />

    <header>
      <h1>{tr('Music')}<em>.</em></h1>
    </header>
    <p class="intro">{tr('Two piano drills, one for rhythm, one for the voice, and the timer that holds the practice hour together. They train your eyes on the staff, your fingers on the keys, each hand against the other, and your ear through your own singing.')}</p>

    <main>
      <ul class="apps">
        {#snippet notes()}{tr('Sight-reading on treble, bass and grand staff. A note appears and you play it: on a MIDI keyboard, a real piano through the mic, letter keys or the piano on screen. Starts with three notes and adds more as you get fast.')}{/snippet}
        <HubItem color="notes" href="notes/" name={tr('Notes')} foot={tr('Sight-reading')} desc={notes} />
        {#snippet escalas()}{tr('It names a scale, a tempo and a hand; you play it and see each note’s velocity, how far it fell from the click and how long it overlapped the next. Major, minor, chromatic and contrary motion, legato or staccato, with one thing to work on after every take.')}{/snippet}
        <HubItem color="scales" href="escalas/" name={tr('Scales')} foot={tr('Evenness, timing, touch')} desc={escalas} />
        {#snippet polirritmos()}{tr('Three against two up to thirteen against eight, claves, 7/8 over a straight beat, and three voices with the foot. You tap one hand while it plays the other, then both, then both with the guide gone, and it names the hit that lands late and by how many milliseconds.')}{/snippet}
        <HubItem color="poly" href="polirritmos/" name={tr('Polyrhythms')} foot={tr('One rhythm in each hand')} desc={polirritmos} />
        {#snippet canto()}{tr('The piano gives a note, an interval or a scale’s chord; you sing it into the mic and watch your voice as a line against the note’s ±10-cent band. It tells you how far off you were, whether the note wobbles or sags while you hold it, and which intervals you sing flat.')}{/snippet}
        <HubItem color="canto" href="canto/" name={tr('Singing')} foot={tr('Singing in tune')} desc={canto} />
        {#snippet session()}{tr('The daily practice hour as a countdown: scales 10, technique 5, repertoire 20, sight-reading 10, ear 5, singing 10, theory 10, arranging 10. A bell at every change of stage, a metronome, and when you have less time it shortens the rest but never scales or reading.')}{/snippet}
        <HubItem color="session" href="session/" name={tr('Session')} foot={tr('Practice timer')} desc={session} />
      </ul>
      <p class="note">{tr('Scales needs a MIDI keyboard and Chrome, Edge, Opera or Firefox (Safari has no Web MIDI); Singing needs a microphone, and headphones help. Polyrhythms works with taps, keys or MIDI, and keeps its progress on this device. The other four follow you across devices once you sign in on')} <a href="/">jorgellaneza.es</a>.</p>
    </main>
  </div>
