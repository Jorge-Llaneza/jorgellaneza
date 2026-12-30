// cpmpractico: the pieces of code, the cases with mistakes and what comes next. The Java itself is compiled apart.
import { expect, test } from 'vitest';
import { BLOCKS, PIECES } from '../../src/routes/cpmpractico/pieces.js';
import { CASES, grade, spotsOf } from '../../src/routes/cpmpractico/faults.js';
import { graded, round, stateOf, today } from '../../src/routes/cpmpractico/schedule.js';

test('pieces: one id each, a block that exists, balanced code and something to tick', () => {
	const ids = [...PIECES, ...CASES].map((x) => x.id);
	expect(new Set(ids).size).toBe(ids.length);
	for (const [b] of BLOCKS) expect(PIECES.filter((p) => p.block === b).length, b).toBeGreaterThan(1);
	for (const p of PIECES) {
		expect(BLOCKS.map(([b]) => b), p.id).toContain(p.block);
		expect(p.checks.length, p.id).toBeGreaterThan(1);
		for (const [a, b] of ['()', '{}', '[]']) expect(p.code.split(a).length, p.id + a).toBe(p.code.split(b).length);
		expect(p.code.split('\n').every((l) => l.length <= 72), p.id + ': fits without scrolling').toBe(true);
	}
});

test('cases: several mistakes, some parts that are fine, and one key per part', () => {
	for (const c of CASES) {
		const spots = spotsOf(c);
		expect(new Set(spots.map((s) => s.key)).size, c.id).toBe(spots.length);
		expect(spots.filter((s) => s.why).length, c.id).toBeGreaterThan(1);
		expect(spots.filter((s) => !s.why).length, c.id).toBeGreaterThan(1);
		// No explanation out of reach.
		const written = c.kind === 'code' ? c.lines : c.parts.flatMap((p) => [p, ...(p.items ?? [])]);
		expect(written.filter((x) => x.why).length, c.id).toBe(spots.filter((s) => s.why).length);
	}
});

test('windows have no mistakes besides the ones they own up to', () => {
	for (const c of CASES.filter((x) => x.kind === 'window')) {
		const letters = { window: [], menu: [] };
		const check = (text, why, where, needed) => {
			const at = text.indexOf('_');
			if (at >= 0) letters[where].push(text[at + 1].toLowerCase());
			else if (needed) expect(why, `${c.id}: "${text}" has no mnemonic`).toBeTruthy();
			const first = text.replace('_', '')[0];
			if (first !== first.toUpperCase()) expect(why, `${c.id}: "${text}" starts in lower case`).toBeTruthy();
		};
		for (const p of c.parts) {
			if (p.label) {
				check(p.label, p.why, 'window', true);
				if (!p.label.endsWith(':')) expect(p.why, `${c.id}: ${p.label} has no colon`).toBeTruthy();
			}
			for (const x of p.items ?? []) if (x.text) check(x.text, x.why, p.type === 'menu' ? 'menu' : 'window', !x.default && x.text !== 'Cancelar');
		}
		for (const l of Object.values(letters)) expect(new Set(l).size, `${c.id}: repeated mnemonic in ${l}`).toBe(l.length);
	}
});

test('a case is clean with every mistake marked and nothing else', () => {
	for (const c of CASES) {
		const bad = spotsOf(c).filter((s) => s.why).map((s) => s.key), fine = spotsOf(c).find((s) => !s.why).key;
		expect(grade(c, new Set(bad))).toEqual({ hits: bad.length, total: bad.length, wrong: 0, clean: true });
		expect(grade(c, new Set([...bad, fine]))).toMatchObject({ wrong: 1, clean: false });
		expect(grade(c, new Set(bad.slice(1)))).toMatchObject({ hits: bad.length - 1, clean: false });
	}
});

test('what is right comes back after 1, 2 and 4 days; what is wrong, at once', () => {
	let r;
	for (const gap of [1, 2, 4, 4]) {
		r = graded(r, true, 100);
		expect(r.due).toBe(100 + gap);
		expect(stateOf(r, 100)).toBe('done');
		expect(stateOf(r, 100 + gap)).toBe('due');
	}
	r = graded(r, false, 100);
	expect(stateOf(r, 100)).toBe('due');
	expect(graded(r, true, 100).due).toBe(101);
	expect(stateOf(undefined, 100)).toBe('new');
});

test('a round takes first what failed, then what is new, then what is due', () => {
	const items = ['done', 'due', 'new', 'failed'].map((id) => ({ id }));
	const records = { done: { box: 1, due: 105 }, due: { box: 2, due: 99 }, failed: { box: 0, due: 90 } };
	expect(round(items, records, 100, 6).map((x) => x.id)).toEqual(['failed', 'new', 'due']);
	expect(round(items, records, 100, 1).map((x) => x.id)).toEqual(['failed']);
	expect(round([{ id: 'done' }], records, 100, 6), 'nothing pending: it can be practised anyway').toHaveLength(1);
});

test('days are counted by the calendar', () => {
	expect(today(new Date(2027, 0, 11)) - today(new Date(2026, 11, 30, 23, 59))).toBe(12);
});
