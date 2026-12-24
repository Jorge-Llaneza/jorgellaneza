<script>
  import Chips from '#lib/music/Chips.svelte';
  import NoteMap from './NoteMap.svelte';
  import { KEY_SIGS, signed } from './theory.js';

  let { trainer } = $props();
  const { midi } = trainer;
  const s = $derived(trainer.settings);
  const best = $derived(trainer.db.best[trainer.bestKey()]);

  const TREBLE = '\u{1D11E}', BASS = '\u{1D122}';
  const CLEFS = [{ value: 't', label: 'Treble', glyph: TREBLE }, { value: 'b', label: 'Bass', glyph: BASS }, { value: 'g', label: 'Grand staff' }];
  const KEYS = [
    ['C', 'None'], ['G', '1♯', 'G major / E minor'], ['D', '2♯', 'D major / B minor'], ['A', '3♯', 'A major / F♯ minor'],
    ['F', '1♭', 'F major / D minor'], ['Bb', '2♭', 'B♭ major / G minor'], ['Eb', '3♭', 'E♭ major / C minor'],
  ].map(([value, label, title]) => ({ value, label, title }));

  const input = $derived.by(() => {
    if (s.input === 'piano') return { text: 'Click or tap the keys under the staff.' };
    if (s.input === 'keys') return { text: 'Type D R M F S L I for Do Re Mi Fa Sol La Si (I for Si), or 1 to 7. Shift + letter for a sharp, hold Space for a flat. Octave is ignored.' };
    if (s.input === 'mic') return { text: 'Play a real piano or any instrument near the mic. One note at a time; let a repeated note go quiet before playing it again.' };
    if (!midi.supported) return { warn: true, text: "This browser has no Web MIDI. Chrome, Edge, Opera and Firefox do; Safari doesn't." };
    if (midi.error) return { warn: true, text: 'MIDI access was blocked: ' + midi.error };
    if (!midi.ready) return { text: 'The browser will ask for MIDI access.' };
    return { text: midi.names.length ? 'Connected: ' + midi.names.join(', ') : 'No MIDI device found. Plug one in; it gets picked up without reloading.' };
  });
  const keyHint = $derived.by(() => {
    const letters = signed(s.key);
    if (!letters.length) return '';
    const list = (a) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]);
    const names = (acc) => list(letters.map((li) => trainer.nameOf(li, acc, false)));
    return `Every ${names(0)} is played as ${names(KEY_SIGS[s.key] > 0 ? 1 : -1)}, in every octave. The sign is written once, at the start of the staff. Extra sharps and flats are off.`;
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
    <p class="eyebrow">Sight-reading trainer</p>
    <h1 id="menu-title">Read the note.<br><em>Play it.</em></h1>
    <p class="lead">A note lands on the staff and you play it before your brain starts spelling out &ldquo;every good boy&rdquo;. You start with three notes per clef. More arrive only once every note in play comes out right in about two seconds, and still does a minute later.</p>
  </header>

  <div class="menu-grid">
    <form class="settings" onsubmit={(e) => e.preventDefault()}>
      {@render chips('Answer with', 'input', [['piano', 'Screen piano'], ['keys', 'Computer keyboard'], ['midi', 'MIDI keyboard'], ['mic', 'Microphone']], input.text, input.warn)}
      {@render chips('Clef', 'clef', CLEFS)}
      {@render chips('Which notes', 'pool', [['adaptive', 'Unlock as I go'], ['weak', 'My 6 weakest'], ['all', 'Whole range']])}
      {@render chips('Note order', 'order', [['random', 'Random'], ['melodic', 'Melodic: steps and skips']], s.order === 'melodic'
        ? 'Each note is mostly a step or a skip from the one before, like a tune. With only the first three notes unlocked it can only jump.' : '')}
      {@render chips('Pulse', 'pulse', [[0, 'Off, wait for me'], [40, '40 bpm'], [60, '60 bpm'], [90, '90 bpm']], s.pulse
        ? `A click every ${(60 / s.pulse).toFixed(1)} s. Play each note before the next click. The notes move on either way, and a missed one comes back later.` : '')}
      {@render chips('Key signature', 'key', KEYS, keyHint)}
      {@render chips('Session', 'session', [['sprint', '60-second sprint'], ['set', '40 notes'], ['free', 'No limit']])}
      {@render chips('Note names', 'names', [['letters', 'C D E F'], ['solfege', 'Do Re Mi Fa']])}

      <fieldset class="toggles">
        <legend>Extras</legend>
        {@render toggle('accidentals', 'Sharps and flats', s.key !== 'C')}
        {@render toggle('octave', 'Octave must match', s.input === 'keys')}
        {@render toggle('sound', 'Play the pitch after each answer', s.input === 'mic')}
        {@render toggle('labels', 'Label every piano key (not just C)')}
      </fieldset>

      <button type="button" class="start" onclick={() => trainer.play()}>Start <kbd>Enter</kbd></button>
      <p class="best-line">{best ? `Best with these settings and ${trainer.naturalPool().length} notes in play: ${best.toFixed(1)} correct notes per minute` : ''}</p>
    </form>

    <aside class="side">
      <section class="progress" aria-labelledby="progress-title">
        <h2 id="progress-title">Your notes</h2>
        <p class="legend">
          <span class="sw sw-new"></span> not yet seen
          <span class="sw sw-weak"></span> shaky
          <span class="sw sw-ok"></span> getting there
          <span class="sw sw-fluent"></span> fluent
          <span class="sw sw-locked"></span> locked{' '}
        </p>
        <h3><i class="glyph">{TREBLE}</i> Treble</h3>
        <NoteMap {trainer} clef="t" />
        <h3><i class="glyph">{BASS}</i> Bass</h3>
        <NoteMap {trainer} clef="b" />
        <button type="button" class="link-btn" onclick={() => trainer.wipe()}>Wipe progress</button>
      </section>

      <section class="how" aria-labelledby="how-title">
        <h2 id="how-title">What the game does to you</h2>
        <ol>
          <li><b>Three landmarks first.</b> Middle C, the G line and the C above it (treble); middle C, the F line and bass C (bass). Every new note is shown as a distance from one of them: D is a step above middle C, E a skip below the G line.</li>
          <li><b>New notes come in small groups,</b> once every note in play has come out right and fast three times, spread over at least a minute (under 2.5 s on a piano, 2 s on the computer keyboard, 3 s through the mic). The first time a note shows up its name is printed under it, so that answer doesn't count.</li>
          <li><b>Misses get named and fixed on the spot.</b> A step off means line and space got mixed up; a skip off means you counted one line or space too many. You play the right key, and the note comes back twice: just after the notes on screen, and again about a dozen notes later.</li>
          <li><b>The bar rises.</b> To count as fluent a note has to come out in about half the starting time, and stay that fast on later days: the top three levels are a day or more apart, and a miss drops a note two levels. Hover a note in the map to see its level.</li>
          <li><b>Notes you know show up less.</b> Shaky and slow ones show up more. Ones you haven't seen in a day or more get pulled back in, so long gaps don't wipe what you learned.</li>
          <li><b>You always see the next four notes.</b> In melodic order they move mostly by step and skip, so you read each note as a distance from the last one. With a pulse they move on with the click whether you played or not: your eyes have to stay ahead, and you don't stop to fix mistakes.</li>
          <li><b>Every answer sounds.</b> The dot, the key and the pitch get stored together.</li>
          <li><b>Short sessions.</b> One 60-second sprint a day beats a single hour on Sunday.</li>
        </ol>
      </section>
    </aside>
  </div>
</section>
