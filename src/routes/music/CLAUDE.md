# music/

Piano and voice practice under one hub: two piano drills, a polyrhythm trainer, a singing drill and a practice timer. SvelteKit pages; see the root `CLAUDE.md` for the layout and repo-wide rules (shared code in `src/lib/music/`, every page links back, push to `master` = deploy).

Every app is in Spanish and English ("Languages" in the root `CLAUDE.md`). "English" and "Spanish" below say which one its code is written in; the other is the `en.js` or `es.js` next to it.

## Layout

| Path | What it is |
| --- | --- |
| `+page.svelte` | Hub, in English: links to the five apps plus the `/` back link. No saved state, no manifest. Styles in `styles.css`; paper/ink palette with each app's colour (Notes blue `#24518a`, Escalas red `#a3312a`, Ritmos vermilion `#b8400f`, Canto wine `#7a2e5c`, Sesión green `#2e6a55`), a staff of five hairlines behind the heading, dark mode. |
| `notes/` | **Notes**, English-language sight-reading trainer. |
| `escalas/` | **Escalas**, Spanish-language MIDI scale trainer. |
| `polirritmos/` | **Ritmos**, Spanish-language rhythm trainer, polyrhythms included (keys, touch or MIDI). It was called Polirritmos: the address and the saved keys keep that name. |
| `canto/` | **Canto**, Spanish-language singing-in-tune trainer (microphone). |
| `session/` | **Sesión**, Spanish-language practice session: the daily plan stage by stage, with each stage's app inside. |

Each app has its own directory: `+page.svelte`, one component per screen or chart, a class with its state in `*.svelte.js`, plain `.js` for the logic, `styles.css`; in `static/music/<app>/`, `favicon.svg`, `icon-192/512.png`, `manifest.webmanifest` (scope, `start_url` and `id` = `/music/<app>/`). Their back pill (`.home-link`) says "← Music" and points to `/music/`; the hub's points to `/`.

Shared in `src/lib/music/`: `midi.svelte.js` (notes, escalas and polirritmos), `Chips.svelte` (lists of options), `pitch.js` (`detectPitch`, notes and canto, each with its own thresholds), `sound.js` (piano tone and metronome click), `guest.js` (an app opened by Sesión), `music.css`, `trainer.css` (escalas and canto).

Both used to live at `/notes/` and `/escalas/`. Those routes now only redirect to the new path, for old bookmarks and installed apps; keep them. Saved data didn't move: it's keyed by KV key, not by path, in the one shared IndexedDB database.

The apps have different designs; don't merge them. MIDI is Web MIDI with `ev.timeStamp` on the `performance.now()` clock; pitch from the mic uses the McLeod method.

## Notes (`notes/`)

English UI. A note appears on the staff and the player answers with a MIDI keyboard, the microphone (a real piano), letter keys or the piano on screen. Treble, bass or grand staff, key signatures, an optional pulse, sprint sessions. It starts with a few notes and unlocks more per clef as the player gets fast (`progress: {t, b, g}`); each note keeps its own stats in a Leitner-style box (`MASTER_BOX`), and a level only goes up on a later day. `trainer.svelte.js` is the app (settings, storage, levels, sound), `round.svelte.js` a session (questions, answers, pulse), `mic.svelte.js` the microphone, `memory.js` the boxes and note weights, `theory.js` the music basics, `explain.js` the explanations of wrong answers; `Staff.svelte` draws the staff (SVG).

Saves under the KV key `notes-trainer.v1` (`{settings, stats, progress, best, schema}`; `migrate()` upgrades old schemas). That key is in `kv.js`'s `SYNCED` set and `/music/notes/` is in its `SYNC` path test, so progress syncs to Firestore when the user is signed in.

## Escalas (`escalas/`)

Spanish UI. It names a scale and the player plays it on a MIDI keyboard:
- **Scales:** major, harmonic minor, melodic minor (white-key tonics only; on black-key tonics the fingering changes between going up and down) or chromatic.
- **Setup:** 12 tonics; right, left or both hands, in parallel or contrary motion; 1–3 octaves.
- **Tempo, figure, articulation:** a tempo, either random in a range or an "escalera" that climbs 4 bpm per scale on clean takes; a note value; legato, non legato or staccato.

It counts in with a Web Audio click that either keeps going or stops after the count-in. The take is scored on three things:
- velocity evenness, in dB;
- timing, from the spread of inter-onset intervals against a professional reference, plus tempo error and drift;
- articulation, from note-off overlap as a share of the interval.

Timing weighs more at fast tempi. The global score is that weighted mean × (share of right notes)³.

- `analysis.js` (imported as `SC`, no DOM) holds:
  - the scales (`KEYS` majors, `MINORS`, `MODE`, `keyFor`) and standard fingerings;
  - the alignment of played against expected notes, using edit distance with any octave shift;
  - all scoring and the Spanish findings.

  Each finding is `{area, tone, text, kind, rank, tip}`: `rank` says how specific it is, and `tip` is the exercise shown for it.
- `practice.svelte.js` is the app, `take.svelte.js` one take (count-in, clicks, notes played), `spec.js` what is asked and the escalera, `review.js` what the result says, and each chart is a component.
  - The result screen leads with one "Trabaja esto ahora" finding, picked by `pickFocus`: the area losing the most points, then the most specific warning in it. The rest is folded.
  - Pedals on the result screen: sustain repeats the scale, sostenuto asks for another.

MIDI timestamps and clicks share `performance.now()` via `AudioContext.getOutputTimestamp()`.

Saves under the KV key `escalas-v1` (`{settings, history, ladder}`), which syncs to Firestore (it is in `SYNCED` and `/music/escalas/` is in the `SYNC` path test), so the escalera tempos and the history follow the user across devices.

Known open issues:
- An up-and-down take abandoned before the top can misalign in `align()` and give an absurd timing score.
- The "light accent doesn't count" message still costs a few points, because the spread is taken as an RMS around 0 after removing the accent.

## Canto (`canto/`)

Spanish UI, for the plan's "Afinar el canto" stage. The piano (a small additive Web Audio synth, or a held organ-like tone with `tone: 'organ'`) gives the reference and the user sings into the mic. `singer.svelte.js` is the app; `stage.svelte.js` what the round (`round.svelte.js`) and the free tuner (`tuner.svelte.js`) share; `exercises.js` makes the prompts, `voice.js` judges a held note, `score.js` scores and writes the findings, `mic.svelte.js`, `sound.js` and `trace.js` (canvas) are the devices, `store.svelte.js` what is saved. Version 2 followed a review by a singing teacher (vibrato, slides, relative intervals, blind mode, drone); version 3 a second round by an acoustician, a singing teacher, a speech therapist and a web engineer (detector, vocal health, mobile lifecycle).

**Session.** `mode: 'guided'` runs `GUIDE` for 10 min by elapsed time: warm-up 1.5 min, la nota/memoria 1, grados/intervalos 3, escalas/arpegios with drone 2 (in a new key, `newKey`), eco blind 2, cool-down 30 s (`enfriar`, always played, even past the 10 min). Between blocks a 10 s rest (`Round.rest`, `REST`) that doesn't eat the next block. `mode: 'free'` mixes the ticked exercises for 5/10/20 prompts; without `calent` ticked it opens with one siren that doesn't count (`round.extra`). With `tonal` the round stays in one key (`round.key`) and the first prompt that uses it starts with a I-IV-V-I cadence in close voice leading over a bass (natural minor uses a minor v).

**Range first.** `settings.ranged` is false until the singer picks a voice preset, touches the range or calibrates; until then Start is disabled (the default Do3–Do4 is a man's range). Old saves get it from voice/history/range. Tonics go anywhere a five-note scale fits; a whole octave only when it stays two semitones under the top (`fullFits`) in ranges of 16+.

**Exercises** (`makePrompt`). Each prompt has targets `{m, k, label}`; `k` groups them for findings:
- *calent*: in turns, a siren that follows a line (`glideAt`, scored only as "% of the time on the line"; the first in the middle third of the range, then wider), a 5-4-3-2-1 down from the middle, and a slide down into a note; never recorded. *enfriar*: a soft hummed glide down from the middle (`glide.once`).
- *nota*, *memoria*: hear and sing. Memoria waits 3–5 s first; sometimes it asks for the round's tonic without hearing it. Keys `nota`, `mem`, `memt`.
- *grados*: chord and tonic, then a named degree with its function (dominante, sensible…) (`g:kind:deg:s`). The top of a scale is labelled 1º.
- *int*: sing the root (`raiz`), then the interval (`i+7`). Interval weights come from history (`weightOf`: misses and cents off).
- *arm* ("Dos a la vez"): both notes together, sing the upper or lower (`a+7` / `a-7`).
- *escala*, *arp*, *eco*: chord and tonic (eco adds a 4-note phrase), sung at the singer's pace; `g:kind:deg:u|d`.

**Pitch.** McLeod on a 2048-sample analyser each animation frame (above 50 kHz: 4096 samples halved to 2048, so basses still fit), a median over the last 70 ms, voiced at clarity ≥ 0.8 and RMS ≥ 4× the tracked noise floor (clamped 0.004–0.01). The peak threshold is 0.93 of the best, not 0.88 (fewer octave-up reads with a weak fundamental); with `Mic.hint` (the expected note once its octave is known) a read exactly an octave above it falls back to the double-period peak. Without `phones` the mic is gated while the piano sounds; with `phones` it never is, which is what allows the drone (tonic + fifth, `startDrone`, volume `droneVol`). The drone starts 0.55 s before listening; whatever the mic hears then is leak (`drone.bleed`): a warning shows and frames on the drone's notes at that level are dropped. Single notes under Do3 are doubled an octave up, softly, for phone speakers.

**Detection** (`round.svelte.js` and `voice.js`; time-based windows so refresh rate doesn't matter):
- The raw pitch is smoothed by two moving means, 0.2 s then 0.25 s (`Stretch.push`), which let through under 4 % of a 4–8 Hz vibrato.
- A *stretch* ends on 0.12 s of silence or when the smoothed pitch leaves the median of its last 0.4 s by more than 50 cents.
- At the hold time (`HOLDS[hold]`, longer for single notes and intervals than for notes of a sequence, `p.seq`) it is judged on the smoothed median of its last 60 %: within 50 cents of the target is a hit. A miss says which way to go; 50–70 cents is "muy alta/baja", not another note.
- In grados, intervalos (root, then again for the jump), memoria and dos-a-la-vez the trace is hidden until the first try is judged (`veiled`), so the note is found by ear.
- `anyOct` frees the octave of the first target only; that octave (`p.oct`) then holds for the prompt, so a 4th down can't pass for a 5th up.
- A hit keeps being measured until the stretch ends or 3 s (`Round.settle`).

**`Stretch.measure`** measures from where the voice settles (within 15 cents of its centre), not from the slide in:
- centre (median) and SD of the smoothed curve;
- drift over notes ≥ 1.2 s;
- vibrato from the residual (4–8.5 Hz, ≥ ±15 cents, crossings with hysteresis; reported, never penalised);
- scoop if the first 0.15 s, or the stretch just before, sat ≥ 50 cents below;
- entry time from the later of voice start and target start.

**Relative errors.** Item `r`, used by the maps and findings: for intervals it's the interval sung from the sung root; in scales it's against the first sung tonic; elsewhere it equals `c`. Over the drone, `c` and `r` may each take the just-intonation value (`JUST`) when closer (`j`). Scales also record tonal drift, last tonic minus first.

**Checking and blind mode.** `check` plays the right notes at the end of each prompt (always after a miss, and mid-scale right after a timeout). Blind mode (`blind: off|auto|on`; auto from the 4th round) hides the trace and cents while singing and reveals the whole prompt's trace at the end.

**Scores.**
- afinación: 100 at ≤ 10 cents, 0 at ≥ 50;
- estabilidad: on the smoothed curve, 100 at SD ≤ 8, 0 at ≥ 35;
- entrada: first-try notes only, 100 at ≤ 0.4 s, 0 at ≥ 2 s (not faster, to avoid hard attacks);
- global: (0.7·afin + 0.2·estab + 0.1·entrada) × (0.5 + 0.5·share right at the first try).

`findings` covers:
- overall bias (median, ≥ 12 cents, ≥ 5 hits);
- per interval/degree (≥ 15 cents, against the bias unless already relative);
- tonal drift, wrong notes, wobble, sagging, scooping, slow entry;
- info on vibrato, just intonation and octave.

The tips use the teacher's wording (clear vowel at speaking volume, "think it from above", stop with air to spare, listen and look at the graph afterwards).

**Screens.** The trace stores `{t, m, tm}` points and draws the target band per run (`trace.js`), including the siren path ahead. The free tuner shows note, cents, Hz and vibrato, and calibrates the range: the lowest comfortable held note +2 semitones, the highest −3 (`calibrate`). Voice presets stay under an untrained passaggio; with no preset the default range is Do3–Do4. The menu side aggregates the last 40 rounds per interval (↑/↓) and degree, plus the mean error per week.

**Voice care.** A fixed line in the menu and while singing (stop on pain or hoarseness, posture, water). Rounds store `dur` (s); past 20 min sung today the result screen says to rest, past 30 Enter no longer starts another round, only a click.

**Mic lifecycle.** `Mic.start` shares one pending promise (no double streams on a double tap) and `Singer.listen` has a `starting` guard. The mic closes on finishing or stopping a round, on `pagehide` and when the page is hidden, and 20 s after «Probar» in the menu (`Mic.idle`). A hidden page or an ended track pauses the round (`Stage.pause`); «Otra vez» resumes it (`Stage.resume`, guided time doesn't run meanwhile). Any tap resumes a stalled AudioContext (iOS leaves it `interrupted`). The chosen input lives in `canto-mic`, a local key that never syncs; a missing device falls back to the default and says so. Enter/Space shortcuts ignore focused links, buttons and fields.

Saves under the KV key `canto-v1` (`{settings, history}`, settings versioned by `sv`; history capped at 120 rounds with compact items `{k, c, r, f, h}`; `load` drops malformed rounds), which syncs to Firestore (it is in `SYNCED` and `/music/canto/` is in the `SYNC` path test). A sync pull that changes `canto-v1` mid-round still reloads the page (kv.js behaviour).

**Tests.** Tested with headless Chrome over CDP. A fake `getUserMedia` returns an oscillator stream that sings the current targets, which it has to work out from the page (the old `window.__canto` hook is gone). The fake can add an offset, a root offset, vibrato (LFO on detune), scoops, wrong first notes or legato.

## Ritmos (`polirritmos/`)

Spanish UI. Learning rhythms by playing them: the right hand, the left (the pulse) and sometimes the foot. Every rhythm has a name and its score. It looks like a music stand in a dark room: the sheet is the only lit thing (`.sheet` redefines the colours of the room). Right hand vermilion/circle, left blue/square, foot olive/diamond.

- `List.svelte` is the folder of rhythms by section; `Stand.svelte` is the rhythm's page **and** the exercise (`#/i/` and `#/t/`): the score, the exercises, listening, tempo and the pads in one place, with `Fit.svelte` (how the hands fit) under it. `Menu.svelte` is what comes next. On a wide screen the list stays beside the stand. On a phone (`not all and (min-width: 900px) and (min-height: 481px)`) the list is its own screen with `Menu` as a bar at its foot; the stand fills the screen with the pads under the thumbs, which grow during a take; on its side there is a pad at each edge.
- `notation.js` (`write(p)`: notes, rests, ties, tuplets and bars out of what the engine parses, lab rhythms too), `staff.js` (`engrave`: where each goes, no DOM) and `Staff.svelte` (draws it; `mini` in lists). On a phone a rhythm of several bars is cut into lines. `OWN` in `notation.js` has the ones written otherwise than the rules would. The unit test checks that each note falls where the engine plays it, for everything the lab can build.

- `engine.js` (imported as `PR`, no DOM): ids, geometry, tap matching and scoring.
  - Ids: `3:2` (right:left), `4:3:2` (plus foot), `3:2+1` (right moved one grid step), `g2+2+3|2` (both hands on one subdivision, in groups), `~8` (right hand's pattern starts 8 steps in), and `x` after any of them (`3:2x`: hands changed over; the button on the rhythm's page, with its own progress). Changing an id loses its saved progress.
  - `matcher` pairs taps as they arrive and, in cycles without a guide (`free`), follows the player's drift. `analyse` takes out a constant offset (≤ 50 ms, each hand weighing the same) and slow drift, then scores against `tolerance` (45 % of the closest gap, 34–90 ms).
  - Passing takes 80 points **and** the shape: no hit that is always off or lost, shared hits within 40 ms. Without that, a squashed 4:3 passed on points. `squash` and `even` name those two mistakes.
- `data.js`: `SECTIONS` (figures, syncopations, claves, crossed metres, polyrhythms; each with its families, in learning order), `ROUTE` (all the families), `TEMPO` (start and goal in pulses/min; `parse` caps the goal where the closest gap gets under 80 ms), `LAB_TRY`. `say` is a phrase with one syllable per hit of the combined rhythm. `mirror` marks entries that are another one with the hands swapped; they get fewer exercises, and so do the plain figures (`short`).
- `trainer.svelte.js`: the app, with screens by hash (`#/i/<id>`, `#/t/<id>/<step>`, `#/lab`, `#/oido`, `#/ajustes`), and input; `take.svelte.js` is one take, `player.js` and `sound.js` the sound, `progress.svelte.js` what is saved, `findings.js` what the result says.
  - Steps (`course.js`: `STEPS`, `stepsFor`): whole rhythm with one finger, each hand, both with guide, changing into it from equal hands (`cambio`) or from the pulse (`entra`), without the guide (`solo`), hands swapped (`inv`); with a foot, `solo3`/`pie`/`pieiz`/`pieder`/`tres`.
  - `record` / `next` (`progress.svelte.js`): finishing every step puts a rhythm in spaced review (`DAYS`); "aprendido" (`solid`) needs a guide-less pass on two different days. Reviews raise the tempo on a pass and lower it on a fail, alternate with the new rhythm, and at most `NEW_PER_DAY` new ones start per day; after that the main button is "Terminar por hoy". "Más lento" never goes under 85 % of the starting tempo, because long gaps are harder to place.
  - Timing: hits are booked ahead on the audio clock; taps are mapped to it with `getOutputTimestamp` (`heard`, a median; `NaN` until the clock has been read). Headphone/screen delay is measured in Ajustes or taken off from the result screen and kept per input under the local key `polirritmos-lat`.

Saves under the KV key `polirritmos-v1` (`{settings, items, log, ear}`). It does **not** sync: adding it to `SYNCED` before the Firestore rules accept the key would make every commit that includes it fail, and with it the sync of the other apps. Publish the rules first, then `src/lib/kv.js`.

## Sesión (`session/`)

Spanish UI. A countdown timer for the user's daily practice plan (`plan-estudio-diario.md`, in their own notes). The plan's eight stages are `DEFAULT_PLAN` in `plan.js` (the timer itself is `session.svelte.js`):

| Stage | `min` (T=80) | `low` (T=50) | `w` (T>80) | `emerg` |
| --- | --- | --- | --- | --- |
| Escalas | 10 | 6 | 0.1 | 10 |
| Técnica | 5 | 2 | 0.2 | 0 |
| Repertorio (`block: 25`) | 20 | 4 | 0.5 | 0 |
| Lectura a primera vista | 10 | 5 | 0.1 | 5 |
| Oído | 5 | 3 | 0.1 | 0 |
| Afinar el canto (`fixed`) | 10 | 10 | 0 | 0 |
| Teoría / armonía (`fixed`) | 10 | 10 | 0 | 10 |
| Arreglar / componer (`fixed`) | 10 | 10 | 0 | 0 |

If the file changes, update `DEFAULT_PLAN` too. The user's edited plan lives in storage (the editor exposes `min`, `low`, `w`, `emerg` and `fixed`), and "Volver al plan original" resets to `DEFAULT_PLAN`. Plans saved before these fields existed are filled in from the default stage with the same id (`migrateStage`), and plans saved before `PLAN_V` 2 get the stages in `ADDED` (canto after oído, arreglo at the end) once, by `addStages`; `planV` is stored next to `plan`.

The plan's notes are built in:
- **Fitting the time:** "Hoy tengo T min" runs `fitPlan`, the plan file's formula. With base = sum of `min` and floor = sum of `low`: above base, each stage gets `min + w·(T − base)`; between floor and base, `low + (min − low)·(T − floor)/(base − floor)`; under floor, the emergency plan (`emerg`: escalas 10, lectura 5, teoría 10), shrunk around the fixed stages if even that doesn't fit. `fixed` stages never change. Minutes are rounded to halves (`roundShare`, largest remainder, so the total holds), or to fives with the "Redondear a múltiplos de 5" setting (`round5`).
- **Repertoire blocks:** above `BLOCK_FROM` (75 min), a stage with `block` longer than that is split into equal blocks with a `REST_MIN` (2 min) "Pausa" stage (`rest: true`) between them, taken out of its time. Rest time doesn't count as practice in the history.
- **`keep`** (Escalas, Lectura) now only drives the "no la recortes" badge and the end-screen warning when they fell short.
- **Weekly ear day:** a checkbox, or a fixed weekday in Ajustes, swaps in each stage's `ear` variant (Oído → chords by ear, Teoría → a long dictation).
- **Tension reminder:** "Si notas tensión en el brazo, para y suelta" stays on the timer screen.

**The apps inside** (`Run.svelte`: the plan and its clock down the side, on a phone folded under "Plan"; the app of the stage next to it). Escalas, Técnica, Lectura and Afinar el canto open Escalas, Polirritmos, Notes and Canto in an iframe; the editor changes a stage's app (`APPS`, saved as `link`; `null` is none). A stored plan gets a link added later from the default stage with the same id (`addLink`). A stage without an app shows its text and the metronome.
- The session leaves a `host` on the iframe element; the app finds it in `window.frameElement` and calls `joinSession({ begin, busy, end })` (`#lib/music/guest.js`) in its `onReady`. `begin` starts practising, `busy` says a take is under way, `end` stops everything (microphone, MIDI) keeping what counts. A new music app needs that call to work here.
- `kv.js` in a frame uses the session's `KV` (`guestKV`), not one of its own: two copies syncing would overwrite each other.
- The next app loads `PRELOAD` (2 min) before its turn, hidden. Each stage has its own place in the markup, because an iframe moved in the DOM loads again. An app's screens must not use a bare `location.replace('#…')`: called from the session, it resolves against the session's address and loads the session in the frame.
- In "pasa sola" mode (the default since `PLAN_V` 3) the stage waits for `busy` up to `HOLD_MAX` (2 min); the next one then starts whole.
- What Escalas and Canto saved during a stage (`playedIn`) shows in the plan and at the end.

Timing:
- **State:** the running session is `run` (`{stages, idx, acc, seg, base, start, ear}`). `seg` is the `Date.now()` when the current running stretch began, or `null` when paused.
- **Elapsed and recovery:** elapsed time is `acc` plus the time since `seg`, so a reload or a hidden tab picks up where it was. The session is saved in storage and reopens on load.
- **Bells:** they are booked on the `AudioContext` clock (`bookBells`), because background tabs throttle timers but not audio. There is a soft one a minute before the end and three notes at the end. In "pasa sola" mode the bells for all the following stages are booked too. Rescheduling cancels only bells still to come, so one that just started rings out. The stage-change bell is deliberately loud and about 3 s long: a low strike, E-G-C twice with a triangle an octave up, a held top C, and a compressor on the output. A `setTimeout` only drives the system notification and vibration.
- **Background:** browsers freeze silent background tabs (Chrome with Energy Saver, phones on app switch), and that stops the audio clock too. So while the session runs, `setHum` plays a 40 Hz sine at −50 dBFS straight to the output, enough for the browser to count the tab as playing audio (it shows the speaker icon). The Media Session shows the current stage and maps play, pause, next and previous to the session.
- **Wait mode:** the clock counts overtime in red until the user moves on. Overtime counts as practice up to 30 min (`OVER_CAP`).
- **Audio after a reload:** the browser won't play audio until a tap, so a "sonido parado" link appears.

Extras:
- **Screen:** a Wake Lock keeps it on while running.
- **Metronome:** a lookahead scheduler; its tempo is saved per stage (`bpm`).
- **History:** finished sessions of 1 min or more go to `history`, which feeds the week bars, the streak (days with ≥ 5 min) and the last sessions.

Saves under the KV key `music-session-v1` (`{plan, settings, history, run}`), which syncs to Firestore (it is in `SYNCED` and `/music/session/` is in the `SYNC` path test). The running session `run` is part of that value, so it syncs too.

## Checking changes

- `npm run dev` and open `http://localhost:5173/music/`. localhost is a different origin, so it starts with empty data and never touches the real data. `npm test -- music` checks the logic; `npm run build && npm run test:e2e -- -g music` opens and plays the apps.
- Escalas was tested with headless Chrome over CDP (`--remote-debugging-port`, `--autoplay-policy=no-user-gesture-required`), injecting a fake `navigator.requestMIDIAccess` that plays generated takes timed against the booked clicks. New headless can't go narrower than about 500 px; use `Emulation.setDeviceMetricsOverride` for phone width.
