// Shared by the exercise generators. An exercise is data:
//   { topic, title, text, figure, cols: [{ name, wide }], steps: [{ title?, rows: [{ head, cells }] }] }
// A cell is the expected answer: a string, or a list of the strings accepted. Statements are in English, like the exam.

export const NAMES = 'ABCDEFGHIJ';

/** A random generator that repeats itself for the same seed (mulberry32), so an exam has an address. */
export function rng(seed) {
	let a = seed >>> 0;
	const next = () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
	const int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
	const pick = (a) => a[int(0, a.length - 1)];
	const shuffle = (a) => {
		const b = a.slice();
		for (let i = b.length - 1; i > 0; i--) { const j = int(0, i); [b[i], b[j]] = [b[j], b[i]]; }
		return b;
	};
	/** `n` different numbers from lo to hi. */
	const distinct = (n, lo, hi) => shuffle(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).slice(0, n);
	return { next, int, pick, shuffle, distinct };
}

/** How an answer is compared: no case, any separator between the items of a list, ∞ as "inf", nothing as "-". */
export function normalize(s) {
	let t = String(s).trim().toUpperCase().replaceAll('∞', 'INF').replaceAll('²', '^2').replaceAll('³', '^3').replaceAll('₂', '2');
	if (['', '—', '–', '{}', '∅', '[]'].includes(t)) return '-';
	if (t.startsWith('O(')) return t.replace(/\s|\*|·/g, '').replace(/LOG_?2/g, 'LOG').replace(/NNN/g, 'N^3').replace(/NN/g, 'N^2').replace(/N2/g, 'N^2').replace(/N3/g, 'N^3').replace(/LOG\(N\)/g, 'LOGN');
	return t.replace(/([/|])/g, ' $1 ').split(/(?:->|→|(?<=[A-Z])-(?=[A-Z])|[\s,;{}[\]()])+/).filter(Boolean).join(',');
}

export function right(answer, expected) {
	return [expected].flat().some((e) => {
		const a = normalize(answer), b = normalize(e);
		if (a === b) return true;
		// A decimal, with either mark and rounded to one place or more.
		if (/^\d+\.\d+$/.test(e)) return /^\d+[.,]\d+$/.test(answer.trim()) && Math.abs(Number(answer.trim().replace(',', '.')) - Number(e)) < 0.05;
		// Nodes and edges may be written together: ABCE, AB.
		return /^[A-J](, ?[A-J])*$|^[A-J]+$/.test(e) && a.replaceAll(',', '') === b.replaceAll(',', '');
	});
}

/** What is shown as the solution of a cell. */
export const shown = (expected) => [expected].flat()[0];
