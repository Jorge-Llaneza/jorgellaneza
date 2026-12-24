/** Entero al azar entre 0 y n − 1. */
export const rand = (n) => Math.floor(Math.random() * n);
export const pick = (a) => a[rand(a.length)];

/** Baraja la propia lista y la devuelve. */
export function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** Copia barajada: la lista original no cambia. */
export const shuffled = (a) => shuffle(a.slice());
