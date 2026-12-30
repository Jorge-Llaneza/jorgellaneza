import { foldDe, foldEs as fold, isTypo, missesUmlaut, plainEs } from '#lib/german/text.js';
import { shuffle } from '#lib/random.js';

export const ARTS = ["der", "die", "das"];
const SHORT_ART = { r: "der", e: "die", s: "das" }; // la notación de tus apuntes: r Ort, e Insel, s Meer

export const full = (n) => `${n.art} ${n.de}`;
// Algunos tienen más de un plural ("Banken, Bänke"): vale cualquiera.
export const plForms = (n) => n.pl.split(/\s*,\s*/);
export const plFull = (n) => plForms(n).map((p) => `die ${p}`).join(" / ");

// Terminaciones regulares: la palabra ya dice el artículo y el plural, así que no se preguntan.
// [terminación, artículo, lo que añade el plural]. Las excepciones (das Ende, die Mauer) no
// cumplen la regla y se siguen preguntando.
const REGULAR = [
  [/(ung|heit|keit|schaft|ion|tät|ik|ei|enz|anz|ur|in)$/, "die", (w) => w + (w.endsWith("in") ? "nen" : "en")],
  [/thek$/, "die", (w) => w + "en"],
  [/e$/, "die", (w) => w + "n"],
  [/(chen|lein)$/, "das", (w) => w],
  [/nis$/, "das", (w) => w + "se"],
  [/ment$/, "das", (w) => w + "e"],
  [/um$/, "das", (w) => w.slice(0, -2) + "en"],
  [/er$/, "der", (w) => w],
  [/(ling|ig)$/, "der", (w) => w + "e"],
  [/or$/, "der", (w) => w + "en"],
];
const ruleOf = (n) => REGULAR.find(([end, art]) => art === n.art && end.test(n.de));
export const regularGender = (n) => !!ruleOf(n);
export const regularPlural = (n) => !!ruleOf(n) && n.pl === ruleOf(n)[2](n.de);

// Español: sin artículo delante ("el pasado" = "pasado").
const foldEs = (s) => fold(plainEs(s).trim().replace(/^(el|la|los|las|lo|un|una|unos|unas)\s+/, ""));
export const esParts = (n) => n.es.split(/[\/,]/).map((x) => x.trim()).filter(Boolean);
const esOk = (n) => [...new Set([...esParts(n), ...n.ok].map(foldEs))];
export const sharesOk = (a, b) => esOk(a).some((x) => esOk(b).includes(x));

// "der Ort", "r Ort", "Ort", "DER ort"...
export function splitArticle(input) {
  const m = input.trim().match(/^(der|die|das|r|e|s)\s+(.+)$/i);
  if (!m) return { art: null, word: input.trim() };
  const a = m[1].toLowerCase();
  return { art: SHORT_ART[a] || a, word: m[2].trim() };
}
const startsLower = (word) => word[0] && word[0] === word[0].toLowerCase() && word[0] !== word[0].toUpperCase();

export function checkDe(nouns, input, noun) {
  const { art, word } = splitArticle(input);
  const a = foldDe(word);
  if (!a) return { kind: "empty" };
  const t = foldDe(noun.de);
  const lower = startsLower(word);
  const exact = a === t;
  if (!exact) {
    const other = nouns.find((n) => n !== noun && foldDe(n.de) === a);
    if (other) return { kind: sharesOk(other, noun) ? "synonym" : "wrong", other };
    if (!isTypo(a, t)) return { kind: "wrong" };
  }
  const umlaut = !exact && missesUmlaut(word, noun.de);
  if (!art) return { kind: "noart", typo: !exact, factor: exact ? 0.5 : 0.4, umlaut, lower };
  if (art !== noun.art) return { kind: "wrongart", art, lower };
  return { kind: exact ? "exact" : "typo", umlaut, lower, art: true };
}

// Plural: aquí la terminación y la diéresis son justo lo que se pregunta, así que la errata
// solo se perdona en la raíz; el final desde donde se separa del singular tiene que estar bien.
export function checkPlural(input, noun) {
  const { art, word } = splitArticle(input);
  const a = foldDe(word);
  if (!a) return { kind: "empty" };
  const sg = foldDe(noun.de), forms = plForms(noun), pls = forms.map(foldDe);
  const lower = startsLower(word);
  if (a === sg && !pls.includes(sg)) return { kind: "issingular" };
  let match = "exact", form = forms[pls.indexOf(a)];
  if (!form) {
    match = "typo";
    form = forms.find((f, k) => {
      const pl = pls[k];
      let p = 0;
      while (p < sg.length && sg[p] === pl[p]) p++;
      return isTypo(a, pl) && a.endsWith(pl.slice(Math.max(0, p - 1)));
    });
  }
  if (!form) return { kind: "wrong" };
  if (art && art !== "die") return { kind: "wrongart", art, lower, form };
  return { kind: match, umlaut: match === "typo" && missesUmlaut(word, form), lower, form };
}

export function checkEs(nouns, input, noun) {
  const a = foldEs(input);
  if (!a) return { kind: "empty" };
  const opts = esOk(noun);
  if (opts.includes(a)) return { kind: "exact" };
  const other = nouns.find((n) => n !== noun && esOk(n).includes(a));
  if (!other && opts.some((o) => isTypo(a, o))) return { kind: "typo" };
  return { kind: "wrong", other };
}

// Plurales falsos pero creíbles para las opciones: las terminaciones de siempre, con y sin diéresis.
const UML = { a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" };
function umlaut(w) {
  if (/(ung|heit|keit|schaft|ion|tät|ik|ur|um)$/.test(w)) return null;
  const m = w.match(/^(.*?)(au|[aouAOU])([^aeiouäöüAEIOUÄÖÜ]+)$/);
  if (!m) return null;
  const v = m[2] === "au" ? "äu" : UML[m[2]];
  return m[1] + v + m[3];
}
export function fakePlurals(noun) {
  const sg = noun.de;
  const u = umlaut(sg);
  const c = [sg, sg + "s"];
  if (/e$/.test(sg)) c.push(sg + "r");                  // Seite: Seites, Seiter
  else if (/(el|er)$/.test(sg)) c.push(sg + "n", sg + "e"); // Insel: Inseln, Insels, Insele
  else if (/en$/.test(sg)) c.push(sg + "e", sg + "er"); // Hafen: Hafens, Hafene, Hafener
  else c.push(sg + "e", sg + "en", sg + "er");
  if (u) c.push(u, ...(/(e|el|er|en)$/.test(sg) ? [] : [u + "e", u + "er"]));
  const right = plForms(noun).map(foldDe);
  return shuffle([...new Set(c)].filter((w) => !right.includes(foldDe(w)) && !/(.)\1\1/.test(w)));
}
