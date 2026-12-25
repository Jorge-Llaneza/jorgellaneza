import { describe, expect, test } from 'vitest';
import { aoTree, clausal0, classify, cnfToF, compose, consistent, countermodel, Cst, equiv, ev0, ev1, Fn, freeVars, GEN, interps, isUnifier, mgu, parse0, parse1, sameS, show0, show1, showClauses, showS, showT, applyS, Var, vars0 } from '../../src/routes/com/logic.js';
import { boxesOf, gapsOf } from '../../src/routes/com/natural-deduction.js';
import { ND } from '../../src/routes/com/data-extra.js';
import { Q_L0 } from '../../src/routes/com/data-l0.js';

const term = (s) => { const t = parse1(`p(${s})`).args[0]; return t; };

describe('propositional logic', () => {
	test('precedence: ¬, ∧, ∨, →, ↔', () => {
		expect(show0(parse0('¬p ∧ q ∨ r → s ↔ t'))).toBe(show0(parse0('((((¬p) ∧ q) ∨ r) → s) ↔ t')));
		expect(parse0('p -> q')).toEqual(parse0('p → q'));
		for (const bad of ['p ∧', '(p', 'p q', 'p ? q', '']) expect(() => parse0(bad), bad).toThrow();
	});
	test('classifies known formulas', () => {
		for (const f of ['p ∨ ¬p', '(p → q) ↔ (¬q → ¬p)', '((p → q) → p) → p', '¬(p ∧ q) ↔ ¬p ∨ ¬q']) expect(classify(f), f).toBe('valid');
		for (const f of ['p ∧ ¬p', '(p ∨ q) ∧ ¬p ∧ ¬q']) expect(classify(f), f).toBe('unsat');
		for (const f of ['p', '(p → q) → p', 'p → q']) expect(classify(f), f).toBe('sat');
	});
	test('sound arguments, countermodels and consistency', () => {
		expect(countermodel(['p → q', '¬q'], '¬p')).toBe(null);
		expect(countermodel(['p → q', 'q'], 'p')).toEqual({ p: false, q: true });
		expect(consistent(['p → q', '¬q', 'p'])).toBe(false);
		expect(consistent(['p ∨ q', '¬p'])).toBe(true);
	});
	test('the clausal form is made of clauses and means the same', () => {
		expect(showClauses(clausal0('p → q'))).toBe('{¬p ∨ q}');
		expect(clausal0('p ∨ ¬p')).toEqual([]);
		for (const f of ['¬(p ∧ (¬q → ¬r))', '(p ↔ q) → r', '¬(p ↔ (q ∨ r))', '(p → q) ∧ (q → r) → (p → r)']) {
			const cs = clausal0(f);
			expect(cs.flat().every((l) => /^¬?[a-z]$/.test(l))).toBe(true);
			expect(equiv(cnfToF(cs), f), f).toBe(true);
		}
	});
});

describe('predicate logic', () => {
	test('reading a formula and its free variables', () => {
		expect(show1(parse1('∀X (p(X) → ∃Y q(X,f(Y),a))'))).toBe('∀X (p(X) → ∃Y q(X,f(Y),a))');
		expect(freeVars(parse1('∀X p(X,Y) ∧ q(X)'))).toEqual(['Y', 'X']);
	});
	test('the order of the quantifiers matters', () => {
		const M = { D: [1, 2, 3], c: {}, f: {}, p: { eq: (x, y) => x === y } };
		const [all, one] = [parse1('∀X∃Y eq(X,Y)'), parse1('∃Y∀X eq(X,Y)')];
		expect([ev1(all, M), ev1(one, M)]).toEqual([true, false]);
		expect([aoTree(all, M).v, aoTree(one, M).v]).toEqual([true, false]);
	});
	test('unification: the most general one, clashes and the occurs check', () => {
		const u = (a, b) => mgu([parse1(a), parse1(b)].map((x) => Fn(x.n, x.args)));
		expect(showS(u('p(X,f(Y))', 'p(a,f(X))').mu)).toBe('{X/a, Y/a}');
		expect(u('p(a)', 'p(b)').ok).toBe(false);
		expect(u('p(X)', 'p(f(X))').ok).toBe(false);
		expect(u('p(X)', 'q(X)').ok).toBe(false);
	});
	test('composing two substitutions is applying one after the other', () => {
		const s1 = [['X', term('f(Y)')], ['Y', Var('Z')]], s2 = [['X', Cst('a')], ['Y', Cst('b')], ['Z', Var('Y')]];
		expect(showS(compose(s1, s2))).toBe('{X/f(b), Z/Y}');
		for (const t of ['X', 'Y', 'Z', 'g(X)']) expect(showT(applyS(term(t), compose(s1, s2)))).toBe(showT(applyS(applyS(term(t), s1), s2)));
	});
});

/** Each generated exercise is worked out again from what it says, not from how it was made. */
describe('generated exercises have the answer they say', () => {
	const times = (k, f, n = 60) => { for (let i = 0; i < n; i++) f(GEN[k].make()); };
	const set = (s) => s.match(/^\{(.*)\}$/)[1];
	/** Splits "p(X,a), p(b,Y)" at the commas outside parentheses. */
	const split = (s) => { const out = ['']; let d = 0; for (const c of s) { if (c === '(') d++; if (c === ')') d--; if (c === ',' && !d) out.push(''); else out[out.length - 1] += c; } return out.map((x) => x.trim()).filter(Boolean); };
	const subst = (s) => split(set(s)).map((x) => { const i = x.indexOf('/'); return [x.slice(0, i), term(x.slice(i + 1))]; });
	const terms = (s) => split(set(s)).map(parse1).map((x) => Fn(x.n, x.args));

	test('all of them: different options and an answer among them', () => {
		for (const k in GEN) times(k, (q) => {
			expect(new Set(q.o).size, k + ' ' + q.q).toBe(q.o.length);
			for (const a of [q.a].flat()) expect(q.o[a], k).toBeDefined();
			if (q.m) expect(q.a.length).toBeGreaterThan(0);
			expect(q.e).toBeTruthy();
		}, 25);
	});
	test('classify', () => times('clas', (q) => {
		const f = parse0(q.c), rows = interps(vars0(f)).map((I) => ev0(f, I));
		expect(q.a, q.c).toBe(rows.every(Boolean) ? 0 : rows.some(Boolean) ? 1 : 2);
	}));
	test('arguments', () => times('sound', (q) => expect(q.a, q.c).toBe(classify(q.c) === 'valid' ? 0 : 3)));
	test('clausal form', () => times('cf0', (q) => {
		const same = q.o.slice(0, 3).map((o) => { const s = o.replace('The set of clauses: ', ''); return equiv(split(set(s)).map((c) => `(${c})`).join(' ∧ '), q.c); });
		expect(same.indexOf(true) < 0 ? 3 : same.indexOf(true), q.c + ' ' + q.o).toBe(q.a);
		expect(same.filter(Boolean).length).toBeLessThan(2);
	}));
	test('most general unifier', () => times('mgu', (q) => {
		const set2 = terms(q.q.match(/of (\{.+?\}) \(X/)[1]), ok = q.o.slice(0, 3).map((o) => isUnifier(set2, subst(o)));
		expect(ok.indexOf(true) < 0 ? 3 : ok.indexOf(true), q.q + q.o).toBe(q.a);
		if (q.a === 3) expect(mgu(set2).ok).toBe(false);
	}));
	test('statements about unification', () => times('unif', (q) => q.o.forEach((o, i) => {
		const s = terms(o.match(/set (\{.+?\}) is/)[1]), said = o.match(/ is (\{.*\})$/);
		expect(said ? isUnifier(s, subst(said[1])) : !mgu(s).ok, o).toBe(q.a.includes(i));
	})));
	test('composition', () => times('comp', (q) => {
		const [, a, b] = q.q.match(/σ₁ = (\{.*?\}) and σ₂ = (\{.*?\}) \(X/).map((x, i) => (i ? subst(x) : x));
		q.o.forEach((o, i) => { const [l, r] = o.split(' = '); expect(sameS(subst(r), l === 'σ₁σ₂' ? compose(a, b) : compose(b, a)), o).toBe(i === q.a); });
	}));
	test('Skolem: each constant or function depends on the ∀ before it, and only on those', () => times('sko', (q) => {
		const pref = [...q.c.matchAll(/([∀∃])([XYZW])/g)], body = q.c.match(/\[(.*)\]/)[1];
		let f = 0, c = 0; const univ = [], m = {};
		for (const [, quant, v] of pref) { if (quant === '∀') univ.push(v); else m[v] = univ.length ? `${'fgh'[f++]}(${univ})` : 'abc'[c++]; }
		expect(q.o[q.a]).toBe(univ.map((v) => '∀' + v).join('') + ' [' + body.replace(/\b[XYZW]\b/g, (v) => m[v] ?? v) + ']');
	}));
});

describe('natural deduction', () => {
	test('gaps: the right answer is there once, among different ones', () => {
		ND.forEach((_, i) => { for (let k = 0; k < 20; k++) for (const g of Object.values(gapsOf(i))) {
			expect(new Set(g.opts).size).toBe(g.opts.length);
			expect(g.opts).toContain(g.right);
			expect(g.opts.length).toBeGreaterThan(1);
		} });
	});
	test('lines only cite the ones before them, and none is lost in the boxes', () => {
		ND.forEach((p, i) => {
			p.lines.forEach(([, , just], li) => { for (const n of just.match(/\d+/g) ?? []) expect(+n, `${p.goal} line ${li + 1}`).toBeLessThanOrEqual(li); });
			expect(boxesOf(i).flat(Infinity)).toEqual(p.lines.map((_, li) => li));
		});
	});
	test('propositional proofs: every line follows from the premises and the assumptions still open', () => {
		for (const p of ND.filter((x) => x.t === 'p3')) {
			const open = [];
			p.lines.forEach(([depth, f, just], li) => {
				while (open.length && open.at(-1)[0] > depth) open.pop();
				// A second assumption at the same depth opens a new box, and closes the one before.
				if (just === 'Assumption') { while (open.length && open.at(-1)[0] >= depth) open.pop(); open.push([depth, f]); return; }
				if (just === 'Premise') { open.unshift([0, f]); return; }
				expect(countermodel(open.map((x) => x[1]), f), `${p.goal}, line ${li + 1}: ${f}`).toBe(null);
			});
			const [prem, goal] = p.goal.split(' ⊢ ');
			expect(countermodel(split(prem), goal), p.goal).toBe(null);
			expect(equiv(p.lines.at(-1)[1], goal), p.goal).toBe(true);
		}
	});
	const split = (s) => s.slice(1, -1).split(', ');
});

test('questions of the bank that can be worked out have the right answer', () => {
	const checked = Q_L0.filter((q) => q.v);
	expect(checked.length).toBeGreaterThan(40);
	const parsed = (s) => { try { return parse0(s); } catch (e) { return null; } };
	const right = {
		eq: (q, o) => parsed(o) && equiv(o, q.v[1]),
		cons: (q, o) => consistent(o.slice(1, -1).split(', ')),
		sound: (q, o) => { const [p, c] = o.split(' ⊨ '); return !countermodel(p.slice(1, -1).split(', '), c); }
	};
	let n = 0;
	for (const q of checked) {
		if (!right[q.v[0]] || (q.v[0] === 'eq' && !q.o.every((o) => parsed(o) || /^None/.test(o)))) continue;
		n++;
		const ok = q.o.map((o, i) => (right[q.v[0]](q, o) ? i : -1)).filter((i) => i >= 0);
		expect(ok.length ? ok : [q.o.findIndex((o) => /^None/.test(o))], q.q + q.o).toEqual([q.a].flat());
	}
	expect(n).toBeGreaterThan(10);
});
