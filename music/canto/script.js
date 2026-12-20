KV.ready.then(() => {
  'use strict';

  // ---------- music basics ----------
  const LETTERS = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  const SOLFEGE = ['Do', 'Do♯', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const pc = (m) => ((m % 12) + 12) % 12;
  const octOf = (m) => Math.floor(m / 12) - 1;
  // Scientific octaves: C4 / Do4 is middle C.
  const noteName = (m, oct = true) => (db.settings.names === 'letters' ? LETTERS : SOLFEGE)[pc(m)] + (oct ? octOf(m) : '');
  const freqOf = (m) => 440 * Math.pow(2, (m - 69) / 12);

  const INTERVALS = [
    { s: 1, name: '2ª menor', short: '2m' },
    { s: 2, name: '2ª mayor', short: '2M' },
    { s: 3, name: '3ª menor', short: '3m' },
    { s: 4, name: '3ª mayor', short: '3M' },
    { s: 5, name: '4ª justa', short: '4J' },
    { s: 6, name: 'tritono', short: 'TT' },
    { s: 7, name: '5ª justa', short: '5J' },
    { s: 8, name: '6ª menor', short: '6m' },
    { s: 9, name: '6ª mayor', short: '6M' },
    { s: 10, name: '7ª menor', short: '7m' },
    { s: 11, name: '7ª mayor', short: '7M' },
    { s: 12, name: 'octava', short: '8J' },
  ];
  const INT = Object.fromEntries(INTERVALS.map((i) => [i.s, i]));
  // Cadences in close voice leading (I, IV in 2nd inversion, V in 1st, I), over a bass on each root.
  // Natural minor uses a minor v, so the 7th degree it then asks for isn't contradicted.
  const SCALES = {
    major: { name: 'mayor', steps: [0, 2, 4, 5, 7, 9, 11, 12], triad: [0, 4, 7], cadence: [[0, 4, 7], [0, 5, 9], [-1, 2, 7], [0, 4, 7, 12]],
      fn: ['tónica', 'supertónica', 'mediante', 'subdominante', 'dominante', 'superdominante', 'sensible'] },
    minor: { name: 'menor natural', steps: [0, 2, 3, 5, 7, 8, 10, 12], triad: [0, 3, 7], cadence: [[0, 3, 7], [0, 5, 8], [-2, 2, 7], [0, 3, 7, 12]],
      fn: ['tónica', 'supertónica', 'mediante', 'subdominante', 'dominante', 'superdominante', 'subtónica'] },
    harm: { name: 'menor armónica', steps: [0, 2, 3, 5, 7, 8, 11, 12], triad: [0, 3, 7], cadence: [[0, 3, 7], [0, 5, 8], [-1, 2, 7], [0, 3, 7, 12]],
      fn: ['tónica', 'supertónica', 'mediante', 'subdominante', 'dominante', 'superdominante', 'sensible'] },
  };
  const CADENCE_BASS = [0, 5, -5, 0];
  // Just intonation minus equal temperament, in cents, by semitones above the tonic. Only used with
  // the drone, where a singer may lock onto the pure interval: both count as in tune.
  const JUST = [0, 11.7, 3.9, 15.6, -13.7, -2, -9.8, 2, 13.7, -15.6, 17.6, -11.7];
  // The top of a scale is the tonic again: labelled 1º, not 8º.
  const DEGREE = ['1º', '2º', '3º', '4º', '5º', '6º', '7º', '1º'];
  const EXERCISES = {
    calent: 'Calentamiento',
    nota: 'La nota',
    memoria: 'Memoria',
    grados: 'Grados',
    int: 'Intervalos',
    arm: 'Dos a la vez',
    escala: 'Escalas',
    arp: 'Arpegios',
    eco: 'Eco',
    enfriar: 'Vuelta a la calma',
  };
  // The guided 10 minutes, in order, with a short rest between blocks (REST) and a cool-down at the end.
  const GUIDE = [
    { ex: ['calent'], sec: 90, name: 'Calentamiento' },
    { ex: ['nota', 'memoria'], sec: 60, name: 'La nota' },
    { ex: ['grados', 'int'], sec: 180, name: 'Grados e intervalos' },
    { ex: ['escala', 'arp'], sec: 120, name: 'Escalas y arpegios', drone: true, newKey: true },
    { ex: ['eco'], sec: 120, name: 'Eco a ciegas', blind: true },
    { ex: ['enfriar'], sec: 30, name: 'Vuelta a la calma', cool: true },
  ];
  const GUIDE_TOTAL = GUIDE.reduce((a, b) => a + b.sec, 0);
  const REST = 10;
  // How long a note must be held before it's judged: [single notes and intervals, notes of a sequence].
  const HOLDS = { 0.6: [1, 0.5], 0.8: [1.5, 0.6], 1.5: [2, 0.8] };
  // Comfortable middle of each voice. Low and middle voices stay under the passaggio; the soprano
  // preset touches the first female one (around Mi4–Fa4), which is fine sung lightly.
  const VOICES = {
    bajo: { name: 'Bajo', lo: 40, hi: 59 },
    bar: { name: 'Barítono', lo: 43, hi: 62 },
    ten: { name: 'Tenor', lo: 48, hi: 64 },
    alt: { name: 'Contralto', lo: 53, hi: 69 },
    mez: { name: 'Mezzo', lo: 57, hi: 72 },
    sop: { name: 'Soprano', lo: 60, hi: 76 },
  };

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const randInt = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
  const sd = (a) => { if (a.length < 2) return 0; const m = mean(a); return Math.sqrt(mean(a.map((x) => (x - m) ** 2))); };
  const median = (a) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); const h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
  const signed = (c) => (c > 0 ? '+' : c < 0 ? '−' : '±') + Math.abs(Math.round(c));
  const fmtS = (s) => s.toFixed(1).replace('.', ',') + ' s';
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  function pickWeighted(items, weight) {
    const ws = items.map(weight);
    let r = Math.random() * ws.reduce((a, b) => a + b, 0);
    for (let i = 0; i < items.length; i++) { r -= ws[i]; if (r <= 0) return items[i]; }
    return items[items.length - 1];
  }

  // ---------- storage ----------
  const STORE_KEY = 'canto-v1';
  const HISTORY_MAX = 120;
  const SETTINGS_V = 2;
  const DEFAULTS = {
    settings: {
      sv: SETTINGS_V, voice: '', lo: 48, hi: 60, mode: 'guided', ex: ['nota', 'grados', 'int'], ints: [2, 4, 7, 12], dir: 'both',
      scales: ['major'], len: 10, hold: 0.8, check: true, anyOct: true, names: 'solfege', tonal: true,
      phones: false, drone: true, droneVol: 0.2, blind: 'auto', tone: 'piano',
      // false until the singer picks a voice, sets the range or measures it: the default range is a man's.
      ranged: false,
    },
    // Rounds: {t, dur (s), ex, n, score, afin, estab, entrada, first, bias, items: [{k, c, r, f, h}]}
    history: [],
  };
  const db = load();
  function load() {
    try {
      const raw = JSON.parse(KV.getItem(STORE_KEY));
      if (raw && typeof raw === 'object') {
        const rs = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
        const s = { ...DEFAULTS.settings, ...rs };
        for (const k of ['ex', 'ints', 'scales']) if (!Array.isArray(s[k])) s[k] = DEFAULTS.settings[k].slice();
        if (!HOLDS[s.hold]) s.hold = 0.8;
        if (rs.sv !== SETTINGS_V) {
          // Version 1 had higher ceilings per voice type and fewer exercises.
          if (VOICES[s.voice]) { s.lo = VOICES[s.voice].lo; s.hi = VOICES[s.voice].hi; }
          s.mode = 'guided';
          s.sv = SETTINGS_V;
        }
        const history = (Array.isArray(raw.history) ? raw.history : [])
          .filter((r) => r && typeof r === 'object' && Array.isArray(r.items) && Array.isArray(r.ex))
          .map((r) => ({ ...r, items: r.items.filter((i) => i && typeof i.k === 'string') }));
        // Saved before `ranged` existed: whoever already sang or touched the range has chosen it.
        if (!('ranged' in rs)) s.ranged = !!(s.voice || history.length || s.lo !== 48 || s.hi !== 60);
        return { settings: s, history };
      }
    } catch (e) { /* missing or corrupt: start fresh */ }
    return JSON.parse(JSON.stringify(DEFAULTS));
  }
  function save() {
    try { KV.setItem(STORE_KEY, JSON.stringify(db)); } catch (e) { /* ignore */ }
  }

  // ---------- DOM ----------
  const $ = (id) => document.getElementById(id);
  const screens = { menu: $('screen-menu'), sing: $('screen-sing'), result: $('screen-result') };
  let current = 'menu';
  function show(name) {
    current = name;
    for (const [k, el] of Object.entries(screens)) el.dataset.active = String(k === name);
    window.scrollTo(0, 0);
  }

  // ---------- settings form ----------
  const form = $('settings');
  function buildRangeSelects() {
    for (const id of ['lo', 'hi']) {
      const sel = form.elements[id];
      sel.innerHTML = '';
      for (let m = 36; m <= 84; m++) {
        const o = document.createElement('option');
        o.value = m;
        o.textContent = noteName(m) + (m === 60 ? ' (central)' : '');
        sel.appendChild(o);
      }
      sel.value = db.settings[id];
    }
  }
  function buildIntChips() {
    const ic = $('int-chips');
    ic.innerHTML = '';
    for (const i of INTERVALS) {
      const l = document.createElement('label');
      l.innerHTML = `<input type="checkbox" name="ints" value="${i.s}"><span title="${i.name}">${i.short}</span>`;
      ic.appendChild(l);
    }
  }
  function fillForm() {
    const s = db.settings;
    buildRangeSelects();
    buildIntChips();
    for (const el of form.elements) {
      if (!el.name) continue;
      const v = s[el.name];
      if (el.type === 'checkbox' && Array.isArray(v)) el.checked = v.map(String).includes(el.value);
      else if (el.type === 'checkbox') el.checked = !!v;
      else if (el.type === 'radio') el.checked = String(v) === el.value;
      else el.value = v;
    }
    renderHints();
  }
  function readForm() {
    const s = db.settings;
    const f = form.elements;
    const checked = (name) => [...form.querySelectorAll(`input[name="${name}"]:checked`)].map((e) => e.value);
    const radio = (name) => (form.querySelector(`input[name="${name}"]:checked`) || {}).value;
    s.voice = radio('voice') || '';
    s.lo = +f.lo.value;
    s.hi = +f.hi.value;
    if (s.hi < s.lo) [s.lo, s.hi] = [s.hi, s.lo];
    s.mode = radio('mode') || 'guided';
    s.ex = checked('ex');
    s.ints = checked('ints').map(Number);
    s.dir = radio('dir') || 'both';
    s.scales = checked('scales');
    s.len = +radio('len') || 10;
    s.hold = +radio('hold') || 0.8;
    s.blind = radio('blind') || 'auto';
    s.tone = radio('tone') || 'piano';
    s.droneVol = +radio('droneVol') || 0.2;
    for (const k of ['check', 'anyOct', 'tonal', 'phones', 'drone']) s[k] = f[k].checked;
    s.names = radio('names') || 'solfege';
  }
  form.addEventListener('change', (e) => {
    if (e.target.name === 'voice' && VOICES[e.target.value]) {
      form.elements.lo.value = VOICES[e.target.value].lo;
      form.elements.hi.value = VOICES[e.target.value].hi;
      db.settings.ranged = true;
    }
    if (e.target.name === 'lo' || e.target.name === 'hi') {
      const r = form.querySelector('input[name="voice"]:checked');
      if (r) r.checked = false;
      db.settings.ranged = true;
    }
    const names = db.settings.names;
    readForm();
    if (names !== db.settings.names) { buildRangeSelects(); renderSide(); }
    save();
    renderHints();
  });
  function renderHints() {
    const s = db.settings;
    const span = s.hi - s.lo;
    $('range-hint').textContent = `De ${noteName(s.lo)} a ${noteName(s.hi)}: ${span} semitonos (Do4 es el do central). ` +
      (span < 7 ? 'Con tan poco margen casi no caben intervalos; abre un poco el rango.' : span < 12 ? 'Las escalas y arpegios serán de 5 notas: la octava no cabe.' : 'Caben escalas de una octava.') +
      (span > 19 ? ' Es tu zona de trabajo, no tu nota más aguda: por encima del paso de registro es fácil apretar.' : '') +
      (s.voice || s.ranged ? '' : ' Si no sabes tu tesitura, mídela con el afinador libre.');
    const guided = s.mode === 'guided';
    $('free-fields').hidden = guided;
    $('guided-hint').hidden = !guided;
    form.elements.drone.disabled = !s.phones;
    $('drone-label').classList.toggle('off', !s.phones);
    const errs = [];
    if (!s.ranged) errs.push('Antes de empezar, elige tu voz arriba o mide tu tesitura con el afinador libre.');
    if (!guided) {
      if (!s.ex.length) errs.push('Marca al menos un ejercicio.');
      if (s.ex.includes('int') && !s.ints.length) errs.push('Marca algún intervalo.');
      if ((s.ex.includes('int') || s.ex.includes('arm')) && s.ints.length && !s.ints.some((i) => i <= span)) errs.push('Ningún intervalo marcado cabe en tu rango.');
    } else if (!s.ints.some((i) => i <= span)) errs.push('Ningún intervalo marcado cabe en tu rango.');
    $('start-hint').textContent = errs.join(' ');
    $('start').disabled = errs.length > 0;
  }

  // ---------- audio out ----------
  let actx = null;
  let master = null;
  function audio() {
    if (!actx) {
      actx = new (window.AudioContext || window.webkitAudioContext)();
      master = actx.createGain();
      master.gain.value = 0.55;
      const comp = actx.createDynamicsCompressor();
      master.connect(comp).connect(actx.destination);
    }
    // iOS leaves it 'interrupted' after a screen lock or a call, not 'suspended'.
    if (actx.state !== 'running' && actx.state !== 'closed') actx.resume().catch(() => {});
    return actx;
  }
  // Any tap brings a stalled context back (resume needs a user gesture on iOS).
  for (const ev of ['pointerdown', 'keydown']) document.addEventListener(ev, () => { if (actx && actx.state !== 'running') audio(); }, true);
  // A soft piano: a few slightly stretched partials, each decaying faster the higher it is.
  function pianoNote(m, t, dur, vel = 0.5) {
    const c = audio();
    const f0 = freqOf(m);
    const out = c.createGain();
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = Math.min(9000, f0 * 9);
    out.connect(lp).connect(master);
    const parts = [[1, 1], [2, 0.42], [3, 0.2], [4, 0.12], [5, 0.06], [6, 0.035]];
    const end = t + dur + 0.6;
    for (const [n, a] of parts) {
      const o = c.createOscillator();
      // Stretched partials (B = 0.0002), normalised so the fundamental stays exactly on pitch.
      o.frequency.value = (f0 * n * (1 + 0.0002 * n * n)) / 1.0002;
      const g = c.createGain();
      const decay = 1.6 / n + 0.25;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(a * vel, t + 0.006);
      g.gain.setTargetAtTime(a * vel * 0.25, t + 0.006, decay);
      g.gain.setTargetAtTime(0, t + dur, 0.12);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(end);
    }
    return end;
  }
  // A held, soft organ-like tone: easier to match than a note that dies away.
  function organNote(m, t, dur, vel = 0.4, dest = master) {
    const c = audio();
    const f0 = freqOf(m);
    const out = c.createGain();
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(vel, t + 0.06);
    out.gain.setValueAtTime(vel, t + dur);
    out.gain.linearRampToValueAtTime(0, t + dur + 0.18);
    out.connect(dest);
    const end = t + dur + 0.2;
    for (const [n, a] of [[1, 1], [2, 0.3], [3, 0.12], [4, 0.05]]) {
      const o = c.createOscillator();
      o.frequency.value = f0 * n;
      const g = c.createGain();
      g.gain.value = a * 0.5;
      o.connect(g).connect(out);
      o.start(t);
      o.stop(end);
    }
    return end;
  }
  // Plays [{m: midi or [midis], at, dur, vel, tone}] from now. Without headphones the mic ignores
  // everything until the sound has died away.
  function playSeq(seq) {
    const c = audio();
    const t0 = c.currentTime + 0.08;
    let end = t0;
    for (const ev of seq) {
      const ms = Array.isArray(ev.m) ? ev.m : [ev.m];
      const organ = (ev.tone || 'piano') === 'organ';
      for (const m of ms) {
        const v = (ev.vel || 0.5) / Math.sqrt(ms.length);
        end = Math.max(end, organ ? organNote(m, t0 + ev.at, ev.dur, v * 0.8) : pianoNote(m, t0 + ev.at, ev.dur, v));
      }
      // A low single note is barely audible on a phone speaker: double it an octave up, softly.
      if (ms.length === 1 && ms[0] < 48) {
        const v = (ev.vel || 0.5) * 0.45;
        end = Math.max(end, organ ? organNote(ms[0] + 12, t0 + ev.at, ev.dur, v * 0.8) : pianoNote(ms[0] + 12, t0 + ev.at, ev.dur, v));
      }
    }
    if (!db.settings.phones) gateUntil = Math.max(gateUntil, end + 0.15);
    return end;
  }
  // Drone: tonic and fifth, held while singing. Only with headphones (the mic would hear it).
  let drone = null;
  function startDrone(tonic) {
    stopDrone();
    const c = audio();
    const g = c.createGain();
    g.gain.setValueAtTime(0, c.currentTime);
    g.gain.linearRampToValueAtTime(db.settings.droneVol || 0.2, c.currentTime + 0.4);
    g.connect(master);
    const oscs = [];
    for (const m of [tonic, tonic + 7]) {
      for (const [n, a] of [[1, 1], [2, 0.3], [3, 0.12]]) {
        const o = c.createOscillator();
        o.frequency.value = freqOf(m) * n;
        const og = c.createGain();
        og.gain.value = a * 0.25;
        o.connect(og).connect(g);
        o.start();
        oscs.push(o);
      }
    }
    // While it fades in, nobody should be singing yet: whatever the mic hears is the drone leaking.
    drone = { g, oscs, notes: [tonic - 12, tonic, tonic + 7], t0: c.currentTime, bleed: 0 };
    $('bleed-hint').hidden = true;
  }
  function stopDrone() {
    if (!drone) return;
    const c = audio();
    drone.g.gain.cancelScheduledValues(c.currentTime);
    drone.g.gain.setTargetAtTime(0, c.currentTime, 0.08);
    const { g, oscs } = drone;
    setTimeout(() => { oscs.forEach((o) => o.stop()); g.disconnect(); }, 800);
    drone = null;
  }

  // ---------- microphone and pitch ----------
  const mic = { stream: null, src: null, an: null, buf: null, dec: null, raf: 0, pending: null, idle: 0 };
  // The voicing threshold follows the room: four times the noise floor, between −48 and −40 dBFS.
  const VOICED_RMS_MIN = 0.004;
  const VOICED_RMS_MAX = 0.01;
  const QUIET_RMS = 0.02;
  const VOICED_CLARITY = 0.8;
  let noiseFloor = 0.002;
  let gateUntil = 0;
  let onFrame = null; // (t, midiFloat | null | undefined when gated, rms) for every analysed frame
  // The expected pitch (midi), set while a prompt listens: lets the detector settle an octave doubt.
  let pitchHint = null;
  // The chosen input. Device ids belong to this browser, so it's kept in a key of its own that
  // never syncs. Empty: the system default.
  const MIC_KEY = 'canto-mic';
  let micId = KV.getItem(MIC_KEY) || '';
  // One opening at a time: a double tap must not open two streams and two loops.
  function startMic() {
    if (mic.stream) return Promise.resolve(true);
    if (!mic.pending) mic.pending = openMic().finally(() => { mic.pending = null; });
    return mic.pending;
  }
  async function openMic() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      micError('Este navegador no deja usar el micrófono aquí (hace falta HTTPS).');
      return false;
    }
    const base = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };
    // Safari: keep the output on the loudspeaker, not the earpiece, while the mic is open.
    try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch (e) { /* ignore */ }
    let fellBack = false;
    try {
      const c = audio();
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: micId ? { ...base, deviceId: { exact: micId } } : base });
      } catch (err) {
        // The saved device is gone (unplugged headset): fall back to the default.
        if (!micId || !err || !['OverconstrainedError', 'NotFoundError', 'NotReadableError'].includes(err.name)) throw err;
        fellBack = true;
        stream = await navigator.mediaDevices.getUserMedia({ audio: base });
      }
      mic.stream = stream;
      mic.src = c.createMediaStreamSource(stream);
      mic.an = c.createAnalyser();
      // At 88.2/96 kHz a 2048-sample window is too short for a bass: take 4096 and halve the rate.
      const hiRate = c.sampleRate > 50000;
      mic.an.fftSize = hiRate ? 4096 : 2048;
      mic.buf = new Float32Array(mic.an.fftSize);
      mic.dec = hiRate ? new Float32Array(2048) : null;
      mic.src.connect(mic.an);
      quiet.length = 0;
      micLoop();
      const track = stream.getAudioTracks()[0];
      if (track) track.addEventListener('ended', () => micLost(track));
      $('mic-line').classList.remove('warn');
      $('mic-line').textContent = 'Escuchando: ' + ((track && track.label) || 'micrófono') + '.' +
        (fellBack ? ' El micrófono que elegiste no está conectado: uso el predeterminado.' : '');
      refreshMics().catch(() => {});
      return true;
    } catch (err) {
      if (mic.stream) stopMic();
      micError(err && err.name === 'NotAllowedError'
        ? 'No me has dado permiso para el micrófono. Permítelo en la barra de direcciones y vuelve a empezar.'
        : 'No encuentro micrófono: ' + ((err && err.message) || 'error desconocido'));
      return false;
    }
  }
  function stopMic() {
    cancelAnimationFrame(mic.raf);
    clearTimeout(mic.idle);
    if (mic.src) mic.src.disconnect();
    if (mic.stream) mic.stream.getTracks().forEach((t) => t.stop());
    mic.stream = mic.src = mic.an = null;
    recent.length = 0;
    quiet.length = 0;
    for (const el of levels) el.style.width = '0';
    $('level-hint').hidden = true;
  }
  // The track ended on its own: unplugged, or taken by the system.
  function micLost(track) {
    if (!mic.stream || !mic.stream.getAudioTracks().includes(track)) return;
    stopMic();
    micError('El micrófono se ha desconectado. Conéctalo o elige otro y sigue.');
    if (current === 'sing') pauseRound('El micrófono se ha desconectado. Pulsa «Otra vez» para seguir.');
  }
  // In the menu the mic only stays open for the level meter, a little while after the last test.
  function idleMic() {
    clearTimeout(mic.idle);
    mic.idle = setTimeout(() => { if (current === 'menu') stopMic(); }, 20000);
  }
  // Fills every .mic-select with the inputs. Before permission the browser hides their names.
  async function refreshMics() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
    const devs = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audioinput');
    const track = mic.stream && mic.stream.getAudioTracks()[0];
    const using = track && track.getSettings ? track.getSettings().deviceId : '';
    for (const sel of document.querySelectorAll('.mic-select')) {
      sel.innerHTML = '';
      const def = document.createElement('option');
      def.value = '';
      def.textContent = 'El predeterminado del sistema';
      sel.appendChild(def);
      devs.forEach((d, i) => {
        if (d.deviceId === 'default' || d.deviceId === 'communications') return;
        const o = document.createElement('option');
        o.value = d.deviceId;
        o.textContent = d.label || `Micrófono ${i + 1}`;
        sel.appendChild(o);
      });
      sel.value = micId && [...sel.options].some((o) => o.value === micId) ? micId : '';
      sel.title = '';
      if (!micId && using && [...sel.options].some((o) => o.value === using)) sel.title = 'Ahora: ' + (track.label || '');
    }
    $('mic-names-hint').hidden = devs.some((d) => d.label);
  }
  async function chooseMic(id) {
    micId = id;
    try { if (id) KV.setItem(MIC_KEY, id); else KV.removeItem(MIC_KEY); } catch (e) { /* ignore */ }
    const was = !!mic.stream;
    if (mic.pending) await mic.pending;
    stopMic();
    if (current === 'menu') { if (await startMic()) idleMic(); return; }
    if (was || current === 'sing') {
      const ok = await startMic();
      // Mid-exercise, a new mic starts the exercise over.
      if (ok && current === 'sing' && round && !round.free && round.prompt && !round.paused) playRef();
      if (ok && current === 'sing' && round && round.free) onFrame = freeFrame;
    }
  }
  function micError(text) {
    const l = $('mic-line');
    l.classList.add('warn');
    l.textContent = text;
  }
  const levels = document.querySelectorAll('#level, .mic-level i');
  const recent = []; // {t, m}: the last 70 ms of voiced pitches, for a median
  const MEDIAN_WIN = 0.07;
  const quiet = []; // 1 for each voiced frame that was barely over the threshold
  function micLoop() {
    mic.raf = requestAnimationFrame(micLoop);
    if (!mic.an) return;
    mic.an.getFloatTimeDomainData(mic.buf);
    const t = actx.currentTime;
    let buf = mic.buf, sr = actx.sampleRate;
    if (mic.dec) {
      for (let i = 0; i < mic.dec.length; i++) mic.dec[i] = (mic.buf[2 * i] + mic.buf[2 * i + 1]) / 2;
      buf = mic.dec; sr /= 2;
    }
    const thr = clamp(noiseFloor * 4, VOICED_RMS_MIN, VOICED_RMS_MAX);
    const r = detectPitch(buf, sr, thr, pitchHint);
    // The floor drops at once and rises slowly, so a held note never becomes "noise".
    noiseFloor = r.rms < noiseFloor ? Math.max(r.rms, 0.0003) : noiseFloor + (r.rms - noiseFloor) * 0.002;
    // A square-root meter: a speaking voice sits mid-way, there's no bar to fill by pushing.
    const w = Math.min(100, Math.sqrt(r.rms) * 180) + '%';
    for (const el of levels) el.style.width = w;
    let m = null;
    if (t >= gateUntil && r.rms >= thr && r.clarity >= VOICED_CLARITY && r.freq >= 60 && r.freq <= 1400) {
      m = 69 + 12 * Math.log2(r.freq / 440);
      // The drone leaking into the mic: its own notes at its own level aren't the singer.
      if (drone && drone.bleed && r.rms < drone.bleed * 2.5 && drone.notes.some((d) => Math.abs(m - d) < 0.35)) m = null;
    }
    if (drone && onFrame == null && t - drone.t0 < 0.5 && t - drone.t0 > 0.15) {
      drone.bleed = Math.max(drone.bleed, r.rms >= thr && r.clarity >= VOICED_CLARITY ? r.rms : 0);
      if (drone.bleed) $('bleed-hint').hidden = false;
    }
    if (m != null) {
      // A median over 70 ms throws away short octave slips, at any screen refresh rate.
      recent.push({ t, m });
      while (recent.length && t - recent[0].t > MEDIAN_WIN) recent.shift();
      if (recent.length >= 3) m = median(recent.map((x) => x.m));
      quiet.push(r.rms < QUIET_RMS ? 1 : 0);
      if (quiet.length > 120) quiet.shift();
      $('level-hint').hidden = !(quiet.length > 60 && mean(quiet) > 0.6);
    } else {
      recent.length = 0;
    }
    if (onFrame) onFrame(t, t < gateUntil ? undefined : m, r.rms);
  }

  // McLeod pitch method: normalised square difference, then the first peak close to the highest one
  // (taking the first rather than the highest is what avoids most octave-down errors).
  const nsdf = new Float32Array(1024);
  function detectPitch(buf, sr, thr, hint) {
    const n = buf.length;
    let rms = 0;
    for (let i = 0; i < n; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / n);
    if (rms < thr) return { rms, freq: 0, clarity: 0 };
    const maxLag = Math.min(Math.floor(sr / 55), n >> 1, nsdf.length);
    for (let t = 0; t < maxLag; t++) {
      let ac = 0, e = 0;
      for (let j = 0, lim = n - t; j < lim; j++) {
        const a = buf[j], b = buf[j + t];
        ac += a * b;
        e += a * a + b * b;
      }
      nsdf[t] = e > 0 ? (2 * ac) / e : 0;
    }
    let t = 1;
    while (t < maxLag && nsdf[t] > 0) t++;
    const peaks = [];
    let best = 0;
    while (t < maxLag) {
      while (t < maxLag && nsdf[t] <= 0) t++;
      let pk = -1, pv = -Infinity;
      while (t < maxLag && nsdf[t] > 0) {
        if (nsdf[t] > pv) { pv = nsdf[t]; pk = t; }
        t++;
      }
      if (pk > 0 && t < maxLag) { peaks.push(pk); if (pv > best) best = pv; }
    }
    if (!peaks.length) return { rms, freq: 0, clarity: 0 };
    // 0.93 rather than the textbook 0.88: with a weak fundamental (a laptop mic, an «i» on a low
    // note) 0.88 picks the second harmonic and reads an octave up.
    let chosen = peaks.find((p) => nsdf[p] >= 0.93 * best);
    // Octave doubt: reading exactly an octave above the expected note while a strong peak at twice
    // the period lands on it is the weak-fundamental error, not the singer.
    if (hint != null) {
      const midi = (lag) => 69 + 12 * Math.log2(sr / lag / 440);
      const dbl = peaks.find((p) => Math.abs(p - 2 * chosen) <= Math.max(2, chosen * 0.03));
      if (dbl && nsdf[dbl] >= 0.8 * best && Math.abs(midi(chosen) - hint - 12) < 1.5 && Math.abs(midi(dbl) - hint) < 1.5) chosen = dbl;
    }
    const a = nsdf[chosen - 1], b = nsdf[chosen], c = nsdf[chosen + 1];
    const den = a - 2 * b + c;
    const shift = den ? (a - c) / (2 * den) : 0;
    return { rms, freq: sr / (chosen + shift), clarity: b };
  }

  // Smoothing and vibrato. All windows are in seconds, not frames, so screen refresh rate doesn't matter.
  // Two moving means in a row, 0.20 s then 0.25 s: together they let through under 4 % of a 4–8 Hz
  // vibrato (one 0.3 s mean let through about a fifth of a 5 Hz one), with about 0.23 s of delay.
  const SMOOTH1 = 0.2, SMOOTH2 = 0.25;
  const meanBack = (ts, xs, i, win) => {
    let s = 0, n = 0;
    for (let j = i; j >= 0 && ts[i] - ts[j] <= win; j--) { s += xs[j]; n++; }
    return s / n;
  };
  // Appends the smoothed value for the last raw point of o = {ts, ms, s1, ss}.
  function smoothPush(o) {
    const i = o.ts.length - 1;
    o.s1.push(meanBack(o.ts, o.ms, i, SMOOTH1));
    const s = meanBack(o.ts, o.s1, i, SMOOTH2);
    o.ss.push(s);
    return s;
  }
  // Vibrato from what smoothing removed: regular 4–8.5 Hz and at least ±15 cents.
  function vibratoOf(ts, ms, ss) {
    if (ts.length < 20) return null;
    const res = ms.map((m, i) => m - ss[i]);
    const dur = ts[ts.length - 1] - ts[0];
    if (dur < 0.6) return null;
    const amp = Math.SQRT2 * Math.sqrt(mean(res.map((x) => x * x))) * 100;
    // Crossings with hysteresis (a third of the amplitude), so detector noise near zero doesn't count.
    const th = amp / 300;
    let cross = 0, side = 0;
    for (const x of res) {
      const now = x > th ? 1 : x < -th ? -1 : 0;
      if (now && side && now !== side) cross++;
      if (now) side = now;
    }
    const rate = cross / 2 / dur;
    return amp >= 15 && rate >= 4 && rate <= 8.5 ? { rate, amp } : null;
  }

  // ---------- keys and prompts ----------
  const span = () => db.settings.hi - db.settings.lo;
  function randomKey(kind) {
    const s = db.settings;
    kind = kind || pick(s.scales.length ? s.scales : ['major']);
    // Anywhere a five-note scale fits, so the key changes even in a narrow range; whether the
    // whole octave fits is decided per exercise (fullFits).
    const top = span() >= 7 ? 7 : 0;
    return { tonic: randInt(s.lo, Math.max(s.lo, s.hi - top)), kind };
  }
  // The octave fits, keeping the top two semitones out of it when the range has room: whole
  // scales shouldn't keep landing on the highest note.
  const fullFits = (k) => k.tonic + 12 <= db.settings.hi - (span() >= 16 ? 2 : 0);
  const keyOf = () => (db.settings.tonal && round.key ? round.key : randomKey());
  const keyName = (k) => `${noteName(k.tonic, false)} ${SCALES[k.kind].name}`;
  const inScale = (k, m) => SCALES[k.kind].steps.slice(0, 7).includes(pc(m - k.tonic));
  const degOf = (k, m) => SCALES[k.kind].steps.slice(0, 7).indexOf(pc(m - k.tonic)) + 1;
  const scaleNotes = (k) => { const out = []; for (let m = db.settings.lo; m <= db.settings.hi; m++) if (inScale(k, m)) out.push(m); return out; };
  // Chords go up an octave in a bass range: low chords turn to mud on small speakers.
  const lift = (ms) => (Math.min(...ms) < 48 ? ms.map((m) => m + 12) : ms);
  function cadence(k, at = 0) {
    return SCALES[k.kind].cadence.map((ch, i) => ({ m: lift([k.tonic - 12 + CADENCE_BASS[i], ...ch.map((x) => k.tonic + x)]), at: at + i * 0.75, dur: i === 3 ? 1.1 : 0.65, vel: 0.5 }));
  }
  const chordAndTonic = (k) => [{ m: lift(SCALES[k.kind].triad.map((x) => k.tonic + x)), at: 0, dur: 1.1, vel: 0.55 }, { m: k.tonic, at: 1.25, dur: 1.1, tone: db.settings.tone }];
  const tone = () => db.settings.tone;

  // Weakest intervals come up more often: unseen, missed or off by many cents.
  let agg = {};
  function intWeight(key) {
    const a = agg[key];
    if (!a) return 2;
    return 1 + ((a.n - a.f) / a.n) * 3 + Math.abs(a.rs.length ? mean(a.rs) : 0) / 10;
  }

  // A prompt: {ex, title, sub, ref, targets: [{m, k, label, up}], anyOct, rel, drone, blind, delay}
  // k groups targets for findings: 'nota', 'mem', 'raiz', 'i+7', 'a-4' (harmonic, lower note), 'g:major:3:u'.
  function makePrompt(ex) {
    const s = db.settings;
    const sp = span();
    if ((ex === 'escala' || ex === 'arp' || ex === 'eco') && sp < 7) ex = 'grados';
    if ((ex === 'int' || ex === 'arm') && !s.ints.some((i) => i <= sp)) ex = 'nota';
    if (ex === 'calent') return calentPrompt();
    if (ex === 'enfriar') return coolPrompt();
    if (ex === 'nota') {
      const k = s.tonal ? keyOf() : null;
      const m = k ? pick(scaleNotes(k)) : randInt(s.lo, s.hi);
      return { ex, title: 'Canta la nota', sub: 'Escúchala y cántala igual', ref: [{ m, at: 0, dur: 1.4, tone: tone() }],
        targets: [{ m, k: 'nota', label: noteName(m) }], anyOct: s.anyOct, usesKey: !!k };
    }
    if (ex === 'memoria') {
      if (s.tonal && round.key && round.prompts > 1 && Math.random() < 0.4) {
        const k = round.key;
        const cands = []; for (let m = s.lo; m <= s.hi; m++) if (pc(m - k.tonic) === 0) cands.push(m);
        const m = cands.length ? pick(cands) : k.tonic;
        return { ex, title: 'Canta la tónica sin oírla', sub: `${noteName(k.tonic, false)}, de memoria; luego suena para comparar`, ref: [],
          targets: [{ m, k: 'memt', label: noteName(m) }], anyOct: true, alwaysCheck: true };
      }
      const k = s.tonal ? keyOf() : null;
      const m = k ? pick(scaleNotes(k)) : randInt(s.lo, s.hi);
      const delay = randInt(3, 5);
      return { ex, title: 'Guárdala y cántala', sub: `Suena, ${delay} s de silencio, y la cantas`, ref: [{ m, at: 0, dur: 1.2, tone: tone() }], delay,
        targets: [{ m, k: 'mem', label: noteName(m) }], anyOct: s.anyOct, usesKey: !!k };
    }
    if (ex === 'grados') {
      const k = keyOf();
      const notes = scaleNotes(k).filter((m) => pc(m - k.tonic) !== 0);
      const m = pick(notes.length ? notes : scaleNotes(k));
      const d = degOf(k, m);
      return { ex, title: `Canta el ${DEGREE[d - 1]} grado (${SCALES[k.kind].fn[d - 1]})`, sub: `En ${keyName(k)}; cántalo con el nombre de la nota`, ref: chordAndTonic(k), key: k,
        targets: [{ m, k: `g:${k.kind}:${d}:s`, label: noteName(m) }], anyOct: s.anyOct, drone: true, usesKey: true };
    }
    if (ex === 'int' || ex === 'arm') {
      const ints = s.ints.filter((i) => i <= sp);
      const dirs = s.dir === 'both' ? [1, -1] : s.dir === 'up' ? [1] : [-1];
      const pref = ex === 'int' ? 'i' : 'a';
      const pairs = ints.flatMap((iv) => dirs.map((d) => ({ iv, d })));
      const { iv, d } = pickWeighted(pairs, (x) => intWeight(pref + (x.d > 0 ? '+' : '-') + x.iv));
      const k = s.tonal ? keyOf() : null;
      let roots = [];
      for (let r = s.lo; r <= s.hi; r++) {
        const t = r + d * iv;
        if (t < s.lo || t > s.hi) continue;
        if (k && !(inScale(k, r) && inScale(k, t))) continue;
        roots.push(r);
      }
      if (!roots.length) for (let r = s.lo; r <= s.hi; r++) { const t = r + d * iv; if (t >= s.lo && t <= s.hi) roots.push(r); }
      const root = pick(roots);
      const m = root + d * iv;
      if (ex === 'int') {
        return { ex, title: `${cap(INT[iv].name)} ${d > 0 ? 'ascendente' : 'descendente'}`, sub: `Canta ${noteName(root)} y luego salta`,
          ref: [{ m: root, at: 0, dur: 1.4, tone: tone() }], anyOct: s.anyOct, usesKey: !!k,
          targets: [{ m: root, k: 'raiz', label: noteName(root) }, { m, k: 'i' + (d > 0 ? '+' : '-') + iv, label: noteName(m), up: d > 0 }] };
      }
      const lo = Math.min(root, m), hi = Math.max(root, m);
      const upper = d > 0;
      const tgt = upper ? hi : lo;
      return { ex, title: `${cap(INT[iv].name)}, las dos a la vez`, sub: `Suenan juntas: canta la de ${upper ? 'arriba' : 'abajo'}`,
        ref: [{ m: [lo, hi], at: 0, dur: 1.8, vel: 0.6, tone: tone() }], anyOct: s.anyOct, usesKey: !!k,
        targets: [{ m: tgt, k: 'a' + (upper ? '+' : '-') + iv, label: noteName(tgt) }] };
    }
    const k = keyOf();
    const sc = SCALES[k.kind];
    const full = fullFits(k);
    let idx;
    if (ex === 'escala') {
      const up = full ? [0, 1, 2, 3, 4, 5, 6, 7] : [0, 1, 2, 3, 4];
      idx = up.concat(up.slice(0, -1).reverse());
    } else if (ex === 'arp') {
      idx = full ? [0, 2, 4, 7, 4, 2, 0] : [0, 2, 4, 2, 0];
    } else {
      // Eco: four notes starting on a chord tone, moving by step or a third, inside the scale.
      const maxI = full ? 7 : 4;
      idx = [pick([0, 2, 4].filter((x) => x <= maxI))];
      while (idx.length < 4) {
        const prev = idx[idx.length - 1];
        const moves = [-2, -1, -1, 1, 1, 2].map((x) => prev + x).filter((x) => x >= 0 && x <= maxI && x !== prev);
        idx.push(pick(moves));
      }
    }
    const targets = idx.map((i, n) => {
      const m = k.tonic + sc.steps[i];
      const dir = n === 0 ? 's' : sc.steps[i] > sc.steps[idx[n - 1]] ? 'u' : 'd';
      return { m, k: `g:${k.kind}:${(i % 7) + 1}:${dir}`, label: ex === 'eco' ? noteName(m) : DEGREE[i], up: dir === 'u' };
    });
    if (ex === 'eco') {
      const phrase = targets.map((t, n) => ({ m: t.m, at: 2.5 + n * 0.6, dur: 0.55 }));
      return { ex, title: 'Repite la frase', sub: `En ${keyName(k)}: el acorde y cuatro notas`, ref: [...chordAndTonic(k), ...phrase], key: k,
        targets, anyOct: s.anyOct, usesKey: true, seq: true };
    }
    return { ex, title: `${ex === 'escala' ? 'Escala' : 'Arpegio'} de ${keyName(k)}`,
      sub: `${full ? 'Una octava' : 'Cinco notas'}, sube y baja a tu ritmo; sostén cada nota hasta que se marque`,
      ref: chordAndTonic(k), key: k, targets, anyOct: s.anyOct, rel: true, drone: true, usesKey: true, seq: true };
  }
  // Warm-up, in turns: a siren that follows a line (opening out from the middle of the range), a
  // 5-4-3-2-1 down from the middle, and a slide down into a note. Never recorded.
  function calentPrompt() {
    const s = db.settings;
    const sp = span();
    const n = round.calentN++;
    const turn = n % 3;
    if (turn === 1 && sp >= 7) {
      const tonic = s.lo + Math.max(0, Math.floor((sp - 7) / 3));
      const steps = [7, 5, 4, 2, 0];
      const targets = steps.map((x, i) => ({ m: tonic + x, k: 'cal', label: DEGREE[[4, 3, 2, 1, 0][i]], up: false }));
      return { ex: 'calent', title: '5-4-3-2-1 hacia abajo', sub: 'En «u» o con los labios vibrando, ligado y suave; sostén cada nota hasta que se marque',
        ref: targets.map((t, i) => ({ m: t.m, at: i * 0.5, dur: 0.45, tone: tone() })), targets, anyOct: true, noRecord: true, seq: true };
    }
    if (turn === 2) {
      const m = randInt(s.lo, Math.max(s.lo, s.hi - 3));
      return { ex: 'calent', title: 'Desliza hasta la nota', sub: 'Empieza un poco más aguda, baja despacio hasta la franja y quédate', ref: [{ m, at: 0, dur: 1.2, tone: tone() }],
        targets: [{ m, k: 'cal', label: noteName(m) }], anyOct: true, noRecord: true };
    }
    // First siren in the middle third, the second a little wider, then the whole range minus one.
    const sirens = Math.floor(n / 3);
    const mid = (s.lo + s.hi) / 2;
    const half = sirens === 0 ? Math.max(1.5, sp / 6) : sirens === 1 ? Math.max(2, sp / 2 - 2) : Math.max(2, sp / 2 - 1);
    const from = Math.round(mid - half), to = Math.max(from + 3, Math.round(mid + half));
    return { ex: 'calent', title: 'Sirena: sigue la línea', sub: 'Con los labios vibrando o en «u», sin cortar el sonido', ref: [{ m: from, at: 0, dur: 1, tone: tone() }],
      targets: [], glide: { from, to }, noRecord: true };
  }
  // Cool-down: soft sirens down from the middle on a hum, at speaking volume. Never recorded.
  function coolPrompt() {
    const s = db.settings;
    const from = Math.round((s.lo + s.hi) / 2), to = Math.min(from - 3, s.lo + 1);
    return { ex: 'enfriar', title: 'Vuelta a la calma', sub: '«Mmm» suave, a volumen de hablar, bajando desde el centro de tu voz', ref: [{ m: from, at: 0, dur: 1, tone: tone() }],
      targets: [], glide: { from, to, once: true }, noRecord: true };
  }
  // The siren: hold 1.5 s, glide in 6 s, hold 1 s, and back in 6 s (unless `once`).
  const GLIDE = [1.5, 6, 1, 6];
  function glideAt(g, dt) {
    const e = (x) => (1 - Math.cos(Math.PI * clamp(x, 0, 1))) / 2;
    if (dt < GLIDE[0]) return g.from;
    dt -= GLIDE[0];
    if (dt < GLIDE[1]) return g.from + (g.to - g.from) * e(dt / GLIDE[1]);
    dt -= GLIDE[1];
    if (dt < GLIDE[2] || g.once) return g.to;
    dt -= GLIDE[2];
    return g.to - (g.to - g.from) * e(dt / GLIDE[3]);
  }
  const glideTotal = (g) => GLIDE[0] + GLIDE[1] + GLIDE[2] + (g.once ? 0 : GLIDE[3]);

  // ---------- a round ----------
  const TIMEOUT = 10;
  const GAP = 0.12;        // silence that ends a stretch
  const REF_WIN = 0.4;     // the smoothed pitch is compared with its median over this long
  const BREAK = 0.5;       // a jump this big (semitones) starts a new stretch
  const SKIP = 0.15;       // the attack, never measured
  const MAX_NOTE = 3;      // a held note is measured up to this long
  let round = null;
  function newRound(free) {
    if (round) clearTimeout(round.timer);
    round = { prompts: 0, extra: 0, items: [], prompt: null, ti: 0, L: null, timer: 0, free, used: new Set(), key: null, cadenceDone: false,
      tdrifts: [], calentN: 0, guided: !free && db.settings.mode === 'guided', t0: 0, blindAuto: db.history.length >= 3,
      block: null, cooled: false, paused: false, hiddenAt: 0 };
    quiet.length = 0;
  }
  // A second tap while the mic permission is pending must not start a second round.
  let starting = false;
  async function startRound() {
    if (starting) return;
    readForm();
    save();
    if (!db.settings.ranged) { renderHints(); show('menu'); return; }
    starting = true;
    try {
      if (!(await startMic())) { if (current !== 'menu') { renderSide(); show('menu'); } return; }
      newRound(false);
      round.t0 = actx.currentTime;
      if (db.settings.tonal) round.key = randomKey();
      agg = computeAgg();
      show('sing');
      $('calib').hidden = true;
      nextPrompt();
    } finally { starting = false; }
  }
  async function startFree() {
    if (starting) return;
    starting = true;
    try {
      if (!(await startMic())) return;
    } finally { starting = false; }
    newRound(true);
    show('sing');
    $('s-eyebrow').textContent = 'Afinador libre';
    $('s-title').textContent = 'Canta lo que quieras';
    $('s-sub').textContent = 'Te digo qué nota es, cuánto te desvías y si hay vibrato';
    $('targets').hidden = true;
    status('');
    $('replay').hidden = true;
    $('skip').hidden = true;
    $('calib').hidden = false;
    $('calib-msg').textContent = '';
    setBlind(false);
    trace.length = 0;
    clearFree();
    onFrame = freeFrame;
  }

  const blockAt = () => {
    let e = actx.currentTime - round.t0;
    for (const b of GUIDE) { if (e < b.sec) return b; e -= b.sec; }
    return null;
  };
  function nextPrompt() {
    clearTimeout(round.timer);
    stopDrone();
    pitchHint = null;
    let ex, block = null;
    if (round.guided) {
      block = blockAt();
      // The cool-down always happens, even if the eco ran past the ten minutes.
      if (!block && !round.cooled) block = GUIDE[GUIDE.length - 1];
      if (!block) { finishRound(); return; }
      if (block.cool) round.cooled = true;
      if (block !== round.block) {
        const first = !round.block;
        round.block = block;
        if (block.newKey && db.settings.tonal) { round.key = randomKey(); round.cadenceDone = false; }
        // A short rest between blocks, not taken from the next one.
        if (!first) { restBetween(block); return; }
      }
      ex = pick(block.ex);
    } else {
      if (round.prompts - round.extra >= db.settings.len) { finishRound(); return; }
      // Without the warm-up ticked, a round still opens with one easy siren in the middle.
      if (round.prompts === 0 && !db.settings.ex.includes('calent')) { ex = 'calent'; round.extra++; }
      else ex = pick(db.settings.ex);
    }
    const p = makePrompt(ex);
    if (block && block.blind) p.blind = true;
    if (block && !block.drone) p.drone = false;
    if (db.settings.blind === 'on' || (db.settings.blind === 'auto' && round.blindAuto)) p.blind = p.blind || p.ex !== 'calent';
    p.droneOn = !!(p.drone && db.settings.phones && db.settings.drone && p.key);
    // The first prompt in the round's key starts with a cadence that sets the key.
    if (p.usesKey && db.settings.tonal && round.key && !round.cadenceDone) {
      round.cadenceDone = true;
      p.ref = [...cadence(round.key), ...p.ref.map((e) => ({ ...e, at: e.at + 3.6 }))];
    }
    round.prompt = p;
    round.used.add(p.ex);
    round.prompts++;
    p.results = [];
    p.oct = null;
    round.ti = 0;
    if (round.guided) {
      const left = Math.max(0, GUIDE_TOTAL - (actx.currentTime - round.t0));
      $('s-eyebrow').textContent = `Sesión guiada · ${block.name} · quedan ${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`;
    } else {
      const n = round.prompts - round.extra;
      $('s-eyebrow').textContent = n > 0 ? `${EXERCISES[p.ex]} · ${n} de ${db.settings.len}` : 'Antes de empezar · calentamiento';
    }
    $('s-title').textContent = p.title;
    $('s-sub').textContent = p.sub + (p.blind ? ' · a ciegas: la línea sale al terminar' : '') + (p.droneOn ? ' · con dron' : '');
    $('replay').hidden = false;
    $('skip').hidden = false;
    renderTargets();
    playRef();
  }
  function restBetween(block) {
    round.prompt = null;
    round.resting = true;
    onFrame = null;
    round.t0 += REST;
    $('targets').hidden = true;
    $('s-title').textContent = 'Pausa';
    $('s-sub').textContent = `Traga, respira y bebe un sorbo de agua. Después: ${block.name.toLowerCase()}.`;
    status('');
    drawTrace(null);
    round.timer = setTimeout(() => { round.resting = false; nextPrompt(); }, REST * 1000);
  }
  // Hidden page, lost mic: everything stops, and «Otra vez» (a tap, which iOS needs) picks it up.
  function pauseRound(text) {
    if (!round || round.paused) return;
    clearTimeout(round.timer);
    onFrame = null;
    pitchHint = null;
    stopDrone();
    round.paused = true;
    round.hiddenAt = actx ? actx.currentTime : 0;
    if (round.prompt) {
      // What the interrupted exercise had recorded goes; it starts over.
      round.items = round.items.filter((i) => !round.prompt.results.includes(i));
      round.prompt.results = [];
    }
    status(text, true);
    $('replay').hidden = false;
  }
  async function resumeRound() {
    if (!round || !round.paused) return;
    audio();
    if (!(await startMic())) return;
    round.paused = false;
    // Guided time doesn't run while paused (the audio clock may or may not have stopped).
    if (actx) round.t0 += Math.max(0, actx.currentTime - round.hiddenAt);
    status('');
    if (round.free) { $('replay').hidden = true; onFrame = freeFrame; return; }
    if (round.resting || !round.prompt) { round.resting = false; nextPrompt(); return; }
    playRef();
  }
  function playRef() {
    if (round && round.paused) { resumeRound(); return; }
    const p = round.prompt;
    if (!p) return;
    clearTimeout(round.timer);
    onFrame = null;
    pitchHint = null;
    stopDrone();
    // Starting over: what this prompt had recorded goes.
    round.items = round.items.filter((i) => !p.results.includes(i));
    p.results = [];
    p.oct = null;
    round.ti = 0;
    trace.length = 0;
    setBlind(!!p.blind);
    renderTargets();
    drawTrace(null);
    if (!p.ref.length) { listen(); return; }
    status('Escucha…');
    const end = playSeq(p.ref);
    const wait = Math.max(0, (end + 0.15 - actx.currentTime) * 1000);
    if (p.delay) {
      round.timer = setTimeout(() => {
        status(`Guárdala… ${p.delay} s`);
        round.timer = setTimeout(listen, p.delay * 1000);
      }, wait);
    } else {
      round.timer = setTimeout(listen, wait);
    }
  }
  function listen() {
    const p = round.prompt;
    // The drone comes in half a second early: the mic hears whether it leaks before anyone sings.
    if (p.droneOn && !drone) {
      startDrone(p.key.tonic);
      status('Escucha el dron…');
      round.timer = setTimeout(listen, 550);
      return;
    }
    const t = actx.currentTime;
    round.L = { tStart: t, t0: t, voiceStart: null, lastVoiced: -1, st: null, prevEnd: null, wrong: [], inside: 0, voiced: 0 };
    // Where the answer isn't the note just heard, the band stays hidden until the first try is
    // judged: otherwise it's found with the eyes, sliding into the band.
    p.veiled = !p.blind && ['grados', 'int', 'memoria', 'arm'].includes(p.ex);
    $('tracer').classList.toggle('veiled', p.veiled);
    if (p.glide) { status('Sigue la línea'); onFrame = glideFrame; return; }
    statusFor();
    renderTargets();
    onFrame = promptFrame;
  }
  function unveil() {
    const p = round.prompt;
    if (!p || !p.veiled) return;
    p.veiled = false;
    $('tracer').classList.remove('veiled');
  }
  function statusFor() {
    const p = round.prompt;
    const tg = p.targets[round.ti];
    status(p.targets.length < 2 ? 'Canta' : p.ex === 'eco' ? `Canta la nota ${round.ti + 1} de ${p.targets.length}` : p.ex === 'int' ? (round.ti === 0 ? `Canta ${tg.label}` : 'Ahora salta') : `Canta el ${tg.label}`);
  }

  // Which octave the singer is in: free on the first target if anyOct, then fixed for the prompt,
  // so a 4th down can't pass for a 5th up.
  function octFor(p, m, tg) {
    if (p.oct != null) return p.oct;
    if (round.ti === 0 && p.anyOct) return Math.round((m - tg.m) / 12);
    return 0;
  }
  function newStretch(t) {
    return { t0: t, ts: [], ms: [], s1: [], ss: [], judged: null, final: false, centre: null };
  }
  const holdFor = (p) => (HOLDS[db.settings.hold] || HOLDS[0.8])[p.seq ? 1 : 0];
  function promptFrame(t, m) {
    const p = round.prompt;
    const L = round.L;
    const tg = p.targets[round.ti];
    if (!tg) return;
    // The octave the next frame should be in, once it's known (the first note may be in any octave).
    pitchHint = round.ti === 0 && p.anyOct && p.oct == null ? null : tg.m + 12 * (p.oct || 0);
    if (m === undefined) { pushTrace(t, null, tg.m); drawLive(tg.m); return; }
    if (t - L.tStart > TIMEOUT && !(L.st && L.st.judged === 'hit')) { closeTarget(null, t); return; }
    if (m == null) {
      readout(null);
      pushTrace(t, null, tg.m);
      drawLive(tg.m);
      if (L.st && t - L.lastVoiced > GAP) endStretch(t);
      if (t - L.lastVoiced > 0.3) L.voiceStart = null;
      return;
    }
    L.lastVoiced = t;
    if (L.voiceStart == null) L.voiceStart = t;
    let st = L.st;
    if (st) {
      st.ts.push(t); st.ms.push(m);
      const i = st.ts.length - 1;
      const s = smoothPush(st);
      // A jump: the smoothed pitch leaves the median of the last 0.4 s by more than half a semitone.
      if (t - st.t0 > 0.1) {
        const recentS = [];
        for (let j = i; j >= 0 && t - st.ts[j] <= REF_WIN; j--) recentS.push(st.ss[j]);
        if (Math.abs(s - median(recentS)) > BREAK) {
          st.ts.pop(); st.ms.pop(); st.s1.pop(); st.ss.pop();
          endStretch(t);
          if (round.prompt !== p || !p.targets[round.ti]) return;
          st = null;
        }
      }
    }
    const tgNow = p.targets[round.ti];
    if (!st) {
      st = L.st = newStretch(t);
      st.ts.push(t); st.ms.push(m); st.s1.push(m); st.ss.push(m);
    }
    const off = octFor(p, m, tgNow);
    pushTrace(t, m - 12 * off, tgNow.m);
    drawLive(tgNow.m);
    if (!p.blind && !p.veiled) readout(m);
    if (st.judged === 'hit' && !st.final && t - st.t0 >= MAX_NOTE) { st.final = true; finalize(st, t); return; }
    if (st.judged || t - st.t0 < holdFor(p)) return;
    // Judge on the smoothed pitch over the last 60 % of the stretch, so a slide in doesn't count.
    const from = st.t0 + 0.4 * (t - st.t0);
    const centre = median(st.ss.filter((_, j) => st.ts[j] >= from));
    const o = octFor(p, centre, tgNow);
    const d = centre - tgNow.m - 12 * o;
    if (Math.abs(d) <= 0.5) {
      st.judged = 'hit';
      st.oct = o;
      if (p.oct == null) p.oct = o;
      if (p.targets.length < 2 || p.blind) status(p.blind ? 'Hecho: sostén o para' : 'Bien: sostén o para', false);
    } else {
      st.judged = 'wrong';
      const sung = Math.round(centre);
      L.wrong.push({ c: d * 100, sung });
      // The direction to go, not just a note name. Between 50 and 70 cents it's out of tune, not
      // another note.
      const low = d < 0;
      const dir = low ? 'Te quedas bajo: sube' : 'Te pasas: baja';
      const what = Math.abs(d) < 0.7 ? `${low ? 'Muy baja' : 'Muy alta'}, casi. ${low ? 'Sube' : 'Baja'} un poco.` : p.blind ? `${dir}.` : `${dir} (eso es ${noteName(sung)}).`;
      status(what + (L.wrong.length >= 2 ? ' Si dudas, pulsa «Otra vez» y escúchala.' : ''), true);
    }
    unveil();
  }
  function endStretch(t) {
    const L = round.L;
    const st = L.st;
    L.st = null;
    if (!st) return;
    if (st.judged === 'hit' && !st.final) { st.final = true; finalize(st, t); return; }
    // An unjudged stretch just before the next one may be the slide into it.
    L.prevEnd = !st.judged && st.ss.length ? { t: st.ts[st.ts.length - 1], s: st.ss[st.ss.length - 1] } : null;
  }
  function finalize(st, t) {
    const L = round.L;
    const p = round.prompt;
    const tg = p.targets[round.ti];
    const exp = tg.m + 12 * st.oct;
    const n = st.ts.length;
    const after = [];
    for (let j = 0; j < n; j++) if (st.ts[j] - st.t0 >= SKIP) after.push(j);
    const idxs = after.length >= 5 ? after : [...Array(n).keys()];
    const centre0 = median(idxs.map((j) => st.ss[j]));
    // Measure from where the voice arrives (within 15 cents of where it settles), not the slide in.
    let g = idxs.findIndex((j) => Math.abs(st.ss[j] - centre0) <= 0.15);
    if (g < 0 || idxs.length - g < 5) g = 0;
    const meas = idxs.slice(g);
    const ss = meas.map((j) => st.ss[j]);
    const centre = median(ss);
    const tsM = meas.map((j) => st.ts[j]);
    const dur = tsM[tsM.length - 1] - tsM[0];
    const third = Math.floor(ss.length / 3);
    const firstRaw = st.ms.filter((_, j) => st.ts[j] - st.t0 < SKIP);
    const scoop = (firstRaw.length >= 3 && mean(firstRaw) - centre <= -0.5) ||
      (!!L.prevEnd && st.t0 - L.prevEnd.t <= GAP && L.prevEnd.s - centre <= -0.5);
    L.prevEnd = null;
    const res = {
      c: (centre - exp) * 100,
      sd: sd(ss) * 100,
      drift: dur >= 1.2 && third >= 3 ? (mean(ss.slice(-third)) - mean(ss.slice(0, third))) * 100 : null,
      // From when the voice started on this note: the later of the voice coming in and the target coming up.
      st: Math.max(0, tsM[0] - Math.max(L.tStart, L.voiceStart == null ? st.t0 : Math.min(L.voiceStart, st.t0))),
      scoop,
      vib: vibratoOf(tsM, meas.map((j) => st.ms[j]), ss),
      oct: st.oct,
    };
    closeTarget(res, t);
  }

  function closeTarget(res, t) {
    const L = round.L;
    const p = round.prompt;
    const tg = p.targets[round.ti];
    const first = L.wrong[0];
    const cEt = res ? res.c : first ? first.c : null;
    // What the finding groups use: the sung interval for intervals, the degree against the first
    // sung tonic in scales, the plain error elsewhere. Always from the tempered values.
    let r = res ? cEt : null;
    if (res && p.ex === 'int' && round.ti === 1) { const root = p.results[0]; r = root && root.h ? cEt - root.cEt : null; }
    if (res && p.rel) { const base = p.results[0]; r = round.ti === 0 ? null : base && base.h ? cEt - base.cEt : null; }
    // Over the drone, a just interval counts as in tune too: whichever is closer, for c and r apart.
    let c = cEt;
    let j = 0;
    if (res && p.droneOn) {
      const just = JUST[pc(tg.m - p.key.tonic)];
      if (Math.abs(c - just) < Math.abs(c) - 3) { c -= just; j = 1; }
      if (r != null && Math.abs(r - just) < Math.abs(r) - 3) r -= just;
    }
    const item = {
      k: tg.k, h: res ? 1 : 0, f: res && !L.wrong.length ? 1 : 0,
      c, cEt, r, j,
      sd: res ? res.sd : null, st: res ? res.st : null, dr: res ? res.drift : null,
      sc: res && res.scoop ? 1 : 0, vib: res ? res.vib : null, oc: res ? res.oct : 0,
      wn: first ? first.sung : null, target: tg.m,
    };
    p.results.push(item);
    if (!p.noRecord) round.items.push(item);
    round.ti++;
    L.wrong = [];
    if (!res) L.st = null;
    renderTargets();
    if (round.ti < p.targets.length) {
      L.tStart = t;
      if (!res) {
        // A miss mid-exercise: give the right note so the rest can go on.
        status(`Era ${noteName(tg.m)}; sigue.`, true);
        playSeq([{ m: tg.m, at: 0, dur: 0.6, vel: 0.45 }]);
      } else if (!p.blind) status(`${tg.label} ${signed(c)} c`, false, toneOf(c));
      else statusFor();
      // The jump of an interval is found by ear too: hidden again until it's judged.
      if (p.ex === 'int' && !p.blind) { p.veiled = true; $('tracer').classList.add('veiled'); }
      if (!p.blind && res && p.ex === 'int') {
        const ti = round.ti;
        setTimeout(() => { if (round && round.prompt === p && round.ti === ti && onFrame === promptFrame) statusFor(); }, 500);
      }
      return;
    }
    endPrompt(t);
  }
  function endPrompt(t) {
    const p = round.prompt;
    onFrame = null;
    pitchHint = null;
    unveil();
    stopDrone();
    clearTimeout(round.timer);
    if (p.rel && p.results.length > 2) {
      const a = p.results[0], b = p.results[p.results.length - 1];
      if (a.h && b.h) round.tdrifts.push(b.c - a.c);
    }
    const hits = p.results.filter((i) => i.h);
    if (p.targets.length === 1) {
      const it = p.results[0];
      if (it.h) status(`${noteName(it.target)} ${signed(it.c)} cents` + (it.f ? '' : ' (no a la primera)'), false, toneOf(it.c));
      else status(it.wn != null ? `Era ${noteName(it.target)}; cantaste ${noteName(it.wn)}.` : `No te oí. Era ${noteName(it.target)}.`, true);
    } else {
      status(`${hits.length} de ${p.results.length}` + (hits.length ? ` · media ${signed(mean(hits.map((i) => i.c)))} cents` : ''), false, hits.length ? toneOf(mean(hits.map((i) => i.c))) : 'lo');
    }
    if (p.blind) { setBlind(false); drawTrace({ from: round.L.t0, tEnd: t }); }
    let after = 0;
    if (db.settings.check || p.alwaysCheck || p.results.some((i) => !i.h)) {
      const seq = p.targets.length === 1
        ? [{ m: p.targets[0].m, at: 0.05, dur: 0.9, vel: 0.45, tone: tone() }]
        : p.targets.map((tg, i) => ({ m: tg.m, at: 0.05 + i * 0.42, dur: 0.38, vel: 0.45 }));
      after = (playSeq(seq) - actx.currentTime) * 1000;
    }
    round.timer = setTimeout(nextPrompt, after + (p.blind ? 2600 : 1300));
  }

  function glideFrame(t, m) {
    const p = round.prompt;
    const L = round.L;
    const dt = t - L.t0;
    const tm = glideAt(p.glide, dt);
    if (dt > glideTotal(p.glide)) {
      onFrame = null;
      const share = L.voiced ? Math.round((L.inside / L.voiced) * 100) : 0;
      status(L.voiced ? `Seguiste la línea el ${share} % del tiempo.` : 'No te oí.', !L.voiced);
      round.timer = setTimeout(nextPrompt, 1500);
      return;
    }
    if (m != null && dt > 1) { L.voiced++; if (Math.abs(m - tm) <= 0.5) L.inside++; }
    if (m != null) readout(m); else readout(null);
    pushTrace(t, m == null ? null : m, tm);
    drawTrace({ range: [p.glide.from - 1.5, p.glide.to + 1.5], win: 8, ahead: 2, tEnd: t, path: (x) => glideAt(p.glide, x - L.t0) });
  }

  // Free tuner: nearest note, cents, Hz and vibrato; calibrates the range.
  const free = { ts: [], ms: [], s1: [], ss: [], centre: null, stable: null };
  function clearFree() {
    free.ts = []; free.ms = []; free.s1 = []; free.ss = []; free.centre = null; free.stable = null;
  }
  function freeFrame(t, m) {
    if (m === undefined) return;
    if (m == null) {
      readout(null);
      pushTrace(t, null, free.centre);
      if (free.ts.length && t - free.ts[free.ts.length - 1] > 0.3) { free.ts = []; free.ms = []; free.s1 = []; free.ss = []; }
    } else {
      free.ts.push(t); free.ms.push(m);
      const s = smoothPush(free);
      while (t - free.ts[0] > 1.5) { free.ts.shift(); free.ms.shift(); free.s1.shift(); free.ss.shift(); }
      const ss = free.ss;
      if (free.centre == null || Math.abs(s - free.centre) > 1.6) free.centre = Math.round(s);
      if (t - free.ts[0] > 0.8 && sd(ss.slice(-20)) < 0.25) free.stable = Math.round(median(ss.slice(-20)));
      const vib = vibratoOf(free.ts, free.ms, ss);
      readout(s, freqOf(s), vib);
      pushTrace(t, m, Math.round(s));
    }
    if (free.centre != null) drawTrace({ range: [free.centre - 2.5, free.centre + 2.5], win: 6, tEnd: t });
  }
  function calibrate(which) {
    const n = free.stable;
    if (n == null) { $('calib-msg').textContent = 'Sostén la nota un momento y vuelve a pulsar.'; return; }
    const s = db.settings;
    // Two semitones of margin below and three above: the top is where pushing starts.
    if (which === 'lo') s.lo = Math.min(n + 2, s.hi - 5);
    else s.hi = Math.max(n - 3, s.lo + 5);
    s.voice = '';
    s.ranged = true;
    save();
    fillForm();
    $('calib-msg').textContent = `${which === 'lo' ? 'Grave' : 'Aguda'}: ${noteName(n)}. Tu rango queda de ${noteName(s.lo)} a ${noteName(s.hi)} (${which === 'lo' ? 'dos' : 'tres'} semitonos de margen).`;
  }

  function skipPrompt() {
    if (!round || round.free) return;
    if (round.paused) { resumeRound(); return; }
    if (round.resting) { clearTimeout(round.timer); round.resting = false; nextPrompt(); return; }
    if (!round.prompt) return;
    clearTimeout(round.timer);
    onFrame = null;
    pitchHint = null;
    unveil();
    stopDrone();
    const p = round.prompt;
    if (!p.noRecord) {
      while (round.ti < p.targets.length) {
        const tg = p.targets[round.ti++];
        const item = { k: tg.k, h: 0, f: 0, c: null, r: null, j: 0, sd: null, st: null, dr: null, sc: 0, vib: null, oc: 0, wn: null, target: tg.m };
        p.results.push(item);
        round.items.push(item);
      }
    }
    nextPrompt();
  }
  function stopRound() {
    if (round) clearTimeout(round.timer);
    onFrame = null;
    pitchHint = null;
    stopDrone();
    stopMic();
    if (round && !round.free && round.items.length) { finishRound(); return; }
    renderSide();
    show('menu');
  }

  // ---------- singing screen ----------
  function status(text, warn, tone) {
    const el = $('s-status');
    el.textContent = text || ' ';
    el.className = 's-status' + (warn ? ' warn' : '') + (tone ? ' ' + tone : '');
  }
  const toneOf = (c) => (Math.abs(c) <= 10 ? 'hi' : Math.abs(c) <= 25 ? 'mid' : 'lo');
  function readout(m, hz, vib) {
    const n = $('r-note'), c = $('r-cents');
    $('r-extra').textContent = hz ? `${hz.toFixed(1).replace('.', ',')} Hz` + (vib ? ` · vibrato ${vib.rate.toFixed(1).replace('.', ',')} Hz ±${Math.round(vib.amp)} c` : '') : '';
    if (m == null) { n.textContent = '–'; c.textContent = ''; c.className = 'cents'; return; }
    const near = Math.round(m);
    n.textContent = noteName(near);
    const cents = (m - near) * 100;
    c.textContent = signed(cents) + ' c';
    c.className = 'cents ' + toneOf(cents);
  }
  function setBlind(on) {
    $('tracer').classList.toggle('blind', on);
    if (on) readout(null);
  }
  function renderTargets() {
    const box = $('targets');
    const p = round.prompt;
    box.innerHTML = '';
    if (!p || p.targets.length < 2) { box.hidden = true; return; }
    box.hidden = false;
    p.targets.forEach((tg, i) => {
      const r = p.results[i];
      const el = document.createElement('span');
      const shown = r && !(p.blind && p.results.length < p.targets.length);
      el.className = 'tg' + (i === round.ti && !r ? ' now' : '') + (shown ? (r.h ? ' ' + toneOf(r.c) : ' miss') : r ? ' done' : '');
      el.textContent = (p.ex === 'eco' || (p.ex === 'int' && i === 1)) && !r ? '?' : tg.label;
      if (shown && r.h) el.title = signed(r.c) + ' cents';
      box.appendChild(el);
    });
  }

  // Pitch trace: points {t, m, tm} (tm = the target at that moment). The band follows tm.
  const trace = [];
  const TRACE_KEEP = 40;
  function pushTrace(t, m, tm) {
    trace.push({ t, m, tm });
    while (trace.length && t - trace[0].t > TRACE_KEEP) trace.shift();
  }
  const canvas = $('trace');
  const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  let lastView = null;
  const drawLive = (centre) => drawTrace({ range: [centre - 2.5, centre + 2.5], win: 6, tEnd: actx.currentTime });
  // view: {range: [lo, hi] | null (fit the points), win (s), tEnd, from, ahead (s of future path), path(t)}
  function drawTrace(view) {
    lastView = view;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    const g = canvas.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    if (!view) return;
    const pts = view.from != null ? trace.filter((p) => p.t >= view.from) : trace;
    const tEnd = view.tEnd != null ? view.tEnd : pts.length ? pts[pts.length - 1].t : 0;
    const win = view.win || Math.max(2, tEnd - (pts.length ? pts[0].t : tEnd) + 0.3);
    let [lo, hi] = view.range || [Infinity, -Infinity];
    if (!view.range) {
      for (const p of pts) for (const v of [p.m, p.tm]) if (v != null) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
      if (!isFinite(lo)) return;
      lo -= 1; hi += 1;
      if (hi - lo < 5) { const c = (hi + lo) / 2; lo = c - 2.5; hi = c + 2.5; }
    }
    const L = 44;
    const tRight = tEnd + (view.ahead || 0), tLeft = tRight - win;
    const y = (m) => h - ((m - lo) / (hi - lo)) * h;
    const x = (t) => L + ((t - tLeft) / win) * (w - L);
    const ink = cssVar('--ink'), line = cssVar('--line'), muted = cssVar('--muted');
    // Semitone grid; labels only where they fit.
    const px = h / (hi - lo);
    g.font = '12px "IBM Plex Mono", monospace';
    g.textBaseline = 'middle';
    for (let k = Math.ceil(lo); k <= Math.floor(hi); k++) {
      const yy = Math.round(y(k)) + 0.5;
      g.strokeStyle = line; g.lineWidth = 1;
      g.beginPath(); g.moveTo(L, yy); g.lineTo(w, yy); g.stroke();
      if (px >= 14 || pc(k) === 0) { g.fillStyle = muted; g.fillText(noteName(k), 4, yy); }
    }
    // Target bands, segment by segment.
    const band = cssVar('--band'), strong = cssVar('--band-strong');
    // Runs of points whose target moves smoothly (a held note or the siren), each drawn as one shape.
    const runs = [];
    let run = [];
    for (const p of pts) {
      if (p.t < tLeft - 0.1 || p.tm == null) { if (run.length > 1) runs.push(run); run = []; continue; }
      if (run.length && Math.abs(p.tm - run[run.length - 1].tm) > 0.3) { runs.push(run); run = [p]; continue; }
      run.push(p);
    }
    if (run.length > 1) runs.push(run);
    const strip = (r, half) => {
      g.beginPath();
      r.forEach((p, i) => (i ? g.lineTo(x(p.t), y(p.tm + half)) : g.moveTo(x(p.t), y(p.tm + half))));
      for (let i = r.length - 1; i >= 0; i--) g.lineTo(x(r[i].t), y(r[i].tm - half));
      g.closePath();
      g.fill();
    };
    for (const r of runs) {
      g.fillStyle = band; strip(r, 0.25);
      g.fillStyle = strong; strip(r, 0.1);
      g.strokeStyle = ink; g.lineWidth = 1.5;
      g.beginPath();
      r.forEach((p, i) => (i ? g.lineTo(x(p.t), y(p.tm)) : g.moveTo(x(p.t), y(p.tm))));
      g.stroke();
    }
    if (view.range && pts.length && pts[pts.length - 1].tm != null && !view.path) {
      const tm = pts[pts.length - 1].tm;
      g.fillStyle = ink; g.font = '600 12px "IBM Plex Mono", monospace'; g.fillText(noteName(Math.round(tm)), 4, y(tm));
    }
    if (view.path) {
      g.strokeStyle = muted; g.setLineDash([4, 5]); g.lineWidth = 1.5;
      g.beginPath();
      for (let t = tEnd; t <= tRight; t += 0.05) { const yy = y(view.path(t)); if (t === tEnd) g.moveTo(x(t), yy); else g.lineTo(x(t), yy); }
      g.stroke(); g.setLineDash([]);
    }
    // The voice, coloured by distance to the target.
    const col = { hi: cssVar('--hi'), mid: cssVar('--mid'), lo: cssVar('--lo'), accent: cssVar('--accent') };
    g.lineWidth = 3;
    g.lineCap = 'round';
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (a.m == null || b.m == null || b.t < tLeft) continue;
      if (Math.abs(a.m - b.m) > 1.5) continue;
      const d = b.tm == null ? 0 : Math.abs(b.m - b.tm) * 100;
      g.strokeStyle = round && round.free ? col.accent : d <= 10 ? col.hi : d <= 25 ? col.mid : col.lo;
      g.beginPath();
      g.moveTo(x(a.t), clamp(y(a.m), 2, h - 2));
      g.lineTo(x(b.t), clamp(y(b.m), 2, h - 2));
      g.stroke();
    }
  }

  // ---------- scoring ----------
  // Per note: afinación 100 at ≤10 cents off, 0 at ≥50; estabilidad (smoothed, vibrato removed)
  // 100 at SD ≤8 cents, 0 at ≥35; entrada 100 when the note is reached within 0.4 s, 0 at ≥2 s
  // (not faster: rushing the onset invites a hard glottal attack).
  const afinOf = (c) => clamp((50 - Math.abs(c)) / 40, 0, 1) * 100;
  const estabOf = (s) => clamp((35 - s) / 27, 0, 1) * 100;
  const entradaOf = (t) => clamp((2 - t) / 1.6, 0, 1) * 100;
  function score(items) {
    const hits = items.filter((i) => i.h);
    const afin = hits.length ? mean(hits.map((i) => afinOf(i.c))) : 0;
    const estab = hits.length ? mean(hits.map((i) => estabOf(i.sd))) : 0;
    // Entry only on notes found at the first try: a wrong first attempt is already counted there.
    const firstHits = hits.filter((i) => i.f);
    const entrada = firstHits.length ? mean(firstHits.map((i) => entradaOf(i.st))) : 0;
    const first = items.length ? items.filter((i) => i.f).length / items.length : 0;
    const all = (0.7 * afin + 0.2 * estab + 0.1 * entrada) * (0.5 + 0.5 * first);
    return { afin, estab, entrada, first, all, bias: hits.length ? median(hits.map((i) => i.c)) : 0, hits: hits.length };
  }
  const band = (v) => (v >= 80 ? 'hi' : v >= 55 ? 'mid' : 'lo');

  function keyLabel(k) {
    if (k === 'nota') return 'la nota sola';
    if (k === 'mem' || k === 'memt') return 'la nota de memoria';
    if (k === 'raiz') return 'la nota de partida';
    if (k[0] === 'i') return `la ${INT[+k.slice(2)].name} ${k[1] === '+' ? 'ascendente' : 'descendente'}`;
    if (k[0] === 'a') return `la ${INT[+k.slice(2)].name} con las dos a la vez (nota de ${k[1] === '+' ? 'arriba' : 'abajo'})`;
    const [, kind, g, dir] = k.split(':');
    return `el ${DEGREE[g - 1]} grado de la ${SCALES[kind].name}` + (dir === 'u' ? ' subiendo' : dir === 'd' ? ' bajando' : '');
  }

  // Findings: {text, tip, rank, tone}. The highest-ranked warning is the one to work on now.
  function findings(items, sc) {
    const out = [];
    const hits = items.filter((i) => i.h);
    if (!items.length) return out;
    if (hits.length >= 5 && Math.abs(sc.bias) >= 12) {
      const low = sc.bias < 0;
      out.push({ rank: 3 + Math.abs(sc.bias) / 5, tone: 'warn',
        text: `En general cantas ${low ? 'bajo' : 'alto'}: ${signed(sc.bias)} cents de mediana.`,
        tip: low
          ? 'Usa una vocal clara («i» o «e»), a volumen cómodo de hablar y con el aire constante. Piensa la nota «desde arriba»: haz una sirena que baje desde una nota más aguda y aterrice en ella.'
          : 'Canta a volumen cómodo de hablar, sin apretar la garganta: empujar para dar volumen sube la nota. Piensa la nota desde abajo y pósate en ella.' });
    }
    // By interval, harmonic interval or scale degree, on the relative error r.
    const groups = {};
    for (const i of hits) if (i.r != null) (groups[i.k] = groups[i.k] || []).push(i.r);
    for (const [k, rs] of Object.entries(groups)) {
      if (['nota', 'mem', 'memt', 'raiz'].includes(k) || rs.length < 2) continue;
      const m = mean(rs);
      // Degrees inside a scale are already measured from the sung tonic; the rest against the overall bias.
      const relative = k[0] === 'g' && !k.endsWith(':s');
      if (Math.abs(m) >= 15 && Math.abs(m - (relative ? 0 : sc.bias)) >= 15) {
        out.push({ rank: 5 + Math.abs(m) / 10, tone: 'warn',
          text: `${cap(keyLabel(k))} te sale ${k[0] === 'g' ? (m < 0 ? 'bajo' : 'alto') : m < 0 ? 'baja' : 'alta'}: ${signed(m)} cents (${rs.length} veces)` + (k[0] === 'i' ? ', medida desde la nota que cantaste al empezar.' : k[0] === 'g' && k.endsWith(':s') ? '.' : k[0] === 'g' ? ', respecto a la tónica que cantaste.' : '.'),
          tip: k[0] === 'i'
            ? 'Canta el intervalo despacio pasando por las notas de en medio (do-re-mi para una 3ª), luego salta directo; compara al final con el piano.'
            : k[0] === 'a'
              ? 'Toca las dos notas juntas, tararea en voz muy baja la que te piden y luego cántala.'
              : 'Canta la escala parándote en ese grado: sostenlo cuatro tiempos con la tónica sonando (dron) o pensada, y sigue.' });
      }
    }
    if (round.tdrifts.length) {
      const d = mean(round.tdrifts);
      if (Math.abs(d) >= 15) out.push({ rank: 5 + Math.abs(d) / 10, tone: 'warn',
        text: `En las escalas y arpegios acabas ${signed(d)} cents ${d < 0 ? 'por debajo' : 'por encima'} de la tónica con la que empezaste: la tonalidad se te ${d < 0 ? 'cae' : 'sube'}.`,
        tip: 'Canta la escala con el dron de tónica (con auriculares) y fíjate en que la última nota coincida con la primera.' });
    }
    const wrong = items.filter((i) => !i.f);
    if (wrong.length) {
      const named = wrong.filter((i) => i.wn != null).slice(0, 4).map((i) => `${noteName(i.wn)} por ${noteName(i.target)}`);
      out.push({ rank: 4 + (wrong.length / items.length) * 6, tone: 'warn',
        text: `${wrong.length} de ${items.length} no ${wrong.length === 1 ? 'salió' : 'salieron'} a la primera` + (named.length ? `: ${named.join(', ')}.` : '.'),
        tip: 'Antes de cantar, oye la nota por dentro un segundo. Si dudas, tararéala en voz muy baja, casi sin sonido, y luego dala.' });
    }
    if (hits.length >= 3) {
      const msd = mean(hits.map((i) => i.sd));
      if (msd > 12) out.push({ rank: 2 + msd / 6, tone: 'warn',
        text: `La nota se mueve mientras la sostienes: ±${Math.round(msd)} cents de media, sin contar el vibrato.`,
        tip: 'Sostén cada nota cuatro tiempos cómodos con el aire constante, escuchándote; mira la gráfica solo después.' });
      const drs = hits.map((i) => i.dr).filter((x) => x != null);
      if (drs.length >= 3) {
        const dr = mean(drs);
        if (Math.abs(dr) > 8) out.push({ rank: 2 + Math.abs(dr) / 6, tone: 'warn',
          text: `Las notas largas se te ${dr < 0 ? 'caen' : 'suben'} al sostenerlas (${signed(dr)} cents del principio al final).`,
          tip: dr < 0
            ? 'Sostén cuatro tiempos cómodos y corta con aire de sobra; en el último tiempo piensa la nota un poco más arriba, sin empujar.'
            : 'No empujes más según sostienes: deja el volumen igual hasta cortar.' });
      }
      const scoops = hits.filter((i) => i.sc).length;
      if (scoops / hits.length >= 0.35) out.push({ rank: 3 + (scoops / hits.length) * 4, tone: 'warn',
        text: `Entras desde abajo y subes hasta la nota (${scoops} de ${hits.length}).`,
        tip: 'Escucha la nota por dentro y empieza en la vocal ya en la nota, con un ataque suave, como si empezaras con una «h» muy ligera. Si usas una «m», que suene en la altura justa desde el principio.' });
      const fh = hits.filter((i) => i.f);
      const stm = fh.length ? mean(fh.map((i) => i.st)) : 0;
      if (stm > 0.7) out.push({ rank: 2 + stm, tone: 'warn',
        text: `Tardas en dar con la nota: ${fmtS(stm)} de media desde que empiezas a cantar.`,
        tip: 'Oye la nota por dentro antes de cantar y entra ya en ella, con un ataque suave y sin buscarla con la voz.' });
    }
    const vibs = hits.filter((i) => i.vib);
    if (vibs.length) out.push({ rank: 0, tone: 'info',
      text: `Vibrato en ${vibs.length} ${vibs.length === 1 ? 'nota' : 'notas'} (${mean(vibs.map((i) => i.vib.rate)).toFixed(1).replace('.', ',')} Hz, ±${Math.round(mean(vibs.map((i) => i.vib.amp)))} cents): apenas resta, la afinación se mide en su centro.` });
    const just = hits.filter((i) => i.j).length;
    if (just) out.push({ rank: 0, tone: 'info', text: `Con el dron, ${just} ${just === 1 ? 'nota quedó' : 'notas quedaron'} más cerca de la afinación justa que de la del piano: cuentan como afinadas.` });
    const oct = hits.filter((i) => i.oc).length;
    if (oct) out.push({ rank: 0, tone: 'info', text: `${oct} ${oct === 1 ? 'nota la cantaste' : 'notas las cantaste'} en otra octava; cuentan igual.` });
    if (!out.some((f) => f.tone === 'warn')) {
      out.push({ rank: 1, tone: 'good', text: `Afinada: ${signed(sc.bias)} cents de mediana y todas a la primera.`,
        tip: 'Sube la dificultad: intervalos más grandes, la memoria, o quita «tocar lo correcto» y canta a ciegas.' });
    }
    return out.sort((a, b) => b.rank - a.rank);
  }

  function finishRound() {
    clearTimeout(round.timer);
    onFrame = null;
    pitchHint = null;
    stopDrone();
    const dur = actx ? Math.max(0, Math.round(actx.currentTime - round.t0)) : 0;
    stopMic();
    const items = round.items;
    if (!items.length) { renderSide(); show('menu'); return; }
    const sc = score(items);
    db.history.push({
      t: Date.now(),
      dur,
      ex: [...round.used].filter((e) => e !== 'calent'),
      n: items.length,
      score: Math.round(sc.all), afin: Math.round(sc.afin), estab: Math.round(sc.estab), entrada: Math.round(sc.entrada),
      first: Math.round(sc.first * 100), bias: Math.round(sc.bias),
      items: items.slice(0, 150).map((i) => ({ k: i.k, c: i.c == null ? null : Math.round(i.c), r: i.r == null ? null : Math.round(i.r), f: i.f, h: i.h })),
    });
    if (db.history.length > HISTORY_MAX) db.history.splice(0, db.history.length - HISTORY_MAX);
    save();
    renderResult(items, sc);
    show('result');
  }

  function renderResult(items, sc) {
    $('x-title').textContent = sc.all >= 85 ? 'Muy afinado.' : sc.all >= 65 ? 'Bien, con detalles.' : sc.all >= 40 ? 'Base hecha: ahora a pulirla.' : 'Primer paso: ve a por una sola cosa.';
    // Minutes sung today. Past 20, rest; past 30, «Otra ronda» needs a deliberate click.
    const today = new Date().toDateString();
    const mins = db.history.filter((r) => new Date(r.t).toDateString() === today).reduce((a, r) => a + (r.dur || 0), 0) / 60;
    restLock = mins >= 30;
    const restEl = $('x-rest');
    restEl.hidden = mins < 20;
    restEl.textContent = mins >= 30
      ? `Llevas ${Math.round(mins)} min cantando hoy. Para aquí: la voz rinde más mañana que forzada hoy.`
      : `Llevas ${Math.round(mins)} min cantando hoy. Descansa la voz un rato antes de otra ronda.`;
    $('again-kbd').hidden = restLock;
    const set = (id, v, sub) => {
      const el = $(id);
      el.textContent = Math.round(v);
      el.className = band(v);
      if (sub != null) $(id + '-sub').textContent = sub;
    };
    const hits = items.filter((i) => i.h);
    set('x-afin', sc.afin, hits.length ? `${Math.round(mean(hits.map((i) => Math.abs(i.c))))} cents de error medio · tendencia ${signed(sc.bias)}` : 'ninguna nota acertada');
    set('x-estab', sc.estab, hits.length ? `±${Math.round(mean(hits.map((i) => i.sd)))} cents al sostener` : '');
    const fh = hits.filter((i) => i.f);
    set('x-entrada', sc.entrada, fh.length ? `${fmtS(mean(fh.map((i) => i.st)))} hasta la nota` : '');
    const fEl = $('x-first');
    fEl.textContent = `${items.filter((i) => i.f).length}/${items.length}`;
    fEl.className = band(sc.first * 100);
    $('x-first-sub').textContent = items.some((i) => !i.h) ? `${items.filter((i) => !i.h).length} sin acertar` : '';
    set('x-all', sc.all, '');

    const fs = findings(items, sc);
    const focus = fs.find((f) => f.tone !== 'info');
    const fb = $('x-focus');
    fb.className = 'focus' + (focus.tone === 'good' ? ' good' : '');
    fb.innerHTML = `<p class="focus-eyebrow">${focus.tone === 'good' ? 'Siguiente paso' : 'Trabaja esto ahora'}</p><p class="focus-text"></p>${focus.tip ? '<p class="focus-tip"></p>' : ''}`;
    fb.querySelector('.focus-text').textContent = focus.text;
    if (focus.tip) fb.querySelector('.focus-tip').textContent = focus.tip;
    const rest = fs.filter((f) => f !== focus);
    $('x-more').hidden = !rest.length;
    const ul = $('x-findings');
    ul.innerHTML = '';
    for (const f of rest) {
      const li = document.createElement('li');
      li.className = f.tone;
      li.textContent = f.text;
      if (f.tip) { const s = document.createElement('span'); s.className = 'f-tip'; s.textContent = f.tip; li.appendChild(s); }
      ul.appendChild(li);
    }
    drawChart(items);
  }

  // Cents per note as dots on a ±60 band, misses as crosses on the axis.
  function drawChart(items) {
    const svg = $('x-chart');
    const NS = 'http://www.w3.org/2000/svg';
    const step = 30, padL = 40, padR = 14, h = 200, mid = h / 2, R = 60;
    const w = Math.max(320, padL + padR + items.length * step);
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('width', w);
    svg.setAttribute('height', h);
    svg.innerHTML = '';
    const yv = (c) => mid - (clamp(c, -R, R) / R) * (mid - 14);
    const el = (name, attrs, text) => {
      const e = document.createElementNS(NS, name);
      for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
      if (text != null) e.textContent = text;
      svg.appendChild(e);
      return e;
    };
    const title = (e, text) => { const t = document.createElementNS(NS, 'title'); t.textContent = text; e.appendChild(t); };
    el('rect', { x: padL, y: yv(25), width: w - padL - padR, height: yv(-25) - yv(25), class: 'band' });
    el('rect', { x: padL, y: yv(10), width: w - padL - padR, height: yv(-10) - yv(10), class: 'band-strong' });
    for (const c of [-50, -25, 0, 25, 50]) {
      el('line', { x1: padL, x2: w - padR, y1: yv(c), y2: yv(c), class: c ? 'grid' : 'axis' });
      el('text', { x: padL - 6, y: yv(c) + 4, class: 'tick', 'text-anchor': 'end' }, c > 0 ? '+' + c : c === 0 ? '0' : '−' + -c);
    }
    items.forEach((it, i) => {
      const x = padL + step / 2 + i * step;
      if (it.h) {
        title(el('circle', { cx: x, cy: yv(it.c), r: 6, class: 'dot ' + toneOf(it.c) + (it.f ? '' : ' late') }),
          `${noteName(it.target)}: ${signed(it.c)} cents` + (it.f ? '' : ' (no a la primera)') + (it.vib ? `, vibrato ±${Math.round(it.vib.amp)}` : ''));
      } else {
        title(el('text', { x, y: mid + 5, class: 'miss', 'text-anchor': 'middle' }, '×'), `${noteName(it.target)}: no acertada`);
      }
      el('text', { x, y: h - 2, class: 'xl', 'text-anchor': 'middle' }, noteName(it.target, false));
    });
    svg.setAttribute('aria-label', 'Desviación en cents de cada nota: ' + items.map((it) => `${noteName(it.target)} ${it.h ? signed(it.c) : 'fallada'}`).join(', '));
    $('x-chart-note').textContent = 'Cada punto es una nota, medida en su centro: arriba, alta; abajo, baja. La franja oscura es ±10 cents (no se oye), la clara ±25. Un punto con borde es una nota que no salió a la primera.';
  }

  // ---------- menu side: your tuning over recent rounds ----------
  function computeAgg() {
    const a = {};
    for (const r of db.history.slice(-40)) for (const it of r.items) {
      const x = a[it.k] = a[it.k] || { n: 0, f: 0, rs: [] };
      x.n++; x.f += it.f;
      const v = it.r !== undefined ? it.r : it.c;
      if (it.h && v != null) x.rs.push(v);
    }
    return a;
  }
  function renderSide() {
    agg = computeAgg();
    const map = $('int-map');
    map.innerHTML = '';
    for (const i of INTERVALS) {
      const cell = document.createElement('div');
      cell.className = 'im';
      let html = `<b>${i.short}</b>`;
      for (const [sign, arrow] of [['+', '↑'], ['-', '↓']]) {
        const a = agg['i' + sign + i.s];
        if (!a || !a.rs.length) { html += `<span class="none">${arrow} –</span>`; continue; }
        const m = mean(a.rs);
        html += `<span class="${toneOf(m)}" title="${a.n} veces, ${a.f} a la primera">${arrow} ${signed(m)}</span>`;
      }
      cell.innerHTML = html;
      map.appendChild(cell);
    }
    const deg = $('deg-map');
    deg.innerHTML = '';
    for (const [kind, sc] of Object.entries(SCALES)) {
      const row = document.createElement('div');
      row.className = 'dm';
      let html = `<b>${cap(sc.name)}</b>`;
      let any = false;
      for (let g = 1; g <= 7; g++) {
        const rs = [];
        let up = [], down = [];
        for (const [k, a] of Object.entries(agg)) {
          if (!k.startsWith(`g:${kind}:${g}`) || (k.length > `g:${kind}:${g}`.length && k[`g:${kind}:${g}`.length] !== ':')) continue;
          rs.push(...a.rs);
          if (k.endsWith(':u')) up = a.rs; if (k.endsWith(':d')) down = a.rs;
        }
        if (rs.length) {
          any = true;
          const m = mean(rs);
          const tip = `${DEGREE[g - 1]} grado: ${rs.length} veces` + (up.length ? `, subiendo ${signed(mean(up))}` : '') + (down.length ? `, bajando ${signed(mean(down))}` : '');
          html += `<span class="${toneOf(m)}" title="${tip}">${signed(m)}</span>`;
        } else html += '<span class="none">–</span>';
      }
      row.innerHTML = html;
      if (any) deg.appendChild(row);
    }
    $('deg-block').hidden = !deg.children.length;
    const n = agg.nota;
    $('nota-line').textContent = n && n.rs.length ? `La nota sola: ${signed(mean(n.rs))} cents de media en ${n.n} intentos, ${n.f} a la primera.` : '';
    // Week by week: mean absolute error of the notes hit.
    const weeks = {};
    for (const r of db.history) {
      const d = new Date(r.t);
      const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
      const key = monday.getTime();
      const w = weeks[key] = weeks[key] || [];
      for (const it of r.items) if (it.h && it.c != null) w.push(Math.abs(it.c));
    }
    const wk = Object.entries(weeks).sort((a, b) => a[0] - b[0]).slice(-6).filter(([, v]) => v.length);
    const wl = $('weeks');
    wl.innerHTML = '';
    for (const [k, v] of wk) {
      const li = document.createElement('li');
      const m = mean(v);
      li.innerHTML = `<span></span><b class="${toneOf(m)}"></b>`;
      li.querySelector('span').textContent = `Semana del ${new Date(+k).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })} · ${v.length} notas`;
      li.querySelector('b').textContent = `${Math.round(m)} c`;
      wl.appendChild(li);
    }
    $('weeks-block').hidden = wk.length < 2;
    const ol = $('recent');
    ol.innerHTML = '';
    const last = db.history.slice(-8).reverse();
    if (!last.length) ol.innerHTML = '<li class="empty">Todavía no has cantado ninguna ronda.</li>';
    for (const r of last) {
      const li = document.createElement('li');
      const d = new Date(r.t);
      li.innerHTML = `<span></span><b class="${band(r.score)}">${r.score}</b><time></time>`;
      li.querySelector('span').textContent = `${r.ex.map((e) => EXERCISES[e] || e).join(', ')} · ${r.n} notas · ${signed(r.bias)} c`;
      const time = li.querySelector('time');
      time.dateTime = d.toISOString();
      time.textContent = d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
      ol.appendChild(li);
    }
    $('reset').hidden = !db.history.length;
  }

  // ---------- wiring ----------
  let restLock = false;
  $('start').addEventListener('click', startRound);
  for (const sel of document.querySelectorAll('.mic-select')) sel.addEventListener('change', () => chooseMic(sel.value));
  $('mic-test').addEventListener('click', async () => { audio(); if (await startMic()) idleMic(); });
  if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) navigator.mediaDevices.addEventListener('devicechange', () => refreshMics().catch(() => {}));
  $('free').addEventListener('click', startFree);
  $('replay').addEventListener('click', () => { if (round && (round.paused || !round.free)) playRef(); });
  $('skip').addEventListener('click', skipPrompt);
  $('stop').addEventListener('click', stopRound);
  $('cal-lo').addEventListener('click', () => calibrate('lo'));
  $('cal-hi').addEventListener('click', () => calibrate('hi'));
  $('again').addEventListener('click', startRound);
  $('to-menu').addEventListener('click', () => { renderSide(); show('menu'); });
  // A hidden page (screen lock, another app) pauses the round and lets the mic go; iOS would cut
  // the mic and freeze the audio clock anyway.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'hidden') return;
    if (current === 'sing' && round) pauseRound('En pausa. Pulsa «Otra vez» para seguir.');
    stopMic();
  });
  window.addEventListener('pagehide', () => stopMic());
  $('reset').addEventListener('click', () => {
    if (!confirm('¿Borrar todas tus rondas de canto?')) return;
    db.history = [];
    save();
    renderSide();
  });
  document.addEventListener('keydown', (e) => {
    // A focused control (the back link, a button, a field) keeps its own Enter and Space.
    if (e.target.closest && e.target.closest('a, button, select, input, textarea, summary')) return;
    if (current === 'menu' && e.key === 'Enter' && !$('start').disabled) { e.preventDefault(); startRound(); }
    else if (current === 'sing') {
      if (e.key === 'Escape') stopRound();
      else if (e.key === ' ' || e.key === 'r' || e.key === 'R') { e.preventDefault(); if (round && (round.paused || !round.free)) playRef(); }
      else if (e.key === 's' || e.key === 'S') skipPrompt();
    } else if (current === 'result') {
      if (e.key === 'Enter' && !restLock) { e.preventDefault(); startRound(); }
      else if (e.key === 'Escape') { renderSide(); show('menu'); }
    }
  });
  window.addEventListener('resize', () => { if (current === 'sing') drawTrace(lastView); });

  // Test hook for the headless tests (a fake mic that sings the targets); never exists on the site.
  if (location.hostname === 'localhost') {
    window.__canto = { state: () => (round && round.prompt && onFrame === promptFrame && round.prompt.targets[round.ti]
      ? { targets: round.prompt.targets.map((t) => t.m), ti: round.ti, ex: round.prompt.ex, oct: round.prompt.oct } : null) };
  }

  fillForm();
  renderSide();
  refreshMics();
});
