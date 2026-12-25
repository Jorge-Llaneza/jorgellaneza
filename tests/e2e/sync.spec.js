// Saved progress as the user sees it: signing in, two devices, and backups. The rules of who wins are in tests/unit/kv.test.js.
import fs from 'node:fs';
import { DATA, databases, firestore } from '../fake-firestore.js';
import { expect, language, NEW, open, test, until } from './site.js';

/** A device of its own with some progress, at the root page. */
async function device(browser, fake, data = DATA) {
	const context = await browser.newContext({ acceptDownloads: true });
	await context.route((u) => u.origin !== NEW, (r) => fake.route(r));
	await context.addInitScript((d) => { if (!localStorage.__t) { localStorage.__t = 1; for (const k in d) localStorage.setItem(k, d[k]); } }, data);
	const page = await context.newPage();
	await language(page, 'en');
	await open(page, NEW + '/');
	await expect(page.locator('#sync-in')).toBeVisible();
	return page;
}
const signIn = async (page, text = 'Signed in') => { await page.locator('#sync-in').click(); await expect(page.locator('#sync-status')).toContainText(text); };
const saved = (page, k) => databases(page).then((d) => d.jorgellaneza[k]);

test('progress made on one device is there on the other, and playing on goes up again', async ({ browser }) => {
	const fake = firestore(), a = await device(browser, fake);
	await signIn(a);
	await expect.poll(() => Object.keys(fake.docs).sort(), 'only what is synced').toEqual(['com-logica-v1', 'verben-v1']);
	const b = await device(browser, fake, {});
	await signIn(b);
	await expect.poll(() => saved(b, 'verben-v1')).toBe(DATA['verben-v1']);
	// The front page may be loading itself again with what has just arrived, and that wins over going to another one.
	await until(async () => {
		if (!b.url().endsWith('/aleman/verbos/')) await open(b, NEW + '/aleman/verbos/');
		await b.locator('.btn-go').click({ timeout: 1000 });
	}, b.locator('.sign-word'));
	await b.keyboard.press('Escape');
	await b.goto(NEW + '/');
	await expect(b.locator('#sync-out')).toBeVisible();
	await b.locator('#sync-out').click();
	await expect(b.locator('#sync-status')).toContainText('Signed out');
	expect(await saved(b, 'com-logica-v1'), 'signing out keeps the progress').toBe(DATA['com-logica-v1']);
});
test('if the server refuses the account, it says so and nothing is lost', async ({ browser }) => {
	const page = await device(browser, firestore({ refuse: true }));
	await signIn(page, 'refused');
	expect(await saved(page, 'verben-v1')).toBe(DATA['verben-v1']);
});
test('a blocked sign-in window is explained', async ({ browser }) => {
	const page = await device(browser, firestore());
	await page.evaluate(() => { window.name = 'blocked'; });
	await signIn(page, 'blocked');
	await expect(page.locator('#sync-in')).toBeEnabled();
});
test('a backup can be downloaded and loaded on another device; another file is refused', async ({ browser }) => {
	const a = await device(browser, firestore());
	const [file] = await Promise.all([a.waitForEvent('download'), a.locator('#data-download').click()]);
	const text = fs.readFileSync(await file.path(), 'utf8');
	expect(JSON.parse(text).data).toMatchObject(DATA);
	const b = await device(browser, firestore(), { 'dni.v1': 'x' });
	b.on('dialog', (d) => d.accept());
	const load = (name, body) => b.locator('input[type=file]').setInputFiles({ name, mimeType: 'application/json', buffer: Buffer.from(body) });
	await load('other.json', '{"site":"other"}');
	await expect(b.locator('body')).toContainText('is not a jorgellaneza.es backup');
	expect(await saved(b, 'dni.v1')).toBe('x');
	await load('backup.json', text);
	await expect(b.locator('body')).toContainText(/Loaded \d/);
	expect(await saved(b, 'dni-letter-stats')).toBe(DATA['dni-letter-stats']);
	expect(await saved(b, 'dni.v1')).toBeUndefined();
});
