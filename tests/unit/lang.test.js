// The third language: what it reads where it has no text of its own, and where it doesn't reach.
import { test, expect, vi, afterEach } from 'vitest';

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

/** lang.js reads the language once, when it is loaded. */
const load = (lang) => {
	vi.resetModules();
	vi.stubGlobal('document', { documentElement: { dataset: { lang } } });
	return import('../../src/lib/lang.js');
};

test('Asturian takes its own text, or else the Spanish one, never the English one', async () => {
	const { texts } = await load('ast');
	const fromEnglish = texts('en', { es: { Save: 'Guardar', Load: 'Cargar' }, ast: { Save: 'Guardar datos' } });
	expect([fromEnglish('Save'), fromEnglish('Load'), fromEnglish('Other')]).toEqual(['Guardar datos', 'Cargar', 'Other']);
	const fromSpanish = texts('es', { en: { Guardar: 'Save' } });
	expect(fromSpanish('Guardar')).toBe('Guardar');
});

test('Asturian writes numbers and dates as Spanish does', async () => {
	const { decimal, fallbackLang, localeOf } = await load('ast');
	expect([fallbackLang, decimal(0.5, 'en'), localeOf('en')]).toEqual(['es', '0,5', 'es-ES']);
});

test('Spanish and English have no fallback', async () => {
	for (const lang of ['es', 'en']) expect((await load(lang)).fallbackLang).toBe(lang);
});

test('where each language reaches', async () => {
	const { isTranslated, langOf } = await load('ast');
	for (const route of ['/aleman', '/aleman/verbos', '/worts', '/archivo/cpm-partial-exam-game']) expect([route, isTranslated(route), langOf(route)]).toEqual([route, false, 'es']);
	expect([isTranslated('/com'), langOf('/com')]).toEqual([true, 'ast']);
	expect([isTranslated('/aleman', 'en'), isTranslated('/aleman/verbos', 'en')]).toEqual([true, false]);
});
