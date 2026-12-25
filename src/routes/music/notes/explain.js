import { mod } from '#lib/math.js';
import { GROUPS, LANDMARKS, MARK_NAMES, MARK_SPOTS, STAFF_REF, describePos, dia, spell } from './theory.js';
import { tr } from './i18n.js';

const STEP_WORDS = ['', tr('a step'), tr('a skip'), tr('a 4th'), tr('a 5th'), tr('a 6th'), tr('a 7th'), tr('an octave')];
const stepWord = (n) => STEP_WORDS[n] || tr('more than an octave');

export const ERR_LABELS = {
  step: tr('a step off'), skip: tr('a skip off'), leap: tr('further off'), octave: tr('wrong octave'),
  accidental: tr('wrong sharp or flat'), clef: tr('read in the other clef'), late: tr('too late'),
};
export const ERR_TIPS = {
  step: tr('Step misses mean line and space got mixed up. Before you play, check: does a line go through the note, or does it sit between two lines?'),
  skip: tr('Skip misses mean a line or space got counted twice or skipped. Count from the nearest landmark, not from the bottom of the staff.'),
  leap: tr('Big misses are usually guesses. Slow down until you are right first time; speed comes after.'),
  octave: tr('Right name, wrong octave. Count the ledger lines and check which staff the note is on.'),
  accidental: tr('Look left of the note before you play: ♯ is the black key just right, ♭ the one just left. With a key signature, every note on that letter changes.'),
  clef: tr('The same spot is a different note in each clef. In bass clef, anchor on the F line between the clef\'s dots; in treble, on the G line where the clef curls.'),
  late: tr('Notes slipped past the click. Look at the next note while you play this one, or pick a slower pulse.'),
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
    ? tr('the {a} {b}', { a: nameOf(near.d, 0, false), b: describePos(near) })
    : MARK_NAMES[it.clef + best.n].replace('%', nameOf(best.d, 0, false));
  let text = off === 0
    ? tr('{L} is {a}', { L, a: (MARK_SPOTS[it.clef + best.n] || describePos(it)).replace('%', L) })
    : tr('{L} is {a} {b} {refName}', { L, a: stepWord(Math.abs(off)), b: off > 0 ? tr('above') : tr('below'), refName });
  if (it.fromKey) text += tr('; the key makes it {a}', { a: nameOf(it.d, it.acc, false) });
  else if (it.acc) text += it.acc === 1 ? tr(', then ♯: one key right') : tr(', then ♭: one key left');
  return text.replace(' de el ', ' del ');
}

// What kind of misreading a wrong answer was: each kind has its own cause and its own fix.
export function describeError(target, heard, strict, trainer) {
  const { nameOf } = trainer, want = trainer.answerName(target);
  // Without octaves, compare against the copy of the played note nearest the target.
  if (!strict) heard = target.midi + ((mod(heard - target.midi, 12) + 6) % 12) - 6;
  const got = spell(heard, target.d);
  const gotName = nameOf(got.d, got.acc, strict);
  const dd = got.d - target.d;
  const dir = dd > 0 ? tr('high') : tr('low');
  const onLine = mod(target.d - STAFF_REF[target.clef], 2) === 0;
  if (mod(heard, 12) === mod(target.midi, 12)) {
    return { type: 'octave', gotName, text: tr('Right name, wrong octave. This {want} is {a}.', { want, a: target.midi > heard ? tr('higher') : tr('lower') }) };
  }
  if (dd === 0) {
    let text;
    if (target.fromKey) text = tr('That was {gotName}. The key signature makes every {a} a {b}.', { gotName, a: nameOf(target.d, 0, false), b: nameOf(target.d, target.acc, false) });
    else if (target.acc) text = tr('That was {gotName}. Right spot, but there\'s a {a} of it.', { gotName, a: target.acc === 1 ? tr('♯: the black key just right') : tr('♭: the black key just left') });
    else text = tr('That was {gotName}. Right spot, but there\'s no sign: play the white key.', { gotName });
    return { type: 'accidental', gotName, text };
  }
  // Reading bass clef as treble puts every note two letters low; treble as bass, two letters high.
  const otherClef = target.clef === 'b' ? mod(dd, 7) === 5 : trainer.settings.clef === 'g' && mod(dd, 7) === 2;
  if (otherClef) {
    const [other, own] = target.clef === 'b' ? [tr('treble'), tr('bass')] : [tr('bass'), tr('treble')];
    return { type: 'clef', gotName, text: tr('That was {gotName}: what this spot is in {other} clef. In {own} clef it\'s {want}.', { gotName, other, own, want }) };
  }
  const n = Math.abs(dd);
  if (n === 1) return { type: 'step', gotName, text: tr('That was {gotName}: a step too {dir}. This note sits {a}.', { gotName, dir, a: onLine ? tr('on a line') : tr('in a space') }) };
  if (n === 2) return { type: 'skip', gotName, text: tr('That was {gotName}: a skip too {dir}, one {a} off.', { gotName, dir, a: onLine ? tr('line') : tr('space') }) };
  return { type: 'leap', gotName, text: tr('That was {gotName}: {a} too {dir}.', { gotName, a: stepWord(n), dir }) };
}
