<script>
  import { clamp } from '#lib/math.js';
  import { relation } from './explain.js';
  import { KEY_SIGS, SIG_POS, STAFF_REF, describePos, dia } from './theory.js';
  import { tr } from './i18n.js';

  let { trainer, round } = $props();

  const S = 14; // space between staff lines
  let width = $state(null);
  // Phones get three notes on a shorter staff so the notes stay big enough to read.
  const narrow = $derived(width != null && width < 560);
  const W = $derived(narrow ? 400 : 680);
  const x0 = 14, x1 = $derived(W - 14);
  const clef = trainer.settings.clef, sig = KEY_SIGS[trainer.settings.key] || 0;
  const staves = clef === 'g' ? [{ clef: 't', top: 62 }, { clef: 'b', top: 62 + 10 * S }] : [{ clef, top: 78 }];
  const top = staves[0].top, bottom = staves[staves.length - 1].top + 4 * S;
  const yOf = (d, c) => staves.find((s) => s.clef === c).top + 4 * S - (d - STAFF_REF[c]) * S / 2;
  const xOf = (i) => (narrow ? 132 + i * 100 : 180 + i * 106) + Math.abs(sig) * 10;
  // G clef: the curl wraps the G line (second from the bottom). F clef: the dots straddle the F line
  // (second from the top). Offsets tuned for Noto Music.
  const CLEFS = { t: { text: '\u{1D11E}', dy: 3.8, size: 4.3 }, b: { text: '\u{1D122}', dy: 3.5, size: 4 } };
  const signSize = (acc) => (acc > 0 ? 2.4 : 2.9) * S;

  /** Ledger lines a note needs, from the staff outwards. */
  function ledgers({ clef: c, d }) {
    const out = [], ref = STAFF_REF[c];
    for (let L = ref - 2; L >= d; L -= 2) out.push(yOf(L, c));
    for (let L = ref + 10; L <= d; L += 2) out.push(yOf(L, c));
    return out;
  }
  const notes = $derived(round.queue.slice(0, narrow ? 3 : undefined).map((it, i) => ({ ...it, x: xOf(i), y: yOf(it.d, it.clef), up: it.d < STAFF_REF[it.clef] + 4, lines: ledgers(it) })));
  const target = $derived(round.target);
  const isNew = $derived(!round.stat(target)?.n);
  const label = $derived.by(() => {
    const { acc, fromKey, clef: c } = target, word = acc === 1 ? tr('sharp') : tr('flat');
    const sign = !acc ? '' : fromKey ? tr(', {word} from the key signature', { word }) : tr(', with a {word}', { word });
    return tr('Note to read: {a} clef, {b}{sign}', { a: c === 't' ? tr('treble') : tr('bass'), b: describePos(target), sign });
  });

  // Centre a line of text under x, squeezed if needed so it stays inside the staff on narrow screens.
  const placed = (text, x) => (node) => {
    const room = W - 16;
    // Plex Mono is 0.6 em per character; the estimate covers a measurement taken before the font has loaded.
    const w = Math.max(node.getComputedTextLength() || 0, text.length * 7.5), tight = w > room;
    if (tight) {
      node.setAttribute('textLength', room);
      node.setAttribute('lengthAdjust', 'spacingAndGlyphs');
    }
    node.setAttribute('x', clamp(x - Math.min(w, room) / 2, 8, W - 8 - Math.min(w, room)));
    return () => { node.removeAttribute('textLength'); node.removeAttribute('lengthAdjust'); };
  };
</script>

<svg id="staff" role="img" aria-label={label} viewBox="0 0 {W} {bottom + 100}" bind:clientWidth={width}>
  <!-- Band behind the note to read now. It's a new one on every click, so that it flashes. -->
  {#key round.beatMark}<rect class={['cursor', round.mark, { tick: round.beatMark }]} x={xOf(0) - 34} y={top - 3.5 * S} width="68" height={bottom - top + 7 * S} rx="6" />{/key}
  {#each staves as st}
    {#each { length: 5 } as _, l}<line class="st-line" x1={x0} x2={x1} y1={st.top + l * S} y2={st.top + l * S} />{/each}
    <text class="clef" x={x0 + 8} y={st.top + CLEFS[st.clef].dy * S} font-size={CLEFS[st.clef].size * S}>{CLEFS[st.clef].text}</text>
    {#if sig}{#each SIG_POS[st.clef][Math.sign(sig)].slice(0, Math.abs(sig)) as n, k}<text class="keysig" x={x0 + 46 + k * 12} y={yOf(dia(n), st.clef) + (sig > 0 ? 7 : 6)} font-size={signSize(sig)}>{sig > 0 ? '♯' : '♭'}</text>{/each}{/if}
  {/each}
  {#if staves.length > 1}<line class="st-bar" x1={x0} x2={x0} y1={top} y2={bottom} />{/if}
  <line class="st-bar" x1={x1} x2={x1} y1={top} y2={bottom} />

  {#each notes as { x, y, up, lines, acc, fromKey }, i}
    <g class={['note', { ahead: i > 0, bad: i === 0 && round.mark === 'bad', done: i === 0 && round.mark === 'ok' }]}>
      {#each lines as ly}<line class="ledger" x1={x - 15} x2={x + 15} y1={ly} y2={ly} />{/each}
      <ellipse cx={x} cy={y} rx="8.6" ry="6.2" transform="rotate(-20 {x} {y})" />
      {#if up}<line class="stem" x1={x + 7.8} x2={x + 7.8} y1={y - 2} y2={y - 3.5 * S} />{:else}<line class="stem" x1={x - 7.8} x2={x - 7.8} y1={y + 2} y2={y + 3.5 * S} />{/if}
      {#if acc && !fromKey}<text class="acc" x={x - 28} y={y + (acc === 1 ? 7 : 6)} font-size={signSize(acc)}>{acc === 1 ? '♯' : '♭'}</text>{/if}
    </g>
    {#if i === 0 && (round.mark === 'bad' || isNew)}
      {@const text = relation(target, trainer)}
      <text class={round.mark === 'bad' ? 'answer-name' : 'intro-name'} {x} y={bottom + 66} text-anchor="middle">{trainer.answerName(target)}{round.mark === 'bad' ? '' : tr(' (new)')}</text>
      <text class="rel" y={bottom + 87} {@attach placed(text, x)}>{text}</text>
    {/if}
  {/each}
</svg>
