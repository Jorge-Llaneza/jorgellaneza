import { clamp, sum } from '#lib/math.js';
import { decimal } from '#lib/lang.js';
import { tr } from './i18n.js';

/*
 * The plan's own names and texts are saved in Spanish in the user's data, whatever the language, and
 * translated only when shown (fitPlan, StageEditor). What the user wrote is left as it is.
 *
 * The daily plan (plan-estudio-diario.md). min: minutes in the 80-minute plan. low: minutes when
 * there are only the sum of lows (50) in all. w: share of each minute over the plan's length (they add up
 * to 1). fixed: always min, whatever the time. emerg: minutes in the emergency plan, used when there
 * isn't time even for the lows. block: longest stretch before a rest (only above BLOCK_FROM min).
 * keep: the plan says not to cut it (the end screen warns if it fell short). ear: what the stage
 * becomes on the weekly ear day. link: the app of this site for that stage, one of APPS (null: none).
 */
export const DEFAULT_PLAN = [
  { id: 'escalas', name: 'Escalas', min: 10, low: 6, w: 0.1, emerg: 10, keep: true, bpm: 60, link: '/music/escalas/',
    what: 'Escalas de la fase 1, manos juntas, con metrónomo. Meta: semicorcheas a ♩=60.' },
  { id: 'tecnica', name: 'Técnica', min: 5, low: 2, w: 0.2, emerg: 0, bpm: 60, link: '/music/polirritmos/',
    what: 'Independencia de manos: un polirritmo, lento y con el antebrazo suelto.' },
  { id: 'repertorio', name: 'Repertorio', min: 20, low: 4, w: 0.5, emerg: 0, block: 25,
    what: 'Los pasajes difíciles, lento y por secciones. De corrido, solo al final.' },
  { id: 'lectura', name: 'Lectura a primera vista', min: 10, low: 5, w: 0.1, emerg: 5, keep: true, link: '/music/notes/',
    what: 'Material fácil y nuevo, sin parar. Canta la frase antes de tocarla.' },
  { id: 'oido', name: 'Oído', min: 5, low: 3, w: 0.1, emerg: 0,
    what: 'Intervalos y dictados melódicos de 2 a 4 compases (Tenuto / Complete Ear Trainer).',
    ear: { name: 'Oído: acordes', what: 'Identifica acordes de oído: mayor, menor, disminuido, aumentado, y luego séptimas.' } },
  { id: 'canto', name: 'Afinar el canto', min: 10, low: 10, w: 0, emerg: 0, fixed: true,
    what: 'Da la nota en el piano y cántala; luego escalas e intervalos cantados, comprobando con el piano. Siempre 10 min.', link: '/music/canto/' },
  { id: 'teoria', name: 'Teoría / armonía', min: 10, low: 10, w: 0, emerg: 10, fixed: true,
    what: 'Un ejercicio escrito al día, o composición. Es la lección diaria: siempre 10 min.',
    ear: { name: 'Dictado largo', what: 'Hoy, en lugar de teoría, un dictado melódico largo: escúchalo entero, escribe el ritmo y luego las notas.' } },
  { id: 'arreglo', name: 'Arreglar / componer', min: 10, low: 10, w: 0, emerg: 0, fixed: true,
    what: 'Arregla una pieza o sigue una composición tuya. Siempre 10 min.' },
];
// Stages added to the plan after it was first saved: plans saved before PLAN_V get them once.
export const PLAN_V = 3;
// Técnica as it was before PLAN_V 3, when it had no app.
const OLD_TECNICA = 'Arpegios o Hanon, lento y con el antebrazo suelto.';
const ADDED = [{ id: 'canto', after: 'oido' }, { id: 'arreglo', after: null }];
// Long repertoire is split into blocks with a rest between them (forearm tension) above this many minutes.
const BLOCK_FROM = 75;
export const REST_MIN = 2;
const REST_STAGE = { id: 'pausa', name: tr('Pausa'), rest: true,
  what: tr('Levántate y suelta brazos, hombros y muñecas. Nada de piano: vuelves con el antebrazo suelto.') };
/** The apps a stage can have. */
export const APPS = { '/music/escalas/': tr('Escalas'), '/music/polirritmos/': tr('Polirritmos'), '/music/notes/': 'Notes', '/music/canto/': tr('Canto') };
const LINK_TEXT = { '/music/polirritmos/': tr('Abrir Polirritmos, que mide cada golpe'), '/music/escalas/': tr('Abrir Escalas, que mide lo pareja que sale'), '/music/notes/': tr('Abrir Notes para leer notas sueltas'), '/music/canto/': tr('Abrir Canto, que mide la afinación en cents') };
export const DAYS = [tr('domingo'), tr('lunes'), tr('martes'), tr('miércoles'), tr('jueves'), tr('viernes'), tr('sábado')];
export const DAY_SHORT = [tr('D'), tr('L'), tr('M'), tr('X'), tr('J'), tr('V'), tr('S')];
export const HISTORY_MAX = 500;
// Overtime beyond this isn't counted as practice (a session left running by mistake).
export const OVER_CAP = 30 * 60000;

export const clone = (x) => JSON.parse(JSON.stringify(x));
export const num = (v) => (Number.isFinite(+v) && +v > 0 ? +v : 0);
// Minutes may be halves: 3,5.
export const fmtM = (m) => decimal(Math.round(m * 2) / 2);

export const fmtClock = (ms) => {
  const s = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(r).padStart(2, '0');
};
export const fmtMin = (ms) => {
  const m = Math.round(ms / 60000);
  if (m < 60) return m + ' min';
  return Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '');
};

// Plans saved before the time formula had no low/w/emerg: take them from the default stage with
// the same id, and the texts too if they were never edited. A stage of the user's own stays as it
// is when time is short and gets nothing extra.
function migrateStage(s) {
  if (s.low !== undefined) return s;
  const d = DEFAULT_PLAN.find((x) => x.id === s.id);
  if (!d) return { ...s, low: s.min, w: 0, emerg: 0 };
  const out = { ...s, low: d.low, w: d.w, emerg: d.emerg };
  for (const k of ['fixed', 'block', 'keep']) if (d[k] !== undefined) out[k] = d[k];
  if (+s.min === d.min) out.what = d.what;
  return out;
}
// Links to drills added after a plan was saved (canto) reach the stored stage with the same id.
function addLink(s) {
  const d = DEFAULT_PLAN.find((x) => x.id === s.id);
  return d && d.link && s.link === undefined ? { ...s, link: d.link } : s;
}
function addStages(plan, v) {
  if (v >= PLAN_V) return plan;
  const tecnica = plan.find((s) => s.id === 'tecnica' && s.what === OLD_TECNICA);
  if (tecnica) tecnica.what = DEFAULT_PLAN.find((s) => s.id === 'tecnica').what;
  if (v >= 2) return plan;
  for (const a of ADDED) {
    if (plan.some((s) => s.id === a.id)) continue;
    const st = clone(DEFAULT_PLAN.find((x) => x.id === a.id));
    const at = a.after ? plan.findIndex((s) => s.id === a.after) : -1;
    if (at >= 0) plan.splice(at + 1, 0, st); else plan.push(st);
  }
  return plan;
}

// ---------- fitting the plan to the time there is ----------
// The plan's formula, with T the minutes there are, base the plan's length and floor the fixed
// stages plus every other stage's low:
//   T > base:          stage = min + w · (T − base)        (fixed stages stay at min)
//   floor ≤ T < base:  stage = low + (min − low) · (T − floor) / (base − floor)
//   T < floor:         the emergency plan (each stage's emerg), shrunk in proportion if even that doesn't fit.
// Minutes go in halves (or fives, with round5) by largest remainder, so they still add up.
function roundShare(raw, step) {
  const units = raw.map((r) => r / step);
  const out = units.map(Math.floor);
  let left = Math.round(sum(units)) - sum(out);
  units.map((u, i) => [u - Math.floor(u), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { out[i]++; left--; } });
  return out.map((u) => u * step);
}
export function fitPlan(stored, avail, { earDay, round5 }) {
  const plan = stored.map((s) => {
    const min = num(s.min);
    const st = { ...s, min, low: s.fixed ? min : clamp(s.low === undefined ? min : num(s.low), 0, min), w: num(s.w), emerg: num(s.emerg) };
    if (earDay && s.ear) { st.name = s.ear.name; st.what = s.ear.what; st.isEar = true; }
    st.name = tr(st.name);
    st.what = tr(st.what || '');
    return st;
  }).filter((s) => s.min > 0);
  const total = sum(plan.map((s) => s.min));
  const floor = sum(plan.map((s) => s.low));
  const flex = plan.filter((s) => !s.fixed);
  const T = avail || total;
  let mode, raw;
  if (T === total || !flex.length) { mode = 'base'; raw = plan.map((s) => s.min); }
  else if (T > total) {
    mode = 'more';
    const W = sum(flex.map((s) => s.w));
    const M = sum(flex.map((s) => s.min));
    raw = plan.map((s) => (s.fixed ? s.min : s.min + (T - total) * (W ? s.w / W : s.min / M)));
  } else if (T >= floor) {
    mode = 'less';
    const f = total === floor ? 1 : (T - floor) / (total - floor);
    raw = plan.map((s) => s.low + (s.min - s.low) * f);
  } else {
    mode = 'emerg';
    let e = plan.map((s) => s.emerg);
    if (!sum(e)) e = plan.map((s) => s.low);
    const et = sum(e);
    // Too short even for that: fixed stages keep their time if they fit, the rest share what's left.
    const ef = sum(plan.map((s, i) => (s.fixed ? e[i] : 0)));
    if (et <= T) raw = e;
    else if (ef < T && et > ef) raw = e.map((x, i) => (plan[i].fixed ? x : (x * (T - ef)) / (et - ef)));
    else raw = e.map((x) => (x * T) / et);
  }
  const mins = roundShare(raw, round5 ? 5 : 0.5);
  // Long stretches (repertoire) go in blocks with a rest between them.
  const stages = [];
  let split = false;
  plan.forEach((s, i) => {
    const m = mins[i];
    const blk = num(s.block);
    if (!blk || m <= blk || T <= BLOCK_FROM) { stages.push({ ...s, orig: s.min, min: m }); return; }
    split = true;
    const n = Math.ceil(m / blk);
    const play = m - REST_MIN * (n - 1);
    const each = Math.round((play / n) * 2) / 2;
    for (let k = 0; k < n; k++) {
      const last = k === n - 1;
      stages.push({ ...s, name: tr('{name} · {a} de {n}', { name: s.name, a: k + 1, n }), orig: null, min: last ? play - each * (n - 1) : each,
        what: last ? s.what : tr('Los pasajes difíciles, lento y por secciones. Pausa al acabar el bloque.') });
      if (!last) stages.push({ ...REST_STAGE, orig: null, min: REST_MIN });
    }
  });
  return { stages, mode, total, floor, split, emergTotal: mode === 'emerg' ? sum(mins) : 0 };
}

export const planTotal = (plan) => plan.reduce((a, s) => a + (+s.min || 0), 0);
export const linkText = (href) => LINK_TEXT[href] || tr('Abrir');

/** A saved plan with whatever has been added to stages since it was saved. */
export const upgradePlan = (plan, version) => addStages(plan.map(migrateStage).map(addLink), +version || 1);

// ---------- what the apps have saved ----------
// Where each app keeps what was played, and the mark each entry has. Notes and Polirritmos keep no list with marks.
const SAVED = { '/music/escalas/': ['escalas-v1', 'all'], '/music/canto/': ['canto-v1', 'score'] };
/** What was played in an app since `from`: { n, mark } (mark null if there is none), or null if nothing. read(key): the saved text. */
export function playedIn(link, from, read) {
  const [key, field] = SAVED[link] ?? [];
  if (!key) return null;
  let list;
  try { list = JSON.parse(read(key))?.history; } catch (e) { /* unreadable: nothing to tell */ }
  if (!Array.isArray(list)) return null;
  const mine = list.filter((x) => x?.t >= from), marks = mine.map((x) => x[field]).filter(Number.isFinite);
  return mine.length ? { n: mine.length, mark: marks.length ? Math.round(sum(marks) / marks.length) : null } : null;
}
export const fmtPlayed = (p) => (!p ? '' : p.mark == null ? (p.n === 1 ? tr('1 toma') : tr('{n} tomas', { n: p.n }))
  : p.n === 1 ? tr('1 toma, {mark} puntos', { mark: p.mark }) : tr('{n} tomas, media {mark}', { n: p.n, mark: p.mark }));
