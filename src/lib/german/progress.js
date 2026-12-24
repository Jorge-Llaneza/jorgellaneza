import { dayKey } from '#lib/dates.js';

/** Días y racha. `S` es el progreso guardado: { streak, lastDay, todayDate, todayXp }. */
function yesterdayKey() { const d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d); }
export function rollDay(S) { const t = dayKey(); if (S.todayDate !== t) { S.todayDate = t; S.todayXp = 0; } }
export function touchStreak(S) {
  const t = dayKey();
  if (S.lastDay === t) return;
  S.streak = S.lastDay === yesterdayKey() ? S.streak + 1 : 1;
  S.lastDay = t;
}
export const liveStreak = (S) => (S.lastDay === dayKey() || S.lastDay === yesterdayKey() ? S.streak : 0);

/** Niveles a lo largo de una ruta: `stops` son las paradas y `need(n)` los XP para pasar del nivel n. */
export function createLevels(stops, need) {
  return (xp) => {
    let lvl = 1, base = 0;
    while (lvl < stops.length && xp >= base + need(lvl)) { base += need(lvl); lvl++; }
    return { lvl, into: xp - base, need: lvl < stops.length ? need(lvl) : null, stop: stops[lvl - 1], next: stops[lvl] };
  };
}

/** Parte del nivel recorrida, en % (100 al final de la ruta). */
export const levelPct = (L) => (L.need ? (L.into / L.need) * 100 : 100) + "%";
