import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	// CSS goes out as it is written: the minifier rewrites values, and Pages compresses it anyway.
	build: { cssMinify: false },
	plugins: [
		sveltekit({
			adapter: adapter({ pages: 'build', assets: 'build' }),
			compilerOptions: {
				// The drag surfaces, canvases and keyboards of these apps handle their own access.
				warningFilter: (w) => !w.code.startsWith('a11y_')
			},
			// 404.html is served at any depth, so its CSS can't be linked with relative paths.
			paths: { relative: false },
			// Don't ask the server every hour whether there is a new version.
			version: { pollInterval: 0 },
			prerender: {
				handleHttpError: ({ path, message }) => {
					// teaching/ is not part of the app: it is copied as it is from static/.
					if (path.startsWith('/teaching/')) return;
					throw new Error(message);
				},
				handleMissingId: ({ id, message }) => {
					// music/polirritmos keeps its screen in the hash (#/lab): those are not ids.
					if (!id.startsWith('/')) throw new Error(message);
				}
			}
		})
	]
});
