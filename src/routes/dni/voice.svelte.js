const SILENT_GROUP_MS = 1100;  // how long a group stays up in auto mode without voice
const SPEECH_FALLBACK_MS = 4000;

// Spoken names, so the voice says "uve doble" instead of guessing at "W".
const LETTER_NAMES = {
  A: "a", B: "be", C: "ce", D: "de", E: "e", F: "efe", G: "ge", H: "hache",
  J: "jota", K: "ka", L: "ele", M: "eme", N: "ene", P: "pe", Q: "cu", R: "erre",
  S: "ese", T: "te", V: "uve", W: "uve doble", X: "equis", Y: "i griega", Z: "zeta",
};

/** The Spanish voice that reads digits and letters. `settings`: { voice, voiceURI, read, rate }. */
export class Voice {
  synth = null;
  available = $state(true);          // the browser can read aloud
  options = $state.raw([]);          // its Spanish voices
  current = $state.raw(null);
  foreignOnly = $state(false);       // it has voices, but none in Spanish

  constructor(settings) { this.settings = settings; }

  start() {
    this.synth = window.speechSynthesis ?? null;
    this.available = !!this.synth;
    if (!this.synth) return () => {};
    const load = () => this.load();
    load();
    this.synth.addEventListener('voiceschanged', load);
    return () => { this.hush(); this.synth.removeEventListener('voiceschanged', load); };
  }
  load() {
    const all = this.synth.getVoices(), es = all.filter((v) => /^es\b|^es[-_]/i.test(v.lang));
    this.options = es;
    this.current = es.find((v) => v.voiceURI === this.settings.voiceURI) || es.find((v) => /es[-_]ES/i.test(v.lang)) || es[0] || null;
    this.foreignOnly = all.length > 0 && !es.length;
  }

  /** `onDone` fires once, when the utterance ends, errors or a fallback timer trips. */
  speak(text, onDone) {
    let done = false;
    const finish = () => { if (!done) { done = true; onDone?.(); } };
    if (!this.settings.voice || !this.synth) { setTimeout(finish, SILENT_GROUP_MS); return; }
    this.synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = this.current ? this.current.lang : 'es-ES';
    if (this.current) u.voice = this.current;
    u.rate = this.settings.rate;
    u.onend = finish;
    u.onerror = finish;
    this.synth.speak(u);
    setTimeout(finish, SPEECH_FALLBACK_MS);
  }
  hush() { this.synth?.cancel(); }

  letter(l) { this.speak(LETTER_NAMES[l] || l); }

  // Text the voice reads for a group of digits. Leading zeros are said out loud
  // ("07" → "cero, 7"), otherwise "07" would sound the same as "7".
  group(str) {
    if (this.settings.read === 'digits') return [...str].map((d) => (d === '0' ? 'cero' : d)).join(', ');
    const zeros = str.match(/^0*/)[0].length, parts = Array(zeros).fill('cero');
    if (zeros < str.length) parts.push(String(parseInt(str, 10)));
    return parts.join(', ');
  }
  /** Reads a few groups even with the voice switched off. */
  test() {
    const { voice } = this.settings;
    this.settings.voice = true;
    this.speak(['3', '07', '412', '59'].map((s) => this.group(s)).join('. '));
    this.settings.voice = voice;
  }
}
