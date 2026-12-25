// Runs in the page before anything else, in both sites. It replaces everything that isn't
// deterministic (random numbers, clock, timers, audio, voices, MIDI, microphone) with a version
// that only depends on the seed and on what the test does, and keeps a trace of what the page
// asks of it. Two pages that behave the same leave the same trace.
export function world({ now, seed, data, mic, skip }) {
	const real = { setTimeout: window.setTimeout.bind(window), raf: window.requestAnimationFrame.bind(window) };
	const rng = (a) => () => {
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
	const W = (window.__w = { log: [], errors: [], rng, now: 0, hz: 0, listeners: 0, yes: true, puts: {} });
	const log = (...a) => { if (W.log.length < 200000) W.log.push(a.join(' ')); };
	window.addEventListener('error', (e) => W.errors.push(e.message));
	window.addEventListener('unhandledrejection', (e) => W.errors.push('rejection: ' + (e.reason && e.reason.message)));
	const listen = EventTarget.prototype.addEventListener;
	EventTarget.prototype.addEventListener = function (type, fn, o) {
		W.listeners++;
		// CSS animations are switched off: they end after a fixed time of the fake clock.
		if (type === 'animationend' && fn) { add(() => fn.call(this, { target: this, currentTarget: this, type }), 700, 0, []); return; }
		return listen.call(this, type, fn, o);
	};
	const still = () => { const st = document.createElement('style'); st.textContent = '*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}'; document.head.append(st); };
	new MutationObserver((_, o) => { if (document.head) { o.disconnect(); still(); } }).observe(document, { childList: true, subtree: true });

	// ---- random and time ----
	Math.random = rng(seed);
	const RealDate = Date;
	const D = function (...a) {
		if (!new.target) return new RealDate(now + W.now).toString();
		return Reflect.construct(RealDate, a.length ? a : [now + Math.floor(W.now)], new.target);
	};
	Object.setPrototypeOf(D, RealDate);
	D.prototype = RealDate.prototype;
	D.prototype.constructor = D;
	D.now = () => now + Math.floor(W.now);
	window.Date = D;
	performance.now = () => W.now;
	let nextId = 1;
	const timers = new Map();
	const add = (fn, ms, every, args) => { const id = nextId++; timers.set(id, { id, fn, at: W.now + Math.max(0, +ms || 0), every, args }); return id; };
	window.setTimeout = (fn, ms, ...args) => add(fn, ms, 0, args);
	window.setInterval = (fn, ms, ...args) => add(fn, ms, Math.max(1, +ms || 1), args);
	window.clearTimeout = window.clearInterval = window.cancelAnimationFrame = (id) => { timers.delete(id); };
	window.requestAnimationFrame = (fn) => add(() => fn(W.now), 16 - (W.now % 16), 0, []);
	window.requestIdleCallback = (fn) => add(() => fn({ timeRemaining: () => 10, didTimeout: false }), 1, 0, []);
	W.breathe = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });
	W.pending = () => [...timers.values()].map((t) => Math.round(t.at - W.now)).sort((a, b) => a - b).join(',');
	W.tick = async (ms) => {
		const end = W.now + ms;
		for (let guard = 0; guard < 20000; guard++) {
			let t = null;
			for (const x of timers.values()) if (x.at <= end && (!t || x.at < t.at || (x.at === t.at && x.id < t.id))) t = x;
			if (!t) break;
			W.now = Math.max(W.now, t.at);
			if (t.every) t.at += t.every; else timers.delete(t.id);
			try { t.fn(...t.args); } catch (e) { W.errors.push(e.message); }
			await W.breathe(); // a reactive page paints after the timer, not inside it
		}
		W.now = end;
		await W.breathe();
	};

	// Going back in the history happens later, whenever the browser gets to it: note it, so the test can wait.
	W.left = Promise.resolve();
	const back = history.back.bind(history);
	history.back = () => { W.left = new Promise((r) => { listen.call(window, 'popstate', () => real.setTimeout(r, 0), { once: true }); real.setTimeout(r, 3000); }); back(); };

	// ---- sound: an AudioContext that only takes notes ----
	const num = (v) => (typeof v === 'number' ? +v.toFixed(5) : typeof v === 'object' && v ? (v.__n || v.constructor.name) : typeof v === 'function' ? 'fn' : v);
	const param = (name) => {
		let value = 0;
		const p = { __n: name, get value() { return value; }, set value(v) { value = v; log(name, '=', num(v)); } };
		for (const m of ['setValueAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime', 'setTargetAtTime', 'cancelScheduledValues', 'cancelAndHoldAtTime', 'setValueCurveAtTime'])
			p[m] = (...a) => { log(name, m, a.map(num)); if (typeof a[0] === 'number' && !/^cancel/.test(m)) value = a[0]; return p; };
		return p;
	};
	const PARAMS = new Set(['gain', 'frequency', 'detune', 'Q', 'pan', 'delayTime', 'threshold', 'knee', 'ratio', 'attack', 'release', 'playbackRate', 'offset']);
	const node = (kind) => {
		const own = { __n: kind, fftSize: 2048, frequencyBinCount: 1024 };
		return new Proxy(own, {
			get(o, k) {
				if (k in o) return o[k];
				if (typeof k === 'symbol' || k === 'then') return undefined;
				if (PARAMS.has(k)) return (o[k] = param(kind + '.' + k));
				if (k === 'getFloatTimeDomainData') return (buf) => { const f = W.hz; for (let i = 0; i < buf.length; i++) { const t = W.now / 1000 + i / 48000; buf[i] = f ? 0.4 * Math.sin(2 * Math.PI * f * t) + 0.12 * Math.sin(4 * Math.PI * f * t) + 0.05 * Math.sin(6 * Math.PI * f * t) : 0; } };
				if (k === 'connect') return (to) => { log(kind, 'connect', num(to)); return to; };
				if (/^on/.test(k)) return null;
				return (...a) => { log(kind, k, a.map(num)); if (k === 'stop' && o.onended) add(() => o.onended && o.onended({ target: o }), Math.max(0, ((a[0] || 0) * 1000) - W.now), 0, []); };
			},
			set(o, k, v) { o[k] = v; log(kind, k, '=', num(v)); return true; }
		});
	};
	class FakeAudio extends EventTarget {
		constructor() { super(); this.state = 'running'; this.sampleRate = 48000; this.baseLatency = 0.01; this.outputLatency = 0.02; this.destination = node('out'); log('new AudioContext'); }
		get currentTime() { return W.now / 1000; }
		getOutputTimestamp() { return { contextTime: W.now / 1000, performanceTime: W.now }; }
		resume() { log('resume'); this.state = 'running'; return Promise.resolve(); }
		suspend() { log('suspend'); this.state = 'suspended'; return Promise.resolve(); }
		close() { log('close'); this.state = 'closed'; return Promise.resolve(); }
		createBuffer(ch, n, rate) { log('createBuffer', ch, n, rate); const d = Array.from({ length: ch }, () => new Float32Array(n)); return { __n: 'buffer', length: n, numberOfChannels: ch, sampleRate: rate, duration: n / rate, getChannelData: (i) => d[i], copyToChannel() {} }; }
	}
	for (const m of ['Oscillator', 'Gain', 'BiquadFilter', 'DynamicsCompressor', 'BufferSource', 'StereoPanner', 'Delay', 'Convolver', 'Analyser', 'WaveShaper', 'MediaStreamSource', 'ChannelMerger', 'ConstantSource', 'MediaStreamDestination'])
		FakeAudio.prototype['create' + m] = function (...a) { log('create' + m, a.map(num)); return node(m); };
	FakeAudio.prototype.createPeriodicWave = () => ({ __n: 'wave' });
	window.AudioContext = window.webkitAudioContext = FakeAudio;

	// ---- voices ----
	window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
	const voices = [['Mónica', 'es-ES'], ['Anna', 'de-DE'], ['Samantha', 'en-US']].map(([name, lang]) => ({ name, lang, voiceURI: name, localService: true, default: lang === 'es-ES' }));
	const synth = { speaking: false, pending: false, paused: false, getVoices: () => voices, cancel() { log('hush'); }, pause() {}, resume() {}, addEventListener() {}, removeEventListener() {}, onvoiceschanged: null,
		speak(u) { log('say', u.lang, u.rate, u.pitch, u.volume, u.voice && u.voice.name, u.text); add(() => { u.onstart && u.onstart({}); }, 10, 0, []); add(() => { u.onend && u.onend({}); }, 700, 0, []); } };
	Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });

	// ---- devices ----
	const def = (o, k, v) => Object.defineProperty(o, k, { value: v, configurable: true });
	const input = Object.assign(new EventTarget(), { id: 'in1', name: 'Piano', manufacturer: 'Test', type: 'input', state: 'connected', connection: 'open', onmidimessage: null, open: async () => input, close: async () => input });
	W.midi = (...bytes) => { const e = new Event('midimessage'); e.data = new Uint8Array(bytes); def(e, 'timeStamp', W.now); if (input.onmidimessage) input.onmidimessage(e); input.dispatchEvent(e); };
	def(navigator, 'requestMIDIAccess', async () => { log('midi?'); return Object.assign(new EventTarget(), { inputs: new Map([['in1', input]]), outputs: new Map(), onstatechange: null }); });
	const track = Object.assign(new EventTarget(), { kind: 'audio', label: 'Micro', readyState: 'live', stop() { log('track stop'); }, getSettings: () => ({ deviceId: 'mic1' }) });
	def(navigator, 'mediaDevices', Object.assign(new EventTarget(), {
		getUserMedia: async (c) => { log('mic?', JSON.stringify(c)); if (!mic) throw Object.assign(new Error('denied'), { name: 'NotAllowedError' }); return { __n: 'stream', active: true, getTracks: () => [track], getAudioTracks: () => [track] }; },
		enumerateDevices: async () => [{ kind: 'audioinput', deviceId: 'mic1', label: 'Micro', groupId: 'g' }, { kind: 'audioinput', deviceId: 'mic2', label: 'Diadema', groupId: 'h' }]
	}));
	def(navigator, 'wakeLock', { request: async () => { log('wakeLock'); return Object.assign(new EventTarget(), { released: false, release: async () => { log('wakeLock off'); } }); } });
	def(navigator, 'vibrate', (p) => { log('vibrate', p); return true; });
	def(navigator, 'storage', { persisted: async () => false, persist: async () => true });
	window.Notification = class { static permission = 'granted'; static async requestPermission() { log('notify?'); return 'granted'; } constructor(t, o) { log('notify', t, JSON.stringify(o)); } close() {} };
	window.confirm = (m) => { log('confirm', m); return W.yes; };
	window.alert = (m) => log('alert', m);
	window.open = (u) => { log('open', u); return null; };
	URL.createObjectURL = (b) => { log('blob', b.size); return 'blob:x'; };
	URL.revokeObjectURL = () => {};
	const into = Element.prototype.scrollIntoView;
	// SvelteKit's router uses it for a link to the #hash the page is already on, as the browser would.
	Element.prototype.scrollIntoView = function (o) { into.call(this, o); if ('#' + this.id !== location.hash) log('scrollIntoView', this.id || this.dataset.topic || this.className, JSON.stringify(o)); };
	Element.prototype.animate = function (k, o) { log('animate', this.className, JSON.stringify(o)); return { cancel() {}, finished: Promise.resolve(), onfinish: null }; };
	window.scrollTo = (...a) => log('scrollTo', JSON.stringify(a));

	// ---- saved data: start from `data`, and note every write ----
	const put = IDBObjectStore.prototype.put, del = IDBObjectStore.prototype.delete;
	IDBObjectStore.prototype.put = function (v, k) { if (this.name === 'kv' && !W.quiet) { W.puts[k] = v; log('save', k, v.length); } return put.apply(this, arguments); };
	IDBObjectStore.prototype.delete = function (k) { if (this.name === 'kv') { delete W.puts[k]; log('remove', k); } return del.apply(this, arguments); };
	if (data && !sessionStorage.__seeded) { sessionStorage.__seeded = 1; for (const k in data) localStorage.setItem(k, data[k]); }

	// CSS animations run on real time, not on ours: what goes away when one ends (the points that float up)
	// stays, so that both sites show the same however fast each of them runs.
	listen.call(window, 'animationend', (e) => e.stopImmediatePropagation(), true);

	// ---- what the page looks like now ----
	// What a visitor can perceive: hidden elements don't count (one site hides them, the other
	// doesn't create them), nor do names that only serve scripts and styles (ids, data-*, the order of
	// the classes, the classes that only start an animation). How it looks is compared in pages.spec.js.
	const ANIM = new Set(['bump', 'pop', 'press']);
	const attr = (a, n) => (a.name === 'style' ? n.style.cssText.split(/;\s*/).filter(Boolean).sort().join('; ') : a.name === 'class' ? [...n.classList].filter((c) => !ANIM.has(c)).sort().join(' ') : a.value);
	const STATE = new Set(['value', 'checked', 'selected', 'open']); // compared as the state of the control
	const VOID = new Set(['BR', 'IMG', 'INPUT', 'HR', 'LINK', 'META', 'SOURCE', 'WBR', 'COL']);
	let text = '';
	const flush = (out) => { const t = text.replace(/\s+/g, ' '); text = ''; if (t !== ' ' && t !== '') out.push(t); };
	const ser = (n, out) => {
		if (n.nodeType === 3) { text += n.data; return; }
		if (n.nodeType !== 1 && n.nodeType !== 11) return;
		let bare = false;
		if (n.nodeType === 1) {
			if (n.tagName === 'SCRIPT' || n.tagName === 'STYLE' || n.id === 'svelte-announcer') return;
			if (!n.checkVisibility()) return;
			flush(out);
			const at = [...n.attributes].filter((a) => !/^on/.test(a.name) && a.name !== 'id' && a.name !== 'hidden' && !STATE.has(a.name) && !skip.includes(a.name) && !a.name.startsWith('data-')).map((a) => a.name + '="' + attr(a, n) + '"').sort().filter((a) => a !== 'class=""' && a !== 'style=""');
			const st = [];
			if ('value' in n && /^(INPUT|SELECT|TEXTAREA)$/.test(n.tagName)) st.push('value:' + n.value);
			if (n.checked) st.push('checked');
			if (n.disabled) st.push('disabled');
			if (n.open) st.push('open');
			if (n === document.activeElement && n !== document.body && !n.disabled && n.getClientRects().length) st.push('FOCUS');
			// A <div> with nothing on it only groups; whether it changes the layout is seen in pages.spec.js.
			bare = n.tagName === 'DIV' && !at.length && !st.length;
			if (!bare) out.push('<' + n.tagName.toLowerCase() + (at.length ? ' ' + at.join(' ') : '') + (st.length ? ' {' + st.join(' ') + '}' : '') + '>');
			if (VOID.has(n.tagName)) return;
		}
		for (const c of (n.tagName === 'TEMPLATE' ? n.content : n).childNodes) ser(c, out);
		flush(out);
		if (n.nodeType === 1 && !bare) out.push('</' + n.tagName.toLowerCase() + '>');
	};
	// SvelteKit wraps the page in a div and adds a live region for its own router.
	W.root = () => document.querySelector('body > div[style="display: contents"]') || document.body;
	W.dom = () => {
		const out = [];
		out.push('html ' + [...document.documentElement.attributes].filter((a) => a.name !== 'data-lang' && !(a.name === 'style' && !a.value)).map((a) => a.name + '=' + a.value).sort().join(' '));
		out.push('body ' + document.body.className + ' ' + document.body.style.cssText, 'title ' + document.title, 'hash ' + location.hash);
		const root = W.root();
		for (const c of root.childNodes) ser(c, out);
		if (root !== document.body) for (const c of document.body.childNodes) if (c !== root) ser(c, out);
		return out;
	};
	W.hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h; };
	// The order of the keys in saved JSON means nothing to the apps.
	const sorted = (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v);
	W.saved = () => JSON.stringify(Object.fromEntries(Object.entries(W.puts).map(([k, v]) => { try { return [k, JSON.stringify(JSON.parse(v), sorted)]; } catch (e) { return [k, v]; } })), sorted);
	W.state = () => ({ dom: W.dom(), log: W.log.slice(), pending: W.pending(), puts: W.saved(), errors: W.errors.slice() });
	let seenLog = 0, logHash = 5381;
	W.digest = () => W.hash(W.dom().join('\n')) + ':' + (() => { for (; seenLog < W.log.length; seenLog++) logHash = (logHash * 33 ^ W.hash(W.log[seenLog])) >>> 0; return logHash; })() + ':' + W.hash(W.saved()) + ':' + W.errors.length;
	W.sleep = (ms) => new Promise((r) => real.setTimeout(r, ms));
}
