import { describe, expect, it } from 'vitest';
import { LEVELS, WINDOW, activeVocab, forecast } from '../../src/routes/aleman/verbos/level.js';

const NOW = new Date(2027, 0, 20, 18).getTime();
const ago = (days) => new Date(2027, 0, 20 - days, 12).getTime();
const card = (m, days, r) => ({ m, s: ago(days), t: ago(days), ...(r && { r }) });

describe('active vocabulary', () => {
  const mastery = {
    a: card(5, 0), b: card(5, 13), c: card(5, 14), d: card(5, 3, 1), e: card(4, 1), 'f:dees': card(5, 1),
  };
  const v = activeVocab([{ mastery, keys: ['a', 'b', 'c', 'd', 'e', 'f'] }, { mastery: { x: card(5, 1) }, keys: ['x'] }], NOW);

  it('counts the mastered ES → DE cards of every game', () => {
    expect(v.total).toBe(5); // a, b, c, d, x
  });
  it('takes as recent only those mastered in the window and never reviewed', () => {
    expect(v.recent).toBe(3); // a, b, x
    expect(v.history).toHaveLength(WINDOW + 1);
    expect(v.history[0]).toBe(2);
    expect(v.history[1]).toBe(3); // b, hace 13 días
    expect(v.history.at(-2)).toBe(4); // x, ayer
    expect(v.history.at(-1)).toBe(5);
  });
});

describe('forecast', () => {
  it('dates each level still ahead from the last two weeks', () => {
    const f = forecast({ total: 440, recent: 63 }, NOW);
    expect(f.level).toBeNull();
    expect(f.perDay).toBe(4.5);
    expect(f.ahead[0]).toMatchObject({ name: 'A1', missing: 210, days: 47 });
    expect(f.ahead[0].date.toDateString()).toBe(new Date(2027, 2, 8).toDateString());
    expect(f.ahead).toHaveLength(LEVELS.length);
  });
  it('knows the level reached, and gives no date without recent words', () => {
    const f = forecast({ total: 1300, recent: 0 }, NOW);
    expect(f.level.name).toBe('A2');
    expect(f.ahead[0]).toMatchObject({ name: 'B1', days: null, date: null });
    expect(forecast({ total: 20000, recent: 10 }, NOW).ahead).toEqual([]);
  });
});
