import KV from '#lib/kv.js';
import { LETTERS, typedLetter } from '#lib/dni/dni.js';
import { mean, median, sum } from '#lib/math.js';
import { rand, shuffle } from '#lib/random.js';
import { saveJSON } from '#lib/saved.js';
import { decimal } from '#lib/lang.js';
import { tr } from './i18n.js';

const STORE_KEY = 'dniletter.v1';
const SPRINT_MS = 60000;
const WEAK_COUNT = 25;
const REINSERT_AHEAD = 3;
const NEXT_DELAY_OK = 160;
const NEXT_DELAY_BAD = 1100;
const EMA_ALPHA = 0.3;

const MODES = { round: tr('Ronda de 23'), sprint: tr('Sprint 60 s'), weak: tr('Puntos flojos') };
const ALL = Array.from({ length: 23 }, (_, r) => r);

const emptyStats = () => ({ perR: ALL.map(() => ({ n: 0, err: 0, ema: null })), best: {} });

export const shortTime = (ms) => (ms == null ? '—' : ms < 10000 ? Math.round(ms) + ' ms' : (ms / 1000).toFixed(1) + ' s');
export const totalTime = (ms) => decimal((ms / 1000).toFixed(2)) + ' s';

/** A random 8-digit DNI number whose remainder mod 23 is `r`. */
const dniFor = (r) => String(rand(Math.floor((99999999 - r) / 23) + 1) * 23 + r).padStart(8, '0');

/** One game: its questions, answers and clock. */
class Round {
  number = $state('–');              // what is asked: the remainder, or a whole DNI
  result = $state.raw(null);         // last answer { letter, right, ok, ms, r }; null while waiting for one
  last = $state.raw(null);           // same, but it stays until the next answer
  answers = $state.raw([]);
  progress = $state.raw({ label: '', pct: 0 });
  r = -1;
  asked = 0;
  startedAt = 0;
  locked = true;

  constructor(mode, src, game) {
    this.mode = mode;
    this.src = src;
    this.game = game;
    this.title = MODES[mode] + (src === 'dni' ? tr(' · DNI entero') : '');
    this.queue = mode === 'round' ? shuffle(ALL.slice()) : [];
  }
  start() {
    if (this.mode === 'sprint') {
      this.end = performance.now() + SPRINT_MS;
      this.ticker = setInterval(() => { if (this.left <= 0) this.finish(); else this.updateProgress(); }, 100);
    }
    this.updateProgress();
    this.next();
  }
  stop() { clearInterval(this.ticker); clearTimeout(this.nextTimer); this.stopped = true; }
  finish() { this.stop(); this.game.finish(this); }

  get left() { return this.end - performance.now(); }
  get right() { return this.answers.filter((a) => a.ok); }
  updateProgress() {
    const { mode } = this;
    if (mode === 'sprint') {
      const left = Math.max(0, this.left);
      this.progress = { label: `${Math.ceil(left / 1000)} s · ${this.right.length} ✓`, pct: 100 - (left / SPRINT_MS) * 100 };
    } else {
      const [done, total] = mode === 'round' ? [23 - new Set(this.queue).size, 23] : [this.asked, WEAK_COUNT];
      this.progress = { label: `${done} / ${total}`, pct: (done / total) * 100 };
    }
  }
  /** Next remainder, or null when the game is over. */
  draw() {
    if (this.mode === 'round') return this.queue.length ? this.queue.shift() : null;
    if (this.mode === 'weak') return this.asked < WEAK_COUNT ? this.game.weakest(this.r) : null;
    if (this.left <= 0) return null;
    let r;
    do { r = rand(23); } while (r === this.r);
    return r;
  }
  next() {
    const r = this.draw();
    if (r === null) { this.finish(); return; }
    this.r = r;
    this.number = this.src === 'dni' ? dniFor(r) : String(r);
    this.result = null;
    // Start the clock once the number has actually been painted.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (this.stopped) return;
      this.startedAt = performance.now();
      this.locked = false;
    }));
  }
  answer(letter) {
    if (this.locked) return;
    const ms = performance.now() - this.startedAt, { r } = this, right = LETTERS[r], ok = letter === right;
    this.locked = true;
    this.asked++;
    this.answers = [...this.answers, { r, ms, ok, letter }];
    this.game.record(r, ms, ok);
    this.result = this.last = { letter, right, ok, ms, r };
    if (!ok && this.mode === 'round') this.queue.splice(Math.min(REINSERT_AHEAD, this.queue.length), 0, r);
    this.updateProgress();
    this.nextTimer = setTimeout(() => this.next(), ok ? NEXT_DELAY_OK : NEXT_DELAY_BAD);
  }
}

export class Game {
  stats = $state(emptyStats());      // perR: typical time and misses per remainder; best: records per mode and source
  source = $state('mod');            // what is shown: the remainder ("mod") or the whole number ("dni")
  round = $state.raw(null);          // the game being played
  result = $state.raw(null);         // the one just finished
  lastMode = 'round';

  start() {
    try {
      const raw = JSON.parse(KV.getItem(STORE_KEY));
      if (raw && Array.isArray(raw.perR) && raw.perR.length === 23) this.stats = raw;
    } catch (e) { /* storage blocked or corrupt */ }
    return () => this.round?.stop();
  }
  save() { saveJSON(STORE_KEY, this.stats); }
  best(mode) { return this.stats.best[mode + '_' + this.source]; }
  clear() {
    if (!confirm(tr('¿Borrar tiempos, fallos y mejores marcas?'))) return;
    this.stats = emptyStats();
    this.save();
  }

  play(mode = this.lastMode) {
    this.lastMode = mode;
    this.result = null;
    this.round = new Round(mode, this.source, this);
    window.scrollTo(0, 0);
    this.round.start();
  }
  menu() {
    this.round?.stop();
    this.round = this.result = null;
    window.scrollTo(0, 0);
  }

  /** A remainder at random, more likely the slower and the more missed it is. */
  weakest(exclude) {
    const weights = this.stats.perR.map((s, r) => (r === exclude ? 0 : !s.n ? 4000 : (s.ema || 2000) * (1 + s.err / s.n * 3)));
    let x = Math.random() * sum(weights);
    const r = weights.findIndex((w) => (x -= w) <= 0);
    return r < 0 ? 22 : r;
  }
  /** Only right answers feed the typical time; misses count as errors. */
  record(r, ms, ok) {
    const s = this.stats.perR[r];
    s.n++;
    if (ok) s.ema = s.ema == null ? ms : s.ema + EMA_ALPHA * (ms - s.ema);
    else s.err++;
    this.save();
  }
  finish({ mode, src, title, answers, right }) {
    if (!answers.length) { this.menu(); return; }
    const times = right.map((a) => a.ms), key = mode + '_' + src, prev = this.stats.best[key];
    const total = sum(answers.map((a) => a.ms)); // every keystroke's reaction time, including misses and their repeats
    const mark = { round: total, sprint: right.length }[mode];
    const record = mode !== 'weak' && (!prev || (mode === 'round' ? mark < prev : mark > prev));
    if (record) this.stats.best[key] = mark;
    this.save();
    this.result = {
      mode, title, total, prev, record, right: right.length, errors: answers.length - right.length,
      median: median(times, null), mean: times.length ? mean(times) : null, fastest: times.length ? Math.min(...times) : null,
      accuracy: Math.round((right.length / answers.length) * 100),
      byR: ALL.map((r) => {
        const mine = answers.filter((a) => a.r === r);
        return { r, ms: median(mine.filter((a) => a.ok).map((a) => a.ms), null), err: mine.some((a) => !a.ok) };
      }),
    };
    this.round = null;
    window.scrollTo(0, 0);
  }

  onkeydown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (this.round) {
      if (e.key === 'Escape') this.menu(); else typedLetter(e, (l) => this.round.answer(l));
    } else if (this.result) {
      if (e.key === 'Enter') { e.preventDefault(); this.play(); } else if (e.key === 'Escape') this.menu();
    } else {
      const mode = { 1: 'round', 2: 'sprint', 3: 'weak' }[e.key];
      if (mode) this.play(mode);
    }
  };
  /** Coming back to the tab shouldn't count the time you were away. */
  onvisibilitychange = () => { if (!document.hidden && this.round && !this.round.locked) this.round.startedAt = performance.now(); };
}
