import { Mic } from './mic.svelte.js';
import { Round } from './round.svelte.js';
import { findings, score } from './score.js';
import { Sound } from './sound.js';
import { Store } from './store.svelte.js';
import { Tuner } from './tuner.svelte.js';
import { tr } from './i18n.js';

/** The app: the menu, what is being sung (a round or the free tuner) or the result of the last round. */
export class Singer {
  store = new Store();
  sound = new Sound(() => this.store.settings);
  mic = new Mic(this.sound, () => this.stage?.pause(tr('El micrófono se ha desconectado. Pulsa «Otra vez» para seguir.')));
  stage = $state.raw(null);
  result = $state.raw(null);
  // A second tap while the mic permission is pending must not start a second round.
  starting = false;
  nav = { enter() {}, leave() {} };

  start() {
    this.store.load();
    const forget = this.mic.init();
    return () => { this.stage?.halt(); forget(); this.mic.close(); this.sound.close(); };
  }
  get inMenu() { return !this.stage && !this.result; }
  show({ stage = null, result = null } = {}) {
    this.stage = stage;
    this.result = result;
    window.scrollTo(0, 0);
    if (stage || result) this.nav.enter('practica'); else this.nav.leave();
  }
  menu() { this.show(); }
  /** Out to the menu from anywhere; what has been sung is kept. */
  back = () => { if (this.stage) this.stop(); this.menu(); };

  async listen() {
    if (this.starting) return false;
    this.starting = true;
    try { return await this.mic.start(); } finally { this.starting = false; }
  }
  async sing() {
    if (this.starting || this.store.problems.length) return;
    this.store.save();
    if (!(await this.listen())) { if (!this.inMenu) this.menu(); return; }
    const round = new Round(this, () => this.finish(round));
    this.show({ stage: round });
    round.next();
  }
  async tune() { if (await this.listen()) this.show({ stage: new Tuner(this) }); }
  async test() {
    this.sound.open();
    if (await this.mic.start()) this.mic.idle(() => this.inMenu);
  }
  async chooseMic(id) {
    await this.mic.choose(id);
    if (this.result) return;
    if (this.inMenu) { this.test(); return; }
    const { stage } = this;
    // Mid-exercise, a new mic starts the exercise over.
    if (await this.mic.start() && this.stage === stage && !stage.paused) { if (stage.free) stage.listen(); else stage.replay(); }
  }
  stop() {
    const { stage } = this;
    stage.halt();
    if (stage.items?.length) { this.finish(stage); return; }
    this.mic.stop();
    this.menu();
  }
  finish(round) {
    const { items, drifts, used, t0 } = round, { store } = this;
    round.halt();
    const dur = Math.max(0, Math.round(this.sound.now - t0));
    this.mic.stop();
    if (!items.length) { this.menu(); return; }
    const sc = score(items), whole = (x) => (x == null ? null : Math.round(x));
    store.addRound({
      t: Date.now(), dur,
      ex: [...used].filter((e) => e !== 'calent'),
      n: items.length,
      score: Math.round(sc.all), afin: Math.round(sc.afin), estab: Math.round(sc.estab), entrada: Math.round(sc.entrada),
      first: Math.round(sc.first * 100), bias: Math.round(sc.bias),
      items: items.slice(0, 150).map((i) => ({ k: i.k, c: whole(i.c), r: whole(i.r), f: i.f, h: i.h })),
    });
    // Minutes sung today. Past 20, rest; past 30, «Otra ronda» needs a deliberate click.
    this.show({ result: { items, sc, findings: findings(items, sc, { drifts, noteName: store.noteName }), today: store.today } });
  }

  onkeydown = (e) => {
    // A focused control (the back link, a button, a field) keeps its own Enter and Space.
    if (e.target.closest?.('a, button, select, input, textarea, summary')) return;
    const { stage, result } = this;
    if (stage) {
      if (e.key === 'Escape') this.stop();
      else if (e.key === ' ' || e.key === 'r' || e.key === 'R') { e.preventDefault(); stage.replay(); }
      else if (e.key === 's' || e.key === 'S') stage.skip();
    } else if (e.key === 'Enter' && !this.store.problems.length && !(result?.today >= 30)) { e.preventDefault(); this.sing(); }
    else if (e.key === 'Escape' && result) this.menu();
  };
  // A hidden page (screen lock, another app) pauses the round and lets the mic go; iOS would cut
  // the mic and freeze the audio clock anyway.
  onvisibilitychange = () => {
    if (!document.hidden) return;
    this.stage?.pause(tr('En pausa. Pulsa «Otra vez» para seguir.'));
    this.mic.stop();
  };
}
