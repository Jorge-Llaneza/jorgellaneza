import { comboAch, firstAch, flawlessAch, habitAchievements, modeAch, ROUND_LEN } from '#lib/german/game.svelte.js';
import { MAX_M } from '#lib/german/mastery.js';
import { MC_CAP, VocabGame } from '#lib/german/vocab.svelte.js';
import { pick, shuffle } from '#lib/random.js';
import { b } from '#lib/rich.js';
import { EX_ES } from './data-es.js';
import { MORE } from './data-more.js';
import { FAMILIES, VERBS } from './data.js';
import { checkForm, decoys, formOf, formsOf, parts, perfect, personsOf, plain, regular } from './forms.js';

export const TENSES = { pres: "Präsens", prat: "Präteritum", pp: "Partizip II" };
const DIRS = Object.keys(TENSES);
const SENTENCE_LVL = 4;      // desde este nivel se pregunta dentro de una frase
const OPEN_SHARE = 2 / 3;    // parte de la última familia que hay que tener en MC_CAP para abrir la siguiente
const ORDER = Object.fromEntries(FAMILIES.map((f, k) => [f.id, k]));

export const familyOf = (v) => FAMILIES[ORDER[v.fam]];

/** Las frases de un verbo en un tiempo: [{ text, es, form }]. */
export const sentencesOf = (v, dir) => [[v.ex[dir], EX_ES[v.de][dir]], ...(MORE[v.de]?.[dir] || [])]
  .map(([text, es]) => {
    const form = parts(text).findLast((p) => p.gap).gap;
    return { text, es, form: form[0].toLowerCase() + form.slice(1) };
  });

const STOPS = [
  "Kiel", "Neumünster", "Hamburg", "Lüneburg", "Uelzen", "Celle", "Hannover", "Göttingen", "Kassel",
  "Fulda", "Frankfurt", "Mannheim", "Karlsruhe", "Baden-Baden", "Offenburg", "Freiburg", "Basel", "Zürich",
];

function achievements(g) {
  const family = (id, icon, name, desc) => ({ id: "f-" + id, icon, name, desc, test: () => g.famCards(id).every((c) => g.getM(c) >= MAX_M) });
  const tense = (dir, icon, name) => ({ id: dir, icon, name, desc: `Domina todas las formas de ${TENSES[dir]}.`, test: () => g.everyCard([dir]).every((c) => g.getM(c) >= MAX_M) });
  return [
    firstAch("Eingestiegen"),
    comboAch(10, "Zehn am Stück"),
    comboAch(20, "Durchgangszug"),
    flawlessAch("Fehlerfrei"),
    modeAch("blitz", "blitz", 15, "B", "Blitzschnell", "15 aciertos en un Blitz."),
    modeAch("blitz", "blitz", 25, "B+", "Donnerwetter", "25 aciertos en un Blitz."),
    modeAch("survival", "survive", 10, "Ü", "Durchhalten", "10 aciertos en Überleben."),
    modeAch("survival", "survive", 25, "Ü+", "Unkaputtbar", "25 aciertos en Überleben."),
    { id: "umlaut", icon: "Ä", name: "Pünktchen", desc: "10 respuestas exactas escribiendo ä, ö, ü o ß.", test: () => g.S.umlautCorrect >= 10 },
    { id: "satz", icon: "…", name: "Im Satz", desc: "25 frases completadas sin errores.", test: () => g.S.sentences >= 25 },
    ...habitAchievements(g),
    { id: "allopen", icon: String(FAMILIES.length), name: "Alle Gleise frei", desc: `Abre las ${FAMILIES.length} familias.`, test: () => g.S.open.length >= FAMILIES.length },
    family("grund", "1", "Grundlagen", "Domina la familia de los básicos."),
    family("modal", "M", "Modal", "Domina los modales y wissen."),
    tense("pres", "PR", "Gegenwart"),
    tense("prat", "PT", "Vergangenheit"),
    tense("pp", "II", "Partizip-Profi"),
  ];
}

/**
 * Conjugación de los verbos irregulares. Una carta es { i, dir }: un verbo y un tiempo (pres, prat, pp), con
 * su propio nivel; solo hay carta de presente si es irregular. Las familias se abren de una en una (`S.open`):
 * al llevar bien la última, o al practicar una por su cuenta. Primero se elige, luego se escribe y al final
 * (`type: "satz"`) se completa una frase.
 */
export class ConjugationGame extends VocabGame {
  aux = $state(null);      // auxiliar elegido
  auxNeeded = $state(0);   // veces que se ha intentado responder sin elegirlo

  constructor() {
    super({
      name: "Konjugation",
      storeKey: "konjugation-v1",
      words: VERBS,
      startDir: "mix",
      cardKey: (c) => `${VERBS[c.i].de}:${c.dir}`,
      cardItem: (c) => `${VERBS[c.i].de}:${c.dir}`,
      freshRank: (c) => ORDER[VERBS[c.i].fam] * 100 + Math.random() * 100,
      unit: ["forma", "formas"],
      counters: { typedCorrect: 0, umlautCorrect: 0, sentences: 0, forms: {}, open: [FAMILIES[0].id] },
      migrate(s) { s.open = FAMILIES.map((f) => f.id).filter((id, k) => !k || s.open.includes(id)); },
      achievements,

      dirs: DIRS,
      mixDirs: DIRS,
      dirShort: { pres: "Präsens", prat: "Prät.", pp: "Part. II" },
      dirName: { ...TENSES, mix: "Alles" },
      modeLabel: { train: "Training", review: "Repaso", blitz: "Blitz", survival: "Überleben", fam: "Familie" },
      modes: {
        blitz: { dirs: DIRS, cap: MC_CAP },
        survival: { dirs: DIRS },
        fam: { dirs: DIRS, drill: true },
      },
      masteredText: "formas dominadas",
      pace: [550, 1700],

      stops: STOPS,
      levelToast: (L) => [`Nächster Halt: ${L.stop}`, `Parada ${L.lvl} de ${STOPS.length}`, String(L.lvl)],
      colors: ["#e2570f", "#17191b", "#f4f2ea", "#2a8f5b", "#f0b429"],
      greeting: "Bitte einsteigen!",
      resetText: "¿Borrar XP, rachas, logros, familias abiertas y el dominio de todos los verbos?",
      texts: { question: "forma", flawlessSub: "Ni un fallo. Las formas suben de nivel." },
    });
    // A las frases solo se pasa habiendo acertado todas las formas de la carta (S.forms).
    const credit = this.creditM;
    this.creditM = (card, cap = MAX_M) => {
      this.noteForm(card, this.Q.form);
      if (this.missing(card).length) cap = Math.min(cap, Math.max(SENTENCE_LVL - 1, this.getM(card)));
      credit(card, cap);
    };
  }

  // ---------------------------------------------------------------- formas acertadas
  /** Las formas de la carta que aún no se han acertado nunca. */
  missing({ i, dir }) {
    const done = this.S.forms[this.spec.cardKey({ i, dir })] || [];
    return formsOf(VERBS[i], dir).filter((f) => !done.includes(f));
  }
  noteForm(card, form) {
    if (!this.missing(card).includes(form)) return;
    const key = this.spec.cardKey(card);
    this.S.forms[key] = [...(this.S.forms[key] || []), form];
  }

  // ---------------------------------------------------------------- familias y cartas
  hasCard(i, dir) { return dir !== "pres" || !!VERBS[i].pres; }
  everyCard(dirs) { return super.allCards(dirs).filter((c) => this.hasCard(c.i, c.dir)); }
  famCards(id) { return this.everyCard(DIRS).filter((c) => VERBS[c.i].fam === id); }
  isOpen(id) { return this.S.open.includes(id); }
  allCards(dirs) { return this.everyCard(dirs).filter((c) => this.isOpen(VERBS[c.i].fam)); }

  /** Familias con su avance, para la portada. */
  families = $derived(FAMILIES.map((f) => {
    const levels = this.famCards(f.id).map((c) => this.getM(c));
    return { ...f, open: this.isOpen(f.id), total: levels.length, done: levels.filter((m) => m >= MAX_M).length, sum: levels.reduce((a, m) => a + m, 0) / (levels.length * MAX_M) };
  }));
  /** La última familia abierta, en el orden de la lista. */
  current = $derived(this.families.findLast((f) => f.open));

  openFamily(id) {
    if (this.isOpen(id)) return;
    this.S.open = FAMILIES.map((f) => f.id).filter((x) => x === id || this.isOpen(x));
    this.save();
  }
  /** Abre la siguiente cuando casi todas las abiertas se llevan bien. */
  openNext() {
    const next = this.families.find((f) => !f.open);
    if (!next) return;
    const cards = this.allCards(DIRS);
    if (cards.some((c) => !this.state(c)) || cards.filter((c) => this.getM(c) >= MC_CAP).length < cards.length * OPEN_SHARE) return;
    this.openFamily(next.id);
    this.toast(`Familia nueva: ${next.name}`, next.pattern, "+");
  }

  upOf(mode) {
    const table = this.R?.table;
    return mode === "fam" && table ? this.upInfo(this.famCards(table), MAX_M) : super.upOf(mode);
  }
  freshText() { return "empiezas eligiendo, acabas completando frases"; }

  // ---------------------------------------------------------------- ronda
  hasTable(mode, table) { return mode === "fam" ? Object.hasOwn(ORDER, table) : table === undefined; }
  startRound(mode, cards, table) {
    if (mode !== "fam") return super.startRound(mode, cards);
    this.openFamily(table);
    const pool = this.famCards(table);
    this.begin(mode, { pool, table, queue: this.pickCards(pool, ROUND_LEN).map((c) => ({ ...c, retries: 0 })) });
  }
  endRound() {
    if (this.R) this.openNext();
    super.endRound();
  }
  modeDetail() { return this.R.mode === "fam" ? " · " + FAMILIES[ORDER[this.R.table]].name : super.modeDetail(); }

  // ---------------------------------------------------------------- pregunta
  typeOf(card) {
    return this.R.mode !== "blitz" && this.R.mode !== "survival" && this.getM(card) >= SENTENCE_LVL ? "satz" : null;
  }
  prepare(Q) {
    const { word: v, card } = Q;
    const { dir } = card;
    this.pickAux(null);
    // se pregunta una forma que aún no se haya acertado; si ya están todas, cualquiera
    const missing = this.missing(card);
    const form = dir === "pp" ? v.pp : pick(missing.length ? missing : formsOf(v, dir));
    const example = sentencesOf(v, dir).find((s) => dir === "pp" || s.form === form);
    Object.assign(Q, { example, form: dir === "pp" && Q.type === "satz" ? example.form : form });
    if (dir !== "pp") Q.person = pick(personsOf(v, dir).filter((p) => formOf(v, dir, p).answer === form));
    if (Q.type === "satz") Q.sentence = parts(example.text);
  }
  /** ¿Hay que elegir hat o ist? */
  asksAux(Q) { return Q.typed && Q.card.dir === "pp"; }
  pickAux(aux) {
    this.aux = aux;
    this.auxNeeded = 0;
  }
  /** La respuesta entera, como se lee: «er fuhr», «ist gefahren». */
  full(v) { return perfect(v); }
  answerOf({ card, word, person, form, sentence }) { return card.dir === "pp" ? perfect(word) : sentence ? form : `${person} ${form}`; }
  rightLabel(Q) { return this.answerOf(Q); }
  label(v) { return v.de; }

  choices({ card: { dir }, word: v, person, form }) {
    const say = (f, aux = v.aux) => (dir === "pp" ? `${aux} ${f}` : `${person} ${f}`);
    const wrong = decoys(v, dir, person).map((f) => ({ label: say(f), ok: false, form: f }));
    // el participio bueno con el auxiliar malo, si no valen los dos
    if (dir === "pp" && !v.both) wrong[2] = { label: say(form, v.aux === "hat" ? "ist" : "hat"), ok: false, aux: true };
    return shuffle([{ label: say(form), ok: true }, ...wrong]);
  }
  answerChoice(opt) {
    const { Q } = this;
    if (!Q || Q.answered) return;
    Q.picked = opt;
    const reg = opt.form && opt.form === regular(Q.word, Q.card.dir, Q.person);
    this.resolve(opt.ok ? { kind: "exact" } : { kind: "wrong", regular: reg, aux: opt.aux }, opt.label);
  }

  // ---------------------------------------------------------------- respuesta
  // «er fuhr» y «ist gefahren» de un tirón también valen; lo segundo elige el auxiliar.
  read(text, Q) {
    if (Q.card.dir !== "pp") return text.replace(/^(ich|du|er|wir|ihr|sie|es)\s+(?=\S)/i, "");
    const m = text.match(/^(hat|ist|habe|bin)\s+(.*)$/i);
    if (m) this.pickAux(/^(hat|habe)$/i.test(m[1]) ? "hat" : "ist");
    if (!this.aux) { this.auxNeeded++; return null; }
    return m ? m[2] : text;
  }
  check(text, Q) {
    const { word: v, card: { dir }, person } = Q;
    const res = checkForm(v, dir, person, text);
    if (dir !== "pp" || !["exact", "typo"].includes(res.kind)) return res;
    // en una frase solo vale el auxiliar que pide
    return this.aux === v.aux || (v.both && Q.type !== "satz") ? res : { kind: "partial" };
  }
  given(text, Q) { return Q.card.dir === "pp" ? `${this.aux} ${text}` : Q.sentence ? text : `${Q.person} ${text}`; }
  points(Q) { return Q.type === "satz" ? 14 : Q.card.dir === "pp" ? 12 : 10; }
  fastSecs(Q) { return Q.type === "satz" ? 8 : 5; }
  onExact(Q) { if (Q.type === "satz") this.S.sentences++; }
  spelled(Q) { return Q.form; }
  explain(Q, res, given) {
    const { word: v } = Q;
    if (res.kind === "partial" || res.aux) return ["El participio está bien, pero el auxiliar es ", b(v.aux), "."];
    if (res.kind !== "wrong") return null;
    return res.regular ? [b(given), " sería lo regular, y ", b(v.de), " es irregular."]
      : Q.typed ? ["Has escrito ", b(given), "."] : null;
  }
  /** Si no se acierta del todo dentro de una frase, su traducción. */
  message(res, ok, given) {
    const msg = super.message(res, ok, given);
    const { sentence, example, word, card } = this.Q;
    const also = (text) => msg.push(`${msg.length ? " " : ""}${text}`);
    if (res.kind !== "exact" && sentence) also(`La frase decía: «${example.es}»`);
    const missing = this.missing(card);
    if (ok && missing.length && this.getM(card) === SENTENCE_LVL - 1) {
      const who = missing.map((f) => personsOf(word, card.dir).filter((p) => formOf(word, card.dir, p).answer === f).join("/"));
      also(`Para pasar a las frases te falta acertar: ${who.join(", ")}.`);
    }
    return msg;
  }
  sayQuestion() { return ""; }
  sayAnswer(Q) { return Q.type === "satz" ? plain(Q.example.text) : this.answerOf(Q); }
  spoken() { return this.sayAnswer(this.Q); }
  spokenWord(v) { return `${v.pres ? `er ${v.pres.er}, ` : ""}${v.de}, ${v.prat}, ${perfect(v)}`; }
  hintFor(Q) { return { answer: Q.form, letters: Q.form.length }; }

  choiceKey(e, Q) {
    if (!this.asksAux(Q) || document.activeElement === this.box) return;
    if (e.key === "h" || e.key === "i") { e.preventDefault(); this.pickAux(e.key === "h" ? "hat" : "ist"); }
  }
}
