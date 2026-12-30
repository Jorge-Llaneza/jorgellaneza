// Search trees (BST, AVL, B) and binary heaps, with the conventions of the course slides:
// BF = right height − left height; deleting a node with two children takes the largest key of the left
// subtree; the heap is a min-heap kept in an array.

// --- binary search trees ---

export const height = (t) => (t ? 1 + Math.max(height(t.l), height(t.r)) : 0);
export const preorder = (t) => (t ? [t.k, ...preorder(t.l), ...preorder(t.r)] : []);
export const inorder = (t) => (t ? [...inorder(t.l), t.k, ...inorder(t.r)] : []);

const single = {
	right: (n) => { const a = n.l; n.l = a.r; a.r = n; return a; },
	left: (n) => { const a = n.r; n.r = a.l; a.l = n; return a; }
};

/** Restores the balance of `n`, noting the rotation used, named as in the
 * slides after the side of the balance factor: RSI, RDI (BF −2, "left"), RSD, RDD (BF +2, "right"). */
function balance(n, done) {
	const bf = height(n.r) - height(n.l);
	if (bf < -1) {
		if (height(n.l.r) > height(n.l.l)) { done.push(['RDI', n.k]); n.l = single.left(n.l); }
		else done.push(['RSI', n.k]);
		return single.right(n);
	}
	if (bf > 1) {
		if (height(n.r.l) > height(n.r.r)) { done.push(['RDD', n.k]); n.r = single.right(n.r); }
		else done.push(['RSD', n.k]);
		return single.left(n);
	}
	return n;
}

/** Changes the tree and gives the new root. With `done` it is an AVL, and the rotations are noted there. */
export function insert(t, k, done = null) {
	if (!t) return { k, l: null, r: null };
	if (k < t.k) t.l = insert(t.l, k, done);
	else t.r = insert(t.r, k, done);
	return done ? balance(t, done) : t;
}

export function remove(t, k, done = null) {
	if (!t) return null;
	if (k < t.k) t.l = remove(t.l, k, done);
	else if (k > t.k) t.r = remove(t.r, k, done);
	else if (!t.l) return t.r;
	else if (!t.r) return t.l;
	else {
		let m = t.l;
		while (m.r) m = m.r;
		t.k = m.k;
		t.l = remove(t.l, m.k, done);
	}
	return done ? balance(t, done) : t;
}

// --- B-trees of order n: pages other than the root hold n to 2n keys ---

export function bInsert(root, k, n) {
	const up = (page) => {
		let i = page.keys.findIndex((x) => x > k);
		if (i < 0) i = page.keys.length;
		if (page.kids.length) {
			const split = up(page.kids[i]);
			if (split) { page.keys.splice(i, 0, split.key); page.kids.splice(i + 1, 0, split.right); }
		} else page.keys.splice(i, 0, k);
		if (page.keys.length <= 2 * n) return null;
		const key = page.keys[n], right = { keys: page.keys.splice(n + 1), kids: page.kids.splice(n + 1) };
		page.keys.pop();
		return { key, right };
	};
	if (!root) return { keys: [k], kids: [] };
	const split = up(root);
	return split ? { keys: [split.key], kids: [root, split.right] } : root;
}

/**
 * Deletes a key that is there, as in the slides and the class exercise. A key between two leaves that cannot
 * spare one goes, and the two leaves become one ('join'). From any other page that is not a leaf, the smallest
 * key of the right subtree takes its place, or the largest of the left one if only that leaf can spare a key. A page left
 * short borrows from its right sibling, else from the left one, else merges with the right one (the left if
 * there is none). Gives the new root, the key that replaced it (or null) and what the leaf needed.
 */
export function bRemove(root, k, n) {
	const trail = [], down = (p, i) => { trail.push([p, i]); return p.kids[i]; };
	const edge = (p, side) => { while (p.kids.length) p = p.kids.at(side); return p; };
	let page = root, heir = null, joined = false;
	while (!page.keys.includes(k)) {
		let i = page.keys.findIndex((x) => x > k);
		if (i < 0) i = page.keys.length;
		page = down(page, i);
	}
	const i = page.keys.indexOf(k);
	if (!page.kids.length) page.keys.splice(i, 1);
	else if (!page.kids[i].kids.length && page.kids[i].keys.length <= n && page.kids[i + 1].keys.length <= n) {
		page.kids[i].keys.push(...page.kids[i + 1].keys);
		page.keys.splice(i, 1);
		page.kids.splice(i + 1, 1);
		joined = true;
	} else {
		const after = edge(page.kids[i + 1], 0).keys.length > n || edge(page.kids[i], -1).keys.length <= n;
		let leaf = down(page, after ? i + 1 : i);
		while (leaf.kids.length) leaf = down(leaf, after ? 0 : leaf.kids.length - 1);
		heir = after ? leaf.keys.shift() : leaf.keys.pop();
		page.keys[i] = heir;
	}

	const mend = (up, i) => {
		const child = up.kids[i], right = up.kids[i + 1], left = up.kids[i - 1];
		if (child.keys.length >= n) return 'none';
		if (right?.keys.length > n) {
			child.keys.push(up.keys[i]);
			up.keys[i] = right.keys.shift();
			if (right.kids.length) child.kids.push(right.kids.shift());
			return 'right';
		}
		if (left?.keys.length > n) {
			child.keys.unshift(up.keys[i - 1]);
			up.keys[i - 1] = left.keys.pop();
			if (left.kids.length) child.kids.unshift(left.kids.pop());
			return 'left';
		}
		const [into, from, at] = right ? [child, right, i] : [left, child, i - 1];
		into.keys.push(up.keys[at], ...from.keys);
		into.kids.push(...from.kids);
		up.keys.splice(at, 1);
		up.kids.splice(at + 1, 1);
		return right ? 'mergeRight' : 'mergeLeft';
	};
	const fixes = trail.reverse().map(([up, i]) => mend(up, i));
	return { root: root.keys.length ? root : (root.kids[0] ?? null), heir, fix: joined ? 'join' : (fixes[0] ?? 'none') };
}

/** A tree and keys to delete from it that meet several of the cases. */
export function deletions(r, count = 6) {
	for (;;) {
		const keys = r.distinct(17, 1, 60), tree = keys.reduce((t, k) => bInsert(t, k, 2), null);
		const gone = r.shuffle(keys).slice(0, count);
		let t = structuredClone(tree);
		const done = gone.map((k) => { const x = bRemove(t, k, 2); t = x.root; return x; });
		if (done.some((x) => x.heir !== null) && new Set(done.map((x) => x.fix)).size >= 3) return { tree, gone };
	}
}

/** Pages level by level: "10 20 | 4 8 / 12 14 / 30". */
export function levels(root) {
	const out = [];
	for (let row = root ? [root] : []; row.length; row = row.flatMap((p) => p.kids)) out.push(row.map((p) => p.keys.join(' ')).join(' / '));
	return out;
}

// --- binary min-heaps ---

export function heapPush(a, k) {
	const h = [...a, k];
	for (let i = h.length - 1; i > 0; ) {
		const up = (i - 1) >> 1;
		if (h[up] <= h[i]) break;
		[h[up], h[i]] = [h[i], h[up]];
		i = up;
	}
	return h;
}

export function heapPop(a) {
	const h = a.slice(), last = h.pop();
	if (!h.length) return h;
	h[0] = last;
	for (let i = 0; 2 * i + 1 < h.length; ) {
		let c = 2 * i + 1;
		if (c + 1 < h.length && h[c + 1] < h[c]) c++;
		if (h[i] <= h[c]) break;
		[h[i], h[c]] = [h[c], h[i]];
		i = c;
	}
	return h;
}

// --- exercises ---

const list = (a) => a.join(', ') || '-';
const build = (keys, done = null) => keys.reduce((t, k) => insert(t, k, done), null);

export function bstExercise(r) {
	const keys = r.distinct(9, 1, 99);
	let t = build(keys);
	const rows = [
		{ head: 'preorder', cells: [list(preorder(t))] },
		{ head: 'inorder', cells: [list(inorder(t))] },
		{ head: 'height (nodes)', cells: [String(height(t))] }
	];
	// Delete a node with two children, the interesting case.
	const two = [];
	const find = (n) => { if (!n) return; if (n.l && n.r) two.push(n.k); find(n.l); find(n.r); };
	find(t);
	const gone = two.length ? r.pick(two) : keys[0];
	t = remove(t, gone);
	return {
		topic: 'bst',
		title: 'Binary search tree',
		text: `Insert these keys into an empty BST: ${keys.join(', ')}. Give its traversals and height, then delete ${gone} and give the preorder again.`,
		figure: null,
		cols: [{ name: 'Answer', wide: true }],
		steps: [{ rows }, { title: `Delete ${gone}`, rows: [{ head: 'preorder', cells: [list(preorder(t))] }] }]
	};
}

export function avlExercise(r) {
	let keys, rotations;
	do {
		keys = r.distinct(8, 1, 99);
		rotations = [];
		build(keys, rotations);
	} while (rotations.length < 3 || !rotations.some(([name]) => name.startsWith('RD')));
	let t = null;
	const step = (head, change) => {
		const done = [];
		t = change(done);
		return { rows: [{ head, cells: [done.map((d) => d[0]).join(', ') || '-', done.map((d) => d[1]).join(', ') || '-', list(preorder(t))] }] };
	};
	const steps = keys.map((k) => step(`+${k}`, (done) => insert(t, k, done)));
	for (const k of r.shuffle(keys).slice(0, 2)) steps.push(step(`−${k}`, (done) => remove(t, k, done)));
	return {
		topic: 'avl',
		title: 'AVL tree: insert and delete',
		text: `Insert ${keys.join(', ')} into an empty AVL tree and then delete the two keys marked −. After each operation write the rotation (RSD, RSI, RDD, RDI or -), the key of the node it is applied to, and the preorder.`,
		figure: null,
		cols: [{ name: 'Rotation' }, { name: 'On node' }, { name: 'Preorder', wide: true }],
		steps
	};
}

export function btreeExercise(r) {
	const keys = r.distinct(12, 1, 60), n = 2;
	let t = null;
	const steps = keys.map((k) => {
		const before = levels(t).length;
		t = bInsert(t, k, n);
		const now = levels(t);
		return { rows: [{ head: `+${k}`, cells: [now[0], now.slice(1).join(' | ') || '-'] }] };
	});
	return {
		topic: 'btree',
		title: 'B-tree of order 2',
		text: `Insert ${keys.join(', ')} into an empty B-tree of order 2 (at most 4 keys per page). After each key write the root and the other levels. Separate the pages of a level with / and the levels with |.`,
		figure: null,
		cols: [{ name: 'Root', wide: true }, { name: 'Levels below', wide: true }],
		steps
	};
}

export function bdeleteExercise(r) {
	const { tree, gone } = deletions(r);
	const start = levels(tree);
	let t = tree;
	const steps = gone.map((k) => {
		t = bRemove(t, k, 2).root;
		const now = levels(t);
		return { rows: [{ head: `−${k}`, cells: [now[0], now.slice(1).join(' | ') || '-'] }] };
	});
	return {
		topic: 'bdelete',
		title: 'B-tree of order 2: deletion',
		text: `Delete ${gone.join(', ')} from this B-tree of order 2 (at least 2 keys per page but the root). After each key write the root and the other levels. Separate the pages of a level with / and the levels with |.`,
		figure: { code: start.join('\n') },
		cols: [{ name: 'Root', wide: true }, { name: 'Levels below', wide: true }],
		steps
	};
}

export function heapExercise(r) {
	const keys = r.distinct(11, 1, 60);
	let h = keys.slice(0, 7).reduce(heapPush, []);
	const start = h, ops = [];
	const note = (head) => ops.push({ rows: [{ head, cells: [list(h)] }] });
	for (const k of keys.slice(7, 9)) { h = heapPush(h, k); note(`insert ${k}`); }
	for (let i = 0; i < 2; i++) { h = heapPop(h); note('remove min'); }
	h = heapPush(h, keys[9]);
	note(`insert ${keys[9]}`);
	return {
		topic: 'heap',
		title: 'Binary min-heap',
		text: `The heap is stored as ${list(start)}. Write the array after each operation.`,
		figure: null,
		cols: [{ name: 'Array', wide: true }],
		steps: ops
	};
}
