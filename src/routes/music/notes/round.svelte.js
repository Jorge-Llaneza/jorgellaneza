import { mod } from '#lib/math.js';
import { describeError } from './explain.js';
import { fastFor, late, learn, learnWeight, motionWeight } from './memory.js';
import { complete, groupsFor, inKey, keyOf, variants } from './theory.js';
import { decimal } from '#lib/lang.js';
import { tr } from './i18n.js';

const PREVIEW = 5;
const SET_LENGTH = 40;
const SPRINT_MS = 60e3;
const COUNT_IN = 4;

/** One session: the notes on the staff, the answers and the clock. */
export class Round {
  queue = $state([]);                // notes on the staff; the first is the one to play
  pool = $state.raw([]);             // positions in play
  mark = $state(null);               // the first note's colour: 'ok', 'bad' or null
  beatMark = $state(0);              // changes with each click that redraws the staff; 0 = no flash
  correct = $state(0);
  streak = $state(0);
  last = $state.raw(null);           // last right answer { ms, fast }
  clock = $state('');
  low = $state(false);               // last ten seconds
  feedback = $state.raw({ text: '', tone: '' });
  toast = $state('');
  toasting = $state(false);
  hint = $state(null);               // piano key to show as the right one
  flash = $state({});                // piano keys lit up: note -> 'ok' or 'bad'

  pending = [];                      // notes waiting for their turn (see schedule)
  pushed = 0;
  t0 = 0;
  firstTry = true;
  introduced = false;                // its name is printed under it
  resolved = false;                  // answered; with a pulse, the next one comes on the click
  attempts = 0;
  answered = 0;
  bestStreak = 0;
  times = [];
  perNote = {};
  confusions = {};
  errTypes = {};
  unlocked = [];
  beat = -1;
  ended = false;

  constructor(trainer) {
    const s = trainer.settings, now = performance.now();
    this.trainer = trainer;
    this.s = s;
    this.pulse = !!s.pulse;
    this.beatMs = this.pulse ? 60000 / s.pulse : 0;
    this.beat0 = now + (this.pulse ? 400 : 0);
    this.countIn = this.pulse;
    // With a pulse, the clock starts after the count-in.
    this.startAt = this.beat0 + COUNT_IN * this.beatMs;
    this.pool = trainer.naturalPool();
    this.inPlay = this.pool.length;
    this.bestKey = trainer.bestKey();
    this.refill();
  }
  start() {
    if (this.pulse) this.say(tr('Play each note before the next click.'));
    else this.beginNote();
    this.tick();
  }
  stop() {
    this.ended = true;
    cancelAnimationFrame(this.frame);
    clearTimeout(this.toastTimer);
  }
  get target() { return this.queue[0]; }
  say(text, tone = '') { this.feedback = { text, tone }; }
  stat(it) { return this.trainer.db.stats[it.key]; }

  // ---------- choosing notes ----------
  pick() {
    const { queue: q, s } = this, now = Date.now();
    const prev = q[q.length - 1], prev2 = q[q.length - 2];
    const melodic = s.order === 'melodic' && prev;
    const spread = this.pool.length > 2;
    const recent = q.slice(-2).map((it) => it.clef + it.d);
    const cands = this.pool.flatMap((pos) => variants(pos, s));
    let total = 0;
    const ws = cands.map((c) => {
      let w = c.prior * learnWeight(this.trainer.db.stats[keyOf(c)], now, s.input);
      // In melodic order the distance from the last note decides most of it; how well a note is known only nudges.
      if (melodic) w = Math.sqrt(w) * motionWeight(prev, prev2, c);
      else if (recent.includes(c.clef + c.d)) w *= spread ? 0.03 : 0.3;
      total += w;
      return w;
    });
    // No single note may take more than about half the turns, or a stubborn miss crowds out the rest.
    if (spread) {
      for (let j = 0; j < ws.length; j++) {
        const cap = total - ws[j];
        if (ws[j] > cap) { total -= ws[j] - cap; ws[j] = cap; }
      }
    }
    let r = Math.random() * total, i = 0;
    for (; i < ws.length - 1; i++) { r -= ws[i]; if (r <= 0) break; }
    const { clef, d, acc, fromKey } = cands[i];
    return complete({ clef, d, acc, fromKey });
  }
  // Notes that must come back at a set point in the sequence (misses, newly unlocked notes) wait here
  // until the queue reaches that point, so they never land among the notes already on screen.
  schedule({ clef, d, acc, fromKey }, at) {
    const it = complete({ clef, d, acc, fromKey: !!fromKey });
    if (this.pending.some((p) => p.it.key === it.key && Math.abs(p.at - at) < 4)) return;
    this.pending.push({ at, it });
    this.pending.sort((a, b) => a.at - b.at);
  }
  refill() {
    const { queue, pending } = this;
    while (queue.length < PREVIEW) {
      const tail = queue[queue.length - 1];
      const i = pending.findIndex((p) => p.at <= this.pushed && tail?.key !== p.it.key);
      const it = i >= 0 ? pending.splice(i, 1)[0].it : this.pick();
      queue.push({ ...it, seq: this.pushed++ });
    }
  }
  // A missed note comes back twice: right after the notes already on screen, then again about a dozen notes on.
  scheduleRetry(target) {
    const q = this.queue;
    let ahead = false;
    for (let i = 1; i < q.length; i++) {
      if (q[i].key !== target.key) continue;
      // A copy already on screen would be read while the answer is still showing, so swap it for another note.
      // With a pulse the eyes may already have read it; leave it and let it stand in for the first retry.
      if (this.pulse) { ahead = true; continue; }
      let fresh = this.pick();
      for (let guard = 0; fresh.key === target.key && guard < 10; guard++) fresh = this.pick();
      q[i] = { ...fresh, seq: q[i].seq };
    }
    if (!ahead) this.schedule(target, target.seq + PREVIEW + Math.floor(Math.random() * 2));
    this.schedule(target, target.seq + 11 + Math.floor(Math.random() * 3));
  }
  /** Adds the next group once every note in play is known. */
  checkUnlock() {
    const { s, trainer } = this, { progress } = trainer.db;
    if (s.pool !== 'adaptive') return;
    const groups = groupsFor(s.clef), n = progress[s.clef];
    if (n >= groups.length || !groups.slice(0, n).flat().every((it) => trainer.mastered(it))) return;
    progress[s.clef] = n + 1;
    const fresh = groups[n];
    this.pool = trainer.naturalPool();
    this.unlocked.push(...fresh);
    // Let the new notes appear soon, but after the notes already visible.
    fresh.forEach((it, i) => this.schedule(inKey(it, s.key), this.pushed + i * 2 + Math.floor(Math.random() * 2)));
    this.toast = tr('New: ') + fresh.map((it) => trainer.nameOf(it.d, 0, true)).join('  ');
    this.toasting = true;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => { this.toasting = false; }, 2600);
  }

  // ---------- playing ----------
  beginNote() {
    this.t0 = performance.now();
    this.firstTry = true;
    this.resolved = false;
    this.introduced = !this.stat(this.target)?.n;
    this.mark = this.hint = null;
    this.beatMark = this.pulse ? this.beatMark + 1 : 0;
  }
  advance() {
    this.queue.shift();
    this.refill();
    this.answered++;
    this.checkUnlock();
    this.trainer.save();
    if (this.s.session === 'set' && this.answered >= SET_LENGTH) this.trainer.finish();
    else this.beginNote();
  }
  tick() {
    const now = performance.now();
    if (this.pulse) this.checkBeat(now);
    if (this.ended) return;
    const elapsed = Math.max(0, now - this.startAt);
    if (this.s.session === 'sprint') {
      const left = Math.max(0, SPRINT_MS - elapsed), secs = Math.ceil(left / 1000);
      this.clock = secs === 60 ? '1:00' : `0:${String(secs).padStart(2, '0')}`;
      this.low = secs <= 10;
      if (left <= 0) { this.trainer.finish(); return; }
    } else if (this.s.session === 'set') {
      this.clock = String(SET_LENGTH - this.answered);
    } else {
      const secs = Math.floor(elapsed / 1000);
      this.clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    }
    this.frame = requestAnimationFrame(() => this.tick());
  }
  checkBeat(now) {
    const b = Math.floor((now - this.beat0) / this.beatMs);
    if (b <= this.beat) return;
    if (this.beat >= 0 && b > this.beat + 2) {
      // The tab was in the background: carry on from where it stopped instead of failing every beat in between.
      const skip = (b - this.beat - 1) * this.beatMs;
      this.beat0 += skip;
      this.startAt += skip;
    }
    this.onBeat(++this.beat);
  }
  onBeat(b) {
    this.trainer.click(b % 4 === 0);
    if (b < COUNT_IN) {
      this.say(tr('Starts in {a}', { a: COUNT_IN - b }));
      this.beatMark++;
    } else if (b === COUNT_IN) {
      this.countIn = false;
      this.say('');
      this.beginNote();
    } else {
      if (!this.resolved) this.tooLate();
      this.advance();
    }
  }
  tooLate() {
    const { target } = this, want = this.trainer.answerName(target), pn = this.noteLog(target);
    this.attempts++;
    pn.n++;
    pn.miss++;
    late(this.trainer.stat(target.key), this.s.input);
    this.streak = 0;
    this.countError('late', tr('{want}: too late', { want }));
    this.scheduleRetry(target);
    this.say(tr('Too late: that was {want}.', { want }), 'bad');
  }
  noteLog(it) { return (this.perNote[it.key] ??= { it, n: 0, miss: 0, times: [] }); }
  countError(type, confusion) {
    this.errTypes[type] = (this.errTypes[type] || 0) + 1;
    this.confusions[confusion] = (this.confusions[confusion] || 0) + 1;
  }

  /** input: { midi } for a specific pitch, or { pc } when only the pitch class is known (letter keys). */
  answer({ midi, pc, source }) {
    if (this.ended || this.countIn || (this.pulse && this.resolved)) return;
    const { target, trainer, s, firstTry } = this;
    const strict = s.octave && midi != null;
    const ok = strict ? midi === target.midi : mod(midi ?? pc, 12) === mod(target.midi, 12);
    const ms = performance.now() - this.t0;
    const fast = fastFor(this.stat(target), s.input);

    // What to sound: the key that was pressed, or for letter keys the pitch class nearest the target.
    const heard = midi ?? target.midi + ((mod(pc - target.midi, 12) + 6) % 12) - 6;
    if (source !== 'midi') trainer.playNote(heard);
    if (midi != null) this.light(midi, ok ? 'ok' : 'bad');

    const pn = this.noteLog(target), want = trainer.answerName(target);
    if (firstTry) {
      this.attempts++;
      pn.n++;
      learn(trainer.stat(target.key), { ok, ms, introduced: this.introduced, input: s.input });
    }
    if (!ok) {
      const err = describeError(target, heard, strict, trainer);
      if (firstTry) {
        this.streak = 0;
        pn.miss++;
        this.countError(err.type, tr('{want} read as {gotName}', { want, gotName: err.gotName }));
        this.scheduleRetry(target);
      }
      this.firstTry = false;
      // With a pulse there is no stopping to fix it: the right answer is shown and the click moves on.
      if (this.pulse) this.resolved = true;
      this.say(err.text + (this.pulse ? '' : tr(' Play {want} to go on.', { want })), 'bad');
      this.hint = target.midi;
      this.mark = 'bad';
      this.beatMark = 0;
      return;
    }
    if (firstTry) {
      this.correct++;
      this.streak++;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      if (!this.introduced) {
        this.times.push(ms);
        pn.times.push(ms);
      }
      this.last = { ms, fast: ms <= fast };
      this.say(`${want}  ${decimal((ms / 1000).toFixed(2), 'en')} s${ms > fast ? tr('  (aim for under ') + decimal((fast / 1000).toFixed(1), 'en') + ' s)' : ''}`, ms <= fast ? 'ok' : 'slow');
    } else {
      this.say(tr('{want}. It comes back in a moment.', { want }), 'slow');
    }
    if (this.pulse) {
      // The next note comes on the click, not now.
      this.resolved = true;
      this.mark = 'ok';
      this.beatMark = 0;
    } else this.advance();
  }
  light(midi, tone) {
    this.flash[midi] = tone;
    setTimeout(() => { if (this.flash[midi] === tone) delete this.flash[midi]; }, 260);
  }

  // ---------- the end ----------
  summary() {
    const { trainer, s } = this, seconds = (ms) => decimal((ms / 1000).toFixed(2), 'en') + ' s';
    const minutes = (s.session === 'sprint' ? SPRINT_MS : performance.now() - this.startAt) / 60000;
    const sorted = this.times.slice().sort((a, b) => a - b);
    const byCount = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]);
    return {
      npm: this.answered ? this.correct / Math.max(minutes, 0.05) : 0,
      correct: this.correct, attempts: this.attempts, bestStreak: this.bestStreak,
      accuracy: Math.round((this.attempts ? this.correct / this.attempts : 0) * 100),
      median: sorted.length ? seconds(sorted[Math.floor(sorted.length / 2)]) : '–',
      errTypes: byCount(this.errTypes),
      confusions: byCount(this.confusions).slice(0, 6),
      slowest: Object.values(this.perNote)
        .filter((p) => p.times.length || p.miss)
        .map((p) => ({ ...p, t: p.times.length ? p.times.reduce((a, b) => a + b, 0) / p.times.length : Infinity }))
        .sort((a, b) => b.t - a.t)
        .slice(0, 6)
        .map(({ it, t, miss }) => ({
          text: `${trainer.nameOf(it.d, it.acc, true)}${s.clef === 'g' ? (it.clef === 't' ? tr(' (treble)') : tr(' (bass)')) : ''}  ${t === Infinity ? tr('never right') : seconds(t)}`,
          miss,
        })),
      unlocked: this.unlocked.map((it) => trainer.nameOf(it.d, 0, true)),
    };
  }
}
