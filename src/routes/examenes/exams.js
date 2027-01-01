// The exams of this year, shared with the front page. `date`: year-month-day; none once it was sat and
// nobody noted the day. Each page names them in its own language.
export const EXAMS = [
	{ id: 'cpmpractico', href: '/cpmpractico/', date: '2027-01-11' },
	{ id: 'ed', href: '/ed/', date: '2027-01-20' },
	{ id: 'cpmfinal', href: '/cpmfinal/', date: '2026-12-18' },
	{ id: 'com', href: '/com/', date: null }
];

const day = (date) => { const [y, m, d] = date.split('-').map(Number); return new Date(y, m - 1, d); };

/** Whole days from `now` to the exam: 0 on the day, negative once it is over. */
export const daysTo = (date, now) => Math.round((day(date) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);

export const dateOf = day;

/**
 * The exams still to come, the nearest first, and the ones gone by. Without `now` (while prerendering,
 * when today is not known) every dated one counts as to come.
 */
export function split(now) {
	const ahead = (e) => !!e.date && (!now || daysTo(e.date, now) >= 0);
	return {
		next: EXAMS.filter(ahead).sort((a, b) => a.date.localeCompare(b.date)),
		past: EXAMS.filter((e) => !ahead(e))
	};
}
