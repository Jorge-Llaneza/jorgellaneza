import { ctxToPerf } from './sound.js';
import { tr } from './i18n.js';

export const COUNT_IN = 4;

/** Una toma: la cuenta, los clics y las notas que van llegando hasta que la escala termina. */
export class Take {
  phase = $state('ready');           // ready, count, play, done
  beatOn = $state(-1);               // punto encendido del compás; -1, ninguno
  status = $state.raw(null);         // { text, warn }; null mientras vale lo que diga el teclado
  heard = $state([]);                // velocity de cada nota, para las barras
  keys = $state({});                 // tecla -> { vel, down }

  played = [];
  active = new Map();
  pedalUsed = false;
  shift = null;                      // octavas entre lo que se toca y lo escrito, en semitonos
  kb = '';

  constructor(app, spec, steps) { Object.assign(this, { app, spec, steps }); }

  start() {
    const c = this.app.sound.audio();
    this.beat = 60000 / this.spec.bpm;
    this.dt = this.beat / this.spec.sub;
    this.from = c.currentTime + 0.25;
    this.down = this.from + COUNT_IN * this.beat / 1000;
    this.t0 = ctxToPerf(c, this.down);
    this.nextBeat = 0;
    this.played = [];
    this.heard = [];
    this.pedalUsed = false;
    this.shift = null;
    this.phase = 'count';
    this.status = { text: this.app.readyText, warn: false };
    this.booking = setInterval(() => this.book(c), 25);
    this.book(c);
    this.frame = requestAnimationFrame(() => this.draw());
  }
  stop() {
    clearInterval(this.booking);
    cancelAnimationFrame(this.frame);
  }
  /** Vuelve a la espera, con un aviso si lo hay. */
  reset(status = null) {
    this.stop();
    this.phase = 'ready';
    this.beatOn = -1;
    this.status = status;
  }
  cancel() { this.reset(); this.played = []; this.heard = []; }

  // Clicks are booked a little ahead on the audio clock, so they stay steady even if the page stutters.
  book(c) {
    // A hidden or covered page gets no animation frames, so the end of the take is checked here too.
    if (this.checkEnd(performance.now())) return;
    const horizon = c.currentTime + 0.12;
    while (true) {
      const at = this.from + this.nextBeat * this.beat / 1000;
      if (at > horizon) break;
      if (this.nextBeat < COUNT_IN || this.spec.metro === 'always') this.app.sound.click(at, this.nextBeat % 4 === 0);
      this.nextBeat++;
      // Re-anchor the grid on a fresh clock reading just before the first note is due.
      if (this.nextBeat === COUNT_IN) this.t0 = ctxToPerf(c, this.down);
    }
  }
  draw() {
    const now = performance.now(), b = Math.floor((now - this.t0) / this.beat), always = this.spec.metro === 'always';
    if (b < 0) {
      this.phase = 'count';
      this.beatOn = COUNT_IN + b;
      // Before the first click there's nothing to count yet.
      this.status = { text: this.beatOn >= 0 ? `${this.beatOn + 1}…` : tr('Atento…') };
    } else {
      if (this.phase === 'count') {
        this.phase = 'play';
        this.status = { text: always ? tr('Toca.') : tr('Toca. El clic ya no suena: sigue tú.') };
      }
      this.beatOn = always ? b % 4 : -1;
      if (this.checkEnd(now)) return;
    }
    this.frame = requestAnimationFrame(() => this.draw());
  }
  /** Termina la toma si ya se ha acabado. Devuelve si lo ha hecho. */
  checkEnd(now) {
    const { steps, played, beat, dt, t0 } = this;
    if (!played.length) {
      if (now <= t0 + 10 * beat) return false;
      const { midi } = this.app;
      this.reset({ warn: true, text: midi.warn ? midi.text : tr('No ha llegado ninguna nota. ¿Seguro que el teclado está conectado a este ordenador? Prueba otra vez.') });
      return true;
    }
    const last = played[played.length - 1], silence = now - last.on;
    const total = steps.reduce((a, st) => a + st.notes.length, 0);
    // The final note of the scale arrived and most of the scale is in: wrap up shortly after.
    const isFinal = this.shift != null && steps[steps.length - 1].notes.some((n) => n.pitch === last.p - this.shift);
    const over = silence > Math.max(1600, 3 * beat)
      || now > t0 + 2 * steps.length * dt + 8 * beat
      || (isFinal && played.length >= 0.75 * total && silence > Math.max(350, dt * 1.2));
    if (over) this.finish();
    return over;
  }
  finish() {
    if (this.phase === 'ready' || this.phase === 'done') return;
    if (this.played.length < 3) { this.reset({ text: tr('Muy pocas notas para medir nada. Otra vez cuando quieras.') }); return; }
    this.stop();
    this.phase = 'done';
    this.app.finish(this);
  }

  noteOn(p, v, ts, device) {
    if (this.phase === 'ready') {
      const m = p - (this.shift || 0);
      this.press(m, v);
      setTimeout(() => this.release(m), 180);
      return;
    }
    // Timers in a hidden page run late: a note played after the take was over must not join it.
    if (this.checkEnd(ts)) return;
    const note = { p, v, on: ts, off: null };
    this.played.push(note);
    this.kb ||= device || 'teclado';
    this.active.set(p, note);
    if (this.shift == null) {
      const near = this.steps[0].notes.map((n) => n.pitch).reduce((a, b) => (Math.abs(p - b) < Math.abs(p - a) ? b : a));
      this.shift = 12 * Math.round((p - near) / 12);
    }
    this.press(p - this.shift, v);
    this.heard.push(v);
  }
  noteOff(p, ts) {
    this.release(p - (this.shift || 0));
    const note = this.active.get(p);
    if (note) { note.off = ts; this.active.delete(p); }
  }
  press(m, v) { this.keys[m] = { vel: (v / 127).toFixed(3), down: true }; }
  release(m) { if (this.keys[m]) this.keys[m].down = false; }
}
