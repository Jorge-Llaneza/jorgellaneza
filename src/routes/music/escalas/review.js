import { fmt, signed } from './spec.js';
import { tr } from './i18n.js';

const DYN_ORDER = ['pp', 'mf', 'f'];
export const AREA = { notes: tr('Notas'), vel: tr('Intensidad'), time: tr('Ritmo'), leg: tr('Articulación'), you: tr('Tu historial'), ladder: tr('Escalera') };

// Velocity depends on the keyboard and its velocity curve, so the take is compared only with your own
// earlier takes on the same keyboard, at the same dynamic.
function compareWithHistory(sp, res, history, kb) {
  const out = [];
  const mine = history.filter((x) => (x.kb || '') === kb && x.vel != null);
  const same = mine.filter((x) => x.dyn === sp.dyn).slice(-10);
  if (same.length >= 3) {
    const scores = same.map((x) => x.vel).sort((a, b) => a - b);
    const med = scores[scores.length >> 1];
    const d = res.vel.score - med;
    out.push({ area: 'you', tone: d >= 0 ? 'good' : 'info',
      text: tr('Tu intensidad habitual en {a} con este teclado (mediana de {length} tomas) es {med}; hoy {score} ({b}).', { a: sp.dyn || tr('esta dinámica'), length: same.length, med, score: res.vel.score, b: signed(d) }) });
  } else {
    out.push({ area: 'you', tone: 'info',
      text: tr('Cada teclado responde distinto a la misma pulsación. Tras 3 tomas en {a} con {b}, te comparo con tu propia media.', { a: sp.dyn || tr('esta dinámica'), b: kb || tr('este teclado') }) });
  }
  // The dynamic asked for: compare today's average level with your usual level at the other dynamics.
  if (sp.dyn) {
    const lvl = (dyn) => {
      const v = mine.filter((x) => x.dyn === dyn && x.vm != null).slice(-10).map((x) => x.vm).sort((a, b) => a - b);
      return v.length >= 2 ? v[v.length >> 1] : null;
    };
    const me = DYN_ORDER.indexOf(sp.dyn);
    for (const other of DYN_ORDER) {
      if (other === sp.dyn) continue;
      const o = lvl(other);
      if (o == null) continue;
      const softer = DYN_ORDER.indexOf(other) < me;
      if (softer ? res.vel.mean <= o + 2 : res.vel.mean >= o - 2) {
        out.push({ area: 'vel', tone: 'warn', kind: 'vel-dyn', rank: 3,
          text: tr('Este {dyn} (media {a}) suena como tu {other} habitual ({o}). {b} para que se distingan.', { dyn: sp.dyn, a: fmt(res.vel.mean), other, o, b: softer ? tr('Tócalo más fuerte') : tr('Tócalo más suave') }),
          tip: tr('Antes de la cuenta, toca unas cuantas veces la primera nota en {dyn} y escúchala; luego toca la escala entera a ese nivel. Alterna una escala en {dyn} y otra en {other} para notar la diferencia.', { dyn: sp.dyn, other }) });
      }
    }
  }
  return out;
}

// What to work on first: the area losing the most points of the global score, and in it the most
// specific warning (a cause such as the thumb beats the summary "uneven").
function pickFocus(res, all) {
  const warns = all.filter((f) => f.tone === 'warn');
  if (!warns.length) return null;
  const w = res.weights || { vel: 0.5, time: 0.3, leg: 0.2 };
  const loss = {
    notes: 100 * (1 - Math.pow(res.accuracy, 3)),
    vel: res.vel ? (100 - res.vel.score) * w.vel : 0,
    time: res.time ? (100 - res.time.score) * w.time : 0,
    leg: res.leg ? (100 - res.leg.score) * w.leg : 0,
  };
  // A level that sounds like another dynamic isn't in the score but is worth saying first if nothing else is wrong.
  const areaLoss = (f) => (loss[f.area] || 0) + (f.kind === 'vel-dyn' ? 4 : 0);
  return warns.reduce((best, f) => {
    const d = areaLoss(f) - areaLoss(best);
    if (Math.abs(d) > 0.5) return d > 0 ? f : best;
    return (f.rank || 1) > (best.rank || 1) ? f : best;
  });
}

/** Todo lo que se dice de una toma: lo primero que trabajar (`focus`) y el resto. history: las tomas anteriores. */
export function review(sp, res, history, kb) {
  const all = [...(res.vel ? compareWithHistory(sp, res, history, kb) : []), ...res.findings];
  if (res.tooFew) all.push({ area: 'notes', tone: 'warn', kind: 'few', rank: 3, text: tr('Han salido muy pocas notas de la escala para medir nada. ¿Era la escala que pedía?') });
  const focus = pickFocus(res, all);
  return { focus, rest: all.filter((f) => f !== focus) };
}
