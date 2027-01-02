import { median, sd } from '#lib/math.js';
import { Midi } from '#lib/music/midi.svelte.js';
import { WakeLock } from '#lib/wake-lock.js';
import { STEPS, isTurned, itemHash, nameOf, stepsFor, turn } from './course.js';
import * as PR from './engine.js';
import { Player } from './player.js';
import { Progress } from './progress.svelte.js';
import { Sound } from './sound.js';
import { Take } from './take.svelte.js';
import { tr } from './i18n.js';

const HOME = tr('Ritmos · una mano no sabe lo que hace la otra');
const CAL_N = 16; // clicks to measure the delay

/** The app: which screen is on (it follows the address), what sounds, and where the hits go. */
export class Trainer {
  progress = new Progress();
  view = $state.raw(null);           // { name, ... } of the screen; a new object starts the screen afresh
  title = $state(HOME);
  take = $state.raw(null);
  player = $state.raw(null);
  at = $state.raw(null);             // where what's sounding is, { n, x }
  // While listening: what sounds, and which voice you feel as the beat (it is played louder).
  mute = $state({ R: true, L: true, F: true, S: false });
  lead = $state('L');
  lab = $state({ mode: 'ratio', a: 5, b: 4, c: 0, off: 0, R: '2+2+3', L: '2' });
  askSplit = $state(false);          // the next MIDI note says where the right hand starts
  calib = $state.raw(null);          // measuring the delay: { errs: { input: [ms] } }
  latMessage = $state('');
  pedal = false;
  guest = false;                     // inside a session: its screens don't add to the history
  lock = new WakeLock();

  sound = new Sound(() => this.progress.settings, () => this.abort(tr('Se ha cortado el sonido y la toma se ha parado. Empieza otra vez.')));
  midi = new Midi({
    onmessage: (e) => this.onMidi(e),
    ondisconnect: () => { if (this.take?.input === 'midi') this.abort(tr('Se ha desconectado el teclado y la toma se ha parado.')); },
    describeError: () => tr('El navegador no ha dado permiso para usar MIDI.'),
    unnamed: tr('teclado MIDI'),
  });

  start() {
    this.progress.load();
    if (this.midi.supported) navigator.permissions?.query({ name: 'midi' }).then((s) => { if (s.state === 'granted') this.midi.connect(); }).catch(() => {});
    this.route();
    return () => {
      this.endCalib(true);
      this.stop();
      this.lock.off();
      this.midi.close();
      this.sound.close();
    };
  }

  // ---------- screens ----------
  // Exercises have their own address (#/t/3:2/dos), so the phone's back button leaves the exercise
  // and not the app. From one exercise to the next the entry is replaced.
  route = () => {
    let h = '';
    try { h = decodeURIComponent(location.hash.replace(/^#\/?/, '')); } catch (e) { /* odd address: menu */ }
    this.endCalib(true);
    this.askSplit = false;
    const t = /^t\/(.+)\/(\w+)$/.exec(h), p = t && PR.parse(t[1]);
    const auto = this.auto;
    this.auto = false;
    if (p && stepsFor(p).includes(t[2])) {
      this.openPlay(t[1], t[2]);
      if (auto) this.begin();
      return;
    }
    this.before = this.cameFrom;
    this.cameFrom = h; // the page an exercise is opened from
    const name = { lab: 'lab', oido: 'ear', ajustes: 'settings' }[h];
    if (h.startsWith('i/') && PR.parse(h.slice(2))) this.openItem(h.slice(2));
    else if (name) { this.latMessage = ''; this.show({ name }, { lab: tr('Laboratorio'), ear: tr('De oído'), settings: tr('Ajustes') }[name]); }
    else this.show({ name: 'menu' });
  };
  /** Back to the menu: by going back if that is where this screen was opened from. */
  home() {
    if (!this.guest && !this.inExercise && this.before === '') history.back();
    else this.go('#/', true);
  }
  go(hash, replace = false) {
    if (location.hash === hash) this.route();
    // The whole address: when the session calls, a bare hash would be taken as one of the session's page.
    else if (replace || this.guest) location.replace(location.href.replace(/#.*/, '') + hash);
    else location.hash = hash;
  }
  /** The rhythm on the stand. */
  get current() { return !this.view ? null : this.view.name === 'menu' ? this.progress.next().id : ['item', 'play', 'result'].includes(this.view.name) ? isTurned(this.id) ? turn(this.id) : this.id : null; }
  get inExercise() { return location.hash.startsWith('#/t/'); }
  /** Whatever comes next, as the menu's main button. */
  practise() {
    const { id, step } = this.progress.next();
    if (step) this.goPlay(id, step); else this.goItem(id);
  }
  /** start: straight into the count-in. */
  goPlay(id, step, start = false) {
    this.auto = start;
    this.go('#/t/' + encodeURIComponent(id) + '/' + step, this.inExercise);
  }
  /** replace: from one rhythm to the next one, so that Back leads to the list. */
  goItem(id, replace = false) {
    // Back to the page the exercise was opened from, without leaving it twice in the history.
    if (!this.guest && this.inExercise && this.cameFrom === 'i/' + id) history.back();
    else {
      if (replace) this.cameFrom = this.before;
      this.go(itemHash(id), replace || this.inExercise);
    }
  }
  /** The same rhythm with the hands changed over. It takes this page's place in the history. */
  turn() {
    this.cameFrom = this.before;
    this.go(itemHash(turn(this.id)), true);
  }
  show(view, title) {
    this.stop();
    this.lock.off();
    this.take = view.take ?? null;
    this.title = title ? title + tr(' · Ritmos') : HOME;
    this.moved = !!this.view;
    this.view = view;
    window.scrollTo(0, 0);
  }
  /** For each screen's heading: screen readers and the keyboard start from it, except on arrival. */
  heading = (el) => { if (this.moved && !this.take?.on) el.focus({ preventScroll: true }); };

  openItem(id) {
    if (this.id !== id) this.lead = PR.parse(id).pulse;
    this.id = id;
    const step = this.left?.id === id ? this.left.step : this.progress.pending(id) || this.progress.reviewStep(id);
    this.left = null;
    this.show({ name: 'item', id, take: new Take(this, id, step) }, nameOf(id));
  }
  openPlay(id, step) {
    this.id = id;
    this.show({ name: 'play', id, take: new Take(this, id, step) }, nameOf(id) + ', ' + STEPS[step].name.toLowerCase());
  }
  begin() {
    document.activeElement?.blur();
    this.lock.on();
    this.take.begin();
  }
  /** Out of the take, back to the same exercise on the rhythm's page. */
  leavePlay() {
    const { id, step } = this.take;
    this.left = { id, step };
    this.goItem(id);
  }
  abort(message) {
    if (!this.take?.on) return;
    this.openPlay(this.take.id, this.take.step);
    this.take.say(message);
  }
  finish() {
    const { take } = this, r = PR.analyse(take.p, take.exp, take.matcher.extras, take.cyc);
    this.lock.off();
    if (!r.hits) { this.abort(tr('No ha llegado ningún golpe. Prueba las zonas táctiles o las teclas antes de empezar.')); return; }
    this.show({ name: 'result', played: take, r, ...this.progress.record(take, r) }, tr('Resultado'));
  }
  /** The same exercise at another tempo, straight away. */
  replay(id, step, bpm) {
    if (bpm) this.progress.setBpm(id, bpm);
    this.goPlay(id, step, true);
  }

  // ---------- what sounds ----------
  play(o) {
    this.stop();
    this.sound.open();
    this.sound.offs = [];
    this.player = new Player(this.sound, o);
    this.raf = requestAnimationFrame(this.frame);
  }
  stop() {
    cancelAnimationFrame(this.raf);
    this.player?.stop();
    this.player = this.at = null;
  }
  frame = () => {
    this.raf = requestAnimationFrame(this.frame);
    const { player, sound, take } = this;
    sound.sampleClock();
    const t = sound.heard(performance.now()), at = player.at(t);
    if (!sound.steady || !at) return;
    this.at = at;
    if (take?.on && take.follow(t, at, player.cycles)) this.finish();
  };
  /** The item screen's play button. */
  listen(poly) {
    if (this.player) { this.stop(); return; }
    this.play({ poly, bpm: () => this.progress.bpmOf(poly.id), vol: (l) => (!this.mute[l] ? 0 : l === this.lead ? 1.1 : 0.55), sub: () => this.mute.S });
  }
  setBpm(bpm) {
    this.progress.setBpm(this.id, bpm);
    if (!this.take?.on) this.player?.retempo();
  }

  // ---------- input ----------
  // lane: L, R or F, or null for "any". perf: event time on the performance.now() clock.
  hit(lane, perf, input) {
    if (this.calib) this.calibTap(perf, input);
    else this.take?.hit(lane, perf || performance.now(), input);
  }
  // Below the split (middle C at first) is the left hand, from it up the right; sustain pedal is the foot.
  onMidi({ data: [status, d1, d2], timeStamp }) {
    const type = status & 0xf0;
    if (type === 0x90 && d2 > 0) {
      const { settings } = this.progress;
      if (this.askSplit) { this.askSplit = false; settings.split = d1; this.progress.save(); return; }
      this.hit(d1 < settings.split ? 'L' : 'R', timeStamp, 'midi');
    } else if (type === 0xb0 && d1 === 64) {
      const down = d2 >= 64;
      if (down && !this.pedal) this.hit('F', timeStamp, 'midi');
      this.pedal = down;
    }
  }
  onvisibilitychange = () => {
    if (!document.hidden) return;
    this.endCalib(true);
    if (this.take?.on) this.abort(tr('La toma se ha parado al cambiar de ventana.'));
    else this.stop();
  };

  // ---------- delay of the headphones or the screen ----------
  calibrate() {
    this.endCalib(true);
    this.calib = { errs: {} };
    this.latMessage = tr('Toca a la vez que cada clic.');
    this.play({ poly: PR.parse('1:1'), bpm: () => 80, vol: (l) => (l === 'R' ? 1 : 0), cycles: CAL_N });
    this.calibTimer = setTimeout(() => this.endCalib(), 250 + CAL_N * 750 + 400);
  }
  calibTap(perf, input) {
    const t = this.sound.heard(perf || performance.now());
    if (Number.isNaN(t)) return;
    const off = (this.player?.cycles ?? []).map((c) => t - c.start).reduce((a, b) => (a === null || Math.abs(b) < Math.abs(a) ? b : a), null);
    if (off !== null) (this.calib.errs[input] ??= []).push(off * 1000);
  }
  endCalib(cancel = false) {
    if (!this.calib) return;
    const [input, errs] = Object.entries(this.calib.errs).sort((a, b) => b[1].length - a[1].length)[0] || [null, []];
    this.calib = null;
    clearTimeout(this.calibTimer);
    this.stop();
    const x = errs.slice(3);
    this.latMessage = cancel ? ''
      : x.length < 6 ? tr('Han llegado pocos golpes. Prueba otra vez y toca en todos los clics.')
      : sd(x) > 60 ? tr('Los golpes han salido demasiado irregulares para fiarse. Prueba otra vez.') : '';
    if (!cancel && !this.latMessage) this.progress.setLat({ [input]: Math.round(median(x)) });
  }
}
