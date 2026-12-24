/**
 * Efectos de sonido y voz alemana. `on()` dice si el sonido y la voz están activados ({ sound, voice }).
 * `base` es la nota de los aciertos, `rate` la velocidad de la voz y `level` la melodía al subir de nivel.
 */
export function createSound(on, { base = 523, rate = 0.9, level } = {}) {
  let ac = null, closed = false;
  function audio() {
    if (closed || !on().sound) return null;
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ac.state === "suspended") ac.resume();
    return ac;
  }
  function tone(freq, start, dur, type = "triangle", vol = 0.14) {
    const c = audio();
    if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    const t = c.currentTime + start;
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.03);
  }
  const SFX = {
    click() { tone(880, 0, 0.05, "square", 0.03); },
    good(combo) { const b = base * Math.pow(2, Math.min(combo, 12) / 12); tone(b, 0, 0.12); tone(b * 1.5, 0.07, 0.2); },
    meh() { tone(440, 0, 0.12); tone(415, 0.09, 0.18); },
    bad() { tone(196, 0, 0.22, "sawtooth", 0.06); tone(147, 0.1, 0.32, "sawtooth", 0.06); },
    tick() { tone(1100, 0, 0.04, "square", 0.03); },
    mult() { [659, 784, 988, 1319].forEach((f, i) => tone(f, i * 0.05, 0.14, "square", 0.05)); },
    level() {
      if (level) level(tone);
      else [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, "square", 0.06));
    },
    ach() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.08, 0.22, "triangle", 0.12)); },
    end() { [392, 523, 659].forEach((f, i) => tone(f, i * 0.12, 0.35)); },
  };

  const canSpeak = "speechSynthesis" in window;
  let deVoice = null;
  function findVoice() {
    const vs = speechSynthesis.getVoices();
    deVoice = vs.find((v) => /^de[-_]DE/i.test(v.lang)) || vs.find((v) => /^de/i.test(v.lang)) || null;
  }
  if (canSpeak) { findVoice(); speechSynthesis.onvoiceschanged = findVoice; }
  function speak(text, force = false) {
    if ((!on().voice && !force) || !canSpeak) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "de-DE";
      if (deVoice) u.voice = deVoice;
      u.rate = rate;
      speechSynthesis.speak(u);
    } catch (e) { /* sin voz */ }
  }
  const hush = () => { if (canSpeak) speechSynthesis.cancel(); };

  /** Al salir del juego: calla y suelta el audio. */
  function closeSound() { closed = true; hush(); if (canSpeak) speechSynthesis.onvoiceschanged = null; ac?.close(); }

  return { SFX, speak, hush, closeSound };
}
