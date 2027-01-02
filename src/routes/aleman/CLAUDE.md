# aleman/

Spanish-language German trainer for the user, who is a Spanish speaker learning German. It has one hub page, three vocabulary games, one declension game (`endungen`) and one conjugation game (`konjugation`). Everything visible to the player is in Spanish, with German used for the game's own labels (Training, Weiter, Richtig!…). SvelteKit pages; see the root `CLAUDE.md` for the layout and repo-wide rules. The five games share their engine, components and styles in `src/lib/german/`.

## Layout

| Path | What it is |
| --- | --- |
| `+page.svelte` | Hub: links to the five games plus the `/` back link. No saved state. |
| `sustantivos/` | Nouns (`SUSTANTIVOS`). Theme: harbour ticket, route of North/Baltic Sea ports (`PORTS`, Emden → Rügen). Card directions: `esde`, `dees`, `genus` (der/die/das), `plural`. |
| `verbos/` | Verbs (`VERBOS`). Theme: yellow Autobahn sign, route Aachen → Berlin (`CITIES`). Directions: `esde`, `dees`, `perf` (hat/ist + Partizip II, its own mode; skips the verbs whose participle `konjugation/` already asks, and the regular -ieren verbs; saved `perf` levels of skipped verbs stay untouched). Its home screen is its own (`Front.svelte`, passed as `front`): the active vocabulary of the three games and the CEFR level it amounts to (`level.js`: words whose `esde` card is at level 5, read from the other two games' saved progress; the date of the next level follows the ones mastered in the last 14 days), with the modes as squares at the bottom. |
| `worts/` | Everything else: adverbs, prepositions, conjunctions, adjectives (`WORTS`). Forked from `verbos` and re-themed: Alpine red/green, route Basel → Wien. Directions: `esde`, `dees`. |
| `endungen/` | Declension of adjectives and possessives (not vocabulary; see its own section below). Theme: Berlin U-Bahn blue station sign, line U2 Pankow → Ruhleben (`STATIONS`). |
| `konjugation/` | Irregular verbs by family (`VERBS`, `FAMILIES`; own section below). Theme: orange train sign, one colour per tense (orange `pres`, ivory `prat`, petrol `pp`) on the sign and in the family tables; route Kiel → Zürich. |

Each game has `+page.svelte`, `styles.css` (its theme), `game.js` or `game.svelte.js` (its data, texts and special cards, as the `spec` of the shared class) and `data.js` here, and its icons and manifest in `static/aleman/<game>/`. What they share is in `src/lib/german/`, so a change to common behaviour is made once:

- `game.svelte.js`: `Game`, the base of the five: saved progress (`S`), the round (`R`), the live question (`Q`), clock, lives, combos, levels, streak, daily goal and result. State only: components paint it.
- `vocab.svelte.js`: `VocabGame`, what the three vocabulary games and `konjugation` add; `words.js`: `WordsGame`, what verbos and worts add (typed and multiple-choice cards).
- `components/Cargo.svelte` + `cargo.js`: the container bar at the right of every round, how many cards can still go up today and how many have (`dayInfo` in `mastery.js`; today's rises and misses are saved in `S.up`). A missed card (`missM`) has no container for the rest of the day, even if a retry then gets it right; Instadominar gives it back. The unit is words, forms in `konjugation`, table cells in `endungen`.
- `progress.js`, `mastery.js`: levels, streak, card picking and mastery, also used by `endungen`.
- `text.js` (comparing answers), `effects.js`, `sound.js`, `components/` (`GameApp` > `VocabApp` > `WordsApp`: top bar, HUD, cards, result screen), and `game.css` < `vocab.css` < `words.css`.

Each game's back arrow points to `/aleman/`, not `/`. The hub has the `/` link.

## Word data (`data.js`)

The words come from the user's study lists (`Sustantivos.md`, `Verbos.md`, `Preposiciones, conjunciones, adjetivos etc.md`); the local, untracked skills below say where they are. Two project skills handle them:
- `aleman-tutor`: the study loop that adds words to those lists.
- `aleman-sync`: copies new list rows into the three `data.js`, bumps the counts, commits, pushes and polls the live site. Its `SKILL.md` has the exact entry format for each array.

Rules that matter when editing data:
- **Append only.** In `verbos` and `worts` saved progress is keyed by array index (`i:dir`), so inserting, reordering or deleting entries scrambles it. `sustantivos` keys by word (`Ort:genus`), but keep it append-only too. Editing fields of an existing entry is fine.
- `es` and `hint` are the ES→DE question text and must never contain the German answer or any form of it. Example sentences go in `note`, which is only shown after answering.
- `ok`/`alt`/`near` are compared ignoring accents and case. `near` lists confusable words that get a "try again" message instead of a penalty.
- Nouns always carry `pl` (the plural mode uses it); `null` = no plural.
- Nouns with a regular ending (`REGULAR` in `sustantivos/check.js`: die -ung, -e…, der -er, -or…, das -chen, -nis…) get no `genus` card, and no `plural` card when the plural follows the ending too. Exceptions (das Ende, die Mauer) don't match the rule and are still asked.
- Verbs take one `aux` (`"hat"` or `"ist"`); for haben/sein verbs pick the main sense and explain the other in `note`.

Word counts in titles, metadata and the hub come from the length of the arrays; nothing to update after adding words.

Each vocabulary game also has `defs.js`: `DEFS`, a simple German description per word, keyed by `de`. A typed ES→DE card is asked with that description instead of the Spanish always at level 5, and at level 4 when it can go up or comes back as a mistake (retry or Repaso) (`defFor` in `vocab.svelte.js`). Failing it leaves level 4 and restarts the wait. `defs-es.js` (`DEFS_ES`, same keys) has its Spanish translation, shown unless that question is answered exactly right. Every new word needs both; the German one without the answer or a word of its family; `tests/unit/german-defs.test.js` checks it.

## Game logic (`src/lib/german/`)

Each game saves one JSON object under its KV key: `substantive-v1`, `verben-v1` or `woerter-v1`. All three keys are in `kv.js`'s `SYNCED` set, so progress syncs to Firestore when the user is signed in. Pages under `/aleman/` are the ones where sync runs.

- **Modes:** Training (12 cards), Repaso (that round's mistakes), Blitz (60 s; in sustantivos it is "Sturmflut", der/die/das only), Überleben (3 lives, shrinking timer; "Seenot" in sustantivos), and Perfekt in verbos.
- **Mastery:** stored per card (word + direction) as `{m, s, t, r}`: level 0–5, when the level last changed, when it was last seen, and reviews passed since it was mastered (absent = none). `GAP = [0, 0, 10 min, 20 h, 68 h]` for levels 0–4. A level-5 card waits `REVIEWS` = 21, 60 and then 180 days: each review passed moves it to the next wait, and 180 repeats. The easy directions (`dees`, `genus`, `plural`) start at 60 (`gapOf`). A mistake drops the card below level 5 and loses `r`, so it starts again from its first wait. A clean correct answer only raises the level if `GAP[m]` has passed since `s`. Multiple choice can raise a card to `MC_CAP` = 2 at most; after that the card must be typed. A wrong answer costs 2 levels (1 for a half-right answer) and the card comes back up to twice in the same round.
- **Picking cards (`pickCards`):** new cards are capped (`NEW_CAP` = 4 per round), and cards still being learned (level < 3) take at most `LEARN_SHARE` = half the round. The rest of the round is filled with due reviews, most overdue and weakest first. This keeps freshly synced words from crowding out reviews. In the vocabulary games and `konjugation` (`onlyReady`) a card still waiting for its time comes out only when no card of the mode is new or due: until then what is missing is filled with learning cards that are due and then new ones, past `NEW_CAP` if need be, so a round can be short. A level-5 card whose wait has passed counts as due. "Repasar fallos" and the in-round retries are the exception. `endungen` has too few cells for this and still fills with cards that aren't due.
- **Aviso de pocas subidas** (`upInfo`/`upWarn`, `UP_MIN` = 3): under the Training button, each mode and, on the result screen, "Otra ronda" (same mode as the round just played, Repaso counting as Training) and "Repasar fallos", a warning shows when fewer than 3 words could level up right now in that mode: new cards (capped at `NEW_CAP`) plus due cards below the mode's cap (`MC_CAP` for the multiple-choice Blitz in verbos/worts, `MAX_M` elsewhere), counting each word once. It says when the next one becomes due and refreshes every 30 s on the home screen.
- **Instadominar** (`instaMaster`, key `9`, small button in the corner of the question card, `CardCorner.svelte`): sets the current card (only that direction) to level 5 with `setM`, answered or not. On a due review it counts as passed, even after failing it. It removes the card's retries and mistakes from the round. It does not give points or restore lives. It exists for words the user knows but never types exactly as `data.js` has them. `9` is intercepted even while typing; answers never contain digits.
- **Review stamp** (`CardCorner.svelte`): when the card being asked is at level 5 and due (see `REVIEWS`), a tilted "Repaso · 21 Tage" (or 60, or 180) stamp shows in the bottom-right corner of the question card. Level-5 cards that fill a round before they are due don't get it. Red ink in sustantivos; `currentColor` in verbos and worts so it follows each sign's ink.
- **Keyboard:** `1`–`4` pick a multiple-choice option (`1`–`3` for der/die/das), Enter submits or continues, Escape quits the round, `9` = Instadominar. On the result screen Enter starts another round and Escape goes back to the menu.
- **Addresses:** a round is `#/training`, `#/blitz`, `#/ueberleben`, `#/perfekt`, `#/repaso`, `#/raster/<def|ein|none>` or `#/familie/<id>` (`SLUG` and `openRound` in `game.svelte.js`). Opening one of these starts that round; `#/repaso` and unknown ones show the menu. A new mode needs its slug, and `hasTable` if it has a second part.

## `endungen/` (declension game)

Not a vocabulary game: it shares the look of the game loop (XP, stations, streak, daily goal, combos, achievements, Blitz/Überleben) but its questions (`grammar.js`), tables and components are its own; its class extends `Game`, not `VocabGame`. Saves under KV key `endungen-v1`, which is in `kv.js`'s `SYNCED` set and in the Firestore rules, so it syncs like the other three.

- **Sentences are generated**, not stored. `data.js` holds `NOUNS` (count nouns with gender, genitive singular `gs`, plural `pl`, kind `p` person/animal or `t` thing), `MASS` (uncountables, used for the article-less singular), `ADJ` (regular adjectives only, with the noun kinds they fit), `TEMPLATES` (a sentence with `_` for the phrase, its case `c`, noun kinds `k`, `{sg|pl}` verb agreement and `why`, the reason for the case, in Spanish) and `POSS` (the nine possessive stems, with the stem they get confused with). Avoid templates with bei/von/zu/in/an before the phrase: with `dem` they contract (beim, vom…). Avoid weak nouns (der Junge, der Student) and adjectives that change their stem (teuer, dunkel, hoch).
- **Progress is per grammar cell, not per sentence**, so `NOUNS`, `MASS`, `ADJ` and `TEMPLATES` can be edited freely. Cells: `a:T:C:G` adjective ending (T = `def`/`ein`/`none`, C = `N`/`A`/`D`/`G`, G = `m`/`f`/`n`/`pl`, 48 in all), `d:T:C:G` the article (der… or ein+ending) and `p:i` possessive stem by index in `POSS` (append only). Same `{m, s, t}` mastery and `GAP` as the vocabulary games, plus `hit` once a cell has been answered right (that "uncovers" it in the home tables). A possessive answer credits the person `p:i` for the stem and `d:ein:C:G` for the ending separately.
- **Gaps:** a question has 1–3 gaps (`type: "word"`: full article/possessive, 4–6 options; `type: "end"`: stem shown plus ending chips). The answer is checked once every gap is filled. In Training the article gap only appears once the adjective cell is at level `DET_LVL` (2); below `SCAFFOLD_LVL` (2) the case and gender tags are shown, and above that "Tipp" reveals them for half points and no credit.
- **Modes:** Training (12, by focus `adj`/`pos`/`mix`), Repaso, Blitz (60 s, adjective ending only), Überleben (3 lives, full phrase, no hints) and Raster (all 16 cells of one table against the clock, +5 s per mistake; best time and medal per table in `S.raster`; gold ≤ 1:00 with no mistakes).
- **Keyboard:** `1`–`6` pick an option, Backspace goes back to the previous gap, `T` = Tipp, Enter continues, Escape quits.

## `konjugation/` (irregular verbs)

`ConjugationGame` extends `VocabGame`, but the page puts the shared components together itself instead of using `VocabApp`. Saves under KV key `konjugation-v1`, which is in `SYNCED` and in the Firestore rules, so it syncs like the other games.

- **Cards** are a verb and a tense, `fahren:prat` (`pres`, `prat`, `pp`), each with its own mastery. There is a `pres` card only when the present is irregular (`pres` not null). Keyed by infinitive, so `VERBS` can be reordered, but don't rename a `de`.
- **Verbs** (`data.js`) come from `Verbos.md`; a verb that is only there with a prefix (mitnehmen) is here as its base (nehmen). Each has a sentence per card, with the form in braces (`pp`: auxiliary and participle). `both` = the other auxiliary is right too when there is no sentence.
- **Families** (`FAMILIES`) open in order: the next one when every open form has been seen and two thirds are at level 2 (`openNext`, at the end of a round), or any of them by practising it (mode `fam`). Training, Blitz and Überleben only use open ones (`S.open`).
- **Questions:** choose up to level 2, then type, and from level 4 (`SENTENCE_LVL`) fill in the sentence. The wrong options are made by `decoys` (`forms.js`): the regularised form, other persons, other vowels. A wrong vowel, umlaut or ending is always a mistake; only a consonant slip counts as a typo (`checkForm`).
- `data-es.js` (`EX_ES`) has the Spanish translation of every sentence, shown when that question is failed. A new or edited sentence needs its translation.
- `sie` is never asked, because it can be singular or plural.
- **All forms before sentences:** a `pres` or `prat` card has one level, but it only passes level 3 once every distinct form (`formsOf`: du isst and er isst are one) has been answered right; they are kept in `S.forms` and the missing ones are asked first. `data-more.js` (`MORE`, each with its translation) has a sentence for every form the one in `data.js` doesn't use; a new verb needs them.
- **Tests:** `npm test` checks the data (sentences against forms, options); run it after touching `data.js`. `npm run test:e2e -- konjugation` plays rounds.

## Checking changes

- `npm run dev` and open `http://localhost:5173/aleman/`. localhost is a different origin, so it starts with empty progress and never touches the user's real data.
- `npm test` checks every word list (required fields, repeated words, that each entry accepts its own answers); `npm run build && npm run test:e2e -- -g aleman` plays the games.
- Each game has `.kbd-hint` (hidden on touch devices) and responsive rules at 640 px and below. In `worts` there are also height-based rules. Check new UI at phone width.
