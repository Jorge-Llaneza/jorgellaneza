import { shuffle } from '#lib/random.js';

// Repaso espaciado. Cada carta guarda m (nivel 0-5), s (cuándo cambió de nivel por última vez),
// t (cuándo se vio por última vez) y, dominada, r (repasos superados; sin él, ninguno).
// Para subir desde el nivel m hay que acertar cuando ya han pasado GAP[m] desde s; antes
// el acierto puntúa pero no sube, porque acertar cinco veces en una tarde no prueba que se recuerde.
// GAP[m] es también el plazo tras el que toca repasarla.
export const MAX_M = 5;           // aciertos para dominar una carta
export const MIN = 6e4, HOUR = 36e5, DAY = 864e5;
export const GAP = [0, 0, 10 * MIN, 20 * HOUR, 68 * HOUR]; // 20 h y 68 h: margen para jugar a otra hora
/** Repasos de una carta dominada: cada uno superado pasa al plazo siguiente, y el último se repite. */
export const REVIEWS = [21 * DAY, 60 * DAY, 180 * DAY];
// Lo que cuesta menos (traducir al español, der/die/das, plurales) empieza en el segundo plazo.
const EASY = ["dees", "genus", "plural"];
/** El plazo de una carta con el estado `st` ({ m, r }). */
export function gapOf(c, st) {
  if (st.m < MAX_M) return GAP[st.m];
  return REVIEWS[Math.min((EASY.includes(c.dir) ? 1 : 0) + (st.r ?? 0), REVIEWS.length - 1)];
}
export const NEW_CAP = 4;         // cartas nuevas como mucho por ronda
const LEARN_LVL = 3;              // por debajo de este nivel la carta está en aprendizaje
const LEARN_SHARE = 0.5;          // las que están en aprendizaje ocupan como mucho esta parte de la ronda

const isDue = (c, st, now) => now - (st.s ?? st.t) >= gapOf(c, st);

/**
 * Dominio de las cartas de un juego.
 * - `store()`: el objeto { clave: { m, s, t, r } } del progreso guardado.
 * - `key(carta)`: su clave en ese objeto.
 * - `item(carta)`: lo que no puede repetirse en una ronda (la palabra, aunque tenga varias cartas).
 * - `freshRank(carta)`: orden de las nuevas, de menor a mayor; sin él salen al azar.
 * - `onlyReady`: una carta que aún espera su plazo solo sale si no queda ninguna nueva ni con el plazo cumplido.
 * - `onLevel(clave, antes, ahora, nueva)`: se llama cuando una carta cambia de nivel; `nueva` si nunca se había visto.
 * - `onMiss(clave, nueva)`: se llama con cada fallo (`missM`), baje o no de nivel.
 */
export function createMastery({ store, key, item, freshRank, onlyReady = false, onLevel, onMiss }) {
  const state = (c) => store()[key(c)];
  const getM = (c) => { const st = state(c); return st ? st.m : 0; };
  // `r`: los repasos superados de una carta dominada. Al bajar de nivel se pierden y se empieza por el primero.
  function setM(c, m, r = 0) {
    const now = Date.now();
    const old = state(c);
    const from = old?.m ?? 0, hit = old?.hit, nueva = !old;
    const to = Math.max(0, Math.min(MAX_M, m));
    store()[key(c)] = { m: to, s: now, t: now, ...(hit && { hit: 1 }), ...(to === MAX_M && r && { r }) };
    if (to !== from) onLevel?.(key(c), from, to, nueva);
  }
  // Un fallo: la carta pasa al nivel `m` (más bajo, o el mismo si ya no puede bajar).
  function missM(c, m) {
    const nueva = !state(c);
    setM(c, m);
    onMiss?.(key(c), nueva);
  }
  // Se ha visto sin acierto limpio: no cambia el nivel ni el plazo.
  function seenM(c) { const st = state(c); if (st) st.t = Date.now(); else setM(c, 0); }
  // Acierto limpio: sube un nivel si ya tocaba (cap: hasta dónde puede subir este tipo de pregunta).
  function creditM(c, cap = MAX_M) {
    const st = state(c);
    if (!st || isDue(c, st, Date.now())) {
      const m = st ? st.m : 0;
      if (m < cap) return setM(c, m + 1);
      if (m === MAX_M && cap === MAX_M) return setM(c, m, (st.r ?? 0) + 1); // repaso superado: el siguiente, más tarde
    }
    seenM(c);
  }
  /** Un acierto limpio ahora la subiría de nivel. */
  function canRise(c, cap = MAX_M) { const st = state(c); return getM(c) < cap && (!st || isDue(c, st, Date.now())); }
  /** Está en el nivel máximo y ya le toca el repaso periódico. */
  function isRevision(c) { const st = state(c); return !!(st && st.m === MAX_M && isDue(c, st, Date.now())); }

  // Elige n cartas: primero hasta newLeft nuevas y las que toca practicar en aprendizaje (niveles
  // 0-2), sin pasar entre todas de LEARN_SHARE de la ronda para que las palabras recién añadidas no
  // la acaparen; luego los repasos que tocan (lo más flojo y lo más atrasado antes), luego el resto
  // (lo que hace más que no ves; con `onlyReady`, solo si no hay otras) y, si aún faltan, más de aprendizaje y más nuevas.
  function pickCards(cards, n, avoid = [], newLeft = NEW_CAP) {
    const now = Date.now();
    const fresh = [], learn = [], due = [], rest = [];
    cards.forEach((c) => {
      const st = state(c);
      if (!st) { fresh.push({ c, k: freshRank ? -freshRank(c) : Math.random() }); return; }
      let list = rest, w;
      if (isDue(c, st, now)) {
        list = st.m < LEARN_LVL ? learn : due;
        const gap = gapOf(c, st);
        const late = gap ? Math.min(4, (now - (st.s ?? st.t)) / gap) : 4;
        w = (MAX_M + 1 - st.m) ** 2 * late;
      } else {
        w = (MAX_M + 1 - st.m) * (1 + Math.min((now - st.t) / HOUR, 48));
      }
      list.push({ c, k: Math.random() ** (1 / w) });
    });
    const used = new Set(avoid);
    const out = [];
    const take = (list, max) => {
      for (const { c } of list) {
        if (out.length >= max) break;
        if (used.has(item(c))) continue;
        used.add(item(c));
        out.push(c);
      }
    };
    [fresh, learn, due, rest].forEach((l) => l.sort((a, b) => b.k - a.k));
    // Con una sola carta (Blitz, Überleben) el tope se aplica como probabilidad.
    const learnMax = n > 1 ? Math.round(n * LEARN_SHARE) : (Math.random() < LEARN_SHARE ? 1 : 0);
    take(fresh, Math.min(n, newLeft));
    take(learn, learnMax);
    take(due, n);
    if (!onlyReady || !(fresh.length + learn.length + due.length)) take(rest, n);
    take(learn, n);
    take(fresh, n);
    return shuffle(out);
  }

  // Cuántas palabras podrían subir de nivel ahora mismo con estas cartas. Cuentan las nuevas (como
  // mucho NEW_CAP por ronda) y las que ya han cumplido su plazo sin haber llegado al tope del modo
  // (cap). Una palabra cuenta una vez aunque tenga varias cartas. `next`: cuándo podrá la siguiente.
  function upInfo(cards, cap) {
    const now = Date.now();
    const words = new Map(); // palabra -> { k: 0 no puede, 1 nueva, 2 le toca; at: cuándo podrá }
    cards.forEach((c) => {
      const st = state(c);
      const w = words.get(item(c)) || { k: 0, at: Infinity };
      if (!st) w.k = Math.max(w.k, 1);
      else if (st.m < cap) {
        const at = (st.s ?? st.t) + gapOf(c, st);
        if (at <= now) w.k = 2; else w.at = Math.min(w.at, at);
      }
      words.set(item(c), w);
    });
    let due = 0, fresh = 0, next = Infinity;
    words.forEach((w) => { if (w.k === 2) due++; else if (w.k === 1) fresh++; else next = Math.min(next, w.at); });
    return { n: due + Math.min(fresh, NEW_CAP), next };
  }

  // Las subidas del día, para la barra de contenedores. `raised`: { clave: valor } de las cartas de hoy:
  // subida (1 si era nueva, 0 si no) o fallada (-2 si era nueva, -1 si no). Una carta fallada ya no cuenta
  // en todo el día, aunque luego se acierte: la pila pierde su hueco. `done`: palabras de estas cartas ya subidas. `total`: esas, más las que pueden subir antes
  // de medianoche, más las nuevas que quedan hasta NEW_CAP en el día (subir más agranda el total).
  function dayInfo(cards, cap, raised, now = Date.now()) {
    const midnight = new Date(now).setHours(24, 0, 0, 0);
    const done = new Set(), added = new Set(), due = new Set(), fresh = new Set(), failed = new Set();
    cards.forEach((c) => {
      const k = key(c), word = item(c), st = state(c);
      const v = raised[k];
      if (v === 1 || v === -2) added.add(word);
      if (v < 0) { failed.add(word); return; }
      if (v !== undefined) done.add(word);
      if (!st) fresh.add(word);
      else if (st.m < cap && (st.s ?? st.t) + gapOf(c, st) < midnight) due.add(word);
    });
    done.forEach((w) => { due.delete(w); fresh.delete(w); });
    due.forEach((w) => fresh.delete(w));
    failed.forEach((w) => fresh.delete(w));
    return { done: done.size, total: done.size + due.size + Math.min(fresh.size, Math.max(0, NEW_CAP - added.size)) };
  }

  return { state, getM, setM, missM, seenM, creditM, canRise, isRevision, pickCards, upInfo, dayInfo };
}
