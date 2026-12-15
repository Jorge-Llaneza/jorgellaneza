# music/

Piano practice under one hub: two drills and a practice timer. Plain HTML/CSS/JS, no build step; see the root `CLAUDE.md` for repo-wide rules (no shared code except `kv.js`, every page links back, push to `master` = deploy).

## Layout

| Path | What it is |
| --- | --- |
| `index.html` | Hub, in English: links to the three apps plus the `/` back link. No saved state, no manifest. Inline styles; paper/ink palette with each app's colour (Notes blue `#24518a`, Escalas red `#a3312a`, Sesión green `#2e6a55`), a staff of five hairlines behind the heading, dark mode. |
| `notes/` | **Notes**, English-language sight-reading trainer. |
| `escalas/` | **Escalas**, Spanish-language MIDI scale trainer. |
| `session/` | **Sesión**, Spanish-language practice timer that runs the daily plan stage by stage. |

Each app is self-contained: `index.html`, `styles.css`, `script.js`, `kv.js` (verbatim copy, must stay identical to the root one), `favicon.svg`, `icon-192/512.png`, `manifest.webmanifest` (scope, `start_url` and `id` = `/music/<app>/`). Their back pill (`.home-link`) says "← Music" and points to `/music/`; the hub's points to `/`.

Both used to live at `/notes/` and `/escalas/`. Those directories now hold only an `index.html` that redirects to the new path, for old bookmarks and installed apps; keep them. Saved data didn't move: it's keyed by KV key, not by path, in the one shared IndexedDB database.

The apps share no code and have different designs; don't merge them. Both read MIDI the same way (Web MIDI, `ev.timeStamp` on the `performance.now()` clock).

## Notes (`notes/`)

English UI. A note appears on the staff and the player answers with a MIDI keyboard, the microphone (a real piano), letter keys or the piano on screen. Treble, bass or grand staff, key signatures, an optional pulse, sprint sessions. It starts with a few notes and unlocks more per clef as the player gets fast (`progress: {t, b, g}`); each note keeps its own stats in a Leitner-style box (`MASTER_BOX`), and a level only goes up on a later day. Everything is in `script.js`, wrapped in `KV.ready.then`, in sections: music basics, storage, settings form, audio out, note selection, explanations of wrong answers, session, pulse, staff drawing (SVG), piano, keyboard, MIDI, microphone.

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

- `analysis.js` (`window.SC`, no DOM) holds:
  - the scales (`KEYS` majors, `MINORS`, `MODE`, `keyFor`) and standard fingerings;
  - the alignment of played against expected notes, using edit distance with any octave shift;
  - all scoring and the Spanish findings.

  Each finding is `{area, tone, text, kind, rank, tip}`: `rank` says how specific it is, and `tip` is the exercise shown for it.
- `script.js` holds the UI, the metronome scheduler, MIDI handling, the SVG charts and the history.
  - The result screen leads with one "Trabaja esto ahora" finding, picked by `pickFocus`: the area losing the most points, then the most specific warning in it. The rest is folded.
  - Pedals on the result screen: sustain repeats the scale, sostenuto asks for another.

MIDI timestamps and clicks share `performance.now()` via `AudioContext.getOutputTimestamp()`.

Saves under the KV key `escalas-v1` (`{settings, history, ladder}`), which syncs to Firestore (it is in `SYNCED` and `/music/escalas/` is in the `SYNC` path test), so the escalera tempos and the history follow the user across devices.

Known open issues:
- An up-and-down take abandoned before the top can misalign in `align()` and give an absurd timing score.
- The "light accent doesn't count" message still costs a few points, because the spread is taken as an RMS around 0 after removing the accent.

## Sesión (`session/`)

Spanish UI. A countdown timer for the user's daily practice plan (`C:\Users\jorge\Desktop\JORGE\_Proyectos\plan-estudio-diario.md`). The plan's eight stages are `DEFAULT_PLAN` in `script.js`:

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

Escalas and Lectura link to `/music/escalas/` and `/music/notes/` in a new tab, so the timer keeps running.

Timing:
- **State:** the running session is `run` (`{stages, idx, acc, seg, base, start, ear}`). `seg` is the `Date.now()` when the current running stretch began, or `null` when paused.
- **Elapsed and recovery:** elapsed time is `acc` plus the time since `seg`, so a reload or a hidden tab picks up where it was. The session is saved in storage and reopens on load.
- **Bells:** they are booked on the `AudioContext` clock (`reschedule`), because background tabs throttle timers but not audio. There is a soft one a minute before the end and three notes at the end. In "pasa sola" mode the bells for all the following stages are booked too. Rescheduling cancels only bells still to come, so one that just started rings out. The stage-change bell is deliberately loud and about 3 s long: a low strike, E-G-C twice with a triangle an octave up, a held top C, and a compressor on the output. A `setTimeout` only drives the system notification and vibration.
- **Background:** browsers freeze silent background tabs (Chrome with Energy Saver, phones on app switch), and that stops the audio clock too. So while the session runs, `setHum` plays a 40 Hz sine at −50 dBFS straight to the output, enough for the browser to count the tab as playing audio (it shows the speaker icon). The Media Session shows the current stage and maps play, pause, next and previous to the session.
- **Wait mode:** the clock counts overtime in red until the user moves on. Overtime counts as practice up to 30 min (`OVER_CAP`).
- **Audio after a reload:** the browser won't play audio until a tap, so a "sonido parado" link appears.

Extras:
- **Screen:** a Wake Lock keeps it on while running.
- **Metronome:** a lookahead scheduler; its tempo is saved per stage (`bpm`).
- **History:** finished sessions of 1 min or more go to `history`, which feeds the week bars, the streak (days with ≥ 5 min) and the last sessions.

Saves under the KV key `music-session-v1` (`{plan, settings, history, run}`), which syncs to Firestore (it is in `SYNCED` and `/music/session/` is in the `SYNC` path test). The running session `run` is part of that value, so it syncs too.

## Checking changes

- No Node here. To try an app, serve the repo root (`python -m http.server 8000`) and open `http://localhost:8000/music/`. localhost is a different origin, so it starts with empty data and never touches the real data.
- Escalas was tested with headless Chrome over CDP (`--remote-debugging-port`, `--autoplay-policy=no-user-gesture-required`), injecting a fake `navigator.requestMIDIAccess` that plays generated takes timed against the booked clicks. New headless can't go narrower than about 500 px; use `Emulation.setDeviceMetricsOverride` for phone width.
- Line endings: the root `index.html` is CRLF; keep each file's endings.
