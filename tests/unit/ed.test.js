// The ED app: the algorithms against the solved exercises of the course, and every generated exercise.
import { test, expect } from 'vitest';
import { depthFirst, dijkstra, eccentricity, floyd, floydGraph, floydPath, matrix, prim } from '../../src/routes/ed/graphs.js';
import { bInsert, bRemove, heapPop, heapPush, height, inorder, insert, levels, preorder, remove } from '../../src/routes/ed/trees.js';
import { nextPrime, place, prevPrime, probe } from '../../src/routes/ed/hash.js';
import { grade, KINDS, paper } from '../../src/routes/ed/exercises.js';
import { QUESTIONS } from '../../src/routes/ed/test.js';
import { GAMES, touchable } from '../../src/routes/ed/play.js';
import { normalize, right, rng, shown } from '../../src/routes/ed/kit.js';

const n = (s) => 'ABCDEFGHIJKLMNOPQR'.indexOf(s);
const E = (s) => s.split(' ').map((e) => [n(e[0]), n(e[1]), Number(e.slice(2) || 1)]);
// The graph of the class exercises on Dijkstra and Floyd.
const CLASS = matrix(5, E('AB1 AD3 AE10 BC5 CE1 DC2 DE6'));

test('Dijkstra, as in the class solution', () => {
	const steps = dijkstra(CLASS);
	expect(steps.map((s) => s.w)).toEqual([null, 1, 3, 2, 4]);
	expect(steps.map((s) => s.D)).toEqual([[0, 1, Infinity, 3, 10], [0, 1, 6, 3, 10], [0, 1, 5, 3, 9], [0, 1, 5, 3, 6], [0, 1, 5, 3, 6]]);
	expect(steps.at(-1).P).toEqual([null, 0, 3, 0, 2]);
});

test('Floyd and the centre of the graph, as in the class solution', () => {
	const last = floyd(CLASS).at(-1);
	expect(last.A[0]).toEqual([0, 1, 5, 3, 6]);
	expect(floydPath(last.P, 0, 4)).toEqual([0, 3, 2, 4]);
	const towns = floyd(matrix(5, [[0, 1, 20], [0, 2, 25], [0, 3, 29], [1, 2, 24], [1, 4, 14], [2, 3, 12], [2, 4, 9], [3, 4, 6]], false)).at(-1);
	expect(eccentricity(towns.A)).toEqual([34, 23, 25, 29, 34]);
});

test('depth-first traversal and its candidates, as in the class solution', () => {
	const edges = E('AB AE AH AO EA EB HA HE HL LI LM IE OL');
	const steps = depthFirst(18, edges, n('A'));
	const text = (a) => a.map((i) => 'ABCDEFGHIJKLMNOPQR'[i]).join('');
	expect(steps.map((s) => text(s.waiting))).toEqual(['BEHO', 'EHO', 'HO', 'LO', 'IMO', 'MO', 'O', '']);
	expect(text(steps.at(-1).seen)).toBe('ABEHLIMO');
	expect(text(depthFirst(18, edges, n('E')).at(-1).seen)).toBe('EABHLIMO');
});

test('Prim builds a spanning tree of the cost of the class solution', () => {
	const tree = prim(10, E('AB2 AH2 BC3 BD1 BG4 CE3 CF2 DE4 DI1 EF2 FI3 GH1 IJ1'));
	expect(tree).toHaveLength(9);
	expect(tree.reduce((s, e) => s + e[2], 0)).toBe(15);
});

test('search trees', () => {
	const bst = [50, 25, 75, 10, 40].reduce((t, k) => insert(t, k), null);
	expect(preorder(bst)).toEqual([50, 25, 10, 40, 75]);
	expect(preorder(remove(bst, 50))).toEqual([40, 25, 10, 75]);
	for (const [keys, rotation, root] of [[[30, 20, 10], 'RSI', 20], [[10, 20, 30], 'RSD', 20], [[50, 25, 30], 'RDI', 30], [[25, 50, 30], 'RDD', 30]]) {
		const done = [], t = keys.reduce((t, k) => insert(t, k, done), null);
		expect([done[0][0], t.k]).toEqual([rotation, root]);
	}
});

test('AVL trees stay balanced and ordered whatever is inserted and deleted', () => {
	const r = rng(7), balanced = (t) => !t || (Math.abs(height(t.r) - height(t.l)) < 2 && balanced(t.l) && balanced(t.r));
	for (let round = 0; round < 200; round++) {
		const keys = r.distinct(20, 1, 99);
		let t = null;
		for (const k of keys) { t = insert(t, k, []); expect(balanced(t)).toBe(true); }
		for (const k of keys.slice(0, 10)) { t = remove(t, k, []); expect(balanced(t)).toBe(true); }
		expect(inorder(t)).toEqual(keys.slice(10).sort((a, b) => a - b));
	}
});

test('B-trees: the split of the slides, and the rules of a page', () => {
	const t = [4, 6, 8, 14, 17].reduce((t, k) => bInsert(t, k, 2), null);
	expect(levels(t)).toEqual(['8', '4 6 / 14 17']);
	const r = rng(3);
	for (let round = 0; round < 200; round++) {
		const tree = r.distinct(30, 1, 99).reduce((t, k) => bInsert(t, k, 2), null), depths = new Set();
		const walk = (p, d, root) => {
			expect(p.keys.length).toBeGreaterThanOrEqual(root ? 1 : 2);
			expect(p.keys.length).toBeLessThanOrEqual(4);
			if (!p.kids.length) return depths.add(d);
			expect(p.kids).toHaveLength(p.keys.length + 1);
			p.kids.forEach((k) => walk(k, d + 1));
		};
		walk(tree, 0, true);
		expect(depths.size).toBe(1);
	}
});

test('heaps give their keys back in order', () => {
	const r = rng(5), keys = r.distinct(30, 1, 99);
	let h = keys.reduce(heapPush, []);
	const out = [];
	while (h.length) { out.push(h[0]); h = heapPop(h); }
	expect(out).toEqual(keys.slice().sort((a, b) => a - b));
});

test('hash probing and resizing sizes', () => {
	expect([nextPrime(14), prevPrime(13), nextPrime(12)]).toEqual([17, 11, 13]);
	expect([0, 1, 2].map((i) => probe('linear', 18, i, 13))).toEqual([5, 6, 7]);
	expect([0, 1, 2].map((i) => probe('quadratic', 18, i, 13))).toEqual([5, 6, 9]);
	expect([0, 1].map((i) => probe('double', 5, i, 13))).toEqual([5, 11]);
	const table = Array(13).fill(null);
	expect([5, 18].map((x) => place(table, 'linear', x))).toEqual([{ at: 5, tries: 0 }, { at: 6, tries: 1 }]);
});

test('every kind of exercise is well formed, many times over', () => {
	for (const [kind, make] of Object.entries(KINDS))
		for (let seed = 1; seed <= 150; seed++) {
			const x = make(rng(seed));
			expect(x.title && x.text, kind).toBeTruthy();
			expect(x.steps.length, kind).toBeGreaterThan(0);
			for (const row of x.steps.flatMap((s) => s.rows)) {
				expect(row.cells.length, `${kind} ${seed}`).toBeGreaterThan(0);
				expect(row.cells.length).toBeLessThanOrEqual(x.cols.length);
				for (const c of row.cells) { expect(shown(c), `${kind} ${seed}`).toMatch(/\S/); expect(right(shown(c), c)).toBe(true); }
			}
		}
});

test('answers are compared without minding how they are written', () => {
	expect(right(' {a, b , c} ', 'A, B, C')).toBe(true);
	expect(right('A B', 'B, A')).toBe(false);
	expect(right('∞', 'inf')).toBe(true);
	expect(right('', '-')).toBe(true);
	expect(right('o(n log n)', 'O(nlogn)')).toBe(true);
	expect(right('O(n²)', 'O(n^2)')).toBe(true);
	expect(right('ba', ['AB', 'BA'])).toBe(true);
	expect(normalize('4 8 / 12 | 1')).toBe('4,8,/,12,|,1');
});

test('a paper is the same for the same seed, and its grade is 75% exercises and 25% test', () => {
	const p = paper(1234);
	expect(paper(1234)).toEqual(p);
	expect(p.exercises).toHaveLength(6);
	expect(p.questions).toHaveLength(10);
	expect(grade(p, [1, 1, 1, 1, 1, 1], p.questions.map((q) => q.right))).toBe(10);
	expect(grade(p, [1, 1, 1], [])).toBe(3.8);
	expect(grade(p, [], [])).toBe(0);
});

test('the test questions have four different options each', () => {
	for (const [q, ...options] of QUESTIONS) expect(new Set(options).size, q).toBe(4);
	expect(new Set(QUESTIONS.map((q) => q[0])).size).toBe(QUESTIONS.length);
});

test('in every game, what has to be touched is on the drawing', () => {
	for (const [kind, game] of Object.entries(GAMES))
		for (let seed = 1; seed <= 200; seed++) {
			const frames = game(rng(seed));
			expect(frames.length, kind).toBeGreaterThan(0);
			for (const f of frames) {
				expect(f.ask, kind).not.toContain('{');
				if (f.choices) { expect(f.targets).toHaveLength(1); expect(f.choices[f.targets[0]], `${kind} ${seed}`).toBeDefined(); expect(new Set(f.choices).size).toBe(f.choices.length); continue; }
				if (!f.many) expect(f.targets.length, `${kind} ${seed}`).toBeGreaterThan(0);
				const there = touchable(f.scene);
				for (const id of f.targets) expect(there, `${kind} ${seed} ${f.ask}`).toContain(id);
			}
		}
});

test('graphs give something to trace', () => {
	for (let seed = 1; seed <= 200; seed++) {
		const last = floyd(matrix(4, floydGraph(rng(seed)))).at(-1);
		expect(last.A.flat()).not.toContain(Infinity);
	}
});

test('the ways an answer may be written', () => {
	for (const [typed, expected] of [['{}', '-'], ['∅', '-'], ['O(n³)', 'O(n^3)'], ['O(n*n)', 'O(n^2)'], ['4 8/12 14', '4 8 / 12 14'], ['1,43', '1.43'], ['1.4', '1.43'], ['ABCE', 'A, B, C, E'], ['A→B→C', 'A, B, C'], ['A-B', 'AB'], ['(A,B)', 'AB']])
		expect(right(typed, expected), typed).toBe(true);
	expect(right('ACB', 'A, B, C')).toBe(false);
	expect(right('12', '1, 2')).toBe(false);
});

test('B-tree deletion, as in the class exercise', () => {
	let t = [6, 11, 5, 4, 8, 9, 12, 21, 14, 10, 19, 28, 3, 17, 32, 15, 16, 26, 27].reduce((t, k) => bInsert(t, k, 2), null);
	for (const k of [11, 15, 6, 16, 10, 12, 28, 27]) t = bRemove(t, k, 2).root;
	expect(levels(t)).toEqual(['5 17', '3 4 / 8 9 14 / 19 21 26 32']);
});

test('B-trees keep their rules while keys are deleted', () => {
	const r = rng(9);
	for (let round = 0; round < 200; round++) {
		const keys = r.distinct(30, 1, 99);
		let t = keys.reduce((t, k) => bInsert(t, k, 2), null);
		const left = new Set(keys);
		for (const k of r.shuffle(keys)) {
			t = bRemove(t, k, 2).root;
			left.delete(k);
			const found = [], depths = new Set();
			const walk = (p, d, root) => {
				if (!root) expect(p.keys.length).toBeGreaterThanOrEqual(2);
				expect(p.keys.length).toBeLessThanOrEqual(4);
				if (p.kids.length) expect(p.kids).toHaveLength(p.keys.length + 1); else depths.add(d);
				p.keys.forEach((x, i) => { if (p.kids.length) walk(p.kids[i], d + 1); found.push(x); });
				if (p.kids.length) walk(p.kids.at(-1), d + 1);
			};
			if (t) walk(t, 0, true);
			expect(found).toEqual([...left].sort((a, b) => a - b));
			expect(depths.size).toBeLessThan(2);
		}
	}
});
