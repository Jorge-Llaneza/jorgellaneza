import { describe, expect, test } from 'vitest';
import { detectPitch } from '#lib/music/pitch.js';
import { freqOf } from '#lib/music/sound.js';
import { analyze, buildScale, KEYS, MELODIC_OK, keyFor, keyName, spell } from '../../src/routes/music/escalas/analysis.js';
import { climb, ladderBpm } from '../../src/routes/music/escalas/spec.js';
import { score } from '../../src/routes/music/canto/score.js';
import { degreeOf, inScale, nameOf, SCALES } from '../../src/routes/music/canto/theory.js';
import { analyse, composite, cycleSec, matcher, parse } from '../../src/routes/music/polirritmos/engine.js';
import { ROUTE } from '../../src/routes/music/polirritmos/data.js';
import { DEFAULT_PLAN, fitPlan, fmtClock, planTotal, playedIn, upgradePlan } from '../../src/routes/music/session/plan.js';
import { complete, dia, inKey, keyOf, midiOf, nameOfMidi, spell as spellNote } from '../../src/routes/music/notes/theory.js';
import { late, learn, newStat } from '../../src/routes/music/notes/memory.js';

describe('pitch from the microphone', () => {
	const SR = 44100, opts = { quiet: 0.005, lowest: 60, near: 0.9 };
	const wave = (f, parts = [1, 0.5, 0.3], n = 4096) => Float32Array.from({ length: n }, (_, i) => 0.3 * parts.reduce((s, a, k) => s + a * Math.sin((2 * Math.PI * f * (k + 1) * i) / SR), 0));
	const cents = (a, b) => 1200 * Math.log2(a / b);
	test('within 5 cents over the range of a voice', () => {
		for (let m = 40; m <= 76; m++) expect(Math.abs(cents(detectPitch(wave(freqOf(m)), SR, opts).freq, freqOf(m))), nameOf(m)).toBeLessThan(5);
	});
	test('a weak fundamental is not taken for the octave above', () => {
		const f = freqOf(48);
		expect(Math.abs(cents(detectPitch(wave(f, [0.1, 1, 0.1]), SR, { ...opts, hint: 48 }).freq, f))).toBeLessThan(10);
	});
	test('silence has no pitch', () => expect(detectPitch(new Float32Array(4096), SR, opts).freq).toBe(0));
});

describe('scales', () => {
	const pcs = (id, kind = 'major') => buildScale(id, 'r', 1, 'up', kind).map((s) => s.notes[0].pitch);
	const steps = (a) => a.slice(1).map((x, i) => x - a[i]);
	test('intervals of every kind in every key, up and down', () => {
		for (const { id } of KEYS) {
			expect(steps(pcs(id)), id).toEqual([2, 2, 1, 2, 2, 2, 1]);
			expect(steps(pcs(keyFor('harm', id), 'harm')), id).toEqual([2, 1, 2, 2, 1, 3, 1]);
			expect(steps(pcs(id, 'chrom'))).toEqual(Array(12).fill(1));
			if (!MELODIC_OK.has(id)) continue;
			const mel = buildScale(keyFor('mel', id), 'r', 1, 'both', 'mel').map((s) => s.notes[0].pitch);
			expect(steps(mel), id).toEqual([2, 1, 2, 2, 2, 2, 1, -2, -2, -1, -2, -2, -1, -2]);
		}
	});
	test('seven different letters in every major key', () => {
		for (const { id } of KEYS) expect(new Set(pcs(id).slice(0, 7).map((p) => spell(id, p, 'letters')[0])).size, id).toBe(7);
		expect(keyName('Bb', 'letters')).toBe('B♭');
		expect(pcs('Eb').slice(0, 7).map((p) => spell('Eb', p, 'letters')).join(' ')).toBe('E♭ F G A♭ B♭ C D');
	});
	test('fingers: from 1 to 5, never the thumb on a black key, nor the same one twice in a row', () => {
		for (const { id } of KEYS) for (const h of ['r', 'l']) {
			const notes = buildScale(id, h, 2, 'both').map((s) => s.notes[0]);
			for (const n of notes) { expect(n.finger).toBeGreaterThan(0); expect(n.finger).toBeLessThan(6); if ([1, 3, 6, 8, 10].includes(n.pitch % 12)) expect(n.finger, `${id} ${h}`).not.toBe(1); }
			notes.slice(1).forEach((n, i) => expect(n.finger, `${id} ${h} ${i}`).not.toBe(notes[i].finger));
		}
	});
	test('contrary motion: the hands start on the same key and move apart', () => {
		const s = buildScale('C', 'c', 1, 'up');
		expect(s[0].notes).toHaveLength(1);
		expect(s.at(-1).notes.map((n) => n.pitch)).toEqual([48, 72]);
	});

	const dt = 250, steps1 = buildScale('C', 'r', 2, 'both');
	const take = (over = () => ({})) => steps1.map((s, i) => ({ p: s.notes[0].pitch, v: 70, on: 1000 + i * dt, off: 1000 + (i + 1) * dt + 5, ...over(i) }));
	const mark = (played) => analyze({ key: 'C', names: 'letters', steps: steps1, played, dt, beat: 500, sub: 2, bpm: 120, t0: 1000, metro: 'always' });
	test('an even take gets full marks, in any octave', () => {
		const r = mark(take());
		expect(r).toMatchObject({ accuracy: 1, wrong: 0, missed: 0, extra: 0, score: 100 });
		expect(mark(take().map((n) => ({ ...n, p: n.p + 12 })))).toMatchObject({ shift: 12, accuracy: 1 });
	});
	test('a wrong, a missing and an extra note are counted as such', () => {
		expect(mark(take((i) => (i === 5 ? { p: 61 } : {})))).toMatchObject({ wrong: 1, missed: 0, extra: 0 });
		expect(mark(take().filter((_, i) => i !== 8))).toMatchObject({ wrong: 0, missed: 1, extra: 0 });
		expect(mark([...take(), { p: 50, v: 70, on: 1100, off: 1150 }])).toMatchObject({ wrong: 0, missed: 0, extra: 1 });
	});
	test('uneven weight lowers intensity only; uneven time, timing only', () => {
		const loud = mark(take((i) => ({ v: i % 2 ? 90 : 50 }))), late1 = mark(take((i) => ({ on: 1000 + i * dt + (i % 2 ? 60 : 0) })));
		expect(loud.vel.score).toBeLessThan(40); expect(loud.time.score).toBeGreaterThan(95);
		expect(late1.time.score).toBeLessThan(40); expect(late1.vel.score).toBeGreaterThan(95);
	});
	test('the tempo goes up after a clean take, down after a poor one, and stays in its range', () => {
		const sp = { kind: 'major', key: 'C', hand: 'r', sub: 2, bpm: 80 }, range = { bpmMin: 60, bpmMax: 82 };
		const clean = { accuracy: 1, vel: { score: 90 }, time: { score: 90 }, leg: { score: 90 } };
		expect(climb(sp, clean, range).to).toBe(82);
		expect(climb(sp, { ...clean, accuracy: 0.5 }, range).to).toBe(76);
		expect(climb({ ...sp, bpm: 61 }, { tooFew: true }, range).to).toBe(60);
		expect(climb(sp, { ...clean, time: { score: 70 } }, range).to).toBe(80);
		expect(ladderBpm(sp, {}, range)).toBe(60);
	});
});

describe('singing', () => {
	const note = (o = {}) => ({ h: 1, f: 1, c: 0, sd: 4, st: 0.2, k: 'nota', ...o });
	test('marks: in tune, off, missed', () => {
		expect(score([note(), note()]).all).toBe(100);
		expect(score([note({ c: 30 })]).afin).toBe(50);
		expect(score([note({ c: -60 })]).afin).toBe(0);
		expect(score([])).toMatchObject({ all: 0, hits: 0 });
		expect(score([note(), note({ h: 0, f: 0 })]).all).toBe(75);
	});
	test('names and degrees', () => {
		expect([nameOf(60, 'letters'), nameOf(60, 'solfege'), nameOf(69, 'letters'), nameOf(59, 'letters')]).toEqual(['C4', 'Do4', 'A4', 'B3']);
		for (const kind in SCALES) SCALES[kind].steps.slice(0, 7).forEach((s, i) => { expect(degreeOf({ tonic: 50, kind }, 50 + s - 12)).toBe(i + 1); });
		expect(inScale({ tonic: 60, kind: 'major' }, 61)).toBe(false);
	});
});

describe('polyrhythms', () => {
	const who = (id) => composite(parse(id)).map((c) => `${c.pos}${c.who}`).join(' ');
	test('where each hand falls', () => {
		expect(who('3:2')).toBe('0RL 2R 3L 4R');
		expect(who('4:3')).toBe('0RL 3R 4L 6R 8L 9R');
		expect(who('g3+3+2|2')).toBe('0RL 2L 3R 4L 6RL');
		// Eighths with a syncopation in the middle: the right hand leaves out the third beat.
		expect(who('g2+2+2+1+2+1+2+2+2|4')).toBe('0RL 2R 4RL 6R 7R 8L 9R 10R 12RL 14R');
		for (const bad of ['', '0:2', '17:2', '3:2+2', 'g0|2', 'x']) expect(parse(bad), bad).toBe(null);
	});
	test('with the hands changed over, each plays the other one\'s part at the same tempo', () => {
		expect(who('3:2x')).toBe('0RL 2L 3R 4L');
		for (const { id } of ROUTE.flatMap((r) => r.items)) {
			const p = parse(id), x = parse(id + 'x');
			expect([x.lanes.R, x.lanes.L, x.lanes.F], id).toEqual([p.lanes.L, p.lanes.R, p.lanes.F]);
			expect([x.id, x.pulse, x.bpm0, x.goal, cycleSec(x, 60)], id).toEqual([id + 'x', 'R', p.bpm0, p.goal, cycleSec(p, 60)]);
		}
		for (const bad of ['3:2xx', 'x', '0:2x']) expect(parse(bad), bad).toBe(null);
	});
	test('every rhythm of the route can be read, and its goal is faster than its start', () => {
		for (const { id } of ROUTE.flatMap((r) => r.items)) { const p = parse(id); expect(p, id).not.toBe(null); expect(p.goal, id).toBeGreaterThan(p.bpm0); }
	});
	const play = (id, tap) => {
		const p = parse(id), cyc = cycleSec(p, p.bpm0), exp = [];
		for (let c = 0; c < 4; c++) for (const lane of ['R', 'L']) p.lanes[lane].forEach((pos, i) => exp.push({ t: 1 + (c + pos / p.grid) * cyc, lane, pos, i, cyc: c, free: false }));
		exp.sort((a, b) => a.t - b.t);
		const m = matcher(exp, false);
		exp.forEach((e) => { const t = tap(e, cyc, p); if (t != null) m.add(t, e.lane); });
		return analyse(p, exp, m.extras, cyc);
	};
	test('on the beat passes, and so does a constant delay; without a hand it does not', () => {
		expect(play('3:2', (e) => e.t)).toMatchObject({ score: 100, pass: true, missed: 0 });
		expect(play('3:2', (e) => e.t + 0.04)).toMatchObject({ score: 100, pass: true });
		expect(play('3:2', (e) => (e.lane === 'L' ? null : e.t)).pass).toBe(false);
	});
	test('evening out the rhythm, the usual mistake, does not pass', () => {
		expect(play('4:3', (e, cyc, p) => { const i = p.comp.indexOf(e.pos); return e.t + (i / p.comp.length - e.pos / p.grid) * cyc; }).pass).toBe(false);
	});
});

describe('the daily plan', () => {
	const fit = (t, o = {}) => fitPlan(DEFAULT_PLAN, t, { earDay: false, round5: false, ...o });
	const total = (f) => f.stages.reduce((s, x) => s + x.min, 0);
	test('the minutes add up to the time there is, whatever it is', () => {
		for (let t = 5; t <= 240; t += 5) for (const round5 of [false, true]) {
			const f = fit(t, { round5 });
			expect(total(f), `${t} ${round5}`).toBeLessThanOrEqual(t);
			if (f.mode !== 'emerg') expect(total(f), `${t} ${round5}`).toBe(t);
			for (const s of f.stages) expect(s.min).toBeGreaterThanOrEqual(0);
		}
	});
	test('fixed stages keep their time, and with little time it is the emergency plan', () => {
		for (const t of [50, 80, 120]) for (const s of fit(t).stages.filter((x) => x.fixed)) expect(s.min).toBe(10);
		expect(fit(80).mode).toBe('base');
		expect(fit(30).mode).toBe('emerg');
		expect(planTotal(DEFAULT_PLAN)).toBe(80);
	});
	test('long stretches are split, with rests', () => {
		const names = fit(150).stages.map((s) => s.name);
		expect(names).toContain('Pausa');
		expect(names.filter((n) => /^Repertorio · /.test(n)).length).toBeGreaterThan(1);
	});
	test('a plan saved long ago gets the new stages once', () => {
		const old = DEFAULT_PLAN.filter((s) => !['canto', 'arreglo'].includes(s.id)).map(({ id, name, min, what }) => ({ id, name, min, what }));
		const now = upgradePlan(structuredClone(old), 1);
		expect(now.map((s) => s.id)).toEqual(DEFAULT_PLAN.map((s) => s.id));
		expect(upgradePlan(old, 2)).toHaveLength(old.length);
	});
	test('the clock', () => expect([fmtClock(0), fmtClock(61_000), fmtClock(3_661_000)]).toEqual(['00:00', '01:01', '1:01:01']));
});

describe('sight-reading', () => {
	test('positions, sounds and names agree', () => {
		expect([midiOf(dia('C4'), 0), midiOf(dia('A4'), 0), midiOf(dia('G2'), 1)]).toEqual([60, 69, 44]);
		for (let m = 36; m <= 84; m++) { const s = spellNote(m, dia('C4')); expect(midiOf(s.d, s.acc)).toBe(m); }
		expect(nameOfMidi(61, true, 'letters')).toBe('C♯4');
	});
	test('the key signature changes the notes it says', () => {
		const f = complete(inKey({ clef: 't', d: dia('F4') }, 'G'));
		expect([f.midi, f.fromKey]).toEqual([66, true]);
		expect(keyOf(f)).not.toBe(keyOf({ ...f, fromKey: false }));
		expect(inKey({ clef: 't', d: dia('B4') }, 'F').acc).toBe(-1);
		expect(inKey({ clef: 't', d: dia('C4') }, 'Eb').acc).toBe(0);
	});
	test('a note moves up only if read fast, by itself and after some time; a mistake costs two levels', () => {
		const st = newStat(), ok = { ok: true, ms: 500, introduced: false, input: 'midi' };
		learn(st, { ...ok, introduced: true }); expect(st.box).toBe(0);
		learn(st, { ...ok, ms: 9000 }); expect(st.box).toBe(0);
		learn(st, ok); learn(st, ok); expect(st.box).toBe(1);
		st.box = 5; learn(st, { ...ok, ok: false }); expect(st.box).toBe(3);
		late(st, 'midi'); expect(st.box).toBe(2);
		expect(st.n).toBe(6);
	});
});

describe('the apps inside the session', () => {
	const before = () => DEFAULT_PLAN.map((s) => (s.id === 'tecnica' ? { ...s, link: undefined, what: 'Arpegios o Hanon, lento y con el antebrazo suelto.' } : { ...s }));
	const tecnica = (plan) => plan.find((s) => s.id === 'tecnica');
	test('technique gets its app in plans saved before it had one, with the new text', () => {
		expect(tecnica(upgradePlan(before(), 2))).toEqual(tecnica(DEFAULT_PLAN));
	});
	test('a text of one\'s own and a stage left without an app stay as they are', () => {
		const plan = before();
		Object.assign(tecnica(plan), { what: 'Czerny', link: null });
		expect(tecnica(upgradePlan(plan, 2))).toMatchObject({ what: 'Czerny', link: null });
	});
	test('what was played since the stage began', () => {
		const saved = { 'escalas-v1': { history: [{ t: 5, all: 10 }, { t: 20, all: 80 }, { t: 30, all: 91 }, { t: 40, all: null }] }, 'canto-v1': { history: [{ t: 50, score: 70 }] } };
		const read = (k) => (saved[k] ? JSON.stringify(saved[k]) : null);
		expect(playedIn('/music/escalas/', 20, read)).toEqual({ n: 3, mark: 86 });
		expect(playedIn('/music/escalas/', 40, read)).toEqual({ n: 1, mark: null });
		expect(playedIn('/music/canto/', 1, read)).toEqual({ n: 1, mark: 70 });
		expect([playedIn('/music/canto/', 51, read), playedIn('/music/notes/', 1, read), playedIn('/music/canto/', 1, () => null), playedIn(null, 1, read)]).toEqual([null, null, null, null]);
	});
});
