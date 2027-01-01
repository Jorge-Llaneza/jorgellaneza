// Every page opens, says what it is, lets you out and fits on a phone.
import fs from 'node:fs';
import { expect, MOVED, open, PAGES, test } from './site.js';

/** Apps whose way back is a menu that is not the folder above them. */
const MENU = Object.fromEntries(['/archivo/cpm-partial-exam-game/', '/com/', '/cpm2/', '/cpmfinal/', '/cpmpractico/', '/ed/'].map((p) => [p, '/examenes/']));
/** What some page has never had. */
const WITHOUT = { '/avldance/': ['h1'], '/sistemamayor/': ['description', 'icon'] };

for (const path of PAGES) test('page ' + path, async ({ page, request }) => {
	await page.setViewportSize({ width: 360, height: 740 });
	expect((await page.goto(path)).status()).toBe(200);
	await page.waitForSelector('#svelte-announcer', { state: 'attached' });
	if (!WITHOUT[path]?.includes('h1')) await page.waitForSelector('h1', { state: 'attached' }); // an app paints itself once its data has arrived
	const head = await page.evaluate(() => ({
		title: document.title, lang: document.documentElement.lang, viewport: !!document.querySelector('meta[name=viewport]'), h1: document.querySelectorAll('h1').length,
		description: document.querySelector('meta[name=description]')?.content ?? '',
		files: [...document.querySelectorAll('link[rel~=icon], link[rel=manifest], link[rel=apple-touch-icon], img[src]')].map((e) => e.href || e.src),
		links: [...document.querySelectorAll('a[href]')].map((a) => a.href)
	}));
	expect(head.title).not.toBe('');
	expect(head.lang).toMatch(/^(es|en)$/);
	expect(head.viewport).toBe(true);
	const has = { h1: head.h1 > 0, description: head.description.length > 20, icon: head.files.some((f) => /icon/.test(f)) };
	expect(Object.keys(has).filter((k) => !has[k])).toEqual(WITHOUT[path] ?? []);

	const here = (u) => new URL(u).origin === new URL(page.url()).origin;
	const inside = [...new Set([...head.files, ...head.links].filter((u) => /^http/.test(u) && here(u)).map((u) => u.split('#')[0]))];
	for (const u of inside) expect((await request.get(u)).status(), u).toBe(200);
	const manifest = head.files.find((f) => f.endsWith('.webmanifest'));
	if (manifest) {
		const m = await (await request.get(manifest)).json();
		for (const f of [...m.icons.map((i) => i.src), m.start_url]) expect((await request.get(new URL(f, manifest).href)).status(), f).toBe(200);
	}
	if (path !== '/') {
		const up = path.split('/').slice(0, -2).join('/') + '/'; // the page above it, if there is one
		const ways = head.links.filter(here).map((u) => new URL(u).pathname);
		expect(ways.includes('/') || ways.includes(MENU[path] ?? up), 'a way back').toBe(true);
	}
	const wide = await page.evaluate(() => (/hidden|clip/.test(getComputedStyle(document.body).overflowX + getComputedStyle(document.documentElement).overflowX) ? 0 : document.documentElement.scrollWidth - innerWidth));
	expect(wide, 'it does not scroll sideways on a phone').toBeLessThanOrEqual(0);
});

for (const [from, to] of Object.entries(MOVED)) test(`${from} sends on to ${to}`, async ({ page }) => {
	await page.goto(from);
	await expect.poll(() => new URL(page.url()).pathname).toBe(to);
});
for (const path of ['/nothing', '/aleman/nothing/', '/a/b/c/']) test('404 at ' + path, async ({ page }) => {
	const errors = [];
	page.on('response', (r) => { if (r.status() >= 400 && new URL(r.url()).pathname !== path) errors.push(r.url()); });
	await page.route((u) => u.pathname === path, async (r) => { const a = await r.fetch(); expect(a.status()).toBe(404); await r.fulfill({ response: a, status: 200 }); });
	await page.goto(path);
	await expect(page.locator('a[href="/"], a[href="https://jorgellaneza.es/"]').first()).toBeVisible();
	expect(errors).toEqual([]);
});
test('the root page leads to every app, by itself or through its hub', async ({ page }) => {
	const linked = new Set(), look = ['/'];
	for (const p of look) {
		await open(page, p);
		for (const l of await page.evaluate(() => [...document.querySelectorAll('a[href]')].filter((a) => a.origin === location.origin).map((a) => a.pathname))) if (!linked.has(l)) { linked.add(l); if (['/aleman/', '/examenes/', '/music/'].includes(l)) look.push(l); }
	}
	const hidden = PAGES.filter((p) => !linked.has(p));
	// Not listed on purpose: kept for old links, or only for who has the address (they ask search engines not to list them).
	expect(hidden).toEqual(['/archivo/cpm-partial-exam-game/', '/cpm2/', '/dni/', '/dniletter/', '/infofiesta/', '/sistemamayor/']);
});
test('what GitHub Pages needs is there', () => {
	expect(fs.readFileSync('build/CNAME', 'utf8').trim()).toBe('jorgellaneza.es');
	expect(fs.existsSync('build/teaching/index.html')).toBe(true);
	expect(fs.existsSync('build/404.html')).toBe(true);
});
