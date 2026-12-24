// Perreo sucio sintetizado con Web Audio, y el reloj al que se baila.
const BPM = 95;
export const BEAT = 60 / BPM, STEP = BEAT / 4, BAR = BEAT * 4;

var BASS = [55, 43.65, 49, 41.2];                                 // A1 F1 G1 E1: i - VI - VII - V, abajo del todo
var CH = [[440, 523.25, 466.16, 659.25], [440, 523.25, 466.16, 349.23],   // La frigio: el si bemol le da lo oscuro
          [392, 466.16, 440, 587.33], [329.63, 392, 349.23, 493.88]];
var LEAD_STEPS = { 0: 0, 3: 1, 6: 2, 8: 0, 11: 3, 14: 2 };
var BASS_HITS = { 0: 3, 3: 3, 6: 2, 8: 3, 11: 3, 14: 2 };         // el 808 sigue el tresillo del dembow

/** start() empieza a sonar (lanza si no hay audio), toggle() pausa o sigue y devuelve si suena; time: segundos de baile. */
export function createMusic() {
  var ctx = null, master, drumBus, bassBus, leadBus, hatBus, delay, noiseBuf, t0 = 0, nextStep = 0, timer = null;
  var silentStart = performance.now() / 1000;                      // hasta que suena, se baila con el reloj de la página

  function shaper(k) {                                             // saturación: cuanto más k, más sucio
    var ws = ctx.createWaveShaper(), n = 2048, c = new Float32Array(n);
    for (var i = 0; i < n; i++) { var x = i * 2 / n - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)); }
    ws.curve = c; ws.oversample = '4x'; return ws;
  }
  function initAudio() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.knee.value = 6; comp.ratio.value = 8; comp.attack.value = 0.003; comp.release.value = 0.12;
    var out = ctx.createGain(); out.gain.value = 1.35;
    master = ctx.createGain(); master.gain.value = 0.8;
    var glue = shaper(2.5); master.connect(glue); glue.connect(comp); comp.connect(out); out.connect(ctx.destination);

    drumBus = ctx.createGain(); var dDrive = shaper(6); drumBus.connect(dDrive); dDrive.connect(master);
    bassBus = ctx.createGain(); var bDrive = shaper(24), bLp = ctx.createBiquadFilter();
    bLp.type = 'lowpass'; bLp.frequency.value = 1100;               // armónicos del sub para que se oiga hasta en el móvil
    bassBus.connect(bDrive); bDrive.connect(bLp); bLp.connect(master);
    leadBus = ctx.createGain(); var lDrive = shaper(8); leadBus.connect(lDrive); lDrive.connect(master);
    hatBus = ctx.createGain(); hatBus.connect(master);

    delay = ctx.createDelay(1); delay.delayTime.value = STEP * 3;
    var fb = ctx.createGain(); fb.gain.value = 0.3;
    var wet = ctx.createGain(); wet.gain.value = 0.3;
    delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    var ch = noiseBuf.getChannelData(0);
    for (var i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  }
  function env(g, t, peak, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  function noise(t, dur, type, freq, peak, q, sweepTo, dest) {
    var src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    var f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); if (q) f.Q.value = q;
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    var g = ctx.createGain();
    if (sweepTo) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + dur * 0.95); g.gain.linearRampToValueAtTime(0, t + dur); }
    else env(g, t, peak, dur);
    src.connect(f); f.connect(g); g.connect(dest || master);
    src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  function tone(t, type, f0, f1, fdur, peak, dur, dest) {
    var o = ctx.createOscillator(), g = ctx.createGain(); o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + fdur);
    env(g, t, peak, dur); o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
  }
  function duck(t) {                                               // sidechain: todo se aparta cuando pega el bombo
    [leadBus, hatBus].forEach(function (b) {
      b.gain.setValueAtTime(0.3, t); b.gain.linearRampToValueAtTime(1, t + 0.2);
    });
  }
  function kick(t, big) {                                          // 808 con clic, saturado en el bus de batería
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(200, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.06);
    o.frequency.exponentialRampToValueAtTime(42, t + (big ? 1.2 : 0.4));
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(1, t + 0.003);
    g.gain.setTargetAtTime(0.0001, t + 0.05, big ? 0.35 : 0.11);
    o.connect(g); g.connect(drumBus); o.start(t); o.stop(t + (big ? 1.8 : 0.6));
    noise(t, 0.012, 'highpass', 3000, 0.6, 0, 0, drumBus);
    duck(t);
  }
  function snare(t, vel) {                                         // la palma del dembow: tres golpes de ruido + cuerpo
    [0, 0.011, 0.022].forEach(function (d, k) {
      noise(t + d, k === 2 ? 0.17 : 0.02, 'bandpass', 1400, 0.75 * vel, 0.9, 0, drumBus);
    });
    noise(t, 0.09, 'highpass', 4500, 0.3 * vel, 0, 0, drumBus);
    tone(t, 'triangle', 260, 175, 0.06, 0.5 * vel, 0.12, drumBus);
  }
  function timbal(t, vel, f) { tone(t, 'sine', f, f * 0.68, 0.12, 0.55 * vel, 0.2, drumBus); }
  function hat(t, open, vel) { noise(t, open ? 0.22 : 0.035, 'highpass', open ? 6500 : 8500, (open ? 0.16 : 0.2) * vel, 0, 0, hatBus); }
  function bass(t, f, dur, glide) {                                // sub 808 distorsionado, con subidón de octava
    var o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o2.type = 'triangle';
    o.frequency.setValueAtTime(f * 1.5, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.03);
    o2.frequency.setValueAtTime(f * 2, t);
    if (glide) { o.frequency.exponentialRampToValueAtTime(f * 2, t + dur * 0.8); o2.frequency.exponentialRampToValueAtTime(f * 4, t + dur * 0.8); }
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.7, t + 0.006);
    g.gain.setValueAtTime(0.6, t + dur * 0.85); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    var g2 = ctx.createGain(); g2.gain.value = 0.35;
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(bassBus);
    o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  }
  function lead(t, f, dur, bright) {                               // dos sierras desafinadas, saturadas
    var g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.Q.value = 6;
    lp.frequency.setValueAtTime(bright ? 4200 : 2200, t); lp.frequency.exponentialRampToValueAtTime(500, t + dur);
    [-9, 9].forEach(function (cents) {
      var o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = cents;
      o.connect(lp); o.start(t); o.stop(t + dur + 0.05);
    });
    env(g, t, 0.09, dur); lp.connect(g); g.connect(leadBus); g.connect(delay);
  }
  function horn(t) {                                               // la bocina: pa, pa, paaaa
    [[0, STEP * 1.1], [STEP * 1.5, STEP * 1.1], [STEP * 3, STEP * 5]].forEach(function (h) {
      var s = t + h[0], d = h[1], g = ctx.createGain(), lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 3200;
      [466, 470, 587, 591].forEach(function (f) {
        var o = ctx.createOscillator(); o.type = 'sawtooth';
        o.frequency.setValueAtTime(f, s); o.frequency.setValueAtTime(f, s + d * 0.7);
        o.frequency.exponentialRampToValueAtTime(f * 0.94, s + d);
        o.connect(lp); o.start(s); o.stop(s + d + 0.05);
      });
      g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.07, s + 0.01);
      g.gain.setValueAtTime(0.07, s + d * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, s + d);
      lp.connect(g); g.connect(leadBus);
    });
  }
  function scheduleStep(n, t) {
    var s = n % 16, bar = Math.floor(n / 16), b4 = bar % 4, balanced = b4 >= 2;
    var drop = b4 === 2 && s === 0;
    if (s % 4 === 0) kick(t, drop);
    if (s === 3 || s === 6 || s === 11 || s === 14) snare(t, 1);
    if (s === 7 || s === 15) timbal(t, 0.5, 210);
    if (balanced && (s === 10 || s === 13)) timbal(t, 0.7, 160);
    if (s % 2 === 0) hat(t, s === 2 || s === 10, s % 4 === 2 ? 1.3 : 0.8);
    if (b4 === 3 && s >= 12) { hat(t, false, 0.9); hat(t + STEP / 2, false, 0.6); }   // redoble de hats
    if (s in BASS_HITS) bass(t, BASS[b4], STEP * BASS_HITS[s], s === 14);
    if (s in LEAD_STEPS && (balanced || s < 8)) lead(t, CH[b4][LEAD_STEPS[s]], STEP * 2.2, balanced);
    if (balanced && s === 0) lead(t, CH[b4][0] * 2, STEP * 3, true);
    if (b4 === 1 && s === 8) noise(t, STEP * 8, 'bandpass', 400, 0.5, 2, 9000);        // subida antes de rotar
    if (b4 === 1 && s >= 12) snare(t, 0.5 + (s - 12) * 0.15);                          // redoble
    if (drop) { noise(t, 1.3, 'highpass', 4500, 0.4); horn(t); }                       // ¡rotación!: platillo y bocina
    if (b4 === 3 && (s === 13 || s === 15)) snare(t, 0.7);
  }
  function pump() {
    while (t0 + nextStep * STEP < ctx.currentTime + 0.14) {
      var t = t0 + nextStep * STEP;
      if (t >= ctx.currentTime - 0.01) scheduleStep(nextStep, t);
      nextStep++;
    }
  }

  return {
    start() {
      initAudio();
      ctx.resume()?.catch?.(function () {});
      t0 = ctx.currentTime + 0.12; nextStep = 0;
      timer = setInterval(pump, 25); pump();
    },
    toggle() {
      var on = ctx.state !== 'running';
      if (on) ctx.resume(); else ctx.suspend();
      return on;
    },
    get time() {
      if (timer) return Math.max(0, ctx.currentTime - t0 - (ctx.outputLatency || 0));
      return performance.now() / 1000 - silentStart;
    },
    close() { clearInterval(timer); ctx?.close(); },
  };
}
