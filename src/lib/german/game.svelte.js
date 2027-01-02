import KV from '#lib/kv.js';
import { dayKey } from '#lib/dates.js';
import { burst, reducedMotion } from './effects.js';
import { createMastery, MAX_M, NEW_CAP } from './mastery.js';
import { createLevels, liveStreak, rollDay, touchStreak } from './progress.js';
import { createSound } from './sound.js';
import { b } from '#lib/rich.js';

export const ROUND_LEN = 12;
export const DAILY_GOAL = 100;
export const BLITZ_SECS = 60;

export const comboMult = (c) => (c >= 10 ? 4 : c >= 6 ? 3 : c >= 3 ? 2 : 1);
export const isTimed = (mode) => mode === "blitz" || mode === "survival";

/** Cómo se llama cada modo en la dirección: /aleman/verbos/#/blitz. */
const SLUG = { train: "training", blitz: "blitz", survival: "ueberleben", review: "repaso", perf: "perfekt", raster: "raster", fam: "familie" };

const TEXTS = {
  level: "Nivel",
  routeEnd: "fin de ruta",
  routeEndResult: "Fin de ruta",
  here: (L) => ["Estás en ", b(L.stop), ". Faltan ", b(L.need - L.into), " XP para ", b(L.next), "."],
  arrived: (L, xp) => ["Has llegado a ", b(L.stop), ". Ruta completa con ", b(xp), " XP."],
  hits: "aciertos",
  question: "pregunta",
  blitzGood: "Blitzschnell!",
  gameOver: "Game over",
  flawless: "Fehlerfrei!",
  flawlessSub: "Ni un fallo. Las cartas suben de nivel.",
  retried: "Los fallos volvieron a salir hasta dos veces.",
};

/** Una ronda en marcha. */
class Round {
  done = $state(0);
  correct = $state(0);
  wrong = $state(0);
  score = $state(0);
  xp = $state(0);
  combo = $state(0);
  bestCombo = $state(0);
  lives = $state(3);
  queue = $state.raw([]);      // cartas que faltan, en las rondas de cartas fijas
  mistakes = $state.raw([]);
  newAch = $state.raw([]);
  over = $state(false);
  left = $state(0);            // segundos que le quedan al Blitz
  recent = [];                 // cartas que acaban de salir
  fresh = 0;                   // cartas nuevas que han salido
  constructor(init) { Object.assign(this, init); }
}

/** La pregunta viva. Cada juego le añade lo suyo. */
export class Question {
  answered = $state(false);
  left = $state(0);            // segundos que le quedan en Überleben
  feedback = $state.raw(null); // { class, title, points, … } cuando se ha corregido
  constructor(init) { Object.assign(this, init); this.left = this.limit; }
}

/**
 * La base de los cuatro juegos de alemán: progreso guardado (`S`), niveles por una ruta, racha, objetivo
 * diario, logros, rondas (`R`) con reloj, vidas y combos, la pregunta viva (`Q`) y la pantalla de
 * resultado. Los componentes de ./components pintan este estado; aquí no se toca la página.
 *
 * Cada juego es una subclase que recibe sus datos en `spec`:
 * - Guardado: storeKey, counters (contadores propios), prefs (preferencias; `choice` es la del selector de
 *   la portada), migrate?(s, defaults).
 * - Ruta: stops, levelNeed(n), levelToast(L), levelConfetti?, stopClass?(n, L).
 * - Aspecto y textos: colors (confeti), plainIcons?, life? (dibujo de una vida), sound (ver createSound),
 *   texts (ver TEXTS), modeLabel, greeting, resetText.
 * - Reglas: cards (ver createMastery), survival {start, min, step} en segundos, blitzGood (aciertos
 *   para felicitar), recentLen (cartas que tardan en repetirse), achievements(g).
 * y define startRound(mode, cartas?, table?), ask(carta), timeout(), skip(), hint(), key(e) y spoken().
 */
export class Game {
  screen = $state("home");
  S = $state({});
  R = $state.raw(null);
  Q = $state.raw(null);
  result = $state.raw(null);
  toasts = $state.raw([]);
  floats = $state.raw([]);
  mood = $state.raw([]);       // clases del cartel tras responder: good, bad
  shakes = $state(0);          // cada cambio relanza la animación del cartel
  now = $state(0);             // se actualiza cuando hay que volver a mirar la hora
  canvas = null;               // lienzo del confeti
  nextButton = null;           // «Weiter», para darle el foco
  timer = null;
  advanceId = null;
  resultAt = 0;
  effectId = 0;
  nav = { enter() {}, leave() {} };        // la dirección de la ronda (ver #lib/screen-route.js)

  constructor(spec) {
    this.spec = spec;
    this.texts = { ...TEXTS, ...spec.texts };
    this.levelOf = createLevels(spec.stops, spec.levelNeed);
    Object.assign(this, createMastery({
      store: () => this.S.mastery,
      onLevel: (...change) => this.tally(...change),
      onMiss: (...miss) => this.strike(...miss),
      ...spec.cards,
    }));
    this.S = this.defaults();
    this.achievements = spec.achievements(this);
  }

  level = $derived(this.levelOf(this.S.xp));
  streak = $derived((this.now, liveStreak(this.S)));
  playedToday = $derived((this.now, this.S.lastDay === dayKey()));
  todayXp = $derived((this.now, this.S.todayDate === dayKey() ? this.S.todayXp : 0));
  mult = $derived(this.R ? comboMult(this.R.combo) : 1);
  dead = $derived(this.R?.mode === "survival" && this.R.lives <= 0);
  /** { done, total } de subidas de hoy entre las cartas de la ronda (ver dayInfo); null fuera de ronda. */
  day = $derived.by(() => {
    if (!this.R?.pool) return null;
    const raised = this.S.up?.d === dayKey() ? this.S.up.k : {};
    return this.dayInfo(this.R.pool, this.spec.modes?.[this.R.mode]?.cap || MAX_M, raised);
  });

  /** true solo la primera vez del día que se completa la barra: la fiesta no se repite. */
  firstFull() {
    if (!this.S.up || this.S.up.full) return false;
    this.S.up.full = true;
    this.save();
    return true;
  }

  /** Las cartas de hoy en `S.up` (ver dayInfo). */
  today() {
    const d = dayKey();
    if (this.S.up?.d !== d) this.S.up = { d, k: {} };
    return this.S.up.k;
  }
  /** Apunta las cartas que han subido hoy; si una baja, deja de contar. La fallada sigue fallada. */
  tally(key, from, to, fresh) {
    const k = this.today();
    if (k[key] < 0) return;
    if (to > from) k[key] ||= fresh ? 1 : 0;
    else delete k[key];
  }
  /** Un fallo: la carta ya no cuenta como subida posible de hoy. */
  strike(key, fresh) {
    const k = this.today();
    k[key] = fresh || k[key] === 1 || k[key] === -2 ? -2 : -1;
  }
  /** Quita el fallo de hoy (al instadominar), recordando si la carta era nueva. */
  forgive(key) {
    const k = this.today();
    if (k[key] === -2) k[key] = 1;
    else if (k[key] === -1) delete k[key];
  }

  // ---------------------------------------------------------------- estado persistente
  defaults() {
    const { counters, prefs } = this.spec;
    return {
      xp: 0, mastery: {}, ach: {}, streak: 0, lastDay: null, todayDate: null, todayXp: 0, up: null,
      best: { blitz: 0, survival: 0 }, ...structuredClone(counters), sound: true, voice: true, ...prefs,
    };
  }
  load() {
    try {
      const raw = KV.getItem(this.spec.storeKey);
      if (raw) {
        const s = Object.assign(this.defaults(), JSON.parse(raw));
        s.best = Object.assign(this.defaults().best, s.best);
        this.spec.migrate?.(s, this.defaults());
        return s;
      }
    } catch (e) { /* almacenamiento no disponible */ }
    return this.defaults();
  }
  save() {
    try { KV.setItem(this.spec.storeKey, JSON.stringify(this.S)); } catch (e) { /* ignorar */ }
  }

  /** Arranca con lo guardado. Devuelve cómo pararlo al salir de la página. */
  start() {
    this.S = this.load();
    Object.assign(this, createSound(() => this.S, this.spec.sound));
    rollDay(this.S);
    this.now = Date.now();
    return () => { this.stopClock(); this.closeSound(); };
  }

  show(screen) {
    this.screen = screen;
    this.now = Date.now();
    window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------- efectos
  toast(title, sub, icon = "★") {
    const id = ++this.effectId;
    this.toasts = [...this.toasts, { id, title, sub, icon }];
    setTimeout(() => { this.toasts = this.toasts.filter((t) => t.id !== id); }, 3700);
  }
  floatText(text, big = false) {
    if (!reducedMotion()) this.floats = [...this.floats, { id: ++this.effectId, text, big }];
  }
  endFloat(id) { this.floats = this.floats.filter((f) => f.id !== id); }
  confetti(amount) { if (this.canvas) burst(this.canvas, this.spec.colors, amount); }
  /** El cartel se anima: "good" o "bad". */
  shake(kind) {
    this.mood = [...this.mood.filter((k) => k !== kind), kind];
    this.shakes++;
  }

  // ---------------------------------------------------------------- logros y XP
  checkAchievements(end = false) {
    const { S, R } = this;
    for (const a of this.achievements) {
      if (S.ach[a.id]) continue;
      let ok = false;
      try { ok = a.test(R, end); } catch (e) { ok = false; }
      if (ok) {
        S.ach[a.id] = dayKey();
        if (R) R.newAch = [...R.newAch, a];
        this.toast(a.name, a.desc, a.icon);
        this.SFX.ach();
      }
    }
  }
  addXp(pts) {
    if (pts <= 0) return;
    const { S, R } = this;
    rollDay(S);
    const before = this.level.lvl;
    const goalBefore = S.todayXp >= DAILY_GOAL;
    S.xp += pts;
    S.todayXp += pts;
    touchStreak(S);
    if (R) R.xp += pts;
    const after = this.level;
    if (after.lvl > before) {
      this.toast(...this.spec.levelToast(after));
      this.SFX.level();
      this.confetti(this.spec.levelConfetti);
    }
    if (!goalBefore && S.todayXp >= DAILY_GOAL && S.ach.goal) {
      this.toast("Objetivo diario cumplido", `${DAILY_GOAL} XP hoy. La racha sigue viva.`, "✓");
    }
    this.now = Date.now();
  }

  // ---------------------------------------------------------------- ronda
  stopClock() {
    clearInterval(this.timer);
    clearTimeout(this.advanceId);
  }
  /** Modos con su propio reloj (Raster). */
  ownClock() { return false; }
  updateOwnClock() {}

  /** Empieza una ronda. `extra`: campos propios del juego (`queue` para las rondas con cartas fijas). */
  begin(mode, extra) {
    this.R = new Round({
      mode,
      startLvl: this.level.lvl,
      deadline: mode === "blitz" ? performance.now() + BLITZ_SECS * 1000 : 0,
      qLimit: this.spec.survival.start,
      ...extra,
    });
    this.nav.enter(extra?.table ? `${SLUG[mode]}/${extra.table}` : SLUG[mode]);
    this.show("play");
    clearInterval(this.timer);
    if (isTimed(mode) || this.ownClock(mode)) this.timer = setInterval(() => this.tick(), 100);
    this.nextQuestion();
  }

  nextQuestion() {
    clearTimeout(this.advanceId);
    const { R } = this;
    if (!R || R.over) return;
    let card;
    if (isTimed(R.mode)) {
      // Una nueva como mucho cada tres preguntas, y no más de NEW_CAP por partida.
      const newLeft = R.fresh < NEW_CAP && R.done % 3 === 2 ? 1 : 0;
      // si lo único que toca repasar acaba de salir, se repite
      card = this.pickCards(R.pool, 1, R.recent, newLeft)[0] ?? this.pickCards(R.pool, 1, [], newLeft)[0];
      if (!this.state(card)) R.fresh++;
      R.recent.push(this.spec.cards.item(card));
      if (R.recent.length > this.spec.recentLen) R.recent.shift();
    } else {
      [card, ...R.queue] = R.queue;
      if (!card) return this.endRound();
    }
    this.mood = [];
    this.ask(card);
    this.updateClock();
  }

  goOn() { if (!this.R) return; if (this.R.over) return this.endRound(); this.nextQuestion(); }
  advance(ms) { this.advanceId = setTimeout(() => this.nextQuestion(), ms); }

  /** Apunta un acierto en el combo y devuelve el multiplicador que toca. */
  countHit() {
    const { R } = this;
    R.combo++;
    R.bestCombo = Math.max(R.bestCombo, R.combo);
    R.correct++;
    return comboMult(R.combo);
  }
  /** Apunta un fallo; en las rondas con cartas fijas la carta vuelve a salir hasta dos veces. */
  countMiss(mistake, card, again) {
    const { R } = this;
    R.combo = 0;
    R.wrong++;
    R.mistakes = [...R.mistakes, mistake];
    if (R.mode === "survival") R.lives--;
    if (again && card.retries < 2) {
      R.queue = R.queue.toSpliced(Math.min(3, R.queue.length), 0, { ...card, retries: card.retries + 1 });
    }
  }
  addPoints(pts) {
    this.R.done++;
    this.R.score += pts;
    this.addXp(pts);
  }
  /** Puntos que suben y, si el combo cambia de multiplicador, su fiesta. */
  celebrate(pts, prevMult) {
    this.floatText(`+${pts}`);
    const { mult } = this;
    if (mult > prevMult) {
      setTimeout(() => { this.floatText(`×${mult}`, true); this.SFX.mult(); }, 220);
      if (mult === 4) this.confetti(60);
    }
  }
  /** Cierra la respuesta: logros, guardado y marcador. */
  settle() {
    this.checkAchievements(false);
    this.save();
    this.updateClock();
    if (this.dead) {
      this.R.over = true;
      clearInterval(this.timer);
    }
  }
  speedUp() {
    const { min, step } = this.spec.survival;
    this.R.qLimit = Math.max(min, this.R.qLimit - step);
  }

  updateClock(left) {
    const { R } = this;
    if (!R) return;
    if (R.mode === "blitz") R.left = left ?? Math.max(0, R.deadline - performance.now()) / 1000;
    else if (this.ownClock(R.mode)) this.updateOwnClock();
  }
  tick() {
    const { R, Q } = this;
    if (!R || R.over) return;
    const now = performance.now();
    if (R.mode === "blitz") {
      const left = Math.max(0, R.deadline - now) / 1000;
      if (left <= 0) { R.over = true; this.stopClock(); setTimeout(() => this.endRound(), 400); }
      this.updateClock(left);
    } else if (R.mode === "survival" && Q && !Q.answered) {
      const left = Math.max(0, Q.limit - (now - Q.start) / 1000);
      if (left <= 0) this.timeout();
      else {
        if (left <= 3 && Math.ceil(left) !== Q.lastTick) { Q.lastTick = Math.ceil(left); this.SFX.tick(); }
        Q.left = left;
      }
    } else this.updateClock();
  }

  // ---------------------------------------------------------------- resultado
  /** Cierra la ronda en los modos con récord propio; true si lo hay. */
  finish() { return false; }
  headline() { return null; }
  modeDetail() { return ""; }

  endRound() {
    this.stopClock();
    const { S, R, spec } = this;
    if (!R) return;
    R.over = true;
    let record = false;
    if (isTimed(R.mode) && R.correct > S.best[R.mode]) { S.best[R.mode] = R.correct; record = true; }
    if (this.finish()) record = true;
    this.checkAchievements(true);
    this.save();
    KV?.flush();

    const total = R.correct + R.wrong;
    const [title, sub] = this.headlineOf(record, total ? R.correct / total : 0);
    // fallos únicos por carta
    const seen = new Set();
    const mistakes = R.mistakes.filter(({ card }) => { const k = spec.cards.key(card); if (seen.has(k)) return false; seen.add(k); return true; });
    this.result = {
      R, title, sub, total, mistakes,
      mode: spec.modeLabel[R.mode] + this.modeDetail(),
      level: this.level,
      arrived: this.level.lvl > R.startLvl,
      reviewCards: mistakes.map((m) => m.card),
    };
    this.show("result");
    this.resultAt = performance.now();
    this.SFX.end();
    const perfect = !isTimed(R.mode) && R.mode !== "review" && R.wrong === 0 && R.correct > 0;
    if (record || perfect) setTimeout(() => this.confetti(), 300);
  }

  headlineOf(record, acc) {
    const { S, R, texts } = this;
    const best = record ? "" : ` Récord: ${S.best[R.mode]}.`;
    if (R.mode === "blitz") return [
      record ? "Neuer Rekord!" : R.correct >= this.spec.blitzGood ? texts.blitzGood : "Zeit um!",
      `${R.correct} ${texts.hits} en ${BLITZ_SECS} segundos.` + best,
    ];
    if (R.mode === "survival") return [
      record ? "Neuer Rekord!" : R.correct >= 10 ? "Stark!" : texts.gameOver,
      `Has aguantado ${R.correct} ${texts.question}${R.correct === 1 ? "" : "s"}.` + best,
    ];
    return this.headline(record) || [
      R.wrong === 0 ? texts.flawless : acc >= 0.85 ? "Ausgezeichnet!" : acc >= 0.65 ? "Gut gemacht!" : acc >= 0.45 ? "Weiter so" : "Noch einmal",
      R.wrong === 0 ? texts.flawlessSub : `${texts.retried} Precisión ${Math.round(acc * 100)} %.`,
    ];
  }

  // ---------------------------------------------------------------- botones
  quitRound() {
    this.stopClock();
    const { R } = this;
    if (R && R.done > 0 && !R.over) {
      // lo ganado ya está guardado; los récords solo cuentan si terminas
      this.checkAchievements(false);
      this.save();
    }
    this.R = null;
    this.Q = null;
    this.hush();
    this.show("home");
    this.nav.leave();
  }
  home() { this.quitRound(); }
  /** ¿Se puede entrar en una ronda de `mode` desde la dirección? `table`: su segundo tramo, si el modo lo lleva. */
  hasTable(mode, table) { return table === undefined; }
  /** Abre la ronda que dice la dirección. El repaso no se puede: son los fallos de la ronda anterior. */
  openRound(id) {
    const [name, table] = id.split("/");
    const mode = Object.keys(SLUG).find((m) => SLUG[m] === name);
    if (!mode || mode === "review" || !(mode in this.spec.modeLabel) || !this.hasTable(mode, table)) return false;
    this.startRound(mode, null, table);
    return true;
  }
  again() { this.startRound(this.R && this.R.mode !== "review" ? this.R.mode : "train", null, this.R?.table); }
  review() { if (this.R) this.startRound("review", this.result.reviewCards); }
  giveUp() { if (this.Q && !this.Q.answered) this.skip(); }
  listen() { if (this.Q) this.speak(this.spoken(), true); }

  setChoice(value) {
    this.S[this.spec.choice] = value;
    this.save();
    this.now = Date.now();
  }
  toggleSound() { this.S.sound = !this.S.sound; this.save(); if (this.S.sound) this.SFX.good(0); }
  toggleVoice() {
    this.S.voice = !this.S.voice;
    this.save();
    if (this.S.voice) this.speak(this.spec.greeting);
    else this.hush();
  }
  reset() {
    const { resetText, choice } = this.spec;
    if (!confirm(resetText)) return;
    const { sound, voice, [choice]: chosen } = this.S;
    this.S = Object.assign(this.defaults(), { sound, voice, [choice]: chosen });
    this.save();
    this.now = Date.now();
  }

  onkeydown = (e) => {
    // Enter en el resultado = otra ronda (con un margen para que el Enter de la última respuesta no la salte).
    if (this.screen === "result") {
      if (e.key === "Escape") { this.home(); return; }
      if (e.key === "Enter" && !e.repeat && !e.target.closest?.("button, a") && performance.now() - this.resultAt > 600) {
        e.preventDefault();
        this.again();
      }
      return;
    }
    if (this.Q && this.R && this.screen === "play") this.key(e);
  };
}

/** Los logros de constancia, iguales en todos los juegos. */
export const habitAchievements = (g) => [
  { id: "goal", icon: "✓", name: "Tagesziel", desc: `Gana ${DAILY_GOAL} XP en un día.`, test: () => g.S.todayXp >= DAILY_GOAL },
  { id: "streak3", icon: "3", name: "Dranbleiben", desc: "Racha de 3 días.", test: () => liveStreak(g.S) >= 3 },
  { id: "streak7", icon: "7", name: "Eine Woche", desc: "Racha de 7 días.", test: () => liveStreak(g.S) >= 7 },
];
/** Un logro por aciertos seguidos o por aciertos en un modo, y el de Training sin fallos. */
export const comboAch = (n, name, desc = `${n} aciertos seguidos.`) => ({ id: "combo" + n, icon: String(n), name, desc, test: (r) => r && r.bestCombo >= n });
export const modeAch = (mode, id, n, icon, name, desc) => ({ id: id + n, icon, name, desc, test: (r) => r && r.mode === mode && r.correct >= n });
export const firstAch = (name, desc = "Tu primer acierto.") => ({ id: "first", icon: "1", name, desc, test: (r) => r && r.correct >= 1 });
export const flawlessAch = (name) => ({ id: "flawless", icon: "0", name, desc: "Training de 12 sin un solo fallo.", test: (r, end) => end && r.mode === "train" && r.wrong === 0 && r.correct >= ROUND_LEN });
