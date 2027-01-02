// Google's sign-in and a Firestore with what kv.js uses of them: no test touches the network.
export const DATA = {
	'verben-v1': JSON.stringify({ xp: 40 }),
	'com-logica-v1': JSON.stringify({ seen: 3 }),
	'dni-letter-stats': JSON.stringify({ a: 1 }) // never synced
};
const APP = `export const initializeApp = (o, name) => ({ o, name });`;
const AUTH = `export const inMemoryPersistence = {}, browserPopupRedirectResolver = {};
export const initializeAuth = () => ({});
export class GoogleAuthProvider { setCustomParameters() {} }
export async function signInWithPopup() {
	if (window.name === 'closed') throw Object.assign(new Error('closed'), { code: 'auth/popup-closed-by-user' });
	if (window.name === 'blocked') throw Object.assign(new Error('blocked'), { code: 'auth/popup-blocked' });
	return { user: { uid: window.name === 'other' ? 'u2' : 'u1', email: 'test@example.com', refreshToken: 'r1', getIdTokenResult: async () => ({ token: 'id1', expirationTime: new Date(Date.now() + 3600e3).toISOString() }) } };
}`;

/** A Firestore with what kv.js uses of it. */
export function firestore({ docs = {}, refuse = false, users = {} } = {}) {
	const s = () => new Date().toISOString();
	const versions = {}; // updateTime of each document
	let clock = 0;
	const doc = (k, only) => ({ name: 'x/kv/' + k, updateTime: versions[k] ??= 'v' + ++clock, fields: only ? Object.fromEntries(only.map((n) => [n, docs[k][n]])) : docs[k] });
	const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
	return {
		docs,
		users, // { email: { password, verified } }, and `emails`, what has been sent
		emails: [],
		deleted: [], // the accounts that are no more
		async route(r) {
			const q = r.request(), url = q.url();
			const json = (status, body) => r.fulfill({ status, headers: cors, contentType: 'application/json', body: JSON.stringify(body) });
			if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
			if (url.includes('firebase-app.js')) return r.fulfill({ headers: cors, contentType: 'text/javascript', body: APP });
			if (url.includes('firebase-auth.js')) return r.fulfill({ headers: cors, contentType: 'text/javascript', body: AUTH });
			if (url.includes('securetoken')) return json(200, { id_token: 'id2', refresh_token: 'r2', expires_in: '3600' });
			if (url.includes('identitytoolkit')) {
				const { email, password, idToken, requestType } = q.postDataJSON(), no = (message) => json(400, { error: { message } });
				const session = (e) => json(200, { localId: 'u-' + e, email: e, idToken: 'token ' + e, refreshToken: 'r-' + e, expiresIn: '3600' });
				if (url.includes(':signUp')) { if (users[email]) return no('EMAIL_EXISTS'); users[email] = { password, verified: false }; return session(email); }
				if (url.includes(':signInWithPassword')) return users[email]?.password === password ? session(email) : no('INVALID_LOGIN_CREDENTIALS');
				const known = users[idToken?.slice(6)]; // none: Google's
				if (url.includes(':lookup')) return json(200, { users: [{ emailVerified: known?.verified ?? true, providerUserInfo: [{ providerId: known ? 'password' : 'google.com' }] }] });
				if (url.includes(':delete')) { this.deleted.push(idToken); if (known) delete users[idToken.slice(6)]; return json(200, {}); }
				this.emails.push([requestType, email ?? idToken.slice(6)]);
				return json(200, {});
			}
			if (!url.includes('firestore.googleapis.com')) return r.abort();
			const body = q.postDataJSON(), auth = q.headers().authorization;
			if (url.endsWith(':runQuery')) {
				if (refuse) return json(403, { error: { message: 'denied' } });
				return json(200, [...Object.keys(docs).map((k) => ({ document: doc(k, body.structuredQuery.select?.fields.map((x) => x.fieldPath)), readTime: s() })), { readTime: s() }]);
			}
			if (url.endsWith(':batchGet')) return json(200, body.documents.map((n) => n.split('/').at(-1)).map((k) => (docs[k] ? { found: doc(k), readTime: s() } : { missing: k, readTime: s() })));
			if (body.writes[0]?.delete) { body.writes.forEach((w) => { delete docs[w.delete.split('/').at(-1)]; }); return json(200, {}); }
			for (const { update, currentDocument: now } of body.writes) {
				const k = update.fields.k.stringValue;
				if (now?.exists === false ? docs[k] : now?.updateTime && now.updateTime !== versions[k]) return json(400, { error: { message: 'the stored version does not match' } });
			}
			for (const w of body.writes) {
				const f = w.update.fields, k = f.k.stringValue;
				docs[k] = { ...f, s: { timestampValue: s() } };
				versions[k] = 'v' + ++clock;
			}
			return json(200, { writeResults: body.writes.map((w) => ({ updateTime: versions[w.update.fields.k.stringValue] })) });
		}
	};
}

export const databases = (page) => page.evaluate(async () => {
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
