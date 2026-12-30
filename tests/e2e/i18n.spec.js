// Every page reads well in both languages, and the button on the front page changes them.
import { expect, language, NEW, PAGES, test } from './site.js';

// What is the same in both languages on purpose: names and what people type.
const SAME = {
	'/': /^(CPM · Final|AVL Dembow)$/,
	'/aleman/': /^der die das$|→/,
	'/mpproductions/': /^(La Compiladita|Súbeme el Voltaje)$/,
	'/dniletter/': /^TRWAG/,
	'/cpmfinal/': /^CPM · Final$/,
	'/music/escalas/': /^Non legato$/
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
	const spanish = page.getByRole('switch', { name: 'Español' });
	await expect(spanish).not.toBeChecked();
	await spanish.click();
	await expect(page.locator('html')).toHaveAttribute('lang', 'es');
	await expect(spanish).toBeChecked();
	for (const url of ['/', '/com/', '/music/notes/']) { await page.goto(NEW + url); await expect(page.locator('html')).toHaveAttribute('lang', 'es'); }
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

test('Asturian, while it has no texts, reads as Spanish', async ({ page }) => {
	const read = async (url, lang) => {
		await language(page, lang);
		await page.goto(NEW + url);
		await page.waitForTimeout(600);
		return page.locator('body').innerText();
	};
	for (const url of ['/', '/com/', '/cpm2/', '/music/', '/music/notes/', '/aleman/', '/404.html']) {
		const spanish = await read(url, 'es');
		expect(await read(url, 'ast'), url).toBe(spanish);
	}
});
