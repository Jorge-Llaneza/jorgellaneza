import { median, sd } from '#lib/math.js';
import { freqOf } from '#lib/music/sound.js';
import { Stage } from './stage.svelte.js';
import { Stretch } from './voice.js';
import { tr } from './i18n.js';

/** Free tuner: nearest note, cents, Hz and vibrato; measures the range. */
export class Tuner extends Stage {
  free = true;
  measured = $state('');             // what came out of measuring the range
  voice = null;
  centre = null;                     // note the graph is centred on
  stable = null;                     // last one held

  constructor(app) {
    super(app, true);
    this.title = tr('Canta lo que quieras');
    this.eyebrow = tr('Afinador libre');
    this.sub = tr('Te digo qué nota es, cuánto te desvías y si hay vibrato');
    this.trace.draw(null);
    this.listen();
  }
  listen() { this.mic.onframe = this.frame; }
  onresume() { this.listen(); }
  replay() { this.resume(); }
  skip() {}

  frame = (t, m) => {
    if (m === undefined) return;
    if (m == null) {
      this.heard = null;
      this.trace.push(t, null, this.centre);
      if (this.voice && t - this.voice.end.t > 0.3) this.voice = null;
    } else {
      this.voice ??= new Stretch(t);
      const { voice } = this, s = voice.push(t, m);
      voice.forgetBefore(t - 1.5);
      if (this.centre == null || Math.abs(s - this.centre) > 1.6) this.centre = Math.round(s);
      const last = voice.ss.slice(-20);
      if (t - voice.ts[0] > 0.8 && sd(last) < 0.25) this.stable = Math.round(median(last));
      this.heard = { m: s, hz: freqOf(s), vib: voice.vibrato };
      this.trace.push(t, m, Math.round(s));
    }
    if (this.centre != null) this.trace.live(this.centre, t);
  };

  /** The note just held is the lowest ('lo') or the highest ('hi') comfortable one. */
  measure(which) {
    const { stable: n, settings: s, noteName } = this, low = which === 'lo';
    if (n == null) { this.measured = tr('Sostén la nota un momento y vuelve a pulsar.'); return; }
    // Two semitones of margin below and three above: the top is where pushing starts.
    if (low) this.store.setRange(Math.min(n + 2, s.hi - 5), s.hi);
    else this.store.setRange(s.lo, Math.max(n - 3, s.lo + 5));
    this.measured = tr('{a}: {b}. Tu rango queda de {c} a {d} ({e} semitonos de margen).', { a: low ? tr('Grave') : tr('Aguda'), b: noteName(n), c: noteName(s.lo), d: noteName(s.hi), e: low ? tr('dos') : tr('tres') });
  }
}
