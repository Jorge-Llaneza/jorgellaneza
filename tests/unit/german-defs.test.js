import { describe, expect, test } from 'vitest';
import { DEFS as nouns } from '../../src/routes/aleman/sustantivos/defs.js';
import { DEFS_ES as nounsEs } from '../../src/routes/aleman/sustantivos/defs-es.js';
import { SUSTANTIVOS } from '../../src/routes/aleman/sustantivos/data.js';
import { DEFS as verbs } from '../../src/routes/aleman/verbos/defs.js';
import { DEFS_ES as verbsEs } from '../../src/routes/aleman/verbos/defs-es.js';
import { VERBOS } from '../../src/routes/aleman/verbos/data.js';
import { DEFS as worts } from '../../src/routes/aleman/worts/defs.js';
import { DEFS_ES as wortsEs } from '../../src/routes/aleman/worts/defs-es.js';
import { WORTS } from '../../src/routes/aleman/worts/data.js';

const tokens = (s) => s.toLowerCase().split(/[^\p{L}]+/u);

describe.each([['sustantivos', SUSTANTIVOS, nouns, nounsEs], ['verbos', VERBOS, verbs, verbsEs], ['worts', WORTS, worts, wortsEs]])('descriptions of %s', (_, words, defs, es) => {
	test('every one has its translation', () => {
		expect(Object.keys(es).sort()).toEqual(Object.keys(defs).sort());
		expect(Object.values(es).filter((t) => !t)).toEqual([]);
	});
	test('every word has one, and none is left over', () => {
		expect(words.filter((w) => !defs[w.de]).map((w) => w.de)).toEqual([]);
		expect(Object.keys(defs).filter((k) => !words.some((w) => w.de === k))).toEqual([]);
	});
	test('none gives away its answer', () => {
		const leaks = words.filter((w) => {
			const def = ` ${tokens(defs[w.de] ?? '').join(' ')} `;
			return [w.de, w.pl, w.pp].filter(Boolean).some((f) => def.includes(` ${tokens(f).join(' ')} `));
		});
		expect(leaks.map((w) => `${w.de}: ${defs[w.de]}`)).toEqual([]);
	});
});
