// The two languages: every text has its translation, and every page reads well in both.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse } from 'svelte/compiler';
import * as acorn from 'acorn';
import { NEW } from './util.js';

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : path.join(d, e.name));
const gaps = (s) => [...new Set([...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]))].sort().join();

/** The first argument of every tr('…') in a file. */
function keysOf(file) {
	const src = fs.readFileSync(file, 'utf8'), keys = [];
	const visit = (n) => {
		if (Array.isArray(n)) { n.forEach(visit); return; }
		if (!n || typeof n !== 'object') return;
		if (n.type === 'CallExpression' && n.callee.name === 'tr') {
			const strings = (a) => a.type === 'Literal' ? [a.value] : a.type === 'ConditionalExpression' ? [...strings(a.consequent), ...strings(a.alternate)] : [];
			keys.push(...strings(n.arguments[0]));
		}
		for (const k in n) if (k !== 'loc' && k !== 'parent') visit(n[k]);
	};
	visit(file.endsWith('.svelte') ? parse(src, { modern: true }) : acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module' }));
	return keys;
}

test('every text has a translation with the same gaps, and none is left over', async () => {
	const wrong = [], used = new Map();
	// Some keys reach tr() from data (a plan, the source of a question): it is enough that they are written somewhere.
	const code = walk('src').filter((x) => /\.(js|svelte)$/.test(x) && !/[\\/](en|es)\.js$/.test(x)).map((x) => fs.readFileSync(x, 'utf8')).join('\n');
	const written = (k) => ['"', "'"].some((q) => code.includes(q + k + q));
	for (const f of walk('src').filter((x) => /\.(js|svelte)$/.test(x))) {
		const from = /import \{ tr \} from '(.+?)'/.exec(fs.readFileSync(f, 'utf8'))?.[1];
		if (!from) continue;
		const dir = path.dirname(from.startsWith('#lib') ? from.replace('#lib', 'src/lib') : path.join(path.dirname(f), from));
		const file = ['en.js', 'es.js'].map((x) => path.join(dir, x)).find((x) => fs.existsSync(x));
		if (!file) continue;                // a few shared texts have their catalog inside i18n.js
		const catalog = (await import(pathToFileURL(path.resolve(file)).href)).default;
		if (!used.has(file)) used.set(file, { catalog, keys: new Set() });
		for (const k of keysOf(f)) {
			used.get(file).keys.add(k);
			if (!(k in catalog)) wrong.push(`${f}: no translation for "${k}"`);
			else if (gaps(k) !== gaps(catalog[k])) wrong.push(`${f}: other gaps in "${catalog[k]}"`);
		}
	}
	for (const [file, { catalog, keys }] of used) for (const k in catalog) if (!keys.has(k) && !written(k)) wrong.push(`${file}: nobody uses "${k}"`);
	expect(wrong).toEqual([]);
});

test('every question and flashcard has its translation', async () => {
	const load = async (...files) => Object.assign({}, ...(await Promise.all(files.map((f) => import('../src/' + f)))));
	const cpm = await load('lib/study/cpm/data1.js', 'lib/study/cpm/data2.js', 'lib/study/cpm/data-extra.js'), t1to5 = await load('routes/cpmfinal/data0.js'), com = await load('routes/com/data-l0.js', 'routes/com/data-l1.js', 'routes/com/data-extra.js'), old = await load('routes/archivo/cpm-partial-exam-game/data.js');
	const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
	for (const [file, questions, fronts] of [
		['lib/study/cpm/bank1to5.en.js', t1to5.Q0, t1to5.F0.map((c) => c[1])],
		['lib/study/cpm/bank1to5.en.js', old.Q, old.F.map((c) => c.f)],
		['lib/study/cpm/bank6to8.en.js', [...cpm.Q1, ...cpm.Q2], cpm.F_RAW.map((c) => c[1])],
		['routes/com/bank.es.js', [...com.Q_L0, ...com.Q_L1], com.F_RAW.map((c) => c[1])]
	]) {
		const bank = (await import('../src/' + file)).default;
		expect(Object.keys(bank.questions).sort(), file).toEqual([...new Set(questions.map((q) => 'q' + hash(q.q + '|' + q.o.join('|'))))].sort());
		expect(Object.keys(bank.cards).sort(), file).toEqual([...new Set(fronts.map((f) => 'f' + hash(f)))].sort());
		expect(Object.values(bank.questions).concat(Object.values(bank.cards).flat()).every((x) => x.length > 0)).toBe(true);
	}
});

// What is the same in both languages on purpose: names and what people type.
const SAME = {
	'/': /^(CPM · Final|AVL Dembow)$/,
	'/aleman/': /^der die das$|→/,
	'/mpproductions/': /^(La Compiladita|Súbeme el Voltaje)$/,
	'/dniletter/': /^TRWAG/,
	'/cpmfinal/': /^CPM · Final$/,
	'/music/escalas/': /^Non legato$/
};
const PAGES = ['/', '/aleman/', '/mpproductions/', '/dni/', '/dniletter/', '/sistemamayor/', '/infofiesta/', '/avldance/', '/com/', '/cpm2/', '/cpmfinal/', '/archivo/cpm-partial-exam-game/', '/music/', '/music/notes/', '/music/escalas/', '/music/canto/', '/music/polirritmos/', '/music/session/'];

const open = async (page, url, lang) => {
	await page.context().addCookies([{ name: 'lang', value: lang, url: NEW }]);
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

for (const url of PAGES) test(`${url} in both languages`, async ({ page }) => {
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

test('the button on the front page changes the language of every app, and it lasts', async ({ page }) => {
	await open(page, '/', 'en');
	await page.locator('.lang-switch').click();
	await expect(page.locator('html')).toHaveAttribute('lang', 'es');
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
	await page.context().addCookies([{ name: 'lang', value: 'es', url: NEW }]);
	await page.goto(NEW + '/');
	await page.locator('.tile[href="/music/"]').click();
	await expect(page.locator('h1')).toHaveText('Música.');
	expect(await page.locator('head style').count()).toBe(1);
	await page.locator('.home-link').click();
	await expect(page.locator('h1')).toContainText('Llaneza');
	expect(await page.locator('head style').count()).toBe(1);
	expect(await page.locator('head title').count()).toBe(1);
});
