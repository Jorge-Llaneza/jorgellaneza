import KV from '#lib/kv.js';
import { clamp, mean, median } from '#lib/math.js';
import { detectPitch } from '#lib/music/pitch.js';
import { tr } from './i18n.js';

// The voicing threshold follows the room: four times the noise floor, between −48 and −40 dBFS.
const VOICED_MIN = 0.004, VOICED_MAX = 0.01;
const VOICED_CLARITY = 0.8;
const QUIET = 0.02;
const MEDIAN_WIN = 0.07;
// The chosen input. Device ids belong to this browser, so it's kept in a key of its own that
// never syncs. Empty: the system default.
const KEY = 'canto-mic';

/** Microphone and pitch. onframe(t, midi | null | undefined while the piano sounds) runs for every analysed frame. */
export class Mic {
  line = $state.raw({ text: '', warn: false }); // which one is listening, or what's wrong
  level = $state(null);                         // width of the meters
  faint = $state(false);                        // the voice barely gets here
  leak = $state(false);                         // the drone gets into the mic
  devices = $state.raw([]);
  id = $state('');
  using = $state.raw(null);                     // { id, label } of the open one

  stream = null;
  pending = null;
  onframe = null;
  hint = null;                                  // expected note (midi): lets the detector settle an octave doubt
  floor = 0.002;
  recent = [];                                  // {t, m}: the last 70 ms of voiced pitches, for a median
  quiet = [];                                   // 1 for each voiced frame that was barely over the threshold

  /** onlost(): the one in use has gone. */
  constructor(sound, onlost) { Object.assign(this, { sound, onlost }); }

  init() {
    this.id = KV.getItem(KEY) || '';
    const list = () => this.list().catch(() => {});
    navigator.mediaDevices?.addEventListener?.('devicechange', list);
    list();
    return () => { navigator.mediaDevices?.removeEventListener?.('devicechange', list); this.stop(); };
  }

  /** One opening at a time: a double tap must not open two streams. Resolves to whether it's listening. */
  start() {
    if (this.stream) return Promise.resolve(true);
    return this.pending ??= this.open().finally(() => { this.pending = null; });
  }
  async open() {
    if (!navigator.mediaDevices?.getUserMedia) {
      this.line = { text: tr('Este navegador no deja usar el micrófono aquí (hace falta HTTPS).'), warn: true };
      return false;
    }
    const base = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };
    // Safari: keep the output on the loudspeaker, not the earpiece, while the mic is open.
    try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch (e) { /* ignore */ }
    try {
      const c = this.sound.open();
      let stream, fellBack = false;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: this.id ? { ...base, deviceId: { exact: this.id } } : base });
      } catch (err) {
        // The saved device is gone (unplugged headset): fall back to the default.
        if (!this.id || !['OverconstrainedError', 'NotFoundError', 'NotReadableError'].includes(err?.name)) throw err;
        fellBack = true;
        stream = await navigator.mediaDevices.getUserMedia({ audio: base });
      }
      if (this.closed) { stream.getTracks().forEach((t) => t.stop()); return false; }
      this.stream = stream;
      this.source = c.createMediaStreamSource(stream);
      this.analyser = c.createAnalyser();
      // At 88.2/96 kHz a 2048-sample window is too short for a bass: take 4096 and halve the rate.
      const hiRate = c.sampleRate > 50000;
      this.analyser.fftSize = hiRate ? 4096 : 2048;
      this.buffer = new Float32Array(this.analyser.fftSize);
      this.halved = hiRate ? new Float32Array(2048) : null;
      this.source.connect(this.analyser);
      this.quiet = [];
      this.loop();
      const track = stream.getAudioTracks()[0];
      track?.addEventListener('ended', () => this.lost(track));
      this.using = track ? { id: track.getSettings?.().deviceId, label: track.label || '' } : null;
      this.line = { text: tr('Escuchando: ') + (track?.label || tr('micrófono')) + '.' + (fellBack ? tr(' El micrófono que elegiste no está conectado: uso el predeterminado.') : ''), warn: false };
      this.list().catch(() => {});
      return true;
    } catch (err) {
      if (this.stream) this.stop();
      this.line = { warn: true, text: err?.name === 'NotAllowedError'
        ? tr('No me has dado permiso para el micrófono. Permítelo en la barra de direcciones y vuelve a empezar.')
        : tr('No encuentro micrófono: ') + (err?.message || tr('error desconocido')) };
      return false;
    }
  }
  stop() {
    cancelAnimationFrame(this.raf);
    clearTimeout(this.idling);
    this.source?.disconnect();
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = this.source = this.analyser = null;
    this.recent = [];
    this.quiet = [];
    this.level = '0';
    this.faint = false;
  }
  /** For good: a permission that is still being asked for opens nothing. */
  close() { this.closed = true; this.stop(); }
  // The track ended on its own: unplugged, or taken by the system.
  lost(track) {
    if (!this.stream?.getAudioTracks().includes(track)) return;
    this.stop();
    this.line = { text: tr('El micrófono se ha desconectado. Conéctalo o elige otro y sigue.'), warn: true };
    this.onlost();
  }
  /** Closes it in a while, if it's still not needed by then. */
  idle(unneeded) {
    clearTimeout(this.idling);
    this.idling = setTimeout(() => { if (unneeded()) this.stop(); }, 20000);
  }

  // Before permission the browser hides their names.
  async list() {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    this.devices = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audioinput');
  }
  /** Changes to another input, closing the current one. */
  async choose(id) {
    this.id = id;
    try { if (id) KV.setItem(KEY, id); else KV.removeItem(KEY); } catch (e) { /* ignore */ }
    if (this.pending) await this.pending;
    this.stop();
  }

  loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    const { analyser, buffer, halved, sound, recent, quiet } = this, { drone } = sound;
    analyser.getFloatTimeDomainData(buffer);
    const t = sound.now;
    let buf = buffer, rate = sound.ctx.sampleRate;
    if (halved) {
      for (let i = 0; i < halved.length; i++) halved[i] = (buffer[2 * i] + buffer[2 * i + 1]) / 2;
      buf = halved; rate /= 2;
    }
    const quietest = clamp(this.floor * 4, VOICED_MIN, VOICED_MAX);
    const r = detectPitch(buf, rate, { quiet: quietest, lowest: 55, near: 0.93, hint: this.hint });
    // The floor drops at once and rises slowly, so a held note never becomes "noise".
    this.floor = r.rms < this.floor ? Math.max(r.rms, 0.0003) : this.floor + (r.rms - this.floor) * 0.002;
    // A square-root meter: a speaking voice sits mid-way, there's no bar to fill by pushing.
    this.level = Math.min(100, Math.sqrt(r.rms) * 180) + '%';
    const voiced = r.rms >= quietest && r.clarity >= VOICED_CLARITY;
    let m = null;
    if (t >= sound.gateUntil && voiced && r.freq >= 60 && r.freq <= 1400) {
      m = 69 + 12 * Math.log2(r.freq / 440);
      // The drone leaking into the mic: its own notes at its own level aren't the singer.
      if (drone?.bleed && r.rms < drone.bleed * 2.5 && drone.notes.some((d) => Math.abs(m - d) < 0.35)) m = null;
    }
    if (drone && !this.onframe && t - drone.t0 < 0.5 && t - drone.t0 > 0.15) {
      if (voiced) drone.bleed = Math.max(drone.bleed, r.rms);
      if (drone.bleed) this.leak = true;
    }
    if (m != null) {
      // A median over 70 ms throws away short octave slips, at any screen refresh rate.
      recent.push({ t, m });
      while (t - recent[0].t > MEDIAN_WIN) recent.shift();
      if (recent.length >= 3) m = median(recent.map((x) => x.m));
      quiet.push(r.rms < QUIET ? 1 : 0);
      if (quiet.length > 120) quiet.shift();
      this.faint = quiet.length > 60 && mean(quiet) > 0.6;
    } else recent.length = 0;
    this.onframe?.(t, t < sound.gateUntil ? undefined : m);
  };
}
