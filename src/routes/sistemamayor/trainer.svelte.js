import { shuffled } from '#lib/random.js';
import { SISTEMA_MAYOR } from './data.js';
import { tr } from './i18n.js';

const ENTRIES = Object.entries(SISTEMA_MAYOR); // [ [num, word], … ]
const TWO_DIGITS = ENTRIES.filter(([num]) => num.length === 2);
export const TOTAL = ENTRIES.length;
export const QUICK_COUNT = 20;
export const GROUP_SIZE = 4;

/** Compares answers: no case, accents or punctuation. */
const normalize = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
const same = (a, b) => normalize(a) === normalize(b);

export function clock(ms) {
  const s = Math.floor(ms / 1000);
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

/** Elapsed time, redrawn every 250 ms. */
class Clock {
  text = $state('00:00');
  start() { this.from = Date.now(); this.run(); }
  run() { clearInterval(this.timer); this.timer = setInterval(() => { this.text = clock(this.elapsed); }, 250); }
  get elapsed() { return Date.now() - this.from; }
  pause() { this.paused = this.elapsed; this.stop(); }
  resume() { this.from = Date.now() - this.paused; this.run(); }
  stop() { clearInterval(this.timer); }
}

/** One number after another against a time limit; a missed one comes back a few cards later. */
class Quiz {
  current = $state.raw(['00', '']);
  total = $state(0);
  mastered = $state(0);
  answer = $state('');
  verdict = $state.raw(null);      // { ok, text } once answered
  paused = $state(false);
  limit = $state(5);               // seconds per number
  hidden = $state(false);          // hide what is typed
  focus = $state(0);               // goes up each time the text box must take the focus
  clock = new Clock();

  constructor(done) { this.done = done; }

  start(count) {
    this.queue = shuffled(ENTRIES).slice(0, count);
    this.total = this.queue.length;
    this.attempts = 0;
    this.firstTry = 0;
    this.mistakes = new Map();     // num -> { word, given, fails }
    this.times = new Map();        // num -> { word, ms }
    this.paused = false;
    this.clock.start();
    this.ask();
  }
  stop() { this.clock.stop(); clearTimeout(this.limitTimer); clearTimeout(this.nextTimer); }

  ask() {
    this.current = this.queue.shift();
    this.mastered = this.total - this.queue.length - 1;
    this.verdict = null;
    this.answer = '';
    this.focus++;
    this.askedAt = Date.now();
    this.spent = 0;                // time on this number before the last pause
    this.setLimit(this.limit * 1000);
  }
  setLimit(ms) {
    clearTimeout(this.limitTimer);
    this.deadline = Date.now() + ms;
    this.limitTimer = setTimeout(() => this.timeout(), ms);
  }
  togglePause() {
    if (this.paused) {
      this.paused = false;
      this.clock.resume();
      this.askedAt = Date.now();
      this.setLimit(this.left);
      this.focus++;
    } else {
      this.paused = true;
      this.clock.pause();
      this.spent += Date.now() - this.askedAt;
      this.left = Math.max(0, this.deadline - Date.now());
      clearTimeout(this.limitTimer);
    }
  }
  toggleHidden() { this.hidden = !this.hidden; this.focus++; }

  submit() {
    if (this.verdict || this.paused) return;
    clearTimeout(this.limitTimer);
    const [num, word] = this.current;
    if (!same(this.answer, word)) { this.resolve(tr('Era "{word}"', { word }), this.answer.trim()); return; }
    if (!this.mistakes.has(num)) this.firstTry++;
    this.resolve(tr('Correcto'));
  }
  timeout() {
    if (!this.verdict) this.resolve(tr('Tiempo agotado ({a}s) · era "{b}"', { a: this.limit.toFixed(1), b: this.current[1] }), '');
  }
  /** `given`: the wrong answer; undefined if it was right. */
  resolve(text, given) {
    const [num, word] = this.current, ok = given === undefined;
    this.attempts++;
    const time = this.times.get(num) ?? { word, ms: 0 };
    time.ms += this.spent + (this.paused ? 0 : Date.now() - this.askedAt);
    this.times.set(num, time);
    if (!ok) {
      this.mistakes.set(num, { word, given, fails: (this.mistakes.get(num)?.fails ?? 0) + 1 });
      // A few cards ahead, so it doesn't repeat immediately.
      this.queue.splice(Math.min(this.queue.length, 2 + Math.floor(Math.random() * 3)), 0, this.current);
    }
    this.verdict = { ok, text };
    this.nextTimer = setTimeout(() => (this.queue.length ? this.ask() : this.finish()), ok ? 450 : 1100);
  }
  finish() {
    this.stop();
    this.done({
      elapsed: this.clock.elapsed, right: this.firstTry, total: this.total, attempts: this.attempts, mistakes: [...this.mistakes],
      slowest: [...this.times].sort((a, b) => b[1].ms - a[1].ms).slice(0, 10),
    });
  }
}

/** Four numbers, one per second, and their four words in order: as soon as each one is known, or at the end. */
class Chain {
  groups = $state.raw([]);
  index = $state(0);
  step = $state(0);                // number on screen; null after the last one
  given = $state(Array(GROUP_SIZE).fill(''));
  results = $state.raw(null);      // right or not, word by word, once checked
  seconds = $state(1);             // between numbers
  clock = new Clock();

  constructor(done) { this.done = done; }
  get group() { return this.groups[this.index]; }

  start() {
    const all = shuffled(TWO_DIGITS);
    this.groups = Array.from({ length: Math.floor(all.length / GROUP_SIZE) }, (_, i) => all.slice(i * GROUP_SIZE, (i + 1) * GROUP_SIZE));
    this.right = 0;
    this.mistakes = new Map();
    this.clock.start();
    this.play(0);
  }
  stop() { this.clock.stop(); clearTimeout(this.stepTimer); clearTimeout(this.nextTimer); }

  play(index) {
    this.index = index;
    this.given = Array(GROUP_SIZE).fill('');
    this.results = null;
    this.show(0);
  }
  show(i) {
    this.step = i;
    clearTimeout(this.stepTimer);
    this.stepTimer = setTimeout(() => { if (i + 1 < GROUP_SIZE) this.show(i + 1); else this.step = null; }, this.seconds * 1000);
  }
  submit() {
    if (this.results) return;
    this.results = this.group.map(([num, word], i) => {
      const given = this.given[i].trim(), ok = same(given, word);
      if (ok) this.right++; else this.mistakes.set(num, { word, given });
      return ok;
    });
    const next = this.index + 1;
    this.nextTimer = setTimeout(() => (next < this.groups.length ? this.play(next) : this.finish()), this.results.every(Boolean) ? 700 : 1700);
  }
  finish() {
    this.stop();
    const total = this.groups.length * GROUP_SIZE;
    this.done({ elapsed: this.clock.elapsed, right: this.right, total, attempts: total, mistakes: [...this.mistakes], slowest: [] });
  }
}

export class Trainer {
  screen = $state('intro');        // intro, quiz, chain, result
  result = $state.raw(null);
  quiz = new Quiz((r) => this.finish(r));
  chain = new Chain((r) => this.finish(r));

  /** `mode`: full, quick or chain. */
  start(mode = this.mode) {
    this.mode = mode;
    this.screen = mode === 'chain' ? 'chain' : 'quiz';
    if (mode === 'chain') this.chain.start(); else this.quiz.start(mode === 'quick' ? QUICK_COUNT : TOTAL);
  }
  finish(result) { this.result = result; this.screen = 'result'; }
  stop() { this.quiz.stop(); this.chain.stop(); }
}
