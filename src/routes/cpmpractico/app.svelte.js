import { saveJSON } from '#lib/saved.js';
import KV from '#lib/kv.js';
import { PIECES, BLOCKS } from './pieces.js';
import { CASES, grade } from './faults.js';
import { graded, round, today } from './schedule.js';

export const KEY = 'cpm-practico-v1';
export const EXAM = new Date(2027, 0, 11);
const SIZE = 6;

export class App {
	/** 'menu', 'pieces', 'faults' or 'end'. */
	screen = $state('menu');
	records = $state.raw({});
	day = $state(0);
	queue = $state.raw([]);
	index = $state(0);
	/** What was got right in the round. */
	clean = $state(0);
	// A piece.
	draft = $state('');
	revealed = $state(false);
	ticked = $state.raw(new Set());
	// A case with mistakes.
	marked = $state.raw(new Set());
	checked = $state(false);

	mode = $state('pieces');
	round = $state('');
	nav = null;

	item = $derived(this.queue[this.index]);
	result = $derived(this.checked ? grade(this.item, this.marked) : null);

	start() {
		this.day = today();
		try { this.records = JSON.parse(KV.getItem(KEY)) ?? {}; } catch (e) { this.records = {}; }
	}

	/** `id`: 'piezas', 'piezas/<block>' or 'fallos'. False if there is no such round. */
	open = (id) => {
		const [mode, block, ...rest] = id.split('/');
		if (rest.length || (mode !== 'piezas' && mode !== 'fallos')) return false;
		if (block && (mode !== 'piezas' || !BLOCKS.some(([b]) => b === block))) return false;
		this.day = today();
		const items = mode === 'fallos' ? CASES : block ? PIECES.filter((p) => p.block === block) : PIECES;
		this.mode = mode === 'fallos' ? 'faults' : 'pieces';
		// A block is practised whole; the mixed rounds, a few at a time.
		this.queue = round(items, this.records, this.day, block ? items.length : SIZE);
		this.round = id;
		this.index = 0;
		this.clean = 0;
		this.#fresh();
		this.screen = this.mode;
		this.nav?.enter(id);
		scrollTo(0, 0);
		return true;
	};

	menu = () => {
		this.screen = 'menu';
		this.nav?.leave();
	};

	reveal = () => { this.revealed = true; };

	tick = (i) => {
		const next = new Set(this.ticked);
		if (!next.delete(i)) next.add(i);
		this.ticked = next;
	};

	mark = (key) => {
		if (this.checked) return;
		const next = new Set(this.marked);
		if (!next.delete(key)) next.add(key);
		this.marked = next;
	};

	check = () => {
		this.checked = true;
		this.#record(this.result.clean);
	};

	/** From a piece, its grade is what is ticked when leaving it. */
	next = () => {
		if (this.screen === 'pieces') this.#record(this.ticked.size === this.item.checks.length);
		if (this.index + 1 < this.queue.length) {
			this.index++;
			this.#fresh();
		} else this.screen = 'end';
		scrollTo(0, 0);
	};

	#record(clean) {
		if (clean) this.clean++;
		this.records = { ...this.records, [this.item.id]: graded(this.records[this.item.id], clean, this.day) };
		saveJSON(KEY, this.records);
	}

	#fresh() {
		this.draft = '';
		this.revealed = false;
		this.ticked = new Set();
		this.marked = new Set();
		this.checked = false;
	}
}
