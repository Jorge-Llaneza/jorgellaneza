import fs from 'node:fs';
import { world } from './world.js';
import { NOW } from './apps.js';
import { writtenIn } from '../src/lib/lang.js';

export const OLD = 'http://localhost:4801', NEW = 'http://localhost:' + (process.env.PORT || 4802);

/** Opens the same page in both sites, each in its own browser profile, in the same world. */
export async function openBoth(browser, path, { seed = 1, data = null, now = NOW, mic = false, skip = [], was = [], ...ctx } = {}) {
	return Promise.all([OLD, NEW].map(async (base) => {
		const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'no-preference', ...ctx });
		await context.route((u) => u.origin !== base, (r) => (r.request().url().includes('three.js/r128') ? r.fulfill({ path: 'node_modules/three/build/three.min.js', contentType: 'text/javascript' }) : r.abort()));
		// `was`: small inconsistencies of the old scripts that the new site no longer has ([before, after]).
		// They go into script.js, or into the page itself when the old site had it all in one file.
		const own = fs.existsSync('tests/.legacy' + path + 'script.js');
		if (base === OLD && was.length) await context.route(OLD + path + (own ? 'script.js' : ''), async (r) => {
			let body = (await (await r.fetch()).text()).replaceAll('\r\n', '\n');
			for (const [from, to] of was) { if (!body.includes(from)) throw new Error('not in the old script: ' + from); body = body.replace(from, to); }
			await r.fulfill({ body, contentType: own ? 'text/javascript' : 'text/html; charset=utf-8' });
		});
		await context.addInitScript(world, { now, seed, data, mic, skip });
		if (base === NEW) {
			// The old site had each page in one language.
			await context.addCookies([{ name: 'lang', value: writtenIn(path.replace(/(.)\/$/, '$1')), url: NEW }]);
		}
		const page = await context.newPage();
		page.setDefaultTimeout(60_000);
		await page.goto(base + path);
		return page;
	}));
}

/** The old page is ready when nothing changes any more; the new one, when it matches it. */
export async function settle([a, b]) {
	const quiet = (p) => p.evaluate(async () => {
		let last = '', same = 0;
		for (let i = 0; i < 200 && same < 6; i++) { await window.__w.tick(0); await window.__w.sleep(20); const d = window.__w.digest() + window.__w.listeners; same = d === last && document.readyState === 'complete' ? same + 1 : 0; last = d; }
	});
	await Promise.all([quiet(a), quiet(b)]);
	const now = () => step([a, b], () => { window.__w.tick(0); return { d: window.__w.digest(), up: !!document.getElementById('svelte-announcer') }; });
	for (let i = 0; i < 100; i++) {
		const [x, y] = await now();
		if (x.d === y.d && y.up) return; // SvelteKit adds its announcer once the page is alive
		await new Promise((r) => setTimeout(r, 50));
	}
}

export const step = (pages, fn, arg) => Promise.all(pages.map((p) => p.evaluate(fn, arg)));

/** First difference between two lists of lines, with some context. */
export function firstDiff(a, b) {
	const n = Math.max(a.length, b.length);
	for (let i = 0; i < n; i++) if (a[i] !== b[i]) return `line ${i}\n  before: ${a.slice(Math.max(0, i - 4), i).join('').slice(-300)}\n  old: ${a.slice(i, i + 4).join('').slice(0, 500)}\n  new: ${b.slice(i, i + 4).join('').slice(0, 500)}`;
	return null;
}
export function compareStates(x, y) {
	const d = [['page', x.dom, y.dom], ['trace', x.log, y.log], ['saved data', [x.puts], [y.puts]], ['errors', x.errors, y.errors]];
	return d.map(([k, p, q]) => [k, firstDiff(p, q)]).filter(([, v]) => v).map(([k, v]) => k + ': ' + v).join('\n');
}
