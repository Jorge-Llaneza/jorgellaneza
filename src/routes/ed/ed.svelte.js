// State of the app: which screen, the trace being filled in, the paper being sat and how each kind goes.
import KV from '#lib/kv.js';
import { grade, KINDS, paper } from './exercises.js';
import { right, rng, shown } from './kit.js';
import { GAMES } from './play.js';

const KEY = 'ed-v1';
export const EXAM = new Date(2027, 0, 20, 15);
export const MINUTES = 90;

export class Ed {
	view = $state.raw(null); // { name: 'home' } | { name: 'play', … } | { name: 'trace', … } | { name: 'paper', … }
	saved = $state.raw({ kinds: {}, sheet: null, grades: {} });
	now = $state(Date.now());
	nav = null;
	#clock = 0;

	start() {
		try { this.saved = { ...this.saved, ...JSON.parse(KV.getItem(KEY) ?? '{}') }; } catch { /* a broken copy is started over */ }
		this.view = { name: 'home' };
		this.#clock = setInterval(() => (this.now = Date.now()), 1000);
		this.nav?.sync(true);
		return () => clearInterval(this.#clock);
	}

	#save(change) {
		this.saved = { ...this.saved, ...change };
		KV.setItem(KEY, JSON.stringify(this.saved));
	}

	/** One result of a kind, from 0 to 1. Recent ones weigh more. */
	#note(kind, score) {
		const old = this.saved.kinds[kind];
		this.#save({ kinds: { ...this.saved.kinds, [kind]: { n: (old?.n ?? 0) + 1, score: old ? (old.score + score) / 2 : score } } });
		KV.flush();
	}

	get days() { return Math.max(0, Math.ceil((EXAM - this.now) / 864e5)); }

	open = (id) => {
		const [screen, a, b] = id.split('/');
		if (screen === 'play' && KINDS[a] && Number(b)) this.play(a, Number(b));
		else if (screen === 'trace' && KINDS[a] && Number(b)) this.trace(a, Number(b));
		else if (screen === 'exam' && Number(a)) this.sit(Number(a));
		else return false;
		return true;
	};

	home = () => {
		this.view = { name: 'home' };
		this.nav?.leave();
	};

	// --- playing on the drawing ---

	play = (kind, seed = 1 + Math.floor(Math.random() * 1e9)) => {
		if (!this.view) return;
		this.view = { name: 'play', kind, seed, frames: GAMES[kind](rng(seed)), at: 0, picked: [], bad: [], solved: false, missed: false, score: 0, streak: 0, misses: 0, clean: 0, shake: 0, over: false, stars: 0 };
		this.nav?.enter(`play/${kind}/${seed}`);
		scrollTo(0, 0);
	};

	/** A drawing, a key or a choice has been touched. */
	touch = (id) => {
		const v = this.view, f = v.frames[v.at];
		if (v.solved) return;
		if (f.many) this.view = { ...v, bad: [], picked: v.picked.includes(id) ? v.picked.filter((x) => x !== id) : [...v.picked, id] };
		else if (f.ordered) {
			if (v.picked.includes(id)) return;
			if (f.targets[v.picked.length] !== id) return this.#miss([id]);
			const picked = [...v.picked, id];
			this.view = { ...v, picked, bad: [] };
			if (picked.length === f.targets.length) this.#hit();
		} else if (f.targets.includes(id)) this.#hit();
		else if (!v.bad.includes(id)) this.#miss([...v.bad, id]);
	};

	/** Checks a set of marks. */
	confirm = () => {
		const { picked, frames, at } = this.view, targets = frames[at].targets;
		const wrong = picked.filter((id) => !targets.includes(id));
		if (!wrong.length && picked.length === targets.length) this.#hit();
		else this.#miss(wrong);
	};

	/** Gives the answer away: the frame counts as missed. */
	show = () => this.#solve({ missed: true, streak: 0, misses: this.view.misses + (this.view.missed ? 0 : 1) });

	#miss(bad) {
		const v = this.view;
		this.view = { ...v, bad, picked: v.frames[v.at].many ? v.picked.filter((id) => !bad.includes(id)) : v.picked, missed: true, streak: 0, misses: v.misses + 1, shake: v.shake + 1 };
		navigator.vibrate?.(60);
	}

	#hit() {
		const v = this.view, streak = v.missed ? 0 : v.streak + 1;
		this.#solve({ streak, score: v.score + (v.missed ? 2 : 10 + 2 * Math.min(streak - 1, 5)), clean: v.clean + (v.missed ? 0 : 1) });
	}

	#solve(change) {
		this.view = { ...this.view, ...change, solved: true };
	}

	next = () => {
		const v = this.view;
		if (!v.solved) return;
		if (v.at + 1 < v.frames.length) { this.view = { ...v, at: v.at + 1, picked: [], bad: [], solved: false, missed: false }; return; }
		const share = v.clean / v.frames.length, stars = share >= 0.95 ? 3 : share >= 0.7 ? 2 : share >= 0.4 ? 1 : 0;
		this.view = { ...v, over: true, stars };
		this.#note(v.kind, share);
	};

	// --- filling in a trace ---

	trace = (kind, seed = 1 + Math.floor(Math.random() * 1e9)) => {
		if (!this.view) return;
		this.view = { name: 'trace', kind, seed, exercise: KINDS[kind](rng(seed)), step: 0, answers: {}, results: {}, mistakes: 0, message: null };
		this.nav?.enter(`trace/${kind}/${seed}`);
		scrollTo(0, 0);
	};

	answer = (key, value) => { this.view.answers[key] = value; };

	#cells() {
		const { exercise, step } = this.view;
		return exercise.steps[step].rows.flatMap((row, r) => row.cells.map((expected, c) => ({ key: `${step}.${r}.${c}`, expected })));
	}

	/** Marks the step on screen; if everything is right, the next one appears. */
	check = () => {
		const v = this.view, results = { ...v.results };
		let wrong = 0;
		for (const { key, expected } of this.#cells()) {
			results[key] = right(v.answers[key] ?? '', expected);
			if (!results[key]) wrong++;
		}
		if (wrong) this.view = { ...v, results, mistakes: v.mistakes + 1, message: { wrong } };
		else this.#advance(results, v.answers, v.mistakes);
	};

	/** Fills the step in; the trace no longer counts as clean. */
	reveal = () => {
		const v = this.view, answers = { ...v.answers }, results = { ...v.results };
		for (const { key, expected } of this.#cells()) { answers[key] = shown(expected); delete results[key]; }
		this.#advance(results, answers, v.mistakes + 2);
	};

	#advance(results, answers, mistakes) {
		const v = this.view, step = v.step + 1;
		this.view = { ...v, step, answers, results, mistakes, message: { done: step === v.exercise.steps.length } };
		if (step === v.exercise.steps.length) this.#note(v.kind, mistakes === 0 ? 1 : mistakes <= 2 ? 0.5 : 0);
	}

	// --- sitting a paper ---

	newPaper = () => this.sit(1 + Math.floor(Math.random() * 1e9));

	sit = (seed) => {
		if (!this.view) return;
		let sheet = this.saved.sheet;
		if (sheet?.seed !== seed) {
			// The paper is drawn once, with what was weak then: kept, so it is the same after a reload.
			const weak = Object.fromEntries(Object.entries(this.saved.kinds).map(([k, v]) => [k, 1 - v.score]));
			sheet = { seed, weak, start: Date.now(), marks: {}, picked: {}, open: {}, done: false };
			this.#save({ sheet });
		}
		this.view = { name: 'paper', seed, paper: paper(seed, sheet.weak) };
		this.nav?.enter(`exam/${seed}`);
		scrollTo(0, 0);
	};

	get sheet() { return this.saved.sheet; }
	get left() { return Math.min(MINUTES * 60, Math.max(0, MINUTES * 60 - Math.floor((this.now - this.sheet.start) / 1000))); }
	get grade() { return grade(this.view.paper, this.sheet.marks, this.sheet.picked); }

	#sheet(change) {
		const sheet = { ...this.sheet, ...change };
		this.#save({ sheet, grades: sheet.done ? { ...this.saved.grades, [sheet.seed]: grade(this.view.paper, sheet.marks, sheet.picked) } : this.saved.grades });
	}

	solve = (i) => this.#sheet({ open: { ...this.sheet.open, [i]: !this.sheet.open[i] } });

	mark = (i, value) => {
		const first = this.sheet.marks[i] === undefined;
		this.#sheet({ marks: { ...this.sheet.marks, [i]: value } });
		if (first) this.#note(this.view.paper.exercises[i].topic, value);
	};

	pick = (i, option) => { if (!this.sheet.done) this.#sheet({ picked: { ...this.sheet.picked, [i]: option } }); };

	hand = () => { this.#sheet({ done: true }); KV.flush(); };
}
