import { comboAch, comboMult, firstAch, flawlessAch, Game, habitAchievements, modeAch, Question, ROUND_LEN } from '#lib/german/game.svelte.js';
import { MAX_M } from '#lib/german/mastery.js';
import { shuffle } from '#lib/random.js';
import { POSS } from './data.js';
import {
  ADJ_CELLS, CASES, GENS, ORDER, POS_CELLS, TYPE_ES, TYPE_LABEL,
  adjRule, cap, detRule, makeAdjQ, makePosQ, parseCell, pick, posRule, sentenceOf,
} from './grammar.js';

const RASTER_PENALTY = 5;  // segundos por fallo en Raster
const SCAFFOLD_LVL = 2;    // por debajo, la frase lleva caso y género a la vista
const DET_LVL = 2;         // desde aquí, en Training también hay que poner el artículo
// La U2 de Berlín, de punta a punta.
const STATIONS = [
  "Pankow", "Vinetastraße", "Schönhauser Allee", "Eberswalder Straße", "Senefelderplatz",
  "Rosa-Luxemburg-Platz", "Alexanderplatz", "Klosterstraße", "Märkisches Museum", "Spittelmarkt",
  "Hausvogteiplatz", "Stadtmitte", "Mohrenstraße", "Potsdamer Platz", "Mendelssohn-Bartholdy-Park",
  "Gleisdreieck", "Bülowstraße", "Nollendorfplatz", "Wittenbergplatz", "Zoologischer Garten",
  "Ernst-Reuter-Platz", "Deutsche Oper", "Bismarckstraße", "Sophie-Charlotte-Platz", "Kaiserdamm",
  "Theodor-Heuss-Platz", "Neu-Westend", "Olympia-Stadion", "Ruhleben",
];
export const FOCUS_LABEL = { adj: "Adjektive", pos: "Possessiv", mix: "Alles" };
const EVERY_CELL = ADJ_CELLS.concat(POS_CELLS);

const focusPool = (f) => (f === "adj" ? ADJ_CELLS : f === "pos" ? POS_CELLS : EVERY_CELL);
export const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const isRaster = (mode) => mode === "raster";

function achievements(g) {
  const lvlOf = (k) => g.getM({ k });
  const tableDone = (T) => CASES.every((C) => GENS.every((G) => lvlOf(`a:${T}:${C}:${G}`) >= MAX_M));
  const medal = (T) => (g.S.raster[T] ? g.S.raster[T].medal : 0);
  return [
    firstAch("Eingestiegen", "Tu primera frase entera bien."),
    comboAch(10, "Zehn am Stück", "10 frases seguidas sin fallo."),
    comboAch(20, "Expresszug", "20 frases seguidas sin fallo."),
    flawlessAch("Fehlerfrei"),
    modeAch("blitz", "blitz", 20, "B", "Blitzschnell", "20 aciertos en un Blitz."),
    modeAch("blitz", "blitz", 35, "B+", "Donnerwetter", "35 aciertos en un Blitz."),
    modeAch("survival", "survive", 10, "Ü", "Durchhalten", "10 frases en Überleben."),
    modeAch("survival", "survive", 25, "Ü+", "Unkaputtbar", "25 frases en Überleben."),
    { id: "rdef", icon: "der", name: "Bestimmt", desc: "Oro en el Raster de der/die/das.", test: () => medal("def") >= 3 },
    { id: "rein", icon: "ein", name: "Unbestimmt", desc: "Oro en el Raster de ein/kein/mein.", test: () => medal("ein") >= 3 },
    { id: "rnone", icon: "—", name: "Artikellos", desc: "Oro en el Raster sin artículo.", test: () => medal("none") >= 3 },
    { id: "gen", icon: "G", name: "Genitiv-Fan", desc: "25 huecos en genitivo bien.", test: () => g.S.stats.gen >= 25 },
    { id: "strong", icon: "-en", name: "Die Ausnahme", desc: "5 veces «kalten Wassers»: genitivo m/n sin artículo.", test: () => g.S.stats.strongGen >= 5 },
    { id: "euer", icon: "eu", name: "Eure Hoheit", desc: "10 posesivos de ihr (euer, eure, euren…) bien.", test: () => g.S.stats.euer >= 10 },
    ...habitAchievements(g),
    { id: "alex", icon: "A", name: "Umsteigen", desc: "Llega a Alexanderplatz.", test: () => g.level.lvl >= 7 },
    { id: "zoo", icon: "Z", name: "Zoologischer Garten", desc: "Llega a Zoologischer Garten.", test: () => g.level.lvl >= 20 },
    { id: "end", icon: "R", name: "Endstation", desc: "Llega a Ruhleben, final de la línea.", test: () => g.level.lvl >= STATIONS.length },
    { id: "tdef", icon: "d", name: "Tabelle der", desc: "Domina las 16 casillas de der/die/das.", test: () => tableDone("def") },
    { id: "tein", icon: "e", name: "Tabelle ein", desc: "Domina las 16 casillas de ein/kein/mein.", test: () => tableDone("ein") },
    { id: "tnone", icon: "∅", name: "Tabelle ohne", desc: "Domina las 16 casillas sin artículo.", test: () => tableDone("none") },
    { id: "poss", icon: "P", name: "Besitzer", desc: `Domina los ${POSS.length} posesivos.`, test: () => POS_CELLS.every((k) => lvlOf(k) >= MAX_M) },
  ];
}

/** Una frase con huecos. `gaps[n].chosen` es lo elegido en cada uno. */
class Sentence extends Question {
  active = $state(0);         // hueco que se está rellenando
  gaps = $state([]);
  tagsOpen = $state(false);   // caso y género a la vista
  hint = $state(false);
  quick = $state(false);      // acierto que pasa solo, sin corrección
  constructor(init) { super(); Object.assign(this, init); this.left = this.limit; }
}

/** Declinación de adjetivos y posesivos. El progreso va por casilla de las tablas, no por frase. */
export class EndingsGame extends Game {
  time = $state(0);                 // segundos de Raster, con la penalización
  rasterResults = $state.raw({});   // casilla de Raster -> acertada

  constructor() {
    super({
      name: "Endungen",
      storeKey: "endungen-v1",
      counters: { raster: {}, stats: { gen: 0, strongGen: 0, euer: 0, answered: 0 } },
      prefs: { focus: "adj", peek: false },
      migrate(s, d) {
        s.stats = Object.assign(d.stats, s.stats);
        s.raster = s.raster || {};
      },
      choice: "focus",
      unit: ["casilla", "casillas"],
      cards: { key: (c) => c.k, item: (c) => c.k, freshRank: (c) => ORDER[c.k] + Math.random() * 10 }, // orden pedagógico con algo de azar
      achievements,

      stops: STATIONS,
      levelNeed: (n) => 60 + 20 * (n - 1),
      levelToast: (L) => [`Nächster Halt: ${L.stop}`, `Parada ${L.lvl} de ${STATIONS.length}`, "U"],
      levelConfetti: 80,
      stopClass(n, { lvl }) {
        const N = STATIONS.length;
        return {
          // nombre: la parada actual y los extremos cuando la actual no les queda encima
          label: n === lvl || (n === 1 && lvl > 6) || (n === N && lvl < N - 5),
          left: n <= 6,
          right: n > N - 6,
        };
      },
      colors: ["#1c5fae", "#ffffff", "#f5c400", "#6cb6ff", "#ff7b72", "#3fcf8e"],
      sound: {
        rate: 0.92,
        // Gong de la U-Bahn: dos notas descendentes al llegar a una parada
        level(tone) { tone(784, 0, 0.6, "sine", 0.18); tone(622, 0.35, 0.9, "sine", 0.18); },
      },
      modeLabel: { train: "Training", review: "Repaso", blitz: "Blitz", survival: "Überleben", raster: "Raster" },
      survival: { start: 25, min: 9, step: 0.75 },
      blitzGood: 20,
      marksAnswered: true,
      recentLen: 6,
      greeting: "Einsteigen, bitte!",
      resetText: "¿Borrar XP, rachas, logros, tiempos y el dominio de todas las casillas?",
      texts: {
        level: "Parada",
        routeEnd: "Endstation",
        routeEndResult: "Endstation",
        arrived: (L, xp) => ["Has llegado a ", { tag: "b", text: L.stop }, ". Endstation, bitte alle aussteigen. ", { tag: "b", text: xp }, " XP."],
        hits: "terminaciones",
        question: "frase",
        flawlessSub: "Ni un fallo. Las casillas suben de nivel.",
        retried: "Los fallos volvieron con otra frase hasta dos veces.",
      },
    });
  }

  // ---------------------------------------------------------------- portada
  lvlOf(k) { return this.getM({ k }); }
  /** Una casilla «destapada» es la que se ha acertado alguna vez (o se ha visto con nivel > 0). */
  unlocked(k) { const st = this.S.mastery[k]; return !!st && (st.m > 0 || !!st.hit); }
  open = $derived(ADJ_CELLS.filter((k) => this.unlocked(k)).length);
  trainText = $derived.by(() => {
    const pool = focusPool(this.S.focus);
    const done = pool.filter((k) => this.lvlOf(k) >= MAX_M).length;
    const fresh = pool.filter((k) => !this.S.mastery[k]).length;
    return `${ROUND_LEN} frases · ` + (done === pool.length ? "todo dominado, a mantenerlo"
      : fresh === pool.length ? "primero solo el adjetivo, luego también el artículo"
        : `${done}/${pool.length} casillas dominadas`);
  });
  togglePeek() { this.S.peek = !this.S.peek; this.save(); }

  // ---------------------------------------------------------------- ronda
  hasTable(mode, table) { return isRaster(mode) ? Object.hasOwn(TYPE_ES, table) : table === undefined; }
  startRound(mode, cards, table) {
    const cells = mode === "train" ? focusPool(this.S.focus) : mode === "blitz" ? ADJ_CELLS : EVERY_CELL;
    const pool = cells.map((k) => ({ k }));
    const queue = cards ? cards
      : mode === "train" ? this.pickCards(pool, ROUND_LEN)
        : isRaster(mode) ? shuffle(CASES.flatMap((C) => GENS.map((G) => ({ k: `a:${table}:${C}:${G}` })))) : [];
    this.rasterResults = {};
    this.time = 0;
    this.begin(mode, {
      pool, table,
      queue: queue.map(({ k }) => ({ k, retries: 0 })),
      total: queue.length,
      t0: performance.now(), penalty: 0,
    });
  }

  ask(card) {
    const { k } = card;
    const { mode, qLimit } = this.R;
    const lvlOf = (c) => this.lvlOf(c);
    let q;
    if (mode === "blitz") q = makeAdjQ(k, { det: false });
    else if (k.startsWith("p:")) q = makePosQ(k, { adj: mode !== "train" || lvlOf(k) >= 1 ? Math.random() < 0.65 : false });
    else {
      const { T, C, G } = parseCell(k);
      const fullDet = mode === "survival" || isRaster(mode) || lvlOf(k) >= DET_LVL || (T !== "none" && lvlOf(`d:${T}:${C}:${G}`) >= 1 && Math.random() < 0.5);
      q = makeAdjQ(k, { det: T !== "none" && fullDet });
    }
    // Andamio: con casillas aún flojas se ven caso y género sin pedirlo.
    const lowest = Math.min(...q.gaps.map((gap) => lvlOf(gap.cell)));
    const tagsOpen = mode === "blitz" || isRaster(mode) || (mode !== "survival" && lowest < SCAFFOLD_LVL);
    this.Q = new Sentence({ ...q, card, tagsOpen, start: performance.now(), limit: qLimit });
  }

  /** ¿Va el hueco `n` al principio de la frase? Entonces lleva mayúscula. */
  isFirst(n) { const { Q } = this; return !!Q.initial && Q.tokens.findIndex((t) => t.gap === n) === 0; }

  goTo(n) { if (!this.Q.answered) this.Q.active = n; }
  goBack() {
    const { Q } = this;
    if (Q && !Q.answered && Q.active > 0) Q.active--;
  }
  choose(opt) {
    const { Q } = this;
    if (!Q || Q.answered) return;
    const gap = Q.gaps[Q.active];
    gap.chosen = opt.val;
    gap.pickedOpt = opt;
    this.SFX.click();
    const next = Q.gaps.findIndex((x, i) => i > Q.active && x.chosen == null);
    const anyEmpty = Q.gaps.findIndex((x) => x.chosen == null);
    if (next >= 0) Q.active = next;
    else if (anyEmpty >= 0) Q.active = anyEmpty;
    else this.resolve(false);
  }
  timeout() { this.resolve(true, true); }
  skip() { this.resolve(true, false); }

  // skip: «No lo sé» o tiempo agotado (timeout = true)
  resolve(skip, timeout) {
    const { S, R, Q } = this;
    if (Q.answered) return;
    Q.answered = true;
    const elapsed = (performance.now() - Q.start) / 1000;
    const ok = !skip && Q.gaps.every((gap) => gap.chosen === gap.answer);
    const prevMult = comboMult(R.combo);
    let pts = 0;

    // maestría hueco a hueco
    Q.gaps.forEach((gap) => {
      const right = !skip && gap.chosen === gap.answer;
      if (gap.owner) {
        // posesivo: la raíz cuenta para la persona, la terminación para la casilla de ein
        const o = gap.pickedOpt;
        const stemOk = !skip && o && o.stem === gap.stem;
        const endOk = !skip && o && o.end === gap.end;
        this.mark(gap.cell, stemOk ? (right ? true : null) : false);
        this.mark(gap.endCell, endOk ? (right ? true : null) : false);
        if (right && gap.stem === "euer") S.stats.euer++;
      } else {
        this.mark(gap.cell, right);
      }
      if (right && Q.C === "G") S.stats.gen++;
    });
    if (ok && Q.kind === "adj" && Q.T === "none" && Q.C === "G" && (Q.G === "m" || Q.G === "n")) S.stats.strongGen++;
    S.stats.answered++;

    if (ok) {
      const mult = this.countHit();
      const base = R.mode === "blitz" ? 5 : 4 + 3 * Q.gaps.length;
      Q.fast = R.mode !== "blitz" && !Q.hint && elapsed < 3 + 2.5 * Q.gaps.length;
      pts = Math.round(base * (Q.hint ? 0.5 : 1)) * mult + (Q.fast ? 3 : 0);
    } else {
      const { card } = Q;
      this.countMiss({ card, given: skip ? "" : sentenceOf(Q, false), right: sentenceOf(Q, true) }, card, R.mode === "train" || R.mode === "review");
      if (isRaster(R.mode)) R.penalty += RASTER_PENALTY;
    }
    if (isRaster(R.mode)) {
      this.rasterResults = { ...this.rasterResults, [Q.card.k]: ok };
      if (!R.queue.length) R.endTime = performance.now();
    }
    this.addPoints(pts);

    this.shake(ok ? "good" : "bad");
    if (ok) {
      this.SFX.good(R.combo);
      this.celebrate(pts, prevMult);
      if (R.mode === "survival") this.speedUp();
    } else this.SFX.bad();

    // En Blitz y Raster los aciertos pasan solos: sin panel, solo el botón elegido en verde.
    Q.quick = ok && (R.mode === "blitz" || isRaster(R.mode));
    Q.tagsOpen = true;
    if (!Q.quick) Q.feedback = this.correction(ok, pts, skip, timeout);
    if (R.mode !== "blitz") this.speak(sentenceOf(Q, true));

    this.settle();
    if (R.mode === "blitz") this.advance(ok ? 450 : 1600);
    else if (isRaster(R.mode) && ok) this.advance(650);
  }

  // right: true acierto limpio, false fallo, null visto sin subir
  mark(k, right) {
    const card = { k };
    if (right === true) {
      if (this.Q.hint) this.seenM(card); else this.creditM(card);
      this.S.mastery[k].hit = 1;
    } else if (right === false) this.missM(card, this.getM(card) - 2);
    else this.seenM(card);
  }

  correction(ok, pts, skip, timeout) {
    const { R, Q, mult } = this;
    const title = ok ? (Q.fast ? "Blitzschnell!" : pick(["Richtig!", "Genau!", "Super!", "Stimmt!"])) : timeout ? "Zeit um!" : skip ? "Lösung" : "Falsch";
    // En Blitz solo si se falla; en el resto, la regla de cada hueco (las falladas, marcadas).
    const rules = [];
    const rule = (text, bad) => rules.push({ text, bad });
    if (!ok || R.mode === "train" || R.mode === "review") rule(cap(Q.tpl.why) + ".", false);
    Q.gaps.forEach((gap) => {
      const bad = gap.chosen !== gap.answer;
      if (ok && isRaster(R.mode)) return;
      if (gap.owner) rule(posRule(gap, Q), bad);
      else if (gap.cell.startsWith("d:")) rule(detRule(gap, Q), bad);
      else rule(adjRule(Q.T, Q.C, Q.G), bad);
    });
    if (ok && Q.hint) rule("Con pista: mitad de puntos y la casilla no sube de nivel.", false);
    if (timeout) rule("Se acabó el tiempo. Pierdes una vida.", true);
    else if (!ok && R.mode === "survival") rule("Pierdes una vida.", true);
    if (!ok && isRaster(R.mode)) rule(`+${RASTER_PENALTY} s de penalización.`, true);
    return {
      class: ok ? "" : "bad",
      title,
      points: pts ? `+${pts}` + (mult > 1 ? ` · ×${mult}` : "") : "",
      sentence: sentenceOf(Q, true),
      rules,
      focus: R.mode !== "blitz",
    };
  }

  hint() {
    const { Q } = this;
    if (!Q || Q.answered || Q.tagsOpen) return;
    Q.hint = true;
    Q.tagsOpen = true;
  }
  spoken() { return sentenceOf(this.Q, true); }

  // ---------------------------------------------------------------- Raster
  ownClock(mode) { return isRaster(mode); }
  updateOwnClock() {
    const { R } = this;
    this.time = ((R.endTime || performance.now()) - R.t0) / 1000 + R.penalty;
  }
  /** Reloj y avance de Raster para la cabecera. */
  clock = $derived(isRaster(this.R?.mode)
    ? { text: fmtTime(this.time) + (this.R.wrong ? ` (+${this.R.wrong * RASTER_PENALTY})` : ""), pct: (this.R.done / this.R.total) * 100 }
    : null);

  finish() {
    const { S, R } = this;
    if (!isRaster(R.mode)) return false;
    R.endTime = R.endTime || performance.now();
    this.updateOwnClock();
    R.final = this.time;
    R.medal = R.final <= 60 && R.wrong === 0 ? 3 : R.final <= 100 && R.wrong <= 2 ? 2 : 1;
    const prev = S.raster[R.table];
    S.raster[R.table] = {
      time: prev ? Math.min(prev.time, R.final) : R.final,
      medal: Math.max(prev ? prev.medal : 0, R.medal),
    };
    return !prev || R.final < prev.time;
  }
  headline(record) {
    const { S, R } = this;
    return isRaster(R.mode) && [
      ["", "Bronze", "Silber", "Gold!"][R.medal],
      `Tabla completa en ${fmtTime(R.final)}${R.penalty ? ` (con ${R.penalty} s de penalización)` : ""}.` +
        (record ? " Mejor tiempo." : ` Mejor: ${fmtTime(S.raster[R.table].time)}.`) +
        (R.medal < 3 ? " Oro: menos de 1:00 sin fallos." : ""),
    ];
  }

  modeDetail() {
    const { S, R } = this;
    return R.mode === "train" ? " · " + FOCUS_LABEL[S.focus] : isRaster(R.mode) ? " · " + TYPE_ES[R.table] : "";
  }
  /** Lo que acompaña al nombre del modo durante la ronda. */
  hudDetail = $derived(isRaster(this.R?.mode) ? " · " + (this.R.table === "none" ? "ohne" : TYPE_LABEL[this.R.table]) : "");

  key(e) {
    const { Q } = this;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape") { this.quitRound(); return; }
    if (Q.answered) {
      if (e.key === "Enter" && !e.repeat && !e.target.closest?.(".btn-next")) {
        e.preventDefault();
        this.goOn();
      }
      return;
    }
    if (/^[1-6]$/.test(e.key)) {
      const opt = Q.gaps[Q.active].options[Number(e.key) - 1];
      if (opt) { e.preventDefault(); this.choose(opt); }
    } else if (e.key === "Backspace") {
      e.preventDefault();
      this.goBack();
    } else if (e.key === "?" || e.key.toLowerCase() === "t") {
      this.hint();
    }
  }
}
