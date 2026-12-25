import { expect, test } from 'vitest';
import { ADJ_CELLS, ADJ_END, adjRule, CASES, DEF, detRule, EIN, GENS, makeAdjQ, makePosQ, parseCell, POS_CELLS, posRule, sentenceOf } from '../../src/routes/aleman/endungen/grammar.js';

// The endings of der/die/das, which an adjective takes over when nothing before it shows them.
const STRONG = { N: { m: 'er', f: 'e', n: 'es', pl: 'e' }, A: { m: 'en', f: 'e', n: 'es', pl: 'e' }, D: { m: 'em', f: 'er', n: 'em', pl: 'en' }, G: { m: 'es', f: 'er', n: 'es', pl: 'er' } };
const each = (f) => { for (const C of CASES) for (const G of GENS) f(C, G); };

test('the tables follow the rules of the declension', () => {
	each((C, G) => {
		const weak = (C === 'N' && G !== 'pl') || (C === 'A' && (G === 'f' || G === 'n')) ? 'e' : 'en';
		expect(ADJ_END.def[C][G], `def ${C} ${G}`).toBe(weak);
		expect(ADJ_END.ein[C][G], `ein ${C} ${G}`).toBe(EIN[C][G] === '' ? STRONG[C][G] : weak);
		// Genitive masculine and neuter: the noun already has the -s.
		expect(ADJ_END.none[C][G], `none ${C} ${G}`).toBe(C === 'G' && (G === 'm' || G === 'n') ? 'en' : STRONG[C][G]);
		if (EIN[C][G]) expect(EIN[C][G]).toBe(STRONG[C][G]);
		expect(DEF[C][G].slice(-1)).toBe(STRONG[C][G] === 'e' ? 'e' : STRONG[C][G].slice(-1));
	});
});
test('every question can be answered, reads as a sentence and is explained', () => {
	for (const cell of ADJ_CELLS) for (const det of [false, true]) for (let k = 0; k < 15; k++) {
		const q = makeAdjQ(cell, { det }), { T, C, G } = parseCell(cell);
		expect(q.gaps.at(-1).answer).toBe(ADJ_END[T][C][G]);
		for (const g of q.gaps) expect(g.options.filter((o) => o.val === g.answer), cell).toHaveLength(1);
		const s = sentenceOf(q, true);
		expect(s, cell).not.toMatch(/undefined|null|[{}|_]| {2}/);
		expect(s[0], s).toBe(s[0].toUpperCase());
		expect(adjRule(T, C, G)).toContain('-' + ADJ_END[T][C][G]);
		if (det && T !== 'none') expect(detRule(q.gaps[0], q)).toBeTruthy();
	}
});
test('possessives: four different options, one right, and euer loses its e', () => {
	for (const cell of POS_CELLS) for (let k = 0; k < 60; k++) {
		const q = makePosQ(cell, { adj: k % 2 }), g = q.gaps[0], labels = g.options.map((o) => o.label);
		expect(new Set(labels).size).toBe(4);
		expect(labels.filter((l) => l === g.answer)).toHaveLength(1);
		expect(g.answer).not.toMatch(/^euere/);
		expect(sentenceOf(q, true)).toContain(g.answer.slice(1));
		expect(posRule(g, q)).toContain(g.answer);
	}
});
