export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
/** Resto siempre positivo. */
export const mod = (n, m) => ((n % m) + m) % m;

export const sum = (a) => a.reduce((x, y) => x + y, 0);
export const mean = (a) => (a.length ? sum(a) / a.length : 0);

/** Desviación típica; 0 con menos de dos valores. */
export function sd(a) {
  if (a.length < 2) return 0;
  const m = mean(a);
  return Math.sqrt(sum(a.map((x) => (x - m) * (x - m))) / a.length);
}

/** Mediana; `empty` si no hay valores. */
export function median(a, empty = 0) {
  if (!a.length) return empty;
  const s = a.slice().sort((x, y) => x - y), h = s.length >> 1;
  return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2;
}
