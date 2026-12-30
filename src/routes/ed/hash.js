// Hash tables with h(x) = x mod B, and the complexity questions.

export const isPrime = (n) => n > 1 && ![...Array(Math.floor(Math.sqrt(n))).keys()].some((i) => i && n % (i + 1) === 0);
export const nextPrime = (n) => { do n++; while (!isPrime(n)); return n; };
export const prevPrime = (n) => { do n--; while (!isPrime(n)); return n; };

/** The cell tried at attempt i. 'double' uses H2(x) = R − x mod R, R being the prime before B. */
export function probe(kind, x, i, B) {
	const h = x % B;
	if (kind === 'linear') return (h + i) % B;
	if (kind === 'quadratic') return (h + i * i) % B;
	const R = prevPrime(B);
	return (h + i * (R - (x % R))) % B;
}

/** Where x goes and after how many collisions; null if no free cell is found. */
export function place(table, kind, x) {
	for (let i = 0; i < table.length; i++) {
		const at = probe(kind, x, i, table.length);
		if (table[at] === null) { table[at] = x; return { at, tries: i }; }
	}
	return null;
}

const KINDS = {
	linear: 'linear probing, f(x) = (h(x) + i) mod B',
	quadratic: 'quadratic probing, f(x) = (h(x) + i²) mod B',
	double: 'double hashing, f(x) = (h(x) + i·H2(x)) mod B with H2(x) = R − x mod R, R the prime before B'
};
const cells = (table) => table.map((v) => (v === null ? '-' : String(v)));

export function closedExercise(r, kind = r.pick(Object.keys(KINDS))) {
	const B = 13;
	let keys, table, steps, ok;
	do {
		keys = r.distinct(6, 10, 99);
		table = Array(B).fill(null);
		ok = true;
		steps = keys.map((x) => {
			const p = place(table, kind, x);
			ok &&= !!p;
			return { rows: [{ head: String(x), cells: p ? [String(x % B), String(p.tries), String(p.at)] : [] }] };
		});
	} while (!ok || steps.filter((s) => s.rows[0].cells[1] !== '0').length < 2);
	return {
		topic: 'hash',
		title: 'Closed hash table',
		text: `B = ${B}, h(x) = x mod B, ${KINDS[kind]}. Insert ${keys.join(', ')}. For each key write h(x), the number of collisions and the cell where it ends up.`,
		figure: null,
		cols: [{ name: 'h(x)' }, { name: 'Collisions' }, { name: 'Cell' }],
		steps
	};
}

export function openExercise(r) {
	const B = 11, keys = r.distinct(9, 10, 99), table = Array.from({ length: B }, () => []);
	for (const x of keys) table[x % B].push(x);
	const longest = Math.max(...table.map((c) => c.length));
	return {
		topic: 'hash',
		title: 'Open hash table (chaining)',
		text: `B = ${B}, h(x) = x mod B. Insert ${keys.join(', ')}, appending each key at the end of its list. Write every list, then the load factor and the length of the longest search.`,
		figure: null,
		cols: [{ name: 'Content', wide: true }],
		steps: [{ rows: table.map((c, i) => ({ head: String(i), cells: [c.join(', ') || '-'] })) }, { title: 'Figures', rows: [
			{ head: 'load factor', cells: [[`${keys.length}/${B}`, (keys.length / B).toFixed(2)]] },
			{ head: 'longest search', cells: [String(longest)] }
		] }]
	};
}

export function rehashExercise(r) {
	const B = 7, keys = r.distinct(4, 10, 99), small = Array(B).fill(null);
	for (const x of keys) place(small, 'linear', x);
	const big = Array(nextPrime(2 * B)).fill(null);
	const moved = small.filter((x) => x !== null).map((x) => { const p = place(big, 'linear', x); return [String(x), String(p.at)]; });
	return {
		topic: 'hash',
		title: 'Dynamic resizing',
		text: `A closed table with linear probing, B = ${B}, receives ${keys.join(', ')}. The load factor reaches 0.5, so it is resized. Write the old table, the new size, and then each key with its new cell, in the order they are moved.`,
		figure: null,
		cols: [{ name: 'Key' }, { name: 'Cell' }],
		steps: [
			{ title: 'Old table', rows: cells(small).map((v, i) => ({ head: String(i), cells: [v] })) },
			{ title: 'New size', rows: [{ head: 'B', cells: [String(big.length)] }] },
			{ title: 'New cells, in the order the keys are moved', rows: moved.map((cells, i) => ({ head: `${i + 1}º`, cells })) }
		]
	};
}

export const hashExercise = (r) => r.pick([closedExercise, closedExercise, closedExercise, openExercise, rehashExercise])(r);

const SNIPPETS = [
	['for (int i = 0; i < n; i++)\n  work();', 'O(n)'],
	['for (int i = 0; i < n; i++)\n  for (int j = 0; j < n; j++)\n    work();', 'O(n^2)'],
	['for (int i = 0; i < n; i++)\n  for (int j = i; j < n; j++)\n    work();', 'O(n^2)'],
	['for (int i = 1; i < n; i *= 2)\n  work();', 'O(logn)'],
	['while (n > 0) {\n  work();\n  n = n / 3;\n}', 'O(logn)'],
	['for (int i = 0; i < n; i++)\n  for (int j = 1; j < n; j *= 2)\n    work();', 'O(nlogn)'],
	['for (int i = 0; i < 100; i++)\n  work();', 'O(1)'],
	['for (int i = 0; i < n; i++)\n  for (int j = 0; j < n; j++)\n    for (int k = 0; k < n; k++)\n      work();', 'O(n^3)'],
	['for (int i = 0; i < n; i++)\n  for (int j = 0; j < 10; j++)\n    work();', 'O(n)'],
	['for (int i = 0; i < n; i++)\n  work();\nfor (int j = 0; j < n; j++)\n  for (int k = 1; k < n; k *= 2)\n    work();', 'O(nlogn)']
];

export const complexitySnippets = (r, n) => r.shuffle(SNIPPETS).slice(0, n);

export function complexityExercise(r) {
	const some = complexitySnippets(r, 4);
	return {
		topic: 'complexity',
		title: 'Time complexity',
		text: 'work() runs in constant time. Give the order of each fragment.',
		figure: { code: some.map(([code], i) => `// ${'abcd'[i]}\n${code}`).join('\n\n') },
		cols: [{ name: 'Order' }],
		steps: [{ rows: some.map(([, o], i) => ({ head: 'abcd'[i], cells: [o] })) }]
	};
}
