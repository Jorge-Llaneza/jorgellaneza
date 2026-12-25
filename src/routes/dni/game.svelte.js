import KV from '#lib/kv.js';
import { LETTERS, typedLetter } from '#lib/dni/dni.js';
import { saveJSON } from '#lib/saved.js';
import { randomGroups } from './groups.js';
import { Voice } from './voice.svelte.js';
import { decimal } from '#lib/lang.js';
import { tr } from './i18n.js';

const STORE_KEY = 'dni.v1';
const HISTORY_MAX = 200;
const AUTO_PAUSE_MS = 600;     // gap after the voice finishes before the next group
const DEFAULT_SETTINGS = { voice: true, voiceURI: '', read: 'number', rate: 1.1, advance: 'manual', ears: false };

/** One DNI. phase: "reveal" (showing group `i`), "blind" (all hidden, waiting for the letter), "solution". */
class Dni {
  i = $state(0);
  phase = $state('reveal');
  result = $state.raw(null);  // { letter, ok, ms, best }
  start = 0;
  step = 0;                   // bumps on every transition so stale timers/voice callbacks do nothing

  constructor() {
    const n = Math.floor(Math.random() * 100000000);
    this.str = String(n).padStart(8, '0');
    this.r = n % 23;
    this.letter = LETTERS[this.r];
    this.groups = randomGroups();
  }
  get last() { return this.i === this.groups.length - 1; }
  get answerable() { return this.phase === 'blind' || (this.phase === 'reveal' && this.last); }
  get group() { return this.str.slice(...this.groups[this.i]); }
}

export class Game {
  settings = $state({ ...DEFAULT_SETTINGS });
  history = $state([]);         // { n, l: right letter, ans, ms }
  dni = $state.raw(null);       // null on the home screen
  count = $state(0);            // DNIs of this session
  ok = $state(0);

  constructor() { this.voice = new Voice(this.settings); }

  start() {
    try {
      const raw = JSON.parse(KV.getItem(STORE_KEY));
      if (raw && Array.isArray(raw.history)) { Object.assign(this.settings, raw.settings); this.history = raw.history; }
    } catch (e) { /* storage blocked or corrupt */ }
    const stopVoice = this.voice.start();
    return () => { this.dni = null; stopVoice(); };
  }
  save() { saveJSON(STORE_KEY, { settings: this.settings, history: this.history }); }
  set(changes) { Object.assign(this.settings, changes); this.save(); }
  pickVoice(voiceURI) { this.set({ voiceURI }); this.voice.load(); }
  clearHistory() {
    if (!confirm(tr('¿Borrar todos los tiempos guardados?'))) return;
    this.history = [];
    this.save();
  }

  // ---------------------------------------------------------------- a session
  play() {
    this.count = this.ok = 0;
    window.scrollTo(0, 0);
    this.next();
  }
  next() {
    this.dni = new Dni();
    this.count++;
    this.showGroup(0);
  }
  quit() {
    this.voice.hush();
    this.dni = null;
    window.scrollTo(0, 0);
  }
  showGroup(i) {
    const { dni } = this;
    dni.i = i;
    const step = ++dni.step, current = () => this.dni === dni && dni.step === step;
    // The clock starts on the first group.
    if (i === 0) requestAnimationFrame(() => { if (current()) dni.start = performance.now(); });
    this.voice.speak(this.voice.group(dni.group), () => {
      if (this.settings.advance !== 'auto' || !current()) return;
      setTimeout(() => { if (current()) this.advance(); }, AUTO_PAUSE_MS);
    });
  }
  advance() {
    const { dni } = this;
    if (dni.phase === 'solution') this.next();
    else if (dni.phase === 'blind') this.solve(null);
    else if (!dni.last) this.showGroup(dni.i + 1);
    else { dni.phase = 'blind'; dni.step++; }
  }
  answer(letter) { if (this.dni?.answerable) this.solve(letter); }
  /** `letter`: null without an answer. */
  solve(letter) {
    const { dni } = this, ms = performance.now() - dni.start, ok = letter === dni.letter;
    const best = Math.min(Infinity, ...this.history.filter((e) => e.ans === e.l).map((e) => e.ms));
    dni.step++;
    this.history.push({ n: dni.str, l: dni.letter, ans: letter, ms: Math.round(ms) });
    if (this.history.length > HISTORY_MAX) this.history.splice(0, this.history.length - HISTORY_MAX);
    this.save();
    if (ok) this.ok++;
    dni.phase = 'solution';
    dni.result = { letter, ok, ms, best: ok && ms < best };
    this.voice.letter(dni.letter);
  }
  repeat() { if (this.dni.phase === 'reveal') this.voice.speak(this.voice.group(this.dni.group)); }

  onkeydown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!this.dni) {
      if (e.key === 'Enter' && !document.activeElement?.matches('select, button')) { e.preventDefault(); this.play(); }
    } else if (e.key === 'Escape') this.quit();
    else if (e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); if (!e.repeat) this.advance(); }
    else if (e.key === ' ') { e.preventDefault(); this.repeat(); }
    else typedLetter(e, (l) => this.answer(l));
  };
}

export const seconds = (ms) => (ms == null ? '—' : decimal((ms / 1000).toFixed(2)) + ' s');
