// @vitest-environment jsdom
// Saved progress and its sync, with several devices against one Firestore that applies the published rules.
import { IDBFactory } from 'fake-indexeddb';
import fs from 'node:fs';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('$app/environment', () => ({ browser: true }));

const RULES = fs.readFileSync('firestore.rules', 'utf8');
const ALLOWED = [...RULES.match(/return key in \[(.+?)\];/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
const K = 'verben-v1';

/** What kv.js uses of Firestore. A commit goes in whole or not at all, as in the real one. */
function firestore() {
	const f = { docs: {}, commits: 0, down: false };
	f.fetch = async (url, o) => {
		if (f.down) throw new TypeError('Failed to fetch');
		const answer = (status, body) => ({ ok: status < 400, status, json: async () => structuredClone(body) });
		const { structuredQuery: q, writes } = JSON.parse(o.body);
		if (q) {
			const since = q.where?.fieldFilter.value.timestampValue ?? '';
			return answer(200, [...Object.values(f.docs).filter((d) => d.s.timestampValue > since).map((fields) => ({ document: { fields }, readTime: new Date().toISOString() })), { readTime: new Date().toISOString() }]);
		}
		const news = writes.map((w) => w.update.fields);
		if (news.some((d) => !ALLOWED.includes(d.k.stringValue) || (f.docs[d.k.stringValue] && +d.t.integerValue <= +f.docs[d.k.stringValue].t.integerValue))) return answer(403, { error: { message: 'refused by the rules' } });
		f.commits++;
		for (const d of news) f.docs[d.k.stringValue] = { ...d, s: { timestampValue: new Date().toISOString() } };
		return answer(200, {});
	};
	f.value = (k) => f.docs[k]?.v.stringValue;
	return f;
}

const wait = (r) => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
async function seed(idb, name, store, data) {
	const r = idb.open(name, 1);
	r.onupgradeneeded = () => r.result.createObjectStore(store);
	const db = await wait(r), t = db.transaction(store, 'readwrite');
	for (const k in data) t.objectStore(store).put(data[k], k);
	await new Promise((ok) => { t.oncomplete = ok; });
	db.close();
}
const settled = () => new Promise((r) => setTimeout(r, 60));

/** A browser of its own: `open()` loads the site again, with what was saved in it. */
function device({ signedIn = true, data = {} } = {}) {
	const idb = new IDBFactory();
	let ready = null;
	return {
		async open(path = '/aleman/verbos/') {
			ready ??= (async () => {
				await seed(idb, 'jorgellaneza', 'kv', data);
				if (signedIn) await seed(idb, 'jorgellaneza-sync', 'meta', { auth: { uid: 'u1', email: 'a@example.com', refresh: 'r', token: 't', exp: Date.now() + 36e5 } });
			})();
			await ready;
			vi.stubGlobal('indexedDB', idb);
			history.replaceState(null, '', path);
			vi.resetModules();
			const { KV } = await import('#lib/kv.js');
			await KV.enter();
			return KV;
		}
	};
}

let cloud;
beforeEach(() => { cloud = firestore(); vi.stubGlobal('fetch', vi.fn(cloud.fetch)); localStorage.clear(); });
afterEach(() => vi.unstubAllGlobals());

describe('on this device', () => {
	test('what is saved is there when the page is opened again', async () => {
		const d = device({ signedIn: false });
		let KV = await d.open();
		expect(KV.getItem(K)).toBe(null);
		KV.setItem(K, '{"xp":1}'); KV.setItem('dni.v1', 5);
		await settled();
		KV = await d.open();
		expect([KV.getItem(K), KV.getItem('dni.v1')]).toEqual(['{"xp":1}', '5']);
		KV.removeItem(K); await settled();
		expect((await d.open()).getItem(K)).toBe(null);
		expect(fetch).not.toHaveBeenCalled();
	});
	test('progress from the times of localStorage moves in, without covering what is newer', async () => {
		localStorage.setItem(K, 'old'); localStorage.setItem('dni.v1', 'mine');
		const KV = await device({ signedIn: false, data: { [K]: 'new' } }).open();
		expect([KV.getItem(K), KV.getItem('dni.v1'), localStorage.length]).toEqual(['new', 'mine', 0]);
	});
	test('loading a backup replaces everything', async () => {
		const d = device({ signedIn: false, data: { a: '1', b: '2' } });
		const KV = await d.open('/');
		await KV.replaceAll({ b: '3' });
		expect(KV.all()).toEqual({ b: '3' });
		expect((await d.open('/')).all()).toEqual({ b: '3' });
	});
	test('without IndexedDB it still works for this visit', async () => {
		vi.stubGlobal('indexedDB', { open() { throw new Error('blocked'); } });
		vi.resetModules();
		const { KV } = await import('#lib/kv.js');
		await KV.enter();
		KV.setItem(K, 'x');
		expect([KV.getItem(K), KV.persistent]).toEqual(['x', false]);
	});
});

describe('across devices', () => {
	test('the rules accept every key the site sends', () => {
		const sent = [...fs.readFileSync('src/lib/kv.js', 'utf8').match(/SYNCED = new Set\(\[(.+?)\]\)/)[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
		expect(sent.sort()).toEqual([...ALLOWED].sort());
	});
	test('what one saves, the other finds', async () => {
		let KV = await device().open();
		KV.setItem(K, '{"xp":10}');
		await KV.account.sync();
		expect(cloud.value(K)).toBe('{"xp":10}');
		KV = await device().open();
		expect(KV.getItem(K)).toBe('{"xp":10}');
		expect(KV.account.state).toBe('ok');
	});
	test('the last one to play wins, whoever syncs first', async () => {
		const [a, b] = [device(), device()];
		let KV = await a.open(); KV.setItem(K, 'a, earlier');
		cloud.down = true; await KV.account.sync(); cloud.down = false;
		await settled();
		KV = await b.open(); KV.setItem(K, 'b, later'); await KV.account.sync();
		KV = await a.open();
		expect(KV.getItem(K)).toBe('b, later');
		expect(cloud.value(K)).toBe('b, later');
	});
	test('played without a connection, it goes up when there is one', async () => {
		const d = device();
		cloud.down = true;
		let KV = await d.open(); KV.setItem(K, 'offline'); await KV.account.sync();
		expect(['error', 'offline']).toContain(KV.account.state);
		expect(KV.getItem(K)).toBe('offline');
		await settled(); cloud.down = false;
		await d.open();
		expect(cloud.value(K)).toBe('offline');
	});
	test('a key that another device deleted goes away here too', async () => {
		const [a, b] = [device(), device()];
		let KV = await a.open(); KV.setItem(K, 'x'); await KV.account.sync();
		KV = await b.open(); KV.removeItem(K); await KV.account.sync();
		expect((await a.open()).getItem(K)).toBe(null);
	});
	test('keys that are not synced never leave, and neither does anything from the other pages', async () => {
		let KV = await device({ data: { 'dni.v1': 'x' } }).open();
		KV.setItem('dni-letter-stats', 'y'); KV.setItem(K, 'z'); await KV.account.sync();
		expect(Object.keys(cloud.docs)).toEqual([K]);
		fetch.mockClear();
		KV = await device().open('/dni/'); KV.setItem('dni.v1', 'x'); await settled();
		expect(KV.account.state).toBe('off');
		expect(fetch).not.toHaveBeenCalled();
	});
	test('nothing is sent when nothing has changed', async () => {
		const d = device();
		let KV = await d.open(); KV.setItem(K, 'x'); await KV.account.sync(); await settled();
		const before = cloud.commits;
		KV = await d.open(); KV.setItem(K, 'x'); await KV.account.sync();
		expect(cloud.commits).toBe(before);
	});
	test('signing out sends what was left and keeps the progress here', async () => {
		const KV = await device().open();
		KV.setItem(K, 'last'); await KV.account.signOut();
		expect([cloud.value(K), KV.getItem(K), KV.account.state, KV.account.email]).toEqual(['last', 'last', 'signedout', '']);
	});
});

test('an app inside the session uses the session\'s data, and leaving it is not leaving the session', async () => {
	const kv = { leave: vi.fn(), getItem: (k) => 'session ' + k };
	Object.defineProperty(window, 'frameElement', { configurable: true, value: { host: { kv } } });
	try {
		vi.resetModules();
		const { KV } = await import('#lib/kv.js');
		KV.leave();
		expect([KV.getItem('a'), kv.leave.mock.calls.length]).toEqual(['session a', 0]);
	} finally { delete window.frameElement; }
});
