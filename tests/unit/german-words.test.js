import { describe, expect, test } from 'vitest';
import { createGame } from '../../src/routes/aleman/worts/game.js';
import { VERBOS } from '../../src/routes/aleman/verbos/data.js';
import { WORTS } from '../../src/routes/aleman/worts/data.js';
import { SUSTANTIVOS } from '../../src/routes/aleman/sustantivos/data.js';
import { WordsGame } from '#lib/german/words.js';
import { comboMult } from '#lib/german/game.svelte.js';

const words = [
	{ de: 'oft', es: 'a menudo', ok: ['a menudo', 'con frecuencia'], near: { immer: 'immer es siempre.' } },
	{ de: 'häufig', es: 'a menudo, frecuente', ok: ['a menudo', 'frecuente'] },
	{ de: 'froh', es: 'contento', ok: ['contento'], alt: ['frohe'] }
];
const game = Object.assign(Object.create(WordsGame.prototype), { spec: { words } });
const ask = (text, i, dir = 'esde') => game.check(text, { word: words[i], card: { i, dir } });

describe('correcting a word', () => {
	test('into German: exact, other forms, near misses, synonyms and slips', () => {
		expect(ask('Oft', 0).kind).toBe('exact');
		expect(ask('frohe', 2).kind).toBe('exact');
		expect(ask('immer', 0)).toEqual({ kind: 'near', msg: 'immer es siempre.' });
		expect(ask('häufig', 0)).toMatchObject({ kind: 'synonym', other: words[1] });
		expect(ask('froh', 0)).toMatchObject({ kind: 'wrong', other: words[2] });
		expect(ask('haufig', 1)).toEqual({ kind: 'typo', umlaut: true });
		expect(ask('', 1).kind).toBe('empty');
	});
	test('into Spanish: any accepted meaning', () => {
		expect(ask('Con frecuencia', 0, 'dees').kind).toBe('exact');
		expect(ask('contemto', 2, 'dees').kind).toBe('typo');
		expect(ask('contento', 0, 'dees')).toMatchObject({ kind: 'wrong', other: words[2] });
	});
});
test('combos multiply in steps', () => {
	expect([0, 2, 3, 5, 6, 9, 10, 50].map(comboMult)).toEqual([1, 1, 2, 2, 3, 3, 4, 4]);
});

// Progress is saved by position (verbs and words) or by word (nouns).
describe.each([['verbs', VERBOS], ['words', WORTS], ['nouns', SUSTANTIVOS]])('the list of %s', (name, list) => {
	test('every entry has what the game needs', () => {
		for (const w of list) {
			expect(w.de?.trim(), JSON.stringify(w).slice(0, 80)).toBe(w.de);
			expect(w.de).not.toBe('');
			expect(w.es, w.de).toBeTruthy();
			expect(Array.isArray(w.ok), w.de).toBe(true); // may be empty: `es` counts too
			expect(w.note, w.de).toBeTruthy();
			if (name === 'verbs') { expect(['hat', 'ist'], w.de).toContain(w.aux); expect(w.pp, w.de).toBeTruthy(); }
			if (name === 'nouns') { expect(['der', 'die', 'das'], w.de).toContain(w.art); expect(w.pl === null || !!w.pl, w.de).toBe(true); }
		}
	});
	test('no word is there twice', () => {
		const seen = list.map((w) => (w.art ? w.art + ' ' : '') + w.de);
		expect(seen.filter((w, i) => seen.indexOf(w) !== i)).toEqual([]);
	});
});
test.each([['verbs', VERBOS], ['words', WORTS]])('%s: the answers on their own card are right', (_, list) => {
	const g = Object.assign(Object.create(WordsGame.prototype), { spec: { words: list } });
	list.forEach((word, i) => {
		expect(g.check(word.de, { word, card: { i, dir: 'esde' } }).kind, word.de).toBe('exact');
		for (const o of word.ok) expect(g.check(o, { word, card: { i, dir: 'dees' } }).kind, `${word.de}: ${o}`).toBe('exact');
		for (const n of Object.keys(word.near ?? {})) expect(g.check(n, { word, card: { i, dir: 'esde' } }).kind, `${word.de}: ${n}`).toBe('near');
	});
});
test('a game starts from nothing and its first round has 12 different words', () => {
	const g = createGame();
	expect(g.level.lvl).toBe(1);
	const cards = g.pickCards(g.cardsOf(['esde', 'dees']), 12);
	expect(new Set(cards.map((c) => c.i)).size).toBe(12);
});
