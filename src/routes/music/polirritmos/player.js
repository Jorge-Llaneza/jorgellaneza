import { LANES } from './course.js';
import { cycleSec } from './engine.js';

// Every bar's first hit is accented, each hand by its own bar.
const accent = (p, lane, pos) => (p.bars && p.bars[lane] ? p.bars[lane].includes(pos) : pos === 0);

/**
 * Plays a rhythm: books hits a little ahead, one cycle at a time. o: { poly, bpm(), vol(lane, cycle),
 * sub(), lanes(cycle), cycles, countIn }. Count-in cycles have negative numbers.
 */
export class Player {
  cycles = [];
  queue = [];
  nextStart = null;
  done = false;

  constructor(sound, o) {
    Object.assign(this, { sound, o, n: -(o.countIn || 0) });
    this.timer = setInterval(() => this.book(), 25);
    this.book();
  }
  stop() { clearInterval(this.timer); this.sound.hush(); }

  fill(c) {
    const { poly, lanes: at } = this.o, lanes = at?.(c.n) || poly.lanes;
    const add = (lane, pos) => this.queue.push({ t: c.start + (pos / poly.grid) * c.dur, lane, pos, n: c.n });
    for (const l of LANES) for (const x of lanes[l] || []) add(l, x);
    for (let i = 0; i < poly.grid; i++) add('S', i);
    this.queue.sort((a, b) => a.t - b.t);
  }
  /** New tempo from where we are, without waiting for the cycle to end. */
  retempo() {
    const cut = this.sound.ctx.currentTime + 0.03, at = this.at(cut);
    if (!at) return;
    const dur = cycleSec(this.o.poly, this.o.bpm()), c = { n: at.n, start: cut - Math.min(at.x, 1) * dur, dur };
    this.sound.hush(cut);
    this.cycles = this.cycles.filter((k) => k.start < c.start && k.n < at.n).concat(c);
    this.queue = [];
    this.fill(c);
    this.queue = this.queue.filter((e) => e.t >= cut);
    this.nextStart = c.start + dur;
    this.n = at.n + 1;
  }
  book() {
    const { sound, o } = this, { ctx } = sound;
    if (ctx.state !== 'running') return;
    this.nextStart ??= ctx.currentTime + 0.25;
    while (!this.done && this.nextStart < ctx.currentTime + 0.4) {
      const c = { n: this.n, start: this.nextStart, dur: cycleSec(o.poly, o.bpm()) };
      this.cycles.push(c);
      if (this.cycles.length > 400) this.cycles.shift();
      this.fill(c);
      this.nextStart += c.dur;
      this.n++;
      if (o.cycles && this.n >= o.cycles) this.done = true;
    }
    while (this.queue.length && this.queue[0].t < ctx.currentTime + 0.15) {
      const e = this.queue.shift();
      if (e.t < ctx.currentTime - 0.05) continue; // woke up late: don't pile up old hits
      const v = this.volume(e);
      if (v > 0) sound.hit(e.lane, e.t, v, accent(o.poly, e.lane, e.pos));
    }
  }
  volume({ lane, n }) {
    const { o } = this;
    if (lane === 'S') return (n < 0 ? o.poly.kind === 'group' : o.sub?.()) ? 1 : 0;
    if (n < 0) return lane === o.poly.pulse ? 1 : 0;
    return o.vol(lane, n);
  }
  /** Where the rhythm is at time t: { n: cycle, x: 0 to 1 within it }. */
  at(t) {
    const c = this.cycles.findLast((k) => t >= k.start);
    return c ? { n: c.n, x: (t - c.start) / c.dur } : null;
  }
}
