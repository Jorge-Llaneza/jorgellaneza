// cpmpractico: the lines of code, the cases with mistakes and what comes next. The Java itself is compiled apart.
import { expect, test } from 'vitest';
import { BLOCKS, LINES, PIECES } from '../../src/routes/cpmpractico/pieces.js';
import { matches, plain, rowsOf } from '../../src/routes/cpmpractico/match.js';
import { CASES, grade, spotsOf } from '../../src/routes/cpmpractico/faults.js';
import { graded, round, stateOf, today } from '../../src/routes/cpmpractico/schedule.js';

test('pieces: one id each, a block that exists, balanced code and lines that are in it once', () => {
	const ids = [...LINES, ...CASES].map((x) => x.id);
	expect(new Set(ids).size).toBe(ids.length);
	for (const [b] of BLOCKS) expect(PIECES.filter((p) => p.block === b).length, b).toBeGreaterThan(1);
	for (const p of PIECES) {
		expect(BLOCKS.map(([b]) => b), p.id).toContain(p.block);
		for (const [a, b] of ['()', '{}', '[]']) expect(p.code.split(a).length, p.id + a).toBe(p.code.split(b).length);
		const code = p.code.split('\n').map((l) => l.trim());
		for (const l of p.lines) for (const x of [l.text, ...l.hide]) expect(code.filter((y) => y === x), `${p.id}: ${x}`).toHaveLength(1);
	}
});

test('lines: the blank is one row, and neither the goal nor the rest of the code gives it away', () => {
	for (const l of LINES) {
		const rows = rowsOf(l);
		expect(rows.filter((r) => r.gap), l.id).toHaveLength(1);
		expect(rows.filter((r) => r.hidden), l.id).toHaveLength(l.hide.length);
		expect(plain(l.goal), l.id).not.toContain(plain(l.text));
	}
});

test('lines: the solution and the other answers are right; another line of the code or nothing is not', () => {
	for (const l of LINES) {
		for (const x of [l.text, ...l.also]) expect(matches(l, x), `${l.id}: ${x}`).toBe(true);
		for (const r of rowsOf(l)) if (!r.gap) expect(matches(l, r.text), `${l.id}: ${r.text}`).toBe(false);
		expect(matches(l, ''), l.id).toBe(false);
	}
});

test('what does not change the code is let through, and what does is not', () => {
	const on = (text, answer) => matches({ text, also: [] }, answer);
	expect(on("bt.setMnemonic('A');", '  this.bt.setMnemonic( KeyEvent.VK_A )')).toBe(true);
	expect(on("bt.setMnemonic('A');", 'bt.setMnemonic(‘A’);')).toBe(true);
	expect(on('bt.addActionListener(e -> salir());', 'bt.addActionListener((evt) -> { salir(); });')).toBe(true);
	expect(on('s.addChangeListener(e -> {', 's.addChangeListener(ev -> {')).toBe(true);
	expect(on('if (a == b)', 'if(a==b){')).toBe(true);
	expect(on("bt.setMnemonic('A');", "bt.setMnemonic('B');")).toBe(false);
	expect(on('setResizable(false);', 'setresizable(false);')).toBe(false);
	expect(on('setLocationRelativeTo(null);', 'setLocationRelativeTo(this);')).toBe(false);
	expect(on('KeyEvent.VK_DELETE', 'KeyEvent.VK_D')).toBe(false);
});

test('a round of lines goes through the blocks before repeating a piece', () => {
	const first = round(LINES, {}, 100, 10);
	expect(new Set(first.map((l) => l.block)).size).toBe(BLOCKS.length);
	expect(new Set(first.map((l) => l.piece.id)).size).toBe(10);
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
		// The course's rule: the first letter, unless another component has it.
		for (const text of c.parts.flatMap((p) => [p.label, ...(p.items ?? []).map((x) => x.text)]).filter((t) => t?.includes('_') && t[0] !== '_'))
			expect([...letters.window, ...letters.menu], `${c.id}: "${text}" could use its first letter`).toContain(text[0].toLowerCase());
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
	let r, day = 100;
	for (const gap of [1, 2, 4, 4]) {
		r = graded(r, true, day);
		expect(r.due).toBe(day + gap);
		expect(graded(r, true, day).due, 'again the same day: no further away').toBe(day + gap);
		expect(stateOf(r, day)).toBe('done');
		day += gap;
		expect(stateOf(r, day)).toBe('due');
	}
	r = graded(r, false, day);
	expect(stateOf(r, day)).toBe('failed');
	expect(graded(r, true, day).due).toBe(day + 1);
	expect(stateOf(undefined, 100)).toBe('new');
});

test('a round takes first what failed, then what is new, then what is due', () => {
	const items = ['done', 'due', 'new', 'failed'].map((id) => ({ id }));
	const records = { done: { box: 1, due: 105 }, due: { box: 2, due: 99 }, failed: { box: 0, due: 90 } };
	expect(round(items, records, 100, 6).map((x) => x.id)).toEqual(['failed', 'new', 'due']);
	expect(round(items, records, 100, 1).map((x) => x.id)).toEqual(['failed']);
	expect(round([{ id: 'done' }], records, 100, 6), 'nothing pending: it can be practised anyway').toHaveLength(1);
});

test('what fails over and over does not keep the rest away', () => {
	const items = Array.from({ length: 14 }, (_, i) => ({ id: 'x' + i })), records = {}, seen = new Set();
	for (let n = 0; n < 4; n++) for (const it of round(items, records, 100, 6)) { seen.add(it.id); records[it.id] = graded(records[it.id], false, 100); }
	expect(seen.size).toBe(14);
});

test('days are counted by the calendar', () => {
	expect(today(new Date(2027, 0, 11)) - today(new Date(2026, 11, 30, 23, 59))).toBe(12);
});
