import { clamp } from '#lib/math.js';
import { HAND, HARD, LANES, bigOf } from './course.js';
import * as PR from './engine.js';
import { tr } from './i18n.js';

/** How an exercise goes: what the player takes (`mine`), how loud the app plays the rest and when the guide leaves (`free`). */
function plan(id, step, bpm) {
  const base = PR.parse(id), cyc = PR.cycleSec(base, bpm);
  const p = step === 'inv' ? PR.swap(base) : base;
  const t = { p, bpm, cyc, cycles: clamp(Math.round(16 / cyc), 4, 12), mine: ['R', 'L'], vol: () => 0.55, free: () => false, comp: step === 'comp' };
  if (step === 'comp') t.mine = ['C'];
  if (step === 'izq') { t.mine = ['L']; t.vol = (l) => (l === 'L' ? 0 : 0.9); }
  if (step === 'der') { t.mine = ['R']; t.vol = (l) => (l === 'R' ? 0 : 0.9); }
  if (step === 'dos' && p.lanes.F) t.vol = (l) => (l === 'F' ? 0.9 : 0.5);
  if (step === 'pie') { t.mine = ['F']; t.vol = (l) => (l === 'F' ? 0 : 0.8); }
  if (step === 'pieiz' || step === 'pieder') { t.mine = [step === 'pieiz' ? 'L' : 'R', 'F']; t.vol = (l) => (t.mine.includes(l) ? 0.3 : 0.8); }
  // Transitions: two cycles of something plain (`alt`), two of the polyrhythm.
  if (step === 'entra') {
    t.vol = (l) => (l === p.pulse ? 0.8 : 0);
    t.plain = { [p.pulse]: p.lanes[p.pulse] };
  }
  if (step === 'cambio') {
    t.vol = (l) => (l === p.pulse ? 0.8 : 0.3);
    const pulse = p.lanes[p.pulse];
    t.plain = { R: pulse, L: pulse };
    t.same = { ...p, lanes: t.plain, comp: pulse };
  }
  if (t.plain) {
    t.cycles = 8;
    t.alt = (c) => c % 4 < 2;
    t.lanesAt = (c) => (t.alt(c) ? t.plain : p.lanes);
  }
  if (step === 'solo') { t.cycles = 2 + clamp(Math.round(12 / cyc), 3, 8); t.free = (c) => c >= 2; t.vol = (l, c) => (c < 2 ? 0.55 : 0); }
  if (step === 'solo3') { t.cycles = 2 + clamp(Math.round(12 / cyc), 3, 8); t.vol = (l, c) => (l === 'F' ? 0.9 : c < 2 ? 0.55 : 0); }
  if (step === 'inv') { t.cycles = 3 + clamp(Math.round(10 / cyc), 3, 8); t.free = (c) => c >= 3; t.vol = (l, c) => (c < 3 ? 0.55 : 0); }
  if (step === 'tres') t.mine = ['R', 'L', 'F'];
  // Notes of one hand this close are a chord, even a rolled one.
  t.chord = t.comp ? 35 : Math.min(80, Math.min(...LANES.filter((l) => p.lanes[l]).map((l) => cyc / p.lanes[l].length)) * 400);
  t.countIn = cyc < 2.2 ? 2 : 1;
  return t;
}
function expected(t, start) {
  const out = [];
  for (let c = 0; c < t.cycles; c++) {
    const lanes = t.lanesAt ? t.lanesAt(c) : t.p.lanes, alt = !!t.alt?.(c);
    for (const l of t.mine) (l === 'C' ? t.p.comp : lanes[l] || []).forEach((pos, i) => out.push({ t: start + c * t.cyc + (pos / t.p.grid) * t.cyc, lane: l, pos, i, cyc: c, free: t.free(c), alt }));
  }
  return out.sort((a, b) => a.t - b.t);
}

/** One go at an exercise, from the start button to the last hit. */
export class Take {
  on = $state(false);
  count = $state('');
  message = $state.raw({ text: '', quiet: false }); // quiet: shown but not read aloud, so a screen reader doesn't talk over the rhythm
  head = $state(null);               // where the line is, 0 to 1; null = hidden
  lit = $state(null);                // where to light hits from; null = none
  taps = $state([]);                 // marks of the player's hits: { lane, f, tone }
  straight = $state(false);          // drawing the equal hands of a transition
  down = $state({});                 // pads being pressed
  last = -99;
  input = null;                      // key, touch or midi
  wrong = -Infinity;
  chordAt = {};
  timers = {};

  constructor(app, id, step) {
    Object.assign(this, { app, id, step }, plan(id, step, app.progress.bpmOf(id)));
  }
  say(text, quiet = false) { if (text !== this.message.text) this.message = { text, quiet }; }
  begin() {
    const { app } = this;
    // The tempo may have changed since it was opened.
    Object.assign(this, plan(this.id, this.step, app.progress.bpmOf(this.id)));
    this.straight = !!this.same;
    this.taps = [];
    this.wrong = -Infinity;
    this.on = true;
    app.play({
      poly: this.p, bpm: () => this.bpm, vol: this.vol, lanes: (c) => (this.lanesAt && c >= 0 ? this.lanesAt(c) : null),
      sub: () => app.progress.settings.sub && !HARD.includes(this.step), cycles: this.cycles, countIn: this.countIn,
    });
  }

  /** Every frame. Returns whether the take is over. */
  follow(t, at, played) {
    if (!this.matcher) {
      this.start = played.find((c) => c.n === 0)?.start ?? played[0].start + this.countIn * this.cyc;
      this.exp = expected(this, this.start);
      this.matcher = PR.matcher(this.exp, true);
    }
    const { n, x } = at, { p, cycles, exp } = this;
    if (n < 0) {
      this.count = p.lanes[p.pulse].filter((pos) => pos / p.grid <= x).length || '';
      this.say(n === -1 ? tr('Entras en el próximo 1') : tr('Escucha el pulso'));
      this.head = x;
      return false;
    }
    const free = this.free(n), over = n >= cycles - 1 && x >= 1;
    if (n !== this.last && n < cycles) {
      this.last = n;
      this.straight = !!this.same && this.alt(n);
      if (!free) this.taps = [];
    }
    this.count = '';
    this.head = free || over ? null : x;
    this.lit = free || over ? null : x % 1;
    this.say(performance.now() - this.wrong < 1200 ? tr('Esa mano la lleva la app') : this.phase(n, free), !free && !this.alt);
    // Without the guide the player may be running behind: wait for the last hit a little longer.
    return t > this.start + cycles * this.cyc + (this.free(cycles - 1) && exp[exp.length - 1].tap === null ? 1 : 0.25);
  }
  phase(n, free) {
    const { cycles, id, p, same } = this, left = cycles - n;
    if (this.alt) {
      const alone = same ? tr('Las dos manos iguales') : tr('Toca solo la ') + HAND[p.pulse];
      if (n % 4 === 1) return alone + tr('. En el próximo 1, las dos: ') + bigOf(id);
      return this.alt(n) ? alone : same ? bigOf(id) : tr('Las dos manos');
    }
    if (free) return left > 0 ? tr('Sin guía, sigue tú. {a}', { a: left === 1 ? tr('Última vuelta') : tr('Quedan ') + left }) : tr('Sin guía, sigue tú');
    return tr('Vuelta ') + Math.min(n + 1, cycles) + tr(' de ') + cycles;
  }

  hit(lane, perf, input) {
    const { app: { progress, sound }, p, mine } = this;
    if (this.comp) lane = 'C';
    // Alone on one hand, a piano plays it from any key.
    if (input === 'midi' && lane !== 'F' && mine.length === 1 && mine[0] !== 'F') lane = mine[0];
    if (!p.lanes[lane] && lane !== 'C') return;
    // The notes of a chord or an octave are one hit.
    if (input === 'midi') { if (perf - this.chordAt[lane] < this.chord) return; this.chordAt[lane] = perf; }
    if (progress.settings.echo) { sound.open(); sound.hit(lane, 0, 0.9); }
    this.press(lane);
    if (!this.matcher) return;
    if (!mine.includes(lane)) { this.wrong = performance.now(); return; }
    const t = sound.heard(perf) - (progress.lat[input] || 0) / 1000;
    if (Number.isNaN(t)) return;
    this.input = input;
    const m = this.matcher.add(t, lane), at = this.app.player?.at(t);
    if (m) this.taps.push({ lane, f: m.e.pos / p.grid + m.err / this.cyc, tone: Math.abs(m.err) > PR.tolerance(p, this.cyc) ? 'bad' : '' });
    else if (at && at.n >= 0) this.taps.push({ lane, f: Math.min(at.x, 1), tone: 'extra' });
  }
  press(lane) {
    this.down[lane] = true;
    clearTimeout(this.timers[lane]);
    this.timers[lane] = setTimeout(() => { this.down[lane] = false; }, 90);
  }
}
