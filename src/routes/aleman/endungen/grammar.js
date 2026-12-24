import { shuffle } from '#lib/random.js';
import { NOUNS, MASS, ADJ, TEMPLATES, POSS } from './data.js';

// ---------------------------------------------------------------- tablas
export const CASES = ["N", "A", "D", "G"];
export const GENS = ["m", "f", "n", "pl"];
export const TYPES = ["def", "ein", "none"];
export const CASE_DE = { N: "Nominativ", A: "Akkusativ", D: "Dativ", G: "Genitiv" };
const CASE_ES = { N: "nominativo", A: "acusativo", D: "dativo", G: "genitivo" };
export const GEN_ES = { m: "masculino", f: "femenino", n: "neutro", pl: "plural" };
export const GEN_SHORT = { m: "m", f: "f", n: "n", pl: "pl" };
export const TYPE_LABEL = { def: "der", ein: "ein", none: "—" };
export const TYPE_ES = { def: "con der/die/das", ein: "con ein/kein/mein", none: "sin artículo" };
export const DEF = {
  N: { m: "der", f: "die", n: "das", pl: "die" },
  A: { m: "den", f: "die", n: "das", pl: "die" },
  D: { m: "dem", f: "der", n: "dem", pl: "den" },
  G: { m: "des", f: "der", n: "des", pl: "der" },
};
export const EIN = {
  N: { m: "", f: "e", n: "", pl: "e" },
  A: { m: "en", f: "e", n: "", pl: "e" },
  D: { m: "em", f: "er", n: "em", pl: "en" },
  G: { m: "es", f: "er", n: "es", pl: "er" },
};
export const ADJ_END = {
  def: {
    N: { m: "e", f: "e", n: "e", pl: "en" }, A: { m: "en", f: "e", n: "e", pl: "en" },
    D: { m: "en", f: "en", n: "en", pl: "en" }, G: { m: "en", f: "en", n: "en", pl: "en" },
  },
  ein: {
    N: { m: "er", f: "e", n: "es", pl: "en" }, A: { m: "en", f: "e", n: "es", pl: "en" },
    D: { m: "en", f: "en", n: "en", pl: "en" }, G: { m: "en", f: "en", n: "en", pl: "en" },
  },
  none: {
    N: { m: "er", f: "e", n: "es", pl: "e" }, A: { m: "en", f: "e", n: "es", pl: "e" },
    D: { m: "em", f: "er", n: "em", pl: "en" }, G: { m: "en", f: "er", n: "en", pl: "er" },
  },
};
const ADJ_OPTS = ["e", "en", "er", "es", "em"];
const EIN_OPTS = ["", "e", "en", "em", "er", "es"];
const DEF_OPTS = ["der", "die", "das", "den", "dem", "des"];
const EIN_STEMS_SG = ["ein", "ein", "ein", "kein", "mein", "dein", "sein", "ihr", "unser"];
const EIN_STEMS_PL = ["kein", "mein", "dein", "sein", "ihr", "unser"];
const endLabel = (e) => (e ? "-" + e : "—");
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// euer pierde la e interior en cuanto lleva terminación: eure, euren, eurem…
const possForm = (stem, end) => (stem === "euer" && end ? "eur" + end : stem + end);
export const pick = (arr) => arr[(Math.random() * arr.length) | 0];

function nounForm(noun, C, G) {
  if (G === "pl") return C === "D" && !/[ns]$/.test(noun.pl) ? noun.pl + "n" : noun.pl;
  return C === "G" ? noun.gs : noun.w;
}

// ---------------------------------------------------------------- casillas
// a:T:C:G terminación del adjetivo · d:T:C:G artículo (der… / ein+terminación) · p:i posesivo.
export const ADJ_CELLS = [];
TYPES.forEach((T) => CASES.forEach((C) => GENS.forEach((G) => {
  ADJ_CELLS.push(`a:${T}:${C}:${G}`);
})));
export const POS_CELLS = POSS.map((_, i) => "p:" + i);
export const ORDER = {};
ADJ_CELLS.forEach((k, i) => (ORDER[k] = i));       // primero der, luego ein, luego sin artículo
POS_CELLS.forEach((k, i) => (ORDER[k] = i * 4));
export const parseCell = (k) => { const [kind, T, C, G] = k.split(":"); return { kind, T, C, G }; };

// ---------------------------------------------------------------- generar frases
// Devuelve { tokens, gaps, before, after, … }. tokens: piezas del sintagma (texto o hueco).
function chooseNoun(T, C, G, needKinds) {
  let kind, noun;
  if (T === "none" && G !== "pl") {
    kind = "m";
    noun = pick(MASS.filter((x) => x.g === G));
  } else {
    const kinds = (needKinds || "pt").split("");
    kind = pick(kinds);
    noun = pick(NOUNS.filter((x) => x.k === kind && (G === "pl" || x.g === G)));
  }
  return { kind, noun };
}
function chooseTemplate(C, kind, noStart) {
  const list = TEMPLATES.filter((t) => t.c === C && t.k.includes(kind) && !(noStart && t.t.startsWith("_")));
  return pick(list);
}

// opts: { det: poner hueco en el artículo, adj: poner hueco en el adjetivo }
export function makeAdjQ(cell, opts) {
  const { T, C, G } = parseCell(cell);
  const { kind, noun } = chooseNoun(T, C, G);
  const tpl = chooseTemplate(C, kind, false);
  const adj = pick(ADJ.filter((a) => a.k.includes(kind)));
  const gaps = [];
  const tokens = [];
  if (T === "def") {
    const ans = DEF[C][G];
    if (opts.det) {
      tokens.push({ gap: gaps.length });
      gaps.push({ type: "word", options: DEF_OPTS.map((w) => ({ label: w, val: w })), answer: ans, cell: `d:def:${C}:${G}` });
    } else tokens.push({ text: ans });
  } else if (T === "ein") {
    const stem = pick(G === "pl" ? EIN_STEMS_PL : EIN_STEMS_SG);
    const end = EIN[C][G];
    if (opts.det) {
      tokens.push({ gap: gaps.length, stem });
      gaps.push({ type: "end", stem, options: EIN_OPTS.map((e) => ({ label: endLabel(e), val: e })), answer: end, cell: `d:ein:${C}:${G}` });
    } else tokens.push({ text: stem + end });
  }
  tokens.push({ gap: gaps.length, stem: adj.w });
  gaps.push({ type: "end", stem: adj.w, options: ADJ_OPTS.map((e) => ({ label: endLabel(e), val: e })), answer: ADJ_END[T][C][G], cell: cell });
  tokens.push({ text: nounForm(noun, C, G) });
  return finishQ({ cell, kind: "adj", T, C, G, tpl, noun, adj, tokens, gaps });
}

export function makePosQ(cell, opts) {
  const pi = Number(cell.split(":")[1]);
  const P = POSS[pi];
  const C = pick(CASES);
  const G = pick(GENS);
  const { kind, noun } = chooseNoun("ein", C, G);
  const tpl = chooseTemplate(C, kind, true);
  const end = EIN[C][G];
  const answer = possForm(P.stem, end);
  // opciones: la buena, la misma raíz con otras dos terminaciones y la raíz confundible
  const others = shuffle(EIN_OPTS.filter((e) => e !== end));
  const cand = [{ stem: P.stem, end }, { stem: P.stem, end: others[0] }, { stem: P.stem, end: others[1] }, { stem: P.conf, end }];
  const seenLabels = new Set();
  const options = [];
  for (const c of cand) {
    const label = possForm(c.stem, c.end);
    if (seenLabels.has(label)) continue;
    seenLabels.add(label);
    options.push({ label, val: label, stem: c.stem, end: c.end });
  }
  for (const e of others.slice(2)) {
    if (options.length >= 4) break;
    const label = possForm(P.stem, e);
    if (!seenLabels.has(label)) { seenLabels.add(label); options.push({ label, val: label, stem: P.stem, end: e }); }
  }
  shuffle(options);
  const gaps = [{ type: "word", owner: P, options, answer, cell, endCell: `d:ein:${C}:${G}`, stem: P.stem, end }];
  const tokens = [{ gap: 0 }];
  let adj = null;
  if (opts.adj) {
    adj = pick(ADJ.filter((a) => a.k.includes(kind)));
    tokens.push({ gap: 1, stem: adj.w });
    gaps.push({ type: "end", stem: adj.w, options: ADJ_OPTS.map((e) => ({ label: endLabel(e), val: e })), answer: ADJ_END.ein[C][G], cell: `a:ein:${C}:${G}` });
  }
  tokens.push({ text: nounForm(noun, C, G) });
  return finishQ({ cell, kind: "pos", T: "ein", C, G, tpl, noun, adj, tokens, gaps, P });
}

function finishQ(q) {
  const [before, after] = q.tpl.t.split("_");
  const verb = (s) => s.replace(/\{([^|}]*)\|([^}]*)\}/g, (_, sg, pl) => (q.G === "pl" ? pl : sg));
  q.before = verb(before);
  q.after = verb(after);
  q.initial = q.before === "";
  q.gaps.forEach((g) => { g.chosen = null; });
  q.active = 0;
  return q;
}

// Texto del token i con lo que se ha elegido (o la respuesta buena si solution).
function tokenText(q, tok, i, solution) {
  let s;
  if (tok.text != null) s = tok.text;
  else {
    const g = q.gaps[tok.gap];
    const v = solution ? g.answer : g.chosen;
    if (g.type === "word") s = v == null ? null : v;
    else s = v == null ? null : g.stem + v;
  }
  if (s != null && i === 0 && q.initial) s = cap(s);
  return s;
}
export function sentenceOf(q, solution) {
  const phrase = q.tokens.map((t, i) => tokenText(q, t, i, solution)).join(" ");
  return q.before + phrase + q.after;
}

// ---------------------------------------------------------------- explicaciones
export function adjRule(T, C, G) {
  const end = ADJ_END[T][C][G];
  const cg = `${CASE_ES[C]} ${GEN_ES[G]}`;
  if (T === "def") {
    return end === "e"
      ? `Tras ${DEF[C][G]} el artículo ya lo dice todo: el adjetivo solo pone -e. Pasa en nominativo singular y en acusativo femenino y neutro.`
      : `Con der/die/das, todo lo que no es nominativo singular ni acusativo f/n lleva -en (${cg}).`;
  }
  if (T === "ein") {
    if (C === "N" && G === "m") return "ein no dice si es masculino o neutro, así que el adjetivo pone la marca de der: -er.";
    if ((C === "N" || C === "A") && G === "n") return "ein no muestra el neutro, así que el adjetivo toma la -s de das: -es.";
    if ((C === "N" || C === "A") && G === "f") return "eine ya marca el femenino: el adjetivo solo pone -e.";
    return `Tras ein/kein/mein con terminación propia (${cg}), el adjetivo lleva -en.`;
  }
  if (C === "G" && (G === "m" || G === "n")) return "Sin artículo el adjetivo hace de artículo… salvo en genitivo masculino y neutro: el sustantivo ya lleva la -s, así que el adjetivo se queda en -en.";
  return `Sin artículo, el adjetivo hace de artículo y copia su final: ${DEF[C][G]} → -${end} (${cg}).`;
}
export function detRule(gap, q) {
  const cg = `${CASE_ES[q.C]} ${GEN_ES[q.G]}`;
  if (gap.type === "word") return `Artículo en ${cg}: ${DEF[q.C][q.G]}.`;
  const e = EIN[q.C][q.G];
  return `${gap.stem} en ${cg}: ${e ? "+" + e + " → " + gap.stem + e : "sin terminación (" + gap.stem + ")"}, como ${"ein" + e}.`;
}
export function posRule(gap, q) {
  const P = gap.owner;
  const e = EIN[q.C][q.G];
  let s = `${P.p.replace(" ·pl", " (ellos)")} → ${P.stem} (${P.es}). En ${CASE_ES[q.C]} ${GEN_ES[q.G]} termina como ein${e}: ${gap.answer}.`;
  if (P.stem === "euer" && e) s += " euer pierde la e: eure, euren, eurem, eurer.";
  if (P.p === "ihr") s += " ¡Ojo! El posesivo de ihr (vosotros) es euer, no ihr.";
  return s;
}
