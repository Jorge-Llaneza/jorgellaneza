// Rounds have their own address, and the way back is the same arrow everywhere, named after where it leads.
import { NEW, expect, open, test, until } from './site.js';

const back = (page) => page.locator('.home-link');

for (const [app, name] of [['sustantivos', 'der die das'], ['verbos', 'Verben'], ['worts', 'Wörter'], ['endungen', 'Endungen'], ['konjugation', 'Konjugation']]) {
	test(`aleman/${app}: a round has its own address, and Back leaves only the round`, async ({ page }) => {
		const menu = `${NEW}/aleman/${app}/`;
		await open(page, menu);
		await expect(back(page)).toHaveAccessibleName('Alemán');
		const go = page.locator('.btn-go').first();
		await until(() => go.click(), page.locator('#screen-play'));
		await expect(page).toHaveURL(menu + '#/training');
		await expect(back(page)).toHaveAccessibleName(name);

		await page.goBack();
		await expect(page.locator('#screen-home')).toBeVisible();
		await expect(page).toHaveURL(menu);
		await page.goForward();
		await expect(page.locator('#screen-play')).toBeVisible();

		// the pill and Escape do the same as Back
		await back(page).click();
		await expect(page.locator('#screen-home')).toBeVisible();
		await expect(page).toHaveURL(menu);
		await go.click();
		await page.keyboard.press('Escape');
		await expect(page.locator('#screen-home')).toBeVisible();
		await expect(page).toHaveURL(menu);
	});
}

test('a link straight to a round opens it, and back goes to the menu', async ({ page }) => {
	const menu = NEW + '/aleman/verbos/';
	await page.goto(menu + '#/blitz');
	await expect(page.locator('#screen-play')).toBeVisible();
	await back(page).click();
	await expect(page.locator('#screen-home')).toBeVisible();
	await expect(page).toHaveURL(menu);
});

test('an address with no round behind it shows the menu', async ({ page }) => {
	const menu = NEW + '/aleman/endungen/';
	for (const hash of ['#/nothing', '#/repaso', '#/perfekt', '#/raster/nothing']) {
		await page.goto('about:blank');
		await page.goto(menu + hash);
		await expect(page).toHaveURL(menu);
		await expect(page.locator('#screen-home')).toBeVisible();
	}
});

test('music/escalas: Back leaves the exercise, not the app', async ({ page }) => {
	// a keyboard that sends nothing is enough to get to the exercise
	await page.addInitScript(() => { navigator.requestMIDIAccess = async () => ({ inputs: new Map([['1', { id: '1', name: 'fake', state: 'connected' }]]), addEventListener() {} }); });
	const menu = NEW + '/music/escalas/';
	await open(page, menu);
	await expect(back(page)).toHaveAccessibleName('Música');
	const go = page.locator('#start');
	await until(() => go.click(), page.getByRole('button', { name: /Ajustes/ }));
	await expect(page).toHaveURL(menu + '#/practica');
	await expect(back(page)).toHaveAccessibleName('Escalas');
	await page.goBack();
	await expect(page).toHaveURL(menu);
	await expect(back(page)).toHaveAccessibleName('Música');
});
