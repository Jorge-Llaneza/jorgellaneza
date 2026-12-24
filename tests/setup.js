// The site as it was before SvelteKit, unpacked from git into tests/.legacy (gitignored). It is
// the reference every parity test compares against.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const COMMIT = '3d06071';
const DIR = 'tests/.legacy';

export default function setup() {
	if (!fs.existsSync('build/index.html')) throw new Error('Run "npm run build" first: the tests compare build/ with the old site.');
	if (fs.existsSync(DIR + '/kv.js')) return;
	fs.mkdirSync(DIR, { recursive: true });
	const tar = execFileSync('git', ['archive', '--format=tar', COMMIT], { maxBuffer: 1 << 28 });
	execFileSync('tar', ['-x', '-C', DIR], { input: tar });
	// A fix to escalas that was written before the migration but not committed yet.
	const f = DIR + '/music/escalas/script.js';
	fs.copyFileSync('tests/legacy-escalas.js', f);
}
