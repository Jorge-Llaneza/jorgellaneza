// Key-value storage on IndexedDB with a localStorage-shaped synchronous API.
// Every site on jorgellaneza.es shares one database ("jorgellaneza", store "kv"),
// so the root page can export/import everything. teaching/ (in static/, outside the app) keeps
// its own copy: if FIREBASE or the storage format change here, change it there too (it never syncs, so SYNCED can differ).
//
// Usage: wait for KV.enter() (onReady in ready.js), then KV.getItem / setItem / removeItem as with localStorage.
// Reads come from an in-memory copy loaded at startup; writes go to IndexedDB in the background.
// On first run, anything left in localStorage is moved into IndexedDB.
// It also asks for persistent storage (see `persisted` below).
//
// Optional sync: once FIREBASE below is filled in and the user signs in with Google
// (KV.account.signIn()) or with an email and a password (emailSignIn), offered on the root page, the keys in SYNCED (the German games,
// music/notes, music/escalas, music/session, music/canto, com, cpm2, cpmfinal, ed and cpmpractico) are mirrored to Firestore under users/{uid}/kv/{key}. When two devices have
// changed the same key, merge.js joins both. Every other key stays on this device, and the other apps
// never touch the network. IndexedDB stays what the apps read from, so everything still
// works offline.
import { browser } from '$app/environment';
import { merge } from './merge.js';

function createKV() {
  const DB_NAME = "jorgellaneza";
  const STORE = "kv";
  const cache = new Map();
  let db = null;

  // Firebase project for sync: Project settings > General > Your apps > Web app. These values
  // are public by design; the Firestore rules let any signed-in account with a verified email sync, keep each
  // user to their own documents, and only accept the keys in SYNCED (keep both lists in step);
  // those rules are in firestore.rules at the repo root. Publish them before adding a key here:
  // npx firebase-tools deploy --only firestore:rules
  //
  // While apiKey is empty, sync is off and nothing in this file touches the network.
  const FIREBASE = { apiKey: "AIzaSyDpQA26QJJOfMqTAPtrivbm38pTa9hC3Tk", authDomain: "jorgellaneza-es.firebaseapp.com", projectId: "jorgellaneza-es", appId: "1:1001258307299:web:d59456e2cf54275d9cbfd6" };
  const SDK = "https://www.gstatic.com/firebasejs/13.2.0/";
  // Only these keys go to Firestore: aleman/sustantivos, aleman/verbos, aleman/worts, aleman/endungen, aleman/konjugation, music/notes, music/escalas, music/session, music/canto, com, cpm2, cpmfinal, ed and cpmpractico.
  const SYNCED = new Set(["substantive-v1", "verben-v1", "woerter-v1", "notes-trainer.v1", "com-logica-v1", "cpm-parcial2-v1", "cpm-final-v1", "endungen-v1", "music-session-v1", "escalas-v1", "canto-v1", "konjugation-v1", "ed-v1", "cpm-practico-v1"]);
  const KEYS = [...SYNCED].join();
  // Only those apps sync, plus the root page, which has the sign-in and the backup buttons, and examenes/, which has the sign-in.
  // Asked each time: the visitor moves between apps without loading the page again.
  const syncs = () => !!FIREBASE.apiKey && /^\/(index\.html)?$|^\/(aleman|music\/notes|music\/escalas|music\/session|music\/canto|com|cpm2|cpmfinal|ed|cpmpractico|examenes)\//.test(location.pathname);

  function req(r) {
    return new Promise((resolve, reject) => {
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
  }

  function open() {
    const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    return req(r);
  }

  function run(d, store, mode, fn) {
    if (!d) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const t = d.transaction(store, mode);
      fn(t.objectStore(store));
      t.oncomplete = () => resolve();
      t.onerror = t.onabort = () => reject(t.error);
    });
  }

  function tx(mode, fn) {
    return run(db, STORE, mode, fn);
  }

  async function loadAll() {
    if (!db) return;
    const t = db.transaction(STORE, "readonly").objectStore(STORE);
    const [keys, vals] = await Promise.all([req(t.getAllKeys()), req(t.getAll())]);
    keys.forEach((k, i) => cache.set(k, vals[i]));
  }

  // Move localStorage leftovers into IndexedDB. IndexedDB wins if both have a key.
  async function migrate() {
    let legacy = [];
    try {
      for (let i = 0; i < localStorage.length; i++) legacy.push(localStorage.key(i));
    } catch (e) { return; }
    if (!db) {
      // In-memory mode: still show what localStorage has, but don't move it.
      legacy.forEach((k) => cache.set(k, localStorage.getItem(k)));
      return;
    }
    if (!legacy.length) return;
    const moved = {};
    legacy.forEach((k) => {
      if (!cache.has(k)) moved[k] = localStorage.getItem(k);
    });
    await tx("readwrite", (s) => Object.keys(moved).forEach((k) => s.put(moved[k], k)));
    Object.keys(moved).forEach((k) => cache.set(k, moved[k]));
    legacy.forEach((k) => { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } });
  }

  // ---- Sync ----
  // For each key we remember when it last changed (t, ms since epoch) and whether Firestore
  // still lacks that change (d). This lives in a second database so backups never see it,
  // along with the session ("auth"), the server time of the last pull ("since") and, for each key:
  //   "b:" base: the last version this device and Firestore had in common { t, v, u: its updateTime there }.
  //        It tells what each side has changed since.
  //   "p:" sent: the version on its way up { t, v }. If the answer got lost, it may have arrived all the same.
  // "uid" is whose account the bases are from.
  const meta = { db: null, auth: null, since: 0, uid: null, stamps: new Map(), bases: new Map(), sent: new Map() };
  const read = new Set(); // keys this page has read or written: a remote change to one means reloading
  // For keys that a pull has changed under a running app: the value the app last knew. Until the page
  // reloads, what it saves comes from there, so it is joined to what has arrived instead of covering it.
  const behind = new Map();
  const account = { state: "off", error: "", lastSync: 0 };
  let started = false;
  const DOCS = "https://firestore.googleapis.com/v1/projects/" + FIREBASE.projectId + "/databases/(default)/documents";
  const NAME = "projects/" + FIREBASE.projectId + "/databases/(default)/documents";
  const MAX = 1000000; // bytes; Firestore caps a document at 1 MiB

  async function loadMeta() {
    const r = indexedDB.open(DB_NAME + "-sync", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("meta");
    meta.db = await req(r);
    const s = meta.db.transaction("meta", "readonly").objectStore("meta");
    let known = "";
    const [keys, vals] = await Promise.all([req(s.getAllKeys()), req(s.getAll())]);
    keys.forEach((k, i) => {
      if (k === "auth") meta.auth = vals[i];
      else if (k === "since") meta.since = vals[i];
      else if (k === "uid") meta.uid = vals[i];
      else if (k === "keys") known = vals[i];
      else if (k.startsWith("t:")) meta.stamps.set(k.slice(2), vals[i]);
      else if (k.startsWith("b:")) meta.bases.set(k.slice(2), vals[i]);
      else if (k.startsWith("p:")) meta.sent.set(k.slice(2), vals[i]);
    });
    if (meta.auth) await ownBases(meta.auth.uid);
    // An app has started to sync since the last visit: look at everything again, or what is already
    // here and what another device sent before would be passed over.
    if (known !== KEYS) meta.since = 0;
  }

  const valueOf = (k) => (cache.has(k) ? String(cache.get(k)) : null);

  // Bases are worth something only for the account they come from.
  async function ownBases(uid) {
    if (meta.uid === uid) return;
    const puts = [["uid", uid], ["since", undefined]];
    for (const [name, map] of [["b:", meta.bases], ["p:", meta.sent]]) {
      map.forEach((_, k) => puts.push([name + k, undefined]));
      map.clear();
    }
    // Synced before there were bases: what had nothing left to send is what Firestore had.
    if (!meta.uid && meta.since) meta.stamps.forEach((m, k) => {
      if (m.d || !SYNCED.has(k)) return;
      const b = { t: m.t, v: valueOf(k) };
      meta.bases.set(k, b);
      puts.push(["b:" + k, b]);
    });
    meta.uid = uid;
    meta.since = 0;
    await metaPut(puts);
  }

  // entries: [key, value] pairs; an undefined value deletes the key.
  function metaPut(entries) {
    if (!entries.length) return Promise.resolve();
    return run(meta.db, "meta", "readwrite", (s) =>
      entries.forEach(([k, v]) => (v === undefined ? s.delete(k) : s.put(v, k))));
  }

  function setState(state, error) {
    account.state = state;
    account.error = error || "";
    window.dispatchEvent(new Event("kv-account"));
  }

  // Record local changes to these keys and schedule sending them.
  function touch(keys) {
    if (!meta.db) return;
    keys = keys.filter((k) => SYNCED.has(k));
    if (!keys.length) return;
    const now = Date.now();
    metaPut(keys.map((k) => {
      const m = { t: Math.max(now, ((meta.stamps.get(k) || {}).t || 0) + 1), d: 1 };
      meta.stamps.set(k, m);
      return ["t:" + k, m];
    })).catch(() => {});
    schedule();
  }

  // At most one sync a minute while the user keeps changing things; the end of a round (flush) and
  // leaving the page send whatever is still pending.
  let timer = 0;
  function schedule() {
    if (!meta.auth || timer) return;
    timer = setTimeout(() => { timer = 0; sync(false); }, 60000);
  }
  function flush() {
    if (!timer) return Promise.resolve();
    clearTimeout(timer);
    timer = 0;
    return sync(false);
  }

  // Firestore document ids can't contain "/" and a few other shapes; odd keys go hex-encoded.
  // The real key is also stored in the document, so the id is never decoded.
  function docId(k) {
    if (/^[\w.-]{1,400}$/.test(k) && !/^(\.\.?|__.*__)$/.test(k)) return k;
    return "~" + Array.from(new TextEncoder().encode(k), (b) => b.toString(16).padStart(2, "0")).join("");
  }

  // Firestore timestamps carry up to nanoseconds, which Date.parse doesn't promise to read.
  const ms = (ts) => Date.parse(ts.replace(/(\.\d{3})\d+/, "$1"));

  const GONE = ["TOKEN_EXPIRED", "USER_DISABLED", "USER_NOT_FOUND", "INVALID_REFRESH_TOKEN"];

  // A fresh ID token, from the stored refresh token. The Firebase SDK is only loaded to sign
  // in; after that the REST endpoints are enough.
  async function token() {
    const a = meta.auth;
    if (a.token && a.exp > Date.now() + 60000) return a.token;
    const r = await fetch("https://securetoken.googleapis.com/v1/token?key=" + FIREBASE.apiKey, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: "grant_type=refresh_token&refresh_token=" + encodeURIComponent(a.refresh),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      const code = (j.error && j.error.message) || "";
      if (GONE.some((c) => code.startsWith(c))) {
        await forget();
        throw new Error("Signed out (" + code + "). Sign in again.");
      }
      throw new Error("Could not refresh the session (" + (code || r.status) + ").");
    }
    Object.assign(a, { token: j.id_token, refresh: j.refresh_token, exp: Date.now() + Number(j.expires_in) * 1000 });
    await metaPut([["auth", a]]);
    return a.token;
  }

  async function api(url, body, keepalive) {
    const r = await fetch(url, {
      method: "POST",
      headers: { Authorization: "Bearer " + (await token()), "Content-Type": "application/json" },
      body: JSON.stringify(body),
      keepalive: !!keepalive,
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      const e = new Error("Firestore said " + r.status + ((j.error && ": " + j.error.message) || ""));
      e.status = r.status;
      throw e;
    }
    return j;
  }

  // Look for what changed in Firestore since the last pull (everything when full) and merge it.
  // First only which version of each key there is: the values, which can be 100 KB, come down
  // just for the versions this device doesn't have.
  async function pull(full) {
    const q = { select: { fields: [{ fieldPath: "k" }, { fieldPath: "t" }] }, from: [{ collectionId: "kv" }] };
    if (!full && meta.since) {
      // A minute of overlap covers writes stamped just before the last read; seeing a
      // version twice is harmless.
      q.where = { fieldFilter: { field: { fieldPath: "s" }, op: "GREATER_THAN",
        value: { timestampValue: new Date(meta.since - 60000).toISOString() } } };
    }
    const rows = await api(DOCS + "/users/" + meta.auth.uid + ":runQuery", { structuredQuery: q })
      // The rules refuse even reading: this account is not on the list of those who may sync.
      .catch((e) => { if (e.status === 403) e.denied = true; throw e; });
    const seen = new Set(), wanted = [], metas = [], puts = [], dels = [];
    let since = meta.since;
    rows.forEach((row) => {
      if (row.readTime) since = Math.max(since, ms(row.readTime));
      const f = row.document && row.document.fields;
      if (!f || !f.k || !SYNCED.has(f.k.stringValue)) return;
      const k = f.k.stringValue, base = meta.bases.get(k), u = row.document.updateTime;
      seen.add(k);
      if (!base || base.t !== Number(f.t && f.t.integerValue) || (base.u && base.u !== u)) wanted.push(k);
      else if (!base.u) { base.u = u; metas.push(["b:" + k, base]); }
    });
    const docs = wanted.length
      ? await api(DOCS + ":batchGet", { documents: wanted.map((k) => NAME + "/users/" + meta.auth.uid + "/kv/" + docId(k)) })
      : [];
    // No waiting from here to the writes below: the app may save something at any time.
    docs.forEach(({ found }) => {
      if (!found || !found.fields.k) return;
      const f = found.fields, k = f.k.stringValue;
      const t = Number(f.t && f.t.integerValue) || 0;
      const v = f.v && "stringValue" in f.v ? f.v.stringValue : null;
      const local = meta.stamps.get(k) || { t: 0, d: 0 }, mine = valueOf(k);
      const sent = meta.sent.get(k);
      const old = sent && sent.v === v ? sent : meta.bases.get(k);
      // With nothing of ours to send there is nothing to join. Without a base it may be progress that never went up.
      const out = old && !local.d ? v : merge(k, old ? old.v : null, mine, v, local.t >= t);
      if (out !== mine) {
        if (started && read.has(k) && !behind.has(k)) behind.set(k, mine);
        if (out === null) { cache.delete(k); dels.push(k); } else { cache.set(k, out); puts.push([k, out]); }
      }
      const base = { t, v, u: found.updateTime };
      const m = out === v ? { t, d: 0 } : { t: Math.max(Date.now(), t + 1, local.t), d: 1 };
      meta.bases.set(k, base);
      meta.sent.delete(k);
      meta.stamps.set(k, m);
      metas.push(["b:" + k, base], ["p:" + k, undefined], ["t:" + k, m]);
    });
    if (full) {
      // Whatever only this device has goes up.
      cache.forEach((v, k) => {
        if (seen.has(k) || !SYNCED.has(k)) return;
        const m = { ...(meta.stamps.get(k) || { t: Date.now() }), d: 1 };
        meta.stamps.set(k, m);
        meta.bases.delete(k);
        metas.push(["t:" + k, m], ["b:" + k, undefined]);
      });
    }
    await tx("readwrite", (s) => {
      puts.forEach(([k, v]) => s.put(v, k));
      dels.forEach((k) => s.delete(k));
    });
    meta.since = since;
    await metaPut(metas.concat([["since", since], ["keys", KEYS]]));
  }

  // Send the pending keys in one commit (a removed key goes up as v: null). Each goes on condition
  // that Firestore still has the version it was merged with; if not, all of it is refused.
  async function push(keepalive) {
    const sent = [], writes = [];
    meta.stamps.forEach((m, k) => {
      if (!m.d || !SYNCED.has(k)) return;
      const v = valueOf(k), base = meta.bases.get(k);
      if (v !== null && v.length * 3 > MAX && new Blob([v]).size > MAX) {
        console.warn("kv.js: " + k + " is over 1 MB and stays on this device only.");
        return;
      }
      sent.push([k, { t: m.t, v }]);
      writes.push({
        update: {
          name: NAME + "/users/" + meta.auth.uid + "/kv/" + docId(k),
          fields: {
            k: { stringValue: k },
            v: v === null ? { nullValue: null } : { stringValue: v },
            t: { integerValue: String(m.t) },
          },
        },
        updateTransforms: [{ fieldPath: "s", setToServerValue: "REQUEST_TIME" }],
        currentDocument: base && base.u ? { updateTime: base.u } : { exists: false },
      });
    });
    if (!writes.length) return;
    sent.forEach(([k, x]) => meta.sent.set(k, x));
    // Not waited for: when the page is closing there may be no time.
    metaPut(sent.map(([k, x]) => ["p:" + k, x])).catch(() => {});
    const { writeResults = [] } = await api(DOCS + ":commit", { writes }, keepalive);
    const done = [];
    sent.forEach(([k, x], i) => {
      const m = meta.stamps.get(k), old = meta.bases.get(k);
      if (old && old.t >= x.t) return; // a pull has seen it arrive already
      const base = { ...x, u: writeResults[i] && writeResults[i].updateTime };
      meta.bases.set(k, base);
      done.push(["b:" + k, base]);
      if (meta.sent.get(k) === x) { meta.sent.delete(k); done.push(["p:" + k, undefined]); }
      if (m && m.t === x.t) { m.d = 0; done.push(["t:" + k, m]); }
    });
    await metaPut(done);
  }

  // What Firestore answers when another device got there first: not that version any more (400),
  // it exists already (409), it doesn't any more (404), or older than what it has (403, the rules).
  const OVERTAKEN = [400, 403, 404, 409];

  async function syncOnce(full) {
    setState("syncing");
    try {
      await pull(full || !meta.since);
      for (let tries = 3; ; tries--) {
        try { await push(); break; } catch (e) {
          if (!OVERTAKEN.includes(e.status) || !tries) throw e;
          await pull(true); // joins the other's changes; then ours go again
        }
      }
      account.lastSync = Date.now();
      setState("ok");
      // The app already read the old value into memory: start it again on the merged data.
      if (started && behind.size) location.reload();
    } catch (e) {
      if (!meta.auth) return;
      setState(e && e.denied ? "denied" : navigator.onLine === false ? "offline" : "error",
        e && e.message ? e.message : String(e));
    }
  }

  // Pull, then push. One run at a time; a call during a run queues one more.
  let running = null, queued = false;
  let removing = false; // the account is being deleted: nothing goes up in the meantime
  function sync(full) {
    if (!meta.auth || removing) return Promise.resolve();
    if (running) { queued = true; return running; }
    running = (async () => {
      do { queued = false; await syncOnce(full); full = false; } while (queued && meta.auth);
      running = null;
    })();
    return running;
  }

  async function forget() {
    meta.auth = null;
    meta.since = 0;
    clearTimeout(timer);
    timer = 0;
    await metaPut([["auth", undefined], ["since", undefined]]);
    setState("signedout");
  }

  // The SDK only signs in, with nothing persisted on its side: the session it hands over
  // (uid, refresh token) is kept in the sync database and used from every site.
  let sdk = null, sdkLoading = null, auth = null;
  function loadSdk() {
    sdkLoading = sdkLoading || Promise.all([import(SDK + "firebase-app.js"), import(SDK + "firebase-auth.js")])
      .then(([F, A]) => {
        auth = A.initializeAuth(F.initializeApp(FIREBASE, "kv"), {
          persistence: A.inMemoryPersistence,
          popupRedirectResolver: A.browserPopupRedirectResolver,
        });
        sdk = A;
        return A;
      })
      .catch((e) => { sdkLoading = null; throw e; });
    return sdkLoading;
  }

  function signIn() {
    if (!meta.db) return Promise.reject(new Error(syncs() ? "This browser is blocking storage." : "Sync is not set up."));
    // Safari only opens the popup straight from a click, so this must not wait on anything
    // when the SDK is already loaded (KV.account.prepare()).
    if (!sdk) return loadSdk().then(signIn);
    return google().then(begin);
  }

  // Google's window, with the SDK already loaded; `email` is the account it suggests. Resolves to a session.
  async function google(email) {
    const provider = new sdk.GoogleAuthProvider();
    if (email) provider.setCustomParameters({ login_hint: email });
    const { user } = await sdk.signInWithPopup(auth, provider);
    const r = await user.getIdTokenResult();
    return { uid: user.uid, email: user.email || "", refresh: user.refreshToken, token: r.token, exp: Date.parse(r.expirationTime) };
  }

  async function begin(session) {
    meta.auth = session;
    meta.since = 0;
    await ownBases(session.uid);
    await metaPut([["auth", meta.auth], ["since", undefined]]);
    await sync(true);
  }

  // ---- Email and password ----
  // Plain REST, without the SDK. The session only begins once the address is verified: until then
  // the Firestore rules refuse the account, so nothing of it is kept here.
  async function identity(method, body) {
    const r = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:" + method + "?key=" + FIREBASE.apiKey, {
      method: "POST",
      // The language of the emails; Firebase has no Asturian.
      headers: { "Content-Type": "application/json", "X-Firebase-Locale": document.documentElement.lang === "en" ? "en" : "es" },
      body: JSON.stringify(body),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      const message = (j.error && j.error.message) || String(r.status);
      throw Object.assign(new Error(message), { code: message.split(" ")[0] }); // "WEAK_PASSWORD : Password should…"
    }
    return j;
  }

  async function withPassword(method, email, password) {
    const j = await identity(method, { email, password, returnSecureToken: true });
    return { uid: j.localId, email: j.email || email, refresh: j.refreshToken, token: j.idToken, exp: Date.now() + Number(j.expiresIn) * 1000 };
  }

  /** Resolves to null once signed in, or to { check, resend } if the address is still to be verified. */
  async function emailAccount(method, email, password) {
    if (!meta.db) throw new Error("This browser is blocking storage.");
    const session = await withPassword(method, email, password);
    const verified = async () => {
      const { users } = await identity("lookup", { idToken: session.token });
      return !!(users && users[0] && users[0].emailVerified);
    };
    if (method !== "signUp" && await verified()) { await begin(session); return null; }
    return {
      resend: () => identity("sendOobCode", { requestType: "VERIFY_EMAIL", idToken: session.token }),
      /** True, and signed in, if the address has been verified. */
      async check() {
        if (!await verified()) return false;
        // The token in hand still says it isn't, and the rules go by the token: get another.
        await begin({ ...session, token: "", exp: 0 });
        return true;
      },
    };
  }

  const failure = (code) => Object.assign(new Error(code), { code });

  // `clear`: what the account keeps a copy of goes from this browser too, for a computer that others use.
  // Not unless all of it has gone up: then it fails with NOT_SYNCED, still signed in and with nothing deleted.
  async function signOut({ clear = false } = {}) {
    if (!meta.auth) return;
    await sync(false);
    if (clear && (!meta.auth || account.state !== "ok" || [...SYNCED].some((k) => (meta.stamps.get(k) || {}).d))) throw failure("NOT_SYNCED");
    await forget();
    if (clear) await clearSynced();
  }

  // Deletes the synced keys here, and only here: not a change to send.
  async function clearSynced() {
    const keys = [...SYNCED], puts = [];
    keys.forEach((k) => {
      cache.delete(k);
      behind.delete(k);
      [["t:", meta.stamps], ["b:", meta.bases], ["p:", meta.sent]].forEach(([name, map]) => { map.delete(k); puts.push([name + k, undefined]); });
    });
    await tx("readwrite", (s) => keys.forEach((k) => s.delete(k)));
    await metaPut(puts);
  }

  // ---- Deleting the account ----
  /** How its owner has to prove who they are first: "google" or "password". */
  async function proof() {
    const { users } = await identity("lookup", { idToken: await token() });
    const ways = ((users && users[0] && users[0].providerUserInfo) || []).map((p) => p.providerId);
    if (!ways.includes("google.com")) return "password";
    await loadSdk(); // now, so that the click can open the window
    return "google";
  }

  // Deletes what Firestore has of it and then the account. Signing in again is for whoever finds the
  // browser open, and because Firebase doesn't delete an account with an old session. It comes first:
  // if it fails, nothing has been touched. Without a password, with Google's window.
  async function remove({ password, clear = false }) {
    const { uid, email } = meta.auth;
    const session = await (password === undefined ? google(email) : withPassword("signInWithPassword", email, password));
    if (session.uid !== uid) throw failure("OTHER_ACCOUNT");
    removing = true;
    try {
      clearTimeout(timer);
      timer = 0;
      await running;
      meta.auth = session;
      await metaPut([["auth", session]]);
      const rows = await api(DOCS + "/users/" + uid + ":runQuery", { structuredQuery: { select: { fields: [{ fieldPath: "k" }] }, from: [{ collectionId: "kv" }] } });
      const writes = rows.filter((r) => r.document).map((r) => ({ delete: r.document.name }));
      if (writes.length) await api(DOCS + ":commit", { writes });
      await identity("delete", { idToken: session.token });
      await forget();
    } finally { removing = false; }
    if (clear) await clearSynced();
  }

  {
    document.addEventListener("visibilitychange", () => {
      if (!meta.auth || removing || !syncs()) return;
      if (document.visibilityState === "hidden") {
        clearTimeout(timer);
        timer = 0;
        // No time to refresh a token here; anything left goes up on the next visit.
        if (meta.auth.token && meta.auth.exp > Date.now() + 60000) push(true).catch(() => {});
      } else {
        sync(false);
      }
    });
    window.addEventListener("online", () => { if (syncs()) sync(false); });
  }

  const loaded = (async () => {
    try {
      db = await open();
      await loadAll();
    } catch (e) {
      // No IndexedDB (blocked, very old browser): run in memory for this visit.
      db = null;
    }
    try { await migrate(); } catch (e) { /* leave localStorage as it was */ }
  })();

  // Gets the data ready for the app at the current address. One promise per visit to an app.
  let entered = null, enteredAt = null;
  function enter() {
    if (enteredAt === location.pathname) return entered;
    enteredAt = location.pathname;
    return (entered = prepare());
  }
  async function prepare() {
    started = false;
    read.clear();
    behind.clear();
    await loaded;
    if (!syncs()) setState("off");
    else if (db) {
      if (!meta.db) { try { await loadMeta(); } catch (e) { meta.db = null; } }
      if (meta.db) setState(meta.auth ? "ok" : "signedout");
      // Start the app on merged data, but don't keep it waiting on a slow network: a pull
      // that finishes later reloads the page if it changed anything the app read.
      if (meta.auth) await Promise.race([sync(false), new Promise((r) => setTimeout(r, 5000))]);
    }
    started = true;
  }
  // Leaving an app without unloading the page: what was waiting its turn goes up now.
  function leave() {
    enteredAt = null;
    flush();
  }

  // Ask the browser not to evict the database under storage pressure (and, in Safari,
  // after 7 days without a visit). Firefox asks the user once; Chrome and Safari decide
  // on their own, mostly based on whether the site is installed or bookmarked.
  const persisted = loaded.then(async () => {
    if (!db || !navigator.storage || !navigator.storage.persist) return false;
    try {
      return (await navigator.storage.persisted()) || (await navigator.storage.persist());
    } catch (e) {
      return false;
    }
  });

  return {
    enter,
    leave,
    // For the end of a round: what is waiting its turn to sync goes up now.
    flush,
    // false when IndexedDB is unavailable and data only lives for this visit
    get persistent() { return !!db; },
    // Resolves to true once the browser has agreed to keep the data
    persisted,
    getItem(k) {
      read.add(k);
      return cache.has(k) ? String(cache.get(k)) : null;
    },
    setItem(k, v) {
      v = String(v);
      read.add(k);
      if (behind.has(k)) {
        const known = behind.get(k);
        behind.set(k, v);
        v = merge(k, known, v, valueOf(k), true);
      }
      const same = cache.get(k) === v;
      cache.set(k, v);
      tx("readwrite", (s) => s.put(v, k)).catch(() => {});
      if (!same) touch([k]);
    },
    removeItem(k) {
      if (behind.has(k)) behind.set(k, null);
      const had = cache.delete(k);
      tx("readwrite", (s) => s.delete(k)).catch(() => {});
      if (had) touch([k]);
    },
    // Whole-database snapshot, for backups.
    all() {
      return Object.fromEntries(cache);
    },
    // Replace the whole database with a snapshot. Resolves once it is written.
    async replaceAll(data) {
      const keys = new Set([...cache.keys(), ...Object.keys(data)]);
      await tx("readwrite", (s) => {
        s.clear();
        Object.keys(data).forEach((k) => s.put(String(data[k]), k));
      });
      cache.clear();
      behind.clear();
      Object.keys(data).forEach((k) => cache.set(k, String(data[k])));
      touch([...keys]);
    },
    // Sign-in and Firestore sync. state: "off" (not set up or no storage),
    // "signedout", "syncing", "ok", "offline", "denied" (signed in, but the Firestore rules
    // don't let this account sync, so everything stays on this device) or "error" (see
    // error). Every change fires a "kv-account" event on window.
    account: {
      get state() { return account.state; },
      get error() { return account.error; },
      get email() { return meta.auth ? meta.auth.email : ""; },
      // ms timestamp of the last successful sync on this page, 0 if none yet
      get lastSync() { return account.lastSync; },
      // Load the sign-in code ahead of the click, so the popup isn't blocked.
      prepare() { if (meta.db && !meta.auth) loadSdk().catch(() => {}); },
      signIn,
      emailSignIn: (email, password) => emailAccount("signInWithPassword", email, password),
      emailSignUp: (email, password) => emailAccount("signUp", email, password),
      // Resolves the same whether or not there is such an account: who has one is nobody's business.
      resetPassword: (email) => identity("sendOobCode", { requestType: "PASSWORD_RESET", email })
        .catch((e) => { if (e.code !== "EMAIL_NOT_FOUND") throw e; }),
      signOut,
      proof,
      remove,
      sync: () => sync(false),
    },
  };
}

// An app that the music session has opened in a frame uses the session's data: two copies syncing at
// once would write old values over each other's new ones. It comes loaded, and leaving is up to the session.
function guestKV() {
  const kv = window.frameElement?.host?.kv;
  return kv && Object.assign(Object.create(kv), { leave() {} });
}

/** Null while the pages are being prerendered: only use it from code that runs in the browser. */
export const KV = /** @type {ReturnType<typeof createKV>} */ (browser ? guestKV() ?? createKV() : null);
export default KV;
