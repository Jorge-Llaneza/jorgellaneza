// Notes, intervals, scales and voices. No state.
import { mod } from '#lib/math.js';

const LETTERS = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const SOLFEGE = ['Do', 'Do♯', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
export const pc = (m) => mod(m, 12);
/** Scientific octaves: C4 / Do4 is middle C. names: 'letters' or 'solfege'; oct: with its number. */
export const nameOf = (m, names, oct = true) => (names === 'letters' ? LETTERS : SOLFEGE)[pc(m)] + (oct ? Math.floor(m / 12) - 1 : '');

export const INTERVALS = [
  { s: 1, name: '2ª menor', short: '2m' },
  { s: 2, name: '2ª mayor', short: '2M' },
  { s: 3, name: '3ª menor', short: '3m' },
  { s: 4, name: '3ª mayor', short: '3M' },
  { s: 5, name: '4ª justa', short: '4J' },
  { s: 6, name: 'tritono', short: 'TT' },
  { s: 7, name: '5ª justa', short: '5J' },
  { s: 8, name: '6ª menor', short: '6m' },
  { s: 9, name: '6ª mayor', short: '6M' },
  { s: 10, name: '7ª menor', short: '7m' },
  { s: 11, name: '7ª mayor', short: '7M' },
  { s: 12, name: 'octava', short: '8J' },
];
export const INT = Object.fromEntries(INTERVALS.map((i) => [i.s, i]));

// Cadences in close voice leading (I, IV in 2nd inversion, V in 1st, I), over a bass on each root.
// Natural minor uses a minor v, so the 7th degree it then asks for isn't contradicted.
export const SCALES = {
  major: { name: 'mayor', steps: [0, 2, 4, 5, 7, 9, 11, 12], triad: [0, 4, 7], cadence: [[0, 4, 7], [0, 5, 9], [-1, 2, 7], [0, 4, 7, 12]],
    fn: ['tónica', 'supertónica', 'mediante', 'subdominante', 'dominante', 'superdominante', 'sensible'] },
  minor: { name: 'menor natural', steps: [0, 2, 3, 5, 7, 8, 10, 12], triad: [0, 3, 7], cadence: [[0, 3, 7], [0, 5, 8], [-2, 2, 7], [0, 3, 7, 12]],
    fn: ['tónica', 'supertónica', 'mediante', 'subdominante', 'dominante', 'superdominante', 'subtónica'] },
  harm: { name: 'menor armónica', steps: [0, 2, 3, 5, 7, 8, 11, 12], triad: [0, 3, 7], cadence: [[0, 3, 7], [0, 5, 8], [-1, 2, 7], [0, 3, 7, 12]],
    fn: ['tónica', 'supertónica', 'mediante', 'subdominante', 'dominante', 'superdominante', 'sensible'] },
};
const CADENCE_BASS = [0, 5, -5, 0];
// Just intonation minus equal temperament, in cents, by semitones above the tonic. Only used with
// the drone, where a singer may lock onto the pure interval: both count as in tune.
export const JUST = [0, 11.7, 3.9, 15.6, -13.7, -2, -9.8, 2, 13.7, -15.6, 17.6, -11.7];
/** The top of a scale is the tonic again: labelled 1º, not 8º. */
export const DEGREE = ['1º', '2º', '3º', '4º', '5º', '6º', '7º', '1º'];

// Comfortable middle of each voice. Low and middle voices stay under the passaggio; the soprano
// preset touches the first female one (around Mi4–Fa4), which is fine sung lightly.
export const VOICES = {
  bajo: { name: 'Bajo', lo: 40, hi: 59 },
  bar: { name: 'Barítono', lo: 43, hi: 62 },
  ten: { name: 'Tenor', lo: 48, hi: 64 },
  alt: { name: 'Contralto', lo: 53, hi: 69 },
  mez: { name: 'Mezzo', lo: 57, hi: 72 },
  sop: { name: 'Soprano', lo: 60, hi: 76 },
};

// A key is { tonic: MIDI note, kind: scale }.
export const inScale = (k, m) => SCALES[k.kind].steps.slice(0, 7).includes(pc(m - k.tonic));
export const degreeOf = (k, m) => SCALES[k.kind].steps.slice(0, 7).indexOf(pc(m - k.tonic)) + 1;
// Chords go up an octave in a bass range: low chords turn to mud on small speakers.
const lift = (ms) => (Math.min(...ms) < 48 ? ms.map((m) => m + 12) : ms);
/** The chords that set a key, to play. */
export const cadence = (k) => SCALES[k.kind].cadence.map((ch, i) => ({ m: lift([k.tonic - 12 + CADENCE_BASS[i], ...ch.map((x) => k.tonic + x)]), at: i * 0.75, dur: i === 3 ? 1.1 : 0.65, vel: 0.5 }));
export const chordAndTonic = (k, tone) => [{ m: lift(SCALES[k.kind].triad.map((x) => k.tonic + x)), at: 0, dur: 1.1, vel: 0.55 }, { m: k.tonic, at: 1.25, dur: 1.1, tone }];

export const cap = (s) => s[0].toUpperCase() + s.slice(1);
export const signed = (c) => (c > 0 ? '+' : c < 0 ? '−' : '±') + Math.abs(Math.round(c));
export const fixed1 = (x) => x.toFixed(1).replace('.', ',');
/** How far off, as a colour. */
export const toneOf = (c) => (Math.abs(c) <= 10 ? 'hi' : Math.abs(c) <= 25 ? 'mid' : 'lo');
