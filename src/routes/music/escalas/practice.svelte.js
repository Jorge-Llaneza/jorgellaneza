import KV from '#lib/kv.js';
import { Midi } from '#lib/music/midi.svelte.js';
import { pick } from '#lib/random.js';
import { saveJSON } from '#lib/saved.js';
import { KEYS, MELODIC_OK, analyze, buildScale, keyFor } from './analysis.js';
import { review } from './review.js';
import { createSound } from './sound.js';
import { climb, kindOf, ladderBpm, ladderKey } from './spec.js';
import { Take } from './take.svelte.js';
import { lang } from '#lib/lang.js';
import { tr } from './i18n.js';

const HISTORY_MAX = 400;
const STORE_KEY = 'escalas-v1';
const defaults = () => ({
  settings: {
    keys: KEYS.map((k) => k.id), hands: ['r'], octs: 2, dir: 'updown', subs: [2],
    bpmMin: 60, bpmMax: 90, metro: 'always', names: lang === 'en' ? 'letters' : 'solfege', sound: false,
    dyns: ['mf'], shape: 'flat', kinds: ['major'], arts: ['legato'], tempoMode: 'random',
  },
  history: [],
  // Tempo reached per scale in the "escalera" mode, by kind|key|hand|figure|articulation.
  ladder: {},
});
function load() {
  const base = defaults();
  try {
    const raw = JSON.parse(KV.getItem(STORE_KEY));
    if (raw && typeof raw === 'object') {
      return {
        settings: { ...base.settings, ...raw.settings },
        history: Array.isArray(raw.history) ? raw.history : [],
        ladder: raw.ladder && typeof raw.ladder === 'object' ? raw.ladder : {},
      };
    }
  } catch (e) { /* corrupt or missing: start fresh */ }
  return base;
}

/** El teclado, y lo que hay que decir de él. blocked: no puede llegar ninguna nota, así que no se puede tocar. */
class Keyboard extends Midi {
  message = $derived.by(() => {
    const { names: n } = this;
    if (this.error === 'denied') return { warn: true, blocked: true, text: tr('El navegador ha bloqueado el acceso al MIDI. Dale permiso desde el candado de la barra de direcciones y recarga.') };
    if (this.error) return { warn: true, blocked: true, text: tr('No he podido abrir el MIDI. Comprueba que ningún otro programa esté usando el teclado y recarga.') };
    if (!this.ready) return { blocked: true, text: tr('Pidiendo acceso al MIDI…') };
    // Bluetooth MIDI adds tens of ms of jitter, which would read as uneven timing.
    if (n.some((x) => /bluetooth|\bble\b|widi|wireless|inal[aá]mbric/i.test(x))) return { warn: true, text: tr('Conectado: ') + n.join(', ') + tr('. Parece Bluetooth: añade decenas de ms de retraso irregular y el ritmo saldrá peor de lo que tocas. Con cable USB es fiable.') };
    return n.length ? { text: tr('Conectado: ') + n.join(', ') } : { warn: true, blocked: true, text: tr('No hay ningún teclado MIDI conectado. Enchúfalo; se detecta sin recargar.') };
  });
  get text() { return this.message.text; }
  get warn() { return !!this.message.warn; }
  get blocked() { return !!this.message.blocked; }
}

export class Practice {
  db = $state(defaults());
  loaded = $state(false);
  take = $state.raw(null);           // la toma en pantalla
  result = $state.raw(null);         // la que se acaba de medir { spec, res, steps, ladder, focus, rest }
  tip = $state.raw(null);            // lo que se lee al señalar una nota de un gráfico { text, x, y }
  detailOpen = $state(false);
  tableOpen = $state(false);
  spec = null;
  pedal = { 64: false, 66: false };

  sound = createSound();
  midi = new Keyboard({
    onmessage: (e) => this.onMidi(e),
    // The browser's own message is in English; keep only what kind of failure it was.
    describeError: (err) => (err && (err.name === 'SecurityError' || err.name === 'NotAllowedError') ? 'denied' : 'failed'),
    unnamed: tr('entrada MIDI'),
  });

  get settings() { return this.db.settings; }
  /** A take under way, count-in included. */
  get playing() { return !!this.take && !this.result && this.take.phase !== 'ready'; }

  nav = { enter() {}, leave() {} };

  start() {
    this.db = load();
    if (!this.midi.supported) this.midi.message = { warn: true, blocked: true, text: tr('Este navegador no tiene Web MIDI. Chrome, Edge, Opera y Firefox sí; Safari no.') };
    this.loaded = true;
    this.midi.connect();
    return () => {
      this.take?.stop();
      this.midi.close();
      this.sound.close();
    };
  }
  save() { saveJSON(STORE_KEY, this.db); }
  set(name, value) {
    const s = this.settings;
    s[name] = value;
    if (s.bpmMin > s.bpmMax) s[name === 'bpmMin' ? 'bpmMax' : 'bpmMin'] = value;
    this.save();
  }
  clearHistory() { this.db.history = []; this.save(); }

  // ---------- elegir la escala ----------
  keyStats(id, kind) {
    const h = this.db.history.filter((x) => x.key === id && kindOf(x) === kind && x.vel != null);
    const recent = h.slice(-5);
    return { n: h.length, best: recent.length ? Math.max(...recent.map((x) => x.vel)) : null };
  }
  // Keys you haven't played, or that came out uneven, turn up more often.
  // Returns the key id for that kind (minor ids for the minors).
  pickKey(kind, avoid) {
    let tonics = this.settings.keys;
    // The melodic minor only comes with a white-key tonic; if none is ticked, any white one.
    if (kind === 'mel') {
      tonics = tonics.filter((t) => MELODIC_OK.has(t));
      if (!tonics.length) tonics = [...MELODIC_OK];
    }
    let ids = tonics.map((t) => keyFor(kind, t));
    if (ids.length > 1) ids = ids.filter((k) => k !== avoid);
    const w = ids.map((id) => {
      const { best } = this.keyStats(id, kind);
      return best == null ? 4 : 1 + (100 - best) / 25;
    });
    let r = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < ids.length; i++) { r -= w[i]; if (r <= 0) return ids[i]; }
    return ids[ids.length - 1];
  }
  newSpec(avoid) {
    const s = this.settings;
    const kind = pick(s.kinds);
    // Even steps from the minimum, never past the maximum.
    const span = Math.floor((s.bpmMax - s.bpmMin) / 2);
    const sp = {
      kind,
      key: this.pickKey(kind, avoid),
      hand: pick(s.hands),
      octs: s.octs,
      dir: s.dir,
      sub: pick(s.subs),
      bpm: s.bpmMin + 2 * Math.floor(Math.random() * (span + 1)),
      metro: s.metro === 'mix' ? pick(['always', 'countin']) : s.metro,
      dyn: pick(s.dyns),
      shape: s.shape,
      art: pick(s.arts),
      ladder: s.tempoMode === 'ladder',
    };
    if (sp.ladder) sp.bpm = ladderBpm(sp, this.db.ladder, s);
    return sp;
  }

  // ---------- tocar ----------
  begin() { this.midi.connect(); this.sound.audio(); this.prepare(this.newSpec()); }
  another() { this.prepare(this.newSpec(this.spec?.key)); }
  repeat() { this.prepare(this.spec.ladder ? { ...this.spec, bpm: ladderBpm(this.spec, this.db.ladder, this.settings) } : this.spec); }
  prepare(sp) {
    this.take?.stop();
    this.nav.enter('practica');
    this.spec = sp;
    this.result = this.tip = null;
    this.take = new Take(this, sp, buildScale(sp.key, sp.hand, sp.octs, sp.dir, kindOf(sp)));
    window.scrollTo(0, 0);
  }
  get readyText() {
    const { midi } = this;
    if (midi.blocked) return midi.text;
    const go = tr('Pulsa Empezar, Enter o el pedal de sustain. Cuento 4 y entras.');
    return midi.warn ? go + ' ' + midi.text : go;
  }
  startTake() {
    // Without a keyboard no note can arrive: say why now instead of counting in for nothing.
    if (this.midi.blocked) this.take.status = { text: this.midi.text, warn: true };
    else if (!this.sound.audio()) this.take.status = { text: tr('Este navegador no tiene Web Audio, así que no puedo marcar el tempo.') };
    else this.take.start();
  }
  /** El botón grande: empezar o terminar la toma. */
  go() { if (this.take.phase === 'ready') this.startTake(); else this.take.finish(); }

  finish({ spec, steps, played, dt, beat, t0, pedalUsed, kb }) {
    const { db } = this;
    const res = analyze({ key: spec.key, names: db.settings.names, steps, played, dt, beat, sub: spec.sub, bpm: spec.bpm, t0, metro: spec.metro, shape: spec.shape, pedal: pedalUsed, art: spec.art });
    const { vel, time, leg } = res;
    const said = review(spec, res, db.history, kb);
    db.history.push({
      t: Date.now(), kind: kindOf(spec), key: spec.key, hand: spec.hand, octs: spec.octs, dir: spec.dir, bpm: spec.bpm, sub: spec.sub, metro: spec.metro,
      dyn: spec.dyn, shape: spec.shape, art: spec.art || 'legato', kb,
      vm: vel ? Math.round(vel.mean) : null, db: vel ? +vel.sdDb.toFixed(2) : null,
      n: res.N, ok: res.ok,
      vel: vel ? vel.score : null, sd: vel ? +vel.sd.toFixed(2) : null,
      time: time ? time.score : null, leg: leg ? leg.score : null, all: res.tooFew ? null : res.score,
    });
    if (db.history.length > HISTORY_MAX) db.history.splice(0, db.history.length - HISTORY_MAX);
    const ladder = spec.ladder ? climb(spec, res, db.settings) : null;
    if (ladder) db.ladder[ladderKey(spec)] = ladder.to;
    this.save();
    this.result = { spec, res, steps, ladder, ...said };
    this.resultAt = performance.now();
    window.scrollTo(0, 0);
  }
  toMenu() {
    this.take?.stop();
    this.take = this.result = this.tip = null;
    window.scrollTo(0, 0);
    this.nav.leave();
  }

  // ---------- teclado y pedales ----------
  onMidi(ev) {
    const [status, d1, d2] = ev.data, type = status & 0xf0;
    this.device = ev.target?.name || this.device;
    const ts = ev.timeStamp && ev.timeStamp > 0 ? ev.timeStamp : performance.now();
    if (type === 0x90 && d2 > 0) {
      if (this.settings.sound) this.sound.noteOn(d1, d2);
      if (!this.result) this.take?.noteOn(d1, d2, ts, this.device);
    } else if (type === 0x80 || type === 0x90) {
      if (this.settings.sound && !(this.take && this.pedal[64])) this.sound.noteOff(d1);
      this.take?.noteOff(d1, ts);
    } else if (type === 0xb0 && (d1 === 64 || d1 === 66)) this.onPedal(d1, d2 >= 64);
  }
  // Pedals as buttons on the result screen: sustain repeats the scale, sostenuto asks for another.
  // Only a fresh press counts, and not in the first moment after the result appears, so a pedal
  // still held from the take (or pressed as it ends) doesn't skip the result.
  onPedal(cc, down) {
    const pressed = down && !this.pedal[cc];
    this.pedal[cc] = down;
    if (!this.result) { if (cc === 64 && this.take) this.onSustain(down, pressed); return; }
    if (!pressed || performance.now() - this.resultAt < 700) return;
    if (cc === 64) this.repeat(); else this.another();
  }
  onSustain(down, pressed) {
    const { take } = this;
    if (pressed && take.phase === 'ready') this.startTake();
    else if (down && take.phase !== 'ready' && take.played.length) take.pedalUsed = true;
    if (!down && this.settings.sound) this.sound.release(take.active);
  }

  onkeydown = (e) => {
    if (!this.loaded || e.altKey || e.ctrlKey || e.metaKey || e.target.matches?.('input[type="number"]')) return;
    const { key } = e, onButton = !!e.target.matches?.('button');
    const enter = key === 'Enter' && !onButton;
    if (this.result) {
      if (enter) { e.preventDefault(); this.another(); }
      else if (key === 'r' || key === 'R') this.repeat();
      else if (key === 'Escape') this.toMenu();
    } else if (this.take) {
      if (enter || (key === ' ' && !onButton)) { e.preventDefault(); this.go(); }
      else if (key === 'Escape') { if (this.take.phase === 'ready') this.toMenu(); else this.take.cancel(); }
    } else if (enter) { e.preventDefault(); this.begin(); }
  };
  onvisibilitychange = () => { if (document.hidden && this.take && !this.result && this.take.phase !== 'ready') this.take.cancel(); };
  hideTip = () => { this.tip = null; };
}
