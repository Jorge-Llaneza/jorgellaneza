// Nivel de vocabulario activo según lo dominado en verben, der/die/das y worts. Activo: escribir la
// palabra en alemán a partir del español, así que solo cuenta la carta ES → DE en el nivel máximo.
import { MAX_M } from '#lib/german/mastery.js';

/** Palabras activas que pide cada nivel. Hasta B1, más o menos las listas del Goethe; luego, estimación. */
export const LEVELS = [
  { name: 'A1', words: 650 },
  { name: 'A2', words: 1300 },
  { name: 'B1', words: 2400 },
  { name: 'B2', words: 4000 },
  { name: 'C1', words: 6000 },
  { name: 'C2', words: 10000 },
];
export const WINDOW = 14; // días de los que sale el ritmo

const midnight = (t) => new Date(t).setHours(0, 0, 0, 0);

/**
 * `decks`: [{ mastery, keys }], el progreso guardado de cada juego y las claves de sus cartas ES → DE.
 * Devuelve las dominadas (`total`), las ganadas en los últimos WINDOW días (`recent`) y cuántas había
 * al final de cada uno de ellos y justo antes (`history`, WINDOW + 1 puntos; el último es hoy).
 *
 * Una carta es reciente si está dominada sin ningún repaso superado (el primero llega a los 21 días) y
 * subió dentro del plazo: así no hace falta guardar nada más.
 */
export function activeVocab(decks, now = Date.now()) {
  const today = midnight(now);
  const gained = Array(WINDOW).fill(0);
  let total = 0, recent = 0;
  for (const { mastery, keys } of decks) {
    for (const key of keys) {
      const st = mastery[key];
      if (st?.m !== MAX_M) continue;
      total++;
      // round: con el cambio de hora un día no dura 24 h
      const ago = Math.round((today - midnight(st.s ?? st.t)) / 864e5);
      if (st.r || ago >= WINDOW) continue;
      recent++;
      gained[WINDOW - 1 - Math.max(0, ago)]++;
    }
  }
  const history = [total - recent];
  for (const n of gained) history.push(history.at(-1) + n);
  return { total, recent, history };
}

/**
 * El nivel alcanzado (`level`, null antes del primero) y los que faltan (`ahead`), cada uno con las
 * palabras que le faltan y, al ritmo de los últimos WINDOW días, en cuántos días y cuándo llega
 * (`days` y `date` null si no se ha dominado ninguna en ese tiempo).
 */
export function forecast({ total, recent }, now = Date.now()) {
  const perDay = recent / WINDOW;
  const level = LEVELS.findLast((l) => total >= l.words) ?? null;
  const ahead = LEVELS.filter((l) => total < l.words).map((l) => {
    const missing = l.words - total;
    // multiplicando antes de dividir no se cuela un día de más por los decimales
    const days = recent ? Math.ceil((missing * WINDOW) / recent) : null;
    const date = days === null ? null : new Date(new Date(now).setDate(new Date(now).getDate() + days));
    return { ...l, missing, days, date };
  });
  return { level, ahead, perDay };
}
