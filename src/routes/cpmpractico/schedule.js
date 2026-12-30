// What to practise next. The exam is days away, so the gaps are short: something got right comes back after
// 1, 2 and then 4 days; something got wrong stays due until it is got right.
export const GAPS = [1, 2, 4];

export const today = (now = new Date()) => Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000);

export function graded(record, clean, day) {
	const box = clean ? Math.min((record?.box ?? 0) + 1, GAPS.length) : 0;
	return { box, due: clean ? day + GAPS[box - 1] : day };
}

/** 'new' (never tried), 'due' (failed, or its day has come) or 'done'. */
export const stateOf = (record, day) => (!record ? 'new' : record.box === 0 || record.due <= day ? 'due' : 'done');

/** A round: first what failed, then what has never been tried, then what is due again. */
export function round(items, records, day, size) {
	const rank = (it) => {
		const r = records[it.id];
		if (r && r.box === 0) return 0;
		if (!r) return 1;
		return r.due <= day ? 2 : 3;
	};
	const sorted = items.map((it, i) => [rank(it), i, it]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
	const pending = sorted.filter(([k]) => k < 3);
	return (pending.length ? pending : sorted).slice(0, size).map(([, , it]) => it);
}
