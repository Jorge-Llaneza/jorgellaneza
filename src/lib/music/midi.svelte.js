/**
 * Web MIDI input. What it says about the devices is reactive: `ready` (access granted), `error`, `names`.
 * onmessage(event) gets every message; describeError(err) turns a refusal into what is kept in `error`;
 * ondisconnect() (optional) runs when one is unplugged; unnamed is what a device without a name is called.
 */
export class Midi {
  ready = $state(false);
  error = $state.raw(null);
  names = $state.raw([]);
  access = null;
  pending = null;

  constructor({ onmessage, describeError, unnamed, ondisconnect = null }) { Object.assign(this, { onmessage, describeError, unnamed, ondisconnect }); }
  get supported() { return !!navigator.requestMIDIAccess; }

  /** Asks for access. The promise settles once it's granted or refused; asking again after a refusal is fine. */
  connect() {
    if (!this.supported || this.access || this.pending) return this.pending;
    this.pending = navigator.requestMIDIAccess().then((access) => {
      this.access = access;
      this.error = null;
      this.bind();
      access.onstatechange = (e) => {
        this.bind();
        if (e.port?.type === 'input' && e.port.state === 'disconnected') this.ondisconnect?.();
      };
      this.ready = true;
    }, (err) => {
      this.error = this.describeError(err);
      this.pending = null;
    });
    return this.pending;
  }
  bind() {
    const inputs = Array.from(this.access.inputs.values());
    for (const input of inputs) input.onmidimessage = this.onmessage;
    this.names = inputs.filter((i) => i.state !== 'disconnected').map((i) => i.name || this.unnamed);
  }
  close() {
    if (!this.access) return;
    this.access.onstatechange = null;
    for (const input of this.access.inputs.values()) input.onmidimessage = null;
  }
}
