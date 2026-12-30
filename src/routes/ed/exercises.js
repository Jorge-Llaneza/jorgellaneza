// The kinds of exercise there are, and how a paper is made of them.
import { complexityExercise, hashExercise } from './hash.js';
import { dfsExercise, dijkstraExercise, floydExercise, pathExercise, primExercise } from './graphs.js';
import { rng } from './kit.js';
import { avlExercise, bdeleteExercise, bstExercise, btreeExercise, heapExercise } from './trees.js';
import { QUESTIONS } from './test.js';

export const KINDS = {
	complexity: complexityExercise,
	dijkstra: dijkstraExercise,
	floyd: floydExercise,
	dfs: dfsExercise,
	prim: primExercise,
	path: pathExercise,
	bst: bstExercise,
	avl: avlExercise,
	btree: btreeExercise,
	bdelete: bdeleteExercise,
	heap: heapExercise,
	hash: hashExercise
};

const PARTS = [
	{ kinds: ['dijkstra', 'floyd', 'dfs', 'prim', 'path'], take: 3 },
	{ kinds: ['bst', 'avl', 'btree', 'bdelete', 'heap', 'complexity'], take: 2 },
	{ kinds: ['hash'], take: 1 }
];

/**
 * The paper of a seed: six exercises and ten test questions. `weak` (0 to 1 by kind, how badly it goes)
 * makes a kind more likely to come out.
 */
export function paper(seed, weak = {}) {
	const r = rng(seed);
	const exercises = PARTS.flatMap(({ kinds, take }) => {
		const drawn = kinds.map((kind) => ({ kind, at: r.next() ** (1 / (1 + 2 * (weak[kind] ?? 0.5))) }));
		return drawn.sort((a, b) => b.at - a.at).slice(0, take).map((d) => KINDS[d.kind](r));
	});
	const questions = r.shuffle(QUESTIONS).slice(0, 10).map(([q, ...options]) => {
		const order = r.shuffle(options.map((_, i) => i));
		return { q, options: order.map((i) => options[i]), right: order.indexOf(0) };
	});
	return { exercises, questions };
}

/**
 * Out of 10. `marks` has 1, 0.5 or 0 for each exercise marked; `picked`, the option chosen in each
 * question. Exercises are 75% and the test 25%, as in the course; what is left blank counts as zero.
 */
export function grade(p, marks, picked) {
	const open = p.exercises.reduce((s, _, i) => s + (marks[i] ?? 0), 0) / p.exercises.length;
	const test = p.questions.filter((q, i) => picked[i] === q.right).length / p.questions.length;
	return Math.round((7.5 * open + 2.5 * test) * 10) / 10;
}
