import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { dayKey } from '#lib/dates.js';
import { createLevels, levelPct, liveStreak, rollDay, touchStreak } from '#lib/german/progress.js';

const at = (s) => vi.setSystemTime(new Date(s));
beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test('days are local: just after midnight it is already tomorrow', () => {
	at('2026-12-31T23:59:59'); expect(dayKey()).toBe('2026-12-31');
	at('2027-01-01T00:00:01'); expect(dayKey()).toBe('2027-01-01');
});
test('the streak grows once a day, survives today unplayed and breaks after a day off', () => {
	const S = { streak: 0, lastDay: null };
	at('2026-12-30T22:00:00'); touchStreak(S); touchStreak(S);
	expect(S.streak).toBe(1);
	at('2026-12-31T09:00:00'); expect(liveStreak(S)).toBe(1); touchStreak(S);
	at('2027-01-01T00:10:00'); touchStreak(S);
	expect([S.streak, S.lastDay]).toEqual([3, '2027-01-01']);
	at('2027-01-03T10:00:00'); expect(liveStreak(S)).toBe(0); touchStreak(S);
	expect(S.streak).toBe(1);
});
test('the streak holds on the days the clocks change', () => {
	for (const [a, b] of [['2026-03-28', '2026-03-29'], ['2026-03-29', '2026-03-30'], ['2026-10-24', '2026-10-25'], ['2026-10-25', '2026-10-26']]) for (const h of ['00:30', '23:30']) {
		const S = { streak: 5, lastDay: a };
		at(`${b}T${h}:00`); touchStreak(S);
		expect(S.streak, `${a} to ${b} ${h}`).toBe(6);
	}
});
test('the points of the day start again with the day', () => {
	at('2026-12-01T10:00:00');
	const S = { todayDate: '2026-12-01', todayXp: 40 };
	rollDay(S); expect(S.todayXp).toBe(40);
	at('2026-12-02T10:00:00'); rollDay(S);
	expect(S).toEqual({ todayDate: '2026-12-02', todayXp: 0 });
});
test('levels follow the route and stop at its end', () => {
	const level = createLevels(['A', 'B', 'C'], (n) => 100 * n);
	expect(level(0)).toMatchObject({ lvl: 1, into: 0, stop: 'A', next: 'B' });
	expect(level(99).lvl).toBe(1);
	expect(level(100)).toMatchObject({ lvl: 2, into: 0, need: 200 });
	expect(levelPct(level(200))).toBe('50%');
	expect(level(9999)).toMatchObject({ lvl: 3, need: null, stop: 'C' });
	expect(levelPct(level(9999))).toBe('100%');
});
