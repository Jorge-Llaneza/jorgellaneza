import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [sveltekit()],
	test: {
		include: ['tests/unit/**/*.test.js'],
		// The days of streaks and calendars are local ones: the clock goes back and forward here, as at home.
		env: { TZ: 'Europe/Madrid' },
		restoreMocks: true,
		// Some go through every word many times, and GitHub's machines are slower.
		testTimeout: 30_000,
		coverage: {
			// Logic only: components and pages are tested in a browser (tests/e2e).
			include: ['src/**/*.js'],
			exclude: ['**/data*.js', 'src/routes/**/+*.js'],
			reporter: ['text-summary', 'html'],
			reportsDirectory: 'coverage'
		}
	}
});
