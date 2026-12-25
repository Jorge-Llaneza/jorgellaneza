import { describe, expect, test } from 'vitest';
import { GEN } from '../../src/routes/cpmfinal/gen.js';
import { finish, NONE } from '#lib/study/cpm/gen.js';
import { GEN as OLD, isRight } from '../../src/routes/archivo/cpm-partial-exam-game/problems.js';

// The formulas as the slides give them, applied to the numbers in the question.
const nums = (s) => (s.match(/\d+(\.\d+)?/g) ?? []).map(Number);
const log2 = Math.log2;
const CASES = {
	fitts: [3, (q) => { const [, A, D] = q.match(/is ([\d.]+) cm wide.*is ([\d.]+) cm away/); return 0.1 * log2(+D / +A + 1); }],
	hick: [3, (q) => 0.15 * log2(nums(q)[0] + 1)],
	power: [2, (q) => { const [, t, n] = q.match(/takes ([\d.]+) s.*number (\d+)/); return +t * (+n) ** -0.4; }],
	hp: [0, (q) => 170 + 70 * +q.match(/(\d) cognitive cycle/)[1]],
	gomsMenu: [2, (q) => { const [, n, m] = q.match(/with (\d+) options.*its (\d+) options/); return 0.15 * log2(+n + 1) + 0.15 * log2(+m + 1) + 2 * (1.1 + 0.2) + 0.25; }],
	gomsLogin: [2, (q) => {
		const [, u, p] = q.match(/a (\d+)-character user name and a (\d+)-character/).map(Number), K = 0.2, H = 0.4, P = 1.1;
		return (u + p) * K + (/expert/.test(q) ? P + K + H + 2 * K : 3 * (P + K) + 2 * H + 2 * H);
	}],
	gomsPoint: [3, (q) => { const [, S, D] = q.match(/S = (\d+) cm located at D = (\d+)/); return 0.1 * log2((2 * D) / S + 1) + 0.2; }]
};
describe('calculators', () => {
	test.each(Object.entries(CASES))('%s', (k, [d, answer]) => {
		for (let i = 0; i < 150; i++) {
			const q = GEN[k].make(), t = answer(q.q);
			const near = q.o.findIndex((o) => o !== NONE && Math.abs(parseFloat(o) - t) < 0.6 * 10 ** -d);
			expect(near < 0 ? q.o.indexOf(NONE) : near, `${q.q} ${q.o} (${t})`).toBe(q.a);
		}
	});
	test('which target is faster', () => {
		for (let i = 0; i < 100; i++) {
			const q = GEN.fittsCmp.make(), r = q.o.slice(0, 3).map((o) => { const [d, a] = nums(o); return d / a; });
			expect(r.indexOf(Math.min(...r)), q.o.join()).toBe(q.a);
		}
	});
});
test('ResourceBundle: the value comes from the closest file that has the key', () => {
	for (let i = 0; i < 300; i++) {
		const q = GEN.bundle.make(), key = q.c.match(/getString\("(\w+)"\)/)[1], loc = q.c.match(/new Locale\((.+?)\)/)[1].replace(/[" ]/g, '').replace(',', '_');
		const files = Object.fromEntries(q.c.split('# Textos').slice(1).map((f) => { const [name, ...lines] = f.trim().split('\n'); return [name.replace('.properties', '').replace(/^_/, ''), Object.fromEntries(lines.filter(Boolean).map((l) => l.split(/\s*=\s*/)))]; }));
		const found = [loc, loc.split('_')[0], ''].map((l) => files[l]?.[key]).find((v) => v != null);
		expect(q.o[q.a], q.c).toBe(found ?? 'A MissingResourceException is thrown');
	}
});
test('options: when the right one is left out, the answer is none of them', () => {
	for (let i = 0; i < 50; i++) {
		const f = finish('ok', ['a', 'b', 'c', 'd', 'ok'], 4, 1);
		expect(f).toMatchObject({ none: true, a: 4 });
		expect(f.o).not.toContain('ok');
	}
});
test('archived app: its problems accept their own solution, with a comma too, and not a wrong one', () => {
	for (const g of Object.values(OLD)) for (let i = 0; i < 50; i++) {
		const p = g.make();
		if (p.choice) { expect(isRight(p, p.ans)).toBe(true); continue; }
		expect(isRight(p, String(p.ans).replace('.', ','))).toBe(true);
		expect(isRight(p, p.ans * 1.5 + 0.1)).toBe(false);
		expect(isRight(p, 'x')).toBe(null);
	}
});
