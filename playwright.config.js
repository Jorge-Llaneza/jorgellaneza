import { defineConfig } from '@playwright/test';

export default defineConfig({
	testDir: 'tests',
	testMatch: '*.spec.js',
	globalSetup: './tests/setup.js',
	fullyParallel: true,
	workers: +(process.env.WORKERS ?? 4),
	timeout: 240_000,
	reporter: 'line',
	// The Chrome that is already installed; no browser download. Muted: the games play sounds.
	use: { channel: 'chrome', launchOptions: { args: ['--mute-audio'] }, locale: 'es-ES', timezoneId: 'Europe/Madrid' },
	webServer: [
		{ command: 'node tests/server.js tests/.legacy 4801', port: 4801, reuseExistingServer: true },
		{ command: `node tests/server.js ${process.env.BUILD || 'build'} ${process.env.PORT || 4802}`, port: +(process.env.PORT || 4802), reuseExistingServer: true }
	]
});
