// What a take is told: which hit slips, by how much, and what to do about it.
import { HAND, INFO, LANES, SHORT, STEPS, clean, noteName } from './course.js';

// Late by the same amount in both hands: headphones or screen, not the player. Early is never the
// equipment.
export const equipment = (r) => r.bias > 0.035 && Math.abs(r.flam) < 0.03 && Math.max(...Object.values(r.sides)) - Math.min(...Object.values(r.sides)) < 0.03;

const ORD = ['primer', 'segundo', 'tercer', 'cuarto', 'quinto', 'sexto', 'séptimo', 'octavo', 'noveno'];
const ord = (i) => (ORD[i] ? ORD[i] + ' golpe' : 'golpe ' + (i + 1));
function where(t, s) {
  const words = t.p.comp.length && INFO[t.id] && INFO[t.id].say;
  if (s.lane === 'C') return words ? `El golpe de «${clean(words[s.i])}»` : `El ${ord(s.i)} del ritmo entero`;
  return `El ${ord(s.i)} ${s.lane === 'F' ? 'del pie' : 'de la ' + HAND[s.lane]}`;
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
  const who = `el ${ord(best.i)} ${best.l === 'F' ? 'del pie' : 'de la ' + HAND[best.l]}`;
  if (!best.d) return `Va a la vez que ${who}.`;
  return `Su sitio está ${Math.round((Math.abs(best.d) / t.p.grid) * t.cyc * 1000)} ms ${best.d > 0 ? 'después' : 'antes'} d${who}.`;
}
// In a transition: did the right hand keep copying the other one after the change?
function stayed(t) {
  if (!t.same) return false;
  const taps = t.exp.filter((e) => e.lane === 'R' && e.tap !== null).map((e) => e.tap).concat(t.matcher.extras.filter((e) => e.lane === 'R').map((e) => e.t));
  let n = 0, on = 0;
  taps.forEach((x) => {
    const c = Math.floor((x - t.start) / t.cyc + 0.02), f = (x - t.start) / t.cyc - c;
    if (c < 0 || c >= t.cycles || t.alt(c)) return;
    n++;
    if (t.same.lanes.R.some((q) => Math.abs(f - q / t.p.grid) * t.cyc < 0.07)) on++;
  });
  return n >= t.p.lanes.L.length * 2 && on / n > 0.85;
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
  if (mute) out.push([`No ha llegado ninguna nota de la ${HAND[mute]}.`, `Para la app, la derecha empieza en ${noteName(split)}. Puedes cambiarlo en Ajustes.`]);
  else if (stayed(t)) out.push([`No has cambiado: la derecha ha seguido igual que la ${HAND[t.p.pulse]}.`, 'Prepara el cambio en la vuelta anterior: di por dentro el ritmo nuevo antes de tocarlo.']);
  else if (r.missed > r.n * 0.4) out.push(['Se han perdido muchos golpes.', 'Baja el tempo o vuelve al ejercicio anterior; con la mitad de velocidad se aprende igual.']);
  else if (missing) { out.push([`${where(t, missing)} se te pierde.`, neighbour(t, missing)]); pick(missing); }
  const words = INFO[t.id] && INFO[t.id].say;
  const uneven = t.p.comp.length > 2 && r.even > 0.45;
  if (out.length && (mute || stayed(t))) return done();
  if (lag) {
    const h = Math.abs(r.sides.R) > Math.abs(r.sides.L) ? 'R' : 'L', late = r.sides[h] > r.sides[h === 'R' ? 'L' : 'R'];
    out.push([`Toda la ${HAND[h]} llega ${Math.round(Math.abs(gap) * 1000)} ms ${late ? 'tarde' : 'pronto'} respecto a la otra mano.`, 'Fíjate en el golpe en que coinciden: tienen que sonar como uno solo.']);
  } else if (uneven) out.push(['Los estás tocando casi todos a la misma distancia.', words ? `Este ritmo tiene huecos largos y cortos. Dilo en voz alta con la app, «${words.map((w) => w[0]).join('')}», y toca lo que dices.` : 'Este ritmo tiene huecos largos y cortos. Vuelve a escucharlo despacio y di qué mano toca en cada golpe.']);
  else if (r.squash) {
    const q = r.squash, nm = (x) => (x.lanes.length > 1 ? 'el golpe de las dos manos' : x.lanes[0] === 'C' ? (words ? '«' + clean(words[t.p.comp.indexOf(x.pos)]) + '»' : 'golpe ' + (t.p.comp.indexOf(x.pos) + 1)) : SHORT[x.lanes[0]]);
    out.push([`Aprietas demasiado ${nm(q.a)} y ${nm(q.b)}: entre esos dos golpes tiene que haber ${Math.round(q.want * 1000)} ms y dejas ${Math.max(0, Math.round(q.got * 1000))}.`, 'Baja el tempo hasta que oigas los dos golpes separados.']);
    pick({ lane: q.b.lanes[0], pos: q.b.pos });
  }
  const own = (s) => s.mean - r.rest; // without what the whole take is late or early
  const worst = spots.filter((s) => s.errs.length >= 2 && Math.abs(own(s)) > Math.max(0.015, 0.4 * r.tol)).sort((a, b) => Math.abs(own(b)) - Math.abs(own(a)))[0];
  if (worst && !uneven && !lag) { out.push([`${where(t, worst)} llega ${Math.abs(Math.round(own(worst) * 1000))} ms ${own(worst) < 0 ? 'pronto' : 'tarde'} respecto al resto.`, (own(worst) < 0 ? 'Espera un poco más. ' : 'Adelántalo un poco. ') + neighbour(t, worst)]); pick(worst); }
  if (Math.abs(r.flam) > 0.025 && !lag) out.push([`Cuando van juntas, la ${r.flam > 0 ? 'izquierda' : 'derecha'} llega ${Math.abs(Math.round(r.flam * 1000))} ms antes.`, 'Que caigan a la vez: esa coincidencia es tu referencia para todo lo demás.']);
  if (Math.abs(r.drift) > 0.03) out.push([`Sin guía ${r.drift > 0 ? 'frenas' : 'corres'} un ${Math.abs(r.drift * 100).toFixed(0)} %.`, 'No resta puntos si la proporción entre las manos se mantiene.']);
  if (r.lanes.R && r.lanes.L) {
    const a = r.lanes.R.sd * 1000, b = r.lanes.L.sd * 1000;
    if (Math.max(a, b) > 18 && Math.max(a, b) > 1.6 * Math.min(a, b)) out.push([`La ${a > b ? 'derecha' : 'izquierda'} baila más: ±${Math.round(Math.max(a, b))} ms, frente a ±${Math.round(Math.min(a, b))} de la otra.`, `Repite «${STEPS[(a > b) !== !!t.p.swapped ? 'der' : 'izq'].name}» unas cuantas veces.`]);
  }
  if (r.extras) out.push([`${r.extras} ${r.extras === 1 ? 'golpe' : 'golpes'} de más.`, '']);
  if (equipment(r)) out.push([`${t.mine.length > 1 ? 'Las dos manos llegan' : 'Llegas'} ${Math.round(r.bias * 1000)} ms tarde en todos los golpes por igual.`, 'Suele ser el retardo de los auriculares o de la pantalla, no tú. Puedes descontarlo con el botón de arriba.']);
  else if (r.bias < -0.045) out.push([`Vas ${Math.abs(Math.round(r.bias * 1000))} ms por delante del sonido.`, 'Escucha y toca con el golpe, no antes.']);
  if (!out.length) out.push([`Sin fallos que señalar: el margen era de ±${Math.round(tolMs)} ms.`, '']);
  return done();
}
