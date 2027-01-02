// What there is to learn and in which exercises, no state.
import { LAB_TRY, SECTIONS } from './data.js';
import * as PR from './engine.js';
import { tr } from './i18n.js';

export const HAND = { R: tr('derecha'), L: tr('izquierda'), F: tr('pie') };
export const SHORT = { R: tr('der'), L: tr('izq'), F: tr('pie') };
export const LANES = ['R', 'L', 'F'];

export const INFO = {};
export const ORDER = [];
const FAMILY = {};
for (const s of SECTIONS) for (const f of s.families) for (const it of f.items) { INFO[it.id] = it; ORDER.push(it.id); FAMILY[it.id] = f.note ?? ''; }
/** What its family has in common, for the families that have something to say. */
export const familyOf = (id) => FAMILY[id] ?? '';

/** The same rhythm with the hands changed over, and back. */
export const isTurned = (id) => id.endsWith('x');
export const turn = (id) => (isTurned(id) ? id.slice(0, -1) : id + 'x');
/** What the route says about a rhythm, whichever way round the hands are. */
export const infoOf = (id) => INFO[isTurned(id) ? turn(id) : id];

export const nameOf = (id) => (isTurned(id) ? nameOf(turn(id)) + tr(', manos cambiadas') : INFO[id] ? INFO[id].name : labelOf(id));
export function labelOf(id) {
  if (isTurned(id)) return labelOf(turn(id)) + tr(', manos cambiadas');
  const own = LAB_TRY.find((t) => t[0] === id);
  if (own) return own[1];
  const p = PR.parse(id);
  if (p.kind === 'group') return p.R.join('+') + tr(' contra ') + p.L.join('+') + (p.rot ? tr(', desde ') + (p.rot + 1) : '');
  return p.a + ':' + p.b + (p.c ? ':' + p.c : '') + (p.off ? ' +' + p.off : '');
}
/** Short label: the ratio, or the name for grouped patterns (their id is long). */
export const bigOf = (id) => (id[0] === 'g' ? nameOf(id) : labelOf(id));
export const itemHash = (id) => '#/i/' + encodeURIComponent(id);

export const STEPS = {
  comp: { name: tr('El ritmo entero'), desc: tr('Con un solo dedo, tocas seguidos todos los golpes de las dos manos.') },
  izq: { name: tr('Solo la izquierda'), desc: tr('La app lleva la derecha. Tú pones la izquierda encima.') },
  der: { name: tr('Solo la derecha'), desc: tr('La app lleva la izquierda. Tú pones la derecha encima.') },
  dos: { name: tr('Dos manos con guía'), desc: tr('Tocas las dos y la app suena por debajo.') },
  entra: { name: tr('Entrar y salir'), desc: tr('Dos vueltas tocando solo el pulso, dos con las dos manos, y otra vez.') },
  cambio: { name: tr('Cambiar en marcha'), desc: tr('Dos vueltas con las manos iguales, dos de polirritmo, y otra vez. Así aparece en las partituras.') },
  solo: { name: tr('Sin red'), desc: tr('Dos vueltas con guía, y después silencio: sigues tú.') },
  inv: { name: tr('Manos cambiadas'), desc: tr('La izquierda toca lo de la derecha, y al revés. A las tres vueltas se va la guía.') },
  solo3: { name: tr('Las manos sin red'), desc: tr('Dos vueltas con guía. Después la app solo lleva el pie y las manos son cosa tuya.') },
  pie: { name: tr('Solo el pie'), desc: tr('La app lleva las manos. El pie es la barra espaciadora, el pedal o el botón ancho de abajo.') },
  pieiz: { name: tr('Pie e izquierda'), desc: tr('La app lleva la derecha.') },
  pieder: { name: tr('Pie y derecha'), desc: tr('La app lleva la izquierda.') },
  tres: { name: tr('Las tres voces'), desc: tr('Las dos manos y el pie, con la app sonando por debajo.') },
};
// Changing from equal hands to the polyrhythm only makes sense when the left is a plain pulse
// that the right can copy.
const hasChange = (p) => p.kind === 'ratio' && !p.off && p.b > 1;
// A plain figure is its own whole rhythm; with the hands changed over, the whole rhythm is the one already learnt the other way round.
export function stepsFor(p) {
  if (p.lanes.F) return ['izq', 'der', 'dos', 'solo3', 'pie', 'pieiz', 'pieder', 'tres'];
  const go = hasChange(p) ? 'cambio' : 'entra';
  const own = INFO[p.id];
  return p.turned || own?.mirror || own?.short ? ['der', 'dos', go, 'solo'] : ['comp', 'izq', 'der', 'dos', go, 'solo', 'inv'];
}
/** Steps with the guide gone: the ones reviews use and the ones that raise the tempo. */
export const HARD = ['solo', 'solo3', 'inv', 'tres'];

/** A syllable of a phrase, without its trailing comma or space. */
export const clean = ([text]) => text.trim().replace(/,$/, '');
export const noteName = (m) => [tr('do'), tr('do♯'), tr('re'), tr('mi♭'), tr('mi'), tr('fa'), tr('fa♯'), tr('sol'), tr('la♭'), tr('la'), tr('si♭'), tr('si')][m % 12] + (Math.floor(m / 12) - 1) + (m === 60 ? tr(' (do central)') : '');
export const describe = (p) => LANES.filter((l) => p.lanes[l]).map((l) => HAND[l] + ': ' + p.lanes[l].length + tr(' golpes')).join(', ') + tr(', en ') + p.grid + tr(' partes');
