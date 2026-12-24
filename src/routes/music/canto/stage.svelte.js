import { Trace } from './trace.js';

/** What the singing screen shows, common to a round and to the free tuner. */
export class Stage {
  eyebrow = $state('');
  title = $state('');
  sub = $state('');
  message = $state.raw({ text: '', warn: false, tone: '' });
  heard = $state.raw(null);          // the voice right now: { m, hz, vib }
  blind = $state(false);
  veiled = $state(false);            // the line stays hidden until the first try
  paused = $state(false);

  /** app: { store, sound, mic }; free: no targets. */
  constructor(app, free) {
    Object.assign(this, app);
    this.settings = app.store.settings;
    this.noteName = app.store.noteName;
    this.trace = new Trace(this.noteName, free);
    this.mic.quiet = [];
  }
  status(text, warn = false, tone = '') { this.message = { text, warn, tone }; }

  /** Everything stops: sound, listening and what was to come. */
  halt() {
    clearTimeout(this.timer);
    this.mic.onframe = null;
    this.mic.hint = null;
    this.sound.stopDrone();
  }
  /** Hidden page, lost mic. «Otra vez» (a tap, which iOS needs) picks it up. */
  pause(text) {
    if (this.paused) return;
    this.halt();
    this.paused = true;
    this.pausedAt = this.sound.now;
    this.onpause?.();
    this.status(text, true);
  }
  async resume() {
    if (!this.paused) return;
    this.sound.open();
    if (!(await this.mic.start()) || !this.paused) return;
    this.paused = false;
    this.status('');
    this.onresume(Math.max(0, this.sound.now - this.pausedAt));
  }
}
