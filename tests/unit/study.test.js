import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { DAY, ExamRound, HOUR, MIN, mmss, withIds } from '#lib/study/base.svelte.js';
import { Study } from '#lib/study/study.svelte.js';
import { createApp as com } from '../../src/routes/com/app.js';
import { createApp as cpm2 } from '../../src/routes/cpm2/app.js';
import { createApp as cpmfinal } from '../../src/routes/cpmfinal/app.js';

const T0 = new Date('2026-12-01T10:00:00').getTime();
const make = (over = {}) => new Study({
	T: { bankDone: 'done', letters: 'ABCDE', decimal: ',', locale: 'es' }, X: {}, key: 'test', isMeta: /^None/, examTime: 'T09:00:00', unseenChance: 0.25,
	settings: { examDate: '', n: 10, minutes: 40, pen: 0.25, gens: 2 },
	topics: { a: { name: 'A' }, b: { name: 'B' } },
	questions: Array.from({ length: 40 }, (_, i) => ({ t: i % 2 ? 'a' : 'b', q: 'Q' + i, o: ['1', '2', '3', 'None'], a: 0, e: '' })),
	cards: Array.from({ length: 30 }, (_, i) => ['a', 'front ' + i, 'back']),
	generators: Object.fromEntries(['g', 'h'].map((k) => [k, { t: 'a', make: () => ({ q: 'gen', o: ['1', '2'], a: 0 }) }])), ...over
});
let app;
beforeEach(() => { vi.useFakeTimers({ now: T0 }); vi.stubGlobal('window', { scrollTo() {} }); app = make(); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
const id = (i) => app.questions[i].id;
const dueIn = (i) => app.S.q[id(i)].due - Date.now();

describe('spaced repetition', () => {
	test('how long a question stays away depends on how sure the answer was', () => {
		app.recordQ(id(0), true, 'sure'); expect(dueIn(0)).toBe(3 * DAY);
		app.recordQ(id(1), true, 'doubt'); expect(dueIn(1)).toBe(DAY);
		app.recordQ(id(2), true, 'guess'); expect(dueIn(2)).toBe(DAY);
		app.recordQ(id(3), false, 'sure'); expect(dueIn(3)).toBe(10 * MIN);
	});
	test('it stays away longer each time, up to 35 days, and a mistake starts again', () => {
		const days = [];
		for (let k = 0; k < 5; k++) { app.recordQ(id(0), true, 'doubt'); days.push(dueIn(0) / DAY); }
		expect(days).toEqual([1, 3, 7, 16, 35]);
		app.recordQ(id(0), false, 'doubt');
		app.recordQ(id(0), true, 'doubt'); expect(dueIn(0)).toBe(DAY);
	});
	test('guessing right never counts as knowing more', () => {
		for (let k = 0; k < 6; k++) app.recordQ(id(0), true, 'guess');
		expect(app.S.q[id(0)].box).toBe(1);
	});
	test('with an exam near everything comes back before it, but never within 20 hours', () => {
		app.S.settings.examDate = '2026-12-05';
		for (let k = 0; k < 5; k++) app.recordQ(id(0), true, 'sure');
		expect(dueIn(0)).toBeCloseTo((app.examMs - T0) / 2, -3);
		app.S.settings.examDate = '2026-12-02';
		app.recordQ(id(0), true, 'sure'); expect(dueIn(0)).toBe(20 * HOUR);
	});
});

describe('sessions', () => {
	test('a smart one has ten different questions; one answered right does not come back in it or in the next', () => {
		app.practise('smart');
		const first = app.session.items;
		expect(first).toHaveLength(10);
		for (let i = 0; i < 10; i++) { app.session.current.pick(0); app.answer('doubt'); app.nextQuestion(); }
		expect(app.screen.page).toBe('sessionEnd');
		const seen = new Set(first.filter((q) => !q.gen).map((q) => q.id));
		expect(seen.size).toBe(first.filter((q) => !q.gen).length);
		app.practise('smart');
		expect(app.session.items.filter((q) => seen.has(q.id))).toEqual([]);
	});
	test('a mistake comes back once more, and that time is not written down', () => {
		app.practise('a');
		const q = app.session.items[0];
		app.session.current.pick(1); app.answer('sure');
		expect(app.session.items).toHaveLength(11);
		expect(app.session.items[4]).toMatchObject({ id: q.id, again: true });
		for (let i = 0; i < 4; i++) app.nextQuestion();
		app.session.current.pick(1); app.answer('sure');
		expect(app.session.items).toHaveLength(11);
		expect(app.S.q[q.id].seen).toBe(1);
	});
	test('it cannot be answered without choosing, nor twice', () => {
		app.practise('a');
		app.answer('sure'); expect(app.session.current.done).toBe(false);
		app.session.current.pick(0); app.answer('sure'); app.answer('sure');
		expect(app.S.conf.sure).toEqual([1, 0]);
	});
	test('once the whole bank is known, it fills up with exercises', () => {
		app.questions.forEach((q) => app.recordQ(q.id, true, 'sure'));
		const { items, note } = app.buildSession('smart');
		expect(items).toHaveLength(10);
		expect(items.every((q) => q.gen)).toBe(true);
		expect(note).toBe('done');
	});
});

describe('marks', () => {
	const one = { o: ['a', 'b', 'c', 'd'], a: 2 }, many = { o: ['a', 'b', 'c', 'd'], a: [0, 1], m: 1 };
	test('one right answer: +1, the penalty, or nothing if blank', () => {
		expect(app.score(one, 2)).toEqual({ ok: true, blank: false, pts: 1 });
		expect(app.score(one, 0).pts).toBe(-0.25);
		expect(app.score(one, null)).toEqual({ ok: false, blank: true, pts: 0 });
	});
	test('several right answers: in part, and never under zero', () => {
		expect(app.score(many, [0, 1])).toMatchObject({ ok: true, pts: 1 });
		expect(app.score(many, [1]).pts).toBe(0.5);
		expect(app.score(many, [0, 2]).pts).toBe(0);
		expect(app.score(many, [2, 3]).pts).toBe(0);
		expect(app.score(many, [0, 1, 2, 3])).toMatchObject({ ok: false, pts: 0 });
		expect(app.score(many, []).blank).toBe(true);
	});
	test('options about the others stay last', () => {
		for (let k = 0; k < 20; k++) expect(app.optOrder(app.questions[0]).at(-1)).toBe(3);
		expect(app.optOrder({ o: ['x', 'y'], ns: 1 })).toEqual([0, 1]);
	});
});

describe('mock exams', () => {
	test('the clock runs out by itself, only once, and stopping it stops it', () => {
		const end = vi.fn();
		const e = new ExamRound(app.questions.slice(0, 3), [[0], [0], [0]], 1, () => { end(); e.stop(); });
		vi.advanceTimersByTime(59_000); expect(end).not.toHaveBeenCalled();
		vi.advanceTimersByTime(5000); expect(end).toHaveBeenCalledTimes(1);
	});
	test('picking the same option again leaves it blank', () => {
		const e = new ExamRound(app.questions.slice(0, 3), [[0], [0], [0]], 1, () => {});
		e.pick(2); expect(e.blanks).toBe(2);
		e.pick(2); expect(e.blanks).toBe(3);
		e.goTo(-1); expect(e.i).toBe(0);
		e.goTo(2); e.goTo(3); expect(e.i).toBe(2);
		e.stop();
	});
	test('it has as many questions as asked for, all different, from every topic', () => {
		const qs = app.pickExam(10, 2);
		expect(qs).toHaveLength(10);
		expect(qs.filter((q) => q.gen)).toHaveLength(2);
		expect(new Set(qs.filter((q) => !q.gen).map((q) => q.id)).size).toBe(8);
		expect(new Set(qs.map((q) => q.t))).toEqual(new Set(['a', 'b']));
	});
	test('what was answered right in the last three days comes only if there is nothing else', () => {
		const old = app.questions.slice(0, 20), recent = app.questions.slice(20);
		old.forEach((q) => { app.recordQ(q.id, true, 'sure'); app.recordQ(q.id, true, 'doubt'); });
		vi.setSystemTime(T0 + 4 * DAY);
		recent.forEach((q) => app.recordQ(q.id, true, 'doubt'));
		vi.setSystemTime(T0 + 5.5 * DAY); // these are due again, and the old ones are not
		const ids = new Set(recent.map((q) => q.id));
		expect(app.pickExam(10, 0).filter((q) => ids.has(q.id))).toEqual([]);
	});
});
test('days in a row', () => {
	app.touchDay(); vi.setSystemTime(T0 + DAY); app.touchDay();
	expect(app.streak).toBe(2);
	vi.setSystemTime(T0 + 2 * DAY); expect(app.streak).toBe(2);
	vi.setSystemTime(T0 + 3 * DAY); expect(app.streak).toBe(0);
});
test('small things: minutes and identifiers', () => {
	expect([mmss(0), mmss(-5), mmss(61_000), mmss(3_600_000)]).toEqual(['00:00', '00:00', '01:01', '60:00']);
	const q = { q: 'x', o: ['1', '2'] };
	const ids = withIds([q, q, { ...q, e: 'other explanation' }]).map((x) => x.id);
	expect(new Set(ids).size).toBe(3);
	expect(withIds([q])[0].id).toBe(withIds([{ ...q, a: 1 }])[0].id);
});

describe.each([['com', com, 306], ['cpm2', cpm2, 313], ['cpmfinal', cpmfinal, 482]])('the bank of %s', (_, create, total) => {
	const bank = create();
	test('every question can be answered and is explained', () => {
		expect(bank.questions).toHaveLength(total);
		for (const q of bank.questions) {
			expect(bank.topics[q.t], q.q).toBeDefined();
			expect(q.o.length, q.q).toBeGreaterThan(1);
			expect(new Set(q.o).size, 'repeated option: ' + q.q).toBe(q.o.length);
			expect(Array.isArray(q.a), q.q).toBe(!!q.m);
			for (const a of [q.a].flat()) expect(q.o[a], q.q).toBeDefined();
			expect([q.a].flat().length, q.q).toBeGreaterThan(0);
			expect(q.e, q.q).toBeTruthy();
		}
	});
	test('identifiers are different, and so are the ones of the cards', () => {
		expect(new Set(bank.questions.map((q) => q.id)).size).toBe(total);
		expect(new Set(bank.cards.map((c) => c.id)).size).toBe(bank.cards.length);
		for (const c of bank.cards) expect(bank.topics[c.t], c.f).toBeDefined();
	});
	test('every exercise belongs to a topic and makes a question with one answer or several', () => {
		for (const [k, g] of Object.entries(bank.generators)) {
			expect(bank.topics[g.t], k).toBeDefined();
			for (let i = 0; i < 40; i++) {
				const q = g.make();
				expect(new Set(q.o).size, `${k}: ${q.o}`).toBe(q.o.length);
				for (const a of [q.a].flat()) expect(q.o[a], k).toBeDefined();
				expect(q.q + q.e + q.o, k).not.toMatch(/undefined|NaN|\[object/);
			}
		}
	});
});
