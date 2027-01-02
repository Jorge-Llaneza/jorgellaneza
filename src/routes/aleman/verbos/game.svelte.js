import { ROUND_LEN } from '#lib/german/game.svelte.js';
import { MAX_M } from '#lib/german/mastery.js';
import { foldDe, isTypo, missesUmlaut } from '#lib/german/text.js';
import { MC_CAP } from '#lib/german/vocab.svelte.js';
import { WordsGame } from '#lib/german/words.js';
import { b } from '#lib/rich.js';
import { VERBS } from '../konjugation/data.js';
import { VERBOS } from './data.js';
import { DEFS } from './defs.js';
import { DEFS_ES } from './defs-es.js';

/** «hat gegangen» */
export const perfect = (v) => `${v.aux} ${v.pp}`;

// Los participios que ya pregunta konjugation/ no salen en el modo Perfekt. Se compara también el participio:
// schaffen es allí «crear» (geschaffen) y aquí «conseguir» (geschafft).
const ELSEWHERE = new Set(VERBS.map((v) => `${v.de} ${v.pp}`));
// Tampoco los regulares en -ieren: su participio es siempre -iert, sin ge-. verlieren → verloren sí se pregunta.
const isIeren = (v) => v.de.endsWith("ieren") && v.pp === `${v.de.slice(0, -2)}t`;
const asksPerf = (v) => !isIeren(v) && !ELSEWHERE.has(`${v.de} ${v.pp}`);
export const PERF_TOTAL = VERBOS.filter(asksPerf).length;

function checkPerf(aux, input, verb) {
  const a = foldDe(input);
  if (!a) return { kind: "empty" };
  // "gegangen" vale también para "spazieren gegangen"
  const t = foldDe(verb.pp);
  const ppOk = a === t || a === foldDe(verb.pp.split(" ").pop());
  const ppClose = !ppOk && isTypo(a, t);
  if (!ppOk && !ppClose) return { kind: "wrong" };
  if (aux !== verb.aux) return { kind: "partial" };
  return ppOk ? { kind: "exact" } : { kind: "typo", umlaut: missesUmlaut(input, verb.pp) };
}

/**
 * Los verbos añaden a los juegos de palabras un tercer sentido, `perf`: elegir hat o ist y escribir el
 * participio. Tiene su propio modo, sin los irregulares de konjugation/ ni los
 * regulares en -ieren, y no entra en Mixto.
 */
export class VerbsGame extends WordsGame {
  aux = $state(null);      // auxiliar elegido
  auxNeeded = $state(0);   // veces que se ha intentado responder sin elegirlo

  constructor() {
    super({
      name: "Verben",
      storeKey: "verben-v1",
      words: VERBOS,
      defs: DEFS,
      defsEs: DEFS_ES,
      stops: [
        "Aachen", "Köln", "Bonn", "Koblenz", "Mainz", "Frankfurt", "Heidelberg", "Stuttgart", "München",
        "Nürnberg", "Würzburg", "Kassel", "Hannover", "Bremen", "Hamburg", "Leipzig", "Dresden", "Berlin",
      ],
      colors: ["#f6c700", "#e5383b", "#1f5aa6", "#f1efe8", "#2fb36b", "#121212"],
      migrate(s) {
        // versión anterior tenía DE→EN: se descarta ese progreso
        if (s.dir === "deen") s.dir = "dees";
        Object.keys(s.mastery).forEach((k) => { if (k.endsWith(":deen")) delete s.mastery[k]; });
        delete s.ach.deen;
      },

      dirs: ["esde", "dees", "perf"],
      dirLabel: { perf: "Partizip II" },
      dirShort: { esde: "ES → DE", dees: "DE → ES", perf: "Perfekt" },
      dirName: { esde: "ES → DE", dees: "DE → ES", mix: "Mixto" },
      modeLabel: { train: "Training", review: "Repaso", blitz: "Blitz", survival: "Überleben", perf: "Perfekt" },
      modes: {
        blitz: { dirs: ["esde", "dees"], cap: MC_CAP },
        survival: { dirs: ["esde", "dees"] },
        perf: { dirs: ["perf"], drill: true },
      },

      placeholder: "Infinitiv auf Deutsch",
      greeting: "Gute Fahrt!",
      resetText: "¿Borrar XP, rachas, logros y el dominio de todos los verbos?",
      noun: `los ${VERBOS.length} verbos`,
      topCombo: [21, "Volle Fahrt"],
      halfway: { id: "munich", icon: "M", stop: "München" },
      capital: { id: "berlin", icon: "BE", stop: "Berlin" },
      moreAchievements: [
        { id: "perf", icon: "P", name: "Partizip-Profi", desc: "Ronda de Perfekt sin fallos.", test: (r, end) => end && r.mode === "perf" && r.wrong === 0 && r.correct >= ROUND_LEN },
      ],
    });
  }

  perfDone = $derived(VERBOS.filter((v, i) => asksPerf(v) && this.getM({ i, dir: "perf" }) >= MAX_M).length);

  perfTotal = PERF_TOTAL;
  hasCard(i, dir) { return dir !== "perf" || asksPerf(VERBOS[i]); }
  allCards(dirs) { return super.allCards(dirs).filter((c) => this.hasCard(c.i, c.dir)); }

  typeOf(card) { return card.dir === "perf" ? "perf" : null; }
  prepare() { this.pickAux(null); }
  pickAux(aux) {
    this.aux = aux;
    this.auxNeeded = 0;
  }

  hintLine(Q) { return Q.type === "perf" ? "hat o ist + participio" : super.hintLine(Q); }
  placeholder(Q) { return Q.type === "perf" ? "Partizip II" : super.placeholder(Q); }
  tileNote(v) { return `${v.es} · ${perfect(v)}`; }

  // «hat gegangen» de un tirón también elige el auxiliar.
  read(text, Q) {
    if (Q.type !== "perf") return text;
    const m = text.match(/^(hat|ist|habe|bin)\s+(.*)$/i);
    if (m) this.pickAux(/^(hat|habe)$/i.test(m[1]) ? "hat" : "ist");
    if (!this.aux) { this.auxNeeded++; return null; }
    return m ? m[2] : text;
  }
  check(text, Q) { return Q.type === "perf" ? checkPerf(this.aux, text, Q.word) : super.check(text, Q); }
  given(text, Q) { return Q.type === "perf" ? `${this.aux} ${text}` : text; }
  points(Q) { return Q.type === "perf" ? 12 : 10; }
  spelled(Q) { return Q.type === "perf" ? Q.word.pp : super.spelled(Q); }
  explain(Q, res, given) {
    if (Q.type === "perf" && res.kind === "partial") return ["El participio está bien, pero el auxiliar es ", b(Q.word.aux), "."];
    return super.explain(Q, res, given);
  }
  sayAnswer(Q) { return Q.type === "perf" ? perfect(Q.word) : super.sayAnswer(Q); }
  spokenWord(v) { return `${v.de}. ${perfect(v)}`; }
  hintFor(Q) { return Q.type === "perf" ? { answer: Q.word.pp, letters: Q.word.pp.length } : super.hintFor(Q); }

  choiceKey(e, Q) {
    if (Q.type !== "perf" || document.activeElement === this.box) return;
    if (e.key === "h" || e.key === "i") this.pickAux(e.key === "h" ? "hat" : "ist");
  }
}
