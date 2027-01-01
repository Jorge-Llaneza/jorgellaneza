// The front page: every tile is on the first screen, without scrolling. It's measured with its own fonts,
// so this is the only test that goes to the network (Google Fonts).
import { expect, test } from '@playwright/test';
import { language, NEW } from './site.js';
import { SITES } from '../../src/routes/sites.js';

test('on the narrowest phones the sign-in button is whole', async ({ page }) => {
	await language(page, 'es');
	for (const width of [320, 345, 346]) {
		await page.setViewportSize({ width, height: 640 });
		await page.goto(NEW + '/');
		await expect(page.locator('#sync-in')).toBeVisible();
		const [button, text] = await page.locator('#sync-in').evaluate((b) => { const r = document.createRange(); r.selectNodeContents(b); return [b, r].map((x) => x.getBoundingClientRect().width); });
		expect(text, String(width)).toBeLessThanOrEqual(button);
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
	}
});

for (const [width, height] of [[1366, 650], [1920, 950], [820, 1100], [390, 700], [360, 640]]) {
	for (const lang of ['en', 'es', 'ast']) test(`tiles fit in ${width}x${height}, ${lang}`, async ({ page }) => {
		await language(page, lang);
		await page.setViewportSize({ width, height });
		const errors = []; page.on('pageerror', (e) => errors.push(e.message));
		await page.goto(NEW + '/');
		await expect(page.locator('#sync-in')).toBeVisible();
		await expect.poll(() => page.evaluate(async () => (await document.fonts.ready, [...document.fonts].some((f) => f.family.includes('Anton') && f.status === 'loaded')))).toBe(true);
		const tiles = page.locator('.tile');
		await expect(tiles).toHaveCount(SITES.length);
		const seen = await tiles.evaluateAll((all) => all.map((a) => ({ href: a.getAttribute('href'), bottom: a.getBoundingClientRect().bottom, cut: a.scrollHeight > a.clientHeight + 1 || a.scrollWidth > a.clientWidth + 1 })));
		expect(seen.map((s) => s.href)).toEqual(SITES.map((s) => s.href));
		for (const s of seen) { expect(s.bottom, s.href).toBeLessThanOrEqual(height); expect(s.cut, s.href).toBe(false); }
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
		// So does the row of buttons, and any message above it.
		const bottom = (what) => page.locator(what).evaluateAll((all) => Math.max(...all.map((e) => e.getBoundingClientRect().bottom)));
		if (width > 360) expect(await bottom('.dock button:not(.by-email), .github')).toBeLessThanOrEqual(height);
		await page.locator('#data-download').click();
		await expect(page.locator('#data-status')).toContainText({ en: 'Nothing saved', es: 'nada guardado', ast: 'nada guardao' }[lang], { ignoreCase: true });
		expect(await bottom('#data-status')).toBeLessThanOrEqual(height);
		expect(errors).toEqual([]);
	});
}
