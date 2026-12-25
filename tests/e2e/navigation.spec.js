// The site as one app: going from page to page without reloading, and leaving nothing running behind.
import { test, expect } from '@playwright/test';
import { NEW, PAGES as ALL } from './site.js';

const PAGES = ALL.filter((p) => p !== '/');

/** Counts what a page can leave running: listeners on window and document, timers, frames, sound and microphone. */
function watch() {
	const on = new Set(), id = (t, k, f, o) => { ids.has(f) || ids.set(f, ids.size); return [t === window ? 'window' : 'document', k, ids.get(f), !!(o?.capture ?? o)].join(); }, ids = new Map();
	for (const t of [window, document]) {
		const add = t.addEventListener, del = t.removeEventListener;
		t.addEventListener = function (k, f, o) { if (f && !o?.once) on.add(id(t, k, f, o)); return add.call(t, k, f, o); };
		t.removeEventListener = function (k, f, o) { if (f) on.delete(id(t, k, f, o)); return del.call(t, k, f, o); };
	}
	const every = new Set(), set = window.setInterval, clear = window.clearInterval;
	window.setInterval = (...a) => { const i = set(...a); every.add(i); return i; };
	window.clearInterval = (i) => { every.delete(i); clear(i); };
	let frames = 0; const raf = window.requestAnimationFrame;
	window.requestAnimationFrame = (f) => { frames++; return raf(f); };
	const sound = [], AC = window.AudioContext;
	window.AudioContext = class extends AC { constructor(...a) { super(...a); sound.push(this); } };
	const mics = [], get = navigator.mediaDevices?.getUserMedia?.bind(navigator.mediaDevices);
	if (get) navigator.mediaDevices.getUserMedia = async (c) => { const s = await get(c); mics.push(...s.getTracks()); return s; };
	window.__left = async () => {
		await new Promise((r) => setTimeout(r, 300));
		const f = frames; await new Promise((r) => setTimeout(r, 300));
		return { listeners: [...on].map((x) => x.split(',').slice(0, 2).join(' ')).sort(), intervals: every.size, frames: frames > f, sound: sound.filter((c) => c.state === 'running').length, mics: mics.filter((t) => t.readyState === 'live').length };
	};
}
/** What the rest of the page looks like from the app: its style sheets, and the look of <html> and <body>. */
const look = () => {
	const s = (el) => { const c = getComputedStyle(el); return Object.fromEntries(['backgroundColor', 'backgroundImage', 'color', 'fontFamily', 'fontSize', 'overflow', 'display', 'margin', 'padding'].map((k) => [k, c[k]])); };
	return { title: document.title, lang: document.documentElement.lang, body: [document.body.className, document.body.getAttribute('style') ?? ''], html: document.documentElement.className, css: [...document.querySelectorAll('style')].map((x) => x.textContent.length), looks: [s(document.documentElement), s(document.body)] };
};
const go = (page, to) => page.evaluate((href) => { const a = document.createElement('a'); a.href = href; document.body.append(a); a.click(); a.remove(); }, to);

for (const path of PAGES) test('leaving ' + path + ' and coming back', async ({ browser }) => {
	const context = await browser.newContext({ permissions: ['microphone'] });
	await context.route((u) => u.origin !== NEW, (r) => (r.request().url().includes('three.js/r128') ? r.fulfill({ path: 'node_modules/three/build/three.min.js', contentType: 'text/javascript' }) : r.abort()));
	await context.addInitScript(watch);
	const page = await context.newPage(), errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('dialog', (d) => d.accept());
	// GitHub's machines draw avldance without a graphics card: an answer from its page can take many seconds.
	const ready = async (p) => { await expect.poll(() => page.evaluate(() => location.pathname), { timeout: 45_000 }).toBe(p); await page.waitForTimeout(500); };

	await page.goto(NEW + path); await page.waitForSelector('#svelte-announcer', { state: 'attached' }); await ready(path);
	const fresh = await page.evaluate(look);

	await page.goto(NEW + '/'); await page.waitForSelector('#svelte-announcer', { state: 'attached' }); await ready('/');
	await page.evaluate(() => { window.__same = true; });
	let before = await page.evaluate(() => window.__left()); const home = await page.evaluate(look);

	for (let round = 0; round < 3; round++) {
		await go(page, path); await ready(path);
		// Later the app may open where it was left, or with another theme.
		if (!round) expect(await page.evaluate(look), 'as if it had been opened directly').toEqual(fresh);
		// Leave it half way through something.
		for (let i = 0; i < 6; i++) {
			await page.evaluate((n) => {
				const all = [...document.querySelectorAll('button')].filter((b) => b.offsetParent && !b.disabled);
				(all.find((b) => /start|empez|training|train|play|probar|sing|cantar/i.test(b.id + b.className + b.textContent) && !b.__done) ?? all[n * 7 % all.length])?.click();
				all.forEach((b) => { if (b === document.activeElement) b.__done = true; });
			}, i);
			await page.waitForTimeout(150);
		}
		await go(page, '/'); await ready('/');
		expect(await page.evaluate(() => window.__same), 'without reloading').toBe(true);
		// Svelte keeps one listener per kind of event for the whole site, there from the first visit on.
		const now = await page.evaluate(() => window.__left());
		if (!round) before = { ...before, listeners: now.listeners };
		expect(now, 'nothing keeps running').toEqual(before);
		expect(await page.evaluate(look)).toEqual(home);
	}
	expect(errors).toEqual([]);
	await context.close();
});

test('teaching, which is not part of the app, opens as a page of its own', async ({ page }) => {
	await page.goto(NEW + '/'); await page.waitForSelector('#svelte-announcer', { state: 'attached' });
	await Promise.all([page.waitForURL('**/teaching/'), go(page, '/teaching/').catch(() => {})]);
	await expect.poll(() => page.evaluate(() => location.pathname + !document.getElementById('svelte-announcer'))).toBe('/teaching/true');
});
