// What to practise next. The exam is days away, so the gaps are short: something got right comes back after
// 1, 2 and then 4 days; something got wrong stays due until it is got right.
export const GAPS = [1, 2, 4];

export const today = (now = new Date()) => Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000);

/** `n`: times tried. Repeating something the same day doesn't put it further away: one step a day at most. */
export function graded(record, clean, day) {
	const n = (record?.n ?? 0) + 1;
	if (!clean) return { box: 0, due: day, on: day, n };
	if (record?.box && record.on === day) return { ...record, n };
	const box = Math.min((record?.box ?? 0) + 1, GAPS.length);
	return { box, due: day + GAPS[box - 1], on: day, n };
}

/** 'new' (never tried), 'failed', 'due' (known, but its day has come) or 'done'. */
export const stateOf = (record, day) => (!record ? 'new' : record.box === 0 ? 'failed' : record.due <= day ? 'due' : 'done');

/** How many failed ones a round takes while there is something else, so that they don't keep the rest away. */
const FAILED = 3;

/** A round: some of what failed (the least tried first), what has never been tried, what is due again. */
export function round(items, records, day, size) {
	const by = { failed: [], new: [], due: [], done: [] };
	for (const it of items) by[stateOf(records[it.id], day)].push(it);
	by.failed.sort((a, b) => (records[a.id].n ?? 0) - (records[b.id].n ?? 0));
	const pending = [...by.failed.slice(0, FAILED), ...by.new, ...by.due, ...by.failed.slice(FAILED)];
	return (pending.length ? pending : by.done).slice(0, size);
}
