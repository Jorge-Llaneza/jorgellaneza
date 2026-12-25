// What each page declares and how it looks: <head>, <html lang>, the static files next to it, and
// the computed style and position of every element, in light and dark, on a phone and a desktop.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import { APPS } from './apps.js';
import { drive } from './driver.js';
import { openBoth, settle, step, OLD, NEW } from './util.js';

/** Tags of the raw HTML, in no particular order. */
const head = (page, url) => {
	const html = page.replace(/\d+ (verbos|sustantivos|palabras)/g, 'N $1'); // the lists keep growing
	const attrs = (t) => Object.fromEntries([...t.matchAll(/([\w:-]+)="([^"]*)"/g)].map((m) => [m[1], m[2].replace(/&(#39|apos|rsquo|amp|quot);/g, (_, e) => ({ '#39': "'", apos: "'", rsquo: '’', amp: '&', quot: '"' })[e])]));
	const h = html.match(/<head[\s\S]*?<\/head>/)[0];
	const title = h.match(/<title>([\s\S]*?)<\/title>/)[1].replace('&rsquo;', '’').replace('&amp;', '&');
	const tags = [...h.matchAll(/<(meta|link)\b[^>]*>/g)].map((m) => ({ tag: m[1], ...attrs(m[0]) }))
		.filter((t) => !/preload$/.test(t.rel) && !(t.rel === 'stylesheet' && !t.href.startsWith('https:')) && !t.charset)
		.map((t) => { if (/^(icon|manifest|apple-touch-icon)$/.test(t.rel)) t.href = new URL(t.href, url).pathname; return JSON.stringify(Object.fromEntries(Object.entries(t).filter(([k, v]) => v !== '' && k !== 'crossorigin').sort())); });
	return { title, lang: html.match(/<html[^>]*lang="(\w+)"/)[1], charset: /charset="utf-8"/i.test(h), tags: tags.sort() };
};

test('head, language and icons of every page', async ({ request }) => {
	for (const p of Object.keys(APPS).filter((k) => !APPS[k].changed)) {
		const [a, b] = await Promise.all([OLD, NEW].map(async (base) => head(await (await request.get(base + p)).text(), base + p)));
		expect(b, p).toEqual(a);
	}
});

test('pages that moved still send visitors on', async ({ request }) => {
	const body = async (u) => (await (await request.get(u)).text()).match(/<body[\s\S]*<\/body>/)[0].replace(/<!--.*?-->|<script[\s\S]*?<\/script>/g, '').replace(/<\/?(body|div)[^>]*>/g, '').replace(/\s+/g, ' ').trim();
	const css = async (u) => (await (await request.get(u)).text()).match(/<style>(.*?)<\/style>/)[1];
	for (const p of Object.keys(APPS).filter((k) => APPS[k].moved)) {
		expect(await body(NEW + p), p).toBe(await body(OLD + p));
		expect(await css(NEW + p), p).toBe(await css(OLD + p));
	}
});

test('an address that does not exist gets the 404 page, at any depth', async ({ page }) => {
	for (const [lang, heading] of [['en', 'Dead Air'], ['es', 'Silencio en antena']]) {
		await page.context().addCookies([{ name: 'lang', value: lang, url: NEW }]);
		expect((await page.goto(NEW + '/music/nope/deeper')).status()).toBe(404);
		await expect(page.locator('h1:visible')).toHaveText(heading);
		await expect(page.locator('p:visible')).toHaveCount(1);
		await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(43, 43, 43)');
	}
});

test('files served as they are, teaching/ included, are the same bytes', () => {
	const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
	const old = 'tests/.legacy';
	const files = walk(old).map((f) => path.relative(old, f)).filter((f) => /^teaching/.test(f) || /\.(svg|png|jpg|webmanifest)$|^CNAME$/.test(f));
	expect(files.length).toBeGreaterThan(80);
	const lf = (f) => { const b = fs.readFileSync(f); return /\.(png|jpg|gif|woff2?|mp3|pdf|ico)$/.test(f) ? b.toString('latin1') : b.toString('utf8').replace(/\r\n/g, '\n'); };
	for (const f of files) expect(lf(path.join('build', f)) === lf(path.join(old, f)), f).toBe(true);
});

/** Computed style and box of every element, pseudo-elements included. With `state`, as if every element were hovered, focused and pressed at once. */
const styles = ({ state, only }) => {
	if (state) {
		// Rewrites the rules in place, so that they keep their order.
		const inPlace = (owner) => { for (let i = 0; i < owner.cssRules.length; i++) { const r = owner.cssRules[i]; if (r.selectorText && /:(hover|focus|active)/.test(r.selectorText)) { const t = r.cssText.replace(/:(hover|focus-visible|focus-within|focus|active)(?![\w-])/g, ':not(.never-' + '$1)'); owner.deleteRule(i); owner.insertRule(t, i); } else if (r.cssRules && !r.selectorText) inPlace(r); } };
		for (const s of document.styleSheets) { try { inPlace(s); } catch (e) { /* fonts */ } }
	}
	const root = window.__w.root(), out = [];
	let props = null;
	const one = (el, name, pseudo) => {
		const c = getComputedStyle(el, pseudo);
		if (pseudo && (c.content === 'none' || c.content === 'normal')) return;
		// Logical properties repeat the physical ones, and custom ones are inherited: enough at the root.
		props ??= [...c].filter((k) => !/^(animation|transition|-webkit-locale)|-(inline|block)(-|$)|^(inline|block)-size/.test(k)).sort();
		// The size of the drawing inside a canvas depends on when the phone settles its viewport.
		const o = (name === 'html' ? props : props.filter((k) => !k.startsWith('--') && !(k === 'aspect-ratio' && el.tagName === 'CANVAS'))).map((k) => k + ':' + c.getPropertyValue(k)).join('\n').replaceAll(location.origin, '');
		if (only && !only.includes(out.length)) { out.push(null); return; }
		const r = pseudo ? null : el.getBoundingClientRect();
		out.push([name + (pseudo || ''), only ? o : window.__w.hash(o), r && [r.x, r.y + scrollY, r.width, r.height].map((v) => Math.round(v * 20) / 20).join(' ')]);
	};
	const visit = (el, name) => {
		if (/^(SCRIPT|STYLE|TEMPLATE)$/.test(el.tagName) || el.id === 'svelte-announcer') return;
		if (!el.checkVisibility()) return;
		one(el, name); one(el, name, '::before'); one(el, name, '::after'); one(el, name, '::placeholder'); one(el, name, '::marker');
		let i = 0;
		for (const c of [...el.children].slice(0, 60)) visit(c, name + ' > ' + c.tagName.toLowerCase() + (c.id ? '#' + c.id : '') + (typeof c.className === 'string' && c.className ? '.' + c.className : '') + '[' + i++ + ']');
	};
	one(document.documentElement, 'html'); one(document.body, 'body');
	let i = 0;
	const top = root === document.body ? [...root.children] : [...root.children, ...[...document.body.children].filter((c) => c !== root)];
	for (const c of top.filter((e) => !/^(SCRIPT|STYLE)$/.test(e.tagName) && e.id !== 'svelte-announcer')) visit(c, c.tagName.toLowerCase() + (c.id ? '#' + c.id : '') + '[' + i++ + ']');
	return out;
};
/** Lists what differs; empty if nothing does. */
async function compareStyles(pages, state) {
	await step(pages, () => { document.documentElement.scrollTop = 0; }); // the clock's page only notes down scrollTo
	const [a, b] = await step(pages, styles, { state });
	if (a.length !== b.length) return `elements: ${a.length} / ${b.length}`;
	let bad = a.keys().filter((i) => a[i].slice(1).join() !== b[i].slice(1).join()).toArray();
	if (!bad.length) return '';
	const [x, y] = await step(pages, styles, { state: false, only: bad });
	// Text cut into other pieces measures 1/64 px more or less, which moves what comes after it.
	const parts = (e) => e.slice(1).join('\n').split(/(-?\d+(?:\.\d+)?)/);
	const close = (p, q) => p.length === q.length && p.every((v, k) => v === q[k] || (k % 2 && Math.abs(v - q[k]) < 0.11));
	bad = bad.filter((i) => !x[i] || !y[i] || !close(parts(x[i]), parts(y[i]))).slice(0, 6);
	return bad.map((i) => {
		if (!x[i] || !y[i]) return a[i][0] + ' / ' + b[i][0];
		const p = x[i][1].split('\n'), q = y[i][1].split('\n');
		return x[i][0].slice(-120) + ' => ' + (p.filter((v, k) => v !== q[k]).slice(0, 4).map((v) => v + ' / ' + q.find((w) => w.startsWith(v.split(':')[0] + ':'))).join(' | ') || `box ${x[i][2]} / ${y[i][2]}`);
	}).join('\n');
}

/** Pictures and the like may still be loading: what counts is that both end up the same. */
const eventually = async (check) => {
	for (let i = 0; ; i++) try { return await check(); } catch (e) { if (i === 4) throw e; await new Promise((r) => setTimeout(r, 300)); }
};

const LOOKS = [
	{ name: 'desktop light', viewport: { width: 1280, height: 800 }, colorScheme: 'light' },
	{ name: 'phone dark', viewport: { width: 375, height: 740 }, colorScheme: 'dark', hasTouch: true, isMobile: true, reducedMotion: 'reduce' }
];
for (const [p, cfg] of Object.entries(APPS)) {
	if (cfg.moved || cfg.changed) continue;
	for (const { name, ...look } of LOOKS) {
		test(`look of ${p} ${name}`, async ({ browser }) => {
			const saves = cfg.saves ?? [null];
			const pages = await openBoth(browser, p, { seed: 5, data: saves.at(-1), mic: cfg.mic, skip: cfg.skip, was: cfg.was, ...look });
			await settle(pages);
			const stops = cfg.still ? 1 : 4;
			for (let i = 0; i < stops; i++) {
				if (i) await step(pages, drive, { seed: 40 + i, steps: 12, dict: cfg.dict ?? {}, prompt: cfg.prompt, option: cfg.option, ticks: cfg.ticks, kind: cfg.kind, net: cfg.net });
				await eventually(async () => expect(await compareStyles(pages, false), `after ${i * 12} steps`).toBe(''));
				// (0.03 lets through the 1-2 % that the GPU changes from run to run when it scales a photo; `noise`, the few pixels where it changes more: the same build differs from itself by 39.)
				if (i === 0 || i === stops - 1) await eventually(async () => {
					const shots = await Promise.all(pages.map((q, k) => q.screenshot({ animations: 'disabled', caret: 'hide', path: test.info().outputPath(['old', 'new'][k] + '.png') })));
					const [x, y] = shots.map((s) => PNG.sync.read(s));
					expect([y.width, y.height]).toEqual([x.width, x.height]);
					expect(pixelmatch(x.data, y.data, null, x.width, x.height, { threshold: 0.03, includeAA: true }), `pixels that differ after ${i * 12} steps`).toBeLessThanOrEqual(cfg.canvas ? 400 : cfg.noise ?? 20);
				});
			}
			expect(await compareStyles(pages, true), 'hovered, focused and pressed').toBe('');
			await Promise.all(pages.map((q) => q.context().close()));
		});
	}
}
