import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { esc } from '#lib/html.js';
import { median, mod, sd } from '#lib/math.js';
import { shuffled } from '#lib/random.js';
import { LETTERS } from '#lib/dni/dni.js';
import { randomGroups } from '../../src/routes/dni/groups.js';
import { SISTEMA_MAYOR } from '../../src/routes/sistemamayor/data.js';
import { QUICK_COUNT, TOTAL, Trainer } from '../../src/routes/sistemamayor/trainer.svelte.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test('DNI letters: 23 different ones, and known numbers get theirs', () => {
	expect(new Set(LETTERS).size).toBe(23);
	expect([12345678, 0, 99999999].map((n) => LETTERS[n % 23]).join('')).toBe('ZTR');
});
test('the eight digits of a DNI come in groups of one to three, none left out', () => {
	for (let i = 0; i < 300; i++) {
		const g = randomGroups();
		expect(g[0][0]).toBe(0); expect(g.at(-1)[1]).toBe(8);
		g.forEach(([a, b], k) => { expect(b - a).toBeGreaterThan(0); expect(b - a).toBeLessThan(4); if (k) expect(a).toBe(g[k - 1][1]); });
	}
});
test('Sistema Mayor: every number from 0 to 9 and from 00 to 99 has a word', () => {
	const words = Object.entries(SISTEMA_MAYOR);
	expect(words).toHaveLength(TOTAL);
	for (let n = 0; n < 100; n++) expect(SISTEMA_MAYOR[String(n).padStart(2, '0')], String(n)).toBeTruthy();
	for (const [n, w] of words) { expect(n).toMatch(/^\d{1,3}$/); expect(w).toBe(w.trim()); }
});
test('a round: accents do not matter, a mistake comes back and the time runs out', () => {
	const t = new Trainer();
	t.start('quick');
	const q = t.quiz, next = () => vi.advanceTimersByTime(1200);
	expect(q.total).toBe(QUICK_COUNT);
	const missed = q.current;
	q.answer = 'no es'; q.submit();
	expect(q.verdict.ok).toBe(false);
	expect(q.queue).toContain(missed);
	next();
	const slow = q.current;
	vi.advanceTimersByTime(5000); expect(q.verdict.text).toContain('Tiempo agotado'); next();
	expect(q.queue.concat([q.current])).toContain(slow);
	q.togglePause(); vi.advanceTimersByTime(60_000); expect(q.verdict).toBe(null); q.togglePause();
	for (let i = 0; i < 40 && t.screen === 'quiz'; i++) { q.answer = q.current[1].toUpperCase().normalize('NFD'); q.submit(); expect(q.verdict.ok).toBe(true); vi.advanceTimersByTime(460); }
	expect(t.screen).toBe('result');
	expect(t.result).toMatchObject({ right: QUICK_COUNT - 2, total: QUICK_COUNT, attempts: QUICK_COUNT + 2 });
	expect(vi.getTimerCount()).toBe(0);
});
test('shared helpers', () => {
	expect(esc(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
	expect([mod(-1, 12), median([3, 1, 2]), median([4, 1, 2, 3]), median([], null), sd([5]), sd([2, 4])]).toEqual([11, 2, 2.5, null, 0, 1]);
	const a = [1, 2, 3, 4, 5], b = shuffled(a);
	expect(a).toEqual([1, 2, 3, 4, 5]);
	expect(b.sort()).toEqual(a);
});
