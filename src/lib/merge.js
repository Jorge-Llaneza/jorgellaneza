// Joins the progress of an app that two devices have changed without knowing of each other (see Sync in kv.js).
// A three-way merge: next to both values goes `base`, the last one both had, which tells what each has
// changed. What only one changed is taken as it is; RULES says what to do with what both did.

const isObject = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
/** Same value, whatever the order of its fields. */
function same(a, b) {
  if (a === b) return true;
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((x, i) => same(x, b[i]));
  if (!isObject(a) || !isObject(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((k) => k in b && same(a[k], b[k]));
}

// A rule gets what the three have (undefined: nothing) and `c`: { mineIsNewer, hasBase, path }.
// Both `mine` and `theirs` have something, and it differs from `base` and from each other.
const newest = (base, mine, theirs, c) => (c.mineIsNewer ? mine : theirs);
const highest = (base, mine, theirs) => Math.max(mine, theirs);
const lowest = (base, mine, theirs) => Math.min(mine, theirs);
const earliest = (base, mine, theirs) => (mine < theirs ? mine : theirs);
/** What each has added. Without a base there is no telling what they share, so the highest. */
const added = (base, mine, theirs, c) => (c.hasBase ? Math.max(0, mine + theirs - (base ?? 0)) : Math.max(mine, theirs));
const addedEach = (base, mine, theirs, c) => mine.map((n, i) => added(base?.[i], n, theirs[i] ?? 0, c));
/** The one answered last, by the time in `field`. */
const lastBy = (field) => (base, mine, theirs, c) => {
  const a = mine[field] ?? 0, b = theirs[field] ?? 0;
  return a === b ? newest(base, mine, theirs, c) : a > b ? mine : theirs;
};
/** One of the two whole, and whoever has none takes the other's. */
const whole = (rule) => (base, mine, theirs, c) => (mine && theirs ? rule(base, mine, theirs, c) : mine ?? theirs);
/** Lists: what either has, in order, without what one of them has dropped. */
const joined = (id = (x) => x) => (base, mine, theirs) => {
  const ids = (list) => new Set((list ?? []).map(id)), [b, m, t] = [base, mine, theirs].map(ids);
  const all = new Map([...theirs, ...mine].map((x) => [id(x), x]));
  return [...all].filter(([k]) => !b.has(k) || (m.has(k) && t.has(k))).sort(([a], [z]) => (a < z ? -1 : a > z ? 1 : 0)).map(([, x]) => x);
};
/** Today's rises ({ d: day, k: cards, full }): together if they are of the same day, or else the later day's. */
const rises = (base, mine, theirs, c) => {
  if (!mine || !theirs) return mine ?? theirs;
  if (mine.d !== theirs.d) return mine.d > theirs.d ? mine : theirs;
  return fields(base?.d === mine.d ? base : undefined, mine, theirs, c);
};

/** By field of what is saved; `*` is any. Anything else: field by field if it is an object, and the newest if not. */
const RULES = {
  // German games
  xp: added, typedCorrect: added, umlautCorrect: added, articleCorrect: added, sentences: added, 'stats.gen': added, 'stats.strongGen': added, 'stats.euer': added, 'stats.answered': added,
  'mastery.*': lastBy('t'), 'ach.*': earliest, 'best.*': highest, up: rises, 'raster.*.time': lowest, 'raster.*.medal': highest, 'forms.*': joined(), open: joined(),
  // Study apps
  'q.*': lastBy('last'), 'f.*': lastBy('last'), sims: joined((x) => x.date), days: joined(), 'conf.*': addedEach, 'gen.*.ok': added, 'gen.*.ko': added, 'nd.*.best': highest,
  // Music
  'progress.*': highest, schema: highest, history: joined((x) => x.t), run: newest,
  'notes-trainer.v1/stats.*': lastBy('last'),
  // The range goes with the voice: half of each would be neither.
  'canto-v1/settings': newest,
  // Exam apps. Of a kind of exercise, the average of whoever has done more; of the paper being sat, the one begun last.
  'ed-v1/kinds.*': lastBy('n'), 'ed-v1/sheet': whole(lastBy('start')),
  // Here what is saved is the records themselves, by id.
  'cpm-practico-v1/*': lastBy('on'),
};
const pattern = (path) => [path.join('.'), ...path.map((_, i) => path.with(i, '*').join('.'))];
function ruleFor({ key, path }) {
  const at = pattern(path);
  return at.map((p) => RULES[key + '/' + p]).find(Boolean) ?? at.map((p) => (Object.hasOwn(RULES, p) ? RULES[p] : null)).find(Boolean);
}

function join(base, mine, theirs, c) {
  if (same(mine, theirs) || same(base, theirs)) return mine;
  if (same(base, mine)) return theirs;
  // Dropped by one and changed by the other: what has been played stays.
  if (mine === undefined) return theirs;
  if (theirs === undefined) return mine;
  const rule = ruleFor(c);
  if (rule) return rule(base, mine, theirs, c);
  return isObject(mine) && isObject(theirs) ? fields(base, mine, theirs, c) : newest(base, mine, theirs, c);
}
function fields(base, mine, theirs, c) {
  const out = {}, b = isObject(base) ? base : {};
  for (const k of new Set([...Object.keys(theirs), ...Object.keys(mine)])) {
    const v = join(b[k], mine[k], theirs[k], { ...c, path: [...c.path, k] });
    if (v !== undefined) out[k] = v;
  }
  return out;
}

const dayNumber = (d) => Math.round(Date.parse(d) / 864e5); // "2027-01-03", which is read as UTC: no summer time
/** What goes by days and takes two fields: the streak, and the XP of today. */
function byDay(out, base, mine, theirs, c) {
  if (mine.lastDay && theirs.lastDay && 'streak' in out) {
    const run = (s) => ({ last: dayNumber(s.lastDay), first: dayNumber(s.lastDay) - Math.max(1, s.streak) + 1 });
    const [late, early] = mine.lastDay >= theirs.lastDay ? [mine, theirs] : [theirs, mine], a = run(late), b = run(early);
    out.lastDay = late.lastDay;
    // Days played on either count, if they follow one another.
    out.streak = b.last >= a.first - 1 ? a.last - Math.min(a.first, b.first) + 1 : late.streak;
  } else if ('streak' in out) Object.assign(out, (({ streak, lastDay }) => ({ streak, lastDay }))(mine.lastDay ? mine : theirs));
  if (mine.todayDate && theirs.todayDate) {
    out.todayDate = earliest(0, mine.todayDate, theirs.todayDate) === mine.todayDate ? theirs.todayDate : mine.todayDate;
    out.todayXp = mine.todayDate === theirs.todayDate
      ? added(base?.todayDate === mine.todayDate ? base.todayXp : 0, mine.todayXp, theirs.todayXp, c)
      : (mine.todayDate === out.todayDate ? mine : theirs).todayXp;
  }
}

function parsed(text) {
  try { const x = JSON.parse(text); return isObject(x) ? x : null; } catch (e) { return null; }
}

/**
 * The saved text of `key` that joins `mine` and `theirs`; all of them as in KV, null if there is none.
 * `mineIsNewer`: mine was written later, for what can't be joined (a setting changed on both).
 */
export function merge(key, base, mine, theirs, mineIsNewer) {
  if (mine === theirs || base === theirs) return mine;
  if (base === mine) return theirs;
  if (mine === null || theirs === null) return mine ?? theirs;
  const b = parsed(base), m = parsed(mine), t = parsed(theirs);
  if (!m || !t) return m || t ? (m ? mine : theirs) : mineIsNewer ? mine : theirs;
  const c = { key, path: [], mineIsNewer, hasBase: !!b };
  const out = fields(b, m, t, c);
  byDay(out, b, m, t, c);
  return JSON.stringify(out);
}
