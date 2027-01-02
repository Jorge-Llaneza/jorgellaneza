// Lays out a written rhythm (notation.js) on a five-line staff: where everything goes, as SVG paths. No DOM.
// Measures are in the drawing's own unit, where two lines of the staff are 10 apart.

const STEM = 35, STAVES = 92; // length of a stem; from one staff to the next
const PAD = 24;                           // room a bar line takes from the notes
const r = (n) => +n.toFixed(2);

const clefWidth = (s, first, { clef = true }) => (clef ? 30 : 6) + (first ? s.meter.reduce((w, [a]) => w + (a > 9 ? 34 : 24), 0) : 0);
/** Which bars go in each system: [from, to). */
function rows(s, systems) {
  const n = s.bars.length - 1, per = Math.ceil(n / systems);
  return Array.from({ length: Math.ceil(n / per) }, (_, i) => [i * per, Math.min(n, (i + 1) * per)]);
}
/** The width it asks for so that its notes don't crowd. */
export function natural(s, o = {}) {
  const gap = Math.min(s.length, ...Object.values(s.voices).flatMap((v) => v.slice(1).map((n, i) => n.t - v[i].t)));
  return Math.max(...rows(s, o.systems ?? 1).map(([a, b], i) => clefWidth(s, !i, o) + (b - a) * PAD + (s.bars[b] - s.bars[a]) * Math.max(27 / gap, 30)));
}

/**
 * o: { width, systems, apart (a staff for each hand), clef, track (room over and under the staff for the
 * player's hits) }. Returns { width, height, top, lines, bars, clefs, meter, voices, place(f), lane(l, system) }.
 */
export function engrave(s, o) {
  const { width, systems = 1, track = false } = o, three = !!s.voices.F, apart = o.apart || three;
  const staves = apart ? [0, STAVES] : [0], foot = staves.at(-1) + 40;
  // Where each voice sits and which way its stems go: right hand up, left hand down.
  const seat = three ? { R: [15, -1], L: [STAVES + 15, -1], F: [STAVES + 35, 1] } : apart ? { R: [25, -1], L: [STAVES + 15, 1] } : { R: [15, -1], L: [35, 1] };
  // Room for the stems over and under the staff, and for the number of a tuplet.
  const numbered = (l) => (s.voices[l].some((n) => n.tuplet) ? 16 : 0), low = three ? 'F' : 'L';
  const top = seat.R[0] - STEM - 6 - numbered('R') - (track ? 18 : 0), under = seat[low][0] + STEM + 4 + numbered(low);
  const each = under + (track ? 18 : 0) + 4 - top;
  const lay = rows(s, systems).map(([a, b], i) => {
    const y = i * each, left = clefWidth(s, !i, o), room = width - left - (b - a) * PAD - 2, t0 = s.bars[a], len = s.bars[b] - t0;
    return {
      y, left, t0, t1: s.bars[b], from: a, to: b,
      // Time runs evenly inside a bar, so that the moving line does too.
      x: (t, bar) => left + 16 + (bar - a) * PAD + ((t - t0) / len) * room,
      line: (k) => left + (k - a) * PAD + ((s.bars[k] - t0) / len) * room + (k === b ? 1 : 0),
    };
  });
  const barOf = (t) => Math.min(s.bars.length - 2, s.bars.findLastIndex((b) => b <= t + 1e-9));
  const at = (t) => { const bar = barOf(t), system = lay.findIndex((w) => bar < w.to), w = lay[system]; return { system, x: w.x(t, bar), y: w.y }; };

  let lines = '', bars = '', clefs = '';
  const meter = [];
  for (const [i, w] of lay.entries()) for (const y0 of staves) {
    const y = w.y + y0;
    for (let k = 0; k < 5; k++) lines += `M0 ${y + k * 10}H${r(width)}`;
    if (o.clef !== false) clefs += `M8 ${y + 10}h4v20h-4zM16 ${y + 10}h4v20h-4z`;
    let x = o.clef === false ? 4 : 30;
    if (!i) for (const [a, b] of s.meter) { const half = a > 9 ? 15 : 10; meter.push({ x: x + half, y: y + 19, text: a }, { x: x + half, y: y + 39, text: b }); x += 2 * half + 4; }
  }
  for (const w of lay) {
    for (let k = w.from + 1; k <= w.to; k++) bars += `M${r(w.line(k) - (k === w.to ? 1.5 : 0))} ${w.y}V${w.y + foot}`;
    if (apart) bars += `M.7 ${w.y}V${w.y + foot}`;
  }

  // Where the player's hits are marked: over the staff the right, under it the left, or the foot.
  const marks = { R: top + 9, C: top + 9, L: three ? 62 : under + 9, F: under + 9 };
  const voices = Object.entries(s.voices).map(([lane, notes]) => voice(notes, lane, seat[lane], { at, width, lay }));
  return {
    width, height: each * lay.length, top, lines, bars, clefs, meter, voices,
    /** f: how far into the cycle, 0 to 1. */
    place: (f) => { const p = at(Math.min(f, 1) * s.length); return { ...p, y0: p.y + top + (track ? 20 : 2), y1: p.y + under }; },
    lane: (l, system) => lay[system].y + marks[l],
  };
}

function voice(notes, lane, [seat, dir], { at, width, lay }) {
  const out = { lane, fill: '', stroke: '', stems: '', rests: '', numbers: [], notes: [] };
  const spots = notes.map((n) => { const { x, y, system } = at(n.t); return { ...n, x, y: y + seat, system, stem: x - dir * 5.6, tip: y + seat + dir * STEM, flags: Math.max(0, Math.log2(n.d) - 2) }; });
  spots.forEach((n, i) => {
    const { x, y } = n;
    if (n.rest) { rest(out, n); return; }
    out.notes.push({ x: r(x), y, open: n.d <= 2, dot: n.dot, f: n.f });
    if (n.d > 1) out.stems += `M${r(n.stem)} ${r(y + dir * 1.5)}V${n.tip}`;
    if (!n.tie) return;
    // A tie, on the side of the heads. Over the end of a line it is left open, and picked up on the next.
    const to = spots[i + 1], arc = (a, b, h) => { const m = r((a + b) / 2); return `M${r(a)} ${h - dir * 7}Q${m} ${h - dir * 14} ${r(b)} ${h - dir * 7}Q${m} ${h - dir * 11.5} ${r(a)} ${h - dir * 7}Z`; };
    if (to.system === n.system) out.fill += arc(x + 3, to.x - 3, y);
    else out.fill += arc(x + 3, width - 3, y) + arc(lay[to.system].left + 2, to.x - 3, to.y);
  });

  // Beams: joined notes share the first one; shorter values add more, or a stub towards their neighbour.
  const beam = (a, b, tip, level) => { const y = tip - dir * level * 7.5; return `M${r(a - 0.7)} ${r(y)}H${r(b + 0.7)}v${-dir * 4.6}H${r(a - 0.7)}Z`; };
  let run = [];
  const close = () => {
    if (run.length === 1) for (let k = 0; k < run[0].flags; k++) out.fill += `M${r(run[0].stem)} ${run[0].tip - dir * k * 8}c1 ${-dir * 9} 11 ${-dir * 10} 7 ${-dir * 22}c1 ${dir * 8} -4 ${dir * 11} -7 ${dir * 13}Z`;
    else if (run.length) {
      out.fill += beam(run[0].stem, run.at(-1).stem, run[0].tip, 0);
      run.forEach((n, i) => {
        for (let k = 1; k < n.flags; k++) {
          const next = run[i + 1], before = run[i - 1];
          if (next?.flags > k) out.fill += beam(n.stem, next.stem, n.tip, k);
          else if (!(before?.flags > k)) out.fill += before ? beam(n.stem - 8, n.stem, n.tip, k) : beam(n.stem, n.stem + 8, n.tip, k);
        }
      });
    }
    run = [];
  };
  for (const n of spots) {
    if (run.length && (n.rest || !n.flags || n.beam !== run[0].beam || n.system !== run[0].system)) close();
    if (!n.rest && n.flags) run.push(n);
  }
  close();

  // The number of a tuplet, with a bracket where no beam holds it together.
  const sets = new Map();
  for (const n of spots) if (n.tuplet) sets.set(n.tuplet.key, [...(sets.get(n.tuplet.key) ?? []), n]);
  for (const set of sets.values()) {
    const a = set[0].x - 5, b = set.at(-1).x + 7, mid = (a + b) / 2, text = set[0].tuplet.n, tip = set[0].y + dir * STEM, y = tip + dir * 8, gap = text.length * 4 + 5;
    const open = set.length < 2 || set.some((n) => n.rest || !n.flags);
    if (open && b - a > 2 * gap) out.stroke += `M${r(a)} ${y - dir * 5}V${y}H${r(mid - gap)}M${r(mid + gap)} ${y}H${r(b)}V${y - dir * 5}`;
    out.numbers.push({ x: r(mid), y: open ? y + 4.5 : tip + (dir < 0 ? -4 : 13), text });
  }
  return out;
}

/** Whole and half rests are a bar on a line, the quarter a zigzag; from the eighth on, a hook for each flag. */
function rest(out, { x, y, d, dot }) {

  if (d <= 2) out.fill += `M${r(x - 6)} ${y - (d === 1 ? 5 : 10)}h12v5h-12z`;
  else if (d === 4) out.rests += `M${r(x - 3)} ${y - 14}l6 8q-6 5 1 11q-8 -3 -4 6`;
  else {
    const hooks = Math.log2(d) - 2;
    for (let k = 0; k < hooks; k++) { const hx = x - 3 - k * 2, hy = y - 7 + k * 8; out.fill += `M${r(hx - 2.2)} ${hy}a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0`; out.rests += `M${r(hx)} ${hy + 1}q5 2 8 -3`; }
    out.rests += `M${r(x + 5)} ${y - 9}L${r(x + 5 - 3 - hooks * 2)} ${y + 4 + hooks * 6}`;
  }
  if (dot) out.fill += `M${r(x + 9)} ${y - 5}a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0`;

}
