import KV from '#lib/kv.js';
import { mod } from '#lib/math.js';
import { Midi } from '#lib/music/midi.svelte.js';
import { createClick, pianoTone } from '#lib/music/sound.js';
import { saveJSON } from '#lib/saved.js';
import { MASTER_BOX, newStat } from './memory.js';
import { NoteMic } from './mic.svelte.js';
import { Round } from './round.svelte.js';
import { PCS, groupsFor, inKey, keyOf, nameOf } from './theory.js';
import { fallbackLang } from '#lib/lang.js';
import { tr } from './i18n.js';

const STORE_KEY = 'notes-trainer.v1';
const defaults = () => ({
  settings: { input: 'piano', clef: 't', pool: 'adaptive', order: 'random', pulse: 0, key: 'C', session: 'sprint', names: fallbackLang === 'es' ? 'solfege' : 'letters', accidentals: false, octave: true, sound: true, labels: false },
  stats: {},                         // per note: { box, n, ok, ema, last, up }
  progress: { t: 1, b: 1, g: 1 },    // groups unlocked per clef
  best: {},
  schema: 2,
});

function load() {
  const base = defaults();
  try {
    const raw = JSON.parse(KV.getItem(STORE_KEY));
    if (raw && typeof raw === 'object') {
      return migrate({
        settings: { ...base.settings, ...raw.settings },
        stats: raw.stats || {},
        progress: { ...base.progress, ...raw.progress },
        best: raw.best || {},
        schema: raw.schema || 1,
      });
    }
  } catch (e) { /* private mode or corrupt data: start fresh */ }
  return base;
}
// Schema 1 moved a note up on every fast answer, so a note could reach "fluent" inside one minute.
// Keep what unlocked notes, but the levels above that have to be earned again on later days.
function migrate(d) {
  if (d.schema < 2) {
    for (const st of Object.values(d.stats)) {
      st.box = Math.min(st.box || 0, MASTER_BOX);
      st.up = st.last || 0;
    }
    d.schema = 2;
  }
  return d;
}

export class Trainer {
  db = $state(defaults());
  round = $state.raw(null);          // the session being played
  result = $state.raw(null);         // the one just finished
  loaded = false;
  flatHeld = false;

  midi = new Midi({
    onmessage: ({ data: [status, note, vel] }) => { if ((status & 0xf0) === 0x90 && vel > 0) this.round?.answer({ midi: note, source: 'midi' }); },
    describeError: (err) => (err && err.message) || tr('permission denied'),
    unnamed: tr('MIDI input'),
  });
  nav = { enter() {}, leave() {} };
  mic = new NoteMic((midi) => this.round?.answer({ midi, source: 'mic' }));

  get settings() { return this.db.settings; }

  start() {
    this.db = load();
    this.loaded = true;
    if (this.settings.input === 'midi') this.midi.connect();
    return () => {
      this.leave();
      this.round?.stop();
      this.midi.close();
      this.context?.close();
    };
  }
  save() { saveJSON(STORE_KEY, this.db); }
  leave = () => { if (this.loaded) { this.mic.stop(); this.save(); } };

  set(name, value) {
    const s = this.settings;
    s[name] = value;
    if (name === 'input') {
      // Pitch detection often lands an octave off on piano overtones, so don't demand octaves from the mic by default.
      s.octave = value === 'piano' || value === 'midi';
      if (value === 'midi') this.midi.connect();
    }
    this.save();
  }
  wipe() {
    if (!confirm(tr('Forget every note you have practised and start from three notes again?'))) return;
    Object.assign(this.db, { stats: {}, progress: defaults().progress, best: {} });
    this.save();
  }

  // ---------- notes ----------
  nameOf = (d, acc, withOctave) => nameOf(d, acc, withOctave, this.settings.names);
  /** Name of an answer. The octave number shows only when it is part of what's being tested. */
  answerName(it) { return this.nameOf(it.d, it.acc, this.settings.octave && this.settings.input !== 'keys'); }
  stat(key) { this.db.stats[key] ??= newStat(); return this.db.stats[key]; }
  /** Stats of a staff position as it is read in the current key. */
  home(pos) { return this.db.stats[keyOf(inKey(pos, this.settings.key))]; }
  mastered(pos) { return this.home(pos)?.box >= MASTER_BOX; }
  /** Positions in play with these settings. */
  naturalPool() {
    const s = this.settings, groups = groupsFor(s.clef);
    if (s.pool === 'all') return groups.flat();
    if (s.pool === 'weak') {
      const seen = groups.flat().filter((it) => this.home(it)?.n);
      const score = (it) => { const st = this.home(it); return st.box * 1000 - st.ema - (1 - st.ok / st.n) * 3000; };
      if (seen.length >= 6) return seen.sort((a, b) => score(a) - score(b)).slice(0, 6);
    }
    return groups.slice(0, this.db.progress[s.clef]).flat();
  }
  // Scores are only compared with sessions that had the same notes in play: more notes is slower, not worse.
  bestKey() {
    const s = this.settings, parts = [s.clef, s.session, s.pool];
    if (s.pool === 'adaptive') parts.push('g' + this.db.progress[s.clef]);
    if (s.order === 'melodic') parts.push('mel');
    if (s.pulse) parts.push(s.pulse + 'bpm');
    if (s.key !== 'C') parts.push('k' + s.key);
    else if (s.accidentals) parts.push('acc');
    return parts.join('-');
  }

  // ---------- sound ----------
  audio() {
    if (!this.context) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      this.context = new C();
    }
    if (this.context.state === 'suspended') this.context.resume();
    return this.context;
  }
  playNote(midi) {
    if (!this.settings.sound || this.settings.input === 'mic') return;
    const c = this.audio();
    if (c) pianoTone(c, midi, { attack: 0.006, peak: 0.25, end: 0.0008, until: 1.3, bright: 8, length: 1.4 });
  }
  playClick = createClick();
  click(accent) {
    const c = this.audio();
    if (c) this.playClick(c, c.currentTime, accent);
  }

  // ---------- sessions ----------
  play() {
    this.audio();
    this.nav.enter('practica');
    const round = new Round(this);
    this.result = null;
    this.round = round;
    window.scrollTo(0, 0);
    if (this.settings.input === 'mic') this.mic.start(this.context, () => this.round === round);
    else if (this.settings.input === 'midi') this.midi.connect();
    round.start();
  }
  finish() {
    const { round } = this, { best } = this.db;
    if (!round) return;
    round.stop();
    this.mic.stop();
    const end = round.summary(), prev = best[round.bestKey];
    const record = end.attempts >= 5 && (!prev || end.npm > prev);
    if (record) best[round.bestKey] = end.npm;
    this.save();
    KV?.flush();
    this.result = { ...end, prev, record, inPlay: round.inPlay };
    this.round = null;
    window.scrollTo(0, 0);
  }
  toMenu() {
    this.result = null;
    window.scrollTo(0, 0);
    this.nav.leave();
  }
  /** Out to the menu from anywhere; a round in progress is counted first. */
  back = () => { if (this.round) this.finish(); this.toMenu(); };

  // ---------- keyboard ----------
  // Space held down turns the next letter into a flat, so Si♭ is typed as Si♭ and not as Shift + La.
  onkeydown = (e) => {
    if (!this.loaded) return;
    if (!this.round) {
      if (e.key === 'Escape' && this.result) { e.preventDefault(); this.toMenu(); }
      else if (e.key === 'Enter' && !e.target.closest('button, a')) { e.preventDefault(); this.play(); }
      return;
    }
    if (e.key === 'Escape') { e.preventDefault(); this.finish(); return; }
    if (e.code === 'Space') { e.preventDefault(); this.flatHeld = true; return; }
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    let li = e.key.length === 1 ? 'drmfsli'.indexOf(e.key.toLowerCase()) : -1;
    const digit = /^(Digit|Numpad)([1-7])$/.exec(e.code);
    if (li < 0 && digit) li = +digit[2] - 1;
    if (li < 0) return;
    e.preventDefault();
    this.round.answer({ pc: mod(PCS[li] + (e.shiftKey ? 1 : 0) - (this.flatHeld ? 1 : 0), 12), source: 'keys' });
  };
  onkeyup = (e) => {
    if (e.code !== 'Space') return;
    this.flatHeld = false;
    if (this.round) e.preventDefault();
  };
  onblur = () => { this.flatHeld = false; };
}
