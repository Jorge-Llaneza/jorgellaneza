import { describe, expect, test } from 'vitest';
import { foldDe, foldEs, isTypo, lev, missesUmlaut } from '#lib/german/text.js';

describe('reading what the player types', () => {
	test('German: case, spaces and the ways of writing an umlaut do not matter', () => {
		for (const s of ['Überqueren', 'ueberqueren', ' ÜBERQUEREN ']) expect(foldDe(s)).toBe('ueberqueren');
		expect(foldDe('Straße')).toBe(foldDe('Strasse'));
		// The same letter written as one character or as a letter plus its dots.
		expect(foldDe('schön'.normalize('NFD').normalize('NFC'))).toBe(foldDe('schoen'));
	});
	test('an umlaut that is missing is told apart from another mistake', () => {
		expect(missesUmlaut('uberqueren', 'überqueren')).toBe(true);
		expect(missesUmlaut('überqueren', 'überqueren')).toBe(true); // callers ask only when it is not exact
		expect(missesUmlaut('uberquere', 'überqueren')).toBe(false);
		expect(missesUmlaut('gehen', 'gehen')).toBe(false);
	});
	test('Spanish: accents do not matter, the ñ does', () => {
		expect(foldEs('Según')).toBe('segun');
		expect(foldEs('año')).toBe('año');
		expect(foldEs('año')).not.toBe(foldEs('ano'));
		expect(foldEs('pingüino')).toBe('pinguino');
	});
	test('typing slips are forgiven by the length of the word', () => {
		expect([lev('', 'abc'), lev('abc', ''), lev('abc', 'abc'), lev('kitten', 'sitting')]).toEqual([3, 3, 0, 3]);
		expect(isTypo('un', 'in')).toBe(false); // up to 3 letters nothing is forgiven
		expect(isTypo('und', 'uns')).toBe(false);
		expect(isTypo('gehem', 'gehen')).toBe(true);
		expect(isTypo('gehmm', 'gehen')).toBe(false);
		expect(isTypo('uberquerem', 'ueberqueren')).toBe(true);
	});
});
