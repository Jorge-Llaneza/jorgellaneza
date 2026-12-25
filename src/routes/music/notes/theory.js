import { mod } from '#lib/math.js';
import { tr } from './i18n.js';

// ---------- names and pitches ----------
export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const SOLFEGE = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
export const PCS = [0, 2, 4, 5, 7, 9, 11];
const SHARP_NAMES = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [5, 0], [5, 1], [6, 0]];
const FLAT_NAMES = [[0, 0], [1, -1], [1, 0], [2, -1], [2, 0], [3, 0], [4, -1], [4, 0], [5, -1], [5, 0], [6, -1], [6, 0]];

// Diatonic index: octave * 7 + letter index. E4 = 30 (treble bottom line), G2 = 18 (bass bottom line).
export const dia = (name) => +name.slice(1) * 7 + LETTERS.indexOf(name[0]);
export const midiOf = (d, acc) => 12 * (Math.floor(d / 7) + 1) + PCS[d % 7] + acc;
export const STAFF_REF = { t: 30, b: 18 };

// Groups are introduced in this order. Landmarks first, then neighbours of landmarks.
export const GROUPS = {
  t: [['C4', 'G4', 'C5'], ['E4', 'B4'], ['D4', 'F4', 'A4'], ['D5', 'E5', 'F5'], ['G5', 'A5'], ['B3', 'A3'], ['B5', 'C6'], ['G3', 'D6']],
  b: [['C3', 'F3', 'C4'], ['A2', 'E3'], ['G2', 'B2', 'D3'], ['G3', 'A3', 'B3'], ['F2', 'E2'], ['D2', 'C2'], ['D4', 'E4'], ['B1', 'A1']],
};
// Notes other notes are explained from, most useful first. The first group's are always known; the rest
// become reference points once they are mastered themselves.
export const LANDMARKS = { t: ['G4', 'C4', 'C5', 'G5', 'C6'], b: ['F3', 'C4', 'C3', 'F2', 'C2'] };
export const MARK_NAMES = {
  tC4: tr('middle %'), bC4: tr('middle %'), tG4: tr('the % line'), bF3: tr('the % line'),
  tC5: tr('the % in space 3'), bC3: tr('the % in space 2'), tG5: tr('the % just above the staff'), bF2: tr('the % just below the staff'),
  tC6: tr('the % on ledger line 2'), bC2: tr('the % on ledger line 2'),
};
export const MARK_SPOTS = {
  tG4: tr('on line 2, where the clef curls'), bF3: tr('on line 4, between the clef\'s dots'),
  tC4: tr('middle %, on the ledger line just below the staff'), bC4: tr('middle %, on the ledger line just above the staff'),
};

// Key signatures by number of sharps (+) or flats (-), and where each sign sits on the staff.
export const KEY_SIGS = { C: 0, G: 1, D: 2, A: 3, F: -1, Bb: -2, Eb: -3 };
const SHARP_ORDER = 'FCGDAEB';
const FLAT_ORDER = 'BEADGCF';
export const SIG_POS = {
  t: { 1: ['F5', 'C5', 'G5', 'D5', 'A4', 'E5', 'B4'], '-1': ['B4', 'E5', 'A4', 'D5', 'G4', 'C5', 'F4'] },
  b: { 1: ['F3', 'C3', 'G3', 'D3', 'A2', 'E3', 'B2'], '-1': ['B2', 'E3', 'A2', 'D3', 'G2', 'C3', 'F2'] },
};

export function groupsFor(clef) {
  if (clef === 'g') {
    return GROUPS.t.map((g, i) => [
      ...g.map((n) => ({ clef: 't', d: dia(n) })),
      ...GROUPS.b[i].map((n) => ({ clef: 'b', d: dia(n) })),
    ]);
  }
  return GROUPS[clef].map((g) => g.map((n) => ({ clef, d: dia(n) })));
}
// A note read through the key signature is tracked apart from the same note written with its own sign.
export function keyOf(it) {
  return it.clef + ':' + LETTERS[it.d % 7] + (it.acc === 1 ? '#' : it.acc === -1 ? 'b' : '') + Math.floor(it.d / 7) + (it.fromKey ? 'k' : '');
}
/** Name of a staff position. names: 'letters' or 'solfege'. */
export function nameOf(d, acc, withOctave, names) {
  const li = d % 7;
  const a = acc === 1 ? '♯' : acc === -1 ? '♭' : '';
  return (names === 'solfege' ? SOLFEGE : LETTERS)[li] + a + (withOctave ? Math.floor(d / 7) : '');
}
export function nameOfMidi(m, withOctave, names) {
  const [li, acc] = SHARP_NAMES[mod(m, 12)];
  return nameOf((Math.floor(m / 12) - 1) * 7 + li, acc, withOctave, names);
}

/** Letters the key signature changes, as letter indexes, in the order the signs are written. */
export const signed = (key) => (KEY_SIGS[key] > 0 ? SHARP_ORDER : FLAT_ORDER).slice(0, Math.abs(KEY_SIGS[key])).split('').map((L) => LETTERS.indexOf(L));
/** A staff position as it is read in a key: an F in G major is an F sharp, written without a sign. */
export function inKey({ clef, d }, key) {
  const acc = signed(key).includes(d % 7) ? Math.sign(KEY_SIGS[key]) : 0;
  return { clef, d, acc, fromKey: acc !== 0 };
}
/** Fills in what follows from a note's position and sign. */
export const complete = (it) => ({ ...it, midi: midiOf(it.d, it.acc), key: keyOf(it) });
/** The forms a staff position can be asked in, with how often each should come up. */
export function variants(pos, { key, accidentals }) {
  const base = inKey(pos, key);
  if (key !== 'C' || !accidentals) return [{ ...base, prior: 1 }];
  const L = LETTERS[pos.d % 7];
  const alts = [];
  if ('CDFGA'.includes(L)) alts.push(1);
  if ('DEGAB'.includes(L)) alts.push(-1);
  return [{ ...base, prior: 0.65 }, ...alts.map((acc) => ({ clef: pos.clef, d: pos.d, acc, fromKey: false, prior: 0.35 / alts.length }))];
}

export function describePos(it) {
  const off = it.d - STAFF_REF[it.clef];
  if (off < -1) {
    const n = Math.floor(-off / 2);
    return off % 2 === 0 ? tr('on ledger line {n} below the staff', { n }) : tr('under ledger line {n} below the staff', { n });
  }
  if (off > 9) {
    const n = Math.floor((off - 8) / 2);
    return off % 2 === 0 ? tr('on ledger line {n} above the staff', { n }) : tr('over ledger line {n} above the staff', { n });
  }
  return off % 2 === 0 ? tr('on line {a} from the bottom', { a: off / 2 + 1 }) : tr('in space {a} from the bottom', { a: (off + 1) / 2 });
}

// Spell a played pitch with the letter closest to the note asked for, so a black key next to the
// right spot reads as "right spot, wrong sign" and not as a different note.
export function spell(m, near) {
  const oct = Math.floor(m / 12) - 1;
  const opts = [SHARP_NAMES[mod(m, 12)], FLAT_NAMES[mod(m, 12)]].map(([li, acc]) => ({ d: oct * 7 + li, acc }));
  return opts.reduce((a, b) => (Math.abs(b.d - near) < Math.abs(a.d - near) ? b : a));
}
