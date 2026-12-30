// Graph algorithms, written the way the class solutions write their traces.
import { NAMES } from './kit.js';

/** Cost matrix: Infinity where there is no edge, 0 on the diagonal. */
export function matrix(n, edges, directed = true) {
	const m = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity)));
	for (const [a, b, w] of edges) {
		m[a][b] = w;
		if (!directed) m[b][a] = w;
	}
	return m;
}

/** One entry per iteration, the first with only the source in S. Ties go to the first node in alphabetical order. */
export function dijkstra(m, source = 0) {
	const n = m.length, S = [source], D = m[source].slice(), P = D.map((d, i) => (i !== source && d < Infinity ? source : null));
	const steps = [{ w: null, D: D.slice(), P: P.slice() }];
	while (S.length < n) {
		let w = -1;
		for (let i = 0; i < n; i++) if (!S.includes(i) && (w < 0 || D[i] < D[w])) w = i;
		S.push(w);
		for (let v = 0; v < n; v++) if (!S.includes(v) && D[w] + m[w][v] < D[v]) { D[v] = D[w] + m[w][v]; P[v] = w; }
		steps.push({ w, D: D.slice(), P: P.slice() });
	}
	return steps;
}

/** The matrices A and P after each pivot. P holds the node the path goes through, or null. */
export function floyd(m) {
	const A = m.map((r) => r.slice()), P = m.map((r) => r.map(() => null));
	return m.map((_, k) => {
		for (let i = 0; i < m.length; i++)
			for (let j = 0; j < m.length; j++)
				if (A[i][k] + A[k][j] < A[i][j]) { A[i][j] = A[i][k] + A[k][j]; P[i][j] = k; }
		return { k, A: A.map((r) => r.slice()), P: P.map((r) => r.slice()) };
	});
}

/** The nodes between i and j, both included, from Floyd's P. */
export function floydPath(P, i, j) {
	const between = (a, b) => (P[a][b] === null ? [] : [...between(a, P[a][b]), P[a][b], ...between(P[a][b], b)]);
	return [i, ...between(i, j), j];
}

/** Eccentricity of each node: the largest of its column (how far the farthest node is from reaching it). */
export const eccentricity = (A) => A.map((_, v) => Math.max(...A.map((r) => r[v])));

/** Depth-first traversal as a table: after each visit, the nodes still waiting, the next one first. */
export function depthFirst(n, edges, start) {
	const next = (v) => edges.filter((e) => e[0] === v).map((e) => e[1]).sort((a, b) => a - b);
	const seen = [], steps = [];
	let waiting = [start];
	while (waiting.length) {
		const v = waiting.shift();
		seen.push(v);
		const found = next(v).filter((u) => !seen.includes(u));
		waiting = [...found, ...waiting.filter((u) => !found.includes(u))];
		steps.push({ v, seen: seen.slice(), waiting: waiting.slice() });
	}
	return steps;
}

/** The edge Prim takes at each iteration, as [from the tree, new node, cost]. */
export function prim(n, edges, start = 0) {
	const m = matrix(n, edges, false), U = [start], steps = [];
	while (U.length < n) {
		let best = null;
		for (const a of U) for (let b = 0; b < n; b++) if (!U.includes(b) && m[a][b] < Infinity && (!best || m[a][b] < best[2])) best = [a, b, m[a][b]];
		U.push(best[1]);
		steps.push(best);
	}
	return steps;
}

// --- exercises ---

const name = (i) => (i === null ? '-' : NAMES[i]);
const cost = (d) => (d === Infinity ? 'inf' : String(d));
const list = (a) => a.map((i) => NAMES[i]).join(', ') || '-';

/** A graph where node 0 reaches some of the others directly and there are longer, cheaper ways. */
export function weighted(r, n, extra) {
	const edges = [], has = new Set();
	const add = (a, b, w) => { if (a !== b && !has.has(a + ',' + b)) { has.add(a + ',' + b); edges.push([a, b, w]); } };
	for (let v = 1; v < n; v++) add(r.int(0, v - 1), v, r.int(1, 6));
	while (edges.length < n - 1 + extra) { const a = r.int(0, n - 1), b = r.int(1, n - 1); add(a, b, r.int(2, 12)); if (has.size >= (n - 1) * (n - 1)) break; }
	return edges;
}

/** A graph from A where the distances improve in at least two iterations, so there is something to trace. */
export function dijkstraGraph(r, n = 5) {
	for (;;) {
		const edges = weighted(r, n, 4), steps = dijkstra(matrix(n, edges));
		if (steps.filter((s, i) => i && s.D.some((d, v) => d !== steps[i - 1].D[v])).length >= 2) return edges;
	}
}

/** Every node reaches every other (a cycle plus some edges), and at least three pivots improve something. */
export function floydGraph(r, n = 4) {
	for (;;) {
		const ring = r.shuffle([...Array(n).keys()]), edges = ring.map((a, i) => [a, ring[(i + 1) % n], r.int(1, 9)]);
		for (let k = 0; k < 40 && edges.length < n + 3; k++) {
			const a = r.int(0, n - 1), b = r.int(0, n - 1);
			if (a !== b && !edges.some((e) => e[0] === a && e[1] === b)) edges.push([a, b, r.int(2, 15)]);
		}
		const m = matrix(n, edges), steps = floyd(m);
		const better = steps.filter((s, i) => s.A.some((row, a) => row.some((v, b) => v !== (i ? steps[i - 1].A : m)[a][b])));
		if (better.length >= 3) return edges;
	}
}

export function dijkstraExercise(r) {
	const n = 5, edges = dijkstraGraph(r, n), steps = dijkstra(matrix(n, edges));
	const others = [...Array(n).keys()].slice(1);
	return {
		topic: 'dijkstra',
		title: 'Dijkstra from node A',
		text: 'Fill one row per iteration: the node that joins S, then D and P. Write inf where there is no path yet and - where P is empty. Break ties alphabetically.',
		figure: { graph: { n, edges, directed: true } },
		cols: [{ name: 'w' }, ...others.map((i) => ({ name: `D[${NAMES[i]}]` })), ...others.map((i) => ({ name: `P[${NAMES[i]}]` }))],
		steps: steps.map((s, it) => ({ rows: [{ head: String(it), cells: [name(s.w), ...others.map((i) => cost(s.D[i])), ...others.map((i) => name(s.P[i]))] }] }))
	};
}

export function floydExercise(r) {
	const n = 4, edges = floydGraph(r, n), steps = floyd(matrix(n, edges)), ids = [...Array(n).keys()];
	const ecc = eccentricity(steps.at(-1).A), finite = ecc.filter((e) => e < Infinity);
	return {
		topic: 'floyd',
		title: 'Floyd, eccentricity and centre',
		text: 'For each pivot write the whole matrices A and P (- where P is empty). Then give the eccentricity of every node and the centre of the graph.',
		figure: { graph: { n, edges, directed: true } },
		cols: [...ids.map((i) => ({ name: `A[·${NAMES[i]}]` })), ...ids.map((i) => ({ name: `P[·${NAMES[i]}]` }))],
		steps: [
			...steps.map((s) => ({ title: `Pivot ${NAMES[s.k]}`, rows: ids.map((i) => ({ head: NAMES[i], cells: [...s.A[i].map(cost), ...s.P[i].map(name)] })) })),
			{ title: 'Eccentricity (columns A to D), then the centre', rows: [
				{ head: 'ecc', cells: ecc.map(cost) },
				{ head: 'centre', cells: [finite.length ? ecc.flatMap((e, i) => (e === Math.min(...finite) ? [NAMES[i]] : [])) : '-'] }
			] }
		]
	};
}

export function dfsExercise(r) {
	const n = 8, edges = [];
	const order = [0, ...r.shuffle([1, 2, 3, 4, 5, 6, 7])];
	for (let i = 1; i < 7; i++) edges.push([order[r.int(0, i - 1)], order[i], 1]);
	for (let k = 0; k < 40 && edges.length < 12; k++) {
		const a = r.int(0, n - 1), b = r.int(0, n - 1);
		if (a !== b && !edges.some((e) => e[0] === a && e[1] === b) && !edges.some((e) => e[0] === b && e[1] === a)) edges.push([a, b, 1]);
	}
	return {
		topic: 'dfs',
		title: 'Depth-first traversal from node A',
		text: 'After visiting each node, write the traversal so far and the candidates, the next one first. Visit neighbours in alphabetical order.',
		figure: { graph: { n, edges, directed: true, unweighted: true } },
		cols: [{ name: 'Traversal', wide: true }, { name: 'Candidates', wide: true }],
		steps: depthFirst(n, edges, 0).map((s, i) => ({ rows: [{ head: String(i + 1), cells: [list(s.seen), list(s.waiting)] }] }))
	};
}

export function primExercise(r) {
	const n = 6, pairs = [];
	for (let v = 1; v < n; v++) pairs.push([r.int(0, v - 1), v]);
	for (let k = 0; k < 40 && pairs.length < 9; k++) {
		const a = r.int(0, n - 2), b = r.int(a + 1, n - 1);
		if (!pairs.some((p) => p[0] === a && p[1] === b)) pairs.push([a, b]);
	}
	// All costs different, so that there is only one right answer.
	const costs = r.distinct(pairs.length, 1, 20), edges = pairs.map(([a, b], i) => [a, b, costs[i]]);
	return {
		topic: 'prim',
		title: 'Prim from node A',
		text: 'At each iteration write the edge added to T (for example AB) and its cost.',
		figure: { graph: { n, edges, directed: false } },
		cols: [{ name: 'Edge' }, { name: 'Cost' }],
		steps: prim(n, edges).map(([a, b, w], i) => ({ rows: [{ head: String(i + 1), cells: [[NAMES[a] + NAMES[b], NAMES[b] + NAMES[a]], String(w)] }] }))
	};
}

/** Reading a finished Dijkstra: the path and its cost. */
export function pathExercise(r) {
	const n = 6;
	let edges, last, far;
	do {
		edges = weighted(r, n, 5);
		last = dijkstra(matrix(n, edges)).at(-1);
		far = [...Array(n).keys()].map((v) => {
			const path = [v];
			while (last.P[path[0]] !== null) path.unshift(last.P[path[0]]);
			return path;
		}).sort((a, b) => b.length - a.length)[0];
	} while (far.length < 3);
	const to = far.at(-1);
	return {
		topic: 'path',
		title: 'Reading the result of Dijkstra',
		text: `Dijkstra from A gave D = [${last.D.map(cost).join(', ')}] and P = [${last.P.map(name).join(', ')}], in the order A to ${NAMES[n - 1]}. Give the cheapest path from A to ${NAMES[to]}, its cost, and the complexity of obtaining that cost once D is known.`,
		figure: null,
		cols: [{ name: 'Answer', wide: true }],
		steps: [{ rows: [
			{ head: 'path', cells: [list(far)] },
			{ head: 'cost', cells: [cost(last.D[to])] },
			{ head: 'O( )', cells: ['O(1)'] }
		] }]
	};
}
