import { saveJSON } from '#lib/saved.js';
import KV from '#lib/kv.js';
import { BLOCKS, LINES } from './pieces.js';
import { matches } from './match.js';
import { CASES, grade } from './faults.js';
import { graded, round, today } from './schedule.js';

export const KEY = 'cpm-practico-v1';
/** The rounds left halfway, by address, with what was written and marked. */
const ROUNDS = 'cpm-practico-rondas-v1';
export const EXAM = new Date(2027, 0, 11);
/** How many a round has: a line is quicker than a case. */
export const SIZE = { pieces: 10, faults: 6 };
const KNOWN = new Set([...LINES, ...CASES].map((x) => x.id));

/** What was saved under a key, if it is an object. */
function read(key) {
	try {
		const v = JSON.parse(KV.getItem(key));
		return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
	} catch (e) { return {}; }
}

export class App {
	/** 'menu', 'pieces', 'faults' or 'end'. */
	screen = $state('menu');
	records = $state.raw({});
	day = $state(0);
	queue = $state.raw([]);
	index = $state(0);
	/** What was got right in the round. */
	clean = $state(0);
	// A line to write. `accepted`: it doesn't match, but whoever wrote it says it is right too.
	draft = $state('');
	accepted = $state(false);
	// A case with mistakes.
	marked = $state.raw(new Set());
	// Either.
	checked = $state(false);

	mode = $state('pieces');
	round = $state('');
	nav = null;
	/** { address: { ids, index, clean, draft, accepted, marked, checked } } */
	rounds = $state.raw({});
	#tabs = null;

	item = $derived(this.queue[this.index]);
	result = $derived(this.checked && this.mode === 'faults' ? grade(this.item, this.marked) : null);
	right = $derived(this.mode === 'pieces' && (this.accepted || matches(this.item, this.draft)));

	start() {
		this.day = today();
		this.records = read(KEY);
		this.rounds = read(ROUNDS);
		// Another tab's progress: without it, the last one to save would undo the other's.
		if (!window.BroadcastChannel) return;
		this.#tabs = new window.BroadcastChannel(KEY);
		this.#tabs.onmessage = (e) => { this.records = { ...this.records, ...e.data }; };
		return () => this.#tabs.close();
	}

	/** `id`: 'piezas', 'piezas/<block>' or 'fallos'. False if there is no such round. */
	open = (id) => {
		const [mode, block, ...rest] = id.split('/');
		if (rest.length || (mode !== 'piezas' && mode !== 'fallos')) return false;
		if (block && (mode !== 'piezas' || !BLOCKS.some(([b]) => b === block))) return false;
		this.day = today();
		const items = mode === 'fallos' ? CASES : block ? LINES.filter((l) => l.block === block) : LINES;
		this.mode = mode === 'fallos' ? 'faults' : 'pieces';
		// A block is practised whole; the mixed rounds, a few at a time.
		this.round = id;
		if (!this.#resume(items)) {
			this.queue = round(items, this.records, this.day, block ? items.length : SIZE[this.mode]);
			this.index = 0;
			this.clean = 0;
			this.#fresh();
		}
		this.screen = this.mode;
		this.nav?.enter(id);
		scrollTo(0, 0);
		return true;
	};

	menu = () => {
		this.screen = 'menu';
		this.nav?.leave();
	};

	write = (text) => { this.draft = text; this.#keep(); };

	accept = () => { this.accepted = true; this.#keep(); };

	mark = (key) => {
		if (this.checked) return;
		const next = new Set(this.marked);
		if (!next.delete(key)) next.add(key);
		this.marked = next;
		this.#keep();
	};

	check = () => {
		this.checked = true;
		if (this.mode === 'faults') this.#record(this.result.clean);
		this.#keep();
	};

	/** A line is graded on leaving it, since it can still be accepted after the check. */
	next = () => {
		if (this.screen === 'pieces') this.#record(this.right);
		if (this.index + 1 < this.queue.length) {
			this.index++;
			this.#fresh();
			this.#keep();
		} else {
			this.screen = 'end';
			this.#keep(true);
			KV?.flush();
		}
		scrollTo(0, 0);
	};

	#record(clean) {
		if (clean) this.clean++;
		const change = { [this.item.id]: graded(this.records[this.item.id], clean, this.day) };
		this.records = { ...this.records, ...change };
		saveJSON(KEY, this.records);
		this.#tabs?.postMessage(change);
	}

	/** { at, total } of a round left halfway, or null. */
	halfway(id) {
		const r = this.rounds[id];
		return Array.isArray(r?.ids) && r.ids[r.index] && r.ids.every((x) => KNOWN.has(x)) ? { at: r.index + 1, total: r.ids.length } : null;
	}

	#keep(over = false) {
		const { [this.round]: _, ...rest } = this.rounds;
		this.rounds = over ? rest : { ...rest, [this.round]: {
			ids: this.queue.map((x) => x.id), index: this.index, clean: this.clean, draft: this.draft, accepted: this.accepted,
			marked: [...this.marked], checked: this.checked
		} };
		saveJSON(ROUNDS, this.rounds);
	}

	/** Goes on with the round where it was left. False if there is none, or it has something that no longer exists. */
	#resume(items) {
		if (!this.halfway(this.round)) return false;
		const r = this.rounds[this.round], queue = r.ids.map((id) => items.find((x) => x.id === id));
		if (queue.includes(undefined)) return false;
		this.queue = queue;
		this.index = r.index;
		this.clean = Number(r.clean) || 0;
		this.draft = String(r.draft ?? '');
		this.accepted = !!r.accepted;
		this.marked = new Set(Array.isArray(r.marked) ? r.marked : []);
		this.checked = !!r.checked;
		return true;
	}

	#fresh() {
		this.draft = '';
		this.accepted = false;
		this.marked = new Set();
		this.checked = false;
	}
}
