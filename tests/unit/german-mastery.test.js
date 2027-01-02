import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { createMastery, DAY, gapOf, GAP, HOUR, MAX_M, MIN, NEW_CAP, REVIEWS } from '#lib/german/mastery.js';

let store, M;
const T0 = new Date('2026-12-01T10:00:00').getTime();
const cards = (n, dirs = ['a']) => Array.from({ length: n }, (_, i) => dirs.map((dir) => ({ i, dir }))).flat();
const key = (c) => c.i + ':' + c.dir;
const put = (c, m, ago) => { store[key(c)] = { m, s: Date.now() - ago, t: Date.now() - ago }; };

beforeEach(() => {
	vi.useFakeTimers({ now: T0 });
	store = {};
	M = createMastery({ store: () => store, key, item: (c) => c.i });
});
afterEach(() => vi.useRealTimers());

describe('moving up', () => {
	const c = { i: 0, dir: 'a' };
	test('a card goes up only once its time has passed, all the way to the top', () => {
		M.creditM(c);
		expect(M.getM(c)).toBe(1);
		for (let m = 1; m < MAX_M; m++) {
			if (GAP[m]) {
				vi.advanceTimersByTime(GAP[m] - 1);
				M.creditM(c);
				expect(M.getM(c), `level ${m}, a moment too early`).toBe(m);
				vi.advanceTimersByTime(1);
			}
			M.creditM(c);
			expect(M.getM(c)).toBe(m + 1);
		}
	});
	test('five right answers in one go do not prove anything', () => {
		for (let k = 0; k < 5; k++) M.creditM(c);
		expect(M.getM(c)).toBe(2);
	});
	test('an answer that comes too early does not put off the next chance', () => {
		put(c, 3, 0);
		vi.advanceTimersByTime(10 * HOUR);
		M.creditM(c);
		vi.advanceTimersByTime(10 * HOUR);
		M.creditM(c);
		expect(M.getM(c)).toBe(4);
	});
	test('a mode with a cap never takes a card over it', () => {
		put(c, 2, DAY);
		M.creditM(c, 2);
		expect(M.getM(c)).toBe(2);
	});
	/** Passes every review of a mastered card, checking that each comes after `days` and not before. */
	const passes = (c, days) => {
		for (const d of days) {
			vi.advanceTimersByTime(d * DAY - 1);
			expect(M.isRevision(c), `a moment before ${d} days`).toBe(false);
			M.creditM(c); // too early: does not count, nor put it off
			vi.advanceTimersByTime(1);
			expect(M.isRevision(c), `after ${d} days`).toBe(true);
			M.creditM(c);
			expect(M.getM(c)).toBe(MAX_M);
		}
	};
	test('a mastered card is reviewed after 21, 60 and 180 days, and then every 180', () => {
		put(c, MAX_M, 0);
		passes(c, [21, 60, 180, 180]);
	});
	test('the easy ones start at 60 days', () => {
		for (const dir of ['dees', 'genus', 'plural']) {
			put({ i: 0, dir }, MAX_M, 0);
			passes({ i: 0, dir }, [60, 180, 180]);
		}
	});
	test('a mistake in a review starts the waits again', () => {
		put(c, MAX_M, 0);
		passes(c, [21, 60]);
		M.setM(c, MAX_M - 2);
		expect(M.state(c).r).toBeUndefined();
		M.setM(c, MAX_M);
		passes(c, [21, 60]);
	});
	test('levels stay between 0 and the top', () => {
		M.setM(c, -3); expect(M.getM(c)).toBe(0);
		M.setM(c, 99); expect(M.getM(c)).toBe(MAX_M);
	});
	test('old saved cards, without the date of their last change, still work', () => {
		store['0:a'] = { m: 3, t: Date.now() - DAY };
		M.creditM(c);
		expect(M.getM(c)).toBe(4);
	});
});

describe('choosing the cards of a round', () => {
	const count = (out, f) => out.filter((c) => f(M.state(c))).length;
	test('never the same word twice, even if it has several cards', () => {
		for (let k = 0; k < 50; k++) {
			const out = M.pickCards(cards(20, ['a', 'b', 'c']), 12);
			expect(out).toHaveLength(12);
			expect(new Set(out.map((c) => c.i)).size).toBe(12);
		}
	});
	test('few new ones while there are others to revise', () => {
		const all = cards(60);
		all.slice(0, 30).forEach((c) => put(c, 4, 10 * DAY));
		for (let k = 0; k < 30; k++) expect(count(M.pickCards(all, 12), (s) => !s)).toBe(NEW_CAP);
	});
	test('cards being learnt fill at most half of the round if there are reviews waiting', () => {
		const all = cards(60);
		all.slice(0, 30).forEach((c) => put(c, 1, DAY));
		all.slice(30).forEach((c) => put(c, 4, 10 * DAY));
		for (let k = 0; k < 30; k++) expect(count(M.pickCards(all, 12), (s) => s.m < 3)).toBe(6);
	});
	test('what is due goes before what is not', () => {
		const all = cards(40);
		all.slice(0, 12).forEach((c) => put(c, 4, 5 * DAY));
		all.slice(12).forEach((c) => put(c, 4, MIN));
		expect(M.pickCards(all, 12).every((c) => c.i < 12)).toBe(true);
	});
	test('with onlyReady, a waiting card comes out only when no card is new or due', () => {
		M = createMastery({ store: () => store, key, item: (c) => c.i, onlyReady: true });
		const all = cards(30);
		all.slice(0, 3).forEach((c) => put(c, 4, 5 * DAY));
		all.slice(3, 20).forEach((c) => put(c, 4, MIN));
		all.slice(20).forEach((c) => put(c, MAX_M, DAY));
		for (let k = 0; k < 30; k++) expect(M.pickCards(all, 12).map((c) => c.i).sort()).toEqual([0, 1, 2]);
		// with the only due words just asked, the round stays empty rather than bring a waiting one
		expect(M.pickCards(all, 12, [0, 1, 2])).toEqual([]);
		expect(M.pickCards(all.slice(3), 12)).toHaveLength(12);
	});
	test('words to avoid are left out, and a short list gives a short round', () => {
		expect(M.pickCards(cards(5), 12, [0, 1]).map((c) => c.i).sort()).toEqual([2, 3, 4]);
	});
	test('new cards can come in a fixed order', () => {
		M = createMastery({ store: () => store, key, item: (c) => c.i, freshRank: (c) => c.i });
		expect(M.pickCards(cards(30), 4).map((c) => c.i).sort()).toEqual([0, 1, 2, 3]);
	});
});

describe('how many words can move up now', () => {
	test('counts words, not cards, and says when the next one can', () => {
		const all = cards(3, ['a', 'b']);
		all.forEach((c) => put(c, 3, 0));
		expect(M.upInfo(all, MAX_M)).toEqual({ n: 0, next: Date.now() + GAP[3] });
		put({ i: 1, dir: 'b' }, 3, DAY);
		expect(M.upInfo(all, MAX_M).n).toBe(1);
	});
	test('new words count up to the ones a round brings; those at the cap do not', () => {
		expect(M.upInfo(cards(50), MAX_M).n).toBe(NEW_CAP);
		const all = cards(5);
		all.forEach((c) => put(c, 2, DAY));
		expect(M.upInfo(all, 2)).toEqual({ n: 0, next: Infinity });
	});
});

describe('can it go up now', () => {
	const c = { i: 0, dir: 'a' };
	test('a new card can, and so can one whose time has passed', () => {
		expect(M.canRise(c)).toBe(true);
		put(c, 3, GAP[3]);
		expect(M.canRise(c)).toBe(true);
	});
	test('not before its time, at the cap of the mode or at the top', () => {
		put(c, 3, GAP[3] - 1);
		expect(M.canRise(c)).toBe(false);
		put(c, 2, DAY);
		expect(M.canRise(c, 2)).toBe(false);
		put(c, MAX_M, REVIEWS[0]);
		expect(M.canRise(c)).toBe(false);
	});
});

test('below the top every direction waits the same', () => {
	expect(gapOf({ dir: 'dees' }, { m: 4 })).toBe(GAP[4]);
	expect(gapOf({ dir: 'esde' }, { m: 4 })).toBe(GAP[4]);
});

describe('today on the container bar', () => {
	const today = (raised = {}, list = cards(10)) => M.dayInfo(list, MAX_M, raised);

	test('counts what can still go up before midnight, and a few new words', () => {
		put({ i: 0, dir: 'a' }, 3, 0); // due in 20 h: tomorrow at 06:00
		put({ i: 1, dir: 'a' }, 3, 10 * HOUR); // due at 20:00 today
		put({ i: 2, dir: 'a' }, MAX_M, 90 * DAY); // mastered: a revision moves nothing up
		expect(today()).toEqual({ done: 0, total: 1 + NEW_CAP });
	});
	test('a new word that went up uses one of the new places of the day', () => {
		const c = { i: 0, dir: 'a' };
		put(c, 2, DAY); // went up, and could again
		expect(today({ [key(c)]: 1 })).toEqual({ done: 1, total: NEW_CAP });
	});
	test('a word counts once however many of its cards went up', () => {
		const list = cards(1, ['a', 'b']);
		list.forEach((c) => put(c, 1, 0));
		expect(today({ '0:a': 0, '0:b': 0 }, list)).toEqual({ done: 1, total: 1 });
	});
	test('a failed card takes its place off the stack', () => {
		const c = { i: 0, dir: 'a' };
		put(c, 1, 0); // due, so it has a place
		expect(today().total).toBe(1 + NEW_CAP);
		expect(today({ [key(c)]: -1 })).toEqual({ done: 0, total: NEW_CAP });
	});
	test('a failed new word uses one of the new places of the day', () => {
		const c = { i: 0, dir: 'a' };
		put(c, 0, 0);
		expect(today({ [key(c)]: -2 })).toEqual({ done: 0, total: NEW_CAP - 1 });
		// nor does its other direction come back as a new word
		expect(today({ [key(c)]: -2 }, cards(1, ['a', 'b']))).toEqual({ done: 0, total: 0 });
	});
	test('every miss is reported, even when there is no level left to lose', () => {
		const seen = [];
		M = createMastery({ store: () => store, key, item: (c) => c.i, onMiss: (...x) => seen.push(x) });
		const c = { i: 0, dir: 'a' };
		M.missM(c, -2);
		M.missM(c, -2);
		expect(seen).toEqual([['0:a', true], ['0:a', false]]);
	});
	test('every change of level is reported, and only a change', () => {
		const seen = [];
		M = createMastery({ store: () => store, key, item: (c) => c.i, onLevel: (...x) => seen.push(x) });
		const c = { i: 0, dir: 'a' };
		M.creditM(c);
		M.seenM(c);
		M.setM(c, 0);
		expect(seen).toEqual([['0:a', 0, 1, true], ['0:a', 1, 0, false]]);
	});
});
