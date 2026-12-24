export const freqOf = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

/**
 * Piano-like note: triangle plus a little sawtooth through a closing low-pass.
 * envelope: { attack, peak, end, until } for the volume; bright: how many times the frequency the filter starts at.
 */
export function pianoTone(c, midi, { attack, peak, end, until, bright, length }) {
  const f = freqOf(midi);
  const t = c.currentTime;
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(end, t + until);
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(Math.min(9000, f * bright), t);
  lp.frequency.exponentialRampToValueAtTime(Math.max(300, f * 1.5), t + 1.0);
  const o1 = c.createOscillator();
  o1.type = 'triangle';
  o1.frequency.value = f;
  const o2 = c.createOscillator();
  o2.type = 'sawtooth';
  o2.frequency.value = f;
  const g2 = c.createGain();
  g2.gain.value = 0.12;
  o1.connect(lp);
  o2.connect(g2).connect(lp);
  lp.connect(g).connect(c.destination);
  o1.start(t); o2.start(t);
  o1.stop(t + length); o2.stop(t + length);
  return { g, o1, o2 };
}

/** Metronome click: filtered noise, not a tone, so the microphone's pitch detector never takes it for a note. */
export function createClick() {
  let noiseBuf = null;
  return (c, at, accent) => {
    if (!noiseBuf) {
      noiseBuf = c.createBuffer(1, Math.floor(c.sampleRate * 0.03), c.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
    }
    const src = c.createBufferSource();
    src.buffer = noiseBuf;
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = accent ? 3200 : 2200;
    bp.Q.value = 1.2;
    const g = c.createGain();
    g.gain.value = accent ? 0.9 : 0.55;
    src.connect(bp).connect(g).connect(c.destination);
    src.start(at);
  };
}
