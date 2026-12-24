import { freqOf } from '#lib/music/sound.js';

/** The piano (or held tone) that gives the notes, and the drone. */
export class Sound {
  ctx = null;
  gateUntil = 0;                     // without headphones, the mic isn't listened to until then
  drone = null;

  constructor(settings) { this.settings = settings; }

  open() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.out = this.ctx.createGain();
      this.out.gain.value = 0.55;
      const comp = this.ctx.createDynamicsCompressor();
      this.out.connect(comp).connect(this.ctx.destination);
    }
    this.wake();
    return this.ctx;
  }
  // iOS leaves it 'interrupted' after a screen lock or a call, not 'suspended'. Resuming needs a tap.
  wake = () => { if (this.ctx && this.ctx.state !== 'running' && this.ctx.state !== 'closed') this.ctx.resume().catch(() => {}); };
  close() { this.ctx?.close(); }
  get now() { return this.ctx.currentTime; }

  // A soft piano: a few slightly stretched partials, each decaying faster the higher it is.
  piano(m, t, dur, vel) {
    const c = this.ctx;
    const f0 = freqOf(m);
    const out = c.createGain();
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = Math.min(9000, f0 * 9);
    out.connect(lp).connect(this.out);
    const parts = [[1, 1], [2, 0.42], [3, 0.2], [4, 0.12], [5, 0.06], [6, 0.035]];
    const end = t + dur + 0.6;
    for (const [n, a] of parts) {
      const o = c.createOscillator();
      // Stretched partials (B = 0.0002), normalised so the fundamental stays exactly on pitch.
      o.frequency.value = (f0 * n * (1 + 0.0002 * n * n)) / 1.0002;
      const g = c.createGain();
      const decay = 1.6 / n + 0.25;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(a * vel, t + 0.006);
      g.gain.setTargetAtTime(a * vel * 0.25, t + 0.006, decay);
      g.gain.setTargetAtTime(0, t + dur, 0.12);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(end);
    }
    return end;
  }
  // A held, soft organ-like tone: easier to match than a note that dies away.
  organ(m, t, dur, vel) {
    const c = this.ctx;
    const f0 = freqOf(m);
    const out = c.createGain();
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(vel, t + 0.06);
    out.gain.setValueAtTime(vel, t + dur);
    out.gain.linearRampToValueAtTime(0, t + dur + 0.18);
    out.connect(this.out);
    const end = t + dur + 0.2;
    for (const [n, a] of [[1, 1], [2, 0.3], [3, 0.12], [4, 0.05]]) {
      const o = c.createOscillator();
      o.frequency.value = f0 * n;
      const g = c.createGain();
      g.gain.value = a * 0.5;
      o.connect(g).connect(out);
      o.start(t);
      o.stop(end);
    }
    return end;
  }
  /** Plays [{ m: midi or [midis], at, dur, vel, tone }] from now. Returns when it has died away. */
  play(seq) {
    const t0 = this.open().currentTime + 0.08;
    let end = t0;
    for (const { m, at, dur, vel = 0.5, tone } of seq) {
      const ms = Array.isArray(m) ? m : [m];
      const note = (x, v) => { end = Math.max(end, tone === 'organ' ? this.organ(x, t0 + at, dur, v * 0.8) : this.piano(x, t0 + at, dur, v)); };
      for (const x of ms) note(x, vel / Math.sqrt(ms.length));
      // A low single note is barely audible on a phone speaker: double it an octave up, softly.
      if (ms.length === 1 && ms[0] < 48) note(ms[0] + 12, vel * 0.45);
    }
    if (!this.settings().phones) this.gateUntil = Math.max(this.gateUntil, end + 0.15);
    return end;
  }

  /** Tonic and fifth, held while singing. Only with headphones (the mic would hear it). */
  startDrone(tonic) {
    this.stopDrone();
    const c = this.open();
    const g = c.createGain();
    g.gain.setValueAtTime(0, c.currentTime);
    g.gain.linearRampToValueAtTime(this.settings().droneVol || 0.2, c.currentTime + 0.4);
    g.connect(this.out);
    const oscs = [];
    for (const m of [tonic, tonic + 7]) {
      for (const [n, a] of [[1, 1], [2, 0.3], [3, 0.12]]) {
        const o = c.createOscillator();
        o.frequency.value = freqOf(m) * n;
        const og = c.createGain();
        og.gain.value = a * 0.25;
        o.connect(og).connect(g);
        o.start();
        oscs.push(o);
      }
    }
    // While it fades in, nobody should be singing yet: whatever the mic hears is the drone leaking.
    this.drone = { g, oscs, notes: [tonic - 12, tonic, tonic + 7], t0: c.currentTime, bleed: 0 };
  }
  stopDrone() {
    if (!this.drone) return;
    const c = this.open(), { g, oscs } = this.drone;
    g.gain.cancelScheduledValues(c.currentTime);
    g.gain.setTargetAtTime(0, c.currentTime, 0.08);
    setTimeout(() => { oscs.forEach((o) => o.stop()); g.disconnect(); }, 800);
    this.drone = null;
  }
}
