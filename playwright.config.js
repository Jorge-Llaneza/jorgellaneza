import { defineConfig } from '@playwright/test';

// The built site in a real browser. Run "npm run build" first.
const port = +(process.env.PORT || 4810);
export default defineConfig({
	testDir: 'tests/e2e',
	outputDir: 'test-results/e2e',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	workers: +(process.env.WORKERS ?? 4),
	timeout: 180_000, // slow computers: GitHub's, or a laptop on battery
	reporter: process.env.CI ? [['github'], ['list']] : 'line',
	// The Chrome that is already installed; no browser download. Muted: the games play sounds, and speak with the voice of Windows, which --mute-audio doesn't stop.
	use: { channel: 'chrome', launchOptions: { args: ['--mute-audio', '--disable-speech-api'] }, baseURL: 'http://localhost:' + port, locale: 'es-ES', timezoneId: 'Europe/Madrid', trace: 'retain-on-failure' },
	webServer: { command: `node tests/server.js build ${port}`, port, reuseExistingServer: !process.env.CI }
});
