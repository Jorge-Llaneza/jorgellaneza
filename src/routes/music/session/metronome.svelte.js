import { clamp } from '#lib/math.js';

/** Metronome: books each click a little ahead on the audio clock. */
export class Metronome {
  on = $state(false);
  bpm = $state(60);
  next = 0;
  beat = 0;
  constructor(sound) { this.sound = sound; }

  start() {
    this.on = true;
    clearInterval(this.timer);
    this.next = this.sound.now() + 0.08;
    this.beat = 0;
    this.timer = setInterval(() => this.book(), 25);
    this.book();
  }
  stop() {
    this.on = false;
    clearInterval(this.timer);
  }
  book() {
    const ahead = this.sound.now() + 0.12;
    while (this.next < ahead) {
      this.sound.click(this.next, this.beat % 4 === 0);
      this.next += 60 / this.bpm;
      this.beat++;
    }
  }
  /** Two by two, or four by four above 120. */
  step(dir) { this.bpm = clamp(this.bpm + dir * (this.bpm > 120 || (dir > 0 && this.bpm === 120) ? 4 : 2), 30, 240); }
}
