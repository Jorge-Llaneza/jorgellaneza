import { b } from '#lib/rich.js';
import { shuffle } from '#lib/random.js';
import { Game, Question, comboMult, ROUND_LEN } from './game.svelte.js';
import { MAX_M, MIN, HOUR, DAY, GAP } from './mastery.js';

/** Con opciones no se pasa de este nivel; luego toca escribir. */
export const MC_CAP = 2;
/** Con menos palabras que puedan subir de nivel, el modo lo avisa. */
const UP_MIN = 3;
/** Preguntas que se responden con un toque; las demás se escriben. */
const TAP = ["mc", "genus"];
const OK_KINDS = ["exact", "typo", "synonym", "noart"];
const PARTIAL_KINDS = ["partial", "wrongart"];
const PARTIAL_PTS = 4;

const TITLES = {
  typo: "Fast!", synonym: "Auch richtig", partial: "Halb richtig", noart: "Ohne Artikel",
  wrongart: "Falscher Artikel", issingular: "Das ist Singular", wrong: "Falsch", skip: "Lösung", timeout: "Zeit um!",
};

function fmtWait(ms) {
  if (ms < HOUR) return `${Math.max(1, Math.ceil(ms / MIN))} min`;
  if (ms < 48 * HOUR) return `${Math.round(ms / HOUR)} h`;
  return `${Math.round(ms / DAY)} días`;
}
/** Aviso cuando un modo apenas puede hacer subir nada (ver upInfo); "" si no hace falta. */
function upWarn(info, pre = "", [one, many] = ["palabra", "palabras"]) {
  if (info.n >= UP_MIN) return "";
  let txt = info.n === 0 ? `Ahora ninguna ${one} puede subir de nivel`
    : `Ahora solo ${info.n === 1 ? `1 ${one} puede` : `${info.n} ${many} pueden`} subir de nivel`;
  if (pre) txt = pre + txt[0].toLowerCase() + txt.slice(1);
  if (info.next < Infinity) txt += `; la próxima, dentro de ${fmtWait(info.next - Date.now())}`;
  return txt + ".";
}

class VocabQuestion extends Question {
  hint = $state(0);               // pistas pedidas
  text = $state("");              // lo escrito
  line = $state.raw(null);        // texto bajo la palabra: pista o aviso; null = el de siempre
  picked = $state.raw(null);      // opción tocada
  ok = $state(null);              // null hasta corregir una respuesta escrita
  insta = $state(false);
  before = $state.raw(null);      // nivel de la carta antes de responder, para animar la barra
  options = $state.raw([]);
  constructor(init) { super(); Object.assign(this, init); this.left = this.limit; }
  get mc() { return this.type === "mc"; }
  get typed() { return !TAP.includes(this.type); }
}

/**
 * Motor de los juegos de vocabulario. Una carta es { i, dir }: la palabra `i` de `words` en un sentido
 * (esde, dees y los propios del juego). La pregunta viva es Q = { card, word, type, hint, answered, … }
 * con type "mc" (opciones), "genus" (botones) o escrita.
 *
 * Además de lo que pide Game, `spec` lleva:
 * - words, dirs (sentidos de la colección), mixDirs, dirShort, dirName, masteredText, pace (ms de espera en
 *   Blitz tras acierto y fallo), marksAnswered? (la pantalla lleva la clase .answered durante la corrección),
 *   plainKeysOnly? (las teclas de las opciones no valen con Ctrl, Alt o Meta).
 * - defsEs? ({ de: su traducción }): se enseña al fallar esa pregunta.
 * - defs? ({ de: descripción en alemán }): se pregunta en vez del español en el salto del nivel 4 al 5.
 * - startDir? (sentido de partida), cardKey? (clave de la carta), cardItem? y freshRank? (ver createMastery),
 *   unit? ([singular, plural] de lo que sube de nivel; por defecto, palabras).
 * - modes: { blitz: { dirs, cap }, survival: { dirs }, … }; los que llevan `drill` son de cartas fijas.
 *
 * Cada juego define, como métodos: full(word), label(word, dir), confusable(a, b, dir), check(texto, Q),
 * explain(Q, res, given) (trozos de texto o null), spelled(Q, res), sayQuestion(Q), sayAnswer(Q), spokenWord(word, Q?)
 * y hintFor(Q) ({ answer, head?, letters }). El resto de métodos de abajo se pueden redefinir.
 */
export class VocabGame extends Game {
  box = null; // la caja de texto, mientras se ve

  constructor(spec) {
    super({
      blitzGood: 15,
      recentLen: 5,
      levelNeed: (n) => 80 + 40 * (n - 1),
      survival: { start: 20, min: 7, step: 0.5 },
      cardKey: (c) => c.i + ":" + c.dir,
      ...spec,
      prefs: { dir: spec.startDir || "esde" },
      choice: "dir",
      cards: { key: spec.cardKey || ((c) => c.i + ":" + c.dir), item: spec.cardItem || ((c) => c.i), freshRank: spec.freshRank, onlyReady: true },
    });
  }

  // ---------------------------------------------------------------- lo que puede cambiar cada juego
  hasCard() { return true; }
  typeOf() { return null; }                       // tipo de pregunta, si no es el que toca
  prepare() {}                                    // completa Q
  choices() { return null; }                      // opciones propias
  read(text) { return text; }                     // lee lo escrito antes de corregirlo (null = falta algo)
  given(text) { return text; }                    // cómo se cita lo escrito
  points() { return 10; }
  fastSecs() { return 5; }
  onExact() {}
  rightLabel(Q) { return this.label(Q.word, Q.card.dir); }
  choiceKey() {}
  freshText() { return "empiezas con opciones, acabas escribiendo"; }
  spoken() { return this.spokenWord(this.Q.word, this.Q); }

  // ---------------------------------------------------------------- cartas
  get trainDirs() { return this.S.dir === "mix" ? this.spec.mixDirs : [this.S.dir]; }
  dirsOf(mode) { return this.spec.modes[mode]?.dirs || this.trainDirs; }
  allCards(dirs) { return this.spec.words.flatMap((_, i) => dirs.map((dir) => ({ i, dir }))); }
  cardsOf(dirs) { return this.allCards(dirs).filter((c) => this.hasCard(c.i, c.dir)); }

  // ---------------------------------------------------------------- portada
  upOf(mode) { return this.upInfo(this.allCards(this.dirsOf(mode)), this.spec.modes[mode]?.cap || MAX_M); }
  /** Avisos de pocas subidas de la portada, por modo. */
  warns = $derived((this.now, Object.fromEntries(["train", ...Object.keys(this.spec.modes)].map((m) => [m, upWarn(this.upOf(m), "", this.spec.unit)]))));
  /** Lo que podría subir si juegas otra ronda igual (Repaso → Training, como «Otra ronda») o repasas los fallos. */
  resultWarns = $derived.by(() => {
    void this.now;
    if (!this.result) return {};
    const { R, reviewCards } = this.result;
    return {
      again: upWarn(this.upOf(R.mode === "review" ? "train" : R.mode), "Otra ronda: ", this.spec.unit),
      review: reviewCards.length ? upWarn(this.upInfo(reviewCards, MAX_M), "Repasar fallos: ", this.spec.unit) : "",
    };
  });
  trainText = $derived.by(() => {
    const levels = this.cardsOf(this.trainDirs).map((c) => this.getM(c));
    const total = levels.length;
    const fresh = levels.filter((m) => m === 0).length;
    const done = levels.filter((m) => m >= MAX_M).length;
    return `${ROUND_LEN} preguntas · ` + (done === total ? "todo dominado, a mantenerlo"
      : fresh === total ? this.freshText() : `${done}/${total} ${this.spec.masteredText}`);
  });

  start() {
    const stop = super.start();
    // Los plazos vencen con la página abierta: el aviso se recalcula cada medio minuto.
    const id = setInterval(() => { if (this.screen !== "play") this.now = Date.now(); }, 30000);
    return () => { clearInterval(id); stop(); };
  }

  // ---------------------------------------------------------------- pregunta
  startRound(mode, cards) {
    const drill = mode === "train" || this.spec.modes[mode]?.drill;
    const pool = this.cardsOf(this.dirsOf(mode));
    if (!cards && this.nothingReady(pool)) return;
    const queue = cards || (drill ? this.pickCards(pool, ROUND_LEN) : []);
    this.begin(mode, { pool, queue: queue.map((c) => ({ ...c, retries: 0 })) });
  }
  /** Sin cartas nuevas ni ninguna a la que le toque repaso no hay ronda: se dice cuándo habrá. */
  nothingReady(pool) {
    if (this.pickCards(pool, 1).length) return false;
    const next = Math.min(...pool.map((c) => { const st = this.state(c); return st ? (st.s ?? st.t) + GAP[st.m] : Infinity; }));
    this.toast("Nada que repasar todavía", next < Infinity ? `La próxima, dentro de ${fmtWait(next - Date.now())}.` : "", "⏳");
    return true;
  }
  defaultType(card) {
    if (this.R.mode === "blitz") return "mc";
    if (this.R.mode === "survival") return "type";
    return this.getM(card) < MC_CAP ? "mc" : "type";
  }
  ask(card) {
    const Q = new VocabQuestion({
      card, word: this.spec.words[card.i], type: this.typeOf(card) || this.defaultType(card),
      start: performance.now(), limit: this.R.qLimit,
      // Sello «Repaso · 21 Tage»: la carta está en el nivel máximo y ya han pasado los 21 días, así que
      // esta pregunta es el repaso periódico (si se acierta, el plazo vuelve a empezar).
      revision: this.isRevision(card),
    });
    Q.def = this.defFor(Q);
    this.prepare(Q);
    if (Q.mc) Q.options = this.choices(Q) || this.buildChoices(Q);
    this.Q = Q;
    this.say(this.sayQuestion(Q));
  }
  say(text) { if (text) this.speak(text); }
  /**
   * La descripción en alemán (ES → DE, escribiendo): siempre en el nivel máximo; en el 4, si acertar ahora
   * la sube y en los reintentos de la ronda y «Repasar fallos».
   */
  defFor({ card, word, type }) {
    const m = this.getM(card);
    if (type !== "type" || card.dir !== "esde" || m < MAX_M - 1) return null;
    const asks = m === MAX_M || card.retries > 0 || this.R.mode === "review" || this.canRise(card);
    return (asks && this.spec.defs?.[word.de]) || null;
  }

  buildChoices({ card: { dir }, word }) {
    const label = (w) => this.label(w, dir);
    const pool = shuffle(this.spec.words.filter((w) => w !== word && !this.confusable(w, word, dir)));
    return shuffle([{ label: label(word), ok: true }, ...pool.slice(0, 3).map((w) => ({ label: label(w), ok: false, word: w }))]);
  }
  /** Clase de una opción una vez respondida. */
  optionClass(opt) {
    const { Q } = this;
    if (!Q.answered) return "";
    const cls = opt.label === this.rightLabel(Q) ? "right" : opt === Q.picked ? "" : "dim";
    return opt === Q.picked && !opt.ok ? cls + " wrong" : cls;
  }

  // ---------------------------------------------------------------- respuesta
  answerChoice(opt) {
    const { Q } = this;
    if (!Q || Q.answered) return;
    Q.picked = opt;
    this.resolve(opt.ok ? { kind: "exact" } : { kind: "wrong", other: opt.word }, opt.label);
  }
  submit() {
    const { Q } = this;
    if (!Q) return;
    if (Q.answered) { this.goOn(); return; }
    const text = this.read(Q.text.trim(), Q);
    if (text == null) return;
    if (!text) { this.box.focus(); return; }
    const res = this.check(text, Q);
    if (res.kind === "empty") return;
    if (res.kind === "near") {
      // casi la palabra buscada: aviso sin penalizar y se deja reintentar
      Q.line = [b(res.msg)];
      this.shake("bad");
      this.SFX.meh();
      this.box.select();
      return;
    }
    this.resolve(res, this.given(text, Q));
  }
  timeout() { this.resolve({ kind: "timeout" }, ""); }
  skip() { this.resolve({ kind: "skip" }, ""); }

  resolve(res, given) {
    const { S, R, Q, SFX } = this;
    if (Q.answered) return;
    Q.answered = true;
    const { card } = Q;
    Q.before = this.getM(card);
    const elapsed = (performance.now() - Q.start) / 1000;
    const ok = OK_KINDS.includes(res.kind);
    const partial = PARTIAL_KINDS.includes(res.kind);
    const prevMult = comboMult(R.combo);
    let pts = 0;

    if (ok) {
      const mult = this.countHit();
      const clean = res.kind === "exact" && !Q.hint;
      const factor = (res.kind === "exact" ? 1 : res.factor ?? 0.5) * (Q.hint ? 0.5 : 1);
      Q.fast = R.mode !== "blitz" && clean && elapsed < this.fastSecs(Q);
      pts = Math.round((Q.mc ? 5 : this.points(Q)) * factor) * mult + (Q.fast ? 3 : 0);
      if (clean) {
        this.creditM(card, Q.mc ? MC_CAP : MAX_M);
        if (Q.typed) {
          S.typedCorrect++;
          if (/[äöüß]/i.test(given)) S.umlautCorrect++;
          this.onExact(Q);
        }
      } else {
        this.seenM(card); // cuenta como vista, sin subir
      }
    } else {
      if (partial) pts = PARTIAL_PTS;
      // Fallar una pregunta con descripción no baja del nivel 4; el plazo para subir sí empieza de nuevo.
      this.setM(card, Q.def ? MAX_M - 1 : this.getM(card) - (partial ? 1 : 2));
      this.countMiss({ card, given: res.kind === "skip" || res.kind === "timeout" ? "" : given }, card, R.mode !== "blitz" && R.mode !== "survival");
    }
    this.addPoints(pts);

    // sonido + animación
    if (ok) {
      if (Q.type !== "genus") this.shake("good");
      res.kind === "exact" ? SFX.good(R.combo) : SFX.meh();
      this.celebrate(pts, prevMult);
      if (R.mode === "survival") this.speedUp();
    } else {
      this.shake("bad");
      partial ? SFX.meh() : SFX.bad();
      if (pts) this.floatText(`+${pts}`);
    }

    if (Q.typed) Q.ok = ok;
    const mult = comboMult(R.combo);
    Q.feedback = {
      class: ok ? (res.kind === "exact" ? "" : "meh") : partial ? "meh" : "bad",
      title: res.kind === "exact" ? (Q.fast ? "Blitzschnell!" : "Richtig!") : TITLES[res.kind] || "Falsch",
      points: pts ? `+${pts}` + (ok && mult > 1 ? ` · ×${mult}` : "") : "",
      msg: this.message(res, ok, given),
      focus: R.mode !== "blitz" && !Q.typed,
    };
    this.say(this.sayAnswer(Q));

    this.settle();
    if (R.mode === "blitz") this.advance(this.spec.pace[ok ? 0 : 1]);
  }

  /** Mensaje de la corrección, en trozos (ver #lib/rich.js). */
  message(res, ok, given) {
    const { R, Q } = this;
    const { card, word } = Q;
    const wrong = res.kind === "wrong";
    let msg = this.explain(Q, res, given);
    if (msg) { /* ya está dicho */ }
    else if (res.kind === "typo") {
      const target = this.spelled(Q, res);
      msg = target ? [res.umlaut ? "Lleva diéresis: " : "Se escribe ", b(target), ". Media puntuación."]
        : ["Casi. Fíjate en la ortografía. Media puntuación."];
    } else if (wrong && res.other && card.dir === "esde") {
      msg = [b(this.full(res.other)), ` significa «${res.other.es}». Aquí era `, b(this.full(word)), "."];
    } else if (wrong && given && Q.typed) msg = ["Has escrito ", b(given), "."];
    else if (res.kind === "timeout") msg = ["Se acabó el tiempo. Pierdes una vida."];
    else if (ok && Q.hint) msg = ["Con pista: mitad de puntos y la carta no sube de nivel."];
    else msg = [];
    const also = (...parts) => { if (msg.length) msg.push(" "); msg.push(...parts); };
    if (res.lower && (res.kind === "exact" || res.kind === "noart")) {
      also("En alemán los sustantivos van en mayúscula: ", b(this.spelled(Q, res)), ".");
    }
    if (res.kind !== "exact" && Q.def) also("La descripción decía: «", this.spec.defsEs[word.de], "».");
    if (!ok && R.mode === "survival" && res.kind !== "timeout") also("Pierdes una vida.");
    return msg;
  }

  // Instadominar (tecla 9): lo que se pregunta ahora pasa al nivel máximo, se haya respondido o no.
  // Para palabras que ya se saben pero que nunca se escriben exactamente como en la lista. Si se había
  // fallado, el fallo y sus reintentos salen de la ronda; la puntuación y las vidas no cambian.
  instaMaster() {
    const { R, Q } = this;
    if (!Q || !R || Q.insta) return;
    Q.insta = true;
    const { cardKey } = this.spec;
    const key = cardKey(Q.card);
    Q.before = this.getM(Q.card);
    this.setM(Q.card, MAX_M);
    R.queue = R.queue.filter((c) => cardKey(c) !== key);
    const before = R.mistakes.length;
    R.mistakes = R.mistakes.filter((m) => cardKey(m.card) !== key);
    R.wrong -= before - R.mistakes.length;

    if (!Q.answered) {
      Q.answered = true;
      R.done++;
      this.say(this.sayAnswer(Q));
      if (R.mode === "blitz") this.advance(900);
    }
    if (Q.ok === false) Q.ok = null;
    this.shake("good");
    this.SFX.good(0);
    Q.feedback = {
      class: "",
      title: "Instadominada",
      points: `nivel ${MAX_M}`,
      msg: [`Esta pregunta pasa al nivel ${MAX_M} y no vuelve a salir hasta dentro de ${GAP[MAX_M] / DAY} días.`],
      focus: R.mode !== "blitz",
    };
    this.checkAchievements(false);
    this.save();
    this.updateClock();
  }

  // Tipp: enseña cada vez más letras. `head`: las primeras, que salen siempre (el artículo).
  hint() {
    const { Q } = this;
    if (!Q || Q.answered || !Q.typed) return;
    const { answer, letters, head = 0 } = this.hintFor(Q);
    Q.hint = Math.min(Q.hint + 1, 3);
    const shown = head + (Q.hint === 1 ? 1 : Math.ceil(letters / (Q.hint === 2 ? 3 : 2)));
    let n = 0;
    Q.line = [{ tag: "span", class: "mask", text: [...answer].map((ch) => (ch === " " ? "  " : n++ < shown ? ch : "_")).join(" ") }];
    this.box.focus({ preventScroll: true });
  }

  /** Cambia lo escrito y deja el cursor en `at`. */
  setText(text, at) {
    this.Q.text = this.box.value = text;
    this.box.setSelectionRange(at, at);
    this.box.focus({ preventScroll: true });
  }
  typeChar(ch) {
    const { box, Q } = this;
    if (Q.answered) return;
    const s = box.selectionStart ?? box.value.length;
    this.setText(box.value.slice(0, s) + ch + box.value.slice(box.selectionEnd ?? s), s + 1);
  }

  key(e) {
    const { Q } = this;
    const mod = e.ctrlKey || e.metaKey || e.altKey;
    if (e.key === "Escape") { this.quitRound(); return; }
    if (e.key === "9" && !mod) { e.preventDefault(); this.instaMaster(); return; }
    if (Q.answered || (this.spec.plainKeysOnly && mod)) return;
    if (Q.mc) { if (/^[1-4]$/.test(e.key) && Q.options[e.key - 1]) this.answerChoice(Q.options[e.key - 1]); }
    else this.choiceKey(e, Q);
  }

  modeDetail() { return this.R.mode === "train" ? " · " + this.spec.dirName[this.S.dir] : ""; }
}
