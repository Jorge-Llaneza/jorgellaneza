import { detectPitch } from '#lib/music/pitch.js';
import { tr } from './i18n.js';

const ON = 0.012;    // level needed before pitch is trusted
const QUIET = 0.006; // below this the note has stopped

/** Listens to one instrument, one note at a time: onnote(midi) runs once per note played. */
export class NoteMic {
  listening = $state(false);
  error = $state.raw(null);
  level = $state(0);                 // 0 to 100
  heard = $state.raw(null);          // MIDI note being heard, or null
  frame = 0;
  average = 0;

  constructor(onnote) { this.onnote = onnote; }

  /** wanted() tells whether it's still needed by the time the browser grants the microphone. */
  async start(context, wanted) {
    this.error = null;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.error = tr('This browser cannot use the microphone here (it needs HTTPS).');
      return;
    }
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      if (!wanted()) { this.stop(); return; }
      this.context = context;
      this.source = context.createMediaStreamSource(this.stream);
      this.analyser = context.createAnalyser();
      this.analyser.fftSize = 2048;
      this.buffer = new Float32Array(this.analyser.fftSize);
      this.source.connect(this.analyser);
      this.candidate = this.fired = this.heard = null;
      this.count = this.quiet = this.level = 0;
      this.listening = true;
      this.loop();
    } catch (err) {
      this.error = err && err.name === 'NotAllowedError'
        ? tr('Microphone access was denied. Allow it in the address bar, then start again.')
        : tr('No microphone available: ') + ((err && err.message) || tr('unknown error'));
    }
  }
  stop() {
    cancelAnimationFrame(this.raf);
    this.source?.disconnect();
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = this.source = this.analyser = null;
    this.listening = false;
  }
  loop() {
    this.raf = requestAnimationFrame(() => this.loop());
    if (++this.frame % 2) return; // ~30 detections a second is plenty
    this.analyser.getFloatTimeDomainData(this.buffer);
    const r = detectPitch(this.buffer, this.context.sampleRate, { quiet: ON, lowest: 48, near: 0.9 });
    this.level = Math.min(100, r.rms * 900);

    // A sudden jump in loudness is a new attack, even on the same pitch.
    const attack = r.rms > ON && r.rms > this.average * 2.2;
    this.average = this.average * 0.7 + r.rms * 0.3;
    if (attack) { this.fired = null; this.count = 0; }

    if (r.rms < QUIET) {
      if (++this.quiet >= 3) this.fired = null;
      this.candidate = this.heard = null;
      this.count = 0;
      return;
    }
    this.quiet = 0;
    if (r.rms < ON || r.clarity < 0.86 || r.freq < 50 || r.freq > 2200) { this.count = 0; return; }
    const m = Math.round(69 + 12 * Math.log2(r.freq / 440));
    this.heard = m;
    if (m === this.candidate) this.count++;
    else { this.candidate = m; this.count = 1; }
    if (this.count === 3 && m !== this.fired) {
      this.fired = m;
      this.onnote(m);
    }
  }
}
