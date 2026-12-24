// Words, templates and questions: the arrays the apps import are the ones the old pages loaded.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import vm from 'node:vm';

// Functions are compared by what they answer: the test runner reprints their code.
const table = (f) => [0, 1, 2, 3, 4].flatMap((x) => [0, 1, 2, 3, 4].flatMap((y) => [0, 1, 2, 3, 4].map((z) => { try { return String(f(x, y, z)); } catch (e) { return 'error'; } }))).join();
const plain = (x) => JSON.parse(JSON.stringify(x, (k, v) => (typeof v === 'function' ? table(v) : v instanceof RegExp ? String(v) : v)));
/** The globals an old script leaves behind. */
function globals(...files) {
	const names = new Set(), code = files.map((f) => fs.readFileSync('tests/.legacy/' + f, 'utf8')).join('\n;\n');
	for (const m of code.matchAll(/^(?:const|let|var) (\w+)/gm)) names.add(m[1]);
	return vm.runInNewContext(code + `\n;({${[...names].join(',')}})`, { console, window: {} });
}
const CASES = [
	[['aleman/sustantivos/data.js'], ['src/routes/aleman/sustantivos/data.js']],
	[['aleman/verbos/data.js'], ['src/routes/aleman/verbos/data.js']],
	[['aleman/worts/data.js'], ['src/routes/aleman/worts/data.js']],
	[['aleman/endungen/data.js'], ['src/routes/aleman/endungen/data.js']],
	[['sistemamayor/data.js'], ['src/routes/sistemamayor/data.js']],
	[['com/data-l0.js', 'com/data-l1.js'], ['src/routes/com/data-l0.js', 'src/routes/com/data-l1.js']],
	[['cpm2/data1.js', 'cpm2/data2.js', 'cpm2/data-extra.js'], ['src/lib/study/cpm/data1.js', 'src/lib/study/cpm/data2.js', 'src/lib/study/cpm/data-extra.js']],
	[['cpmfinal/data0.js'], ['src/routes/cpmfinal/data0.js']]
];
for (const [old, now] of CASES) test('data of ' + old[0], async () => {
	const a = globals(...old), b = Object.assign({}, ...(await Promise.all(now.map((f) => import('../' + f)))));
	const shared = Object.keys(b).filter((k) => k !== 'default');
	expect(shared.length).toBeGreaterThan(0);
	for (const k of shared) { expect(Object.keys(a), k).toContain(k); expect(plain(b[k]), k).toEqual(plain(a[k])); }
	for (const k of Object.keys(a)) if (Array.isArray(a[k])) expect(shared, 'every old array is still there').toContain(k);
});
