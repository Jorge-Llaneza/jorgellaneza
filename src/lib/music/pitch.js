// McLeod pitch method: normalised square difference, then the first peak close to the highest one
// (taking the first rather than the highest is what avoids most octave-down errors).
const nsdf = new Float32Array(1024);

/**
 * Pitch of an audio buffer: { rms, freq, clarity } (freq 0 when there is none).
 * quiet: level under which nothing is measured; lowest: lowest frequency looked for, in Hz;
 * near: how close to the highest peak the first one has to be; hint: expected note (MIDI), to settle octave doubts.
 */
export function detectPitch(buf, sr, { quiet, lowest, near, hint }) {
  const n = buf.length;
  let rms = 0;
  for (let i = 0; i < n; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / n);
  if (rms < quiet) return { rms, freq: 0, clarity: 0 };
  const maxLag = Math.min(Math.floor(sr / lowest), n >> 1, nsdf.length);
  for (let t = 0; t < maxLag; t++) {
    let ac = 0, e = 0;
    for (let j = 0, lim = n - t; j < lim; j++) {
      const a = buf[j], b = buf[j + t];
      ac += a * b;
      e += a * a + b * b;
    }
    nsdf[t] = e > 0 ? (2 * ac) / e : 0;
  }
  let t = 1;
  while (t < maxLag && nsdf[t] > 0) t++;
  const peaks = [];
  let best = 0;
  while (t < maxLag) {
    while (t < maxLag && nsdf[t] <= 0) t++;
    let pk = -1, pv = -Infinity;
    while (t < maxLag && nsdf[t] > 0) {
      if (nsdf[t] > pv) { pv = nsdf[t]; pk = t; }
      t++;
    }
    if (pk > 0 && t < maxLag) { peaks.push(pk); if (pv > best) best = pv; }
  }
  if (!peaks.length) return { rms, freq: 0, clarity: 0 };
  let chosen = peaks.find((p) => nsdf[p] >= near * best);
  // Octave doubt: reading exactly an octave above the expected note while a strong peak at twice
  // the period lands on it is the weak-fundamental error, not the singer.
  if (hint != null) {
    const midi = (lag) => 69 + 12 * Math.log2(sr / lag / 440);
    const dbl = peaks.find((p) => Math.abs(p - 2 * chosen) <= Math.max(2, chosen * 0.03));
    if (dbl && nsdf[dbl] >= 0.8 * best && Math.abs(midi(chosen) - hint - 12) < 1.5 && Math.abs(midi(dbl) - hint) < 1.5) chosen = dbl;
  }
  const a = nsdf[chosen - 1], b = nsdf[chosen], c = nsdf[chosen + 1];
  const den = a - 2 * b + c;
  const shift = den ? (a - c) / (2 * den) : 0;
  return { rms, freq: sr / (chosen + shift), clarity: b };
}
