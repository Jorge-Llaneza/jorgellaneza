<script>
  import Chips from '#lib/music/Chips.svelte';
  import NoteMap from './NoteMap.svelte';
  import { KEY_SIGS, signed } from './theory.js';
  import { decimal } from '#lib/lang.js';
  import { tr } from './i18n.js';

  let { trainer } = $props();
  const { midi } = trainer;
  const s = $derived(trainer.settings);
  const best = $derived(trainer.db.best[trainer.bestKey()]);

  const TREBLE = '\u{1D11E}', BASS = '\u{1D122}';
  const CLEFS = [{ value: 't', label: tr('Treble'), glyph: TREBLE }, { value: 'b', label: tr('Bass'), glyph: BASS }, { value: 'g', label: tr('Grand staff') }];
  const KEYS = [
    ['C', tr('None')], ['G', '1♯', tr('G major / E minor')], ['D', '2♯', tr('D major / B minor')], ['A', '3♯', tr('A major / F♯ minor')],
    ['F', '1♭', tr('F major / D minor')], ['Bb', '2♭', tr('B♭ major / G minor')], ['Eb', '3♭', tr('E♭ major / C minor')],
  ].map(([value, label, title]) => ({ value, label, title }));

  const input = $derived.by(() => {
    if (s.input === 'piano') return { text: tr('Click or tap the keys under the staff.') };
    if (s.input === 'keys') return { text: tr('Type D R M F S L I for Do Re Mi Fa Sol La Si (I for Si), or 1 to 7. Shift + letter for a sharp, hold Space for a flat. Octave is ignored.') };
    if (s.input === 'mic') return { text: tr('Play a real piano or any instrument near the mic. One note at a time; let a repeated note go quiet before playing it again.') };
    if (!midi.supported) return { warn: true, text: tr('This browser has no Web MIDI. Chrome, Edge, Opera and Firefox do; Safari doesn\'t.') };
    if (midi.error) return { warn: true, text: tr('MIDI access was blocked: ') + midi.error };
    if (!midi.ready) return { text: tr('The browser will ask for MIDI access.') };
    return { text: midi.names.length ? tr('Connected: ') + midi.names.join(', ') : tr('No MIDI device found. Plug one in; it gets picked up without reloading.') };
  });
  const keyHint = $derived.by(() => {
    const letters = signed(s.key);
    if (!letters.length) return '';
    const list = (a) => (a.length > 1 ? a.slice(0, -1).join(', ') + tr(' and ') + a[a.length - 1] : a[0]);
    const names = (acc) => list(letters.map((li) => trainer.nameOf(li, acc, false)));
    return tr('Every {a} is played as {b}, in every octave. The sign is written once, at the start of the staff. Extra sharps and flats are off.', { a: names(0), b: names(KEY_SIGS[s.key] > 0 ? 1 : -1) });
  });
</script>

{#snippet chips(legend, name, options, hint = null, warn = false)}
  <fieldset>
    <legend>{legend}</legend>
    <Chips {name} {options} value={s[name]} onchange={(v) => trainer.set(name, v)} />
    {#if hint != null}<p class={['hint', { warn }]}>{hint}</p>{/if}
  </fieldset>
{/snippet}
{#snippet toggle(name, label, disabled = false)}
  <label><input type="checkbox" {name} checked={!!s[name]} {disabled} onchange={(e) => trainer.set(name, e.currentTarget.checked)}> <span>{label}</span></label>
{/snippet}

<section class="screen" data-active="true" aria-labelledby="menu-title">
  <header class="masthead">
    <p class="eyebrow">{tr('Sight-reading trainer')}</p>
    <h1 id="menu-title">{tr('Read the note.')}<br><em>{tr('Play it.')}</em></h1>
    <p class="lead">{tr('A note lands on the staff and you play it before your brain starts spelling out “every good boy”. You start with three notes per clef. More arrive only once every note in play comes out right in about two seconds, and still does a minute later.')}</p>
  </header>

  <div class="menu-grid">
    <form class="settings" onsubmit={(e) => e.preventDefault()}>
      {@render chips(tr('Answer with'), 'input', [['piano', tr('Screen piano')], ['keys', tr('Computer keyboard')], ['midi', tr('MIDI keyboard')], ['mic', tr('Microphone')]], input.text, input.warn)}
      {@render chips(tr('Clef'), 'clef', CLEFS)}
      {@render chips(tr('Which notes'), 'pool', [['adaptive', tr('Unlock as I go')], ['weak', tr('My 6 weakest')], ['all', tr('Whole range')]])}
      {@render chips(tr('Note order'), 'order', [['random', tr('Random')], ['melodic', tr('Melodic: steps and skips')]], s.order === 'melodic'
        ? tr('Each note is mostly a step or a skip from the one before, like a tune. With only the first three notes unlocked it can only jump.') : '')}
      {@render chips(tr('Pulse'), 'pulse', [[0, tr('Off, wait for me')], [40, '40 bpm'], [60, '60 bpm'], [90, '90 bpm']], s.pulse
        ? tr('A click every {a} s. Play each note before the next click. The notes move on either way, and a missed one comes back later.', { a: decimal((60 / s.pulse).toFixed(1), 'en') }) : '')}
      {@render chips(tr('Key signature'), 'key', KEYS, keyHint)}
      {@render chips(tr('Session'), 'session', [['sprint', tr('60-second sprint')], ['set', tr('40 notes')], ['free', tr('No limit')]])}
      {@render chips(tr('Note names'), 'names', [['letters', 'C D E F'], ['solfege', 'Do Re Mi Fa']])}

      <fieldset class="toggles">
        <legend>{tr('Extras')}</legend>
        {@render toggle('accidentals', tr('Sharps and flats'), s.key !== 'C')}
        {@render toggle('octave', tr('Octave must match'), s.input === 'keys')}
        {@render toggle('sound', tr('Play the pitch after each answer'), s.input === 'mic')}
        {@render toggle('labels', tr('Label every piano key (not just C)'))}
      </fieldset>

      <button type="button" class="start" onclick={() => trainer.play()}>{tr('Start')} <kbd>Enter</kbd></button>
      <p class="best-line">{best ? tr('Best with these settings and {length} notes in play: {a} correct notes per minute', { length: trainer.naturalPool().length, a: decimal(best.toFixed(1), 'en') }) : ''}</p>
    </form>

    <aside class="side">
      <section class="progress" aria-labelledby="progress-title">
        <h2 id="progress-title">{tr('Your notes')}</h2>
        <p class="legend">
          <span class="sw sw-new"></span> {tr('not yet seen')}
          <span class="sw sw-weak"></span> {tr('shaky')}
          <span class="sw sw-ok"></span> {tr('getting there')}
          <span class="sw sw-fluent"></span> {tr('fluent')}
          <span class="sw sw-locked"></span> {tr('locked{a}', { a: ' ' })}
        </p>
        <h3><i class="glyph">{TREBLE}</i> {tr('Treble')}</h3>
        <NoteMap {trainer} clef="t" />
        <h3><i class="glyph">{BASS}</i> {tr('Bass')}</h3>
        <NoteMap {trainer} clef="b" />
        <button type="button" class="link-btn" onclick={() => trainer.wipe()}>{tr('Wipe progress')}</button>
      </section>

      <section class="how" aria-labelledby="how-title">
        <h2 id="how-title">{tr('What the game does to you')}</h2>
        <ol>
          <li><b>{tr('Three landmarks first.')}</b> {tr('Middle C, the G line and the C above it (treble); middle C, the F line and bass C (bass). Every new note is shown as a distance from one of them: D is a step above middle C, E a skip below the G line.')}</li>
          <li><b>{tr('New notes come in small groups,')}</b> {tr('once every note in play has come out right and fast three times, spread over at least a minute (under 2.5 s on a piano, 2 s on the computer keyboard, 3 s through the mic). The first time a note shows up its name is printed under it, so that answer doesn\'t count.')}</li>
          <li><b>{tr('Misses get named and fixed on the spot.')}</b> {tr('A step off means line and space got mixed up; a skip off means you counted one line or space too many. You play the right key, and the note comes back twice: just after the notes on screen, and again about a dozen notes later.')}</li>
          <li><b>{tr('The bar rises.')}</b> {tr('To count as fluent a note has to come out in about half the starting time, and stay that fast on later days: the top three levels are a day or more apart, and a miss drops a note two levels. Hover a note in the map to see its level.')}</li>
          <li><b>{tr('Notes you know show up less.')}</b> {tr('Shaky and slow ones show up more. Ones you haven\'t seen in a day or more get pulled back in, so long gaps don\'t wipe what you learned.')}</li>
          <li><b>{tr('You always see the next four notes.')}</b> {tr('In melodic order they move mostly by step and skip, so you read each note as a distance from the last one. With a pulse they move on with the click whether you played or not: your eyes have to stay ahead, and you don\'t stop to fix mistakes.')}</li>
          <li><b>{tr('Every answer sounds.')}</b> {tr('The dot, the key and the pitch get stored together.')}</li>
          <li><b>{tr('Short sessions.')}</b> {tr('One 60-second sprint a day beats a single hour on Sunday.')}</li>
        </ol>
      </section>
    </aside>
  </div>
</section>
