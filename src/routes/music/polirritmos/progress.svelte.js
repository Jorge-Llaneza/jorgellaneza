import KV from '#lib/kv.js';
import { clamp } from '#lib/math.js';
import { saveJSON } from '#lib/saved.js';
import { HARD, ORDER, stepsFor } from './course.js';
import * as PR from './engine.js';
import { tr } from './i18n.js';

const KEY = 'polirritmos-v1';
const LAT_KEY = 'polirritmos-lat'; // per device: depends on its headphones and screen
const DEFAULTS = { tone: 'perc', echo: true, pan: true, sub: false, vol: 80, split: 60 };
const BPM_MAX = 520;
const DAYS = [1, 2, 4, 8, 16, 35];
const NEW_PER_DAY = 2;
const NONE = { st: {}, box: 0, due: 0 };
const dayStart = (plus = 0) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + plus); return d.getTime(); };
const passed = (it, s) => (it.st[s] || 0) >= PR.PASS;

/** What's saved: settings, each rhythm's marks and tempo, the takes, and what follows from them. */
export class Progress {
  settings = $state({ ...DEFAULTS });
  items = $state({});                // id -> { st: { step: best }, box, due, bpm, top, rev, days, day, done }
  log = $state([]);
  ear = $state({});                  // id -> [right, asked]
  lat = $state({ key: 0, touch: 0, midi: 0 }); // ms to take off each kind of input

  load() {
    let raw = null;
    try { raw = JSON.parse(KV.getItem(KEY)); } catch (e) { /* start clean */ }
    raw = raw && typeof raw === 'object' ? raw : {};
    const items = {};
    for (const [id, it] of Object.entries(raw.items || {})) {
      if (!PR.parse(id) || !it || typeof it !== 'object') continue;
      const c = { ...it, st: Object.fromEntries(Object.entries(it.st || {}).filter(([, v]) => Number.isFinite(v))) };
      for (const k of ['box', 'due', 'top', 'rev', 'days']) if (!Number.isFinite(c[k])) c[k] = 0;
      if (!(c.bpm >= 20 && c.bpm <= BPM_MAX)) delete c.bpm;
      items[id] = c;
    }
    const settings = { ...DEFAULTS, ...raw.settings };
    for (const k of ['vol', 'split']) if (!Number.isFinite(settings[k])) settings[k] = DEFAULTS[k];
    this.items = items;
    this.settings = settings;
    this.ear = Object.fromEntries(Object.entries(raw.ear || {}).filter(([, v]) => Array.isArray(v) && v.every(Number.isFinite)));
    this.log = (Array.isArray(raw.log) ? raw.log : []).filter((l) => l && l.d);
    try { Object.assign(this.lat, JSON.parse(KV.getItem(LAT_KEY))); } catch (e) { /* ignore */ }
  }
  save() {
    if (this.log.length > 300) this.log = this.log.slice(-300);
    saveJSON(KEY, { settings: this.settings, items: this.items, log: this.log, ear: this.ear });
  }
  setLat(changes) { Object.assign(this.lat, changes); saveJSON(LAT_KEY, this.lat); }

  // ---------- each rhythm ----------
  item(id) { return this.items[id] || NONE; }
  /** The same, to change it. */
  own(id) { this.items[id] ??= { st: {}, box: 0, due: 0 }; return this.items[id]; }
  passed(id, step) { return passed(this.item(id), step); }
  // Seen: every exercise passed once. Learned: also played without the guide on two different days.
  learned(id) { return stepsFor(PR.parse(id)).every((s) => this.passed(id, s)); }
  solid(id) { return this.learned(id) && (this.item(id).days || 0) >= 2; }
  started(id) { return Object.keys(this.item(id).st).length > 0; }
  bpmOf(id) { return this.item(id).bpm || PR.parse(id).bpm0; }
  setBpm(id, bpm) { this.own(id).bpm = clamp(Math.round(bpm), 20, BPM_MAX); this.save(); }
  reviewStep(id) { const s = stepsFor(PR.parse(id)).filter((x) => HARD.includes(x)); return s[(this.item(id).rev || 0) % s.length]; }
  /** First exercise still to pass. */
  pending(id) { return stepsFor(PR.parse(id)).find((s) => !this.passed(id, s)); }

  // What to do now. Reviews that are due alternate with the new one, so neither eats the session;
  // after two new ones in a day, the rest of the time goes to raising tempos. `at` is the one just
  // played: if it isn't finished, it counts as the new one.
  next(at) {
    const { items, log } = this, ids = Object.keys(items), now = Date.now();
    const due = ids.filter((id) => this.learned(id) && items[id].due <= now && id !== at).sort((a, b) => items[a].due - items[b].due)[0];
    const left = ORDER.filter((id) => !this.learned(id)), cur = at && !this.learned(at) ? at : left.find((id) => this.started(id)) ?? left[0];
    const fresh = Object.values(items).filter((it) => it.done >= dayStart()).length;
    // Six misses in a row on the same rhythm: leave it for a while if there is something else.
    const run = log.slice(-6), stuck = run.length === 6 && run.every((l) => !l.ok && l.id === cur);
    const others = ids.some((id) => this.learned(id) && id !== cur);
    const open = cur && !(stuck && others) && (fresh < NEW_PER_DAY || this.started(cur));
    if (due && !(open && log[log.length - 1]?.r)) return { id: due, step: this.reviewStep(due), why: tr('Toca repasarlo') };
    if (open) return this.started(cur) || cur === at ? { id: cur, step: this.pending(cur), why: tr('Sigues con este') } : { id: cur, step: null, why: tr('Nuevo en la ruta') };
    const far = (id) => (this.item(id).top || 0) / PR.parse(id).goal;
    const low = ids.filter((id) => this.learned(id) && id !== at).sort((a, b) => far(a) - far(b))[0] || ORDER[0];
    return { id: low, step: this.reviewStep(low), rest: !stuck, why: stuck ? tr('Descansa del otro y sube el tempo de este') : tr('Por hoy está hecho. Si quieres más, sube el tempo de este') };
  }

  /** Notes down a finished take. climb: the faster tempo to try next, 0 if there is none. */
  record({ id, step, bpm }, { score, pass }) {
    const it = this.own(id), p = PR.parse(id);
    const was = this.learned(id), wasDue = was && it.due <= Date.now(), hard = HARD.includes(step);
    it.st[step] = Math.max(it.st[step] || 0, pass ? score : Math.min(score, PR.PASS - 1));
    // Playing it without the guide on another day is what tells learning from a good moment.
    if (hard && pass) {
      it.top = Math.max(it.top || 0, bpm);
      if (it.day !== dayStart()) { it.day = dayStart(); it.days = (it.days || 0) + 1; }
    }
    this.log.push({ d: Date.now(), id, s: step, sc: score, b: bpm, ok: pass ? 1 : 0, ...(wasDue && { r: 1 }) });
    let note = '', climb = 0;
    const faster = () => (bpm >= p.goal ? 0 : Math.min(p.goal, Math.max(bpm + 1, Math.round(bpm * (score >= 90 ? 1.08 : 1.05)))));
    if (!was && this.learned(id)) {
      Object.assign(it, { box: 0, due: dayStart(1), rev: 0, done: Date.now() });
      climb = faster();
      note = tr('Has superado todos los ejercicios. Mañana lo repasas: si sale sin guía otro día, está aprendido.');
    } else if (was && hard) {
      if (pass) {
        climb = faster();
        if (climb) { it.bpm = climb; note = tr('La próxima vez, a {climb}.', { climb }); } else note = tr('Está en su tempo meta.');
        if (wasDue) {
          it.rev = (it.rev || 0) + 1;
          it.box = Math.min((it.box || 0) + 1, DAYS.length - 1);
          it.due = dayStart(DAYS[it.box]);
          note += tr(' Repaso en {a} días.', { a: DAYS[it.box] });
        }
      } else if (wasDue) {
        it.bpm = Math.max(Math.min(p.bpm0, bpm), Math.round(bpm * 0.92));
        it.box = Math.max((it.box || 0) - 1, 0);
        it.due = dayStart(1);
        note = tr('Mañana lo repasas, a {bpm} pulsos/min.', { bpm: it.bpm });
      }
    }
    this.save();
    return { note, climb, wasDue };
  }
  answerEar(id, ok) {
    this.ear[id] ??= [0, 0];
    this.ear[id][1]++;
    if (ok) this.ear[id][0]++;
    this.save();
  }
}
