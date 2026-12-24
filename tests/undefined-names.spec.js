import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import * as acorn from 'acorn';
import { compile } from 'svelte/compiler';

// Moving code between files makes it easy to forget an import, and that only fails when the line runs.
// Every name used in src/ has to be declared or imported in its own file, or be a browser global.
const GLOBALS = new Set(`$state $derived $effect $props undefined TextEncoder Notification THREE NaN Infinity Object Array String Number Boolean Math Date JSON RegExp Error TypeError Map Set WeakMap Promise Symbol Proxy Intl
parseInt parseFloat isNaN isFinite encodeURIComponent decodeURIComponent structuredClone
window document navigator location history screen console performance fetch indexedDB localStorage sessionStorage matchMedia getComputedStyle confirm alert
setTimeout clearTimeout setInterval clearInterval requestAnimationFrame cancelAnimationFrame addEventListener removeEventListener innerWidth innerHeight devicePixelRatio scrollTo
URL URLSearchParams Blob File FileReader Image Audio AudioContext AudioParam AudioWorkletNode OfflineAudioContext CustomEvent Event FormData IntersectionObserver ResizeObserver MediaMetadata
HTMLElement Element Node SpeechSynthesisUtterance speechSynthesis AbortController crypto CSS Float32Array Uint8Array Uint32Array Int16Array Float64Array ArrayBuffer Uint8ClampedArray Uint16Array Int32Array Int8Array arguments`.split(/\s+/));

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : path.join(d, e.name));

function namesIn(code) {
	const declared = new Set(), used = new Map();
	const pattern = (p) => {
		if (!p) return;
		if (p.type === 'Identifier') declared.add(p.name);
		else if (p.type === 'ObjectPattern') for (const x of p.properties) pattern(x.value ?? x.argument);
		else if (p.type === 'ArrayPattern') p.elements.forEach(pattern);
		else if (p.type === 'AssignmentPattern') pattern(p.left);
		else if (p.type === 'RestElement') pattern(p.argument);
	};
	const visit = (n, parent, key) => {
		if (Array.isArray(n)) { n.forEach((x) => visit(x, parent, key)); return; }
		if (!n || typeof n.type !== 'string') return;
		if (n.type === 'VariableDeclarator') pattern(n.id);
		if (/Function/.test(n.type)) { pattern(n.id); n.params.forEach(pattern); }
		if (/^Class/.test(n.type)) pattern(n.id);
		if (n.type === 'CatchClause') pattern(n.param);
		if (/^Import.*Specifier$/.test(n.type)) { declared.add(n.local.name); return; }
		if (n.type === 'Identifier') {
			const label = /^(Property|MethodDefinition|PropertyDefinition)$/.test(parent.type) && key === 'key' && !parent.computed && !parent.shorthand;
			const member = parent.type === 'MemberExpression' && key === 'property' && !parent.computed;
			const other = /^(ExportSpecifier|LabeledStatement|BreakStatement|ContinueStatement|MetaProperty)$/.test(parent.type) && !(parent.type === 'ExportSpecifier' && key === 'local');
			if (!label && !member && !other) used.set(n.name, n.loc.start.line);
			return;
		}
		for (const k in n) if (k !== 'type' && k !== 'loc') visit(n[k], n, k);
	};
	visit(acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'module', locations: true }), {}, '');
	return [...used].filter(([name]) => !declared.has(name) && !GLOBALS.has(name));
}

test('no name is used without being declared or imported', () => {
	const missing = [];
	for (const f of walk('src').filter((x) => x.endsWith('.js'))) for (const [name, line] of namesIn(fs.readFileSync(f, 'utf8'))) missing.push(`${f}:${line} ${name}`);
	// Components: what the compiler makes of them, markup included.
	for (const f of walk('src').filter((x) => x.endsWith('.svelte'))) for (const [name] of namesIn(compile(fs.readFileSync(f, 'utf8'), { filename: f, generate: 'client' }).js.code)) missing.push(`${f} ${name}`);
	expect(missing).toEqual([]);
});
