// A rhythm as written music: which notes, rests, ties and tuplets, and in which bars. No DOM; staff.js
// places it and Staff.svelte draws it. It comes out of what the engine parses, so the lab's rhythms
// have their score too.
import { sum } from '#lib/math.js';
import { gcd, lcm } from './engine.js';

// A note: { t, d, dot, rest, tie, f, beam, tuplet }. t in quarters from the start; d: 4 is a quarter,
// 8 an eighth; tie: held into the next one; f: where in the cycle it is struck, 0 to 1 (null for a rest
// or the end of a tie); beam: notes with the same one are joined; tuplet: { n, key }.

const range = (n) => Array.from({ length: n }, (_, i) => i);

// How many units long each written value is, on a grid of eighths or sixteenths: units -> [d, dot].
const values = (unit) => Object.fromEntries([[1, 1, 0], [2, 2, 0], [3, 2, 1], [4, 4, 0], [6, 4, 1], [8, 8, 0], [12, 8, 1], [16, 16, 0], [24, 16, 1]]
  .filter(([, by]) => unit / by >= 1).map(([n, by, dot]) => [n, [unit / by, !!dot]]));
const VALUES = { 8: values(8), 16: values(16) };

// ---------- ratios: the left hand in quarters, the other one as a tuplet over them ----------

/** n equal notes over some beats. Plain values if they fit, otherwise a tuplet. */
function even(n, beats, longest) {
  const g = gcd(n, beats), m = n / g, B = beats / g, each = B / m, out = [];
  const power = (x) => x <= longest && Number.isInteger(Math.log2(x));
  for (const k of range(g)) {
    const from = k * B;
    if (m === 1) { hold(from, B, longest).forEach((x) => out.push(x)); continue; }
    let v = each, tuplet = null, dot = false;
    if (each > 1 && power(each / 1.5)) { v = each / 1.5; dot = true; } else if (!power(each)) {
      // As a triplet is read: notes of the value that would be the next slower one. If none is, the nearest shorter.
      const whole = [4, 2, 1, 0.5, 0.25, 0.125, 0.0625].filter((x) => Number.isInteger(B / x));
      v = whole.find((x) => B / x <= m && m < (2 * B) / x) ?? whole.find((x) => x < each);
      tuplet = { n: m < B / v ? `${m}:${B / v}` : `${m}`, key: k };
    }
    for (const i of range(m)) out.push({ t: from + i * each, d: 4 / v, dot, struck: true, tuplet });
  }
  return out;
}
/** One sound as long as it takes, tied. */
function hold(t, beats, longest) {
  const out = [];
  while (beats > 0) {
    const [v, dot] = [[longest, true], [longest, false], [2, true], [2, false], [1, false]].find(([x, d]) => x * (d ? 1.5 : 1) <= beats);
    out.push({ t, d: 4 / v, dot, struck: !out.length, tie: true });
    t += v * (dot ? 1.5 : 1); beats -= v * (dot ? 1.5 : 1);
  }
  out.at(-1).tie = false;
  return out;
}
/** The right hand moved off the beat: each beat split in equal parts, with ties over them. */
function shifted(a, b, off, longest) {
  const grid = lcm(a, b), per = grid / b, base = 2 ** Math.floor(Math.log2(per)), out = [];
  const put = (from, to, rest) => {
    const first = out.length;
    for (let s = from; s < to;) {
      const beat = Math.floor(s / per);
      if (s % per === 0 && to - s >= per) {
        const n = Math.floor((to - s) / per);
        hold(beat, rest ? 1 : n, longest).forEach((x) => out.push({ ...x, struck: false }));
        s += rest ? per : n * per;
        continue;
      }
      const room = Math.min(to, (beat + 1) * per) - s;
      const [len, by, dot] = [[12, 8, 1], [8, 8, 0], [6, 4, 1], [4, 4, 0], [3, 2, 1], [2, 2, 0], [1, 1, 0]].find(([x]) => x <= room);
      out.push({ t: s / per, d: (4 * base) / by, dot: !!dot, struck: false, tuplet: per === base ? null : { n: `${per}`, key: beat } });
      s += len;
    }
    out.slice(first).forEach((x, i, all) => Object.assign(x, rest ? { rest: true, tie: false } : { struck: !i, tie: i < all.length - 1 }));
  };
  const at = range(a).map((i) => (i * grid) / a + off);
  put(0, at[0], true);
  at.forEach((s, i) => put(s, at[i + 1] ?? grid, false));
  return out;
}
function ratio({ a, b, c, off }) {
  // From eight on, the pulse is written in eighths.
  const half = b > 7, longest = half ? 8 : 4, length = half ? b / 2 : b;
  const voice = (notes) => notes.map((x) => ({ ...x, t: half ? x.t / 2 : x.t, d: half ? x.d * 2 : x.d }))
    .map((x) => ({ ...x, beam: x.tuplet ? 't' + x.tuplet.key : 'b' + Math.floor(x.t + 1e-9) }));
  return {
    meter: [half && b !== 8 ? [b, 8] : [length, 4]], length, bars: [0, length],
    R: voice(off ? shifted(a, b, off, longest) : even(a, b, longest)), L: voice(even(b, b, longest)), F: c ? voice(even(c, b, longest)) : null,
  };
}

// ---------- groups: both hands on the same eighths or sixteenths ----------

/** A group of eighths as twos and threes, which is how they are beamed. */
const split = (g) => (g < 4 ? [g] : g % 2 ? [...split(g - 3), 3] : g === 6 ? [3, 3] : Array(g / 2).fill(2));
/** Beats in a bar when the cycle has this many. */
const perBar = (beats) => (beats <= 4 ? beats : [4, 3, 2].find((n) => beats % n === 0) ?? beats);
// Written otherwise than the rules below would: the claves in two bars, and 6/8 that turns into 3/4.
const TWO_FOUR = { unit: 16, meter: [[2, 4]], bars: [[4, 4]] };
const OWN = {
  'g3+3+4+2+4|4': TWO_FOUR, 'g3+3+4+2+4|4~8': TWO_FOUR, 'g3+4+3+2+4|4': TWO_FOUR, 'g3+3+4+3+3|4': TWO_FOUR,
  'g3+3+2+2+2|3': { unit: 8, meter: [[6, 8], [3, 4]], bars: [[3, 3], [2, 2, 2]], left: [[3, 3]] },
};
// Short notes with rests between them, instead of held until the next one.
const SHORT = new Set(['g4+4|4~2']);

/** { unit, meter, bars }: each bar as the groups it is beamed in. */
function metre({ R, L, grid }) {
  const sR = sum(R), sL = sum(L), pulse = L.length === 1 ? L[0] : 0;
  if ((pulse === 4 && sR % 4 === 0) || (pulse === 1 && grid % 4 === 0)) { const n = perBar(grid / 4); return { unit: 16, meter: [[n, 4]], bars: [Array(n).fill(4)] }; }
  if (pulse === 3) { const n = perBar(grid / 3); return { unit: 8, meter: [[n * 3, 8]], bars: [Array(n).fill(3)] }; }
  if (pulse === 2 && sR % 2 === 0) { const n = perBar(grid / 2); return { unit: 8, meter: [[n, 4]], bars: [Array(n).fill(2)] }; }
  // Two metres at once: the bars are the right hand's over a plain beat, otherwise the left's.
  const [bar, of] = pulse === 1 || pulse === 2 ? [sR, R] : [sL, L];
  return { unit: 8, meter: [bar === 8 ? [4, 4] : [bar, 8]], bars: [bar === 4 ? [2, 2] : of.flatMap(split)] };
}
/** Cuts a sound where it has to be read as two: at a bar line, and where it would hide a beat. */
function cut(s, e, unit, bars, groups) {
  const out = [], fits = VALUES[unit];
  while (s < e) {
    const end = Math.min(e, bars.find((b) => b > s)), next = groups.find((g) => g > s), last = groups.findLast((g) => g <= s);
    const len = end - s, size = next - last;
    let to = end;
    if (s === last) {
      if (!fits[len] || (size === 3 && len > 3 && len % 3)) to = groups.findLast((g) => g < end && g > s && fits[g - s]) ?? s + Math.max(...Object.keys(fits).map(Number).filter((n) => n <= len));
    // An eighth, a quarter and an eighth are read at a glance; anything else off the beat is tied over it.
    } else if (end > next && !(size % 2 === 0 && len === size && s - last === size / 2)) to = next;
    out.push([s, to]);
    s = to;
  }
  return out;
}
function groups(p) {
  const id = p.turned ? p.id.slice(0, -1) : p.id, { grid } = p, own = OWN[id] ?? metre(p), { unit, meter } = own, quarter = unit / 4;
  const pulse = p.pulse, other = pulse === 'L' ? 'R' : 'L';
  const voice = (at, bars) => {
    const edges = [0], starts = [];
    while (edges.at(-1) < grid) { let t = edges.at(-1); for (const g of bars[(edges.length - 1) % bars.length]) { starts.push(t); t += g; } edges.push(t); }
    starts.push(grid);
    const out = [], put = (from, to, rest) => cut(from, to, unit, edges, starts).forEach(([a, b], i, all) => {
      const [d, dot] = VALUES[unit][b - a];
      out.push({ t: a / quarter, d, dot, rest, struck: !rest && !i, tie: !rest && i < all.length - 1, beam: 'g' + starts.findLast((g) => g <= a), tuplet: null });
    });
    if (at[0] > 0) put(0, at[0], true);
    at.forEach((s, i) => {
      const to = at[i + 1] ?? grid, stop = SHORT.has(id) ? Math.min(to, starts.find((g) => g > s)) : to;
      put(s, stop, false);
      if (stop < to) put(stop, to, true);
    });
    return { notes: out, edges };
  };
  const R = voice(p.lanes[other], own.bars), L = voice(p.lanes[pulse], own.left ?? own.bars);
  return { meter, length: grid / quarter, bars: R.edges.map((b) => b / quarter), R: R.notes, L: L.notes, F: null };
}

/**
 * { meter: [[2, 4]], length, bars, voices: { R, L, F } }, in quarters. same: both hands on the pulse,
 * the way a transition begins.
 */
export function write(p, { same = false } = {}) {
  const s = p.kind === 'ratio' ? ratio(p) : groups(p);
  const voice = (notes) => notes && notes.map(({ struck, ...x }) => ({ ...x, rest: !!x.rest, tie: !!x.tie, f: struck ? x.t / s.length : null }));
  const pulse = voice(s.L), other = same ? pulse : voice(s.R);
  const [R, L] = p.pulse === 'L' ? [other, pulse] : [pulse, other];
  return { meter: s.meter, length: s.length, bars: s.bars, voices: { R, L, ...(s.F && { F: voice(s.F) }) } };
}
