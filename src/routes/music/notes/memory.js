import { clamp } from '#lib/math.js';
import { decimal } from '#lib/lang.js';
import { tr } from './i18n.js';

// Answer counts as fast under this many ms. Mic and MIDI get slack for finding the key / detection lag.
export const FAST_MS = { piano: 2500, keys: 2000, midi: 2500, mic: 3000 };
// The bar for moving up out of each box, as a share of FAST_MS: fluent means about twice as fast as "got it".
const SPEED = [1, 1, 1, 0.72, 0.5, 0.5, 0.5];
export const MASTER_BOX = 3;
const MAX_BOX = 6;
// Time since the last move up before a note may enter each box. Boxes 1-3 can be earned in one sitting, but
// with some forgetting in between; 4-6 only on later days, so "fluent" means it held up overnight.
const PROMOTE_GAP = [0, 0, 15e3, 45e3, 8 * 3600e3, 2 * 24 * 3600e3, 5 * 24 * 3600e3];
// How long a note in each box can rest before it counts as due again.
const INTERVALS = [1, 60e3, 5 * 60e3, 30 * 60e3, 24 * 3600e3, 3 * 24 * 3600e3, 7 * 24 * 3600e3];
const BOX_WEIGHT = [8, 5, 3, 2, 1.3, 0.9, 0.7];
// Melodic order: weight by distance in staff steps from the previous note (index 7 = octave).
const MOTION_W = [0.02, 6, 3.5, 1.2, 1, 0.4, 0.4, 0.3];

/** The time a note has to beat to move up from where it is now. */
export const fastFor = (st, input) => FAST_MS[input] * SPEED[st ? st.box : 0];
export const newStat = () => ({ box: 0, n: 0, ok: 0, ema: 0, last: 0, up: 0 });

/** What a first answer does to a note's stats. introduced: its name was printed under it, so it can't count as learnt. */
export function learn(st, { ok, ms, introduced, input }) {
  const now = Date.now(), fast = fastFor(st, input);
  st.n++;
  if (ok) {
    st.ok++;
    if (!introduced) {
      st.ema = st.ema ? st.ema * 0.6 + ms * 0.4 : ms;
      // Fast alone doesn't move a note up: enough time has to have passed since the last move up
      // for the answer to show memory rather than an echo of a few seconds ago.
      if (ms <= fast && st.box < MAX_BOX && now - (st.up || 0) >= PROMOTE_GAP[st.box + 1]) {
        st.box++;
        st.up = now;
      }
    }
  } else {
    // Two levels down, not back to zero: one slip shouldn't wipe a note that held up for days.
    demote(st, 2, input, now);
  }
  st.last = now;
}
/** A note the click left behind. One level down, not two: a wrong key is a misreading, a late one may just be a slow reading. */
export function late(st, input) {
  st.n++;
  st.last = Date.now();
  demote(st, 1, input, st.last);
}
function demote(st, levels, input, now) {
  st.box = Math.max(0, st.box - levels);
  st.up = now;
  // A wrong answer is also a slow one: drag the typical time up so the note gets more turns.
  st.ema = Math.max(st.ema, FAST_MS[input] * 1.2);
}

/** How much a note needs a turn. */
export function learnWeight(st, now, input) {
  if (!st || !st.n) return 7;
  let w = BOX_WEIGHT[st.box];
  if (st.box > 0) w *= clamp((now - st.last) / INTERVALS[st.box], 0.5, 3);
  if (st.ema > fastFor(st, input)) w *= 1.6;
  return w;
}

/** How well a note follows the ones before it, as a tune. */
export function motionWeight(prev, prev2, c) {
  const step = c.d - prev.d;
  const size = Math.abs(step);
  let w = size < MOTION_W.length ? MOTION_W[size] : 0.1;
  if (prev2 && size) {
    const last = prev.d - prev2.d;
    // Tunes keep going the way they were going, and turn back after a leap.
    if (Math.abs(last) >= 3) { if (Math.sign(step) === -Math.sign(last)) w *= 2; }
    else if (last && Math.sign(step) === Math.sign(last)) w *= 1.5;
  }
  if (c.clef !== prev.clef) w *= 0.5;
  return w;
}

/** Colour of a note in the map. */
export function noteClass(st) {
  if (!st || !st.n) return 'new';
  if (st.box >= 5) return 'fluent';
  if (st.box >= MASTER_BOX) return 'ok';
  return 'weak';
}
function formatWait(ms) {
  if (ms < 90e3) return Math.ceil(ms / 1000) + ' s';
  if (ms < 90 * 60e3) return Math.ceil(ms / 60e3) + ' min';
  if (ms < 36 * 3600e3) return Math.ceil(ms / 3600e3) + ' h';
  return Math.ceil(ms / 86400e3) + tr(' days');
}
export function levelInfo(st, input) {
  const parts = [tr('{ok}/{n} right', { ok: st.ok, n: st.n })];
  if (st.ema) parts.push(tr('typical {a} s', { a: decimal((st.ema / 1000).toFixed(1), 'en') }));
  parts.push(tr('level {box} of {MAX_BOX}', { box: st.box, MAX_BOX }));
  let s = parts.join(', ');
  if (st.box < MAX_BOX) {
    s += tr('. Next level: right in under {a} s', { a: decimal((fastFor(st, input) / 1000).toFixed(1), 'en') });
    const wait = PROMOTE_GAP[st.box + 1] - (Date.now() - (st.up || 0));
    if (wait > 0) s += tr(', {a} from now or later', { a: formatWait(wait) });
  }
  return s;
}
