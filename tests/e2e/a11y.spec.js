// Automatic accessibility checks (WCAG 2 A and AA), in the first screen of every page.
import AxeBuilder from '@axe-core/playwright';
import { expect, open, PAGES, test } from './site.js';

/** "rule: element", without what tells one row of a list from the next. */
const name = (rule, target) => `${rule}: ${target.join(' ').split(' > ').at(-1).replace(/:nth-child\(\d+\)|\[[^\]]*\]/g, '')}`;

/** What was already there when these tests were written. Take a line out once it's fixed; don't add new ones. */
const STUDY = ['color-contrast: b'], TILES = ['color-contrast: .tile-tr', 'label-content-name-mismatch: .tile.fresh', 'label-content-name-mismatch: button'];
const KNOWN = {
	'/': ['color-contrast: #sync-in', 'color-contrast: p'],
	'/aleman/': ['color-contrast: a'],
	'/aleman/konjugation/': ['color-contrast: .eyebrow', 'color-contrast: .fam-pattern', 'color-contrast: span'],
	'/aleman/verbos/': TILES,
	'/aleman/worts/': ['color-contrast: .go-sub', ...TILES],
	'/aleman/sustantivos/': ['color-contrast: .tile-art', 'label-content-name-mismatch: .long.tile.fresh', ...TILES],
	'/com/': STUDY, '/cpm2/': STUDY, '/cpmfinal/': STUDY,
	'/dniletter/': ['color-contrast: .r'],
	'/mpproductions/': ['color-contrast: .eyebrow', 'color-contrast: p', 'label: .hidden-field'],
	'/music/escalas/': ['color-contrast: kbd'],
	'/music/notes/': ['color-contrast: .locked.nm', 'color-contrast: span'],
	'/music/session/': ['color-contrast: kbd', 'select-name: select']
};

for (const path of PAGES) test('accessibility of ' + path, async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await open(page, path);
	await page.waitForTimeout(500);
	const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
	const found = [...new Set(violations.flatMap((v) => v.nodes.map((n) => name(v.id, n.target))))].sort();
	expect(found.filter((x) => !KNOWN[path]?.includes(x))).toEqual([]);
});
