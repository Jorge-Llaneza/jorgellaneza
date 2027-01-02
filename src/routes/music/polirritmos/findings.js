// What a take is told: which hit slips, by how much, and what to do about it.
import { HAND, LANES, SHORT, STEPS, clean, infoOf, noteName } from './course.js';
import { tr } from './i18n.js';

// Late by the same amount in both hands: headphones or screen, not the player. Early is never the
// equipment.
export const equipment = (r) => r.bias > 0.035 && Math.abs(r.flam) < 0.03 && Math.max(...Object.values(r.sides)) - Math.min(...Object.values(r.sides)) < 0.03;

const ORD = [tr('primer'), tr('segundo'), tr('tercer'), tr('cuarto'), tr('quinto'), tr('sexto'), tr('séptimo'), tr('octavo'), tr('noveno')];
const ord = (i) => (ORD[i] ? ORD[i] + tr(' golpe') : tr('golpe ') + (i + 1));
function where(t, s) {
  const words = t.p.comp.length && infoOf(t.id)?.say;
  if (s.lane === 'C') return words ? tr('El golpe de «{a}»', { a: clean(words[s.i]) }) : tr('El {a} del ritmo entero', { a: ord(s.i) });
  return tr('El {a} {b}', { a: ord(s.i), b: s.lane === 'F' ? tr('del pie') : tr('de la ') + HAND[s.lane] });
}
// The hit of the other voice closest to this one, to say what it should follow or precede.
function neighbour(t, s) {
  if (s.lane === 'C') return '';
  let best = null;
  LANES.forEach((l) => { if (l !== s.lane && t.p.lanes[l]) t.p.lanes[l].forEach((q, i) => {
    let d = s.pos - q;
    if (d > t.p.grid / 2) d -= t.p.grid; else if (d < -t.p.grid / 2) d += t.p.grid;
    if (!best || Math.abs(d) < Math.abs(best.d)) best = { d, l, i };
  }); });
  if (!best) return '';
  const who = tr('el {a} {b}', { a: ord(best.i), b: best.l === 'F' ? tr('del pie') : tr('de la ') + HAND[best.l] });
  if (!best.d) return tr('Va a la vez que {who}.', { who });
  return tr('Su sitio está {a} ms {b} d{who}.', { a: Math.round((Math.abs(best.d) / t.p.grid) * t.cyc * 1000), b: best.d > 0 ? tr('después') : tr('antes'), who });
}
// The hand that doesn't keep the pulse.
const other = (t) => (t.p.pulse === 'L' ? 'R' : 'L');
// In a transition: did that hand keep copying the pulse after the change?
function stayed(t) {
  if (!t.same) return false;
  const h = other(t), taps = t.exp.filter((e) => e.lane === h && e.tap !== null).map((e) => e.tap).concat(t.matcher.extras.filter((e) => e.lane === h).map((e) => e.t));
  let n = 0, on = 0;
  taps.forEach((x) => {
    const c = Math.floor((x - t.start) / t.cyc + 0.02), f = (x - t.start) / t.cyc - c;
    if (c < 0 || c >= t.cycles || t.alt(c)) return;
    n++;
    if (t.same.lanes[h].some((q) => Math.abs(f - q / t.p.grid) * t.cyc < 0.07)) on++;
  });
  return n >= t.p.nPulse * 2 && on / n > 0.85;
}
/** Up to three { text, tip }, and the `spot` to point at in the drawing. split: MIDI note where the right hand starts. */
export function findings(t, r, split) {
  const out = [], tolMs = r.tol * 1000;
  const spots = r.spots.filter((s) => s.n >= 2);
  const missing = spots.filter((s) => s.miss / s.n >= 0.5).sort((a, b) => b.miss - a.miss)[0];
  let spot = null;
  const pick = (s) => { spot ??= s; };
  const done = () => ({ list: out.slice(0, 3).map(([text, tip]) => ({ text, tip })), spot });
  const mute = ['L', 'R'].find((l) => t.input === 'midi' && r.lanes[l] && !r.lanes[l].got);
  // One whole hand off: say so, and don't blame the other one for being "early".
  const gap = r.sides.R !== undefined && r.sides.L !== undefined ? r.sides.R - r.sides.L : 0, lag = Math.abs(gap) > 0.03;
  if (mute) out.push([tr('No ha llegado ninguna nota de la {a}.', { a: HAND[mute] }), tr('Para la app, la derecha empieza en {a}. Puedes cambiarlo en Ajustes.', { a: noteName(split) })]);
  else if (stayed(t)) out.push([tr('No has cambiado: la {b} ha seguido igual que la {a}.', { a: HAND[t.p.pulse], b: HAND[other(t)] }), tr('Prepara el cambio en la vuelta anterior: di por dentro el ritmo nuevo antes de tocarlo.')]);
  else if (r.missed > r.n * 0.4) out.push([tr('Se han perdido muchos golpes.'), tr('Baja el tempo o vuelve al ejercicio anterior; con la mitad de velocidad se aprende igual.')]);
  else if (missing) { out.push([tr('{a} se te pierde.', { a: where(t, missing) }), neighbour(t, missing)]); pick(missing); }
  const words = infoOf(t.id)?.say;
  const uneven = t.p.comp.length > 2 && r.even > 0.45;
  if (out.length && (mute || stayed(t))) return done();
  if (lag) {
    const h = Math.abs(r.sides.R) > Math.abs(r.sides.L) ? 'R' : 'L', late = r.sides[h] > r.sides[h === 'R' ? 'L' : 'R'];
    out.push([tr('Toda la {a} llega {b} ms {c} respecto a la otra mano.', { a: HAND[h], b: Math.round(Math.abs(gap) * 1000), c: late ? tr('tarde') : tr('pronto') }), tr('Fíjate en el golpe en que coinciden: tienen que sonar como uno solo.')]);
  } else if (uneven) out.push([tr('Los estás tocando casi todos a la misma distancia.'), words ? tr('Este ritmo tiene huecos largos y cortos. Dilo en voz alta con la app, «{a}», y toca lo que dices.', { a: words.map((w) => w[0]).join('') }) : tr('Este ritmo tiene huecos largos y cortos. Vuelve a escucharlo despacio y di qué mano toca en cada golpe.')]);
  else if (r.squash) {
    const q = r.squash, nm = (x) => (x.lanes.length > 1 ? tr('el golpe de las dos manos') : x.lanes[0] === 'C' ? (words ? '«' + clean(words[t.p.comp.indexOf(x.pos)]) + '»' : tr('golpe ') + (t.p.comp.indexOf(x.pos) + 1)) : SHORT[x.lanes[0]]);
    out.push([tr('Aprietas demasiado {a} y {b}: entre esos dos golpes tiene que haber {c} ms y dejas {d}.', { a: nm(q.a), b: nm(q.b), c: Math.round(q.want * 1000), d: Math.max(0, Math.round(q.got * 1000)) }), tr('Baja el tempo hasta que oigas los dos golpes separados.')]);
    pick({ lane: q.b.lanes[0], pos: q.b.pos });
  }
  const own = (s) => s.mean - r.rest; // without what the whole take is late or early
  const worst = spots.filter((s) => s.errs.length >= 2 && Math.abs(own(s)) > Math.max(0.015, 0.4 * r.tol)).sort((a, b) => Math.abs(own(b)) - Math.abs(own(a)))[0];
  if (worst && !uneven && !lag) { out.push([tr('{a} llega {b} ms {c} respecto al resto.', { a: where(t, worst), b: Math.abs(Math.round(own(worst) * 1000)), c: own(worst) < 0 ? tr('pronto') : tr('tarde') }), (own(worst) < 0 ? tr('Espera un poco más. ') : tr('Adelántalo un poco. ')) + neighbour(t, worst)]); pick(worst); }
  if (Math.abs(r.flam) > 0.025 && !lag) out.push([tr('Cuando van juntas, la {a} llega {b} ms antes.', { a: r.flam > 0 ? tr('izquierda') : tr('derecha'), b: Math.abs(Math.round(r.flam * 1000)) }), tr('Que caigan a la vez: esa coincidencia es tu referencia para todo lo demás.')]);
  if (Math.abs(r.drift) > 0.03) out.push([tr('Sin guía {a} un {b} %.', { a: r.drift > 0 ? tr('frenas') : tr('corres'), b: Math.abs(r.drift * 100).toFixed(0) }), tr('No resta puntos si la proporción entre las manos se mantiene.')]);
  if (r.lanes.R && r.lanes.L) {
    const a = r.lanes.R.sd * 1000, b = r.lanes.L.sd * 1000;
    if (Math.max(a, b) > 18 && Math.max(a, b) > 1.6 * Math.min(a, b)) out.push([tr('La {a} baila más: ±{b} ms, frente a ±{c} de la otra.', { a: a > b ? tr('derecha') : tr('izquierda'), b: Math.round(Math.max(a, b)), c: Math.round(Math.min(a, b)) }), tr('Repite «{name}» unas cuantas veces.', { name: STEPS[(a > b) !== !!t.p.swapped ? 'der' : 'izq'].name })]);
  }
  if (r.extras) out.push([tr('{extras} {a} de más.', { extras: r.extras, a: r.extras === 1 ? tr('golpe') : tr('golpes') }), '']);
  if (equipment(r)) out.push([tr('{a} {b} ms tarde en todos los golpes por igual.', { a: t.mine.length > 1 ? tr('Las dos manos llegan') : tr('Llegas'), b: Math.round(r.bias * 1000) }), tr('Suele ser el retardo de los auriculares o de la pantalla, no tú. Puedes descontarlo con el botón de arriba.')]);
  else if (r.bias < -0.045) out.push([tr('Vas {a} ms por delante del sonido.', { a: Math.abs(Math.round(r.bias * 1000)) }), tr('Escucha y toca con el golpe, no antes.')]);
  if (!out.length) out.push([tr('Sin fallos que señalar: el margen era de ±{a} ms.', { a: Math.round(tolMs) }), '']);
  return done();
}
