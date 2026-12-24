import { createClick, pianoTone } from '#lib/music/sound.js';

/** Audio clock time -> performance.now() time at which it is heard, so clicks and MIDI timestamps share a clock. */
export function ctxToPerf(c, t) {
  if (c.getOutputTimestamp) {
    const ts = c.getOutputTimestamp();
    if (ts.performanceTime) return ts.performanceTime + (t - ts.contextTime) * 1000;
  }
  return performance.now() + (t - c.currentTime + (c.outputLatency || c.baseLatency || 0)) * 1000;
}

/** El clic y, para teclados que no suenan solos, las notas que se tocan. */
export function createSound() {
  let actx = null;
  function audio() {
    if (!actx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      actx = new C({ latencyHint: 'interactive' });
    }
    if (actx.state === 'suspended') actx.resume();
    return actx;
  }
  const playClick = createClick();
  const voices = new Map();
  function noteOn(m, vel) {
    const c = audio();
    if (!c) return;
    noteOff(m);
    const peak = 0.32 * Math.pow(vel / 127, 1.6);
    voices.set(m, pianoTone(c, m, { attack: 0.005, peak, end: Math.max(0.0005, peak * 0.25), until: 1.2, bright: 3 + 6 * vel / 127, length: 6 }));
  }
  function noteOff(m) {
    const v = voices.get(m);
    if (!v) return;
    voices.delete(m);
    const t = actx.currentTime;
    v.g.gain.cancelScheduledValues(t);
    v.g.gain.setValueAtTime(v.g.gain.value, t);
    v.g.gain.exponentialRampToValueAtTime(0.0003, t + 0.12);
    v.o1.stop(t + 0.15); v.o2.stop(t + 0.15);
  }
  return {
    audio, noteOn, noteOff,
    click: (at, accent) => playClick(actx, at, accent),
    /** Al soltar el pedal callan las notas que ya no están pulsadas. */
    release(held) { for (const m of [...voices.keys()]) if (!held.has(m)) noteOff(m); },
    close() { actx?.close(); },
  };
}
