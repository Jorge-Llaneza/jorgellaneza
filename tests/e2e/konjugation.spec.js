// aleman/konjugation: rounds played to the end. Its data and rules are in tests/unit.
import { test, expect } from '@playwright/test';
import { FAMILIES, VERBS } from '../../src/routes/aleman/konjugation/data.js';
import { formOf, parts, perfect } from '../../src/routes/aleman/konjugation/forms.js';
import { VERBOS } from '../../src/routes/aleman/verbos/data.js';
import { NEW, until } from './site.js';

const DIRS = ['pres', 'prat', 'pp'];
const DAY = 864e5;
const cards = VERBS.flatMap((v) => DIRS.filter((d) => d !== 'pres' || v.pres).map((d) => [v, d]));

test('Perfekt in Verben leaves out the participles asked here', async ({ browser }) => {
	const here = new Set(VERBS.map((v) => `${v.de} ${v.pp}`));
	const asked = VERBOS.filter((v) => !here.has(`${v.de} ${v.pp}`));
	expect(asked.length).toBeLessThan(VERBOS.length);
	const page = await browser.newPage();
	await page.goto(NEW + '/aleman/verbos/');
	await expect(page.locator('.mode[data-mode=perf] .mode-rec')).toHaveText(`0/${asked.length}`);
	// Until its data has arrived the game doesn't answer to clicks.
	await expect(async () => { await page.click('.mode[data-mode=perf]', { timeout: 1000 }); await page.waitForSelector('.sign-word', { timeout: 1000 }); }).toPass({ timeout: 30_000 });
	for (let n = 0; n < 12; n++) {
		const es = await page.innerText('.sign-word');
		expect(asked.some((v) => v.es === es || v.de === es), es).toBe(true);
		await page.click('#btn-skip');
		await page.click('.btn-next');
	}
	await page.close();
});

/** Opens the game with `save` as its progress. */
async function open(browser, save) {
	const page = await browser.newPage();
	page.errors = [];
	page.on('pageerror', (e) => page.errors.push(e.message));
	page.setDefaultTimeout(8000);
	await page.goto(NEW + '/aleman/konjugation/');
	await page.waitForSelector('.btn-go');
	if (save) {
		await page.evaluate((s) => new Promise((ok) => {
			const r = indexedDB.open('jorgellaneza');
			r.onsuccess = () => { const t = r.result.transaction('kv', 'readwrite'); t.objectStore('kv').put(s, 'konjugation-v1'); t.oncomplete = ok; };
		}), JSON.stringify(save));
		await page.reload();
		await page.waitForSelector('.btn-go');
	}
	return page;
}
/** Plays the round to its end with the right answers. Returns the kinds of question seen. */
async function play(page) {
	const seen = new Set();
	for (let n = 0; n < 40 && !(await page.$('#screen-result')); n++) {
		const infinitive = await page.getAttribute('.flaps', 'aria-label');
		const v = VERBS.find((x) => x.de === infinitive);
		const dir = await page.getAttribute('.sign', 'data-dir');
		const sentence = !!(await page.$('.sign-sentence'));
		const person = sentence || dir === 'pp' ? null : await page.innerText('.sign-hint b');
		const right = dir === 'pp' ? perfect(v) : sentence ? parts(v.ex[dir]).find((p) => p.gap).gap : `${person} ${formOf(v, dir, person).answer}`;
		if (await page.$('.choices')) {
			seen.add('choose');
			await page.click(`.choice:text-is("${right}")`);
		} else {
			seen.add(sentence ? 'sentence' : 'type');
			await page.fill('#answer-input', right);
			await page.press('#answer-input', 'Enter');
		}
		await expect(page.locator('.feedback strong'), `${infinitive} ${dir} ${right}`).toHaveText(/Richtig!|Blitzschnell!/);
		await page.click('.btn-next');
	}
	await expect(page.locator('.res-title')).toHaveText('Fehlerfrei!');
	return seen;
}

test('practising a closed family opens it, and it is saved', async ({ browser }) => {
	const page = await open(browser);
	const family = page.locator('.fams details').nth(3);
	await expect(async () => {
		if (!(await family.locator('.btn-fam').isVisible())) await family.locator('summary').click({ timeout: 1000 });
		await family.locator('.btn-fam').click({ timeout: 1000 });
		await page.waitForSelector('.flaps', { timeout: 1000 });
	}).toPass({ timeout: 30_000 });
	expect([...await play(page)]).toEqual(['choose']);
	await page.click('.btn-ghost:text("Volver a la estación")');
	await page.reload();
	await expect(page.locator('.fams .shut')).toHaveCount(FAMILIES.length - 2);
	expect(page.errors).toEqual([]);
	await page.close();
});

test('later levels are typed, and then asked in a sentence', async ({ browser }) => {
	const old = Date.now() - 90 * DAY;
	const mastery = Object.fromEntries(cards.map(([v, d], k) => [`${v.de}:${d}`, { m: k % 2 ? 2 : 4, s: old, t: old }]));
	const page = await open(browser, { xp: 900, mastery, open: FAMILIES.map((f) => f.id) });
	await until(() => page.click('.btn-go', { timeout: 1000 }), page.locator('.flaps'));
	expect([...await play(page)].sort()).toEqual(['sentence', 'type']);
	expect(page.errors).toEqual([]);
	await page.close();
});

test('Blitz and Überleben start, and a mistake costs a life', async ({ browser }) => {
	const page = await open(browser);
	await until(() => page.click('.mode[data-mode=blitz]', { timeout: 1000 }), page.locator('.choice').first());
	await expect(page.locator('.choice')).toHaveCount(4);
	await page.keyboard.press('Escape');
	await page.click('.mode[data-mode=survival]');
	await page.click('#btn-skip');
	await expect(page.locator('.hearts .lost')).toHaveCount(1);
	expect(page.errors).toEqual([]);
	await page.close();
});
