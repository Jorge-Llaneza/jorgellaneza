// The catalogs of the two languages: every text has its translation, and none is left over.
import { test, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse } from 'svelte/compiler';
import * as acorn from 'acorn';

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : path.join(d, e.name));
const gaps = (s) => [...new Set([...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]))].sort().join();

/** The first argument of every tr('…') in a file. */
function keysOf(file) {
	const src = fs.readFileSync(file, 'utf8'), keys = [];
	const visit = (n) => {
		if (Array.isArray(n)) { n.forEach(visit); return; }
		if (!n || typeof n !== 'object') return;
		if (n.type === 'CallExpression' && n.callee.name === 'tr') {
			const strings = (a) => a.type === 'Literal' ? [a.value] : a.type === 'ConditionalExpression' ? [...strings(a.consequent), ...strings(a.alternate)] : [];
			keys.push(...strings(n.arguments[0]));
		}
		for (const k in n) if (k !== 'loc' && k !== 'parent') visit(n[k]);
	};
	visit(file.endsWith('.svelte') ? parse(src, { modern: true }) : acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module' }));
	return keys;
}

test('every text has a translation with the same gaps, and none is left over', async () => {
	const wrong = [], used = new Map();
	// Some keys reach tr() from data (a plan, the source of a question): it is enough that they are written somewhere.
	const code = walk('src').filter((x) => /\.(js|svelte)$/.test(x) && !/[\\/](en|es|ast)\.js$/.test(x)).map((x) => fs.readFileSync(x, 'utf8')).join('\n');
	const written = (k) => ['"', "'"].some((q) => code.includes(q + k + q));
	for (const f of walk('src').filter((x) => /\.(js|svelte)$/.test(x))) {
		const from = /import \{ tr \} from '(.+?)'/.exec(fs.readFileSync(f, 'utf8'))?.[1];
		if (!from) continue;
		const dir = path.dirname(from.startsWith('#lib') ? from.replace('#lib', 'src/lib') : path.join(path.dirname(f), from));
		// A few shared texts have their catalog inside i18n.js: no files here. Asturian's is checked like the others.
		for (const file of ['en.js', 'es.js', 'ast.js'].map((x) => path.join(dir, x)).filter((x) => fs.existsSync(x))) {
			const catalog = (await import(pathToFileURL(path.resolve(file)).href)).default;
			if (!used.has(file)) used.set(file, { catalog, keys: new Set() });
			for (const k of keysOf(f)) {
				used.get(file).keys.add(k);
				if (!(k in catalog)) wrong.push(`${f}: ${file} has no translation for "${k}"`);
				else if (gaps(k) !== gaps(catalog[k])) wrong.push(`${f}: other gaps in "${catalog[k]}"`);
			}
		}
	}
	for (const [file, { catalog, keys }] of used) for (const k in catalog) if (!keys.has(k) && !written(k)) wrong.push(`${file}: nobody uses "${k}"`);
	expect(wrong).toEqual([]);
});

test('every question and flashcard has its translation', async () => {
	const load = async (...files) => Object.assign({}, ...(await Promise.all(files.map((f) => import('../../src/' + f)))));
	const cpm = await load('lib/study/cpm/data1.js', 'lib/study/cpm/data2.js', 'lib/study/cpm/data-extra.js'), t1to5 = await load('routes/cpmfinal/data0.js'), com = await load('routes/com/data-l0.js', 'routes/com/data-l1.js', 'routes/com/data-extra.js'), old = await load('routes/archivo/cpm-partial-exam-game/data.js');
	const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
	for (const [file, questions, fronts] of [
		['lib/study/cpm/bank1to5.en.js', t1to5.Q0, t1to5.F0.map((c) => c[1])],
		['lib/study/cpm/bank1to5.en.js', old.Q, old.F.map((c) => c.f)],
		['lib/study/cpm/bank6to8.en.js', [...cpm.Q1, ...cpm.Q2], cpm.F_RAW.map((c) => c[1])],
		['routes/com/bank.es.js', [...com.Q_L0, ...com.Q_L1], com.F_RAW.map((c) => c[1])]
	]) {
		const bank = (await import('../../src/' + file)).default;
		expect(Object.keys(bank.questions).sort(), file).toEqual([...new Set(questions.map((q) => 'q' + hash(q.q + '|' + q.o.join('|'))))].sort());
		expect(Object.keys(bank.cards).sort(), file).toEqual([...new Set(fronts.map((f) => 'f' + hash(f)))].sort());
		expect(Object.values(bank.questions).concat(Object.values(bank.cards).flat()).every((x) => x.length > 0)).toBe(true);
	}
});
