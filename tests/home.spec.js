// The front page: every tile is on the first screen, without scrolling.
import { test, expect } from '@playwright/test';
import { NEW } from './util.js';
import { SITES } from '../src/routes/sites.js';

for (const [width, height] of [[1366, 650], [1920, 950], [820, 1100], [390, 700], [360, 640]]) {
	test(`tiles fit in ${width}x${height}`, async ({ page }) => {
		await page.setViewportSize({ width, height });
		const errors = []; page.on('pageerror', (e) => errors.push(e.message));
		await page.goto(NEW + '/');
		await expect(page.locator('#sync-in')).toBeVisible();
		const tiles = page.locator('.tile');
		await expect(tiles).toHaveCount(SITES.length);
		const seen = await tiles.evaluateAll((all) => all.map((a) => ({ href: a.getAttribute('href'), bottom: a.getBoundingClientRect().bottom, cut: a.scrollHeight > a.clientHeight + 1 || a.scrollWidth > a.clientWidth + 1 })));
		expect(seen.map((s) => s.href)).toEqual(SITES.map((s) => s.href));
		for (const s of seen) { expect(s.bottom, s.href).toBeLessThanOrEqual(height); expect(s.cut, s.href).toBe(false); }
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
		// So does the row of buttons, and any message above it.
		const bottom = (what) => page.locator(what).evaluateAll((all) => Math.max(...all.map((e) => e.getBoundingClientRect().bottom)));
		if (width > 360) expect(await bottom('.dock button, .github')).toBeLessThanOrEqual(height);
		await page.locator('#data-download').click();
		await expect(page.locator('#data-status')).toContainText('Nothing saved');
		expect(await bottom('#data-status')).toBeLessThanOrEqual(height);
		expect(errors).toEqual([]);
	});
}
