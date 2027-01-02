// Every page reads well in both languages, and the button on the front page changes them.
import { expect, language, NEW, PAGES, test } from './site.js';

// What is the same in both languages on purpose: names and what people type.
const SAME = {
	'/': /^(CPM · Final|AVL Dembow|GitHub issues|AST Asturianu|English \/ Español \/ Asturianu)$/,
	'/aleman/': /^der die das$|→/,
	'/mpproductions/': /^(La Compiladita|Súbeme el Voltaje)$/,
	'/dniletter/': /^TRWAG/,
	'/cpmfinal/': /^CPM · Final$/,
	'/cpmpractico/': /^JavaHelp$/,
	'/music/escalas/': /^Non legato$/,
	'/music/polirritmos/': /^Bossa nova$/
};
const TRANSLATED = PAGES.filter((p) => !/^\/aleman\/./.test(p));

const open = async (page, url, lang) => {
	await language(page, lang);
	await page.goto(NEW + url);
	await expect(page.locator('html')).toHaveAttribute('lang', lang);
	await page.waitForTimeout(600);
	await expect(page.locator('.lang-switch'), 'the button is only on the front page').toHaveCount(url === '/' ? 1 : 0);
	return page.evaluate(() => {
		const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
		while (w.nextNode()) if (!w.currentNode.parentElement.closest('script, style, code, pre, i')) out.push(w.currentNode.data.trim());
		document.body.querySelectorAll('[title], [aria-label], [placeholder]').forEach((e) => { for (const a of ['title', 'aria-label', 'placeholder']) if (e.hasAttribute(a)) out.push(e.getAttribute(a)); });
		return { texts: out, title: document.title, titles: document.head.querySelectorAll('title').length, styles: document.head.querySelectorAll('style').length, description: [...document.head.querySelectorAll('meta[name="description"]')].map((m) => m.content), hidden: getComputedStyle(document.body).visibility };
	});
};

for (const url of TRANSLATED) test(`${url} in both languages`, async ({ page }) => {
	const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (/hydrat/i.test(m.text())) errors.push(m.text()); });
	const es = await open(page, url, 'es'), en = await open(page, url, 'en');
	for (const p of [es, en]) { expect(p.titles).toBe(1); expect(p.description.length).toBeLessThanOrEqual(1); expect(p.hidden).toBe('visible'); }
	expect(en.styles).toBe(es.styles);
	if (es.description.length) expect(en.description).not.toEqual(es.description);
	const words = (s) => (s.match(/\p{L}{3,}/gu) ?? []).length;
	const same = [...new Set(es.texts)].filter((t) => words(t) >= 2 && en.texts.includes(t) && !SAME[url]?.test(t));
	expect(same).toEqual([]);
	expect(errors).toEqual([]);
});

test('the switch on the front page changes the language of every app, and it lasts', async ({ page }) => {
	await open(page, '/', 'en');
	for (const [name, lang] of [['Español', 'es'], ['Asturianu', 'ast'], ['English', 'en']]) {
		const button = page.getByRole('button', { name });
		await expect(button).toHaveAttribute('aria-pressed', 'false');
		await button.click();
		await expect(page.locator('html')).toHaveAttribute('lang', lang);
		await expect(button).toHaveAttribute('aria-pressed', 'true');
		for (const url of ['/com/', '/music/notes/', '/']) { await page.goto(NEW + url); await expect(page.locator('html')).toHaveAttribute('lang', lang); }
	}
});

test('without a choice, the language of the browser; the German games, always in Spanish', async ({ browser }) => {
	for (const [locale, lang] of [['es-ES', 'es'], ['en-US', 'en'], ['fr-FR', 'en']]) {
		const context = await browser.newContext({ locale }), page = await context.newPage();
		for (const url of ['/', '/dni/']) { await page.goto(NEW + url); await expect(page.locator('html')).toHaveAttribute('lang', lang); }
		await page.goto(NEW + '/aleman/verbos/');
		await expect(page.locator('html')).toHaveAttribute('lang', 'es');
		await context.close();
	}
});

test('from page to page without reloading, each one in its language', async ({ page }) => {
	await language(page, 'es');
	await page.goto(NEW + '/');
	await page.locator('.tile[href="/music/"]').click();
	await expect(page.locator('h1')).toHaveText('Música');
	expect(await page.locator('head style').count()).toBe(1);
	await page.locator('.home-link').click();
	await expect(page.locator('h1')).toContainText('Llaneza');
	expect(await page.locator('head style').count()).toBe(1);
	expect(await page.locator('head title').count()).toBe(1);
});

test('Asturian reads as Spanish where it has no texts yet', async ({ page }) => {
	const read = async (url, lang) => {
		await language(page, lang);
		await page.goto(NEW + url);
		await page.waitForTimeout(600);
		return page.locator('body').innerText();
	};
	for (const url of ['/com/', '/cpm2/', '/aleman/']) {
		const spanish = await read(url, 'es');
		expect(await read(url, 'ast'), url).toBe(spanish);
	}
});

test('the pages that have Asturian show it', async ({ page }) => {
	await language(page, 'ast');
	for (const [url, text] of Object.entries({
		'/': 'Nun te tomes en serio la mayoría.', '/music/': 'Qué deu pega de más.',
		'/music/notes/': 'Llei la nota.', '/music/escalas/': 'pesen lo mesmo.', '/music/canto/': 'Tu cántesla.', '/music/polirritmos/': 'Un ritmu en cada mano.', '/music/session/': 'Güei tengo',
		'/dni/': 'a ciegues', '/dniletter/': '¿Qué lletra',
		'/sistemamayor/': 'Entrenador de memoria', '/infofiesta/': 'Hores', '/avldance/': 'El brazu qu’apunta ye la flecha.', '/mpproductions/': 'Facemos canciones que queden.', '/404.html': 'Silenciu n’antena'
	})) {
		await page.goto(NEW + url);
		await expect(page.locator('body'), url).toContainText(text);
		if (url === '/404.html') for (const [l, seen] of [['ast', true], ['es', false], ['en', false]]) await expect(page.locator(`h1[lang="${l}"]`)).toBeVisible({ visible: seen });
		else await expect(page.locator('html'), url).toHaveAttribute('lang', 'ast');
	}
});
