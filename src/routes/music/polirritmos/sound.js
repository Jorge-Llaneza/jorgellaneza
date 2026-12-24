import { median } from '#lib/math.js';

/** The four voices, on one AudioContext, and what is being heard at each moment. */
export class Sound {
  ctx = null;
  live = new Set();
  offs = [];

  /** settings(): the current ones; oncut(): something (a call, Siri) has taken the sound. */
  constructor(settings, oncut) { Object.assign(this, { settings, oncut }); }

  open() {
    if (!this.ctx) {
      // iPhones mute web sound with the ringer switch unless the page says it plays media.
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* not there */ }
      const ctx = this.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      let ran = false;
      ctx.onstatechange = () => { if (ctx.state === 'running') ran = true; else if (ran) this.oncut(); };
      const comp = ctx.createDynamicsCompressor();
      this.out = ctx.createGain();
      this.out.connect(comp).connect(ctx.destination);
      this.noise = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    this.out.gain.value = this.settings().vol / 80;
    if (this.ctx.state !== 'running') this.ctx.resume();
    return this.ctx;
  }
  close() { if (this.ctx) { this.ctx.onstatechange = null; this.ctx.close(); } }

  // One hit. Each hand keeps its own sound: right high and dry, left low and round.
  hit(lane, t, vol, accent) {
    const c = this.ctx, { pan: apart, tone } = this.settings();
    t = Math.max(t, c.currentTime);
    const g = c.createGain(), pan = c.createStereoPanner ? c.createStereoPanner() : null;
    if (pan) { pan.pan.value = apart ? { R: 0.6, L: -0.6 }[lane] || 0 : 0; g.connect(pan).connect(this.out); } else g.connect(this.out);
    let src, len;
    if (lane === 'S') {
      src = c.createBufferSource(); src.buffer = this.noise;
      const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000;
      src.connect(f).connect(g); len = 0.03; vol *= 0.25;
    } else {
      src = c.createOscillator(); src.connect(g);
      if (tone === 'notes') {
        src.type = 'triangle';
        src.frequency.value = { R: 659.26, L: 261.63, F: 130.81, C: 440 }[lane]; len = 0.28;
      } else {
        const f = { R: 1150, L: 260, F: 95, C: 700 }[lane] * (accent ? 1.25 : 1); // louder alone isn't heard: also higher
        src.type = lane === 'R' ? 'triangle' : 'sine';
        src.frequency.setValueAtTime(f * 1.5, t);
        src.frequency.exponentialRampToValueAtTime(f, t + 0.02);
        len = { R: 0.07, L: 0.16, F: 0.22, C: 0.08 }[lane];
      }
      vol *= { R: 0.5, L: 0.75, F: 0.95, C: 0.6 }[lane] * (accent ? 1.5 : 0.8);
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.start(t); src.stop(t + len + 0.02);
    const node = { src, t };
    this.live.add(node);
    src.onended = () => this.live.delete(node);
  }
  hush(from = this.ctx.currentTime) {
    for (const n of this.live) if (n.t >= from) { try { n.src.stop(); } catch (e) { /* ended */ } }
  }

  // Seconds of the audio clock being heard right now, minus performance.now() in seconds. The
  // browser's reading jitters by a few ms, so take the median of the last ones.
  sampleClock() {
    const { ctx } = this, ts = ctx.getOutputTimestamp?.();
    let v;
    if (ts && ts.performanceTime > 0 && ts.contextTime > 0) v = ts.contextTime - ts.performanceTime / 1000;
    else if (ctx.currentTime > 0) v = ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0) - performance.now() / 1000;
    else return;
    // A jump means the audio clock stopped for a while (phone call, tab asleep): start over.
    if (this.offs.length && Math.abs(v - median(this.offs)) > 0.15) this.offs = [];
    this.offs.push(v);
    if (this.offs.length > 60) this.offs.shift();
  }
  /** Enough readings to trust it. */
  get steady() { return this.offs.length >= 5; }
  /** Audio time heard at a performance.now(). NaN until the clock has been read: every comparison with it is false. */
  heard(perf) { return perf / 1000 + median(this.offs, NaN); }
}
