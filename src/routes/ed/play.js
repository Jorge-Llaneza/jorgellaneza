// The same algorithms as moves to make on a drawing. A game is a list of frames:
//   { ask, scene, targets, many?, ordered?, choices?, after? }
// `targets` are the ids to touch (with `choices`, the right one). `many`: a set to mark and confirm, which
// may be empty; `ordered`: one after another. `after` is the drawing once it is answered, when it is worth seeing.
import { depthFirst, dijkstra, dijkstraGraph, floyd, floydGraph, matrix, prim, weighted } from './graphs.js';
import { closedExercise, complexitySnippets, nextPrime, place } from './hash.js';
import { NAMES } from './kit.js';
import { bInsert, bRemove, deletions, heapPop, heapPush, insert, preorder, remove } from './trees.js';
import { tr } from './i18n.js';

const ids = (n) => [...Array(n).keys()];
const cost = (d) => (d === Infinity ? '∞' : String(d));
const copy = (x) => structuredClone(x);
export const edgeId = (a, b) => `e${a}-${b}`;

// --- graphs ---

function dijkstraGame(r) {
	const n = 5, edges = dijkstraGraph(r, n), steps = dijkstra(matrix(n, edges));
	const scene = (s, done, current = null) => ({
		type: 'graph', n, edges, directed: true, done, current,
		badges: s.D.map((d, i) => (i === 0 ? '0' : cost(d))),
		tree: s.P.flatMap((p, v) => (p === null ? [] : [edgeId(p, v)]))
	});
	const frames = [], S = [0];
	for (let it = 1; it < steps.length; it++) {
		const before = steps[it - 1], now = steps[it], w = now.w;
		frames.push({ ask: tr('¿Qué nodo entra ahora en S? Si empatan, el primero alfabéticamente.'), scene: scene(before, S.slice()), targets: [`n${w}`] });
		S.push(w);
		const better = ids(n).filter((v) => now.D[v] !== before.D[v]).map((v) => `n${v}`);
		if (it < steps.length - 1) frames.push({ ask: tr('Marca los nodos cuyo camino mejora pasando por {w}', { w: NAMES[w] }), scene: scene(before, S.slice(), w), targets: better, many: true, after: scene(now, S.slice(), w) });
	}
	return frames;
}

function primGame(r) {
	const n = 6, pairs = [];
	for (let v = 1; v < n; v++) pairs.push([r.int(0, v - 1), v]);
	for (let k = 0; k < 40 && pairs.length < 9; k++) {
		const a = r.int(0, n - 2), b = r.int(a + 1, n - 1);
		if (!pairs.some((p) => p[0] === a && p[1] === b)) pairs.push([a, b]);
	}
	const costs = r.distinct(pairs.length, 1, 20), edges = pairs.map(([a, b], i) => [a, b, costs[i]]);
	const done = [0], tree = [];
	const scene = () => ({ type: 'graph', n, edges, directed: false, done: done.slice(), tree: tree.slice(), edgeTaps: true });
	return prim(n, edges).map(([a, b]) => {
		const id = edges.some((e) => e[0] === a && e[1] === b) ? edgeId(a, b) : edgeId(b, a);
		const frame = { ask: tr('Toca la arista que añade Prim'), scene: scene(), targets: [id] };
		done.push(b);
		tree.push(id);
		frame.after = scene();
		return frame;
	});
}

function dfsGame(r) {
	const n = 8, edges = [], order = [0, ...r.shuffle(ids(n).slice(1))];
	for (let i = 1; i < 7; i++) edges.push([order[r.int(0, i - 1)], order[i], 1]);
	for (let k = 0; k < 40 && edges.length < 12; k++) {
		const a = r.int(0, n - 1), b = r.int(0, n - 1);
		if (a !== b && !edges.some((e) => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a))) edges.push([a, b, 1]);
	}
	const steps = depthFirst(n, edges, 0);
	return steps.slice(1).map((s, i) => ({
		ask: tr('Profundidad, vecinos en orden alfabético: ¿qué nodo se visita ahora?'),
		scene: { type: 'graph', n, edges, directed: true, unweighted: true, done: steps[i].seen, tree: [], note: steps[i].seen.map((v) => NAMES[v]).join(' → ') },
		targets: [`n${s.v}`]
	}));
}

function pathGame(r) {
	const n = 6;
	let edges, last, path;
	do {
		edges = weighted(r, n, 5);
		last = dijkstra(matrix(n, edges)).at(-1);
		path = ids(n).map((v) => {
			const p = [v];
			while (last.P[p[0]] !== null) p.unshift(last.P[p[0]]);
			return p;
		}).sort((a, b) => b.length - a.length)[0];
	} while (path.length < 3);
	const table = `P = [${last.P.map((p) => (p === null ? '-' : NAMES[p])).join(', ')}]`;
	const to = path.at(-1);
	const costs = r.shuffle([last.D[to], last.D[to] + 1, last.D[to] + 3, Math.max(1, last.D[to] - 2)].map(String));
	return [
		{ ask: tr('Con P en la mano, toca en orden el camino de A a {to}', { to: NAMES[to] }), scene: { type: 'graph', n, edges, directed: true, done: [], tree: [], note: table }, targets: path.map((v) => `n${v}`), ordered: true },
		{ ask: tr('¿Cuánto cuesta ese camino?'), scene: { type: 'graph', n, edges, directed: true, done: path, tree: path.slice(1).map((v, i) => edgeId(path[i], v)), note: table }, choices: costs, targets: [String(costs.indexOf(String(last.D[to])))] }
	];
}

function floydGame(r) {
	const n = 4, edges = floydGraph(r, n), start = matrix(n, edges), steps = floyd(start);
	return steps.map((s, i) => {
		const before = i ? steps[i - 1].A : start;
		const better = ids(n).flatMap((a) => ids(n).filter((b) => s.A[a][b] !== before[a][b]).map((b) => `m${a}-${b}`));
		return {
			ask: tr('Pivote {k}: marca las casillas de A que mejoran', { k: NAMES[s.k] }),
			scene: { type: 'matrix', A: before.map((row) => row.map(cost)), pivot: s.k },
			targets: better, many: true,
			after: { type: 'matrix', A: s.A.map((row) => row.map(cost)), pivot: s.k, changed: better }
		};
	});
}

// --- trees ---

/** Ids of the empty places where a key could hang: "s{parent}L". */
export function places(t) {
	if (!t) return ['s-'];
	return [...(t.l ? places(t.l) : [`s${t.k}L`]), ...(t.r ? places(t.r) : [`s${t.k}R`])];
}
const placeFor = (t, k) => {
	if (!t) return 's-';
	const side = k < t.k ? t.l : t.r;
	return side ? placeFor(side, k) : `s${t.k}${k < t.k ? 'L' : 'R'}`;
};

function bstGame(r) {
	const keys = r.distinct(8, 1, 99);
	let t = insert(null, keys[0]);
	const frames = keys.slice(1).map((k) => {
		const before = copy(t), target = placeFor(t, k);
		t = insert(t, k);
		return { ask: tr('¿Dónde cuelga el {k}?', { k }), scene: { type: 'tree', root: before, slots: true, incoming: k }, targets: [target], after: { type: 'tree', root: copy(t), fresh: k } };
	});
	frames.push({ ask: tr('Toca los nodos en preorden'), scene: { type: 'tree', root: copy(t) }, targets: preorder(t).map((k) => `k${k}`), ordered: true });
	const two = [];
	const find = (x) => { if (!x) return; if (x.l && x.r) two.push(x); find(x.l); find(x.r); };
	find(t);
	if (two.length) {
		const gone = r.pick(two);
		let m = gone.l;
		while (m.r) m = m.r;
		const k = gone.k, heir = m.k, before = copy(t);
		t = remove(t, k);
		frames.push({ ask: tr('Se borra el {k}. ¿Qué clave ocupa su sitio?', { k }), scene: { type: 'tree', root: before, mark: k }, targets: [`k${heir}`], after: { type: 'tree', root: copy(t), fresh: heir } });
	}
	return frames;
}

const ROTATIONS = ['RSD', 'RSI', 'RDD', 'RDI'];

function avlGame(r) {
	let keys, rotations;
	do {
		keys = r.distinct(8, 1, 99);
		rotations = [];
		keys.reduce((t, k) => insert(t, k, rotations), null);
	} while (rotations.length < 3 || !rotations.some(([name]) => name.startsWith('RD')));
	const frames = [];
	let t = null;
	for (const k of keys) {
		const loose = insert(copy(t), k), done = [];
		t = insert(t, k, done);
		const unbalanced = { type: 'tree', root: loose, fresh: k }, fixed = { type: 'tree', root: copy(t), bf: true };
		frames.push({ ask: tr('Entra el {k}. ¿Hace falta rotar?', { k }), scene: unbalanced, choices: [tr('No'), ...ROTATIONS], targets: [String(done.length ? 1 + ROTATIONS.indexOf(done[0][0]) : 0)], after: done.length ? null : fixed });
		if (done.length) frames.push({ ask: tr('{rotation}: toca el nodo desequilibrado', { rotation: done[0][0] }), scene: unbalanced, targets: [`k${done[0][1]}`], after: fixed });
	}
	return frames;
}

function heapGame(r) {
	const keys = r.distinct(12, 1, 60);
	let h = keys.slice(0, 7).reduce(heapPush, []);
	const frames = [];
	const push = (k) => {
		const before = [...h, k];
		h = heapPush(h, k);
		frames.push({ ask: tr('Entra el {k} al final. ¿En qué posición acaba?', { k }), scene: { type: 'heap', a: before, fresh: k }, targets: [`c${h.indexOf(k)}`], after: { type: 'heap', a: h, fresh: k } });
	};
	const pop = () => {
		const min = h[0], last = h.at(-1), before = [last, ...h.slice(1, -1)];
		h = heapPop(h);
		frames.push({ ask: tr('Sale el {min} y el {last} sube a la raíz. ¿En qué posición acaba?', { min, last }), scene: { type: 'heap', a: before, fresh: last }, targets: [`c${h.indexOf(last)}`], after: { type: 'heap', a: h, fresh: last } });
	};
	push(keys[7]); push(keys[8]); pop(); pop(); push(keys[9]); pop(); push(keys[10]);
	return frames;
}

function btreeGame(r) {
	const keys = r.distinct(13, 1, 60);
	let t = keys.slice(0, 4).reduce((t, k) => bInsert(t, k, 2), null);
	const frames = [];
	const scene = (root, more) => ({ type: 'pages', root: copy(root), ...more });
	const leaf = (page, k, path = '0') => {
		if (!page.kids.length) return { page, path };
		let i = page.keys.findIndex((x) => x > k);
		if (i < 0) i = page.keys.length;
		return leaf(page.kids[i], k, `${path}.${i}`);
	};
	for (const k of keys.slice(4)) {
		const before = copy(t), at = leaf(t, k), full = at.page.keys.length === 4;
		const over = [...at.page.keys, k].sort((a, b) => a - b);
		t = bInsert(t, k, 2);
		const after = scene(t, { fresh: k });
		frames.push({ ask: tr('¿En qué página entra el {k}?', { k }), scene: scene(before, { incoming: k }), targets: [`p${at.path}`], after: full ? null : after });
		if (full) frames.push({ ask: tr('La página se desborda. ¿Qué clave sube?'), scene: scene(before, { overflow: over }), targets: [`k${over[2]}`], after });
	}
	return frames;
}

function bdeleteGame(r) {
	const { tree, gone } = deletions(r);
	const fixes = ['none', 'right', 'left', 'mergeRight', 'mergeLeft', 'join'];
	const choices = [tr('Nada'), tr('Pedir al hermano derecho'), tr('Pedir al hermano izquierdo'), tr('Unir con el derecho'), tr('Unir con el izquierdo'), tr('Unir sus dos hijos')];
	let t = tree;
	return gone.flatMap((k) => {
		const before = copy(t), done = bRemove(t, k, 2), { heir } = done;
		t = done.root;
		const after = { type: 'pages', root: copy(t) }, frames = [];
		if (heir !== null) frames.push({ ask: tr('Se borra el {k}, que no está en una hoja. Toca la clave que lo sustituye.', { k }), scene: { type: 'pages', root: before, keys: true, mark: k }, targets: [`k${heir}`] });
		frames.push({
			ask: heir === null ? tr('Se borra el {k}. ¿Qué necesita su página?', { k }) : tr('El {heir} sale de su hoja. ¿Qué necesita esa página?', { heir }),
			scene: { type: 'pages', root: before, mark: heir ?? k }, choices, targets: [String(fixes.indexOf(done.fix))], after
		});
		return frames;
	});
}

// --- hash tables and complexity ---

const askHash = (kind, k) => kind === 'linear' ? tr('Exploración lineal. ¿Dónde acaba el {k}?', { k })
	: kind === 'quadratic' ? tr('Exploración cuadrática. ¿Dónde acaba el {k}?', { k })
	: tr('Dispersión doble, R = 11. ¿Dónde acaba el {k}?', { k });

function hashGame(r) {
	const kind = r.pick(['linear', 'quadratic', 'double']), x = closedExercise(r, kind);
	const keys = x.steps.map((s) => Number(s.rows[0].head)), table = Array(13).fill(null);
	return keys.map((k) => {
		const before = table.slice(), { at } = place(table, kind, k);
		return { ask: askHash(kind, k), scene: { type: 'slots', cells: before, incoming: k, hint: `${k} mod 13` }, targets: [`c${at}`], after: { type: 'slots', cells: table.slice(), fresh: k } };
	});
}

function rehashGame(r) {
	const keys = r.distinct(4, 10, 99), small = Array(7).fill(null);
	for (const k of keys) place(small, 'linear', k);
	const big = Array(nextPrime(14)).fill(null);
	const first = { ask: tr('El factor de carga llega a 0,5. ¿De qué tamaño es la tabla nueva?'), scene: { type: 'slots', cells: small }, choices: ['14', '15', '17', '19'], targets: ['2'] };
	return [first, ...small.filter((k) => k !== null).map((k) => {
		const before = big.slice(), { at } = place(big, 'linear', k);
		return { ask: tr('Redispersión: ¿dónde va el {k}?', { k }), scene: { type: 'slots', cells: before, incoming: k, hint: `${k} mod 17`, old: small }, targets: [`c${at}`], after: { type: 'slots', cells: big.slice(), fresh: k, old: small } };
	})];
}

const ORDERS = ['O(1)', 'O(logn)', 'O(n)', 'O(nlogn)', 'O(n^2)', 'O(n^3)'];
const LABELS = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)'];

const complexityGame = (r) => complexitySnippets(r, 6).map(([code, order]) => ({
	ask: tr('¿De qué orden es?'), scene: { type: 'code', code }, choices: LABELS, targets: [String(ORDERS.indexOf(order))]
}));

export const GAMES = {
	complexity: complexityGame,
	dijkstra: dijkstraGame,
	floyd: floydGame,
	dfs: dfsGame,
	prim: primGame,
	path: pathGame,
	bst: bstGame,
	avl: avlGame,
	btree: btreeGame,
	bdelete: bdeleteGame,
	heap: heapGame,
	hash: (r) => (r.next() < 0.25 ? rehashGame(r) : hashGame(r))
};

/** Every id that can be touched in a drawing. */
export function touchable(scene) {
	if (scene.type === 'graph') return scene.edgeTaps ? scene.edges.map(([a, b]) => edgeId(a, b)) : ids(scene.n).map((i) => `n${i}`);
	if (scene.type === 'matrix') return scene.A.flatMap((row, a) => row.map((_, b) => `m${a}-${b}`));
	if (scene.type === 'heap') return scene.a.map((_, i) => `c${i}`);
	if (scene.type === 'slots') return scene.cells.map((_, i) => `c${i}`);
	if (scene.type === 'tree') {
		if (scene.slots) return places(scene.root);
		return preorder(scene.root).map((k) => `k${k}`);
	}
	if (scene.type === 'pages') {
		if (scene.keys) {
			const all = (p) => [...p.keys.map((k) => `k${k}`), ...p.kids.flatMap(all)];
			return all(scene.root);
		}
		if (scene.overflow) return scene.overflow.map((k) => `k${k}`);
		const walk = (p, path) => [`p${path}`, ...p.kids.flatMap((c, i) => walk(c, `${path}.${i}`))];
		return walk(scene.root, '0');
	}
	return [];
}
