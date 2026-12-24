/**
 * What the session sounds like: bells, metronome clicks and the hum that keeps the tab alive.
 * onState() runs when the browser starts or stops the sound.
 */
export function createSound(onState) {
  let actx = null, master = null;

  /** Starts the sound (browsers only allow it after a tap). Returns the audio context, or null. */
  function audio(volume) {
    if (!actx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      actx = new C();
      master = actx.createGain();
      // A compressor lets the stage-change bell be loud over a piano without clipping.
      const comp = actx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.knee.value = 6;
      comp.ratio.value = 6;
      comp.attack.value = 0.002;
      comp.release.value = 0.2;
      master.connect(comp).connect(actx.destination);
      actx.onstatechange = onState;
    }
    if (actx.state === 'suspended') actx.resume();
    master.gain.value = volume;
    return actx;
  }

  // Bells are booked on the audio clock, which keeps time even when the browser throttles a
  // background tab's timers, so the change of stage still sounds on time.
  const booked = [];
  // When the bell being booked starts: a bell that has started is left to ring out.
  let bellAt = 0;
  function tone(at, freq, dur, gain, type) {
    const o = actx.createOscillator();
    o.type = type || 'sine';
    o.frequency.value = freq;
    const g = actx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(gain, at + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0004, at + dur);
    o.connect(g).connect(master);
    o.start(at);
    o.stop(at + dur + 0.05);
    booked.push({ o, at: bellAt });
  }
  // A small bell: fundamental plus an inharmonic partial.
  function ding(at, f, dur, gain) {
    tone(at, f, dur, gain);
    tone(at, f * 2.76, dur * 0.45, gain * 0.25);
    tone(at, f * 5.4, dur * 0.2, gain * 0.08);
  }
  // A brighter, louder strike for the change of stage: a triangle an octave up cuts through a piano.
  function strike(at, f, dur, gain) {
    ding(at, f, dur, gain);
    tone(at, f * 2, dur * 0.6, gain * 0.4, 'triangle');
  }
  /** Books a bell at `at` (audio clock): 'warn', 'end' or 'last'. */
  function bell(at, kind) {
    bellAt = at;
    if (kind === 'warn') { ding(at, 880, 0.9, 0.18); return; }
    // Change of stage: a low strike for body, then a rising E-G-C played twice and a held top C,
    // about three seconds in all, so it's heard over the piano.
    const notes = kind === 'end' ? [659.3, 784, 1046.5] : [523.3, 659.3, 784, 1046.5];
    tone(at, 261.6, 1.8, 0.5);
    for (const round of [0, 1]) {
      const t = at + round * (notes.length * 0.17 + 0.45);
      notes.forEach((f, i) => strike(t + i * 0.17, f, round ? 1.4 : 0.9, 0.6));
    }
    const top = at + 2 * (notes.length * 0.17 + 0.45);
    strike(top, notes[notes.length - 1], 2.8, 0.65);
    strike(top, notes[notes.length - 1] / 2, 2.4, 0.4);
  }
  // Cancels the bells still to come. One already ringing (the end of the stage that just finished)
  // rings out: rescheduling happens right as it starts.
  function cancelBells() {
    const t = actx ? actx.currentTime : 0;
    for (let i = booked.length - 1; i >= 0; i--) {
      const b = booked[i];
      if (b.at > t + 0.01) {
        try { b.o.stop(t); } catch (e) { /* already stopped */ }
        booked.splice(i, 1);
      } else if (b.at < t - 5) booked.splice(i, 1);
    }
  }

  // Browsers freeze background tabs that make no sound (Chrome with Energy Saver, and phones as
  // soon as you switch app), and a frozen tab's audio clock stops, bells included. A tab playing
  // audio isn't frozen, so while the session runs a 40 Hz hum plays at −50 dB: under what speakers
  // give out at that level, but enough for the browser to count the tab as playing.
  let hum = null;
  function setHum(on) {
    if (on && !hum && playing()) {
      const o = actx.createOscillator();
      o.frequency.value = 40;
      const g = actx.createGain();
      g.gain.value = 0.003;
      o.connect(g).connect(actx.destination);
      o.start();
      hum = o;
    } else if (!on && hum) {
      try { hum.stop(); } catch (e) { /* already stopped */ }
      hum = null;
    }
  }

  function click(at, accent) {
    const o = actx.createOscillator();
    o.frequency.value = accent ? 1760 : 1320;
    const g = actx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(accent ? 0.5 : 0.32, at + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0004, at + 0.05);
    o.connect(g).connect(master);
    o.start(at);
    o.stop(at + 0.06);
  }

  const playing = () => !!actx && actx.state === 'running';
  return {
    audio, bell, cancelBells, setHum, click, playing,
    now: () => actx.currentTime,
    setVolume(v) { if (master) master.gain.value = v; },
    close() { actx?.close(); },
  };
}
