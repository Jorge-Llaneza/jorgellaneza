import KV from '#lib/kv.js';
import { saveJSON } from '#lib/saved.js';
import { HOLDS } from './exercises.js';
import { statsOf } from './score.js';
import { VOICES, nameOf } from './theory.js';
import { lang } from '#lib/lang.js';
import { tr } from './i18n.js';

const KEY = 'canto-v1';
const HISTORY_MAX = 120;
const VERSION = 2;
const defaults = () => ({
  sv: VERSION, voice: '', lo: 48, hi: 60, mode: 'guided', ex: ['nota', 'grados', 'int'], ints: [2, 4, 7, 12], dir: 'both',
  scales: ['major'], len: 10, hold: 0.8, check: true, anyOct: true, names: lang === 'en' ? 'letters' : 'solfege', tonal: true,
  phones: false, drone: true, droneVol: 0.2, blind: 'auto', tone: 'piano',
  // false until the singer picks a voice, sets the range or measures it: the default range is a man's.
  ranged: false,
});

/** What's saved: the settings and the last rounds. */
export class Store {
  settings = $state(defaults());
  // Rounds: {t, dur (s), ex, n, score, afin, estab, entrada, first, bias, items: [{k, c, r, f, h}]}
  history = $state.raw([]);
  stats = $derived(statsOf(this.history));
  /** What's missing before a round can start. */
  problems = $derived.by(() => {
    const s = this.settings, fits = s.ints.some((i) => i <= s.hi - s.lo), out = [];
    if (!s.ranged) out.push(tr('Antes de empezar, elige tu voz arriba o mide tu tesitura con el afinador libre.'));
    if (s.mode !== 'guided') {
      const ints = s.ex.includes('int');
      if (!s.ex.length) out.push(tr('Marca al menos un ejercicio.'));
      if (ints && !s.ints.length) out.push(tr('Marca algún intervalo.'));
      if ((ints || s.ex.includes('arm')) && s.ints.length && !fits) out.push(tr('Ningún intervalo marcado cabe en tu rango.'));
    } else if (!fits) out.push(tr('Ningún intervalo marcado cabe en tu rango.'));
    return out;
  });

  noteName = (m, oct = true) => nameOf(m, this.settings.names, oct);

  load() {
    let raw = null;
    try { raw = JSON.parse(KV.getItem(KEY)); } catch (e) { /* corrupt: start fresh */ }
    if (!raw || typeof raw !== 'object') return;
    const rs = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
    const s = { ...defaults(), ...rs };
    for (const k of ['ex', 'ints', 'scales']) if (!Array.isArray(s[k])) s[k] = defaults()[k];
    if (!HOLDS[s.hold]) s.hold = 0.8;
    if (rs.sv !== VERSION) {
      // Version 1 had higher ceilings per voice type and fewer exercises.
      if (VOICES[s.voice]) { s.lo = VOICES[s.voice].lo; s.hi = VOICES[s.voice].hi; }
      s.mode = 'guided';
      s.sv = VERSION;
    }
    this.history = (Array.isArray(raw.history) ? raw.history : [])
      .filter((r) => r && typeof r === 'object' && Array.isArray(r.items) && Array.isArray(r.ex))
      .map((r) => ({ ...r, items: r.items.filter((i) => i && typeof i.k === 'string') }));
    // Saved before `ranged` existed: whoever already sang or touched the range has chosen it.
    if (!('ranged' in rs)) s.ranged = !!(s.voice || this.history.length || s.lo !== 48 || s.hi !== 60);
    this.settings = s;
  }
  save() { saveJSON(KEY, { settings: this.settings, history: this.history }); }

  set(name, value) { this.settings[name] = value; this.save(); }
  setVoice(voice) { this.setRange(VOICES[voice].lo, VOICES[voice].hi, voice); }
  setRange(lo, hi, voice = '') {
    Object.assign(this.settings, { lo: Math.min(lo, hi), hi: Math.max(lo, hi), voice, ranged: true });
    this.save();
  }
  addRound(r) { this.history = [...this.history, r].slice(-HISTORY_MAX); this.save(); KV?.flush(); }
  forget() { this.history = []; this.save(); }
  /** Minutes sung today. */
  get today() {
    const day = new Date().toDateString();
    return this.history.filter((r) => new Date(r.t).toDateString() === day).reduce((a, r) => a + (r.dur || 0), 0) / 60;
  }
}
