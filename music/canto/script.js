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
  const SCALES = {
    major: { name: 'mayor', steps: [0, 2, 4, 5, 7, 9, 11, 12], triad: [0, 4, 7] },
    minor: { name: 'menor natural', steps: [0, 2, 3, 5, 7, 8, 10, 12], triad: [0, 3, 7] },
    harm: { name: 'menor armónica', steps: [0, 2, 3, 5, 7, 8, 11, 12], triad: [0, 3, 7] },
  };
  const DEGREE = ['1º', '2º', '3º', '4º', '5º', '6º', '7º', '8º'];
  const EXERCISES = {
    nota: 'La nota',
    int: 'Intervalos',
    escala: 'Escalas',
    arp: 'Arpegios',
    eco: 'Eco',
  };
  // Comfortable middle of each voice, not its extremes.
  const VOICES = {
    bajo: { name: 'Bajo', lo: 41, hi: 60 },
    bar: { name: 'Barítono', lo: 45, hi: 64 },
    ten: { name: 'Tenor', lo: 48, hi: 67 },
    alt: { name: 'Contralto', lo: 53, hi: 72 },
    mez: { name: 'Mezzo', lo: 57, hi: 76 },
    sop: { name: 'Soprano', lo: 60, hi: 79 },
  };

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const randInt = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
  const sd = (a) => { if (a.length < 2) return 0; const m = mean(a); return Math.sqrt(mean(a.map((x) => (x - m) ** 2))); };
  const median = (a) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); const h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
  const signed = (c) => (c > 0 ? '+' : c < 0 ? '−' : '±') + Math.abs(Math.round(c));
  const fmtS = (s) => s.toFixed(1).replace('.', ',') + ' s';

  // ---------- storage ----------
  const STORE_KEY = 'canto-v1';
  const HISTORY_MAX = 120;
  const DEFAULTS = {
    settings: {
      voice: 'bar', lo: 45, hi: 64, ex: ['nota', 'int'], ints: [2, 3, 4, 5, 7, 12], dir: 'both',
      scales: ['major'], len: 10, hold: 0.8, check: true, anyOct: true, names: 'solfege',
    },
    // Rounds: {t, ex, n, score, afin, estab, entrada, first, bias, items: [{k, c, sd, st, f, h, up}]}
    history: [],
  };
  const db = load();
  function load() {
    try {
      const raw = JSON.parse(KV.getItem(STORE_KEY));
      if (raw && typeof raw === 'object') {
        return { settings: { ...DEFAULTS.settings, ...raw.settings }, history: Array.isArray(raw.history) ? raw.history : [] };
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
    }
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
    s.voice = radio('voice') || 'custom';
    s.lo = +f.lo.value;
    s.hi = +f.hi.value;
    if (s.hi < s.lo) [s.lo, s.hi] = [s.hi, s.lo];
    s.ex = checked('ex');
    s.ints = checked('ints').map(Number);
    s.dir = radio('dir') || 'both';
    s.scales = checked('scales');
    s.len = +radio('len') || 10;
    s.hold = +radio('hold') || 0.8;
    s.check = f.check.checked;
    s.anyOct = f.anyOct.checked;
    s.names = radio('names') || 'solfege';
  }
  form.addEventListener('change', (e) => {
    if (e.target.name === 'voice' && VOICES[e.target.value]) {
      form.elements.lo.value = VOICES[e.target.value].lo;
      form.elements.hi.value = VOICES[e.target.value].hi;
    }
    if (e.target.name === 'lo' || e.target.name === 'hi') {
      const r = form.querySelector('input[name="voice"]:checked');
      if (r) r.checked = false;
    }
    const names = db.settings.names;
    readForm();
    if (names !== db.settings.names) { buildRangeSelects(); form.elements.lo.value = db.settings.lo; form.elements.hi.value = db.settings.hi; fillIntChecks(); renderSide(); }
    save();
    renderHints();
  });
  function fillIntChecks() {
    for (const el of form.querySelectorAll('input[name="ints"]')) el.checked = db.settings.ints.includes(+el.value);
  }
  function renderHints() {
    const s = db.settings;
    const span = s.hi - s.lo;
    $('range-hint').textContent = `De ${noteName(s.lo)} a ${noteName(s.hi)}: ${span} semitonos. ` +
      (span < 7 ? 'Con tan poco margen casi no caben intervalos; abre un poco el rango.' : span < 12 ? 'Las escalas y arpegios serán de 5 notas: la octava no cabe.' : 'Caben escalas de una octava.');
    const errs = [];
    if (!s.ex.length) errs.push('Marca al menos un ejercicio.');
    if (s.ex.includes('int') && !s.ints.length) errs.push('Marca algún intervalo.');
    if (s.ex.includes('int') && s.ints.length && !s.ints.some((i) => i <= span)) errs.push('Ningún intervalo marcado cabe en tu rango.');
    if ((s.ex.includes('escala') || s.ex.includes('arp')) && !s.scales.length) errs.push('Marca un tipo de escala.');
    $('start-hint').textContent = errs.join(' ');
    $('start').disabled = errs.length > 0;
  }

  // ---------- audio out: a soft piano ----------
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
    if (actx.state === 'suspended') actx.resume();
    return actx;
  }
  // A few slightly stretched partials, each decaying faster the higher it is. Clear pitch, piano-ish.
  function pianoNote(m, t, dur, vel = 0.5) {
    const c = audio();
    const f0 = freqOf(m);
    const out = c.createGain();
    out.gain.value = 0;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = Math.min(9000, f0 * 9);
    out.connect(lp).connect(master);
    const parts = [[1, 1], [2, 0.42], [3, 0.2], [4, 0.12], [5, 0.06], [6, 0.035]];
    const end = t + dur + 0.6;
    for (const [n, a] of parts) {
      const o = c.createOscillator();
      o.frequency.value = f0 * n * (1 + 0.0004 * n * n);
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
    out.gain.setValueAtTime(0.0001, t);
    out.gain.linearRampToValueAtTime(1, t + 0.004);
    return end;
  }
  // Plays a list of {m: midi or [midis], at, dur} from now; the mic ignores everything until it has died away.
  function playSeq(seq) {
    const c = audio();
    const t0 = c.currentTime + 0.08;
    let end = t0;
    for (const ev of seq) {
      const ms = Array.isArray(ev.m) ? ev.m : [ev.m];
      for (const m of ms) end = Math.max(end, pianoNote(m, t0 + ev.at, ev.dur, (ev.vel || 0.5) / Math.sqrt(ms.length)));
    }
    gateUntil = Math.max(gateUntil, end + 0.15);
    return end;
  }

  // ---------- microphone and pitch ----------
  const mic = { stream: null, src: null, an: null, buf: null, raf: 0 };
  const VOICED_RMS = 0.01;
  const VOICED_CLARITY = 0.82;
  let gateUntil = 0;
  let onFrame = null; // (t, midiFloat|null, rms) for every analysed frame
  async function startMic() {
    if (mic.stream) return true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      micError('Este navegador no deja usar el micrófono aquí (hace falta HTTPS).');
      return false;
    }
    try {
      const c = audio();
      mic.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      mic.src = c.createMediaStreamSource(mic.stream);
      mic.an = c.createAnalyser();
      mic.an.fftSize = 2048;
      mic.buf = new Float32Array(mic.an.fftSize);
      mic.src.connect(mic.an);
      micLoop();
      $('mic-line').classList.remove('warn');
      $('mic-line').textContent = 'Micrófono listo.';
      return true;
    } catch (err) {
      micError(err && err.name === 'NotAllowedError'
        ? 'No me has dado permiso para el micrófono. Permítelo en la barra de direcciones y vuelve a empezar.'
        : 'No encuentro micrófono: ' + ((err && err.message) || 'error desconocido'));
      return false;
    }
  }
  function micError(text) {
    const l = $('mic-line');
    l.classList.add('warn');
    l.textContent = text;
  }
  const recent = [];
  function micLoop() {
    mic.raf = requestAnimationFrame(micLoop);
    mic.an.getFloatTimeDomainData(mic.buf);
    const t = actx.currentTime;
    const r = detectPitch(mic.buf, actx.sampleRate);
    const lvl = $('level');
    if (lvl) lvl.style.width = Math.min(100, r.rms * 600) + '%';
    let m = null;
    if (t >= gateUntil && r.rms >= VOICED_RMS && r.clarity >= VOICED_CLARITY && r.freq >= 60 && r.freq <= 1400) {
      m = 69 + 12 * Math.log2(r.freq / 440);
      // A median of three frames throws away single-frame octave slips.
      recent.push(m);
      if (recent.length > 3) recent.shift();
      if (recent.length === 3) m = median(recent);
    } else {
      recent.length = 0;
    }
    if (onFrame) onFrame(t, t < gateUntil ? undefined : m, r.rms);
  }

  // McLeod pitch method: normalised square difference, then the first peak close to the highest one
  // (taking the first rather than the highest is what avoids most octave-down errors).
  const nsdf = new Float32Array(1024);
  function detectPitch(buf, sr) {
    const n = buf.length;
    let rms = 0;
    for (let i = 0; i < n; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / n);
    if (rms < VOICED_RMS) return { rms, freq: 0, clarity: 0 };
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
    const chosen = peaks.find((p) => nsdf[p] >= 0.88 * best);
    const a = nsdf[chosen - 1], b = nsdf[chosen], c = nsdf[chosen + 1];
    const den = a - 2 * b + c;
    const shift = den ? (a - c) / (2 * den) : 0;
    return { rms, freq: sr / (chosen + shift), clarity: b };
  }

  // ---------- building prompts ----------
  // A prompt: {ex, title, sub, ref: [{m, at, dur}], targets: [{m, k, label, up}]}
  // k is what the target is scored under: 'nota', 'i+7' / 'i-3', 'g:major:3'.
  function fits(lo, hi) { return lo >= db.settings.lo && hi <= db.settings.hi; }
  function makePrompt() {
    const s = db.settings;
    const span = s.hi - s.lo;
    const options = s.ex.filter((e) => {
      if (e === 'int') return s.ints.some((i) => i <= span);
      if (e === 'escala' || e === 'arp' || e === 'eco') return span >= 7 && s.scales.length;
      return true;
    });
    if (!options.length) return null;
    const ex = pick(options);
    if (ex === 'nota') {
      const m = randInt(s.lo, s.hi);
      return { ex, title: 'Canta la nota', sub: 'Escúchala y cántala igual', ref: [{ m, at: 0, dur: 1.4 }],
        targets: [{ m, k: 'nota', label: noteName(m) }], reveal: noteName(m) };
    }
    if (ex === 'int') {
      const ints = s.ints.filter((i) => i <= span);
      const iv = pick(ints);
      const dirs = s.dir === 'both' ? [1, -1] : s.dir === 'up' ? [1] : [-1];
      const d = pick(dirs);
      const root = d > 0 ? randInt(s.lo, s.hi - iv) : randInt(s.lo + iv, s.hi);
      const m = root + d * iv;
      return { ex, title: `${INT[iv].name} ${d > 0 ? 'ascendente' : 'descendente'}`, sub: `Desde ${noteName(root)}`,
        ref: [{ m: root, at: 0, dur: 1.4 }], targets: [{ m, k: (d > 0 ? 'i+' : 'i-') + iv, label: noteName(m), up: d > 0 }], reveal: noteName(m) };
    }
    const kind = pick(s.scales);
    const sc = SCALES[kind];
    const full = span >= 12;
    const top = full ? 12 : 7;
    const tonic = randInt(s.lo, s.hi - top);
    const chord = { m: sc.triad.map((x) => tonic + x), at: 0, dur: 1.1, vel: 0.55 };
    const tonicRef = { m: tonic, at: 1.25, dur: 1.1 };
    const deg = (i) => sc.steps[i];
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
      const m = tonic + deg(i);
      const up = n === 0 ? null : deg(i) > deg(idx[n - 1]);
      return { m, k: `g:${kind}:${(i % 7) + 1}`, label: ex === 'eco' ? noteName(m) : DEGREE[i], up };
    });
    const name = `${noteName(tonic, false)} ${sc.name}`;
    if (ex === 'eco') {
      const phrase = targets.map((t, n) => ({ m: t.m, at: 2.5 + n * 0.6, dur: 0.55 }));
      return { ex, title: 'Repite la frase', sub: `En ${name}: suena el acorde y luego cuatro notas`, ref: [chord, tonicRef, ...phrase], targets, reveal: targets.map((t) => t.label).join(' ') };
    }
    return { ex, title: `${ex === 'escala' ? 'Escala' : 'Arpegio'} de ${name}`, sub: `${full ? 'Una octava' : 'Cinco notas'}, sube y baja, a tu ritmo`, ref: [chord, tonicRef], targets, reveal: '' };
  }

  // ---------- a round ----------
  // Each target listens for a "stretch": voiced frames that stay within 40 cents of each other.
  // Once a stretch lasts the hold time it counts as the note sung: right if within 50 cents of the
  // target (in any octave if anyOct), wrong otherwise, and the singer keeps trying until the timeout.
  const TIMEOUT = 10;
  const TRACE_SECONDS = 6;
  let round = null;
  function newRound() {
    round = { prompts: 0, items: [], prompt: null, ti: 0, listen: null, timer: 0, free: false, used: new Set() };
  }
  async function startRound() {
    readForm();
    save();
    if (!(await startMic())) return;
    newRound();
    show('sing');
    nextPrompt();
  }
  async function startFree() {
    if (!(await startMic())) return;
    newRound();
    round.free = true;
    show('sing');
    $('s-eyebrow').textContent = 'Afinador libre';
    $('s-title').textContent = 'Canta lo que quieras';
    $('s-sub').textContent = 'Te digo qué nota es y cuánto te desvías';
    $('targets').innerHTML = '';
    $('s-status').textContent = '';
    $('replay').hidden = true;
    $('skip').hidden = true;
    trace.length = 0;
    onFrame = freeFrame;
  }
  function freeFrame(t, m) {
    if (m === undefined) return;
    if (m == null) { readout(null); pushTrace(t, null); drawTrace(null); return; }
    const near = Math.round(m);
    readout(m, near);
    pushTrace(t, m);
    drawTrace(near);
  }

  function nextPrompt() {
    clearTimeout(round.timer);
    if (round.prompts >= db.settings.len) { finishRound(); return; }
    const p = makePrompt();
    if (!p) { show('menu'); return; }
    round.prompt = p;
    round.used.add(p.ex);
    round.prompts++;
    round.ti = 0;
    p.results = [];
    $('s-eyebrow').textContent = `${EXERCISES[p.ex]} · ${round.prompts} de ${db.settings.len}`;
    $('s-title').textContent = p.title;
    $('s-sub').textContent = p.sub;
    $('replay').hidden = false;
    $('skip').hidden = false;
    renderTargets();
    trace.length = 0;
    playRef();
  }
  function playRef() {
    const p = round.prompt;
    if (!p || round.ti >= p.targets.length) return;
    onFrame = null;
    status('Escucha…');
    const end = playSeq(p.ref);
    const wait = Math.max(0, (end + 0.15 - actx.currentTime) * 1000);
    clearTimeout(round.timer);
    round.timer = setTimeout(() => listen(), wait);
  }
  function listen() {
    const p = round.prompt;
    const tg = p.targets[round.ti];
    status(p.targets.length < 2 ? 'Canta' : p.ex === 'eco' ? `Canta la nota ${round.ti + 1} de ${p.targets.length}` : `Canta el ${tg.label}`);
    round.listen = { start: actx.currentTime, voiceStart: null, stretch: null, wrong: [], done: false, lastVoiced: -1, pre: [] };
    renderTargets();
    onFrame = listenFrame;
  }
  const HOLD_SKIP = 0.15; // the first part of a stretch is the attack: not measured
  function listenFrame(t, m) {
    const L = round.listen;
    const p = round.prompt;
    const tg = p.targets[round.ti];
    if (!L || L.done) return;
    if (m === undefined) return; // gated
    if (t - L.start > TIMEOUT) { closeTarget(null); return; }
    pushTrace(t, m);
    drawTrace(tg.m);
    if (m == null) {
      readout(null);
      if (L.stretch && t - L.lastVoiced > 0.12) { L.stretch = null; L.pre = []; }
      return;
    }
    readout(m, tg.m);
    L.lastVoiced = t;
    if (L.voiceStart == null) L.voiceStart = t;
    let st = L.stretch;
    if (st && Math.abs(m - median(st.ms.slice(-10))) > 0.4) {
      // A jump: what came before may be the slide into the note.
      L.pre = st.ms.slice(-12);
      st = null;
    }
    if (!st) {
      st = L.stretch = { t0: t, ts: [], ms: [], judged: false, pre: L.pre };
      L.pre = [];
    }
    st.ts.push(t);
    st.ms.push(m);
    if (st.judged || t - st.t0 < db.settings.hold) return;
    st.judged = true;
    const win = st.ms.filter((_, i) => st.ts[i] - st.t0 >= HOLD_SKIP);
    const centre = mean(win);
    let d = centre - tg.m;
    let octave = 0;
    if (db.settings.anyOct) { octave = Math.round(d / 12); d -= 12 * octave; }
    const cents = win.map((x) => (x - tg.m - 12 * octave) * 100);
    const half = cents.length >> 1;
    const res = {
      c: d * 100,
      sd: sd(cents),
      drift: mean(cents.slice(half)) - mean(cents.slice(0, half)),
      st: st.t0 - L.voiceStart,
      scoop: st.pre.length >= 3 && mean(st.pre) - centre < -0.6,
      octave,
      sung: Math.round(centre),
    };
    if (Math.abs(d) <= 0.5) closeTarget(res);
    else {
      L.wrong.push(res);
      status(`Eso es ${noteName(res.sung)} (${signed(((centre - Math.round(centre)) * 100))} cents). Busca otra vez.`, true);
    }
  }
  function closeTarget(res) {
    const L = round.listen;
    L.done = true;
    onFrame = null;
    const p = round.prompt;
    const tg = p.targets[round.ti];
    const first = L.wrong[0];
    const item = {
      k: tg.k, up: tg.up,
      h: res ? 1 : 0,
      f: res && !L.wrong.length ? 1 : 0,
      c: res ? res.c : first ? first.c : null,
      sd: res ? res.sd : null,
      st: res ? res.st : null,
      dr: res ? res.drift : null,
      sc: res && res.scoop ? 1 : 0,
      oc: res ? res.octave : 0,
      w: first ? first.sung - (tg.m + 12 * first.octave) : 0,
      wn: first ? first.sung : null,
      target: tg.m,
    };
    p.results.push(item);
    round.items.push(item);
    renderTargets();
    let after = 0;
    if (db.settings.check) {
      const end = playSeq([{ m: tg.m, at: 0.05, dur: p.targets.length > 1 ? 0.45 : 0.9, vel: 0.45 }]);
      after = (end - actx.currentTime) * 1000;
    }
    if (res) status(`${noteName(tg.m)} ${signed(res.c)} cents` + (L.wrong.length ? ' (no a la primera)' : ''), false, toneOf(res.c));
    else status(first ? `Era ${noteName(tg.m)}; cantaste ${noteName(first.sung)}.` : `No te oí. Era ${noteName(tg.m)}.`, true);
    round.ti++;
    clearTimeout(round.timer);
    if (round.ti < p.targets.length) {
      round.timer = setTimeout(listen, Math.max(after, 250));
    } else {
      round.timer = setTimeout(nextPrompt, Math.max(after, 0) + 1300);
    }
  }
  function skipPrompt() {
    if (!round || round.free || !round.prompt) return;
    clearTimeout(round.timer);
    onFrame = null;
    // Skipped targets count as missed.
    const p = round.prompt;
    while (round.ti < p.targets.length) {
      const tg = p.targets[round.ti++];
      const item = { k: tg.k, up: tg.up, h: 0, f: 0, c: null, sd: null, st: null, dr: null, sc: 0, oc: 0, w: 0, wn: null, target: tg.m };
      p.results.push(item);
      round.items.push(item);
    }
    nextPrompt();
  }
  function stopRound(toMenu) {
    if (round) clearTimeout(round.timer);
    onFrame = null;
    if (toMenu) {
      if (round && !round.free && round.items.length) { finishRound(); return; }
      renderSide();
      show('menu');
    }
  }

  // ---------- singing screen ----------
  function status(text, warn, tone) {
    const el = $('s-status');
    el.textContent = text;
    el.className = 's-status' + (warn ? ' warn' : '') + (tone ? ' ' + tone : '');
  }
  const toneOf = (c) => (Math.abs(c) <= 10 ? 'hi' : Math.abs(c) <= 25 ? 'mid' : 'lo');
  function readout(m, ref) {
    const n = $('r-note'), c = $('r-cents');
    if (m == null) { n.textContent = '–'; c.textContent = ''; c.className = 'cents'; return; }
    const near = Math.round(m);
    n.textContent = noteName(near);
    const cents = (m - near) * 100;
    c.textContent = signed(cents) + ' c';
    c.className = 'cents ' + toneOf(cents);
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
      el.className = 'tg' + (i === round.ti && !r ? ' now' : '') + (r ? (r.h ? ' ' + toneOf(r.c) : ' miss') : '');
      el.textContent = p.ex === 'eco' && !r ? '?' : tg.label;
      if (r && r.h) el.title = signed(r.c) + ' cents';
      box.appendChild(el);
    });
  }

  // Pitch trace: the last few seconds, ±250 cents around the target, with the ±10 and ±25 cent bands.
  const trace = [];
  function pushTrace(t, m) {
    trace.push([t, m]);
    while (trace.length && t - trace[0][0] > TRACE_SECONDS) trace.shift();
  }
  const canvas = $('trace');
  const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  let lastCentre = null;
  function drawTrace(centre) {
    lastCentre = centre;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    const g = canvas.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const RANGE = 2.5;
    const y = (m) => h / 2 - ((m - centre) / RANGE) * (h / 2);
    if (centre == null) return;
    const ink = cssVar('--ink'), line = cssVar('--line'), muted = cssVar('--muted');
    g.fillStyle = cssVar('--band');
    g.fillRect(0, y(centre + 0.25), w, y(centre - 0.25) - y(centre + 0.25));
    g.fillStyle = cssVar('--band-strong');
    g.fillRect(0, y(centre + 0.1), w, y(centre - 0.1) - y(centre + 0.1));
    g.font = '12px "IBM Plex Mono", monospace';
    g.textBaseline = 'middle';
    for (let k = Math.ceil(centre - RANGE); k <= Math.floor(centre + RANGE); k++) {
      const yy = Math.round(y(k)) + 0.5;
      g.strokeStyle = k === centre ? ink : line;
      g.lineWidth = k === centre ? 1.5 : 1;
      g.beginPath(); g.moveTo(44, yy); g.lineTo(w, yy); g.stroke();
      g.fillStyle = k === centre ? ink : muted;
      g.fillText(noteName(k), 4, yy);
    }
    if (!trace.length) return;
    const tEnd = trace[trace.length - 1][0];
    const x = (t) => 44 + (w - 44) * (1 - (tEnd - t) / TRACE_SECONDS);
    // In "any octave" mode the trace is folded onto the target's octave, like the scoring.
    const fold = (m) => (db.settings.anyOct && !round.free ? m - 12 * Math.round((m - centre) / 12) : m);
    for (let i = 1; i < trace.length; i++) {
      const [t0, m0] = trace[i - 1], [t1, m1] = trace[i];
      if (m0 == null || m1 == null) continue;
      const a = fold(m0), b = fold(m1);
      if (Math.abs(a - b) > 1.5) continue;
      const d = Math.abs(b - centre) * 100;
      g.strokeStyle = cssVar(round.free ? '--accent' : d <= 10 ? '--hi' : d <= 25 ? '--mid' : '--lo');
      g.lineWidth = 3;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x(t0), clamp(y(a), 2, h - 2));
      g.lineTo(x(t1), clamp(y(b), 2, h - 2));
      g.stroke();
    }
  }

  // ---------- scoring ----------
  // Per note: afinación 100 at ≤5 cents off, 0 at ≥40; estabilidad 100 at ≤6 cents of wobble (SD
  // while held), 0 at ≥30; entrada 100 when the note is found within 0.25 s, 0 at ≥2 s.
  const afinOf = (c) => clamp((40 - Math.abs(c)) / 35, 0, 1) * 100;
  const estabOf = (s) => clamp((30 - s) / 24, 0, 1) * 100;
  const entradaOf = (t) => clamp((2 - t) / 1.75, 0, 1) * 100;
  function score(items) {
    const hits = items.filter((i) => i.h);
    const afin = hits.length ? mean(hits.map((i) => afinOf(i.c))) : 0;
    const estab = hits.length ? mean(hits.map((i) => estabOf(i.sd))) : 0;
    const entrada = hits.length ? mean(hits.map((i) => entradaOf(i.st))) : 0;
    const first = items.length ? items.filter((i) => i.f).length / items.length : 0;
    const all = (0.6 * afin + 0.25 * estab + 0.15 * entrada) * first;
    return { afin, estab, entrada, first, all, bias: hits.length ? mean(hits.map((i) => i.c)) : 0, hits: hits.length };
  }
  const band = (v) => (v >= 80 ? 'hi' : v >= 55 ? 'mid' : 'lo');

  function keyLabel(k, up) {
    if (k === 'nota') return 'la nota sola';
    if (k[0] === 'i') return `la ${INT[+k.slice(2)].name} ${k[1] === '+' ? 'ascendente' : 'descendente'}`;
    const [, kind, g] = k.split(':');
    return `el ${DEGREE[g - 1]} grado de la ${SCALES[kind].name}`;
  }

  // Findings: {text, tip, rank, tone}. The highest rank warning is the one to work on now.
  function findings(items, sc) {
    const out = [];
    const hits = items.filter((i) => i.h);
    if (!items.length) return out;
    if (hits.length >= 3 && Math.abs(sc.bias) >= 8) {
      const low = sc.bias < 0;
      out.push({ rank: 3 + Math.abs(sc.bias) / 5, tone: 'warn',
        text: `En general cantas ${low ? 'bajo' : 'alto'}: ${signed(sc.bias)} cents de media.`,
        tip: low
          ? 'Toca la nota, cántala en «u» con poco volumen y sube poco a poco hasta que deje de batir contra el piano. Más aire, no más fuerza.'
          : 'Toca la nota y cántala en «u» muy suave, sin apretar la garganta; si empujas para dar volumen la nota se sube.' });
    }
    // By interval, direction or scale degree.
    const groups = {};
    for (const i of hits) (groups[i.k] = groups[i.k] || []).push(i.c);
    for (const [k, cs] of Object.entries(groups)) {
      if (k === 'nota' || cs.length < 2) continue;
      const m = mean(cs);
      if (Math.abs(m - sc.bias) >= 15 && Math.abs(m) >= 15) {
        out.push({ rank: 5 + Math.abs(m) / 10, tone: 'warn',
          text: `${cap(keyLabel(k))} te sale ${m < 0 ? 'baja' : 'alta'}: ${signed(m)} cents (${cs.length} veces).`,
          tip: k[0] === 'i'
            ? 'Canta el intervalo despacio pasando por las notas de en medio (do-re-mi para una 3ª), luego salta directo y compara con el piano.'
            : 'Canta la escala parándote en ese grado: tócalo en el piano, sostenlo cuatro tiempos y vuelve a cantar la escala hasta él.' });
      }
    }
    const wrong = items.filter((i) => !i.f);
    if (wrong.length) {
      const named = wrong.filter((i) => i.wn != null).slice(0, 4).map((i) => `${noteName(i.wn)} por ${noteName(i.target)}`);
      out.push({ rank: 4 + (wrong.length / items.length) * 6, tone: 'warn',
        text: `${wrong.length} de ${items.length} no salieron a la primera` + (named.length ? `: ${named.join(', ')}.` : '.'),
        tip: 'Antes de cantar, oye la nota por dentro un segundo. Si dudas, tararéala muy bajo antes de darla.' });
    }
    if (hits.length >= 3) {
      const msd = mean(hits.map((i) => i.sd));
      if (msd > 12) out.push({ rank: 2 + msd / 6, tone: 'warn',
        text: `La nota se mueve mientras la sostienes: ±${Math.round(msd)} cents de media.`,
        tip: 'Sostén cada nota cuatro tiempos con poco volumen y el aire constante, mirando que la línea quede plana en la franja.' });
      const dr = mean(hits.map((i) => i.dr));
      if (Math.abs(dr) > 8) out.push({ rank: 2 + Math.abs(dr) / 6, tone: 'warn',
        text: `Las notas se te ${dr < 0 ? 'caen' : 'suben'} al sostenerlas (${signed(dr)} cents de la primera mitad a la segunda).`,
        tip: dr < 0 ? 'Sostén la nota hasta el final del aire pensando en mantenerla arriba; corta antes de que se caiga.' : 'Relaja: no empujes más aire según sostienes la nota.' });
      const scoops = hits.filter((i) => i.sc).length;
      if (scoops / hits.length >= 0.35) out.push({ rank: 3 + (scoops / hits.length) * 4, tone: 'warn',
        text: `Entras desde abajo y subes hasta la nota (${scoops} de ${hits.length}).`,
        tip: 'Piensa la nota antes de abrir la boca y empieza ya en ella, con una «n» o «m» delante para colocarla.' });
      const stm = mean(hits.map((i) => i.st));
      if (stm > 0.7) out.push({ rank: 2 + stm, tone: 'warn',
        text: `Tardas en dar con la nota: ${fmtS(stm)} de media desde que empiezas a cantar.`,
        tip: 'Oye la nota por dentro antes de cantar y entra ya en ella, sin buscarla con la voz.' });
    }
    const oct = hits.filter((i) => i.oc).length;
    if (oct) out.push({ rank: 0, tone: 'info', text: `${oct} ${oct === 1 ? 'nota la cantaste' : 'notas las cantaste'} en otra octava; cuentan igual.` });
    if (!out.some((f) => f.tone === 'warn')) {
      out.push({ rank: 1, tone: 'good', text: `Afinada: ${signed(sc.bias)} cents de media y todas a la primera.`,
        tip: 'Sube la dificultad: intervalos más grandes, la frase de Eco, o quita «tocar la correcta» para no apoyarte en el piano.' });
    }
    return out.sort((a, b) => b.rank - a.rank);
  }
  const cap = (s) => s[0].toUpperCase() + s.slice(1);

  function finishRound() {
    clearTimeout(round.timer);
    onFrame = null;
    const items = round.items;
    if (!items.length) { renderSide(); show('menu'); return; }
    const sc = score(items);
    db.history.push({
      t: Date.now(),
      ex: [...round.used],
      n: items.length,
      score: Math.round(sc.all), afin: Math.round(sc.afin), estab: Math.round(sc.estab), entrada: Math.round(sc.entrada),
      first: Math.round(sc.first * 100), bias: Math.round(sc.bias),
      items: items.slice(0, 120).map((i) => ({ k: i.k, c: i.c == null ? null : Math.round(i.c), f: i.f, h: i.h })),
    });
    if (db.history.length > HISTORY_MAX) db.history.splice(0, db.history.length - HISTORY_MAX);
    save();
    renderResult(items, sc);
    show('result');
  }

  function renderResult(items, sc) {
    $('x-title').textContent = sc.all >= 85 ? 'Muy afinado.' : sc.all >= 65 ? 'Bien, con detalles.' : sc.all >= 40 ? 'A medias.' : 'Hay que limpiarlo.';
    const set = (id, v, sub) => {
      const el = $(id);
      el.textContent = Math.round(v);
      el.className = band(v);
      if (sub != null) $(id + '-sub').textContent = sub;
    };
    const hits = items.filter((i) => i.h);
    set('x-afin', sc.afin, hits.length ? `${Math.round(mean(hits.map((i) => Math.abs(i.c))))} cents de error medio · tendencia ${signed(sc.bias)}` : 'ninguna nota acertada');
    set('x-estab', sc.estab, hits.length ? `±${Math.round(mean(hits.map((i) => i.sd)))} cents al sostener` : '');
    set('x-entrada', sc.entrada, hits.length ? `${fmtS(mean(hits.map((i) => i.st)))} hasta la nota` : '');
    const fEl = $('x-first');
    fEl.textContent = `${items.filter((i) => i.f).length}/${items.length}`;
    fEl.className = band(sc.first * 100);
    $('x-first-sub').textContent = items.some((i) => !i.h) ? `${items.filter((i) => !i.h).length} sin acertar` : '';
    set('x-all', sc.all, '');
    $('x-all-sub').textContent = '';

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

  // Cents per note as dots on a ±60 band, misses as hollow marks at the edge.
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
    el('rect', { x: padL, y: yv(25), width: w - padL - padR, height: yv(-25) - yv(25), class: 'band' });
    el('rect', { x: padL, y: yv(10), width: w - padL - padR, height: yv(-10) - yv(10), class: 'band-strong' });
    for (const c of [-50, -25, 0, 25, 50]) {
      el('line', { x1: padL, x2: w - padR, y1: yv(c), y2: yv(c), class: c ? 'grid' : 'axis' });
      el('text', { x: padL - 6, y: yv(c) + 4, class: 'tick', 'text-anchor': 'end' }, c > 0 ? '+' + c : c === 0 ? '0' : '−' + -c);
    }
    items.forEach((it, i) => {
      const x = padL + step / 2 + i * step;
      if (it.h) {
        const c = el('circle', { cx: x, cy: yv(it.c), r: 6, class: 'dot ' + toneOf(it.c) + (it.f ? '' : ' late') });
        const tt = document.createElementNS(NS, 'title');
        tt.textContent = `${noteName(it.target)}: ${signed(it.c)} cents` + (it.f ? '' : ' (no a la primera)');
        c.appendChild(tt);
      } else {
        el('text', { x, y: mid + 5, class: 'miss', 'text-anchor': 'middle' }, '×').appendChild(Object.assign(document.createElementNS(NS, 'title'), { textContent: `${noteName(it.target)}: no acertada` }));
      }
      el('text', { x, y: h - 2, class: 'xl', 'text-anchor': 'middle' }, noteName(it.target, false));
    });
    svg.setAttribute('aria-label', 'Desviación en cents de cada nota: ' + items.map((it) => `${noteName(it.target)} ${it.h ? signed(it.c) : 'fallada'}`).join(', '));
    $('x-chart-note').textContent = 'Cada punto es una nota: arriba, alta; abajo, baja. La franja oscura es ±10 cents (no se oye), la clara ±25. Un punto con borde es una nota que no salió a la primera.';
  }

  // ---------- menu side: your intervals over recent rounds ----------
  function renderSide() {
    const recentRounds = db.history.slice(-40);
    const agg = {};
    for (const r of recentRounds) for (const it of r.items) {
      const a = agg[it.k] = agg[it.k] || { n: 0, f: 0, cs: [] };
      a.n++; a.f += it.f; if (it.h && it.c != null) a.cs.push(it.c);
    }
    const map = $('int-map');
    map.innerHTML = '';
    for (const i of INTERVALS) {
      const cell = document.createElement('div');
      cell.className = 'im';
      let html = `<b>${i.short}</b>`;
      for (const [sign, arrow] of [['+', '↑'], ['-', '↓']]) {
        const a = agg['i' + sign + i.s];
        if (!a || !a.cs.length) { html += `<span class="none">${arrow} –</span>`; continue; }
        const m = mean(a.cs);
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
        const a = agg[`g:${kind}:${g}`];
        if (a && a.cs.length) { any = true; const m = mean(a.cs); html += `<span class="${toneOf(m)}" title="${DEGREE[g - 1]} grado: ${a.cs.length} veces">${signed(m)}</span>`; }
        else html += '<span class="none">–</span>';
      }
      row.innerHTML = html;
      if (any) deg.appendChild(row);
    }
    $('deg-block').hidden = !deg.children.length;
    const n = agg.nota;
    $('nota-line').textContent = n && n.cs.length ? `La nota sola: ${signed(mean(n.cs))} cents de media en ${n.n} intentos, ${n.f} a la primera.` : '';
    const ol = $('recent');
    ol.innerHTML = '';
    const last = db.history.slice(-8).reverse();
    if (!last.length) { ol.innerHTML = '<li class="empty">Todavía no has cantado ninguna ronda.</li>'; }
    for (const r of last) {
      const li = document.createElement('li');
      const d = new Date(r.t);
      li.innerHTML = `<span></span><b class="${band(r.score)}">${r.score}</b><time></time>`;
      li.querySelector('span').textContent = `${r.ex.map((e) => EXERCISES[e]).join(', ')} · ${r.n} notas · ${signed(r.bias)} c`;
      const time = li.querySelector('time');
      time.dateTime = d.toISOString();
      time.textContent = d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
      ol.appendChild(li);
    }
    $('reset').hidden = !db.history.length;
  }

  // ---------- wiring ----------
  $('start').addEventListener('click', startRound);
  $('free').addEventListener('click', startFree);
  $('replay').addEventListener('click', () => { if (round && !round.free) playRef(); });
  $('skip').addEventListener('click', skipPrompt);
  $('stop').addEventListener('click', () => stopRound(true));
  $('again').addEventListener('click', startRound);
  $('to-menu').addEventListener('click', () => { renderSide(); show('menu'); });
  $('reset').addEventListener('click', () => {
    if (!confirm('¿Borrar todas tus rondas de canto?')) return;
    db.history = [];
    save();
    renderSide();
  });
  document.addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('select, input')) return;
    if (current === 'menu' && e.key === 'Enter' && !$('start').disabled) { e.preventDefault(); startRound(); }
    else if (current === 'sing') {
      if (e.key === 'Escape') stopRound(true);
      else if (e.key === ' ' || e.key === 'r' || e.key === 'R') { e.preventDefault(); if (!round.free) playRef(); }
      else if (e.key === 's' || e.key === 'S') skipPrompt();
    } else if (current === 'result') {
      if (e.key === 'Enter') { e.preventDefault(); startRound(); }
      else if (e.key === 'Escape') { renderSide(); show('menu'); }
    }
  });
  window.addEventListener('resize', () => { if (current === 'sing') drawTrace(lastCentre); });

  fillForm();
  renderSide();
});
