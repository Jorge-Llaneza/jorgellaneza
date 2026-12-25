// Saved progress: sign-in and sync with Firestore (a fake one: no test touches the network), and
// the backup buttons of the root page. Every scenario runs in both sites and must leave the same
// screen, the same requests and the same databases.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import { OLD, NEW } from './util.js';

const DATA = {
	'verben-v1': JSON.stringify({ xp: 40 }),
	'com-logica-v1': JSON.stringify({ seen: 3 }),
	'dni-letter-stats': JSON.stringify({ a: 1 }) // never synced
};
const APP = `export const initializeApp = (o, name) => ({ o, name });`;
const AUTH = `export const inMemoryPersistence = {}, browserPopupRedirectResolver = {};
export const initializeAuth = () => ({});
export class GoogleAuthProvider {}
export async function signInWithPopup() {
	if (window.name === 'closed') throw Object.assign(new Error('closed'), { code: 'auth/popup-closed-by-user' });
	if (window.name === 'blocked') throw Object.assign(new Error('blocked'), { code: 'auth/popup-blocked' });
	return { user: { uid: 'u1', email: 'test@example.com', refreshToken: 'r1', getIdTokenResult: async () => ({ token: 'id1', expirationTime: new Date(Date.now() + 3600e3).toISOString() }) } };
}`;

/** A Firestore with what kv.js uses of it, keeping a log without the times. */
function firestore({ docs = {}, refuse = false } = {}) {
	const log = [], s = () => new Date().toISOString();
	const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
	return {
		log, docs,
		async route(r) {
			const q = r.request(), url = q.url();
			const json = (status, body) => r.fulfill({ status, headers: cors, contentType: 'application/json', body: JSON.stringify(body) });
			if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
			if (url.includes('firebase-app.js')) return r.fulfill({ headers: cors, contentType: 'text/javascript', body: APP });
			if (url.includes('firebase-auth.js')) return r.fulfill({ headers: cors, contentType: 'text/javascript', body: AUTH });
			if (url.includes('securetoken')) { log.push('token ' + q.postData()); return json(200, { id_token: 'id2', refresh_token: 'r2', expires_in: '3600' }); }
			if (!url.includes('firestore.googleapis.com')) return r.abort();
			const body = q.postDataJSON(), auth = q.headers().authorization;
			if (url.endsWith(':runQuery')) {
				log.push(`pull ${auth} ${body.structuredQuery.where ? 'since' : 'all'}`);
				if (refuse) return json(403, { error: { message: 'denied' } });
				return json(200, [...Object.values(docs).map((fields) => ({ document: { fields }, readTime: s() })), { readTime: s() }]);
			}
			for (const w of body.writes) {
				const f = w.update.fields, k = f.k.stringValue;
				log.push(`push ${auth} ${w.update.name} ${JSON.stringify(f.v)}`);
				docs[k] = { ...f, s: { timestampValue: s() } };
			}
			return json(200, {});
		}
	};
}

const databases = (page) => page.evaluate(async () => {
	const req = (r) => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
	const out = {};
	for (const [name, store] of [['jorgellaneza', 'kv'], ['jorgellaneza-sync', 'meta']]) {
		const db = await req(indexedDB.open(name, 1));
		const s = db.transaction(store).objectStore(store), [k, v] = await Promise.all([req(s.getAllKeys()), req(s.getAll())]);
		out[name] = Object.fromEntries(k.map((x, i) => [x, x === 'since' ? 'time' : x === 'auth' ? { ...v[i], exp: 0 } : x.startsWith('t:') ? { pending: v[i].d } : v[i]]));
		db.close();
	}
	return out;
});
const box = async (page) => ((await page.locator('#account').innerText()) + ' | ' + (await page.locator('#data-status, .status').allInnerTexts()).join(' | ')).replace(/\d\d:\d\d( [AP]M)?/g, 'hh:mm').replace(/\d{4}-\d\d-\d\d/g, 'date');

/** Runs the scenario in both sites and compares what it returns. */
function both(name, options, scenario) {
	test(name, async ({ browser }) => {
		const run = async (base) => {
			const fake = firestore(structuredClone(options));
			const context = await browser.newContext({ locale: 'en-GB', acceptDownloads: true });
			await context.route((u) => u.origin !== base, (r) => fake.route(r));
			await context.addInitScript((d) => { if (!localStorage.__t) { localStorage.__t = 1; for (const k in d) localStorage.setItem(k, d[k]); } }, options.data ?? DATA);
			const page = await context.newPage();
			const errors = []; page.on('pageerror', (e) => errors.push(e.message));
			await page.goto(base + '/');
			await expect(page.locator('#sync-in')).toBeVisible();
			const seen = [];
			await scenario({ page, base, fake, see: (x) => seen.push(x) });
			seen.push({ log: fake.log, errors });
			await context.close();
			return seen;
		};
		const [a, b] = await Promise.all([run(OLD), run(NEW)]);
		expect(b).toEqual(a);
		expect(a.at(-1).errors).toEqual([]);
	});
}
const signIn = async (page, text) => { await page.locator('#sync-in').click(); await expect(page.locator('#sync-status')).toContainText(text); };

const later = Date.now() + 1e6;
const REMOTE = { 'verben-v1': { k: { stringValue: 'verben-v1' }, v: { stringValue: '{"xp":900}' }, t: { integerValue: String(later) }, s: { timestampValue: new Date().toISOString() } } };

both('sign in, merge, play in another page, sign out', { docs: REMOTE }, async ({ page, base, fake, see }) => {
	see(await box(page));
	await signIn(page, 'Signed in');
	see(await box(page)); see(await databases(page));
	expect(fake.log.some((l) => l.includes('com-logica-v1')), 'what only this device had goes up').toBe(true);
	expect(fake.log.join()).not.toContain('dni-letter-stats');
	// The game starts from what came down, saves over it and sends it when the page is left.
	await page.goto(base + '/aleman/verbos/');
	// Until its data has arrived the game doesn't answer to clicks.
	await expect.poll(() => page.evaluate(() => {
		const playing = () => !!document.querySelector('#screen-play[data-active="true"]');
		if (!playing()) document.querySelector('#btn-train, .btn-go')?.click();
		return playing();
	}), { timeout: 40_000 }).toBe(true);
	await page.keyboard.press('9');
	await expect.poll(() => databases(page).then((d) => d.jorgellaneza['verben-v1'])).toMatch(/"xp":900.*"m":5|"m":5.*"xp":900/);
	await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
	await expect.poll(() => fake.log.filter((l) => l.startsWith('push') && l.includes('verben-v1')).length).toBeGreaterThan(0);
	expect(fake.docs['verben-v1'].v.stringValue).toContain('"xp":900');
	fake.log.length = 0; // the words of the round are random here
	await page.goto(base + '/');
	await expect(page.locator('#sync-out')).toBeVisible();
	await page.locator('#sync-out').click();
	await expect(page.locator('#sync-status')).toContainText('Signed out');
	see(await box(page)); see(Object.keys((await databases(page)).jorgellaneza)); see((await databases(page))['jorgellaneza-sync'].auth === undefined);
});

both('an account the server refuses', { refuse: true }, async ({ page, see }) => {
	await signIn(page, 'refused');
	see(await box(page)); see(await databases(page));
});

both('sign-in window blocked or closed', {}, async ({ page, see }) => {
	await page.evaluate(() => { window.name = 'blocked'; });
	await signIn(page, 'blocked');
	see(await box(page));
	await page.evaluate(() => { window.name = 'closed'; });
	await page.locator('#sync-in').click();
	await expect(page.locator('#sync-in')).toBeEnabled();
	see(await box(page)); see(await databases(page));
});

both('pages without sync stay off the network', {}, async ({ page, base, fake, see }) => {
	await signIn(page, 'Signed in');
	fake.log.length = 0;
	for (const p of ['/dni/', '/dniletter/', '/music/', '/music/polirritmos/', '/archivo/cpm-partial-exam-game/']) { await page.goto(base + p); await page.waitForTimeout(300); }
	expect(fake.log).toEqual([]);
	see(await databases(page));
});

both('download a backup, load it back, refuse a wrong file', {}, async ({ page, see }) => {
	const [file] = await Promise.all([page.waitForEvent('download'), page.locator('#data-download').click()]);
	const saved = JSON.parse(fs.readFileSync(await file.path(), 'utf8'));
	see(file.suggestedFilename()); see({ ...saved, exported: 0 }); see(await box(page));
	expect(saved.data).toMatchObject(DATA);
	const messages = []; page.on('dialog', (d) => { messages.push(d.message()); d.accept(); });
	const load = async (name, text, says) => { await page.locator('input[type=file]').setInputFiles({ name, mimeType: 'application/json', buffer: Buffer.from(text) }); await expect(page.locator('body')).toContainText(says); see(await box(page)); see(await databases(page)); };
	await load('bad.json', '{"site":"other"}', 'is not a jorgellaneza.es backup');
	await load('good.json', JSON.stringify({ ...saved, data: { 'verben-v1': '{"xp":7}' } }), 'Loaded 1');
	see(messages);
});

// The rest is only in this site: the old one doesn't have Konjugation.
test('every synced key is accepted by the Firestore rules', () => {
	const keys = (file, list) => [...fs.readFileSync(file, 'utf8').match(list)[1].matchAll(/["']([^"']+)["']/g)].map((m) => m[1]).sort();
	expect(keys('src/lib/kv.js', /SYNCED = new Set\(\[(.+?)\]\)/)).toEqual(keys('firestore.rules', /return key in \[(.+?)\];/));
});

test('konjugation progress goes up and comes down on another device', async ({ browser }) => {
	const fake = firestore(), saved = JSON.stringify({ xp: 70 });
	const device = async (data) => {
		const context = await browser.newContext({ locale: 'en-GB' });
		await context.route((u) => u.origin !== NEW, (r) => fake.route(r));
		await context.addInitScript((d) => { if (!localStorage.__t) { localStorage.__t = 1; for (const k in d) localStorage.setItem(k, d[k]); } }, data);
		const page = await context.newPage();
		await page.goto(NEW + '/');
		await signIn(page, 'Signed in');
		return page;
	};
	await device({ 'konjugation-v1': saved });
	await expect.poll(() => fake.docs['konjugation-v1']?.v.stringValue).toBe(saved);
	const other = await device({});
	await expect.poll(() => databases(other).then((d) => d.jorgellaneza['konjugation-v1'])).toBe(saved);
});
