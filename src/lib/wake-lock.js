/** Keeps the screen on while it's wanted. The browser drops it when the page is hidden: ask again on return. */
export class WakeLock {
  #lock = null;
  #wanted = false;
  async on() {
    this.#wanted = true;
    if (!navigator.wakeLock || this.#lock || document.hidden) return;
    try {
      const lock = await navigator.wakeLock.request('screen');
      if (!this.#wanted || this.#lock) { lock.release(); return; }
      this.#lock = lock;
      lock.addEventListener('release', () => { if (this.#lock === lock) this.#lock = null; });
    } catch (e) { /* not allowed (battery saver, iframe): the screen may turn off */ }
  }
  off() {
    this.#wanted = false;
    this.#lock?.release().catch(() => {});
    this.#lock = null;
  }
}
