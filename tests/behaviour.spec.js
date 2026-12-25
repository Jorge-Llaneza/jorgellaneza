// Plays both sites at random with the same seed and compares, after every step, the whole page
// (text, attributes, focus, form values), what it saves, the sounds and voices it asks for, its
// timers and its errors.
import { test, expect } from '@playwright/test';
import { APPS, NOW } from './apps.js';
import { drive } from './driver.js';
import { openBoth, settle, compareStates, firstDiff, step } from './util.js';

const SEEDS = +(process.env.SEEDS || 2);

async function play(pages, cfg, seed) {
	const { dict = {}, prompt, option, ticks, kind, net } = cfg;
	const steps = Math.ceil(cfg.steps * (process.env.STEPS || 1));
	const arg = { seed, steps, dict, prompt, option, ticks, kind, net };
	const [a, b] = await step(pages, drive, arg);
	const bad = a.out.findIndex((s, i) => s.d !== b.out[i].d);
	return { bad, digests: bad < 0 ? '' : a.out[bad].d + ' / ' + b.out[bad].d, what: a.out[bad]?.what, arg, n: new Set(a.out.map((s) => s.d)).size };
}

for (const [path, cfg] of Object.entries(APPS)) {
	if (cfg.moved || cfg.changed) continue; // compared in pages.spec.js: they leave as soon as they load
	const saves = cfg.saves ?? [null];
	for (const [i, data] of saves.entries()) for (let seed = 1; seed <= (cfg.still ? 1 : SEEDS); seed++) {
		test(`${path} data ${i} seed ${seed}`, async ({ browser }) => {
			const opts = { seed: seed * 100 + i, data, mic: cfg.mic, skip: cfg.skip, was: cfg.was };
			let pages = await openBoth(browser, path, opts);
			await settle(pages);
			const [x, y] = await step(pages, () => window.__w.state());
			expect(compareStates(x, y), 'at start').toBe('');
			if (cfg.still) return;
			const rounds = cfg.next ? 2 : 1;
			let saved = data;
			for (let r = 0; r < rounds; r++) {
				if (r) {
					// Three days later, with what the first round saved.
					[saved] = await step(pages, () => window.__w.puts);
					await Promise.all(pages.map((p) => p.context().close()));
					pages = await openBoth(browser, path, { ...opts, data: saved, now: NOW + 3 * 864e5 });
					await settle(pages);
				}
				const res = await play(pages, cfg, seed * 1000 + i * 10 + r);
				if (res.bad >= 0) {
					const [la, lb] = await step(pages, () => window.__w.log);
					// Same game again up to the step that differs, to say what differs.
					await Promise.all(pages.map((p) => p.context().close()));
					pages = await openBoth(browser, path, { ...opts, data: saved, now: NOW + r * 3 * 864e5 });
					await settle(pages);
					const [p, q] = await step(pages, drive, { ...res.arg, stopAt: res.bad });
					expect(compareStates(p.state, q.state) || 'differs only the first time: ' + res.digests + ' ' + firstDiff(la, lb), `round ${r}, step ${res.bad}: ${res.what}`).toBe('');
				}
				test.info().annotations.push({ type: 'states', description: String(res.n) });
			}
			await Promise.all(pages.map((p) => p.context().close()));
		});
	}
}
