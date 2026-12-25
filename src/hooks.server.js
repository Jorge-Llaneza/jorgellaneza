import { isTranslated, writtenIn } from '#lib/lang.js';

// Pages without JavaScript: nothing would show them again.
const STATIC = new Set(['/404.html', '/cpm', '/notes', '/escalas', '/worts']);

/** @type {import('@sveltejs/kit').Handle} */
export function handle({ event, resolve }) {
  const route = event.route.id;
  return resolve(event, {
    transformPageChunk: ({ html }) => html.replace('%lang%', writtenIn(route)).replace('%translated%', isTranslated(route) && !STATIC.has(route))
  });
}
