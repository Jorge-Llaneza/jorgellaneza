// Progress made on two devices at once: what each kind of saved data does when both have changed it.
import { describe, expect, test } from 'vitest';
import { merge } from '#lib/merge.js';

const T = 1798761600000;
/** Merges objects, both ways round: who merges must not matter, only who wrote last. */
function both(key, base, a, b, newer = 'a') {
	const s = (x) => (x == null ? null : JSON.stringify(x));
	const one = JSON.parse(merge(key, s(base), s(a), s(b), newer === 'a'));
	const other = JSON.parse(merge(key, s(base), s(b), s(a), newer === 'b'));
	expect(other).toEqual(one);
	return one;
}

describe('whole values', () => {
	test.each([
		['only mine changed', 'x', 'y', 'x', false, 'y'],
		['only theirs changed', 'x', 'x', 'y', true, 'y'],
		['both made the same change', 'x', 'y', 'y', true, 'y'],
		['neither is JSON: the newest', 'x', 'y', 'z', true, 'y'],
		['neither is JSON: the newest, theirs', 'x', 'y', 'z', false, 'z'],
		['deleted there, untouched here', 'x', 'x', null, true, null],
		['deleted there, played here', '{"xp":1}', '{"xp":2}', null, false, '{"xp":2}'],
		['nothing in common yet, and only theirs', null, null, 'y', true, 'y'],
		['a broken copy', '{"xp":1}', '{"xp":', '{"xp":2}', false, '{"xp":2}']
	])('%s', (_, base, mine, theirs, mineIsNewer, out) => expect(merge('verben-v1', base, mine, theirs, mineIsNewer)).toBe(out));
});

describe('the German games', () => {
	const K = 'substantive-v1';
	const game = (o) => ({ xp: 0, mastery: {}, ach: {}, streak: 0, lastDay: null, todayDate: null, todayXp: 0, up: null, best: { blitz: 0, survival: 0 }, typedCorrect: 0, sound: true, ...o });
	const card = (m, t) => ({ m, s: t, t });
	test('each card keeps its last answer, and the XP of both adds up', () => {
		const base = game({ xp: 100, typedCorrect: 5, mastery: { 'Ort:esde': card(2, T), 'Haus:esde': card(1, T) } });
		const out = both(K, base,
			game({ xp: 130, typedCorrect: 8, mastery: { 'Ort:esde': card(3, T + 5), 'Haus:esde': card(1, T), 'Tag:esde': card(1, T + 6) } }),
			game({ xp: 120, typedCorrect: 6, mastery: { 'Ort:esde': card(1, T + 2), 'Haus:esde': card(2, T + 9) } }), 'b');
		expect(out).toMatchObject({ xp: 150, typedCorrect: 9, mastery: { 'Ort:esde': card(3, T + 5), 'Haus:esde': card(2, T + 9), 'Tag:esde': card(1, T + 6) } });
	});
	test('without a version in common nothing is counted twice', () => {
		const out = both(K, null, game({ xp: 130, mastery: { a: card(1, T) } }), game({ xp: 120, mastery: { b: card(2, T) } }));
		expect(out).toMatchObject({ xp: 130, mastery: { a: card(1, T), b: card(2, T) } });
	});
	test('records, achievements and settings', () => {
		const out = both(K, game({}),
			game({ best: { blitz: 12, survival: 3 }, ach: { first: '2027-01-02' }, sound: false }),
			game({ best: { blitz: 9, survival: 7 }, ach: { first: '2027-01-01', goal: '2027-01-01' } }), 'b');
		expect(out).toMatchObject({ best: { blitz: 12, survival: 7 }, ach: { first: '2027-01-01', goal: '2027-01-01' }, sound: false });
	});
	test.each([
		['a day on each', [1, '2027-01-02'], [1, '2027-01-03'], [2, '2027-01-03']],
		['the same days', [5, '2027-01-03'], [5, '2027-01-03'], [5, '2027-01-03']],
		['one inside the other', [5, '2027-01-03'], [1, '2027-01-02'], [5, '2027-01-03']],
		['a day without playing in between', [9, '2027-01-01'], [1, '2027-01-03'], [1, '2027-01-03']],
		['across the change to summer time', [3, '2027-03-27'], [2, '2027-03-29'], [5, '2027-03-29']],
		['one that had never played', [0, null], [2, '2027-01-03'], [2, '2027-01-03']]
	])('streak: %s', (_, [s1, d1], [s2, d2], [streak, lastDay]) => {
		expect(both(K, game({}), game({ streak: s1, lastDay: d1, xp: 1 }), game({ streak: s2, lastDay: d2, xp: 2 }))).toMatchObject({ streak, lastDay });
	});
	test("today's XP adds up within a day, and the later day wins", () => {
		const day = (todayDate, todayXp) => game({ todayDate, todayXp });
		expect(both(K, day('2027-01-02', 10), day('2027-01-02', 30), day('2027-01-02', 15)).todayXp).toBe(35);
		expect(both(K, day('2027-01-01', 90), day('2027-01-02', 30), day('2027-01-02', 15)).todayXp).toBe(45);
		expect(both(K, day('2027-01-01', 90), day('2027-01-01', 99), day('2027-01-02', 15))).toMatchObject({ todayDate: '2027-01-02', todayXp: 15 });
	});
	test("today's rises are joined", () => {
		const up = (d, k, more) => game({ up: { d, k, ...more } });
		expect(both(K, up('d1', { a: 1 }), up('d1', { a: 1, b: 0 }, { full: true }), up('d1', { a: 1, c: 1 })).up).toEqual({ d: 'd1', k: { a: 1, b: 0, c: 1 }, full: true });
		expect(both(K, game({}), up('d1', { a: 1 }), up('d2', { c: 1 })).up).toEqual({ d: 'd2', k: { c: 1 } });
	});
	test('wiping the progress on one wipes what the other had not touched', () => {
		const base = game({ xp: 100, mastery: { a: card(5, T), b: card(5, T) } });
		const out = both(K, base, game({}), game({ xp: 110, mastery: { a: card(5, T + 9), b: card(5, T) } }));
		expect(out).toMatchObject({ xp: 10, mastery: { a: card(5, T + 9) } });
		expect(out.mastery).not.toHaveProperty('b');
	});
	test('what only Konjugation and Endungen have', () => {
		const k = both('konjugation-v1', { sentences: 1, forms: { x: ['ich'] }, open: ['a'] }, { sentences: 3, forms: { x: ['ich', 'du'] }, open: ['a', 'b'] }, { sentences: 2, forms: { x: ['ich', 'er'] }, open: ['a', 'c'] });
		expect(k.sentences).toBe(4);
		expect([k.forms.x.toSorted(), k.open.toSorted()]).toEqual([['du', 'er', 'ich'], ['a', 'b', 'c']]);
		const e = both('endungen-v1', { stats: { gen: 1 }, raster: {} }, { stats: { gen: 2 }, raster: { def: { time: 90, medal: 1 } } }, { stats: { gen: 4 }, raster: { def: { time: 95, medal: 2 } } });
		expect(e).toEqual({ stats: { gen: 5 }, raster: { def: { time: 90, medal: 2 } } });
	});
});

test('the study apps', () => {
	const S = (o) => ({ q: {}, f: {}, read: {}, sims: [], conf: { sure: [0, 0] }, gen: {}, settings: { examDate: '', n: 11 }, days: [], theme: '', ...o });
	const sim = (date) => ({ date, grade: 5 });
	const out = both('com-logica-v1',
		S({ sims: [sim(1)], conf: { sure: [3, 1] }, gen: { tt: { ok: 1, ko: 0 } }, days: ['d1'], q: { q1: { box: 1, last: 1 } } }),
		S({ sims: [sim(1), sim(3)], conf: { sure: [5, 1] }, gen: { tt: { ok: 2, ko: 0 } }, days: ['d1', 'd3'], q: { q1: { box: 4, last: 9 } }, read: { p1: true }, f: { f1: { box: 1, due: 9, last: 9 } }, settings: { examDate: '2027-01-20', n: 11 }, nd: { 0: { best: 1 } } }),
		S({ sims: [sim(1), sim(2)], conf: { sure: [4, 2] }, gen: { tt: { ok: 1, ko: 1 } }, days: ['d1', 'd2'], q: { q1: { box: 1, last: 5 } }, read: { p2: true }, f: { f1: { box: 3, due: 99, last: 5 } }, settings: { examDate: '', n: 20 }, nd: { 0: { best: 0.5 } } }), 'b');
	expect(out).toMatchObject({
		sims: [sim(1), sim(2), sim(3)], conf: { sure: [6, 2] }, gen: { tt: { ok: 2, ko: 1 } }, days: ['d1', 'd2', 'd3'], q: { q1: { box: 4, last: 9 } },
		read: { p1: true, p2: true }, f: { f1: { box: 1 } }, settings: { examDate: '2027-01-20', n: 20 }, nd: { 0: { best: 1 } }
	});
});

test('the music apps', () => {
	const r = (t) => ({ t });
	expect(both('notes-trainer.v1', { stats: {}, progress: { t: 1, b: 1 }, best: {} }, { stats: { c: { box: 2, last: 5 } }, progress: { t: 3, b: 1 }, best: { k: 20 } }, { stats: { c: { box: 1, last: 8 } }, progress: { t: 2, b: 2 }, best: { k: 25 } }))
		.toEqual({ stats: { c: { box: 1, last: 8 } }, progress: { t: 3, b: 2 }, best: { k: 25 } });
	expect(both('escalas-v1', { history: [r(1), r(2)], ladder: {} }, { history: [r(2), r(3)], ladder: { x: 60 } }, { history: [r(1), r(2), r(4)], ladder: { y: 70 } }), 'dropped for being old stays dropped')
		.toEqual({ history: [r(2), r(3), r(4)], ladder: { x: 60, y: 70 } });
	expect(both('canto-v1', { settings: { lo: 48, hi: 60, tone: 'piano' }, history: [] }, { settings: { lo: 40, hi: 50, tone: 'piano' }, history: [r(1)] }, { settings: { lo: 60, hi: 72, tone: 'x' }, history: [r(2)] }, 'b'), 'a range is never half of one and half of another')
		.toEqual({ settings: { lo: 60, hi: 72, tone: 'x' }, history: [r(1), r(2)] });
	const run = (start, idx) => ({ start, idx, base: [idx] });
	expect(both('music-session-v1', { run: run(1, 0), history: [], plan: [1] }, { run: run(1, 1), history: [], plan: [1, 2] }, { run: run(1, 2), history: [r(1)], plan: [1] }, 'b'))
		.toEqual({ run: run(1, 2), history: [r(1)], plan: [1, 2] });
});

describe('the exam apps', () => {
	const ed = (o) => ({ kinds: {}, sheet: null, grades: {}, ...o });
	const sheet = (seed, start, o) => ({ seed, weak: {}, start, marks: {}, picked: {}, open: {}, done: false, ...o });
	test('ED: each kind from whoever has done more, and the grades of both', () => {
		const out = both('ed-v1', ed({ kinds: { avl: { n: 1, score: 1 } } }),
			ed({ kinds: { avl: { n: 4, score: 0.5 }, prim: { n: 1, score: 1 } }, grades: { 7: 6.5 } }),
			ed({ kinds: { avl: { n: 2, score: 0.9 }, floyd: { n: 2, score: 0 } }, grades: { 8: 4 } }), 'b');
		expect(out).toMatchObject({ kinds: { avl: { n: 4, score: 0.5 }, prim: { n: 1, score: 1 }, floyd: { n: 2, score: 0 } }, grades: { 7: 6.5, 8: 4 } });
	});
	test('ED: the paper being sat is never half of one and half of another', () => {
		const a = sheet(7, T, { marks: { 0: 1 }, picked: { 0: 2 } }), b = sheet(8, T + 5, { picked: { 1: 3 } });
		expect(both('ed-v1', ed({}), ed({ sheet: a }), ed({ sheet: b })).sheet).toEqual(b);
		const on = { ...a, picked: { 0: 2, 1: 1 } }, done = { ...a, picked: { 0: 1 }, done: true };
		expect(both('ed-v1', ed({ sheet: a }), ed({ sheet: on }), ed({ sheet: done }), 'b').sheet, 'the same one on both: the newest').toEqual(done);
	});
	test('ED: a device without a paper does not take away the one of the other', () => {
		const a = sheet(7, T, { marks: { 0: 1 } });
		expect(both('ed-v1', null, ed({ kinds: { avl: { n: 1, score: 1 } } }), ed({ sheet: a }))).toMatchObject({ sheet: a, kinds: { avl: { n: 1 } } });
	});
	test('CPM lab exam: each line and case keeps its last try', () => {
		const r = (box, on, n) => ({ box, due: on + box, on, n });
		const out = both('cpm-practico-v1', { l1: r(1, 10, 1), l2: r(1, 10, 1) },
			{ l1: r(0, 12, 2), l2: r(1, 10, 1), l3: r(1, 12, 1) }, { l1: r(2, 11, 2), l2: r(2, 11, 2), l4: r(0, 11, 1) }, 'b');
		expect(out).toEqual({ l1: r(0, 12, 2), l2: r(2, 11, 2), l3: r(1, 12, 1), l4: r(0, 11, 1) });
	});
	test('without a version in common, neither loses what it had', () => {
		expect(both('cpm-practico-v1', null, { a: { box: 1, on: 1 } }, { b: { box: 1, on: 2 } })).toEqual({ a: { box: 1, on: 1 }, b: { box: 1, on: 2 } });
	});
});
