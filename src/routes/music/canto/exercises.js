// What each exercise asks for. `r` is the round: its settings, key, names and what has come up so far.
import { clamp, mean } from '#lib/math.js';
import { pick } from '#lib/random.js';
import { DEGREE, INT, SCALES, cap, chordAndTonic, degreeOf, inScale, pc } from './theory.js';
import { tr } from './i18n.js';

export const EXERCISES = {
  calent: tr('Calentamiento'),
  nota: tr('La nota'),
  memoria: tr('Memoria'),
  grados: tr('Grados'),
  int: tr('Intervalos'),
  arm: tr('Dos a la vez'),
  escala: tr('Escalas'),
  arp: tr('Arpegios'),
  eco: tr('Eco'),
  enfriar: tr('Vuelta a la calma'),
};
// The guided 10 minutes, in order, with a short rest between blocks (REST) and a cool-down at the end.
export const GUIDE = [
  { ex: ['calent'], sec: 90, name: tr('Calentamiento') },
  { ex: ['nota', 'memoria'], sec: 60, name: tr('La nota') },
  { ex: ['grados', 'int'], sec: 180, name: tr('Grados e intervalos') },
  { ex: ['escala', 'arp'], sec: 120, name: tr('Escalas y arpegios'), drone: true, newKey: true },
  { ex: ['eco'], sec: 120, name: tr('Eco a ciegas'), blind: true },
  { ex: ['enfriar'], sec: 30, name: tr('Vuelta a la calma'), cool: true },
];
export const GUIDE_TOTAL = GUIDE.reduce((a, b) => a + b.sec, 0);
/** Seconds. */
export const REST = 10;
// How long a note must be held before it's judged: [single notes and intervals, notes of a sequence].
export const HOLDS = { 0.6: [1, 0.5], 0.8: [1.5, 0.6], 1.5: [2, 0.8] };

const randInt = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
function pickWeighted(items, weight) {
  const ws = items.map(weight);
  let r = Math.random() * ws.reduce((a, b) => a + b, 0);
  for (let i = 0; i < items.length; i++) { r -= ws[i]; if (r <= 0) return items[i]; }
  return items[items.length - 1];
}

export function randomKey(s) {
  const kind = pick(s.scales.length ? s.scales : ['major']);
  // Anywhere a five-note scale fits, so the key changes even in a narrow range; whether the
  // whole octave fits is decided per exercise (fullFits).
  const top = s.hi - s.lo >= 7 ? 7 : 0;
  return { tonic: randInt(s.lo, Math.max(s.lo, s.hi - top)), kind };
}
// The octave fits, keeping the top two semitones out of it when the range has room: whole
// scales shouldn't keep landing on the highest note.
const fullFits = (s, k) => k.tonic + 12 <= s.hi - (s.hi - s.lo >= 16 ? 2 : 0);
const scaleNotes = (s, k) => { const out = []; for (let m = s.lo; m <= s.hi; m++) if (inScale(k, m)) out.push(m); return out; };

// Weakest intervals come up more often: unseen, missed or off by many cents.
function weightOf(a) {
  if (!a) return 2;
  return 1 + ((a.n - a.f) / a.n) * 3 + Math.abs(a.rs.length ? mean(a.rs) : 0) / 10;
}

// A prompt: {ex, title, sub, ref, targets: [{m, k, label, up}], anyOct, rel, drone, blind, delay}
// k groups targets for findings: 'nota', 'mem', 'raiz', 'i+7', 'a-4' (harmonic, lower note), 'g:major:3:u'.
export function makePrompt(ex, r) {
  const s = r.settings, { tone } = s, sp = s.hi - s.lo;
  const noteName = r.noteName;
  const keyOf = () => (s.tonal && r.key ? r.key : randomKey(s));
  const keyName = (k) => `${noteName(k.tonic, false)} ${SCALES[k.kind].name}`;
  if ((ex === 'escala' || ex === 'arp' || ex === 'eco') && sp < 7) ex = 'grados';
  if ((ex === 'int' || ex === 'arm') && !s.ints.some((i) => i <= sp)) ex = 'nota';
  if (ex === 'calent') return calentPrompt(r);
  if (ex === 'enfriar') return coolPrompt(s);
  if (ex === 'nota') {
    const k = s.tonal ? keyOf() : null;
    const m = k ? pick(scaleNotes(s, k)) : randInt(s.lo, s.hi);
    return { ex, title: tr('Canta la nota'), sub: tr('Escúchala y cántala igual'), ref: [{ m, at: 0, dur: 1.4, tone }],
      targets: [{ m, k: 'nota', label: noteName(m) }], anyOct: s.anyOct, usesKey: !!k };
  }
  if (ex === 'memoria') {
    if (s.tonal && r.key && r.prompts > 1 && Math.random() < 0.4) {
      const k = r.key;
      const cands = []; for (let m = s.lo; m <= s.hi; m++) if (pc(m - k.tonic) === 0) cands.push(m);
      const m = cands.length ? pick(cands) : k.tonic;
      return { ex, title: tr('Canta la tónica sin oírla'), sub: tr('{a}, de memoria; luego suena para comparar', { a: noteName(k.tonic, false) }), ref: [],
        targets: [{ m, k: 'memt', label: noteName(m) }], anyOct: true, alwaysCheck: true };
    }
    const k = s.tonal ? keyOf() : null;
    const m = k ? pick(scaleNotes(s, k)) : randInt(s.lo, s.hi);
    const delay = randInt(3, 5);
    return { ex, title: tr('Guárdala y cántala'), sub: tr('Suena, {delay} s de silencio, y la cantas', { delay }), ref: [{ m, at: 0, dur: 1.2, tone }], delay,
      targets: [{ m, k: 'mem', label: noteName(m) }], anyOct: s.anyOct, usesKey: !!k };
  }
  if (ex === 'grados') {
    const k = keyOf();
    const notes = scaleNotes(s, k).filter((m) => pc(m - k.tonic) !== 0);
    const m = pick(notes.length ? notes : scaleNotes(s, k));
    const d = degreeOf(k, m);
    return { ex, title: tr('Canta el {a} grado ({b})', { a: DEGREE[d - 1], b: SCALES[k.kind].fn[d - 1] }), sub: tr('En {a}; cántalo con el nombre de la nota', { a: keyName(k) }), ref: chordAndTonic(k, tone), key: k,
      targets: [{ m, k: `g:${k.kind}:${d}:s`, label: noteName(m) }], anyOct: s.anyOct, drone: true, usesKey: true };
  }
  if (ex === 'int' || ex === 'arm') {
    const ints = s.ints.filter((i) => i <= sp);
    const dirs = s.dir === 'both' ? [1, -1] : s.dir === 'up' ? [1] : [-1];
    const pref = ex === 'int' ? 'i' : 'a';
    const pairs = ints.flatMap((iv) => dirs.map((d) => ({ iv, d })));
    const { iv, d } = pickWeighted(pairs, (x) => weightOf(r.stats[pref + (x.d > 0 ? '+' : '-') + x.iv]));
    const k = s.tonal ? keyOf() : null;
    const fits = [];
    for (let x = s.lo; x <= s.hi; x++) if (x + d * iv >= s.lo && x + d * iv <= s.hi) fits.push(x);
    const inKey = fits.filter((x) => !k || (inScale(k, x) && inScale(k, x + d * iv)));
    const root = pick(inKey.length ? inKey : fits);
    const m = root + d * iv;
    if (ex === 'int') {
      return { ex, title: `${cap(INT[iv].name)} ${d > 0 ? tr('ascendente') : tr('descendente')}`, sub: tr('Canta {a} y luego salta', { a: noteName(root) }),
        ref: [{ m: root, at: 0, dur: 1.4, tone }], anyOct: s.anyOct, usesKey: !!k,
        targets: [{ m: root, k: 'raiz', label: noteName(root) }, { m, k: 'i' + (d > 0 ? '+' : '-') + iv, label: noteName(m), up: d > 0 }] };
    }
    const lo = Math.min(root, m), hi = Math.max(root, m);
    const upper = d > 0;
    const tgt = upper ? hi : lo;
    return { ex, title: tr('{a}, las dos a la vez', { a: cap(INT[iv].name) }), sub: tr('Suenan juntas: canta la de {a}', { a: upper ? tr('arriba') : tr('abajo') }),
      ref: [{ m: [lo, hi], at: 0, dur: 1.8, vel: 0.6, tone }], anyOct: s.anyOct, usesKey: !!k,
      targets: [{ m: tgt, k: 'a' + (upper ? '+' : '-') + iv, label: noteName(tgt) }] };
  }
  const k = keyOf();
  const sc = SCALES[k.kind];
  const full = fullFits(s, k);
  let idx;
  if (ex === 'escala') {
    const up = full ? [0, 1, 2, 3, 4, 5, 6, 7] : [0, 1, 2, 3, 4];
    idx = up.concat(up.slice(0, -1).reverse());
  } else if (ex === 'arp') {
    idx = full ? [0, 2, 4, 7, 4, 2, 0] : [0, 2, 4, 2, 0];
  } else {
    // Eco: four notes starting on a chord tone, moving by step or a third, inside the scale.
    const maxI = full ? 7 : 4;
    idx = [pick([0, 2, 4].filter((x) => x <= maxI))];
    while (idx.length < 4) {
      const prev = idx[idx.length - 1];
      const moves = [-2, -1, -1, 1, 1, 2].map((x) => prev + x).filter((x) => x >= 0 && x <= maxI && x !== prev);
      idx.push(pick(moves));
    }
  }
  const targets = idx.map((i, n) => {
    const m = k.tonic + sc.steps[i];
    const dir = n === 0 ? 's' : sc.steps[i] > sc.steps[idx[n - 1]] ? 'u' : 'd';
    return { m, k: `g:${k.kind}:${(i % 7) + 1}:${dir}`, label: ex === 'eco' ? noteName(m) : DEGREE[i], up: dir === 'u' };
  });
  if (ex === 'eco') {
    const phrase = targets.map((t, n) => ({ m: t.m, at: 2.5 + n * 0.6, dur: 0.55 }));
    return { ex, title: tr('Repite la frase'), sub: tr('En {a}: el acorde y cuatro notas', { a: keyName(k) }), ref: [...chordAndTonic(k, tone), ...phrase], key: k,
      targets, anyOct: s.anyOct, usesKey: true, seq: true };
  }
  return { ex, title: tr('{a} de {b}', { a: ex === 'escala' ? tr('Escala') : tr('Arpegio'), b: keyName(k) }),
    sub: tr('{a}, sube y baja a tu ritmo; sostén cada nota hasta que se marque', { a: full ? tr('Una octava') : tr('Cinco notas') }),
    ref: chordAndTonic(k, tone), key: k, targets, anyOct: s.anyOct, rel: true, drone: true, usesKey: true, seq: true };
}
// Warm-up, in turns: a siren that follows a line (opening out from the middle of the range), a
// 5-4-3-2-1 down from the middle, and a slide down into a note. Never recorded.
function calentPrompt(r) {
  const s = r.settings, { tone } = s, sp = s.hi - s.lo;
  const n = r.warmups++;
  const turn = n % 3;
  if (turn === 1 && sp >= 7) {
    const tonic = s.lo + Math.max(0, Math.floor((sp - 7) / 3));
    const steps = [7, 5, 4, 2, 0];
    const targets = steps.map((x, i) => ({ m: tonic + x, k: 'cal', label: DEGREE[[4, 3, 2, 1, 0][i]], up: false }));
    return { ex: 'calent', title: tr('5-4-3-2-1 hacia abajo'), sub: tr('En «u» o con los labios vibrando, ligado y suave; sostén cada nota hasta que se marque'),
      ref: targets.map((t, i) => ({ m: t.m, at: i * 0.5, dur: 0.45, tone })), targets, anyOct: true, noRecord: true, seq: true };
  }
  if (turn === 2) {
    const m = randInt(s.lo, Math.max(s.lo, s.hi - 3));
    return { ex: 'calent', title: tr('Desliza hasta la nota'), sub: tr('Empieza un poco más aguda, baja despacio hasta la franja y quédate'), ref: [{ m, at: 0, dur: 1.2, tone }],
      targets: [{ m, k: 'cal', label: r.noteName(m) }], anyOct: true, noRecord: true };
  }
  // First siren in the middle third, the second a little wider, then the whole range minus one.
  const sirens = Math.floor(n / 3);
  const mid = (s.lo + s.hi) / 2;
  const half = sirens === 0 ? Math.max(1.5, sp / 6) : sirens === 1 ? Math.max(2, sp / 2 - 2) : Math.max(2, sp / 2 - 1);
  const from = Math.round(mid - half), to = Math.max(from + 3, Math.round(mid + half));
  return { ex: 'calent', title: tr('Sirena: sigue la línea'), sub: tr('Con los labios vibrando o en «u», sin cortar el sonido'), ref: [{ m: from, at: 0, dur: 1, tone }],
    targets: [], glide: { from, to }, noRecord: true };
}
// Cool-down: soft sirens down from the middle on a hum, at speaking volume. Never recorded.
function coolPrompt(s) {
  const from = Math.round((s.lo + s.hi) / 2), to = Math.min(from - 3, s.lo + 1);
  return { ex: 'enfriar', title: tr('Vuelta a la calma'), sub: tr('«Mmm» suave, a volumen de hablar, bajando desde el centro de tu voz'), ref: [{ m: from, at: 0, dur: 1, tone: s.tone }],
    targets: [], glide: { from, to, once: true }, noRecord: true };
}
// The siren: hold 1.5 s, glide in 6 s, hold 1 s, and back in 6 s (unless `once`).
const GLIDE = [1.5, 6, 1, 6];
export function glideAt(g, dt) {
  const e = (x) => (1 - Math.cos(Math.PI * clamp(x, 0, 1))) / 2;
  if (dt < GLIDE[0]) return g.from;
  dt -= GLIDE[0];
  if (dt < GLIDE[1]) return g.from + (g.to - g.from) * e(dt / GLIDE[1]);
  dt -= GLIDE[1];
  if (dt < GLIDE[2] || g.once) return g.to;
  dt -= GLIDE[2];
  return g.to - (g.to - g.from) * e(dt / GLIDE[3]);
}
export const glideTotal = (g) => GLIDE[0] + GLIDE[1] + GLIDE[2] + (g.once ? 0 : GLIDE[3]);
