# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

A collection of small sites served from GitHub Pages at the personal domain `jorgellaneza.es`, built with **SvelteKit (Svelte 5, runes) + `adapter-static`**: every page is prerendered to plain HTML and there is no server. JavaScript only, no TypeScript.

```
src/routes/<path>/   one directory per page: +page.svelte, its components, *.svelte.js (state), data, styles.css
src/lib/             what more than one app uses, imported as #lib/...
static/              served as is: icons, manifests, CNAME, images and the whole of teaching/
tests/unit/          logic, data and sync, without a browser (Vitest)
tests/e2e/           the built site in Chrome (Playwright)
```

`npm install` once, then `npm run dev` (live reload), `npm run build` (writes `build/`), `npm run preview`, `npm test` (unit tests), `npm run check` (everything that runs before publishing).

How an app is written:

- **State in a class, markup in components.** The app's class lives in a `*.svelte.js` file (`$state` / `$state.raw` fields, `$derived`, handlers as arrow fields); components receive it as a prop and paint it. Nothing looks elements up by id to change them. Pure logic (scoring, parsers, generators) stays in plain `.js` with no Svelte and no DOM; canvas and Web Audio code too (`trace.js`, `fx.js`, `dance.js`, `sound.js`).
- **Start and stop.** `+page.svelte` does `const app = new App(); onReady(() => app.start());`. `onReady` (`#lib/ready.js`) waits until the saved data is loaded, and what `start()` returns runs when leaving the page. Links between pages don't reload, so that function must stop timers, listeners, MIDI, microphone and AudioContext; `tests/navigation.spec.js` checks it.
- **Addresses and the way back.** A round or exercise has its own address in the hash (`/aleman/verbos/#/blitz`, `/music/escalas/#/practica`, `/music/polirritmos/#/i/3:2`), so Back leaves it and not the app. The classes only call `nav.enter(id)` / `nav.leave()`; the page plugs in `screenRoute` from `#lib/screen-route.js`. The way back is always `HomeLink`, a round "←" top left, whose name (tooltip, screen readers) says where it leads: the root page, the app's hub or, from inside an app, its menu. No other back buttons (no "×", no breadcrumbs).
- **Styles.** `import css from './styles.css?inline'` plus `<Styles {css} />`, so a page's CSS (which styles `body` and `:root`) goes away with the page. A plain `import './styles.css'` would stay for the next one.
- Only `404.html` and the redirect pages have `csr = false` (no JavaScript).
- **Two languages.** See "Languages" below: every text a visitor reads goes through `tr`.

Shared code in `src/lib/`:

- `components/` (`Head`: title, metadata, icons, fonts; `Styles`; `HomeLink`; `LangSwitch`; `Rich`: text with marks; `ArmedButton`: asks before a destructive click; `RedirectPage`), `kv.js` (saved data), `account.js` (the Google session, reactive), `ready.js`, `screen-route.js` (the address of a round, `#/blitz`), `saved.js`, `restart.js` (attachments that replay a CSS animation), `wake-lock.js`, `load-script.js`, `rich.js`, `html.js`, `dates.js`, `math.js`, `random.js`, `lang.js`.
- `german/`: `Game` (rounds, clock, lives, levels), `VocabGame` and `WordsGame` on top of it, components and styles of the four German games.
- `study/`: `StudyBase` (also used by `archivo`), `Study`, `StudyApp.svelte` and its components, texts (`es.js`, `en.js`, chosen in `texts.js`) and styles of `com`, `cpm2` and `cpmfinal`; `study/cpm/` is what the two CPM apps share (questions of topics 6-8, generators, summaries).
- `hub/`: the column menu of `/music/` and `/aleman/` (the front page's palette, one screen; rows on a narrow one). Each hub's `+page.svelte` has its list of apps, icons included.
- `music/`: MIDI (reactive), microphone pitch detection, piano and click sounds, `Chips.svelte`, styles.
- `dni/`: keypad, letters and styles of `dni` and `dniletter`.

The sites (paths are under `src/routes/`, except `teaching`, in `static/teaching/`):

- `mpproductions/` — marketing/landing page for MP Productions (music production outfit). Single-page site with nav toggle, portfolio grid, a contact form that sends via Web3Forms, and a newsletter signup in the "Coming Soon" section that posts to Buttondown (the Buttondown username lives in `ACTION` in `Newsletter.svelte`; while it is still `YOUR_BUTTONDOWN_USERNAME`, the submit is blocked and a not-set-up note shows).
- `sistemamayor/` — a Spanish-language memory-training quiz app for the "sistema mayor" mnemonic technique (number → word associations). `data.js` defines the `SISTEMA_MAYOR` map (string number key → associated Spanish word); `trainer.svelte.js` holds all the quiz logic (state machine across intro/quiz/result screens, shuffled queue with wrong answers re-inserted a few slots ahead, per-question countdown timer, pause/resume, mistake review at the end).
- `aleman/` — a Spanish-language hub page (no saved state) listing the five German games; the root index links only to it. `aleman/sustantivos/`, `aleman/verbos/` and `aleman/worts/` are Spanish-language German vocabulary games sharing one design (levels along a route, combos, Blitz/Überleben modes, ES→DE / DE→ES / mixed). Words live in each one's `data.js`; `worts` was forked from `verbos` and re-themed (Alpine red/green, route Basel → Wien). `aleman/endungen/` is a declension game (adjective endings and possessives) with generated sentences and progress per grammar cell; KV key `endungen-v1`, synced. `aleman/konjugation/` drills 90 irregular verbs by family (present, Präteritum, Partizip II); KV key `konjugation-v1`, synced. `aleman/CLAUDE.md` has the details.
- `archivo/cpm-partial-exam-game/` — archived (not listed on the root index). Spanish-language study app for the theory part of CPM (Comunicación Persona-Máquina, Uniovi): topic summaries, multiple-choice questions with Leitner spaced repetition and +4/−1 scoring, Fitts/Hick/GOMS problem generators, timed mock exams. Questions in `Q` and flashcards in `F`, in `data.js`; problems in `problems.js`. Saves under the KV key `cpm-objetivo8-v1`. `cpm/` is only a redirect to it for old bookmarks and installs.
- `com/` — English-language study app for the logic midterm of Computabilidad (Uniovi, English group). Written in English, with a Spanish version. Split into files: `logic.js` (`LG`: L0/L1 parsers, truth tables, CNF/clausal form, interpretations and AND/OR trees, unification with trace, composition, and the exercise generators in `LG.GEN`), `data-l0.js` / `data-l1.js` (`Q_L0`, `Q_L1`: 306 questions from the slides, mock exams and past exams, topics `p1`–`p3` and `q1`–`q4`), `data-extra.js` (flashcards `F_RAW`, natural deduction proofs with gaps `ND`), `natural-deduction.js` and `app.js` (what it passes to the shared `Study`, `#lib/study/study.svelte.js`). Spaced repetition: a correct answer never comes back for at least 20 h (1 day for "doubt"/"guess", 3+ days for "sure"), a wrong one comes back 10 min later and once more in the same session; sessions only use due and unseen questions and fill the rest with generated exercises. Question ids are a hash of question + options, so editing a question's text resets its progress. Saves under the KV key `com-logica-v1`, which syncs to Firestore; while the user is signed out, a bar under the nav offers Google sign-in (hideable for a week).
- `cpm2/` — Spanish-language study app for the second theory midterm of CPM (Comunicación Persona-Máquina, Uniovi): topics 6–8 (design techniques, internationalization, user support/JavaHelp/installer/classpath) and the theory foundations of labs 8–11. Same architecture as `com` (questions in English like the exam, UI and explanations written in Spanish). Its data is in `src/lib/study/cpm/`, shared with `cpmfinal`: `gen.js` (`GEN`: classpath, JavaHelp "what to change", HelpBroker, ResourceBundle lookup, Locale names, bundle-vs-format generators), `data1.js` / `data2.js` (`Q1`, `Q2`: 313 questions from the slides, the December 2015 exams, the old model exam and the solved "Theory" sheets, topics `d`, `i`, `j`, `h`, `k`, `c`), `data-extra.js` (flashcards `F_RAW`) and `spec.js` (same spaced repetition as `com`, +4/−1 mock exams). Saves under the KV key `cpm-parcial2-v1`, which syncs to Firestore.
- `cpmfinal/` — Spanish-language study app for the CPM theory final (exam 18 Dec 2026): all eight topics plus the labs, merging the archived first-midterm app and `cpm2`. Everything of `cpm2`, plus `data0.js` (`Q0`: the 169 questions of topics 1–5, keys `t1`–`t5`, and `F0`: their flashcards) and the T1–T5 summaries in `Topics1to5.svelte`; `gen.js` adds the T5 calculators (Fitts, Fitts comparison, Hick, power law of practice, Human Processor, three GOMS cases) as multiple choice. 482 questions in total. Saves under the KV key `cpm-final-v1`, which syncs to Firestore. The root index links here instead of `cpm2`.
- `music/` — English-language hub page (no saved state) for piano and voice practice: `music/notes/` (English sight-reading trainer, KV key `notes-trainer.v1`, synced), `music/escalas/` (Spanish MIDI scale trainer that scores velocity evenness, timing and articulation, KV key `escalas-v1`, synced), `music/canto/` (Spanish singing-in-tune trainer: the piano gives a note, interval or scale and the mic measures the sung pitch in cents, KV key `canto-v1`, synced), `music/polirritmos/` (Spanish polyrhythm trainer: tap each hand, both, and both without the guide; KV key `polirritmos-v1`, **not synced**) and `music/session/` (Spanish practice timer that runs the daily plan stage by stage with bells, KV key `music-session-v1`, synced). The root index links only to the hub. `music/CLAUDE.md` has the details. `notes/` and `escalas/` at the root are only redirects to the new paths for old bookmarks and installs.
- `avldance/` — Spanish-language Three.js animation: three dancers in a cellar club act out an AVL right rotation (10 ← 20 ← 30 → 10 ← 20 → 30) with their pointing arms as edges, to a perreo beat synthesized with Web Audio (starts on "Dale play"; the animation clock follows the audio clock once playing). `dance.js` is the scene, `music.js` the sound and the clock. Only Three.js r128 comes from cdnjs. No saved state.
- `+page.svelte` (the root page: seven tiles and the title in a 4×2 grid, 2×4 on phones, that fills the first screen without scrolling; an eighth app needs the grid in `styles.css` changed. Names, one-line descriptions and icons in `sites.js`; `Account.svelte` and `Backup.svelte` put their buttons in the row at the foot of that screen and their explanations below it) and `404.html/` (the page for addresses that don't exist).
- `worts/` — only a redirect to `/aleman/worts/` for old bookmarks and installs. Same for `notes/` and `escalas/` (to `/music/notes/` and `/music/escalas/`).

## Languages

Everything is in Spanish and English except the five German games (`/aleman/*`; their hub is translated) and `teaching/`. "Spanish-language" and "English-language" above say which language an app's code is *written* in, not the only one it has.

- **Texts stay in the code, in the app's own language**, wrapped in `tr('Quedan {n} notas', { n })`. The other language is a catalog next to the app (`en.js` or `es.js`: `{ 'text as in the code': 'translation' }`), joined in its `i18n.js` (`export const tr = texts('es', { en })`). Changing a text means changing its key in the catalog; `tests/unit/i18n.test.js` fails on a missing, unused or mismatched entry. Never build a sentence out of pieces: use gaps.
- `src/lib/lang.js`: `writtenIn(route)` (a new page written in English goes in its `ENGLISH` set), `lang` (`'es'`, `'en'`, or `null` while prerendering), `decimal` (0,5 / 0.5), `localeOf` for dates.
- **Asturian (`ast`) is unfinished**: the front page offers it, with a note asking for corrections in GitHub issues, but the browser's list never selects it. A text with no Asturian shows in Spanish (`texts()` falls back), so an app gets it by adding `ast.js` next to its catalog, with the same keys, to its `i18n.js`. Code that only has Spanish and English (summaries, banks, number formats) asks `fallbackLang`, never `lang`. So far the front page, everything under `/music/`, `dni`, `dniletter`, `sistemamayor`, `infofiesta`, `avldance`, `mpproductions` and `404.html` have it; the study apps don't yet. `/aleman/` (menu included), the archive and `teaching/` stay out. Spelling follows the Academia's dictionary (diccionariu.alladixital.org).
- The visitor's language is the cookie `lang`, or else the first of `es`/`en` in the browser's list, or else English. The script in `app.html` settles it before the first paint. Pages are prerendered in the language they are written in; for the other one `+layout.svelte` paints the page again. The language is fixed until the page reloads, so `tr` also works in module constants. The only control to change it (`LangSwitch.svelte`: EN, ES, AST) is on the front page, under the title; apps don't get one.
- **Study apps.** Questions and options stay in English in both languages, like the exams. Explanations and flashcards are translated by id in `bank1to5.en.js`, `bank6to8.en.js` (`src/lib/study/cpm/`) and `com/bank.es.js`; `translateBank` applies them once the ids, which come from the original text, are set, so progress is the same in both. A new or edited question needs its entry there (the test says which id). The summaries are one component per language (`Topics1to5`, `Topics6to8`, `com/Summaries`): change both.
- Not translated on purpose: the words of `sistemamayor`, the canvas texts of `avldance`, the manifests, the redirect pages. `404.html` has no JavaScript, so it carries both languages and its CSS shows one.

## Working on a site

- **Never touch `teaching/`** (`static/teaching/`) unless explicitly told to: someone else maintains it. This holds for repo-wide changes too (refactors, translations, styling, changes to `kv.js` or the Firebase config). If a change would need one there, say so instead of making it.
- What two apps have in common goes in `src/lib/`; what only one uses stays in its route. Before changing a file in `src/lib/`, check every app that imports it. `teaching/` is the exception: it is self-contained and takes nothing from `src/`.
- Page-specific CSS is one `styles.css` per page, not scoped to each component. Shared CSS is chained with `@import '#lib/....css'` at the top.
- `sistemamayor`: word/number pairs live only in `data.js` (`SISTEMA_MAYOR`); quiz behavior (timing, scoring, shuffling, pause) lives only in `trainer.svelte.js`. To change a single word mapping, edit just `data.js`.
- Answer matching in `sistemamayor/trainer.svelte.js` (`normalize()`) strips case, accents, and non-alphanumeric characters before comparing — keep that in mind when adding words with unusual punctuation.
- No linter or formatter is configured; match the existing style in the file you're editing.
- Every site must link back to the root `/`, reachable from every screen, including mid-drill on a phone (many drills have no other way out). All use `HomeLink`, whose shape and corner (top left) are decided in that component for every page; a site only gives `.home-link` its colours, and keeps room for it so it doesn't cover content. `teaching` puts an arrow in its top bar instead; the `aleman/*` games put it in their top bar, pointing from their menu to the `/aleman/` hub, which has the `/` link (the `music/*` apps likewise point their pill to `/music/`), and `mpproductions` also has a footer link.

## Saved data (IndexedDB)

Apps that persist state (`aleman/*`, `dni`, `dniletter`, `music/notes`, `music/escalas`, `music/canto`, `music/session`, `music/polirritmos`, `teaching`, `com`, `cpm2`, `cpmfinal`, `archivo/cpm-partial-exam-game`) don't use `localStorage`. They use `kv.js`, a localStorage-shaped wrapper (`KV.getItem/setItem/removeItem`) over one shared IndexedDB database (`jorgellaneza`, store `kv`, string values). Reads come from an in-memory copy, so app code must start after the data is loaded (`onReady`, which awaits `KV.enter()`; `teaching`, with its own copy, still uses `KV.ready`: it keeps its main script as `type="text/plain"` and injects it once ready; its lab iframes use `parent.KV`). On load, `kv.js` moves any leftover `localStorage` keys into IndexedDB.

There is one `src/lib/kv.js` (`import KV from '#lib/kv.js'`; `null` while prerendering, so only use it from code that runs in the browser). `static/teaching/kv.js` is a separate copy of the same logic: if the storage format or the Firebase config change, change it there too (`teaching` never syncs, so its `SYNCED` and rules comment can be out of date). The root page uses it for the "Download data" / "Load data" backup buttons (JSON file `{site, version, exported, data}`; loading replaces the whole database). New apps that save state should use `kv.js` with a key that doesn't collide with existing ones.

`kv.js` can also sync to Firestore (free Firebase Spark plan; keep it there: any Google account may sync, so on Blaze a write loop would become a bill, while on Spark it only pauses sync until the daily quota resets), but only for the `aleman/*` games, `music/notes`, `music/escalas`, `music/canto`, `music/session`, `com`, `cpm2` and `cpmfinal`: only the keys in the `SYNCED` set near the top of `kv.js` (`substantive-v1`, `verben-v1`, `woerter-v1`, `notes-trainer.v1`, `com-logica-v1`, `cpm-parcial2-v1`, `cpm-final-v1`, `endungen-v1`, `music-session-v1`, `escalas-v1`, `canto-v1`, `konjugation-v1`) are ever sent or accepted, and sync only runs on pages under `/aleman/`, `/music/notes/`, `/music/escalas/`, `/music/canto/`, `/music/session/`, `/com/`, `/cpm2/` and `/cpmfinal/` plus the root page (sign-in and backups). Everywhere else (`archivo/cpm-partial-exam-game`, the `music/` hub, `music/polirritmos`, `dni`, `dniletter`, `teaching`) `kv.js` behaves as if sync were off and never touches the network. To sync another app, add its key to `SYNCED`, its directory to the pathname test in `SYNC`, and the key to `syncedKey()` in the Firestore rules (`firestore.rules` at the repo root, published with `npx firebase-tools deploy --only firestore:rules`; publish them before pushing the key in `SYNCED`, or every commit that includes it fails; any verified Google account may sync, but only those keys are accepted). It turns on once the `FIREBASE` config at the top of `kv.js` is filled in (until then it never touches the network) and the user signs in with Google from the account box at the top of the root page (or from the bar in `com`). The Firebase SDK is only loaded for the sign-in popup; after that `kv.js` talks to the Firestore and token REST endpoints with the stored refresh token. Each key is a document `users/{uid}/kv/{key}` with `{k, v, t, s}` (v `null` = removed, `t` = client ms timestamp, `s` = server time). Newest `t` wins per key; the Firestore rules refuse writes older than the stored one. Sync bookkeeping (session, per-key stamps, last pull) lives in a second IndexedDB database, `jorgellaneza-sync`, so backups don't include it. `KV.enter()` (one per visit to a page; `KV.leave()` on leaving, from `+layout.svelte`) waits up to 5 s for the first pull; a later pull that changes a key the page has read or written reloads the page. Each page syncs on load, at most every 10 s while things change, when it becomes visible again, and pushes on hide.

`kv.js` also calls `navigator.storage.persist()` on startup (`KV.persisted`); the root page shows the result. To make that likely to be granted, the root and every app that saves state is installable: each has its own `manifest.webmanifest` (scope = its own directory) plus `icon-192.png` / `icon-512.png` rendered from its `favicon.svg` (teaching's from its red "MP" touch icon). There is no service worker, so installed apps don't work offline.

## Design guardrails

`DESLOPIFY.md` at the repo root is a checklist against generic "AI-looking" design and copy (gradient clichés, 3-card grids, hedging copy, missing favicon/OG tags/404, etc.). Read it before generating or restyling any page, and run its checklist before shipping visual/copy changes. A matching skill (`deslopify`) is also configured under `.claude/skills/`.

## Tests

| Command | What | Time |
|---|---|---|
| `npm test` (`npm run test:watch`) | `tests/unit`: logic, generators, words and questions, `kv.js` and its sync | seconds |
| `npm run build && npm run test:e2e` | `tests/e2e`: the built site in the installed Chrome, muted and offline | about 4 minutes |
| `npm run check` | both, as GitHub does before publishing | |
| `npm run test:coverage` | unit tests and what they cover (`coverage/`) | |

**Run only what the change needs**, so that nobody waits on the whole suite after each tweak:

| When | What to run |
|---|---|
| A visual tweak or a prototype | No tests; screenshots of the pages affected |
| A change in logic or data | `npm test` |
| A change in navigation or in one app | `npm test`, `npm run build` and its browser tests (`npx playwright test routes`, or `-g /music/`) |
| A change in a shared component | the above plus the smoke tests of every page (`npx playwright test smoke`) |
| Before a commit or a push | `npm run check`, once, in the background |

- Show work in progress with `npm run dev`, which reloads on save. `npm run preview` needs a rebuild and a restart after every change.
- Whatever takes more than a moment runs in the background, so the conversation goes on meanwhile.

- **Unit tests** go with every change in logic or data. Generated exercises are solved again from their text, not from the generator's code; word lists and question banks are checked entry by entry, so new words are covered without writing anything.
- **Browser tests** share `tests/e2e/site.js`: its `test` fails if a page throws or complains in the console, and `PAGES` comes from `build/`, so a new page is in `smoke`, `a11y` and `navigation` from the start. Give a new app a journey of its own in `play.spec.js`. Until its saved data has arrived an app doesn't answer clicks: use `until()`. `sync.spec.js` signs in against `tests/fake-firestore.js`.
- **Languages:** the tests' browser is in Spanish. To test a page in a given language, set the cookie with `language()` from `site.js`. `tests/unit/i18n.test.js` checks the catalogs and `tests/e2e/i18n.spec.js` every page in both languages.
- **Accessibility:** `KNOWN` in `a11y.spec.js` lists the problems that were already there. Take lines out as they are fixed; don't add any.
- Not covered: Firefox and Safari, a real Google sign-in, a real MIDI keyboard or microphone, and the inside of `teaching/`.

## Deployment

Pushing to `master` deploys: `.github/workflows/pages.yml` builds the site and publishes `build/` on GitHub Pages (Settings > Pages > Source must be "GitHub Actions"). It runs the unit and browser tests first, and publishes only if they pass. Pull requests are tested and not published.
