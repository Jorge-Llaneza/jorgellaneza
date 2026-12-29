// Formas de los verbos: qué se acepta, en qué se falla y opciones falsas que parecen verdaderas.
import { foldDe, lev } from '#lib/german/text.js';
import { shuffle } from '#lib/random.js';

const VOWELS = /(ie|ei|au|äu|eu|[aeiouäöü])/g;
// du e ihr apenas se usan en Präteritum; sie no se pregunta porque puede ser ella o ellos.
const PAST_PERSONS = ["ich", "er", "wir"];
const UMLAUT = { a: "ä", o: "ö", u: "ü", ä: "a", ö: "o", ü: "u" };

/** «hat gegangen» */
export const perfect = (v) => `${v.aux} ${v.pp}`;
/** El Präteritum de una persona: er fuhr, wir fuhren, wir dachten. */
export const pastOf = (form, person) => (person === "wir" ? form + (form.endsWith("e") ? "n" : "en") : form);

/** Personas por las que se puede preguntar en un tiempo. */
export const personsOf = (v, dir) => (dir === "pres" ? Object.keys(v.pres) : dir === "prat" ? PAST_PERSONS : []);

/** La forma pedida: { answer, alt: [otras válidas] }. */
export function formOf(v, dir, person) {
  if (dir === "pres") return { answer: v.pres[person], alt: v.alt?.pres?.[person] || [] };
  if (dir === "prat") return { answer: pastOf(v.prat, person), alt: (v.alt?.prat || []).map((f) => pastOf(f, person)) };
  return { answer: v.pp, alt: v.alt?.pp || [] };
}

/** Las formas distintas de un tiempo (du isst y er isst son una sola). El participio no cambia: ninguna. */
export const formsOf = (v, dir) => [...new Set(personsOf(v, dir).map((p) => formOf(v, dir, p).answer))];

/** Raíz del infinitivo: fahr-, wander-. */
const stemOf = (v) => (v.de === "sein" ? "sei" : v.de === "tun" ? "tu" : v.de.replace(/en$/, ""));
const INSEPARABLE = /^(be|ge|er|ver|ent|emp|über)/;
const hasPrefix = (v) => v.de.length > 5 && INSEPARABLE.test(v.de) && !v.pp.startsWith("ge" + v.de.slice(0, 2));

/** Lo que sería la forma si el verbo fuera regular: du fahrst, fahrte, gefahrt. */
export function regular(v, dir, person) {
  const stem = stemOf(v);
  const e = /[td]$/.test(stem) ? "e" : "";
  if (dir === "pres") return person === "du" ? stem + e + (/[sßz]$/.test(stem) ? "t" : "st")
    : person === "er" || person === "ihr" ? stem + e + "t" : person === "ich" ? stem + "e" : stem + "en";
  if (dir === "prat") return pastOf(stem + e + "te", person);
  return (hasPrefix(v) ? "" : "ge") + stem + e + "t";
}

/** Cambia la vocal de la raíz (la última, sin contar la terminación `-e(n)`). */
function withVowel(form, vowel) {
  const tail = /[^aeiouäöü](en|e|te|ten)$/.exec(form)?.[1] || "";
  const body = form.slice(0, form.length - tail.length);
  const hits = [...body.matchAll(VOWELS)];
  const hit = hits[hits.length - 1];
  return hit ? body.slice(0, hit.index) + vowel + body.slice(hit.index + hit[0].length) + tail : form;
}
const vowelsOf = (s) => (s.toLowerCase().match(VOWELS) || []).join();

/** Tres formas falsas para las opciones: la regular, las de otras personas y las de otra vocal. */
export function decoys(v, dir, person) {
  const { answer, alt } = formOf(v, dir, person);
  const right = new Set([answer, ...alt].map((f) => f.toLowerCase()));
  const first = [regular(v, dir, person)];
  const more = [];
  if (dir === "pres") {
    // «er kannt»: ponerle la terminación que los modales no llevan
    if (person === "er" && !/t$/.test(answer)) first.push(answer + "t");
    more.push(...Object.values(v.pres), regular(v, dir, "ihr"));
    for (const x of ["i", "ie", "ä", "e"]) more.push(withVowel(answer, x));
    const flip = UMLAUT[(answer.match(/[aouäöü]/) || [])[0]];
    if (flip) first.push(withVowel(answer, flip));
  } else {
    const vowels = shuffle(["a", "o", "u", "i", "ie", "e"]);
    for (const x of vowels) more.push(withVowel(answer, x));
    if (dir === "prat") first.push(withVowel(answer, (v.pp.replace(/(en|t)$/, "").match(VOWELS) || ["a"]).pop()));
    else first.push(withVowel(answer, (v.prat.match(VOWELS) || ["a"]).filter((x) => x !== "e").pop() || "a"));
  }
  const out = [];
  for (const f of [...first, ...shuffle(more)]) {
    if (out.length === 3) break;
    // tres letras iguales seguidas delatan la opción falsa
    if (!f || right.has(f.toLowerCase()) || out.includes(f) || /(.)\1\1/.test(f)) continue;
    out.push(f);
  }
  return out;
}

/**
 * Corrige lo escrito. Una errata solo lo es si las vocales y el final están bien: en estos verbos, fallar
 * la vocal o la terminación es fallar la forma.
 */
export function checkForm(v, dir, person, input) {
  const a = foldDe(input);
  if (!a) return { kind: "empty" };
  const { answer, alt } = formOf(v, dir, person);
  if ([answer, ...alt].some((f) => foldDe(f) === a)) return { kind: "exact" };
  if (a === foldDe(regular(v, dir, person))) return { kind: "wrong", regular: true };
  const t = foldDe(answer);
  if (vowelsOf(a) === vowelsOf(t) && a.slice(-2) === t.slice(-2) && t.length >= 5 && lev(a, t) === 1) return { kind: "typo" };
  return { kind: "wrong" };
}

/** Frase partida por sus llaves: [{ text }, { gap }, …]. */
export const parts = (s) => s.split(/[{}]/).map((x, k) => (k % 2 ? { gap: x } : { text: x })).filter((p) => p.gap || p.text);
export const plain = (s) => s.replace(/[{}]/g, "");
