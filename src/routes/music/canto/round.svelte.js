import { mean } from '#lib/math.js';
import { pick } from '#lib/random.js';
import { EXERCISES, GUIDE, GUIDE_TOTAL, HOLDS, REST, glideAt, glideTotal, makePrompt, randomKey } from './exercises.js';
import { Stage } from './stage.svelte.js';
import { JUST, cadence, pc, signed, toneOf } from './theory.js';
import { GAP, Stretch } from './voice.js';
import { tr } from './i18n.js';

const TIMEOUT = 10;      // seconds looking for a note
const MAX_NOTE = 3;      // a held note is measured up to this long

/** A round of exercises. */
export class Round extends Stage {
  prompt = $state.raw(null);         // the exercise being sung; null while resting
  ti = $state(0);                    // which of its notes
  results = $state.raw([]);          // of the notes already sung
  items = [];                        // those that count, of the whole round
  prompts = 0;
  extra = 0;                         // warm-ups that don't count towards the length
  warmups = 0;
  used = new Set();
  key = null;
  drifts = [];                       // of each scale, last tonic minus the first

  /** onfinish(): nothing left to sing. */
  constructor(app, onfinish) {
    super(app, false);
    const { history, stats } = app.store;
    Object.assign(this, { onfinish, stats, t0: this.sound.now });
    this.guided = this.settings.mode === 'guided';
    this.blindAuto = history.length >= 3;
    if (this.settings.tonal) this.key = randomKey(this.settings);
  }

  // ---------- one exercise after another ----------
  get block() {
    let e = this.sound.now - this.t0;
    for (const b of GUIDE) { if (e < b.sec) return b; e -= b.sec; }
    // The cool-down always happens, even if the eco ran past the ten minutes.
    return this.cooled ? null : GUIDE[GUIDE.length - 1];
  }
  /** The last stretch of a guided round, cool-down included: better not cut. */
  get closing() { return this.guided && !this.paused && GUIDE_TOTAL - (this.sound.now - this.t0) < 90; }
  next() {
    this.halt();
    this.resting = false;
    const s = this.settings;
    let ex, block = null;
    if (this.guided) {
      ({ block } = this);
      if (!block) { this.onfinish(); return; }
      if (block.cool) this.cooled = true;
      if (block !== this.current) {
        const first = !this.current;
        this.current = block;
        if (block.newKey && s.tonal) { this.key = randomKey(s); this.keySet = false; }
        if (!first) { this.rest(block); return; }
      }
      ex = pick(block.ex);
    } else {
      if (this.prompts - this.extra >= s.len) { this.onfinish(); return; }
      // Without the warm-up ticked, a round still opens with one easy siren in the middle.
      if (this.prompts === 0 && !s.ex.includes('calent')) { ex = 'calent'; this.extra++; } else ex = pick(s.ex);
    }
    const p = makePrompt(ex, this);
    if (block?.blind) p.blind = true;
    if (block && !block.drone) p.drone = false;
    if (s.blind === 'on' || (s.blind === 'auto' && this.blindAuto)) p.blind = p.blind || p.ex !== 'calent';
    p.droneOn = !!(p.drone && s.phones && s.drone && p.key);
    // The first prompt in the round's key starts with a cadence that sets the key.
    if (p.usesKey && s.tonal && this.key && !this.keySet) {
      this.keySet = true;
      p.ref = [...cadence(this.key), ...p.ref.map((e) => ({ ...e, at: e.at + 3.6 }))];
    }
    this.used.add(p.ex);
    this.prompts++;
    if (block) {
      const left = Math.max(0, GUIDE_TOTAL - (this.sound.now - this.t0));
      this.eyebrow = tr('Sesión guiada · {name} · quedan {a}:{b}', { name: block.name, a: Math.floor(left / 60), b: String(Math.floor(left % 60)).padStart(2, '0') });
    } else {
      const n = this.prompts - this.extra;
      this.eyebrow = n > 0 ? tr('{a} · {n} de {len}', { a: EXERCISES[p.ex], n, len: s.len }) : tr('Antes de empezar · calentamiento');
    }
    this.title = p.title;
    this.sub = p.sub + (p.blind ? tr(' · a ciegas: la línea sale al terminar') : '') + (p.droneOn ? tr(' · con dron') : '');
    this.prompt = p;
    this.results = [];
    this.play();
  }
  /** A short rest between blocks, not taken from the next one. */
  rest(block) {
    this.prompt = null;
    this.resting = true;
    this.t0 += REST;
    this.title = tr('Pausa');
    this.sub = tr('Traga, respira y bebe un sorbo de agua. Después: {a}.', { a: block.name.toLowerCase() });
    this.status('');
    this.trace.draw(null);
    this.timer = setTimeout(() => this.next(), REST * 1000);
  }
  // What the interrupted exercise had recorded goes; it starts over.
  undo() {
    this.items = this.items.filter((i) => !this.results.includes(i));
    this.results = [];
    this.ti = 0;
  }
  onpause() { this.undo(); }
  onresume(away) {
    // Guided time doesn't run while paused (the audio clock may or may not have stopped).
    this.t0 += away;
    if (this.prompt) this.play(); else this.next();
  }
  /** «Otra vez». */
  replay() { if (this.paused) this.resume(); else if (this.prompt) this.play(); }
  skip() {
    if (this.paused) { this.resume(); return; }
    const p = this.prompt;
    this.halt();
    this.veiled = false;
    if (p && !p.noRecord) {
      for (const tg of p.targets.slice(this.ti)) this.items.push({ k: tg.k, h: 0, f: 0, c: null, r: null, j: 0, sd: null, st: null, dr: null, sc: 0, vib: null, oc: 0, wn: null, target: tg.m });
    }
    this.next();
  }

  /** The reference sounds, from the start of the exercise. */
  play() {
    const p = this.prompt;
    this.halt();
    this.undo();
    this.octave = null;              // the singer's, against the written one, once it's known
    this.trace.clear();
    this.blind = !!p.blind;
    if (p.blind) this.heard = null;
    this.trace.draw(null);
    if (!p.ref.length) { this.listen(); return; }
    this.status(tr('Escucha…'));
    const wait = Math.max(0, (this.sound.play(p.ref) + 0.15 - this.sound.now) * 1000);
    this.timer = setTimeout(() => {
      if (!p.delay) { this.listen(); return; }
      this.status(tr('Guárdala… {delay} s', { delay: p.delay }));
      this.timer = setTimeout(() => this.listen(), p.delay * 1000);
    }, wait);
  }
  listen() {
    const p = this.prompt, { sound, mic } = this;
    // The drone comes in half a second early: the mic hears whether it leaks before anyone sings.
    if (p.droneOn && !sound.drone) {
      mic.leak = false;
      sound.startDrone(p.key.tonic);
      this.status(tr('Escucha el dron…'));
      this.timer = setTimeout(() => this.listen(), 550);
      return;
    }
    const t = sound.now;
    // since: when the current note was asked for; came: when the voice came in.
    Object.assign(this, { began: t, since: t, came: null, last: -1, stretch: null, before: null, wrong: [], inside: 0, sung: 0 });
    // Where the answer isn't the note just heard, the band stays hidden until the first try is
    // judged: otherwise it's found with the eyes, sliding into the band.
    this.veiled = !p.blind && ['grados', 'int', 'memoria', 'arm'].includes(p.ex);
    if (p.glide) { this.status(tr('Sigue la línea')); mic.onframe = this.glide; return; }
    this.ask();
    mic.onframe = this.frame;
  }
  get target() { return this.prompt.targets[this.ti]; }
  ask() {
    const { prompt: p, target: tg, ti } = this;
    this.status(p.targets.length < 2 ? tr('Canta') : p.ex === 'eco' ? tr('Canta la nota {a} de {length}', { a: ti + 1, length: p.targets.length }) : p.ex === 'int' ? (ti === 0 ? tr('Canta {label}', { label: tg.label }) : tr('Ahora salta')) : tr('Canta el {label}', { label: tg.label }));
  }

  // ---------- the voice ----------
  // Which octave the singer is in: free on the first target if anyOct, then fixed for the prompt,
  // so a 4th down can't pass for a 5th up.
  octaveOf(m) {
    if (this.octave != null) return this.octave;
    return this.ti === 0 && this.prompt.anyOct ? Math.round((m - this.target.m) / 12) : 0;
  }
  frame = (t, m) => {
    const p = this.prompt, tg = this.target;
    // The octave the next frame should be in, once it's known (the first note may be in any octave).
    this.mic.hint = this.ti === 0 && p.anyOct && this.octave == null ? null : tg.m + 12 * (this.octave || 0);
    if (m === undefined) { this.trace.push(t, null, tg.m); this.trace.live(tg.m, t); return; }
    if (t - this.since > TIMEOUT && this.stretch?.judged !== 'hit') { this.close(null, t); return; }
    if (m == null) {
      this.heard = null;
      this.trace.push(t, null, tg.m);
      this.trace.live(tg.m, t);
      if (this.stretch && t - this.last > GAP) this.endStretch(t);
      if (t - this.last > 0.3) this.came = null;
      return;
    }
    this.last = t;
    this.came ??= t;
    if (this.stretch && !this.stretch.follow(t, m)) {
      this.endStretch(t);
      if (this.mic.onframe !== this.frame) return; // that was the last note
    }
    if (!this.stretch) { this.stretch = new Stretch(t); this.stretch.push(t, m); }
    const now = this.target;
    this.trace.push(t, m - 12 * this.octaveOf(m), now.m);
    this.trace.live(now.m, t);
    if (!p.blind && !this.veiled) this.heard = { m };
    this.judge(this.stretch, t);
  };
  judge(st, t) {
    const { prompt: p, target: tg } = this, held = t - st.t0;
    if (st.judged === 'hit' && !st.final && held >= MAX_NOTE) { this.settle(st, t); return; }
    if (st.judged || held < (HOLDS[this.settings.hold] || HOLDS[0.8])[p.seq ? 1 : 0]) return;
    const centre = st.centre(t), oct = this.octaveOf(centre), d = centre - tg.m - 12 * oct;
    if (Math.abs(d) <= 0.5) {
      st.judged = 'hit';
      st.oct = oct;
      this.octave ??= oct;
      if (p.targets.length < 2 || p.blind) this.status(p.blind ? tr('Hecho: sostén o para') : tr('Bien: sostén o para'));
    } else {
      st.judged = 'wrong';
      const sung = Math.round(centre), low = d < 0;
      this.wrong.push({ c: d * 100, sung });
      // The direction to go, not just a note name. Between 50 and 70 cents it's out of tune, not
      // another note.
      const dir = low ? tr('Te quedas bajo: sube') : tr('Te pasas: baja');
      const what = Math.abs(d) < 0.7 ? tr('{a}, casi. {b} un poco.', { a: low ? tr('Muy baja') : tr('Muy alta'), b: low ? tr('Sube') : tr('Baja') }) : p.blind ? `${dir}.` : tr('{dir} (eso es {a}).', { dir, a: this.noteName(sung) });
      this.status(what + (this.wrong.length >= 2 ? tr(' Si dudas, pulsa «Otra vez» y escúchala.') : ''), true);
    }
    this.veiled = false;
  }
  endStretch(t) {
    const st = this.stretch;
    this.stretch = null;
    if (st.judged === 'hit' && !st.final) { this.settle(st, t); return; }
    // An unjudged stretch just before the next one may be the slide into it.
    this.before = st.judged ? null : st.end;
  }
  /** The note is over: measures it. */
  settle(st, t) {
    st.final = true;
    const { centre, from, ...m } = st.measure(this.before);
    this.before = null;
    this.close({
      ...m, oct: st.oct,
      c: (centre - this.target.m - 12 * st.oct) * 100,
      // From when the voice started on this note: the later of the voice coming in and the target coming up.
      st: Math.max(0, from - Math.max(this.since, this.came == null ? st.t0 : Math.min(this.came, st.t0))),
    }, t);
  }

  /** On to the next note. res: how this one went, or null if it never came. */
  close(res, t) {
    const { prompt: p, target: tg, ti, results, wrong: [first] } = this;
    const cEt = res ? res.c : first ? first.c : null;
    // What the finding groups use: the sung interval for intervals, the degree against the first
    // sung tonic in scales, the plain error elsewhere. Always from the tempered values.
    let r = res ? cEt : null;
    if (res && ((p.ex === 'int' && ti === 1) || p.rel)) r = ti > 0 && results[0].h ? cEt - results[0].cEt : null;
    // Over the drone, a just interval counts as in tune too: whichever is closer, for c and r apart.
    let c = cEt, j = 0;
    if (res && p.droneOn) {
      const just = JUST[pc(tg.m - p.key.tonic)];
      if (Math.abs(c - just) < Math.abs(c) - 3) { c -= just; j = 1; }
      if (r != null && Math.abs(r - just) < Math.abs(r) - 3) r -= just;
    }
    const item = {
      k: tg.k, h: res ? 1 : 0, f: res && !first ? 1 : 0, c, cEt, r, j,
      sd: res ? res.sd : null, st: res ? res.st : null, dr: res ? res.drift : null,
      sc: res && res.scoop ? 1 : 0, vib: res ? res.vib : null, oc: res ? res.oct : 0,
      wn: first ? first.sung : null, target: tg.m,
    };
    this.results = [...results, item];
    if (!p.noRecord) this.items.push(item);
    this.ti++;
    this.wrong = [];
    if (!res) this.stretch = null;
    if (this.ti >= p.targets.length) { this.end(t); return; }
    this.since = t;
    if (!res) {
      // A miss mid-exercise: give the right note so the rest can go on.
      this.status(tr('Era {a}; sigue.', { a: this.noteName(tg.m) }), true);
      this.sound.play([{ m: tg.m, at: 0, dur: 0.6, vel: 0.45 }]);
    } else if (!p.blind) this.status(`${tg.label} ${signed(c)} c`, false, toneOf(c));
    else this.ask();
    if (p.ex === 'int' && !p.blind) {
      // The jump of an interval is found by ear too: hidden again until it's judged.
      this.veiled = true;
      const at = this.ti;
      if (res) setTimeout(() => { if (this.prompt === p && this.ti === at && this.mic.onframe === this.frame) this.ask(); }, 500);
    }
  }
  /** The exercise is over. */
  end(t) {
    const { prompt: p, results, noteName, settings: s } = this;
    this.halt();
    this.veiled = false;
    const last = results[results.length - 1];
    if (p.rel && results.length > 2 && results[0].h && last.h) this.drifts.push(last.c - results[0].c);
    const hits = results.filter((i) => i.h);
    if (p.targets.length === 1) {
      if (last.h) this.status(`${noteName(last.target)} ${signed(last.c)} cents` + (last.f ? '' : tr(' (no a la primera)')), false, toneOf(last.c));
      else this.status(last.wn != null ? tr('Era {a}; cantaste {b}.', { a: noteName(last.target), b: noteName(last.wn) }) : tr('No te oí. Era {a}.', { a: noteName(last.target) }), true);
    } else {
      const m = hits.length ? mean(hits.map((i) => i.c)) : null;
      this.status(tr('{length} de {a}', { length: hits.length, a: results.length }) + (hits.length ? tr(' · media {a} cents', { a: signed(m) }) : ''), false, hits.length ? toneOf(m) : 'lo');
    }
    if (p.blind) { this.blind = false; this.trace.draw({ from: this.began, tEnd: t }); }
    let after = 0;
    if (s.check || p.alwaysCheck || hits.length < results.length) {
      after = (this.sound.play(p.targets.length === 1
        ? [{ m: p.targets[0].m, at: 0.05, dur: 0.9, vel: 0.45, tone: s.tone }]
        : p.targets.map((tg, i) => ({ m: tg.m, at: 0.05 + i * 0.42, dur: 0.38, vel: 0.45 }))) - this.sound.now) * 1000;
    }
    this.timer = setTimeout(() => this.next(), after + (p.blind ? 2600 : 1300));
  }

  /** The siren, scored only as time on the line. */
  glide = (t, m) => {
    const g = this.prompt.glide, dt = t - this.began, line = glideAt(g, dt);
    if (dt > glideTotal(g)) {
      this.mic.onframe = null;
      this.status(this.sung ? tr('Seguiste la línea el {a} % del tiempo.', { a: Math.round((this.inside / this.sung) * 100) }) : tr('No te oí.'), !this.sung);
      this.timer = setTimeout(() => this.next(), 1500);
      return;
    }
    if (m != null && dt > 1) { this.sung++; if (Math.abs(m - line) <= 0.5) this.inside++; }
    this.heard = m == null ? null : { m };
    this.trace.push(t, m ?? null, line);
    this.trace.draw({ range: [g.from - 1.5, g.to + 1.5], win: 8, ahead: 2, tEnd: t, path: (x) => glideAt(g, x - this.began) });
  };
}
