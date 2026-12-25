import { clamp } from '#lib/math.js';
import { ARTS, HANDS, KINDS, SUBS, keyName } from './analysis.js';
import { decimal } from '#lib/lang.js';
import { tr } from './i18n.js';

// Una escala que se pide: { kind, key, hand, octs, dir, sub, bpm, metro, dyn, shape, art, ladder }.
// Las tomas guardadas antes de haber menores no tienen `kind`.
export const kindOf = (x) => x.kind || 'major';
export const DYN_NAMES = { pp: tr('pianissimo, muy suave'), mf: tr('mezzoforte, medio'), f: tr('forte, fuerte') };

/** "Do mayor", "La menor armónica", "Cromática desde Re". */
export const scaleTitle = (sp, names) => (kindOf(sp) === 'chrom' ? tr('Cromática desde {a}', { a: keyName(sp.key, names) }) : `${keyName(sp.key, names)} ${KINDS[kindOf(sp)].name}`);
export const subText = (n) => SUBS[n].name;
export function describeSpec(sp) {
  const metro = sp.metro === 'always' ? tr('con clic') : tr('clic solo en la cuenta');
  const shape = sp.shape === 'free' ? tr('con forma libre') : tr('plana');
  const art = sp.art && sp.art !== 'legato' ? ` · ${ARTS[sp.art]}` : '';
  return `${sp.octs} ${sp.octs === 1 ? tr('octava') : tr('octavas')}, ${sp.dir === 'up' ? tr('subiendo') : tr('sube y baja')}, ${HANDS[sp.hand]} · ${shape}${art} · ${metro}`;
}
/** Color de una puntuación. */
export const band = (v) => (v == null ? 'none' : v >= 80 ? 'hi' : v >= 55 ? 'mid' : 'lo');

export const fmt = (n) => String(Math.round(n));
export const signed = (n) => (n > 0 ? '+' : n < 0 ? '−' : '±') + Math.abs(Math.round(n));
export const dec = (n) => decimal(n.toFixed(1));

// ---------- escalera ----------
export const LADDER_STEP = 4;
export const ladderKey = (sp) => [kindOf(sp), sp.key, sp.hand, sp.sub, sp.art || 'legato'].join('|');

/** Una toma limpia sube el tempo de esa escala, una floja lo baja y las demás lo dejan igual. */
export function climb(sp, res, { bpmMin, bpmMax }) {
  const clean = !res.tooFew && res.accuracy >= 0.999 && res.vel.score >= 80 && res.time && res.time.score >= 80 && (!res.leg || res.leg.score >= 70);
  const poor = res.tooFew || res.accuracy < 0.85 || (res.vel && res.vel.score < 55) || (res.time && res.time.score < 55);
  const from = sp.bpm;
  const to = clean ? Math.min(bpmMax, from + LADDER_STEP) : poor ? Math.max(bpmMin, from - LADDER_STEP) : from;
  let text;
  if (clean) text = to > from ? tr('Limpia: la próxima vez, ♩={to}.', { to }) : tr('Limpia, y ya estás en el tope del rango (♩={to}). Sube el máximo en Ajustes.', { to });
  else if (poor) text = to < from ? tr('Ha costado: la próxima vez, más despacio, ♩={to}.', { to }) : tr('Ha costado, y ya estás en el mínimo (♩={to}): baja el mínimo en Ajustes o prueba con menos octavas.', { to });
  else text = tr('Casi: repite a ♩={to}. Sube cuando salgan todas las notas y 80 o más en intensidad y ritmo.', { to });
  return { to, text, tone: clean ? 'good' : poor ? 'warn' : 'info' };
}
export const ladderBpm = (sp, ladder, { bpmMin, bpmMax }) => {
  const v = ladder[ladderKey(sp)];
  return clamp(typeof v === 'number' ? v : bpmMin, bpmMin, bpmMax);
};
