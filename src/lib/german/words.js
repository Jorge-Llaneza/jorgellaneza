import { b } from '#lib/rich.js';
import { comboAch, firstAch, flawlessAch, habitAchievements, modeAch } from './game.svelte.js';
import { MAX_M } from './mastery.js';
import { VocabGame } from './vocab.svelte.js';
import { foldDe, foldEs, isTypo, missesUmlaut } from './text.js';

const esParts = (w) => w.es.split(",").map((x) => x.trim());
const sharesEs = (a, c) => esParts(a).some((x) => esParts(c).includes(x));
const esOk = (w) => [...new Set([...esParts(w), ...w.ok].map(foldEs))];
const sharesOk = (a, c) => esOk(a).some((x) => esOk(c).includes(x));

function checkDe(words, input, word) {
  const a = foldDe(input);
  if (!a) return { kind: "empty" };
  const t = foldDe(word.de);
  if (a === t || (word.alt || []).some((w) => foldDe(w) === a)) return { kind: "exact" };
  const near = Object.keys(word.near || {}).find((w) => foldDe(w) === a);
  if (near) return { kind: "near", msg: word.near[near] };
  const other = words.find((v) => v !== word && foldDe(v.de) === a);
  if (other) return { kind: sharesEs(other, word) ? "synonym" : "wrong", other };
  if (isTypo(a, t)) return { kind: "typo", umlaut: missesUmlaut(input, word.de) };
  return { kind: "wrong" };
}
function checkEs(words, input, word) {
  const a = foldEs(input);
  if (!a) return { kind: "empty" };
  const opts = esOk(word);
  if (opts.includes(a)) return { kind: "exact" };
  const other = words.find((v) => v !== word && esOk(v).includes(a));
  if (!other && opts.some((o) => isTypo(a, o))) return { kind: "typo" };
  return { kind: "wrong", other };
}

const reach = ({ id, icon, name, stop }, stops, g) => ({ id, icon, name, desc: `Llega a ${stop}.`, test: () => g.level.lvl > stops.indexOf(stop) });

function achievements(spec) {
  return (g) => {
    const { words, stops, noun } = spec;
    const mastered = (dir) => () => words.every((_, i) => g.getM({ i, dir }) >= MAX_M);
    return [
      firstAch("Erster Schritt"),
      comboAch(10, "Zehn am Stück"),
      comboAch(...spec.topCombo),
      flawlessAch("Fehlerfrei"),
      modeAch("blitz", "blitz", 15, "B", "Blitzschnell", "15 aciertos en un Blitz."),
      modeAch("blitz", "blitz", 25, "B+", "Donnerwetter", "25 aciertos en un Blitz."),
      modeAch("survival", "survive", 10, "Ü", "Durchhalten", "10 aciertos en Überleben."),
      modeAch("survival", "survive", 25, "Ü+", "Unkaputtbar", "25 aciertos en Überleben."),
      ...(spec.moreAchievements || []),
      { id: "umlaut", icon: "Ä", name: "Pünktchen", desc: "10 respuestas exactas escribiendo ä, ö, ü o ß.", test: () => g.S.umlautCorrect >= 10 },
      { id: "typed50", icon: "50", name: "Tipp-Meister", desc: "50 respuestas escritas sin errores.", test: () => g.S.typedCorrect >= 50 },
      ...habitAchievements(g),
      reach({ name: "Halbzeit", ...spec.halfway }, stops, g),
      reach({ name: "Hauptstadt", ...spec.capital }, stops, g),
      { id: "esde", icon: "DE", name: "Dolmetscher", desc: `Domina ${noun} de español a alemán.`, test: mastered("esde") },
      { id: "dees", icon: "ES", name: "Übersetzer", desc: `Domina ${noun} de alemán a español.`, test: mastered("dees") },
    ];
  };
}

/**
 * Los juegos de palabras sin artículo (verbos y worts): traducir en los dos sentidos sobre un cartel de
 * carretera (WordsApp.svelte). Cada uno pone su lista, su ruta, sus colores y sus textos.
 *
 * `spec` propio: noun ("los N verbos" en los logros), halfway y capital (logros de la ruta), topCombo
 * [n, nombre], placeholder (al escribir en alemán), moreAchievements? y dirLabel? (sentidos propios).
 */
export class WordsGame extends VocabGame {
  constructor(spec) {
    super({
      dirs: ["esde", "dees"],
      mixDirs: ["esde", "dees"],
      pace: [550, 1500],
      masteredText: "dominadas en este sentido",
      counters: { typedCorrect: 0, umlautCorrect: 0 },
      levelToast: (L) => [`Nivel ${L.lvl}: ${L.stop}`, "Nueva parada en la ruta", String(L.lvl)],
      achievements: achievements(spec),
      ...spec,
      dirLabel: { esde: "Español → Deutsch", dees: "Deutsch → Español", ...spec.dirLabel },
    });
  }

  hintLine(Q) { return Q.card.dir === "esde" && !Q.def ? Q.word.hint : ""; }
  placeholder(Q) { return Q.card.dir === "esde" ? this.spec.placeholder : "en español"; }
  tileNote(w) { return w.es; }

  full(w) { return w.de; }
  label(w, dir) { return dir === "esde" ? w.de : w.es; }
  confusable(a, c, dir) { return dir === "esde" ? sharesEs(a, c) : sharesOk(a, c); }
  check(text, Q) { return (Q.card.dir === "esde" ? checkDe : checkEs)(this.spec.words, text, Q.word); }
  spelled(Q) { return Q.card.dir === "esde" ? Q.word.de : null; }
  explain({ card, word }, res, given) {
    if (res.kind === "synonym") {
      return [b(res.other.de), ` también es «${res.other.es.split(",")[0]}», pero aquí se buscaba `, b(word.de), word.hint ? ` (${word.hint}).` : "."];
    }
    if (res.kind !== "wrong" || card.dir !== "dees") return null;
    return [...(res.other ? [`«${given}» es `, b(res.other.de), ". "] : []), "Válidas: ", b(word.ok.slice(0, 4).join(", ")), "."];
  }
  sayQuestion({ card, word }) { return card.dir === "dees" && word.de; }
  sayAnswer({ card, word }) { return card.dir !== "dees" && word.de; }
  spokenWord(w) { return w.de; }
  hintFor({ card, word }) {
    const answer = card.dir === "esde" ? word.de : word.ok[0];
    return { answer, letters: answer.length };
  }
}
