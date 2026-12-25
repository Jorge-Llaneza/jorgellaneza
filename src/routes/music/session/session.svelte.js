import { WakeLock } from '#lib/wake-lock.js';
import KV from '#lib/kv.js';
import { clamp } from '#lib/math.js';
import { saveJSON } from '#lib/saved.js';
import { Metronome } from './metronome.svelte.js';
import { DEFAULT_PLAN, HISTORY_MAX, OVER_CAP, PLAN_V, clone, fitPlan, fmtClock, fmtM, num, planTotal, upgradePlan } from './plan.js';
import { createSound } from './sound.js';
import { tr } from './i18n.js';

const STORE_KEY = 'music-session-v1';
export const TITLE = tr('Sesión · una hora de piano por etapas');

const defaults = () => ({
  planV: PLAN_V,
  plan: clone(DEFAULT_PLAN),
  settings: { flow: 'wait', warn: true, notify: false, volume: 0.7, earDay: -1, round5: false },
  history: [],
  run: null,
});

function load() {
  const base = defaults();
  try {
    const raw = JSON.parse(KV.getItem(STORE_KEY));
    if (raw && typeof raw === 'object') {
      return {
        planV: PLAN_V,
        plan: Array.isArray(raw.plan) && raw.plan.length ? upgradePlan(raw.plan, raw.planV) : base.plan,
        settings: { ...base.settings, ...raw.settings },
        history: Array.isArray(raw.history) ? raw.history : [],
        run: raw.run && Array.isArray(raw.run.stages) ? raw.run : null,
      };
    }
  } catch (e) { /* missing or corrupt: start fresh */ }
  return base;
}

export const canNotify = () => typeof Notification !== 'undefined';

/** What each field of a stage may hold when it's edited. */
const FIELDS = {
  min: (v) => clamp(Math.round(+v || 0), 0, 180),
  low: (v) => clamp(Math.round(num(v) * 2) / 2, 0, 180),
  emerg: (v) => clamp(Math.round(num(v) * 2) / 2, 0, 60),
  w: (v) => clamp(num(v), 0, 1),
  name: (v) => v.trim() || tr('Etapa'),
  what: (v) => v.trim(),
  fixed: (v) => v,
};

export class Practice {
  // What is saved. run is the session being played, if any: { stages: [{id, name, what, min, link, bpm, keep}],
  // idx, acc (ms counted this visit before the running stretch), seg (Date.now() when the running
  // stretch began, or null when paused), base: [ms counted in earlier visits to each stage], start,
  // ear (weekly ear day) }
  db = $state(defaults());
  avail = $state(0);                 // "Hoy tengo __ min"
  earDay = $state(false);            // today is the weekly ear day
  editing = $state(false);
  done = $state.raw(null);           // the session just finished { run, total }
  time = $state(0);                  // what the clock on screen reads as now
  audible = $state(false);           // the browser lets the sound play
  title = $state(TITLE);
  loaded = false;

  sound = createSound(() => this.onSoundState());
  metro = new Metronome(this.sound);

  get run() { return this.db.run; }
  get settings() { return this.db.settings; }
  get stage() { return this.run.stages[this.run.idx]; }
  get total() { return planTotal(this.db.plan); }
  get minutes() {
    const v = Math.round(+this.avail);
    return Number.isFinite(v) && v > 0 ? v : this.total;
  }
  fit = $derived(fitPlan(this.db.plan, this.minutes, { earDay: this.earDay, round5: this.settings.round5 }));

  start() {
    this.db = load();
    this.loaded = true;
    this.resetEarDay();
    this.resetAvail();
    this.setMediaKeys(true);
    // A session left open (reload, phone locked): go straight back to it. The browser won't play
    // sound until the page is touched again, so the bells wait for that.
    if (this.run) {
      if (this.stage) { this.metro.bpm = this.stage.bpm || 60; this.open(); }
      else { this.db.run = null; this.save(); }
    }
    return () => this.stop();
  }
  /** Leaving the page. The session itself stays saved and keeps counting, as when the tab is closed. */
  stop() {
    cancelAnimationFrame(this.frame);
    clearTimeout(this.stageTimer);
    this.metro.stop();
    this.awake.off();
    this.setMediaKeys(false);
    this.sound.close();
  }
  save() { saveJSON(STORE_KEY, this.db); }
  audio() {
    const c = this.sound.audio(this.settings.volume);
    this.audible = this.sound.playing();
    return c;
  }

  // ---------- the plan ----------
  resetAvail() { this.avail = this.total; }
  resetEarDay() { this.earDay = this.settings.earDay >= 0 && new Date().getDay() === +this.settings.earDay; }
  clampAvail() {
    const v = Math.round(+this.avail);
    this.avail = !Number.isFinite(v) || v <= 0 ? this.total : clamp(v, 5, 240);
  }
  setStage(s, field, value) {
    s[field] = FIELDS[field](value);
    this.planChanged();
  }
  moveStage(i, by) {
    const { plan } = this.db;
    [plan[i], plan[i + by]] = [plan[i + by], plan[i]];
    this.planChanged();
  }
  removeStage(i) { this.db.plan.splice(i, 1); this.planChanged(); }
  addStage() {
    this.db.plan.push({ id: 'e' + Date.now().toString(36), name: 'Nueva etapa', min: 5, low: 5, w: 0, emerg: 0, what: '' });
    this.planChanged();
  }
  restorePlan() { this.db.plan = clone(DEFAULT_PLAN); this.planChanged(); }
  planChanged() { this.save(); this.resetAvail(); }

  // ---------- settings ----------
  setSetting(name, value) {
    this.settings[name] = value;
    if (name === 'volume') this.sound.setVolume(value);
    if (name === 'earDay') this.resetEarDay();
    this.save();
  }
  /** Notifications need the browser's permission too. Returns whether they are on. */
  async setNotify(on) {
    this.setSetting('notify', on && canNotify() && (await Notification.requestPermission()) === 'granted');
    return this.settings.notify;
  }
  testSound() {
    if (this.audio()) this.sound.bell(this.sound.now() + 0.05, 'end');
  }

  // ---------- the session ----------
  get left() { return this.stageMs(this.run.idx) - this.elapsed(this.time); }
  stageMs(i) { return this.run.stages[i].min * 60000; }
  elapsed(now = Date.now()) { return this.run.acc + (this.run.seg != null ? now - this.run.seg : 0); }

  begin() {
    if (this.run) { this.open(); return; }
    const stages = this.fit.stages.filter((s) => s.min > 0).map((s) => ({ id: s.id, name: s.name, what: s.what, min: s.min, link: s.link || null, bpm: s.bpm || null, keep: !!s.keep, rest: !!s.rest }));
    if (!stages.length) return;
    this.db.run = { stages, idx: 0, acc: 0, seg: null, base: stages.map(() => 0), start: Date.now(), ear: this.earDay };
    this.save();
    this.audio();
    if (this.settings.notify && canNotify() && Notification.permission === 'default') Notification.requestPermission();
    this.enterStage(0);
    this.resume();
    this.open();
  }
  open() {
    this.editing = false;
    this.done = null;
    window.scrollTo(0, 0);
    this.refresh();
    this.loop();
    this.awake.on();
  }
  backToPlan() { this.done = null; window.scrollTo(0, 0); }

  enterStage(i) {
    const { run, metro } = this;
    run.idx = i;
    run.acc = 0;
    metro.stop();
    metro.bpm = this.stage.bpm || metro.bpm;
  }
  // Leaving a stage adds this visit's time (with overtime capped) to what it already had.
  leaveStage() {
    const { run } = this;
    run.base[run.idx] += Math.min(this.elapsed(), this.stageMs(run.idx) + OVER_CAP);
    run.acc = 0;
  }
  pause() {
    const { run } = this;
    if (!run || run.seg == null) return;
    run.acc += Date.now() - run.seg;
    run.seg = null;
    this.sound.cancelBells();
    this.sound.setHum(false);
    this.metro.stop();
    this.save();
    this.refresh();
  }
  resume() {
    if (!this.run || this.run.seg != null) return;
    this.run.seg = Date.now();
    this.save();
    this.bookBells();
    this.refresh();
  }
  /** by: 1 for the next stage, -1 to repeat the one before. */
  go(by) {
    const { run } = this;
    if (!run || run.idx + by < 0) return;
    const running = run.seg != null;
    this.leaveStage();
    if (run.idx + by >= run.stages.length) { this.finish(); return; }
    this.enterStage(run.idx + by);
    run.seg = running ? Date.now() : null;
    this.save();
    this.bookBells();
    this.refresh();
  }
  togglePause() { this.audio(); if (this.run.seg == null) this.resume(); else this.pause(); }
  next() { this.audio(); this.go(1); }
  prev() { this.audio(); this.go(-1); }

  finish() {
    const { run } = this;
    this.leaveStage();
    this.sound.cancelBells();
    this.sound.setHum(false);
    clearTimeout(this.stageTimer);
    this.metro.stop();
    // Rests between repertoire blocks aren't practice.
    const total = run.base.reduce((a, b, i) => a + (run.stages[i].rest ? 0 : b), 0);
    this.done = { run: $state.snapshot(run), total };
    this.db.run = null;
    if (total >= 60000) {
      const { history } = this.db;
      history.push({
        t: run.start, end: Date.now(), ms: Math.round(total), ear: !!run.ear,
        stages: run.stages.map((s, i) => ({ name: s.name, plan: s.min, ms: Math.round(run.base[i]) })),
      });
      if (history.length > HISTORY_MAX) history.splice(0, history.length - HISTORY_MAX);
    }
    this.save();
    this.awake.off();
    this.showInMediaKeys();
    window.scrollTo(0, 0);
  }

  // Book the bells still to come for this stage (and, if stages follow on by themselves, for the
  // rest of the session) on the audio clock.
  bookBells() {
    const { run, sound, settings } = this;
    sound.cancelBells();
    clearTimeout(this.stageTimer);
    this.audible = sound.playing();
    if (!run || run.seg == null || !this.audible) { sound.setHum(false); return; }
    sound.setHum(true);
    const t0 = sound.now();
    const rem = this.stageMs(run.idx) - this.elapsed();
    let left = rem;
    for (let i = run.idx; ; left += this.stageMs(++i)) {
      const last = i === run.stages.length - 1;
      if (left > 0) {
        if (settings.warn && left > 61000 && this.stageMs(i) >= 3 * 60000) sound.bell(t0 + (left - 60000) / 1000, 'warn');
        sound.bell(t0 + left / 1000, last ? 'last' : 'end');
      }
      if (settings.flow !== 'auto' || last) break;
    }
    // A timer as well, for the system notification and the screen (timers may run late in a hidden tab; the bells don't).
    if (rem > 0) this.stageTimer = setTimeout(() => this.stageEnded(), rem + 30);
  }
  stageEnded() {
    const { run, settings } = this;
    if (!run || run.seg == null) return;
    const st = this.stage, nxt = run.stages[run.idx + 1];
    if (navigator.vibrate) navigator.vibrate([180, 90, 180]);
    if (settings.notify && document.hidden && canNotify() && Notification.permission === 'granted') {
      try {
        new Notification(nxt ? tr('Ahora: {name}', { name: nxt.name }) : tr('Sesión terminada'), {
          body: nxt ? tr('{name} ha terminado. {a} min de {b}.', { name: st.name, a: fmtM(nxt.min), b: nxt.name.toLowerCase() }) : tr('{name} ha terminado.', { name: st.name }),
          icon: 'icon-192.png', tag: 'music-session',
        });
      } catch (e) { /* some browsers only allow notifications from a service worker */ }
    }
    this.refresh();
  }
  // In "auto" a stage that has run out hands its extra time to the next one, as many times as needed
  // (after a reload or a long while hidden several may have gone by).
  advanceAuto() {
    const { run, settings } = this;
    if (!run || settings.flow !== 'auto' || run.seg == null) return;
    let changed = false;
    while (this.elapsed() >= this.stageMs(run.idx)) {
      const over = this.elapsed() - this.stageMs(run.idx);
      run.base[run.idx] += this.stageMs(run.idx);
      if (run.idx >= run.stages.length - 1) {
        // Already counted in full: nothing more for finish() to add.
        run.acc = 0;
        run.seg = null;
        this.finish();
        return;
      }
      this.enterStage(run.idx + 1);
      run.seg = Date.now() - over;
      changed = true;
    }
    if (changed) { this.save(); this.bookBells(); }
  }

  // ---------- the clock on screen ----------
  refresh() {
    this.advanceAuto();
    if (!this.run) return;
    this.tick();
    this.audible = this.sound.playing();
    this.showInMediaKeys();
  }
  tick() {
    this.time = Date.now();
    this.title = this.run.seg == null ? tr('En pausa · {name}', { name: this.stage.name }) : `${this.clock} · ${this.stage.name}`;
  }
  /** Counting down shows the second we're in (ceil); overtime counts up whole seconds. */
  get clock() {
    const { left } = this;
    return (left < 0 ? '+' : '') + fmtClock((left > 0 ? Math.ceil(left / 1000) : Math.floor(-left / 1000)) * 1000);
  }
  loop() {
    cancelAnimationFrame(this.frame);
    const step = () => {
      if (!this.run) { this.title = TITLE; return; }
      if (this.settings.flow === 'auto' && this.run.seg != null && this.elapsed() >= this.stageMs(this.run.idx)) this.refresh();
      else this.tick();
      this.frame = requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }

  // ---------- sound and metronome ----------
  // Sound often only starts after a tap: book the bells as soon as it does.
  onSoundState() {
    this.audible = this.sound.playing();
    if (this.run?.seg != null && this.audible) this.bookBells();
  }
  wakeSound() { this.audio()?.resume().then(() => this.bookBells()); }
  toggleMetro() { if (!this.metro.on && this.audio()) this.metro.start(); else this.metro.stop(); }
  stepBpm(dir) {
    const { metro, stage } = this;
    metro.step(dir);
    stage.bpm = metro.bpm;
    // Remember it in the plan too, so the stage opens at that tempo next time.
    const p = this.db.plan.find((x) => x.id === stage.id);
    if (p) p.bpm = metro.bpm;
    this.save();
  }

  // ---------- the device ----------
  // Keeps the screen on while practising (the phone sits on the music stand).
  awake = new WakeLock();
  // Media Session: the phone shows the session as something playing (which also keeps it alive),
  // and the media keys pause, resume and change stage.
  showInMediaKeys() {
    if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
    const { run } = this;
    try {
      if (!run) { navigator.mediaSession.playbackState = 'none'; return; }
      navigator.mediaSession.metadata = new MediaMetadata({
        title: this.stage.name, artist: tr('Sesión de piano · etapa {a} de {length}', { a: run.idx + 1, length: run.stages.length }),
        artwork: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }],
      });
      navigator.mediaSession.playbackState = run.seg == null ? 'paused' : 'playing';
    } catch (e) { /* not supported here */ }
  }
  setMediaKeys(on) {
    if (!('mediaSession' in navigator)) return;
    const keys = {
      play: () => { this.audio(); this.resume(); },
      pause: () => this.pause(),
      nexttrack: () => this.next(),
      previoustrack: () => { if (this.run.idx > 0) this.prev(); },
    };
    for (const [action, fn] of Object.entries(keys)) {
      try { navigator.mediaSession.setActionHandler(action, on ? () => { if (this.run) fn(); } : null); } catch (e) { /* unsupported action */ }
    }
    if (!on) navigator.mediaSession.playbackState = 'none';
  }

  onvisibilitychange = () => {
    if (document.hidden || !this.run) return;
    this.awake.on();
    this.refresh();
    if (this.sound.playing()) this.bookBells();
  };
  onkeydown = (e) => {
    if (!this.loaded || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target.matches?.('input, textarea, select')) return;
    const onButton = !!e.target.matches?.('button');
    if (this.run) {
      const { key } = e;
      if (key === ' ' && !onButton) { e.preventDefault(); this.togglePause(); }
      else if (key === 'ArrowRight' || key === 'n' || key === 'N') this.next();
      else if (key === 'ArrowLeft') { if (this.run.idx > 0) this.prev(); }
      else if (key === 'm' || key === 'M') this.toggleMetro();
      else if (key === '+') this.stepBpm(1);
      else if (key === '-') this.stepBpm(-1);
    } else if (e.key === 'Enter' && !onButton && !this.editing) {
      e.preventDefault();
      if (this.done) this.backToPlan(); else this.begin();
    }
  };
}
