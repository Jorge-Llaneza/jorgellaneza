// La barra de contenedores de las subidas de hoy: dónde va cada uno y cómo lo coloca la grúa.
// El DOM lo pone components/Cargo.svelte.

const MAX_COLS = 4;
const DENSE_COLS = 8; // con un atraso enorme en una pantalla baja
const DENSE_H = 5;    // por debajo de este alto de fila se pasa de MAX_COLS
const MAX_H = 40;   // alto de un contenedor cuando sobra sitio
const MIN_H = 9;    // antes de bajar de aquí se abre otra columna

/** Rejilla de `total` huecos en `width` × `height`: las menos columnas que den contenedores visibles, sin salirse. */
export function layout(total, width, height) {
  let cols = 0, rows = 0;
  const more = () => { cols++; rows = Math.max(1, Math.ceil(total / cols)); };
  do more(); while (cols < MAX_COLS && height / rows - 2 < MIN_H);
  while (cols < DENSE_COLS && height / rows < DENSE_H) more();
  const gap = height / rows < MIN_H ? 1 : 2;
  return { cols, rows, gap, w: (width - gap * (cols - 1)) / cols, h: Math.max(1, Math.min(MAX_H, height / rows - gap)) };
}

/** Esquina del hueco `k`, que se llenan de abajo arriba. */
export const slotAt = (k, { cols, w, h, gap }, height) => ({
  x: (k % cols) * (w + gap),
  y: height - (Math.floor(k / cols) + 1) * (h + gap),
});

const HOOK = 8;     // cable recogido
const AIR = 1.7;    // tamaño del contenedor mientras viene por el aire

const run = (el, frames, ms, easing = "linear") => el.animate(frames, { duration: ms, easing, fill: "forwards" });

/**
 * La grúa lleva un contenedor hasta `to` ({ x, y } dentro de la pila, que empieza `rail` px bajo el carril).
 * `rig`: el carro, con su `cable` y su `load`. `land()` se llama al posarlo. `speed` > 1 si hay cola.
 */
export async function deliver({ rig, cable, load }, to, { rail, width, w }, land, speed = 1) {
  const from = (width - w) / 2;
  const down = to.y + rail;
  const at = (x) => `translateX(${x}px)`;
  const hang = (len, scale = 1, turn = 0) => `translateY(${len}px) rotate(${turn}deg) scale(${scale})`;
  rig.style.visibility = "visible";
  load.style.visibility = "visible";
  try {
    // sale del carril balanceándose y el carro corre hasta su columna
    run(cable, [{ transform: `scaleY(${HOOK})` }], 1);
    run(rig, [{ transform: at(from), opacity: 0 }, { transform: at(from), opacity: 1, offset: 0.25 }, { transform: at(to.x), opacity: 1 }], 340 / speed, "ease-in-out");
    await run(load, [
      { transform: hang(HOOK, AIR * 1.15, 0) },
      { transform: hang(HOOK, AIR, -14), offset: 0.3 },
      { transform: hang(HOOK, AIR, 11), offset: 0.65 },
      { transform: hang(HOOK, AIR, -4) },
    ], 340 / speed, "ease-in-out").finished;
    // baja: el cable y la carga con la misma curva, para que no se separen
    const ease = "cubic-bezier(.55, 0, .75, .6)";
    run(cable, [{ transform: `scaleY(${HOOK})` }, { transform: `scaleY(${down})` }], 420 / speed, ease);
    await run(load, [{ transform: hang(HOOK, AIR, -4) }, { transform: hang(down) }], 420 / speed, ease).finished;
    load.style.visibility = "hidden";
    land();
    // el gancho vuelve arriba
    run(cable, [{ transform: `scaleY(${down})` }, { transform: `scaleY(${HOOK})` }], 260 / speed, "ease-out");
    await run(rig, [{ transform: at(to.x), opacity: 1 }, { transform: at(to.x), opacity: 1, offset: 0.6 }, { transform: at(to.x), opacity: 0 }], 260 / speed).finished;
  } catch { /* se ha salido de la ronda a media maniobra */ }
  rig.style.visibility = "hidden";
}

/** El golpe al posarse: el contenedor se aplasta y rebota. */
export function thud(el) {
  el?.animate([
    { transform: "scale(1.35, .55)", filter: "brightness(1.9)" },
    { transform: "scale(.9, 1.2) translateY(-5px)", offset: 0.35 },
    { transform: "scale(1.08, .92)", offset: 0.65 },
    { transform: "none", filter: "none" },
  ], { duration: 420, easing: "ease-out" });
}

/** Día completo: una ola recorre la pila de abajo arriba. */
export function wave(els) {
  els.forEach((el, k) => el?.animate([
    { transform: "none", filter: "none" },
    { transform: "translateY(-7px) scale(1.12)", filter: "brightness(1.8)", offset: 0.4 },
    { transform: "none", filter: "none" },
  ], { duration: 520, delay: 250 + k * Math.min(45, 900 / els.length), easing: "ease-in-out" }));
}
