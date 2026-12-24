// The marks of a round, what to work on, and the averages of the last ones.
import { clamp, mean, median } from '#lib/math.js';
import { DEGREE, INT, SCALES, cap, fixed1, signed } from './theory.js';

const fmtS = (s) => fixed1(s) + ' s';

// Per note: afinación 100 at ≤10 cents off, 0 at ≥50; estabilidad (smoothed, vibrato removed)
// 100 at SD ≤8 cents, 0 at ≥35; entrada 100 when the note is reached within 0.4 s, 0 at ≥2 s
// (not faster: rushing the onset invites a hard glottal attack).
const afinOf = (c) => clamp((50 - Math.abs(c)) / 40, 0, 1) * 100;
const estabOf = (s) => clamp((35 - s) / 27, 0, 1) * 100;
const entradaOf = (t) => clamp((2 - t) / 1.6, 0, 1) * 100;
export function score(items) {
  const hits = items.filter((i) => i.h);
  const afin = hits.length ? mean(hits.map((i) => afinOf(i.c))) : 0;
  const estab = hits.length ? mean(hits.map((i) => estabOf(i.sd))) : 0;
  // Entry only on notes found at the first try: a wrong first attempt is already counted there.
  const firstHits = hits.filter((i) => i.f);
  const entrada = firstHits.length ? mean(firstHits.map((i) => entradaOf(i.st))) : 0;
  const first = items.length ? items.filter((i) => i.f).length / items.length : 0;
  const all = (0.7 * afin + 0.2 * estab + 0.1 * entrada) * (0.5 + 0.5 * first);
  return { afin, estab, entrada, first, all, bias: hits.length ? median(hits.map((i) => i.c)) : 0, hits: hits.length };
}
/** A mark out of 100, as a colour. */
export const band = (v) => (v >= 80 ? 'hi' : v >= 55 ? 'mid' : 'lo');

function keyLabel(k) {
  if (k === 'nota') return 'la nota sola';
  if (k === 'mem' || k === 'memt') return 'la nota de memoria';
  if (k === 'raiz') return 'la nota de partida';
  if (k[0] === 'i') return `la ${INT[+k.slice(2)].name} ${k[1] === '+' ? 'ascendente' : 'descendente'}`;
  if (k[0] === 'a') return `la ${INT[+k.slice(2)].name} con las dos a la vez (nota de ${k[1] === '+' ? 'arriba' : 'abajo'})`;
  const [, kind, g, dir] = k.split(':');
  return `el ${DEGREE[g - 1]} grado de la ${SCALES[kind].name}` + (dir === 'u' ? ' subiendo' : dir === 'd' ? ' bajando' : '');
}

/** By kind of note, over the last 40 rounds: n sung, f right first time, rs the cents off. */
export function statsOf(history) {
  const a = {};
  for (const r of history.slice(-40)) for (const it of r.items) {
    const x = a[it.k] = a[it.k] || { n: 0, f: 0, rs: [] };
    x.n++; x.f += it.f;
    const v = it.r !== undefined ? it.r : it.c;
    if (it.h && v != null) x.rs.push(v);
  }
  return a;
}

/** { text, tip, rank, tone }, the most pressing first. That warning is the one to work on now. drifts: last tonic minus the first, per scale. */
export function findings(items, sc, { drifts, noteName }) {
  const out = [];
  const hits = items.filter((i) => i.h);
  if (!items.length) return out;
  if (hits.length >= 5 && Math.abs(sc.bias) >= 12) {
    const low = sc.bias < 0;
    out.push({ rank: 3 + Math.abs(sc.bias) / 5, tone: 'warn',
      text: `En general cantas ${low ? 'bajo' : 'alto'}: ${signed(sc.bias)} cents de mediana.`,
      tip: low
        ? 'Usa una vocal clara («i» o «e»), a volumen cómodo de hablar y con el aire constante. Piensa la nota «desde arriba»: haz una sirena que baje desde una nota más aguda y aterrice en ella.'
        : 'Canta a volumen cómodo de hablar, sin apretar la garganta: empujar para dar volumen sube la nota. Piensa la nota desde abajo y pósate en ella.' });
  }
  // By interval, harmonic interval or scale degree, on the relative error r.
  const groups = {};
  for (const i of hits) if (i.r != null) (groups[i.k] = groups[i.k] || []).push(i.r);
  for (const [k, rs] of Object.entries(groups)) {
    if (['nota', 'mem', 'memt', 'raiz'].includes(k) || rs.length < 2) continue;
    const m = mean(rs);
    // Degrees inside a scale are already measured from the sung tonic; the rest against the overall bias.
    const relative = k[0] === 'g' && !k.endsWith(':s');
    if (Math.abs(m) >= 15 && Math.abs(m - (relative ? 0 : sc.bias)) >= 15) {
      out.push({ rank: 5 + Math.abs(m) / 10, tone: 'warn',
        text: `${cap(keyLabel(k))} te sale ${k[0] === 'g' ? (m < 0 ? 'bajo' : 'alto') : m < 0 ? 'baja' : 'alta'}: ${signed(m)} cents (${rs.length} veces)` + (k[0] === 'i' ? ', medida desde la nota que cantaste al empezar.' : k[0] === 'g' && k.endsWith(':s') ? '.' : k[0] === 'g' ? ', respecto a la tónica que cantaste.' : '.'),
        tip: k[0] === 'i'
          ? 'Canta el intervalo despacio pasando por las notas de en medio (do-re-mi para una 3ª), luego salta directo; compara al final con el piano.'
          : k[0] === 'a'
            ? 'Toca las dos notas juntas, tararea en voz muy baja la que te piden y luego cántala.'
            : 'Canta la escala parándote en ese grado: sostenlo cuatro tiempos con la tónica sonando (dron) o pensada, y sigue.' });
    }
  }
  if (drifts.length) {
    const d = mean(drifts);
    if (Math.abs(d) >= 15) out.push({ rank: 5 + Math.abs(d) / 10, tone: 'warn',
      text: `En las escalas y arpegios acabas ${signed(d)} cents ${d < 0 ? 'por debajo' : 'por encima'} de la tónica con la que empezaste: la tonalidad se te ${d < 0 ? 'cae' : 'sube'}.`,
      tip: 'Canta la escala con el dron de tónica (con auriculares) y fíjate en que la última nota coincida con la primera.' });
  }
  const wrong = items.filter((i) => !i.f);
  if (wrong.length) {
    const named = wrong.filter((i) => i.wn != null).slice(0, 4).map((i) => `${noteName(i.wn)} por ${noteName(i.target)}`);
    out.push({ rank: 4 + (wrong.length / items.length) * 6, tone: 'warn',
      text: `${wrong.length} de ${items.length} no ${wrong.length === 1 ? 'salió' : 'salieron'} a la primera` + (named.length ? `: ${named.join(', ')}.` : '.'),
      tip: 'Antes de cantar, oye la nota por dentro un segundo. Si dudas, tararéala en voz muy baja, casi sin sonido, y luego dala.' });
  }
  if (hits.length >= 3) {
    const msd = mean(hits.map((i) => i.sd));
    if (msd > 12) out.push({ rank: 2 + msd / 6, tone: 'warn',
      text: `La nota se mueve mientras la sostienes: ±${Math.round(msd)} cents de media, sin contar el vibrato.`,
      tip: 'Sostén cada nota cuatro tiempos cómodos con el aire constante, escuchándote; mira la gráfica solo después.' });
    const drs = hits.map((i) => i.dr).filter((x) => x != null);
    if (drs.length >= 3) {
      const dr = mean(drs);
      if (Math.abs(dr) > 8) out.push({ rank: 2 + Math.abs(dr) / 6, tone: 'warn',
        text: `Las notas largas se te ${dr < 0 ? 'caen' : 'suben'} al sostenerlas (${signed(dr)} cents del principio al final).`,
        tip: dr < 0
          ? 'Sostén cuatro tiempos cómodos y corta con aire de sobra; en el último tiempo piensa la nota un poco más arriba, sin empujar.'
          : 'No empujes más según sostienes: deja el volumen igual hasta cortar.' });
    }
    const scoops = hits.filter((i) => i.sc).length;
    if (scoops / hits.length >= 0.35) out.push({ rank: 3 + (scoops / hits.length) * 4, tone: 'warn',
      text: `Entras desde abajo y subes hasta la nota (${scoops} de ${hits.length}).`,
      tip: 'Escucha la nota por dentro y empieza en la vocal ya en la nota, con un ataque suave, como si empezaras con una «h» muy ligera. Si usas una «m», que suene en la altura justa desde el principio.' });
    const fh = hits.filter((i) => i.f);
    const stm = fh.length ? mean(fh.map((i) => i.st)) : 0;
    if (stm > 0.7) out.push({ rank: 2 + stm, tone: 'warn',
      text: `Tardas en dar con la nota: ${fmtS(stm)} de media desde que empiezas a cantar.`,
      tip: 'Oye la nota por dentro antes de cantar y entra ya en ella, con un ataque suave y sin buscarla con la voz.' });
  }
  const vibs = hits.filter((i) => i.vib);
  if (vibs.length) out.push({ rank: 0, tone: 'info',
    text: `Vibrato en ${vibs.length} ${vibs.length === 1 ? 'nota' : 'notas'} (${fixed1(mean(vibs.map((i) => i.vib.rate)))} Hz, ±${Math.round(mean(vibs.map((i) => i.vib.amp)))} cents): apenas resta, la afinación se mide en su centro.` });
  const just = hits.filter((i) => i.j).length;
  if (just) out.push({ rank: 0, tone: 'info', text: `Con el dron, ${just} ${just === 1 ? 'nota quedó' : 'notas quedaron'} más cerca de la afinación justa que de la del piano: cuentan como afinadas.` });
  const oct = hits.filter((i) => i.oc).length;
  if (oct) out.push({ rank: 0, tone: 'info', text: `${oct} ${oct === 1 ? 'nota la cantaste' : 'notas las cantaste'} en otra octava; cuentan igual.` });
  if (!out.some((f) => f.tone === 'warn')) {
    out.push({ rank: 1, tone: 'good', text: `Afinada: ${signed(sc.bias)} cents de mediana y todas a la primera.`,
      tip: 'Sube la dificultad: intervalos más grandes, la memoria, o quita «tocar lo correcto» y canta a ciegas.' });
  }
  return out.sort((a, b) => b.rank - a.rank);
}
