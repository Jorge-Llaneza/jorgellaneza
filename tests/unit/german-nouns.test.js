import { describe, expect, test } from 'vitest';
import { checkDe, checkEs, checkPlural, fakePlurals, full, plForms, regularGender, regularPlural, splitArticle } from '../../src/routes/aleman/sustantivos/check.js';
import { SUSTANTIVOS } from '../../src/routes/aleman/sustantivos/data.js';

const ORT = { art: 'der', de: 'Ort', pl: 'Orte', es: 'el lugar, sitio', ok: ['lugar', 'sitio'] };
const KUECHE = { art: 'die', de: 'Küche', pl: 'Küchen', es: 'la cocina', ok: ['cocina'] };
const STELLE = { art: 'die', de: 'Stelle', pl: 'Stellen', es: 'el lugar, puesto', ok: ['lugar', 'puesto'] };
const BANK = { art: 'die', de: 'Bank', pl: 'Banken, Bänke', es: 'el banco', ok: ['banco'] };
const LEHRER = { art: 'der', de: 'Lehrer', pl: 'Lehrer', es: 'el profesor', ok: ['profesor'] };
const ALL = [ORT, KUECHE, STELLE, BANK, LEHRER];
const de = (s, n) => checkDe(ALL, s, n);
const es = (s, n) => checkEs(ALL, s, n);

describe('into German', () => {
	test('the article can be written whole or as in the study notes (r, e, s)', () => {
		expect(splitArticle('r Ort')).toEqual({ art: 'der', word: 'Ort' });
		expect(splitArticle('  DIE  Küche ')).toEqual({ art: 'die', word: 'Küche' });
		expect(splitArticle('Ort')).toEqual({ art: null, word: 'Ort' });
		expect(de('der Ort', ORT).kind).toBe('exact');
		expect(de('r ort', ORT)).toMatchObject({ kind: 'exact', lower: true });
	});
	test('without the article, or with another one, it is not a full answer', () => {
		expect(de('Ort', ORT)).toMatchObject({ kind: 'noart', factor: 0.5 });
		expect(de('das Ort', ORT)).toMatchObject({ kind: 'wrongart', art: 'das' });
	});
	test('a slip, a missing umlaut, a synonym and another word are told apart', () => {
		expect(de('die Kuche', KUECHE)).toMatchObject({ kind: 'typo', umlaut: true });
		expect(de('die Kueche', KUECHE).kind).toBe('exact');
		expect(de('die Stelle', ORT)).toMatchObject({ kind: 'synonym', other: STELLE });
		expect(de('die Bank', ORT)).toMatchObject({ kind: 'wrong', other: BANK });
		expect(de('der Ofen', ORT).kind).toBe('wrong');
		expect(de('  ', ORT).kind).toBe('empty');
	});
});
describe('plural', () => {
	test('any of its plurals counts, and the ending has to be right', () => {
		expect(checkPlural('die Banken', BANK).kind).toBe('exact');
		expect(checkPlural('Bänke', BANK)).toMatchObject({ kind: 'exact', form: 'Bänke' });
		expect(checkPlural('Orten', ORT).kind).toBe('wrong');
		expect(checkPlural('der Orte', ORT).kind).toBe('wrongart');
	});
	test('the singular is not a plural, unless they are the same word', () => {
		expect(checkPlural('Ort', ORT).kind).toBe('issingular');
		expect(checkPlural('Lehrer', LEHRER).kind).toBe('exact');
	});
});
test('into Spanish: the article and the accents do not matter', () => {
	expect(es('el lugar', ORT).kind).toBe('exact');
	expect(es('SITIO', ORT).kind).toBe('exact');
	expect(es('cocian', KUECHE).kind).toBe('wrong');
	expect(es('cocinas', KUECHE).kind).toBe('typo');
	expect(es('banco', ORT)).toMatchObject({ kind: 'wrong', other: BANK });
});
test('every noun of the game accepts its own answers, and no wrong plural is right', () => {
	for (const n of SUSTANTIVOS) {
		expect(checkDe(SUSTANTIVOS, full(n), n).kind, full(n)).toBe('exact');
		for (const o of n.ok) expect(checkEs(SUSTANTIVOS, o, n).kind, `${full(n)}: ${o}`).toBe('exact');
		if (!n.pl) continue;
		for (const p of plForms(n)) expect(checkPlural(p, n).kind, p).toBe('exact');
		const fakes = fakePlurals(n);
		expect(new Set(fakes).size, n.de).toBe(fakes.length);
		expect(fakes.length, `wrong options for ${n.de}`).toBeGreaterThanOrEqual(2);
		for (const f of fakes) expect(checkPlural(f, n).kind, `${n.de}: ${f}`).not.toBe('exact');
	}
});
test('a regular ending settles the gender and the plural, an exception does not', () => {
	const noun = (art, de, pl) => ({ art, de, pl });
	for (const n of [noun('die', 'Stimmung', 'Stimmungen'), noun('die', 'Lampe', 'Lampen'), noun('der', 'Lehrer', 'Lehrer'), noun('das', 'Ergebnis', 'Ergebnisse')]) {
		expect([regularGender(n), regularPlural(n)], n.de).toEqual([true, true]);
	}
	for (const n of [noun('das', 'Ende', 'Enden'), noun('die', 'Mauer', 'Mauern'), noun('der', 'Ort', 'Orte')]) {
		expect([regularGender(n), regularPlural(n)], n.de).toEqual([false, false]);
	}
	expect(regularPlural(noun('das', 'Praktikum', 'Praktika'))).toBe(false);
});
