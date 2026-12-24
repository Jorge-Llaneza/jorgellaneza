import { mod } from '#lib/math.js';
import { GROUPS, LANDMARKS, MARK_NAMES, MARK_SPOTS, STAFF_REF, describePos, dia, spell } from './theory.js';

const STEP_WORDS = ['', 'a step', 'a skip', 'a 4th', 'a 5th', 'a 6th', 'a 7th', 'an octave'];
const stepWord = (n) => STEP_WORDS[n] || 'more than an octave';

export const ERR_LABELS = {
  step: 'a step off', skip: 'a skip off', leap: 'further off', octave: 'wrong octave',
  accidental: 'wrong sharp or flat', clef: 'read in the other clef', late: 'too late',
};
export const ERR_TIPS = {
  step: 'Step misses mean line and space got mixed up. Before you play, check: does a line go through the note, or does it sit between two lines?',
  skip: 'Skip misses mean a line or space got counted twice or skipped. Count from the nearest landmark, not from the bottom of the staff.',
  leap: 'Big misses are usually guesses. Slow down until you are right first time; speed comes after.',
  octave: 'Right name, wrong octave. Count the ledger lines and check which staff the note is on.',
  accidental: 'Look left of the note before you play: ♯ is the black key just right, ♭ the one just left. With a key signature, every note on that letter changes.',
  clef: "The same spot is a different note in each clef. In bass clef, anchor on the F line between the clef's dots; in treble, on the G line where the clef curls.",
  late: 'Notes slipped past the click. Look at the next note while you play this one, or pick a slower pulse.',
};

// Where a note sits, said as a distance from the nearest landmark the player already knows.
export function relation(it, trainer) {
  const { nameOf } = trainer;
  const first = GROUPS[it.clef][0];
  let best = null;
  for (const n of LANDMARKS[it.clef]) {
    const d = dia(n);
    if (!first.includes(n)) {
      if (!trainer.mastered({ clef: it.clef, d })) continue;
    }
    if (!best || Math.abs(it.d - d) < Math.abs(it.d - best.d)) best = { n, d };
  }
  // Far from every landmark (high and low ledger notes): measure from a closer note that is already mastered.
  let near = null;
  if (Math.abs(it.d - best.d) > 2) {
    for (const n of GROUPS[it.clef].flat()) {
      const d = dia(n);
      if (d === it.d || !trainer.mastered({ clef: it.clef, d })) continue;
      if (Math.abs(it.d - d) < Math.abs(it.d - (near ? near.d : best.d))) near = { clef: it.clef, d };
    }
  }
  const L = nameOf(it.d, 0, false);
  const ref = near || best;
  const off = it.d - ref.d;
  const refName = near
    ? `the ${nameOf(near.d, 0, false)} ${describePos(near)}`
    : MARK_NAMES[it.clef + best.n].replace('%', nameOf(best.d, 0, false));
  let text = off === 0
    ? `${L} is ${(MARK_SPOTS[it.clef + best.n] || describePos(it)).replace('%', L)}`
    : `${L} is ${stepWord(Math.abs(off))} ${off > 0 ? 'above' : 'below'} ${refName}`;
  if (it.fromKey) text += `; the key makes it ${nameOf(it.d, it.acc, false)}`;
  else if (it.acc) text += it.acc === 1 ? ', then ♯: one key right' : ', then ♭: one key left';
  return text;
}

// What kind of misreading a wrong answer was: each kind has its own cause and its own fix.
export function describeError(target, heard, strict, trainer) {
  const { nameOf } = trainer, want = trainer.answerName(target);
  // Without octaves, compare against the copy of the played note nearest the target.
  if (!strict) heard = target.midi + ((mod(heard - target.midi, 12) + 6) % 12) - 6;
  const got = spell(heard, target.d);
  const gotName = nameOf(got.d, got.acc, strict);
  const dd = got.d - target.d;
  const dir = dd > 0 ? 'high' : 'low';
  const onLine = mod(target.d - STAFF_REF[target.clef], 2) === 0;
  if (mod(heard, 12) === mod(target.midi, 12)) {
    return { type: 'octave', gotName, text: `Right name, wrong octave. This ${want} is ${target.midi > heard ? 'higher' : 'lower'}.` };
  }
  if (dd === 0) {
    let text;
    if (target.fromKey) text = `That was ${gotName}. The key signature makes every ${nameOf(target.d, 0, false)} a ${nameOf(target.d, target.acc, false)}.`;
    else if (target.acc) text = `That was ${gotName}. Right spot, but there's a ${target.acc === 1 ? '♯: the black key just right' : '♭: the black key just left'} of it.`;
    else text = `That was ${gotName}. Right spot, but there's no sign: play the white key.`;
    return { type: 'accidental', gotName, text };
  }
  // Reading bass clef as treble puts every note two letters low; treble as bass, two letters high.
  const otherClef = target.clef === 'b' ? mod(dd, 7) === 5 : trainer.settings.clef === 'g' && mod(dd, 7) === 2;
  if (otherClef) {
    const [other, own] = target.clef === 'b' ? ['treble', 'bass'] : ['bass', 'treble'];
    return { type: 'clef', gotName, text: `That was ${gotName}: what this spot is in ${other} clef. In ${own} clef it's ${want}.` };
  }
  const n = Math.abs(dd);
  if (n === 1) return { type: 'step', gotName, text: `That was ${gotName}: a step too ${dir}. This note sits ${onLine ? 'on a line' : 'in a space'}.` };
  if (n === 2) return { type: 'skip', gotName, text: `That was ${gotName}: a skip too ${dir}, one ${onLine ? 'line' : 'space'} off.` };
  return { type: 'leap', gotName, text: `That was ${gotName}: ${stepWord(n)} too ${dir}.` };
}
