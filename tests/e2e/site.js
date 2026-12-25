// What the browser tests share. The pages come from build/, so a new one is tested from the first day.
import { test as base, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

export const NEW = 'http://localhost:' + (process.env.PORT || 4810);
if (!fs.existsSync('build/index.html')) throw new Error('Run "npm run build" first');

const found = fs.readdirSync('build', { recursive: true }).map((f) => '/' + f.replaceAll(path.sep, '/')).filter((f) => f.endsWith('/index.html') && !f.startsWith('/teaching/')).map((f) => f.slice(0, -'index.html'.length)).sort();
/** Old addresses that send on to the new ones. */
export const MOVED = { '/cpm/': '/archivo/cpm-partial-exam-game/', '/notes/': '/music/notes/', '/escalas/': '/music/escalas/', '/worts/': '/aleman/worts/' };
export const PAGES = found.filter((p) => !MOVED[p]);

/** Nothing leaves this computer: three.js comes from node_modules, and fonts and the rest are not loaded. */
export const offline = (context) => context.route((u) => u.origin !== NEW, (r) => (r.request().url().includes('three.js/r128') ? r.fulfill({ path: 'node_modules/three/build/three.min.js', contentType: 'text/javascript' }) : r.abort()));

/** A test fails if its page throws or complains in the console. */
export const test = base.extend({
	context: async ({ context }, use) => { await offline(context); await use(context); },
	page: async ({ page }, use) => {
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		page.on('console', (m) => { if (m.type() === 'error' && !/^Failed to load resource: net::ERR_FAILED/.test(m.text())) errors.push(m.text()); });
		await use(page);
		expect(errors).toEqual([]);
	}
});
export { expect };

/** The language of the site for this browser, as if it had been chosen on the front page. */
export const language = (page, lang) => page.context().addCookies([{ name: 'lang', value: lang, url: NEW }]);

/** Opens a page and waits until SvelteKit has taken it over (it adds its announcer). */
export async function open(page, to) {
	await page.goto(to);
	await page.waitForSelector('#svelte-announcer', { state: 'attached' });
}
/** Repeats a click until it has done something: until its data has arrived an app doesn't answer. */
export const until = (act, seen) => expect(async () => { await act(); await expect(seen).toBeVisible({ timeout: 1000 }); }).toPass({ timeout: 30_000 });
