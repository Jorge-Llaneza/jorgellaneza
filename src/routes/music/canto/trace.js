import { clamp } from '#lib/math.js';
import { pc } from './theory.js';

const KEEP = 40; // seconds
const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

/** The line of the voice on a canvas: points { t, m, tm }, tm = the target at that moment. The band follows tm. */
export class Trace {
  points = [];
  view = undefined;                  // nothing drawn yet
  canvas = null;

  /** plain: one colour for the whole voice, with no right or wrong. */
  constructor(noteName, plain) { Object.assign(this, { noteName, plain }); }
  /** Attachment for the canvas. */
  mount = (canvas) => { this.canvas = canvas; this.redraw(); return () => { this.canvas = null; }; };
  push(t, m, tm) {
    this.points.push({ t, m, tm });
    while (t - this.points[0].t > KEEP) this.points.shift();
  }
  clear() { this.points = []; }
  redraw = () => { if (this.view !== undefined) this.draw(this.view); };
  /** The last seconds, around a note. */
  live(centre, t) { this.draw({ range: [centre - 2.5, centre + 2.5], win: 6, tEnd: t }); }

  // view: {range: [lo, hi] | null (fit the points), win (s), tEnd, from, ahead (s of future path), path(t)}
  draw(view) {
    this.view = view;
    const { canvas, noteName, points: trace } = this;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    const g = canvas.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    if (!view) return;
    const pts = view.from != null ? trace.filter((p) => p.t >= view.from) : trace;
    const tEnd = view.tEnd != null ? view.tEnd : pts.length ? pts[pts.length - 1].t : 0;
    const win = view.win || Math.max(2, tEnd - (pts.length ? pts[0].t : tEnd) + 0.3);
    let [lo, hi] = view.range || [Infinity, -Infinity];
    if (!view.range) {
      for (const p of pts) for (const v of [p.m, p.tm]) if (v != null) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
      if (!isFinite(lo)) return;
      lo -= 1; hi += 1;
      if (hi - lo < 5) { const c = (hi + lo) / 2; lo = c - 2.5; hi = c + 2.5; }
    }
    const L = 44;
    const tRight = tEnd + (view.ahead || 0), tLeft = tRight - win;
    const y = (m) => h - ((m - lo) / (hi - lo)) * h;
    const x = (t) => L + ((t - tLeft) / win) * (w - L);
    const ink = cssVar('--ink'), line = cssVar('--line'), muted = cssVar('--muted');
    // Semitone grid; labels only where they fit.
    const px = h / (hi - lo);
    g.font = '12px "IBM Plex Mono", monospace';
    g.textBaseline = 'middle';
    for (let k = Math.ceil(lo); k <= Math.floor(hi); k++) {
      const yy = Math.round(y(k)) + 0.5;
      g.strokeStyle = line; g.lineWidth = 1;
      g.beginPath(); g.moveTo(L, yy); g.lineTo(w, yy); g.stroke();
      if (px >= 14 || pc(k) === 0) { g.fillStyle = muted; g.fillText(noteName(k), 4, yy); }
    }
    // Target bands, segment by segment.
    const band = cssVar('--band'), strong = cssVar('--band-strong');
    // Runs of points whose target moves smoothly (a held note or the siren), each drawn as one shape.
    const runs = [];
    let run = [];
    for (const p of pts) {
      if (p.t < tLeft - 0.1 || p.tm == null) { if (run.length > 1) runs.push(run); run = []; continue; }
      if (run.length && Math.abs(p.tm - run[run.length - 1].tm) > 0.3) { runs.push(run); run = [p]; continue; }
      run.push(p);
    }
    if (run.length > 1) runs.push(run);
    const strip = (r, half) => {
      g.beginPath();
      r.forEach((p, i) => (i ? g.lineTo(x(p.t), y(p.tm + half)) : g.moveTo(x(p.t), y(p.tm + half))));
      for (let i = r.length - 1; i >= 0; i--) g.lineTo(x(r[i].t), y(r[i].tm - half));
      g.closePath();
      g.fill();
    };
    for (const r of runs) {
      g.fillStyle = band; strip(r, 0.25);
      g.fillStyle = strong; strip(r, 0.1);
      g.strokeStyle = ink; g.lineWidth = 1.5;
      g.beginPath();
      r.forEach((p, i) => (i ? g.lineTo(x(p.t), y(p.tm)) : g.moveTo(x(p.t), y(p.tm))));
      g.stroke();
    }
    if (view.range && pts.length && pts[pts.length - 1].tm != null && !view.path) {
      const tm = pts[pts.length - 1].tm;
      g.fillStyle = ink; g.font = '600 12px "IBM Plex Mono", monospace'; g.fillText(noteName(Math.round(tm)), 4, y(tm));
    }
    if (view.path) {
      g.strokeStyle = muted; g.setLineDash([4, 5]); g.lineWidth = 1.5;
      g.beginPath();
      for (let t = tEnd; t <= tRight; t += 0.05) { const yy = y(view.path(t)); if (t === tEnd) g.moveTo(x(t), yy); else g.lineTo(x(t), yy); }
      g.stroke(); g.setLineDash([]);
    }
    // The voice, coloured by distance to the target.
    const col = { hi: cssVar('--hi'), mid: cssVar('--mid'), lo: cssVar('--lo'), accent: cssVar('--accent') };
    g.lineWidth = 3;
    g.lineCap = 'round';
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (a.m == null || b.m == null || b.t < tLeft) continue;
      if (Math.abs(a.m - b.m) > 1.5) continue;
      const d = b.tm == null ? 0 : Math.abs(b.m - b.tm) * 100;
      g.strokeStyle = this.plain ? col.accent : d <= 10 ? col.hi : d <= 25 ? col.mid : col.lo;
      g.beginPath();
      g.moveTo(x(a.t), clamp(y(a.m), 2, h - 2));
      g.lineTo(x(b.t), clamp(y(b.m), 2, h - 2));
      g.stroke();
    }
  }
}
