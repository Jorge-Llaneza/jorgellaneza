// Comparar lo que escribe el jugador con la respuesta, sin acentos ni mayúsculas.

export function foldDe(s) {
  return s.toLowerCase()
    .replace(/ß/g, "ss").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z]/g, "");
}
// Igual pero quitando las diéresis en vez de transcribirlas (para detectar "uberqueren").
export function stripDe(s) {
  return s.toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]/g, "");
}
/** ¿A la palabra solo le faltan las diéresis? */
export const missesUmlaut = (input, word) => /[äöüß]/.test(word) && stripDe(input) === stripDe(word);

/** Español en minúsculas y sin acentos, pero con su ñ. */
export function plainEs(s) {
  return s.toLowerCase().replace(/ñ/g, "n~").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/n~/g, "ñ");
}
/** Solo letras y cifras: hay respuestas como «112» (Notruf). */
export const foldEs = (s) => plainEs(s).replace(/[^a-zñ0-9]/g, "");

export function lev(a, b) {
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}
/** Erratas que se perdonan según lo larga que sea la palabra. */
export const tolerance = (t) => (t.length >= 11 ? 2 : t.length >= 4 ? 1 : 0);
export const isTypo = (a, t) => lev(a, t) <= tolerance(t);
