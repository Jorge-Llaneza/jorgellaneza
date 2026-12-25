import { expect, test } from 'vitest';
import { FAMILIES, VERBS } from '../../src/routes/aleman/konjugation/data.js';
import { checkForm, decoys, formOf, parts, perfect, personsOf } from '../../src/routes/aleman/konjugation/forms.js';

const DIRS = ['pres', 'prat', 'pp'];
const cards = VERBS.flatMap((v) => DIRS.filter((d) => d !== 'pres' || v.pres).map((d) => [v, d]));

test('verbs: families, sentences and wrong options hold together', () => {
	expect(new Set(VERBS.map((v) => v.de)).size).toBe(VERBS.length);
	for (const f of FAMILIES) expect(VERBS.some((v) => v.fam === f.id), f.id).toBe(true);
	for (const v of VERBS) expect(!!v.pres, v.de).toBe(!!v.ex.pres);
	for (const [v, dir] of cards) {
		const at = `${v.de} ${dir}`;
		const gaps = parts(v.ex[dir]).filter((p) => p.gap).map((p) => p.gap);
		if (dir === 'pp') expect(gaps.join(' '), at).toBe(perfect(v));
		else expect(personsOf(v, dir).map((p) => formOf(v, dir, p).answer), at).toContain(gaps[0].toLowerCase());
		for (const p of dir === 'pp' ? [undefined] : personsOf(v, dir)) {
			const { answer, alt } = formOf(v, dir, p);
			expect(checkForm(v, dir, p, answer).kind, at).toBe('exact');
			for (let k = 0; k < 20; k++) {
				const wrong = decoys(v, dir, p);
				expect(new Set(wrong).size, at).toBe(3);
				for (const w of wrong) expect([answer, ...alt], at).not.toContain(w);
			}
		}
	}
});

test('a wrong vowel or ending is a mistake, a slip in the consonants is not', () => {
	const verb = (de) => VERBS.find((v) => v.de === de);
	const kind = (de, dir, p, text) => checkForm(verb(de), dir, p, text).kind;
	expect(kind('fahren', 'pres', 'er', 'fahrt')).toBe('wrong');
	expect(kind('fahren', 'pres', 'er', 'faehrt')).toBe('exact');
	expect(kind('können', 'pres', 'er', 'kannt')).toBe('wrong');
	expect(kind('dürfen', 'prat', 'er', 'dürfte')).toBe('wrong');
	expect(kind('treffen', 'pp', undefined, 'getrofen')).toBe('typo');
	expect(kind('backen', 'prat', 'wir', 'buken')).toBe('exact');
});
