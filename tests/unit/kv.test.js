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
	// `before`: runs once, just before the next commit arrives. `lost`: commits arrive, but their answers don't.
	const f = { docs: {}, commits: 0, values: 0, down: false, before: null, lost: false };
	let clock = 0;
	const answer = (status, body) => ({ ok: status < 400, status, json: async () => structuredClone(body) });
	const refuse = (status, message) => answer(status, { error: { message } });
	const doc = (k, only) => {
		const { updateTime, ...fields } = f.docs[k];
		if (!only || only.includes('v')) f.values++;
		return { name: 'x/kv/' + k, updateTime, fields: only ? Object.fromEntries(only.map((n) => [n, fields[n]])) : fields };
	};
	f.fetch = async (url, o) => {
		if (f.down) throw new TypeError('Failed to fetch');
		const { structuredQuery: q, documents, writes } = JSON.parse(o.body), readTime = new Date().toISOString();
		if (q) {
			const since = q.where?.fieldFilter.value.timestampValue ?? '', only = q.select?.fields.map((x) => x.fieldPath);
			return answer(200, [...Object.keys(f.docs).filter((k) => f.docs[k].s.timestampValue > since).map((k) => ({ document: doc(k, only), readTime })), { readTime }]);
		}
		if (documents) return answer(200, documents.map((n) => n.split('/').at(-1)).map((k) => (f.docs[k] ? { found: doc(k), readTime } : { missing: k, readTime })));
		if (writes[0]?.delete) { writes.forEach((w) => { delete f.docs[w.delete.split('/').at(-1)]; }); return answer(200, {}); }
		const { before } = f; f.before = null; await before?.();
		for (const { update: { fields: d }, currentDocument: now } of writes) {
			const k = d.k.stringValue, old = f.docs[k];
			if (now?.exists === false && old) return refuse(409, 'already exists');
			if (now?.updateTime && now.updateTime !== old?.updateTime) return refuse(400, 'the stored version does not match');
			if (!ALLOWED.includes(k) || (old && +d.t.integerValue <= +old.t.integerValue)) return refuse(403, 'refused by the rules');
		}
		f.commits++;
		const writeResults = writes.map(({ update: { fields: d } }) => {
			const updateTime = 'v' + ++clock;
			f.docs[d.k.stringValue] = { ...d, s: { timestampValue: new Date().toISOString() }, updateTime };
			return { updateTime };
		});
		if (f.lost) throw new TypeError('Failed to fetch');
		return answer(200, { writeResults });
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
function device({ signedIn = true, data = {}, meta = {} } = {}) {
	const idb = new IDBFactory();
	let ready = null;
	return {
		async open(path = '/aleman/verbos/') {
			ready ??= (async () => {
				await seed(idb, 'jorgellaneza', 'kv', data);
				if (signedIn) await seed(idb, 'jorgellaneza-sync', 'meta', { auth: { uid: 'u1', email: 'a@example.com', refresh: 'r', token: 't', exp: Date.now() + 36e5 }, ...meta });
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
	test('an app that starts to sync: what was here goes up, and what another device sent earlier comes down', async () => {
		const d = device({ data: { 'ed-v1': 'here' } });
		await d.open();
		expect(cloud.value('ed-v1')).toBe('here');
		// A device that synced before the app was among the synced ones, after the other one had sent it.
		const before = { uid: 'u1', keys: K, since: Date.now() + 36e5 };
		expect((await device({ meta: before }).open('/ed/')).getItem('ed-v1')).toBe('here');
	});
	test('an app that starts to sync, with progress on both devices: neither loses its own', async () => {
		const line = (id, on) => ({ [id]: { box: 1, due: on + 1, on, n: 1 } }), P = 'cpm-practico-v1';
		const meta = { uid: 'u1', keys: K, since: Date.now() + 36e5 };
		await device({ data: { [P]: JSON.stringify(line('a', 10)) }, meta }).open('/cpmpractico/');
		const KV = await device({ data: { [P]: JSON.stringify(line('b', 11)) }, meta }).open('/cpmpractico/');
		await settled();
		const all = { ...line('a', 10), ...line('b', 11) };
		expect([JSON.parse(KV.getItem(P)), JSON.parse(cloud.value(P))]).toEqual([all, all]);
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
	test('signing out of a shared computer leaves nothing of the account there, and it all comes back', async () => {
		const d = device({ data: { 'dni.v1': 'not synced' } }), KV = await d.open();
		KV.setItem(K, '{"xp":7}'); await KV.account.signOut({ clear: true });
		expect([cloud.value(K), KV.getItem(K), KV.getItem('dni.v1'), KV.account.state]).toEqual(['{"xp":7}', null, 'not synced', 'signedout']);
		const again = await d.open();
		expect(again.getItem(K)).toBe(null);
		await again.account.emailSignIn('a@example.com', 'x').catch(() => {});
		expect(cloud.value(K), 'deleting it here is not a change to send').toBe('{"xp":7}');
		expect((await device().open()).getItem(K)).toBe('{"xp":7}');
	});
	test('without a connection it refuses to delete what has not gone up', async () => {
		const KV = await device().open();
		KV.setItem(K, 'only here'); cloud.down = true;
		await expect(KV.account.signOut({ clear: true })).rejects.toMatchObject({ code: 'NOT_SYNCED' });
		expect([KV.getItem(K), KV.account.email]).toEqual(['only here', 'a@example.com']);
	});
});

describe('two devices that play at once', () => {
	const game = (xp, mastery = {}) => JSON.stringify({ xp, mastery: Object.fromEntries(Object.entries(mastery).map(([k, t]) => [k, { m: 1, s: t, t }])) });
	const read = (text) => { const { xp, mastery } = JSON.parse(text); return [xp, Object.keys(mastery).sort().join()]; };
	/** Two devices that have both seen 100 XP and the card a. */
	async function pair() {
		const [a, b] = [device(), device()];
		const KV = await a.open(); KV.setItem(K, game(100, { a: 1 })); await KV.account.sync();
		await b.open(); await settled();
		return [a, b];
	}
	async function offline(d, value) {
		cloud.down = true;
		const KV = await d.open(); KV.setItem(K, value); await settled();
		cloud.down = false;
	}
	test.each([['first', 0], ['last', 1]])('the one without a connection, playing %s, loses nothing', async (_, turn) => {
		const [a, b] = await pair();
		const steps = [() => offline(a, game(130, { a: 1, x: 2 })), async () => { const KV = await b.open(); KV.setItem(K, game(120, { a: 1, y: 3 })); await KV.account.sync(); }];
		await steps[turn](); await settled(); await steps[1 - turn](); await settled();
		expect(read((await a.open()).getItem(K))).toEqual([150, 'a,x,y']);
		await settled();
		expect(read(cloud.value(K))).toEqual([150, 'a,x,y']);
		expect(read((await b.open()).getItem(K))).toEqual([150, 'a,x,y']);
	});
	test('a write that gets in between reading and sending is joined too', async () => {
		const [a, b] = await pair();
		const B = await b.open();
		const A = await a.open();
		A.setItem(K, game(130, { a: 1, x: 2 }));
		cloud.before = async () => { B.setItem(K, game(120, { a: 1, y: 3 })); await B.account.sync(); };
		await A.account.sync();
		expect(A.account.state).toBe('ok');
		expect(read(cloud.value(K))).toEqual([150, 'a,x,y']);
	});
	test('what arrived without our knowing is not counted twice', async () => {
		const [a] = await pair();
		let KV = await a.open();
		cloud.lost = true; KV.setItem(K, game(130, { a: 1 })); await KV.account.sync(); cloud.lost = false;
		expect(read(cloud.value(K))[0]).toBe(130);
		KV.setItem(K, game(150, { a: 1 })); await KV.account.sync(); await settled();
		expect(read(cloud.value(K))[0]).toBe(150);
		expect(read((await a.open()).getItem(K))[0]).toBe(150);
	});
	test('an app that goes on with what it had in memory does not undo what has arrived', async () => {
		const [a, b] = await pair();
		const A = await a.open(); A.getItem(K); A.setItem(K, game(130, { a: 1, x: 2 }));
		const B = await b.open(); B.setItem(K, game(120, { a: 1, y: 3 })); await B.account.sync();
		cloud.before = () => { A.setItem(K, game(135, { a: 1, x: 2, z: 4 })); }; // one more answer, while it syncs
		await A.account.sync(); await A.account.sync();
		expect(read(cloud.value(K))).toEqual([155, 'a,x,y,z']);
	});
	test('wiping the progress on one wipes it on the other', async () => {
		const [a, b] = await pair();
		const KV = await a.open(); KV.setItem(K, game(0)); await KV.account.sync();
		expect(read((await b.open()).getItem(K))).toEqual([0, '']);
	});
	test('a device from before, with no version in common, keeps the progress of both', async () => {
		const [, b] = await pair();
		const c = device({ data: { [K]: game(90, { c: 1 }) } });
		expect(read((await c.open()).getItem(K))).toEqual([100, 'a,c']);
		await settled();
		expect(read((await b.open()).getItem(K))).toEqual([100, 'a,c']);
	});
	test('a device already in sync before there was merging takes its copy as the one in common', async () => {
		await pair();
		const t = +cloud.docs[K].t.integerValue;
		const c = device({ data: { [K]: game(100, { a: 1 }) }, meta: { ['t:' + K]: { t, d: 0 }, since: Date.now() } });
		const C = await c.open(); C.setItem(K, game(0)); await C.account.sync();
		expect(read(cloud.value(K))).toEqual([0, '']);
	});
	test('another account on the same browser does not take the first one\'s version as shared', async () => {
		const [a] = await pair();
		const bases = { uid: 'someone else', ['b:' + K]: { t: 1, v: game(500, { q: 1 }), u: 'v0' }, ['t:' + K]: { t: 1, d: 0 } };
		const c = device({ data: { [K]: game(500, { q: 1 }) }, meta: bases });
		expect(read((await c.open()).getItem(K))).toEqual([500, 'a,q']);
		expect(a).toBeTruthy();
	});
});

test('what it has sent does not come down again', async () => {
	const KV = await device().open();
	KV.setItem(K, '{"xp":1}'); await KV.account.sync();
	for (let xp = 2; xp < 6; xp++) { KV.setItem(K, JSON.stringify({ xp })); await KV.account.sync(); }
	expect([cloud.commits, cloud.values]).toEqual([5, 0]);
});
test('while playing it syncs once a minute, and at the end of a round', async () => {
	const KV = await device().open();
	await settled();
	vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
	try {
		const { fetch } = cloud; let calls = 0;
		cloud.fetch = (...x) => { calls++; return fetch(...x); };
		vi.stubGlobal('fetch', cloud.fetch);
		KV.setItem(K, '{"xp":1}'); vi.advanceTimersByTime(59000);
		expect(calls).toBe(0);
		vi.advanceTimersByTime(1000); await KV.account.sync();
		expect(cloud.value(K)).toBe('{"xp":1}');
		KV.setItem(K, '{"xp":2}'); await KV.flush();
		expect(cloud.value(K)).toBe('{"xp":2}');
		calls = 0; await KV.flush();
		expect(calls, 'nothing new').toBe(0);
	} finally { vi.useRealTimers(); }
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
