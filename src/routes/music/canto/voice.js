// What the voice does, from its pitch over time. All windows are in seconds, not frames, so the
// screen's refresh rate doesn't matter.
import { mean, median, sd } from '#lib/math.js';

// Two moving means in a row, 0.20 s then 0.25 s: together they let through under 4 % of a 4–8 Hz
// vibrato (one 0.3 s mean let through about a fifth of a 5 Hz one), with about 0.23 s of delay.
const SMOOTH1 = 0.2, SMOOTH2 = 0.25;
const meanBack = (ts, xs, i, win) => {
  let s = 0, n = 0;
  for (let j = i; j >= 0 && ts[i] - ts[j] <= win; j--) { s += xs[j]; n++; }
  return s / n;
};
const REF_WIN = 0.4;     // the smoothed pitch is compared with its median over this long
const BREAK = 0.5;       // a jump this big (semitones) starts a new stretch
const SKIP = 0.15;       // the attack, never measured
/** Silence that ends a stretch. */
export const GAP = 0.12;

/** A stretch of voice without breaks: times, raw pitches and smoothed ones. */
export class Stretch {
  ts = [];
  ms = [];
  s1 = [];
  ss = [];
  judged = null;                     // 'hit' or 'wrong' once held long enough
  final = false;

  constructor(t0) { this.t0 = t0; }
  get length() { return this.ts.length; }

  /** Adds a pitch. Returns it smoothed. */
  push(t, m) {
    this.ts.push(t); this.ms.push(m);
    const i = this.ts.length - 1;
    this.s1.push(meanBack(this.ts, this.ms, i, SMOOTH1));
    this.ss.push(meanBack(this.ts, this.s1, i, SMOOTH2));
    return this.ss[i];
  }
  /** Adds it unless the voice has jumped: the smoothed pitch leaves the median of the last 0.4 s by more than half a semitone. */
  follow(t, m) {
    const s = this.push(t, m);
    if (t - this.t0 <= 0.1) return true;
    const last = [];
    for (let j = this.length - 1; j >= 0 && t - this.ts[j] <= REF_WIN; j--) last.push(this.ss[j]);
    if (Math.abs(s - median(last)) <= BREAK) return true;
    for (const a of [this.ts, this.ms, this.s1, this.ss]) a.pop();
    return false;
  }
  forgetBefore(t) { while (this.ts[0] < t) for (const a of [this.ts, this.ms, this.s1, this.ss]) a.shift(); }
  /** Where it settles, over the last 60 %, so a slide in doesn't count. */
  centre(t) {
    const from = this.t0 + 0.4 * (t - this.t0);
    return median(this.ss.filter((_, j) => this.ts[j] >= from));
  }
  get end() { const i = this.length - 1; return { t: this.ts[i], s: this.ss[i] }; }
  get vibrato() { return vibratoOf(this.ts, this.ms, this.ss); }

  /** The held note: centre, spread (cents), drift, vibrato, when it settled. before: end of the stretch just before. */
  measure(before) {
    const { ts, ms, ss: all, t0, length: n } = this;
    const after = [];
    for (let j = 0; j < n; j++) if (ts[j] - t0 >= SKIP) after.push(j);
    const idxs = after.length >= 5 ? after : [...Array(n).keys()];
    const centre0 = median(idxs.map((j) => all[j]));
    // Measure from where the voice arrives (within 15 cents of where it settles), not the slide in.
    let g = idxs.findIndex((j) => Math.abs(all[j] - centre0) <= 0.15);
    if (g < 0 || idxs.length - g < 5) g = 0;
    const meas = idxs.slice(g);
    const ss = meas.map((j) => all[j]);
    const centre = median(ss);
    const tsM = meas.map((j) => ts[j]);
    const dur = tsM[tsM.length - 1] - tsM[0];
    const third = Math.floor(ss.length / 3);
    const firstRaw = ms.filter((_, j) => ts[j] - t0 < SKIP);
    const scoop = (firstRaw.length >= 3 && mean(firstRaw) - centre <= -0.5) ||
      (!!before && t0 - before.t <= GAP && before.s - centre <= -0.5);
    return {
      centre, scoop, from: tsM[0], sd: sd(ss) * 100,
      drift: dur >= 1.2 && third >= 3 ? (mean(ss.slice(-third)) - mean(ss.slice(0, third))) * 100 : null,
      vib: vibratoOf(tsM, meas.map((j) => ms[j]), ss),
    };
  }
}

// Vibrato from what smoothing removed: regular 4–8.5 Hz and at least ±15 cents.
function vibratoOf(ts, ms, ss) {
  if (ts.length < 20) return null;
  const res = ms.map((m, i) => m - ss[i]);
  const dur = ts[ts.length - 1] - ts[0];
  if (dur < 0.6) return null;
  const amp = Math.SQRT2 * Math.sqrt(mean(res.map((x) => x * x))) * 100;
  // Crossings with hysteresis (a third of the amplitude), so detector noise near zero doesn't count.
  const th = amp / 300;
  let cross = 0, side = 0;
  for (const x of res) {
    const now = x > th ? 1 : x < -th ? -1 : 0;
    if (now && side && now !== side) cross++;
    if (now) side = now;
  }
  const rate = cross / 2 / dur;
  return amp >= 15 && rate >= 4 && rate <= 8.5 ? { rate, amp } : null;
}
