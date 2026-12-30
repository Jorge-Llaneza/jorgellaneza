// Which language a page is written in, and which one the visitor reads it in.
//
// Every text lives in the code in the language its app was written in, wrapped in the app's `tr`
// (see texts() below); the other language is a catalog next to the app. Pages are prerendered as
// written. In the browser, the script in app.html settles the language before anything is painted
// and leaves it in <html data-lang>, and it doesn't change until the page is loaded again: that is
// why `tr` works anywhere, constants of a module included.

// The ones the site offers. Asturian is unfinished, so it has to be chosen: the browser's list doesn't select it.
export const LANGS = { en: 'English', es: 'Español', ast: 'Asturianu' };

// What a language reads where it has no text of its own.
const FALLBACK = { ast: 'es' };

// Written in English. The rest, in Spanish.
const ENGLISH = new Set(['/', '/404.html', '/com', '/mpproductions', '/music', '/music/notes', '/notes']);
export const writtenIn = (route) => (ENGLISH.has(route) ? 'en' : 'es');

// The German games explain German in Spanish: they have no English version.
// Asturian leaves out the whole of /aleman/, the menu included, and the archive.
export const isTranslated = (route, to = lang) =>
  !(to === 'ast' ? /^\/(aleman|worts|archivo)(\/|$)/ : /^\/(aleman\/|worts$)/).test(route ?? '');

/** The visitor's language; null while prerendering (and in tests that import a module on its own). */
export const lang = typeof document === 'undefined' ? null : document.documentElement.dataset.lang ?? null;

/** The language for what only exists in Spanish and English: summaries, banks, number formats. */
export const fallbackLang = FALLBACK[lang] ?? lang;

/** Language `route` is shown in. */
export const langOf = (route) => (lang && isTranslated(route) ? lang : writtenIn(route));

/** For dates and numbers in the language of an app written in `source`. */
export const localeOf = (source) => ({ es: 'es-ES', en: 'en-GB' })[fallbackLang ?? source];

export function setLang(to) {
  document.cookie = `lang=${to}; path=/; max-age=31536000; samesite=lax`;
  location.reload();
}

/**
 * The `tr` of an app written in `source`; `catalogs` has the other languages: { en: { text: translation } }.
 * A text missing in the visitor's language comes from its fallback, or else as written.
 * tr('Quedan {n} notas', { n }) gives the text in the visitor's language, with its gaps filled in.
 */
export function texts(source, catalogs) {
  const [own, other] = [lang, fallbackLang].map((l) => (l && l !== source ? catalogs[l] : null));
  return (text, values) => {
    const out = own?.[text] ?? other?.[text] ?? text;
    return values ? out.replace(/\{(\w+)\}/g, (gap, name) => (name in values ? values[name] : gap)) : out;
  };
}

/** A number, already turned into text or not, with the decimal mark of the language. `source`: the one the app was written in. */
export const decimal = (n, source = 'es') => ((fallbackLang ?? source) === 'es' ? String(n).replace('.', ',') : String(n));
