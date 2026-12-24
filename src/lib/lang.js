// Language of every page. Spanish unless listed here.
const ENGLISH = new Set(['/', '/404.html', '/com', '/mpproductions', '/music', '/music/notes', '/notes']);
export const langOf = (route) => (ENGLISH.has(route) ? 'en' : 'es');
