// What the parity tests need to know about each page.
import { VERBOS } from '../src/routes/aleman/verbos/data.js';
import { WORTS } from '../src/routes/aleman/worts/data.js';
import { SUSTANTIVOS } from '../src/routes/aleman/sustantivos/data.js';
import { SISTEMA_MAYOR } from '../src/routes/sistemamayor/data.js';
import * as STUDY from './study-data.js';

export const NOW = Date.parse('2026-11-10T17:20:00+01:00');
const MIN = 6e4, HOUR = 60 * MIN, DAY = 24 * HOUR;

const rng = (a) => () => ((a = (a * 48271) % 2147483647) / 2147483647);
/** Progress of somebody who has played for a while: every level, some cards due and some not. */
const mastery = (keys, seed, extra = {}) => {
	const r = rng(seed), out = {};
	keys.forEach((k) => {
		if (r() < 0.25) return;
		const s = NOW - Math.floor(r() * 40 * DAY);
		out[k] = { m: Math.floor(r() * 6), s, t: s + Math.floor(r() * (NOW - s)), ...extra };
	});
	return out;
};
const german = (key, keys, xp, extra) => ({ [key]: JSON.stringify({ xp, mastery: mastery(keys, xp + 7), streak: 6, lastDay: '2026-11-09', todayDate: '2026-11-09', todayXp: 90, typedCorrect: 48, umlautCorrect: 19, best: { blitz: 28, survival: 24 }, ...extra }) });
const add = (d, k, v) => { (d[k] ??= []).push(...v); return d; };
const vocab = (list, forms) => list.reduce((d, w) => { add(d, w.es, forms(w)); add(d, w.de, w.ok.length ? w.ok : [w.es]); return d; }, {});
const idx = (list, dirs) => list.flatMap((_, i) => dirs.map((d) => i + ':' + d));
const study = (qs) => qs.reduce((d, q) => add(d, q.q, [].concat(q.a).map((i) => q.o[i])), {});
const cells = ['def', 'ein', 'none'].flatMap((T) => 'NADG'.split('').flatMap((C) => ['m', 'f', 'n', 'pl'].flatMap((G) => (T === 'none' ? ['a'] : ['a', 'd']).map((x) => [x, T, C, G].join(':'))))).concat([...Array(9).keys()].map((i) => 'p:' + i));
const LETTERS = 'TRWAGMYFPDXBNJZSQVHLCKE';

export const APPS = {
	// `changed`: redesigned or reworded on purpose since the migration, so not compared any more; home.spec.js and i18n.spec.js cover them.
	'/': { changed: true, steps: 40,  saves: [null, { 'x-test': '{"a":1}' }] },
	'/404.html': { still: true, changed: true },
	'/aleman/': { still: true, changed: true },
	'/music/': { still: true, changed: true },
	'/cpm/': { still: true, moved: true }, '/notes/': { still: true, moved: true }, '/escalas/': { still: true, moved: true }, '/worts/': { still: true, moved: true },
	'/mpproductions/': { steps: 60, net: 60, noise: 80, was: [
		// What comes of sending the contact form shows under it, not under the newsletter's.
		['document.querySelector(".form-note")', 'document.querySelector("#contact .form-note")'],
		// A second click on a link to "#" goes to the top through the router.
		['const toggle = ', "document.querySelectorAll('a[href=\"#\"]').forEach((a) => a.addEventListener('click', () => { if (location.href.endsWith('#')) scrollTo({ top: 0 }); })); const toggle = "],
		// A space before the first word of the footer, which nobody sees.
		['const toggle = ', 'document.querySelector("footer").firstChild.data = document.querySelector("footer").firstChild.data.trimStart(); const toggle = ']
	] },
	'/infofiesta/': { steps: 40, net: 20, canvas: true, was: [['flashEl.style.setProperty("opacity", "0");', '']] },
	'/avldance/': { steps: 30, ticks: [0, 16, 60, 200], canvas: true, was: [
		// The style sheet already says it.
		['document.body.appendChild(renderer.domElement);', "renderer.domElement.style.display = ''; document.body.appendChild(renderer.domElement);"],
		// The pause button is there or not, instead of hidden by its styles.
		["toggleBtn.style.display = 'block';", "document.head.insertAdjacentHTML('beforeend', '<style>#toggle { display: block !important; }</style>');"]
	] },
	'/sistemamayor/': { steps: 250, dict: SISTEMA_MAYOR && Object.fromEntries(Object.entries(SISTEMA_MAYOR).map(([k, v]) => [k, [v]])), prompt: '.number' },
	'/dni/': { noise: 200, // an edge that rounds to the next pixel
		 steps: 200, saves: [null, { 'dni.v1': JSON.stringify({ history: [...Array(30).keys()].map((i) => ({ n: '12345678', l: 'Z', ans: i % 4 ? 'Z' : null, ms: 9000 + i * 100 })) }) }] },
	'/dniletter/': { steps: 300, kind: 'letter', prompt: '.prompt-num', dict: Object.fromEntries([...LETTERS].map((l, i) => [String(i), [l]])) },
	'/aleman/verbos/': {
		steps: 260, prompt: '.sign-word', option: '.choices button', dict: vocab(VERBOS, (w) => [w.de]),
		saves: [null, german('verben-v1', idx(VERBOS, ['esde', 'dees', 'perf']), 900, { dir: 'mix' }), german('verben-v1', idx(VERBOS, ['esde', 'dees', 'perf']), 5200, { dir: 'dees' })]
	},
	'/aleman/worts/': {
		steps: 260, prompt: '.sign-word', option: '.choices button', dict: vocab(WORTS, (w) => [w.de, ...(w.alt ?? [])]),
		saves: [null, german('woerter-v1', idx(WORTS, ['esde', 'dees']), 900, { dir: 'mix' }), german('woerter-v1', idx(WORTS, ['esde', 'dees']), 5200, { dir: 'dees' })]
	},
	'/aleman/sustantivos/': {
		steps: 260, prompt: '.ticket-word', option: '.choices button', dict: SUSTANTIVOS.reduce((d, w) => { add(d, w.es, [w.art + ' ' + w.de, w.de]); add(d, w.de, [w.es.replace(/ \(.*/, ''), ...(w.pl ? ['die ' + w.pl] : [])]); return d; }, {}),
		saves: [null, german('substantive-v1', SUSTANTIVOS.flatMap((w) => ['esde', 'dees', 'genus', 'plural'].map((d) => w.de + ':' + d)), 900, { dir: 'mix' }), german('substantive-v1', SUSTANTIVOS.flatMap((w) => ['esde', 'dees', 'genus', 'plural'].map((d) => w.de + ':' + d)), 5200, { dir: 'plural', articleCorrect: 45 })]
	},
	'/aleman/endungen/': { steps: 300, saves: [null, german('endungen-v1', cells, 500, { focus: 'mix' }), german('endungen-v1', cells, 4000, { focus: 'pos', peek: true, raster: { def: { ms: 70000, err: 0, medal: 2 } } })] },
	'/com/': { steps: 260, prompt: '.qtext', option: '.opt', dict: study(STUDY.com), next: true },
	'/cpm2/': { steps: 260, prompt: '.qtext', option: '.opt', dict: study(STUDY.cpm2), next: true },
	'/cpmfinal/': { steps: 260, prompt: '.qtext', option: '.opt', dict: study(STUDY.cpmfinal), next: true },
	'/archivo/cpm-partial-exam-game/': { steps: 260, prompt: '.qtext', option: '.opt', dict: study(STUDY.cpmfinal.filter((q) => /^t/.test(q.t))), next: true,
		 skip: ['aria-hidden', 'aria-label'], // the components it shares with the other study apps add some
		 was: [
		// Asking for the steps doesn't empty the answer being written, nor move the focus away.
		['if(PR) renderProb(); };', 'if(PR){ const v=$("#pAns")?.value; renderProb(); if($("#pAns")) $("#pAns").value=v; else if(PR.state!=="ask") $("#worked").focus(); } };'],
		// The button of a kind of problem counts a right answer at once.
		['ok?s.ok++:s.ko++; touchDay(); save();', 'ok?s.ok++:s.ko++; touchDay(); save(); if(s.ok) document.querySelector(`[data-g="${PR.k}"]`).innerHTML=`${GEN[PR.k].name} <span class="tag">${s.ok}✓</span>`;']
	] },
	'/music/notes/': { noise: 40, steps: 220, kind: 'midi', next: true, mic: true, was: [
		// The clock of a new session doesn't start red because the last one ended in its last ten seconds.
		["$('hud-last').className = 'hud-val';", "$('hud-last').className = $('hud-clock').className = 'hud-val';"]
	] },
	'/music/escalas/': { steps: 220, kind: 'midi', next: true, ticks: [0, 60, 300, 900, 2500] },
	'/music/canto/': { steps: 160, kind: 'mic', mic: true, next: true, ticks: [100, 400, 900, 1600], was: [
		// Each round starts with nothing left of the one before.
		["quiet.length = 0;\n  }\n  // A second tap", "quiet.length = 0; readout(null); $('tracer').classList.remove('veiled', 'blind'); $('x-more').open = false;\n  }\n  // A second tap"],
		// A range given upside down shows the right way round.
		["[s.lo, s.hi] = [s.hi, s.lo];", "{ [s.lo, s.hi] = [s.hi, s.lo]; f.lo.value = s.lo; f.hi.value = s.hi; }"],
		// Resting or tuning, the notes of the last exercise go (`hidden` didn't: its styles say display).
		["round.t0 += REST;\n    $('targets').hidden = true;", "round.t0 += REST;\n    $('targets').innerHTML = '';"],
		["hay vibrato';\n    $('targets').hidden = true;", "hay vibrato';\n    $('targets').innerHTML = '';"],
		// The tuner opens with a clean graph.
		["trace.length = 0;\n    clearFree();", "trace.length = 0; drawTrace(null);\n    clearFree();"],
		// A class without styles.
		["const levels = document.querySelectorAll('#level, .mic-level i');", "const levels = document.querySelectorAll('#level, .mic-level i'); document.querySelector('.mic-level').classList.remove('mic-level');"],
		// The name of an interval shows over the whole pill.
		["l.innerHTML = `<input type=\"checkbox\" name=\"ints\" value=\"${i.s}\"><span title=\"${i.name}\">", "l.title = i.name; l.innerHTML = `<input type=\"checkbox\" name=\"ints\" value=\"${i.s}\"><span>"]
	] },
	'/music/polirritmos/': { steps: 220, net: 40, // its screens go through the browser's history
		 kind: 'midi', next: true, ticks: [0, 60, 250, 900, 3000], was: [
		// Stopping leaves nothing of where it was: neither the hidden line and hand, nor the last word underlined.
		["if (f !== null) { const v = x(f * p.grid);", "{ const v = f === null ? 0 : x(f * p.grid);"],
		["$('ring').querySelector('.hand').setAttribute('visibility', 'hidden'); return;", "drawRing($('ring'), cur.p); $('explain').querySelectorAll('.lit').forEach((n) => n.classList.remove('lit')); return;"],
		// Choosing another beat while it plays doesn't take the line away until the next frame.
		["itemView.head(at.x % 1);", "player.last = at; itemView.head(at.x % 1);"],
		["lead = e.target.value; itemView = lanesView($('item-lanes'), leading(cur.p));", "lead = e.target.value; itemView = lanesView($('item-lanes'), leading(cur.p)); if (player && player.last) { itemView.head(player.last.x % 1); itemView.light(player.last.x % 1, true); }"],
		// Its status line says from the start how it's to be read.
		["$('count').textContent = '';\n    $('play-go')", "$('count').textContent = ''; $('phase').setAttribute('aria-live', 'polite');\n    $('play-go')"]
	] },
	'/music/session/': { steps: 220, next: true, ticks: [0, 900, 5000, 20000, 60000], was: [
		// Editing a stage: the field shows what was kept, and the title and the week follow, as after any other change.
		["save();\n        $('avail').value = planTotal();\n        renderPlanTitleOnly();", "if (f !== 'fixed') e.target.value = s[f]; save(); $('avail').value = planTotal(); renderPlanTitleOnly(); renderWeek();"],
		["<em>${db.plan.length} ${", "<em>${['cero', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'][db.plan.length] || db.plan.length} ${"],
		["if (editing) { renderEdit(list); return; }", "if (editing) { renderEdit(list); renderWeek(); return; }"],
		// Finished stages keep no trace of how far the bar went.
		["i === run.idx ? 'now' : ''; });", "i === run.idx ? 'now' : ''; if (i !== run.idx) el.style.removeProperty('--p'); });"]
	] }
};
