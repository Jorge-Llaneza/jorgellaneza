import { comboAch, firstAch, flawlessAch, habitAchievements, modeAch } from '#lib/german/game.svelte.js';
import { MAX_M } from '#lib/german/mastery.js';
import { VocabGame } from '#lib/german/vocab.svelte.js';
import { shuffle } from '#lib/random.js';
import { b } from '#lib/rich.js';
import { ARTS, checkDe, checkEs, checkPlural, esParts, fakePlurals, full, plForms, plFull, regularGender, regularPlural, sharesOk, splitArticle } from './check.js';
import { SUSTANTIVOS as NOUNS } from './data.js';
import { DEFS } from './defs.js';
import { DEFS_ES } from './defs-es.js';

const DIRS = ["esde", "dees", "genus", "plural"];
const STOPS = [
  "Emden", "Borkum", "Norderney", "Wangerooge", "Bremerhaven", "Cuxhaven", "Helgoland", "Hamburg", "Amrum",
  "Föhr", "Sylt", "Kiel", "Fehmarn", "Lübeck", "Warnemünde", "Stralsund", "Hiddensee", "Rügen",
];
// Con terminación regular no se pregunta el género ni el plural.
const asks = (n, dir) => (dir === "genus" ? !regularGender(n) : dir !== "plural" || (!!n.pl && !regularPlural(n)));
const GENDERS = NOUNS.filter((n) => asks(n, "genus")).length;
const PLURALS = NOUNS.filter((n) => asks(n, "plural")).length;

const isPlural = (Q) => Q.card.dir === "plural";

function achievements(g) {
  const mastered = (dir) => () => NOUNS.every((_, i) => !g.hasCard(i, dir) || g.getM({ i, dir }) >= MAX_M);
  return [
    firstAch("Leinen los"),
    comboAch(10, "Rückenwind"),
    comboAch(29, "Volle Kraft voraus"),
    flawlessAch("Spiegelglatt"),
    modeAch("blitz", "blitz", 20, "S", "Sturmfest", "20 géneros en una Sturmflut."),
    modeAch("blitz", "blitz", 35, "S+", "Orkan", "35 géneros en una Sturmflut."),
    modeAch("survival", "survive", 10, "R", "Rettungsring", "10 aciertos en Seenot."),
    modeAch("survival", "survive", 25, "R+", "Unsinkbar", "25 aciertos en Seenot."),
    { id: "article", icon: "A", name: "Artikel-Profi", desc: "25 respuestas escritas con el artículo correcto.", test: () => g.S.articleCorrect >= 25 },
    { id: "umlaut", icon: "Ä", name: "Pünktchen", desc: "10 respuestas exactas escribiendo ä, ö, ü o ß.", test: () => g.S.umlautCorrect >= 10 },
    ...habitAchievements(g),
    { id: "half", icon: "½", name: "Halbe Strecke", desc: "Llega a Amrum, la mitad de la ruta.", test: () => g.level.lvl >= 9 },
    { id: "end", icon: "⚓", name: "Angekommen", desc: "Llega a Rügen.", test: () => g.level.lvl >= STOPS.length },
    { id: "esde", icon: "DE", name: "Dolmetscher", desc: `Domina los ${NOUNS.length} sustantivos de español a alemán.`, test: mastered("esde") },
    { id: "dees", icon: "ES", name: "Übersetzer", desc: `Domina los ${NOUNS.length} sustantivos de alemán a español.`, test: mastered("dees") },
    { id: "genus", icon: "G", name: "Genus-Genie", desc: `Domina el género de los ${GENDERS} sustantivos sin terminación regular.`, test: mastered("genus") },
    { id: "plural", icon: "PL", name: "Mehrzahl", desc: `Domina los ${PLURALS} plurales que no son regulares.`, test: mastered("plural") },
  ];
}

/** Sustantivos: traducir en los dos sentidos (con artículo), acertar el género y pasar al plural. */
export class NounsGame extends VocabGame {
  constructor() {
    super({
      name: "der die das",
      storeKey: "substantive-v1",
      words: NOUNS,
      defs: DEFS,
      defsEs: DEFS_ES,
      dirs: DIRS,
      mixDirs: DIRS,
      // La maestría se guarda por palabra ("Ort:genus"), no por posición, para poder
      // añadir o reordenar sustantivos sin que el progreso se descoloque.
      cardKey: (c) => NOUNS[c.i].de + ":" + c.dir,
      counters: { typedCorrect: 0, umlautCorrect: 0, articleCorrect: 0 },
      achievements,

      stops: STOPS,
      // las etiquetas de los extremos se ocultan si el puerto actual está pegado a ellas
      stopClass(n, { lvl }) {
        const N = STOPS.length;
        return (n === 1 && lvl > 1 && lvl <= 5) || (n === N && lvl < N && lvl >= N - 4) ? "crowded" : null;
      },
      levelToast: (L) => [`Nivel ${L.lvl}: ${L.stop}`, "Nuevo puerto en la ruta", String(L.lvl)],

      colors: ["#4c8dff", "#ff5a5f", "#3ccf8e", "#f2c46d", "#f4efe4"],
      plainIcons: true,
      // Salvavidas en vez de corazones.
      life: '<path fill-rule="evenodd" d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm0 5.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z"/>',
      sound: {
        base: 494,
        // bocina de barco al llegar a puerto
        level(tone) {
          tone(98, 0, 0.9, "sawtooth", 0.07);
          tone(147, 0, 0.9, "sawtooth", 0.05);
          [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5 + i * 0.1, 0.3, "triangle", 0.1));
        },
      },

      modeLabel: { train: "Training", review: "Repaso", blitz: "Sturmflut", survival: "Seenot" },
      modes: { blitz: { dirs: ["genus"] }, survival: { dirs: ["esde", "dees"] } },
      dirShort: { esde: "ES → DE", dees: "DE → ES", genus: "GÉNERO", plural: "PLURAL" },
      dirName: { esde: "ES → DE", dees: "DE → ES", genus: "Género", plural: "Plural", mix: "Mixto" },
      pace: [450, 1600],
      recentLen: 6,
      blitzGood: 20,
      masteredText: "dominadas",
      plainKeysOnly: true,
      greeting: "Gute Reise!",
      resetText: "¿Borrar XP, rachas, logros y el dominio de todos los sustantivos?",
      texts: {
        here: (L) => ["Atracado en ", b(L.stop), ". Faltan ", b(L.need - L.into), " XP para ", b(L.next), "."],
        hits: "géneros",
        blitzGood: "Sturmfest!",
        gameOver: "Schiffbruch",
        flawless: "Spiegelglatt!",
      },
    });
  }

  hasCard(i, dir) { return asks(NOUNS[i], dir); }
  freshText() { return this.S.dir === "genus" ? "der, die o das" : super.freshText(); }

  // ---------------------------------------------------------------- pregunta
  typeOf(card) { return card.dir === "genus" ? "genus" : null; }
  // Plural: se pide una de sus formas, siempre del singular al plural.
  prepare(Q) {
    const forms = isPlural(Q) ? plForms(Q.word) : [];
    Q.pl = forms[(Math.random() * forms.length) | 0];
  }
  hintLine(Q) { return Q.type !== "type" ? "" : Q.card.dir === "esde" ? "con artículo: der, die o das" : isPlural(Q) ? "el artículo es opcional" : ""; }
  placeholder(Q) { return Q.card.dir === "esde" ? "der Ort" : isPlural(Q) ? "en plural" : "en español"; }

  full(n) { return full(n); }
  label(n, dir) { return dir === "esde" ? full(n) : n.es; }
  rightLabel(Q) { return isPlural(Q) ? `die ${Q.pl}` : super.rightLabel(Q); }
  confusable(a, c) { return sharesOk(a, c); }
  // Plural con opciones: el bueno y plurales mal formados del mismo sustantivo.
  choices(Q) {
    return isPlural(Q) ? shuffle([
      { label: `die ${Q.pl}`, ok: true },
      ...fakePlurals(Q.word).slice(0, 3).map((w) => ({ label: `die ${w}`, ok: false })),
    ]) : null;
  }
  hintFor(Q) {
    const { card, word } = Q;
    const answer = isPlural(Q) ? Q.pl : card.dir === "dees" ? esParts(word)[0] : full(word);
    // Con artículo (ES→DE) la primera pista ya enseña el artículo entero más una letra.
    const head = card.dir === "esde" ? word.art.length : 0;
    return { answer, head, letters: answer.replace(/ /g, "").length - head };
  }

  /** Artículo escrito al principio de la respuesta. */
  get typedArt() { return splitArticle(this.Q.text).art; }
  // Botones der/die/das del teclado: ponen o cambian el artículo al principio.
  setArticle(art) {
    const { Q } = this;
    if (Q.answered) return;
    const { art: cur, word } = splitArticle(Q.text);
    const rest = cur ? word : Q.text.trim();
    const text = cur === art ? rest : `${art} ${rest}`;
    this.setText(text, text.length);
  }

  answerGenus(art) {
    const { Q } = this;
    if (!Q || Q.answered || Q.type !== "genus") return;
    Q.picked = art;
    this.resolve(art === Q.word.art ? { kind: "exact" } : { kind: "wrong", picked: art }, art);
  }
  genderClass(art) {
    const { Q } = this;
    if (!Q.answered) return "";
    return art === Q.word.art ? "right" : art === Q.picked ? "picked-wrong" : "dim";
  }
  choiceKey(e, Q) { if (Q.type === "genus" && /^[1-3]$/.test(e.key)) this.answerGenus(ARTS[Number(e.key) - 1]); }

  // ---------------------------------------------------------------- corrección
  check(text, Q) { return isPlural(Q) ? checkPlural(text, Q.word) : (Q.card.dir === "esde" ? checkDe : checkEs)(NOUNS, text, Q.word); }
  points({ type, card }) { return type === "genus" ? 6 : card.dir === "dees" ? 10 : 12; }
  fastSecs({ type }) { return type === "genus" ? 2.5 : 5; }
  onExact({ card }) { if (card.dir === "esde") this.S.articleCorrect++; }
  spelled(Q, res) { return isPlural(Q) ? res.form || Q.pl : Q.card.dir === "esde" ? Q.word.de : null; }
  explain(Q, res, given) {
    const { card, word } = Q;
    if (res.kind === "noart") {
      return ["Falta el artículo: ", b(full(word)), ". Media puntuación y la carta no sube.",
        ...(res.typo ? [" Además, se escribe ", b(word.de), "."] : [])];
    }
    if (res.kind === "wrongart" && isPlural(Q)) return ["El plural está bien, pero en plural el artículo siempre es ", b("die"), "."];
    if (res.kind === "wrongart") return ["La palabra está bien, pero es ", b(word.art), ", no ", res.art, "."];
    if (res.kind === "issingular") return ["Eso es el singular. El plural es ", b(plFull(word)), "."];
    if (res.kind === "synonym") return [b(full(res.other)), ` también es «${res.other.es}», pero aquí se buscaba `, b(full(word)), "."];
    if (res.kind === "wrong" && card.dir === "genus") return ["Es ", b(word.art), ", no ", res.picked, "."];
    if (res.kind === "wrong" && res.other && card.dir === "dees") return [`«${given}» es `, b(full(res.other)), "."];
    return null;
  }
  sayQuestion({ card, word }) { return card.dir === "genus" ? word.de : card.dir !== "esde" && full(word); }
  sayAnswer(Q) { return isPlural(Q) ? `${full(Q.word)}, ${plFull(Q.word)}` : Q.card.dir !== "dees" && full(Q.word); }
  spokenWord(n, Q) { return Q && isPlural(Q) ? `${full(n)}, ${plFull(n)}` : full(n); }

  /** El color del artículo se descubre al acertar el género; si es regular, con cualquier acierto. */
  knowsGender(word, ms) {
    return regularGender(word) ? ms.some((m) => m >= 1) : ms[DIRS.indexOf("genus")] >= 1;
  }
}
