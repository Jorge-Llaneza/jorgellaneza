// The container bar of the German games: what it counts, and that the stack stays where it belongs.
import { dayKey } from '../../src/lib/dates.js';
import { SUSTANTIVOS } from '../../src/routes/aleman/sustantivos/data.js';
import { databases } from '../fake-firestore.js';
import { expect, open, test, until } from './site.js';

const DAY = 864e5;
const read = (page) => page.evaluate(() => {
	const c = document.querySelector('.cargo');
	const [, done, total] = c.getAttribute('aria-label').match(/: (\d+) de (\d+)/);
	const boxes = [...c.querySelectorAll('.yard > .box:not(.fall)')];
	return {
		done: +done, total: +total, boxes: boxes.length, on: boxes.filter((b) => b.classList.contains('on')).length,
		shown: +c.querySelector('.count b').textContent, label: c.querySelector('.count span').textContent,
		// offsetTop: where it is laid out, whatever it is doing at the moment
		above: boxes.filter((b) => b.offsetTop < -1).length,
		idle: getComputedStyle(c.querySelector('.rig')).visibility === 'hidden',
	};
});
/** The bar once the crane has finished. */
async function settled(page) {
	await expect.poll(async () => { const b = await read(page); return b.idle && b.shown === b.done && b.on === b.done && b.boxes === b.total && b.above === 0; }, { timeout: 30_000 }).toBe(true);
	return read(page);
}
const enter = async (page, game) => { await open(page, `/aleman/${game}/#/training`); await expect(page.locator('.cargo')).toBeVisible({ timeout: 30_000 }); };
/** Masters the question on screen (key 9) and goes on. */
async function rise(page) {
	await page.keyboard.press('9');
	const bar = await settled(page);
	await page.locator('.btn-next').click();
	return bar;
}
/** Saved progress that is there before the app starts. */
const seed = (page, data) => page.addInitScript((v) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('substantive-v1', v); sessionStorage.setItem('seeded', '1'); } }, JSON.stringify({ xp: 0, ach: {}, dir: 'esde', ...data }));
/** Every noun due, and if `up`, already counted as gone up today. */
const backlog = (up) => {
	const t = Date.now() - 10 * DAY, keys = SUSTANTIVOS.map((w) => w.de + ':esde');
	return { mastery: Object.fromEntries(keys.map((k) => [k, { m: 3, s: t, t }])), up: up ? { d: dayKey(), k: Object.fromEntries(keys.map((k) => [k, 0])) } : null };
};

for (const game of ['verbos', 'konjugation']) test(`${game}: a container per rise, one party a day, and it is all kept`, async ({ page }) => {
	await enter(page, game);
	for (let n = 1; n <= 5; n++) expect((await rise(page)).done).toBe(n);
	const key = game === 'verbos' ? 'verben-v1' : 'konjugation-v1';
	await expect.poll(async () => JSON.parse((await databases(page)).jorgellaneza[key]).up.full).toBe(true);
	await page.keyboard.press('Escape');
	await until(() => page.locator('.btn-go').click({ timeout: 1000 }), page.locator('.cargo'));
	expect((await settled(page)).done).toBe(5);
	await page.reload();
	await expect(page.locator('.cargo')).toBeVisible({ timeout: 30_000 });
	expect((await settled(page)).done).toBe(5);
});

test('leaving while the crane is at work loses nothing', async ({ page }) => {
	await enter(page, 'verbos');
	await page.keyboard.press('9');
	await page.waitForTimeout(400);
	await page.keyboard.press('Escape');
	await expect(page.locator('.cargo')).toHaveCount(0);
	await until(() => page.locator('.btn-go').click({ timeout: 1000 }), page.locator('.cargo'));
	expect((await settled(page)).done).toBe(1);
});

test('a huge backlog on a phone lying down stays inside its column', async ({ page }) => {
	await page.setViewportSize({ width: 667, height: 375 });
	await seed(page, backlog(false));
	await enter(page, 'sustantivos');
	expect((await settled(page)).total).toBe(SUSTANTIVOS.length);
});

test('a word that goes down takes its container with it', async ({ page }) => {
	await seed(page, backlog(true));
	await enter(page, 'sustantivos');
	const before = await settled(page);
	expect(before.done).toBe(SUSTANTIVOS.length);
	await page.locator('#btn-skip').click();
	await expect.poll(async () => (await read(page)).done).toBe(before.done - 1);
	// it cannot go up again today: the stack loses the place too
	expect((await settled(page)).total).toBe(before.total - 1);
});

test('with nothing left to do it says so', async ({ page }) => {
	const now = Date.now();
	await seed(page, { mastery: Object.fromEntries(SUSTANTIVOS.map((w) => [w.de + ':esde', { m: 5, s: now, t: now }])) });
	await enter(page, 'sustantivos');
	expect(await settled(page)).toMatchObject({ total: 0, label: 'al día' });
});
