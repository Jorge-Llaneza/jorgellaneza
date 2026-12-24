// Runs in the page: plays at random, but the same way for the same seed, and returns a digest of
// everything observable after each step.
export async function drive({ seed, steps, stopAt, dict, prompt, option, ticks, kind, net }) {
	const W = window.__w, rnd = W.rng(seed), pick = (a) => a[Math.floor(rnd() * a.length)];
	const $ = (s) => document.querySelector(s);
	const seen = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
	const SEL = 'button, a[href], input, select, textarea, summary, [role="button"], [tabindex], label, canvas, .flash, [data-lane]';
	const fire = (el, type, C, init) => el.dispatchEvent(new C(type, { bubbles: true, cancelable: true, composed: true, ...init }));
	// Leaving a text field with something typed in it commits it (`change`), as when a person clicks elsewhere.
	let dirty = null;
	const commit = (next) => { const f = dirty; if (f && f !== next) { dirty = null; if (f.isConnected) fire(f, 'change', Event); } };
	const click = (el) => {
		commit(el);
		const r = el.getBoundingClientRect(), at = { clientX: r.left + r.width * 0.4, clientY: r.top + r.height * 0.5, button: 0, pointerId: 1, pointerType: 'mouse', isPrimary: true, detail: 1 };
		fire(el, 'pointerdown', PointerEvent, { ...at, buttons: 1 }); fire(el, 'mousedown', MouseEvent, at);
		if (!el.isConnected) return;
		if (el.matches('button, input, select, textarea, a, summary, [tabindex]')) el.focus({ preventScroll: true });
		fire(el, 'pointerup', PointerEvent, at); fire(el, 'mouseup', MouseEvent, at);
		if (el.isConnected) fire(el, 'click', MouseEvent, at);
	};
	const typed = (el, text) => { commit(el); el.focus(); el.value = text; dirty = el; fire(el, 'input', InputEvent, {}); };
	const press = (key) => {
		const el = document.activeElement || document.body;
		const code = key === ' ' ? 'Space' : /^[a-z]$/i.test(key) ? 'Key' + key.toUpperCase() : /^\d$/.test(key) ? 'Digit' + key : key;
		const ok = fire(el, 'keydown', KeyboardEvent, { key, code });
		if (ok && el.isConnected) {
			if (key === 'Enter' && el.matches('input') && el.form) el.form.requestSubmit();
			else if ((key === 'Enter' || key === ' ') && el.matches('button, summary, a[href^="#"]')) fire(el, 'click', MouseEvent, { detail: 0 });
			else if (key.length === 1 && el.matches('input:not([type]), input[type="text"]')) { commit(el); el.value += key; dirty = el; fire(el, 'input', InputEvent, {}); }
		}
		fire(document.activeElement || document.body, 'keyup', KeyboardEvent, { key, code });
	};
	const field = () => [...document.querySelectorAll('input[type="text"], input:not([type]), textarea')].filter((e) => !e.disabled && seen(e))[0];
	const right = () => { const p = prompt && [...document.querySelectorAll(prompt)].find(seen); return p ? dict[p.textContent.trim()] : null; };
	const KEYS = ['Enter', 'Enter', 'Escape', ' ', 'ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Backspace', 'Tab', '1', '2', '3', '4', '5', '6', '9', 'q', 'w', 'e', 'a', 's', 'd', 'f', 'j', 'k', 't', 'z', 'm', 'n', 'r', 'p', 'v', 'g', 'h', 'x', 'c', '+', '-'];
	const out = [];
	for (let i = 0; i < steps; i++) {
		const roll = rnd(), ans = right();
		let what = '', clicked = null;
		if (kind === 'mic') W.hz = rnd() < 0.15 ? 0 : 110 * Math.pow(2, Math.floor(rnd() * 25) / 12 + (rnd() - 0.5) / 12);
		if (kind === 'midi' && roll < 0.45) {
			const n = 48 + Math.floor(rnd() * 30), v = 40 + Math.floor(rnd() * 60); what = 'midi ' + n;
			W.midi(0x90, n, v); await W.tick(60 + Math.floor(rnd() * 300)); W.midi(0x80, n, 0);
		} else if (ans && roll < 0.72) {
			// Know the answer: type it, or pick it if there are options on screen.
			const f = field(), good = rnd() < 0.8;
			const opt = option && [...document.querySelectorAll(option)].filter((e) => seen(e) && !e.disabled);
			if (opt && opt.length) { const el = (good && opt.find((o) => ans.some((a) => o.textContent.includes(a)))) || pick(opt); clicked = el; what = 'option ' + el.textContent; click(el); }
			else if (f) { const t = good ? pick(ans) : pick(ans).slice(1) + 'x'; what = 'answer ' + t; typed(f, t); press('Enter'); }
			else if (kind === 'letter') { what = 'letter ' + ans[0]; press(good ? ans[0].toLowerCase() : 'k'); }
		} else if (roll < 0.86) {
			const all = [...document.body.querySelectorAll(SEL)].filter((e) => !e.disabled && seen(e) && !/Google/.test(e.textContent) && !(e.tagName === 'A' && !(e.getAttribute('href') || '').startsWith('#')) && !e.closest('a[href]:not([href^="#"])'));
			if (all.length) {
				const el = (clicked = pick(all));
				what = 'click ' + el.tagName + '#' + el.id + '.' + el.className + ' ' + el.textContent.trim().slice(0, 30);
				if (el.tagName === 'SELECT') { commit(el); el.selectedIndex = Math.floor(rnd() * el.options.length); fire(el, 'input', Event); fire(el, 'change', Event); }
				else if (el.type === 'range' || el.type === 'number') { commit(el); el.focus({ preventScroll: true }); const lo = +el.min || 0, hi = +el.max || 100; el.value = String(lo + Math.round((hi - lo) * rnd())); fire(el, 'input', InputEvent, {}); fire(el, 'change', Event); }
				else if (el.type === 'date') { el.value = '2026-12-' + String(1 + Math.floor(rnd() * 28)).padStart(2, '0'); fire(el, 'change', Event); }
				else if (el.type === 'file' || el.id === 'data-load') what = 'skip file';
				else if (el.matches('input[type="text"], input:not([type]), textarea')) typed(el, pick(['a', 'der Tisch', '3', 'q 1', 'haben', '']));
				else click(el);
				// Repeating a link to the same #hash: the browser drops the focus, SvelteKit's router keeps it.
				if (el.tagName === 'A') el.blur();
			}
		} else if (roll < 0.97) { const k = pick(KEYS); what = 'key ' + k; press(k); }
		else { what = 'answer no/yes'; W.yes = !W.yes; }
		await W.breathe();
		const ms = pick(ticks || [0, 0, 16, 120, 450, 900, 1700, 5000]);
		await W.tick(ms);
		await W.left; await W.sleep(net || 0); await W.breathe();
		// The browser takes the focus off what stops being visible, but only when it next paints.
		const f = document.activeElement;
		if (f && f !== document.body && (f.disabled || !f.getClientRects().length)) f.blur();
		// The old site drew many things again on every click, losing the focus; now what was clicked keeps it.
		if (clicked?.contains(document.activeElement) && !document.activeElement.matches('input:not([type]), input[type="text"], textarea')) document.activeElement.blur();
		// The same when the screen was made again meanwhile and its heading, which was clicked, has taken the focus.
		if (clicked && !clicked.isConnected && document.activeElement.className && document.activeElement.className === clicked.className) document.activeElement.blur();
		out.push({ d: W.digest(), what: what + ' +' + ms });
		if (stopAt === i) return { out, state: W.state() };
	}
	commit(); // nothing typed is left half way for the next run
	return { out, state: null };
}
