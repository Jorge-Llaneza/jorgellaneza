<script>
  import Head from '#lib/components/Head.svelte';
  import Hub from '#lib/hub/Hub.svelte';
  import { tr } from './i18n.js';

  const APPS = [
    { href: 'notes/', name: tr('Notes'), desc: tr('You see a note, you play it.'), foot: tr('Sight-reading'),
      icon: '<path d="M6 16h52M6 26h52M6 36h52M6 46h52M6 56h52"/><path d="M40 41V8l12 7"/><ellipse class="fill" cx="31" cy="42" rx="11" ry="8.5"/>' },
    { href: 'escalas/', name: tr('Scales'), desc: tr('Which finger hits too hard.'), foot: tr('Evenness, timing, touch'),
      icon: '<rect class="fill" x="6" y="40" width="15" height="18" rx="2"/><rect class="fill" x="24" y="28" width="15" height="30" rx="2"/><rect class="fill" x="42" y="16" width="15" height="42" rx="2"/><path d="M8 27L40 7M30 7h11v10"/>' },
    { href: 'polirritmos/', name: tr('Polyrhythms'), desc: tr('Each hand on its own.'), foot: tr('From 3:2 to 13:8'),
      icon: '<circle cx="32" cy="32" r="24"/><path d="M32 8L53 44H11z"/><circle class="fill" cx="32" cy="8" r="7"/><circle class="fill" cx="53" cy="44" r="7"/><circle class="fill" cx="11" cy="44" r="7"/><circle class="fill" cx="32" cy="56" r="7"/>' },
    { href: 'canto/', name: tr('Singing'), desc: tr('How many cents off you are.'), foot: tr('Singing in tune'),
      icon: '<rect class="fill" x="21" y="4" width="22" height="36" rx="11"/><path d="M13 30a19 19 0 0 0 38 0M32 49v10M20 59h24"/>' },
    { href: 'session/', name: tr('Session'), desc: tr('The daily hour, counting down.'), foot: tr('Practice timer'),
      icon: '<circle cx="32" cy="36" r="23"/><path class="fill" d="M32 36V17a19 19 0 0 1 18 25z"/><path d="M26 5h12M32 5v8M50 17l4-4"/>' }
  ];
</script>

<Head
  title={tr('Music · piano and voice practice')}
  description={tr('Piano and voice practice: Notes, for sight-reading on treble, bass and grand staff; Scales, which measures on a MIDI keyboard how even your scales are note by note; Polyrhythms, for playing one rhythm in each hand; Singing, which measures in cents how in tune you sing; and Session, a timer for the daily practice hour.')}
  cover
  themeColor="#2b2b2b"
  fonts="Anton|Archivo:wght@400;600"
  og={{"title":tr('Music'),"description":tr('Read the note and play it; play the scale and see which finger hits too hard; sing the note and see how many cents off you are.'),"url":"https://jorgellaneza.es/music/"}}
  twitter={{}}
/>
<Hub title={tr('Music')} apps={APPS}>
  {#snippet note()}{tr('Scales needs a MIDI keyboard (Safari has no Web MIDI); Singing, a microphone. Polyrhythms keeps its progress on this device only.')}{/snippet}
</Hub>
