// A short real journey through each app: start, answer right and wrong, finish, and find it saved after reloading.
import { LETTERS } from '../../src/lib/dni/dni.js';
import { SISTEMA_MAYOR } from '../../src/routes/sistemamayor/data.js';
import { SUSTANTIVOS } from '../../src/routes/aleman/sustantivos/data.js';
import { VERBOS } from '../../src/routes/aleman/verbos/data.js';
import { WORTS } from '../../src/routes/aleman/worts/data.js';
import { Q_L0 } from '../../src/routes/com/data-l0.js';
import { Q_L1 } from '../../src/routes/com/data-l1.js';
import { Q0 } from '../../src/routes/cpmfinal/data0.js';
import { CASES, spotsOf } from '../../src/routes/cpmpractico/faults.js';
import { LINES } from '../../src/routes/cpmpractico/pieces.js';
import { Q1 } from '../../src/lib/study/cpm/data1.js';
import { Q2 } from '../../src/lib/study/cpm/data2.js';
import { databases } from '../fake-firestore.js';
import { expect, language, open, test, until } from './site.js';

const saved = async (page, key) => JSON.parse((await databases(page)).jorgellaneza[key] ?? 'null');

for (const [path, key, list, word] of [['verbos', 'verben-v1', VERBOS, '.sign-word'], ['worts', 'woerter-v1', WORTS, '.sign-word'], ['sustantivos', 'substantive-v1', SUSTANTIVOS, '.ticket-word']]) test('aleman/' + path + ': a whole round, and the experience is saved', async ({ page }) => {
	await open(page, `/aleman/${path}/`);
	await until(() => page.locator('.btn-go').click({ timeout: 1000 }), page.locator(word));
	let right = 0;
	for (let n = 0; n < 40 && !(await page.locator('.res-title').isVisible()); n++) {
		const asked = (await page.locator(word).innerText()).trim();
		const answers = list.filter((w) => w.es === asked || w.de === asked).flatMap((w) => [w.de, w.es, w.pp, w.art, w.art + ' ' + w.de, w.pl && 'die ' + w.pl]);
		const options = await page.locator('.choices button').all();
		const texts = await Promise.all(options.map((o) => o.innerText()));
		const good = texts.findIndex((t) => answers.some((a) => a && t.split('\n').map((x) => x.trim()).includes(a)));
		if (n === 0) await options[good === 0 ? 1 : 0].click(); // one mistake
		else if (good >= 0) await options[good].click();
		else await page.locator('#btn-skip').click();
		if (/Richtig|Blitzschnell/.test(await page.locator('.feedback strong').first().innerText())) right++;
		await page.locator('.btn-next').click();
	}
	await expect(page.locator('.res-title')).toBeVisible();
	expect(right, 'right answers are taken as such').toBeGreaterThan(5);
	await expect.poll(async () => (await saved(page, key))?.xp).toBeGreaterThan(0);
	const { xp } = await saved(page, key);
	await page.reload();
	await page.waitForTimeout(500);
	expect((await saved(page, key)).xp).toBe(xp);
});

test('cpmpractico: lines of code, a case with mistakes, and what is saved', async ({ page }) => {
	await open(page, '/cpmpractico/');
	await until(() => page.locator('#go-faults').click({ timeout: 1000 }), page.locator('.spot').first());
	await expect(page).toHaveURL(/#\/fallos$/);
	const first = CASES[0], bad = spotsOf(first).filter((s) => s.why).length;
	// Everything marked: the mistakes are found, and the rest counts against it.
	for (const s of await page.locator('.spot').all()) await s.click();
	await page.locator('#check').click();
	await expect(page.locator('.spot.hit')).toHaveCount(bad);
	await expect(page.locator('.spot.wrong')).toHaveCount(spotsOf(first).length - bad);
	await expect(page.locator('.verdict')).not.toHaveClass(/clean/);

	// Left halfway, it goes on where it was, also after a reload.
	await page.locator('.home-link').click();
	await expect(page.locator('#go-faults')).toContainText('1 de 6');
	await page.reload();
	await until(() => page.locator('#go-faults').click({ timeout: 1000 }), page.locator('.verdict'));
	await expect(page.locator('.spot.hit')).toHaveCount(bad);
	await page.locator('#next').click();
	await expect(page.locator('h1')).toBeFocused();

	await page.locator('.home-link').click();
	await page.locator('.blocks button').nth(6).click();
	await expect(page).toHaveURL(/#\/piezas\/ayuda$/);
	const block = LINES.filter((l) => l.block === 'ayuda'), line = page.locator('#line');
	// Wrong, then taken as right; given up; and the rest as in the solution.
	await expect(line).toBeFocused();
	await line.press('Enter');
	await line.fill('algo();');
	await page.reload();
	await expect(line).toHaveValue('algo();');
	await line.press('Enter');
	await expect(page.locator('.row.wrong')).toHaveText(block[0].text);
	await page.locator('#accept').click();
	await expect(page.locator('.row.right')).toBeVisible();
	await page.locator('#next').click();
	await page.locator('#check').click();
	await expect(page.locator('.verdict')).toContainText(block[1].why);
	await page.locator('#next').click();
	for (const l of block.slice(2)) {
		await expect(page.locator('h1')).toHaveText(l.goal);
		await line.fill(l.text);
		await line.press('Enter');
		await expect(page.locator('.row.right')).toHaveText(l.text);
		await page.locator('#next').press('Enter');
	}
	await expect(page.locator('h1')).toContainText(`${block.length - 1} de ${block.length}`);
	await page.locator('#to-menu').click();
	await expect(page).toHaveURL(/\/cpmpractico\/$/);
	await page.reload();
	await expect(page.locator('.blocks li').nth(6)).toContainText(`Bien: ${block.length - 1} de ${block.length}`);
	await expect(page.locator('section > .strip .failed'), 'the case that went wrong').toHaveCount(1);
});

test('aleman/endungen: a round of gaps', async ({ page }) => {
	await open(page, '/aleman/endungen/');
	await until(() => page.locator('.btn-go').click({ timeout: 1000 }), page.locator('.gap').first());
	for (let n = 0; n < 60 && !(await page.locator('.res-title').isVisible()); n++) {
		if (await page.locator('.btn-next').isVisible()) await page.locator('.btn-next').click();
		else await page.locator('.choice:enabled').first().click();
	}
	await expect(page.locator('.res-title')).toBeVisible();
	await expect.poll(async () => Object.keys((await saved(page, 'endungen-v1'))?.mastery ?? {}).length).toBeGreaterThan(0);
});

const byText = (qs) => { const m = new Map(); for (const q of qs) m.set(q.q, [...(m.get(q.q) ?? []), ...[q.a].flat().map((i) => q.o[i])]); return m; };
for (const [path, key, bank, exam, start] of [
	['com', 'com-logica-v1', [...Q_L0, ...Q_L1], 'Mock exam', 'Start'], ['cpm2', 'cpm-parcial2-v1', [...Q1, ...Q2], 'Simulacro', 'Empezar'], ['cpmfinal', 'cpm-final-v1', [...Q0, ...Q1, ...Q2], 'Simulacro', 'Empezar']
]) test(path + ': practise, then a mock exam', async ({ page }) => {
	const answers = byText(bank);
	await language(page, path === 'com' ? 'en' : 'es');
	await open(page, `/${path}/`);
	const nav = page.locator('header nav button');
	await until(() => nav.nth(2).click({ timeout: 1000 }), page.locator('main .btn').first());
	await until(() => page.locator('main .btn').first().click({ timeout: 1000 }), page.locator('.qtext'));
	let marked = 0;
	for (let n = 0; n < 40 && (await page.locator('.qtext').count()); n++) {
		const right = answers.get(await page.locator('.qtext').innerText()) ?? [], options = page.locator('.opt'), texts = await options.locator('span:last-child').allInnerTexts();
		const picks = texts.map((t, i) => (right.includes(t) ? i : -1)).filter((i) => i >= 0);
		for (const i of picks.length ? picks : [0]) await options.nth(i).click();
		await page.locator('.conf .btn').first().click();
		if (picks.length) { await expect(page.locator('.opt.wrong')).toHaveCount(0); marked++; }
		await page.locator('main .btn:visible').last().click();
	}
	expect(marked).toBeGreaterThan(0);
	await expect.poll(async () => Object.keys((await saved(page, key))?.q ?? {}).length).toBeGreaterThan(0);

	await nav.filter({ hasText: exam }).click();
	await page.locator('main .btn', { hasText: start }).click();
	await expect(page.locator('.timer')).toBeVisible();
	const total = await page.locator('.navgrid button').count();
	await page.locator('.opt').first().click();
	await expect(page.locator('.navgrid .ans')).toHaveCount(1);
	const submit = page.locator('main > .row > .btn');
	await submit.click(); await submit.click();
	await expect(page.locator('.kpi').nth(1)).toHaveText(new RegExp(`^[01] / [01] / ${total - 1}$`));
	await page.reload();
	await expect.poll(async () => (await saved(page, key)).sims.length).toBe(1);
});

test('the archived first midterm still opens and asks', async ({ page }) => {
	await open(page, '/archivo/cpm-partial-exam-game/');
	const nav = page.locator('header nav button');
	await until(() => nav.nth(2).click({ timeout: 1000 }), page.locator('main .btn').first());
	await until(() => page.locator('main .btn').first().click({ timeout: 1000 }), page.locator('.qtext'));
	await page.locator('.opt').first().click();
});

test('sistemamayor: the right word goes on, a wrong one shows it', async ({ page }) => {
	await open(page, '/sistemamayor/');
	await until(() => page.getByRole('button', { name: /Ronda rápida/ }).click({ timeout: 1000 }), page.locator('.number'));
	const input = page.locator('input[type=text], input:not([type])').first();
	for (const ok of [true, false, true]) {
		const n = (await page.locator('.number').innerText()).trim();
		await input.fill(ok ? SISTEMA_MAYOR[n] : 'nada de eso'); await input.press('Enter');
		await expect(page.locator('main, body').first()).toContainText(ok ? 'Correcto' : `Era "${SISTEMA_MAYOR[n]}"`);
		await expect(page.locator('.number')).not.toHaveText(n, { timeout: 5000 });
	}
});

test('dniletter: the round of 23, with its letters', async ({ page }) => {
	await open(page, '/dniletter/');
	await until(() => page.locator('.mode-main').click({ timeout: 1000 }), page.locator('.prompt-num'));
	let last = '–';
	for (let i = 0; i < 23; i++) {
		await expect(page.locator('.prompt-num')).not.toHaveText(last);
		last = await page.locator('.prompt-num').innerText();
		// It takes answers once the number has been painted.
		await page.evaluate(() => new Promise((r) => { requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))); }));
		await page.keyboard.press(LETTERS[+last]);
	}
	await expect(page.locator('#result-title')).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.locator('.mode-main .best')).toContainText('Mejor');
});

test('dni: hears it out, answers and is timed', async ({ page }) => {
	await open(page, '/dni/');
	await until(() => page.locator('.btn-start').click({ timeout: 1000 }), page.locator('.digits'));
	// Enter goes on from group to group until everything is hidden.
	await expect(async () => { await page.keyboard.press('Enter'); await expect(page.locator('.digits')).toHaveText(/^[?\s]+$/, { timeout: 300 }); }).toPass({ timeout: 20_000 });
	await expect(async () => { await page.keyboard.press('Z'); await expect(page.locator('.result-line')).toBeVisible({ timeout: 300 }); }).toPass({ timeout: 40_000 });
	const digits = (await page.locator('.digits').getAttribute('aria-label')), letter = LETTERS[+digits % 23];
	await expect(page.locator('.result-line')).toContainText(letter === 'Z' ? 'Correcto' : `Era la ${letter}`);
});

for (const path of ['notes', 'escalas', 'session']) test(`music/${path}: starts and can be left`, async ({ page }) => {
	await open(page, `/music/${path}/`);
	const menu = page.locator('#menu-title, #plan-title'), playing = page.locator('.screen').filter({ hasNot: menu });
	await until(() => page.locator('.start').first().click({ timeout: 1000 }), playing);
	await page.waitForTimeout(700);
	if (path === 'session') { const end = page.locator('#screen-run button').last(); await page.getByRole('button', { name: 'Terminar la sesión' }).click(); await page.getByRole('button', { name: /¿Terminar ya/ }).click(); await expect(end).toBeHidden(); }
	else await expect(async () => { if (!(await menu.isVisible())) await page.keyboard.press('Escape'); await expect(menu).toBeVisible({ timeout: 500 }); }).toPass({ timeout: 10_000 });
});

/** A session under way whose first stage has `sec` seconds left. */
async function sessionWith(page, stages, sec) {
	await page.addInitScript(() => { navigator.requestMIDIAccess = async () => ({ inputs: new Map([['1', { type: 'input', state: 'connected', name: 'Piano' }]]), onstatechange: null }); });
	await open(page, '/music/session/');
	const run = page.locator('#screen-run');
	await until(async () => { if (!(await run.isVisible())) await page.locator('#start').click({ timeout: 1000 }); }, run);
	await expect(shown(page).getByRole('button', { name: 'Empezar' })).toBeVisible();
	await page.waitForTimeout(300);
	await page.goto('/404.html');
	await page.evaluate(async ({ stages, sec }) => {
		const db = await new Promise((ok) => { const r = indexedDB.open('jorgellaneza', 1); r.onsuccess = () => ok(r.result); });
		const s = db.transaction('kv', 'readwrite').objectStore('kv'), key = 'music-session-v1';
		await new Promise((ok) => { const g = s.get(key); g.onsuccess = () => {
			const d = JSON.parse(g.result), now = Date.now();
			Object.assign(d.run, { stages, idx: 0, acc: stages[0].min * 60000 - sec * 1000, seg: now, base: stages.map(() => 0), from: { 0: now }, played: {} });
			s.put(JSON.stringify(d), key).onsuccess = ok;
		}; });
		db.close();
	}, { stages, sec });
	await open(page, '/music/session/');
	await expect(page.locator('#screen-run')).toBeVisible();
}
const ESCALAS = { id: 'escalas', name: 'Escalas', what: '', min: 3, link: '/music/escalas/' }, LECTURA = { id: 'lectura', name: 'Lectura', what: '', min: 5, link: '/music/notes/' };
const shown = (page) => page.frameLocator('.stage-app:not([hidden])');

test('music/session: opens each app, starts it and goes on to the next by itself', async ({ page }) => {
	await sessionWith(page, [ESCALAS, LECTURA, { id: 'teoria', name: 'Teoría', what: 'Un ejercicio', min: 5, link: null }], 8);
	await expect(page.locator('.notice')).toContainText('Después: Lectura');
	await expect(shown(page).getByRole('button', { name: 'Empezar' })).toBeVisible();
	await expect(shown(page).locator('a.home-link[href="/music/"]')).toHaveCount(0);
	await expect(page.locator('.stage-app')).toHaveCount(2);
	await expect(page.locator('.rail-plan .now')).toContainText('Lectura', { timeout: 15_000 });
	await expect(page.locator('.stage-app')).toHaveCount(1);
	await expect(shown(page).getByRole('button', { name: 'Terminar la sesión' })).toBeVisible();
	await expect(shown(page).locator('#menu-title')).toBeHidden();
	await page.getByRole('button', { name: '2 min más' }).click();
	await expect(page.locator('.rail-plan .now')).toContainText('7 min');
	await page.getByRole('button', { name: 'Siguiente etapa' }).click();
	await expect(page.locator('.stage-app')).toHaveCount(0);
	await expect(page.getByRole('heading', { name: 'Teoría' })).toBeVisible();
});

test('music/session: Ritmos opens an exercise in its own frame', async ({ page }) => {
	await sessionWith(page, [{ id: 'tecnica', name: 'Técnica', what: '', min: 5, link: '/music/polirritmos/' }], 200);
	const url = () => page.frames().map((f) => f.url()).find((u) => u.includes('polirritmos'));
	await expect.poll(url).toContain('#/');
	await expect(shown(page).locator('.rail-plan')).toHaveCount(0);
});

test('music/session: waits for the take under way before moving on', async ({ page }) => {
	await sessionWith(page, [ESCALAS, LECTURA], 6);
	await shown(page).locator('button.start').click();
	await expect(page.locator('.notice')).toContainText('acaba la toma', { timeout: 15_000 });
	await expect(page.locator('.rail-plan .now')).toContainText('Escalas');
	await shown(page).locator('body').press('Escape');
	await expect(page.locator('.rail-plan .now')).toContainText('Lectura', { timeout: 5000 });
});

test('music/polirritmos: listen, tap the first exercise with the keyboard, leave it and get a mark', async ({ page }) => {
	await open(page, '/music/polirritmos/');
	await until(() => page.locator('.next .btn').click({ timeout: 1000 }), page.getByRole('button', { name: 'Escuchar' }));
	await page.getByRole('button', { name: 'Escuchar' }).click();
	await expect(page.getByRole('button', { name: 'Parar' })).toBeVisible();
	await page.getByRole('button', { name: 'Parar' }).click();
	await page.keyboard.press('Enter');
	const stand = page.locator('.stand');
	await expect(stand).toHaveAttribute('data-on', 'true');
	await expect(page).toHaveURL(/#\/t\//);
	await page.keyboard.press('Escape');
	await expect(stand).toHaveAttribute('data-on', 'false');
	await expect(page).toHaveURL(/#\/i\//);
	// A take played by the page's own clock: with the line in sight, each hand on its notes.
	await page.getByRole('button', { name: 'Solo la derecha' }).click();
	await page.keyboard.press('Enter');
	await page.evaluate(() => new Promise((done) => {
		const lit = new Set();
		const look = () => {
			if (document.querySelector('.score')) { done(); return; }
			const now = document.querySelectorAll('.stand[data-on="true"] .voice.R g.lit ellipse');
			if (!document.querySelector('.count')?.textContent) for (const n of now) if (!lit.has(n)) { lit.add(n); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'j', code: 'KeyJ', bubbles: true })); setTimeout(() => lit.delete(n), 300); }
			requestAnimationFrame(look);
		};
		look();
	}));
	expect(Number(await page.locator('.score').textContent())).toBeGreaterThan(50);
	expect(await page.locator('.sheet .tap').count()).toBeGreaterThan(0); // a vertical line has no width: never "visible"
});

test('music/polirritmos: the hands can be changed over and back, and Back leaves for the list', async ({ page }) => {
	await open(page, '/music/polirritmos/');
	await until(() => page.locator('summary', { hasText: 'Polirritmos' }).click({ timeout: 1000 }), page.getByRole('link', { name: 'Tres contra dos', exact: false }).first());
	await page.locator('.row', { hasText: 'Tres contra dos' }).first().click();
	await page.getByRole('button', { name: 'Cambiar las manos' }).click();
	await expect(page).toHaveURL(/3%3A2x$/);
	await expect(page.locator('.sheet .staff')).toHaveAttribute('aria-label', /^derecha: 2 golpes, izquierda: 3 golpes/);
	await page.getByRole('button', { name: 'Cambiar en marcha' }).click();
	await page.getByRole('button', { name: 'Empezar' }).click();
	await expect(page.locator('.stand')).toHaveAttribute('data-on', 'true');
	await page.goBack();
	await page.getByRole('button', { name: 'Volver a las manos de antes' }).click();
	await expect(page).toHaveURL(/3%3A2$/);
	await page.goBack();
	await expect(page.locator('.next')).toBeVisible();
});

for (const [width, height] of [[375, 667], [390, 844], [667, 375]]) test(`music/polirritmos: on a ${width}x${height} phone the list, the sheet and the pads are in reach`, async ({ page }) => {
	await page.setViewportSize({ width, height });
	await open(page, '/music/polirritmos/');
	await expect(page.locator('.next .btn')).toBeInViewport({ ratio: 1 });
	await until(() => page.locator('.row', { hasText: 'Galope' }).first().click({ timeout: 1000 }), page.locator('.stand'));
	await expect(page.locator('.folder')).toBeHidden();
	await expect(page.locator('.stand h2')).toHaveText('Galope');
	await page.getByRole('button', { name: 'Ritmo siguiente' }).click();
	await expect(page.locator('.stand h2')).toHaveText('Galope invertido');
	await page.getByRole('button', { name: 'Dos manos con guía' }).click();
	await page.getByRole('button', { name: 'Empezar' }).click();
	await expect(page.locator('.stand')).toHaveAttribute('data-on', 'true');
	for (const part of ['.sheet .staff', '.pad.L', '.pad.R', '.leave']) await expect(page.locator(part), part).toBeInViewport({ ratio: 0.98 });
	await page.locator('.leave').click();
	await page.goBack();
	await expect(page.locator('.folder')).toBeVisible();
	expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
});

for (const allowed of [true, false]) test('music/canto: ' + (allowed ? 'listens and can be left' : 'says so when the microphone is refused'), async ({ page }) => {
	await page.addInitScript((ok) => {
		navigator.mediaDevices.getUserMedia = async () => {
			if (!ok) throw new DOMException('no', 'NotAllowedError');
			const ac = new AudioContext(), tone = ac.createOscillator(), out = ac.createMediaStreamDestination();
			tone.connect(out); tone.start();
			return out.stream;
		};
	}, allowed);
	await open(page, '/music/canto/');
	const start = page.locator('.start').first();
	await expect(start, 'first the voice has to be chosen').toBeDisabled();
	await expect(async () => { await page.locator('input[name=voice]').first().check({ force: true, timeout: 1000 }); await expect(start).toBeEnabled({ timeout: 500 }); }).toPass({ timeout: 20_000 });
	await start.click();
	if (!allowed) { await expect(page.locator('body')).toContainText('No me has dado permiso para el micrófono'); return; }
	await expect(page.locator('#screen-sing')).toBeVisible();
	await page.waitForTimeout(700);
	await page.keyboard.press('Escape');
	await expect(page.locator('#screen-sing')).toBeHidden();
});

test('mpproductions: the contact form sends what was written and says how it went', async ({ page, context }) => {
	const sent = [];
	let ok = false;
	await context.route('https://api.web3forms.com/**', (r) => { sent.push(r.request().postData()); return r.fulfill({ status: ok ? 200 : 500, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ success: ok }) }); });
	await language(page, 'en');
	await open(page, '/mpproductions/');
	const form = page.locator('#contact-form');
	await form.locator('[type=submit]').click();
	expect(sent, 'nothing is sent empty').toHaveLength(0);
	const fill = async () => { for (const f of await form.locator('input:visible, textarea:visible').all()) { const t = await f.getAttribute('type'); if (t === 'submit' || t === 'checkbox') continue; await f.fill(t === 'email' ? 'ana@example.com' : 'Hello there'); } for (const s of await form.locator('select:visible').all()) await s.selectOption({ index: 1 }); };
	ok = true;
	await fill(); await form.locator('[type=submit]').click();
	await expect(page.locator('#contact .form-note')).toContainText('Thanks');
	expect(sent).toHaveLength(1);
	expect(sent[0]).toContain('ana@example.com');
});

test('avldance and infofiesta draw something', async ({ page }) => {
	for (const p of ['/avldance/', '/infofiesta/']) {
		await open(page, p);
		await expect(page.locator('canvas').first()).toBeVisible();
		await page.waitForTimeout(500);
	}
});

test('ed: a game is played to the end, a trace is filled in, and a paper is marked and handed in', async ({ page }) => {
	await page.goto('/ed/');
	await until(() => page.getByRole('button', { name: /Algoritmo de Dijkstra/ }).click(), page.getByRole('button', { name: 'No lo sé' }));
	// A wrong node is noted, and the rest of the game is given away.
	await page.getByRole('button', { name: 'A', exact: true }).click();
	const result = page.getByRole('button', { name: 'Otra partida' });
	while (!(await result.count())) {
		await page.getByRole('button', { name: 'No lo sé' }).click();
		await page.getByRole('button', { name: /^(Seguir|Ver resultado)$/ }).click();
	}
	await page.goBack();
	await page.getByRole('button', { name: /Algoritmo de Dijkstra/ }).click();
	await page.getByRole('button', { name: 'En tabla, como en el examen' }).click();
	await page.getByRole('button', { name: 'Corregir' }).click();
	await expect(page.getByRole('status')).toContainText('Celdas mal');
	while (await page.getByRole('button', { name: 'Ver este paso' }).count()) await page.getByRole('button', { name: 'Ver este paso' }).click();
	await expect(page.getByRole('status')).toContainText('Terminada');
	await page.goBack();
	await page.getByRole('button', { name: 'Sacar un examen nuevo' }).click();
	await page.getByRole('button', { name: 'Ver la solución' }).first().click();
	await page.getByRole('button', { name: 'Bien', exact: true }).click();
	await page.locator('fieldset input').first().check();
	await expect(page.locator('.clock')).toBeVisible();
	await page.getByRole('button', { name: 'Entregar y ver la nota' }).click();
	await expect(page.locator('.clock'), 'the clock stops').toHaveCount(0);
	await expect(page.getByText(/Nota: .+ sobre 10/)).toBeVisible();
	await page.reload();
	await expect(page.getByText(/Nota: .+ sobre 10/)).toBeVisible();
});
