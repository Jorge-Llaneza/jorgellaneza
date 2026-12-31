// The reviews of a mastered card: 21, 60 and 180 days, and the easy directions from 60.
import { VERBOS } from '../../src/routes/aleman/verbos/data.js';
import { databases } from '../fake-firestore.js';
import { expect, open, test } from './site.js';

const DAY = 864e5;
const mastery = async (page) => JSON.parse((await databases(page)).jorgellaneza['verben-v1']).mastery;

/** A training round in `dir` with every verb mastered `days` ago and `r` reviews passed. */
async function round(page, dir, days, r) {
	const t = Date.now() - days * DAY;
	const all = Object.fromEntries(VERBOS.map((_, i) => [i + ':' + dir, { m: 5, s: t, t, ...(r && { r }) }]));
	await page.addInitScript((v) => localStorage.setItem('verben-v1', v), JSON.stringify({ xp: 0, ach: {}, dir, mastery: all }));
	await open(page, '/aleman/verbos/#/training');
	await expect(page.locator('.insta')).toBeVisible({ timeout: 30_000 });
}
const stamp = (page) => page.locator('.rev-stamp b');

test('into Spanish: the first review is after 60 days, and passing it leaves the next for 180', async ({ page }) => {
	await round(page, 'dees', 61, 0);
	await expect(stamp(page)).toHaveText('60');
	const asked = (await page.locator('.sign-word').innerText()).trim();
	const i = VERBOS.findIndex((v) => v.de === asked);
	await page.locator('form input').fill(VERBOS[i].ok[0]);
	await page.keyboard.press('Enter');
	await expect.poll(async () => (await mastery(page))[i + ':dees'].r).toBe(1);
	expect((await mastery(page))[i + ':dees'].m).toBe(5);
});

test('into German: the first after 21 days, the next after 60', async ({ page }) => {
	await round(page, 'esde', 22, 0);
	await expect(stamp(page)).toHaveText('21');
	await page.keyboard.press('9');
	await expect(page.locator('.feedback')).toContainText('dentro de 60 días');
});

test('a review failed and then mastered with 9 counts as passed', async ({ page }) => {
	await round(page, 'esde', 181, 2);
	await expect(stamp(page)).toHaveText('180');
	await page.locator('#btn-skip').click();
	await page.keyboard.press('9');
	await expect(page.locator('.feedback')).toContainText('dentro de 180 días');
});

test('nothing is due before its time', async ({ page }) => {
	await round(page, 'dees', 59, 0);
	await expect(stamp(page)).toHaveCount(0);
});
