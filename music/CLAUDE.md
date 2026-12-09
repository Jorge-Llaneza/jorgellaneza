# music/

Two piano drills under one hub. Plain HTML/CSS/JS, no build step; see the root `CLAUDE.md` for repo-wide rules (no shared code except `kv.js`, every page links back, push to `master` = deploy).

## Layout

| Path | What it is |
| --- | --- |
| `index.html` | Hub, in English: links to the two drills plus the `/` back link. No saved state, no manifest. Inline styles; paper/ink palette with each drill's colour (Notes blue `#24518a`, Escalas red `#a3312a`), a staff of five hairlines behind the heading, dark mode. |
| `notes/` | **Notes**, English-language sight-reading trainer. |
| `escalas/` | **Escalas**, Spanish-language MIDI scale trainer. |

Each drill is self-contained: `index.html`, `styles.css`, `script.js`, `kv.js` (verbatim copy, must stay identical to the root one), `favicon.svg`, `icon-192/512.png`, `manifest.webmanifest` (scope, `start_url` and `id` = `/music/<app>/`). Their back pill (`.home-link`) says "← Music" and points to `/music/`; the hub's points to `/`.

Both used to live at `/notes/` and `/escalas/`. Those directories now hold only an `index.html` that redirects to the new path, for old bookmarks and installed apps; keep them. Saved data didn't move: it's keyed by KV key, not by path, in the one shared IndexedDB database.

The two drills share no code and have different designs; don't merge them. Both read MIDI the same way (Web MIDI, `ev.timeStamp` on the `performance.now()` clock).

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

Saves under the KV key `escalas-v1` (`{settings, history, ladder}`). It's **local only**: the key is deliberately not in `SYNCED`.

Known open issues:
- An up-and-down take abandoned before the top can misalign in `align()` and give an absurd timing score.
- The "light accent doesn't count" message still costs a few points, because the spread is taken as an RMS around 0 after removing the accent.

## Checking changes

- No Node here. To try a drill, serve the repo root (`python -m http.server 8000`) and open `http://localhost:8000/music/`. localhost is a different origin, so it starts with empty data and never touches the real data.
- Escalas was tested with headless Chrome over CDP (`--remote-debugging-port`, `--autoplay-policy=no-user-gesture-required`), injecting a fake `navigator.requestMIDIAccess` that plays generated takes timed against the booked clicks. New headless can't go narrower than about 500 px; use `Emulation.setDeviceMetricsOverride` for phone width.
- Line endings: the root `index.html` is CRLF; keep each file's endings.
