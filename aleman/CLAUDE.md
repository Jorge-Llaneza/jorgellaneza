# aleman/

Spanish-language German trainer for the user, who is a Spanish speaker learning German. It has one hub page, three vocabulary games and one declension game (`endungen`). Everything visible to the player is in Spanish, with German used for the game's own labels (Training, Weiter, Richtig!…). Plain HTML/CSS/JS, no build step; see the root `CLAUDE.md` for repo-wide rules (no shared code except `kv.js`, every page links back, push to `master` = deploy).

## Layout

| Path | What it is |
| --- | --- |
| `index.html` | Hub: links to the four games plus the `/` back link. No saved state. Holds a word count per vocabulary game in its `<span class="desc">`. |
| `sustantivos/` | Nouns (`SUSTANTIVOS`). Theme: harbour ticket, route of North/Baltic Sea ports (`PORTS`, Emden → Rügen). Card directions: `esde`, `dees`, `genus` (der/die/das), `plural`. |
| `verbos/` | Verbs (`VERBOS`). Theme: yellow Autobahn sign, route Aachen → Berlin (`CITIES`). Directions: `esde`, `dees`, `perf` (hat/ist + Partizip II, its own mode). |
| `worts/` | Everything else: adverbs, prepositions, conjunctions, adjectives (`WORTS`). Forked from `verbos` and re-themed: Alpine red/green, route Basel → Wien. Directions: `esde`, `dees`. |
| `endungen/` | Declension of adjectives and possessives (not vocabulary; see its own section below). Theme: Berlin U-Bahn blue station sign, line U2 Pankow → Ruhleben (`STATIONS`). |

Each game directory is self-contained: `index.html`, `styles.css`, `script.js`, `data.js`, `kv.js` (verbatim copy, must stay identical to the root one), `favicon.svg`, `icon-192/512.png`, `manifest.webmanifest`. The three vocabulary games share one design and mostly the same `script.js` structure. A change to their behaviour almost always has to be made in all three, adapted to each one's names (`NOUNS`/`noun`/`ticket` in sustantivos, `verb`/`sign` in verbos and worts).

Each game's back arrow points to `/aleman/`, not `/`. The hub has the `/` link.

## Word data (`data.js`)

The words come from the user's study lists in `C:\Users\jorge\Desktop\JORGE\_Áreas\Aleman\` (`Sustantivos.md`, `Verbos.md`, `Preposiciones, conjunciones, adjetivos etc.md`). Two project skills handle them:
- `aleman-tutor`: the study loop that adds words to those lists.
- `aleman-sync`: copies new list rows into the three `data.js`, bumps the counts, commits, pushes and polls the live site. Its `SKILL.md` has the exact entry format for each array.

Rules that matter when editing data:
- **Append only.** In `verbos` and `worts` saved progress is keyed by array index (`i:dir`), so inserting, reordering or deleting entries scrambles it. `sustantivos` keys by word (`Ort:genus`), but keep it append-only too. Editing fields of an existing entry is fine.
- `es` and `hint` are the ES→DE question text and must never contain the German answer or any form of it. Example sentences go in `note`, which is only shown after answering.
- `ok`/`alt`/`near` are compared ignoring accents and case. `near` lists confusable words that get a "try again" message instead of a penalty.
- Nouns always carry `pl` (the plural mode uses it); `null` = no plural.
- Verbs take one `aux` (`"hat"` or `"ist"`); for haben/sein verbs pick the main sense and explain the other in `note`.

**Word counts are hard-coded.** After adding words, update each game's `index.html` (`<title>`, `meta description`, `og:description`, `twitter:description`, `.eyebrow`, and in verbos `id="rec-perf">0/N`) and the three counts in the hub `index.html`. Achievement texts use `.length` and need no change.

## Game logic (`script.js`)

The whole script is wrapped in `KV.ready.then(...)` and saves one JSON object per game under its KV key: `substantive-v1`, `verben-v1` or `woerter-v1`. All three keys are in `kv.js`'s `SYNCED` set, so progress syncs to Firestore when the user is signed in. Pages under `/aleman/` are the ones where sync runs.

- **Modes:** Training (12 cards), Repaso (that round's mistakes), Blitz (60 s; in sustantivos it is "Sturmflut", der/die/das only), Überleben (3 lives, shrinking timer; "Seenot" in sustantivos), and Perfekt in verbos.
- **Mastery:** stored per card (word + direction) as `{m, s, t}`: level 0–5, when the level last changed, when it was last seen. `GAP = [0, 0, 10 min, 20 h, 68 h, 21 d]`. A clean correct answer only raises the level if `GAP[m]` has passed since `s`. Multiple choice can raise a card to `MC_CAP` = 2 at most; after that the card must be typed. A wrong answer costs 2 levels (1 for a half-right answer) and the card comes back up to twice in the same round.
- **Picking cards (`pickCards`):** new cards are capped (`NEW_CAP` = 4 per round), and cards still being learned (level < 3) take at most `LEARN_SHARE` = half the round. The rest of the round is filled with due reviews, most overdue and weakest first. This keeps freshly synced words from crowding out reviews.
- **Aviso de pocas subidas** (`upInfo`/`upWarn`/`renderUpWarns`, `UP_MIN` = 3): under the Training button (`#train-warn`), each mode (`#warn-blitz`, `#warn-survival`, `#warn-perf`) and, on the result screen, "Otra ronda" (`#again-warn`, same mode as the round just played, Repaso counting as Training; `UP_MODES` maps each mode to its `upInfo`) and "Repasar fallos" (`#review-warn`), a warning shows when fewer than 3 words could level up right now in that mode: new cards (capped at `NEW_CAP`) plus due cards below the mode's cap (`MC_CAP` for the multiple-choice Blitz in verbos/worts, `MAX_M` elsewhere), counting each word once. It says when the next one becomes due and refreshes every 30 s on the home screen.
- **Instadominar** (`instaMaster`, key `9`, small button `#btn-insta` in the corner of the question card): sets the current card (only that direction) to level 5 with `setM`, answered or not. It removes the card's retries and mistakes from the round. It does not give points or restore lives. It exists for words the user knows but never types exactly as `data.js` has them. `9` is intercepted even while typing; answers never contain digits.
- **21-day review stamp** (`markRev`, `#rev-stamp`): when the card being asked is at level 5 and due (21 days since `s`), a tilted "Repaso · 21 Tage" stamp shows in the bottom-right corner of the question card. Level-5 cards that fill a round before they are due don't get it. Red ink in sustantivos; `currentColor` in verbos and worts so it follows each sign's ink.
- **Keyboard:** `1`–`4` pick a multiple-choice option (`1`–`3` for der/die/das), Enter submits or continues, Escape quits the round, `9` = Instadominar. On the result screen Enter starts another round.

## `endungen/` (declension game)

Not a vocabulary game: it shares the look of the game loop (XP, stations, streak, daily goal, combos, achievements, Blitz/Überleben) but its `script.js` is its own, not a copy of the other three, so vocabulary-game changes don't need porting here. Saves under KV key `endungen-v1`, which is in `kv.js`'s `SYNCED` set and in the Firestore rules, so it syncs like the other three.

- **Sentences are generated**, not stored. `data.js` holds `NOUNS` (count nouns with gender, genitive singular `gs`, plural `pl`, kind `p` person/animal or `t` thing), `MASS` (uncountables, used for the article-less singular), `ADJ` (regular adjectives only, with the noun kinds they fit), `TEMPLATES` (a sentence with `_` for the phrase, its case `c`, noun kinds `k`, `{sg|pl}` verb agreement and `why`, the reason for the case, in Spanish) and `POSS` (the nine possessive stems, with the stem they get confused with). Avoid templates with bei/von/zu/in/an before the phrase: with `dem` they contract (beim, vom…). Avoid weak nouns (der Junge, der Student) and adjectives that change their stem (teuer, dunkel, hoch).
- **Progress is per grammar cell, not per sentence**, so `NOUNS`, `MASS`, `ADJ` and `TEMPLATES` can be edited freely. Cells: `a:T:C:G` adjective ending (T = `def`/`ein`/`none`, C = `N`/`A`/`D`/`G`, G = `m`/`f`/`n`/`pl`, 48 in all), `d:T:C:G` the article (der… or ein+ending) and `p:i` possessive stem by index in `POSS` (append only). Same `{m, s, t}` mastery and `GAP` as the vocabulary games, plus `hit` once a cell has been answered right (that "uncovers" it in the home tables). A possessive answer credits the person `p:i` for the stem and `d:ein:C:G` for the ending separately.
- **Gaps:** a question has 1–3 gaps (`type: "word"`: full article/possessive, 4–6 options; `type: "end"`: stem shown plus ending chips). The answer is checked once every gap is filled. In Training the article gap only appears once the adjective cell is at level `DET_LVL` (2); below `SCAFFOLD_LVL` (2) the case and gender tags are shown, and above that "Tipp" reveals them for half points and no credit.
- **Modes:** Training (12, by focus `adj`/`pos`/`mix`), Repaso, Blitz (60 s, adjective ending only), Überleben (3 lives, full phrase, no hints) and Raster (all 16 cells of one table against the clock, +5 s per mistake; best time and medal per table in `S.raster`; gold ≤ 1:00 with no mistakes).
- **Keyboard:** `1`–`6` pick an option, Backspace goes back to the previous gap, `T` = Tipp, Enter continues, Escape quits.

## Checking changes

- No Node. Syntax-check a script with VS Code's Electron: `ELECTRON_RUN_AS_NODE=1 "$HOME/AppData/Local/Programs/Microsoft VS Code/Code.exe" --check aleman/verbos/script.js`. For `data.js`, `cscript //nologo //E:jscript` works on a copy with `const` replaced by `var`; cscript can't parse the ES6 `script.js`.
- To try it in a browser, serve the repo root (`python -m http.server 8000`) and open `http://localhost:8000/aleman/`. localhost is a different origin, so it starts with empty progress and never touches the user's real data.
- Headless check: `msedge.exe --headless=new --user-data-dir=<temp> --virtual-time-budget=15000 --dump-dom <file:///copy/index.html>` with a small script injected into a copy of the page that clicks through a round. `--screenshot` with `--window-size` checks layout; new headless can't go narrower than 500 px.
- Line endings: with `core.autocrlf=true` the working copies can be CRLF (`data.js`) or LF (`index.html`, `script.js`, `styles.css`). Check with `file` and keep each file's endings. Git Bash `sed -i` silently converts CRLF files to LF.
- Each game has `.kbd-hint` (hidden on touch devices) and responsive rules at 640 px and below. In `worts` there are also height-based rules. Check new UI at phone width.
