KV.ready.then(() => {
  'use strict';

  const { KEYS, KEY, KINDS, ARTS, MELODIC_OK, keyFor, SUBS, HANDS, HAND_SHORT, keyName, spell, buildScale, analyze } = SC;
  const WHITE = ['C', 'G', 'D', 'A', 'E', 'B', 'F'];
  const COUNT_IN = 4;
  const HISTORY_MAX = 400;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // ---------- storage ----------
  const STORE_KEY = 'escalas-v1';
  const DEFAULTS = {
    settings: {
      keys: KEYS.map((k) => k.id), hands: ['r'], octs: 2, dir: 'updown', subs: [2],
      bpmMin: 60, bpmMax: 90, metro: 'always', names: 'solfege', sound: false,
      dyns: ['mf'], shape: 'flat', kinds: ['major'], arts: ['legato'], tempoMode: 'random',
    },
    history: [],
    // Tempo reached per scale in the "escalera" mode, by kind|key|hand|figure|articulation.
    ladder: {},
  };
  const LADDER_STEP = 4;
  const db = load();
  function load() {
    try {
      const raw = JSON.parse(KV.getItem(STORE_KEY));
      if (raw && typeof raw === 'object') {
        return {
          settings: { ...DEFAULTS.settings, ...raw.settings },
          history: Array.isArray(raw.history) ? raw.history : [],
          ladder: raw.ladder && typeof raw.ladder === 'object' ? raw.ladder : {},
        };
      }
    } catch (e) { /* corrupt or missing: start fresh */ }
    return JSON.parse(JSON.stringify(DEFAULTS));
  }
  function save() {
    try { KV.setItem(STORE_KEY, JSON.stringify(db)); } catch (e) { /* ignore */ }
  }

  // ---------- DOM ----------
  const $ = (id) => document.getElementById(id);
  const screens = { menu: $('screen-menu'), play: $('screen-play'), result: $('screen-result') };
  let current = 'menu';
  function show(name) {
    current = name;
    for (const [k, el] of Object.entries(screens)) el.dataset.active = String(k === name);
    window.scrollTo(0, 0);
  }
  const names = () => db.settings.names;
  const kName = (id) => keyName(id, names());
  const kindOf = (x) => x.kind || 'major';
  // "Do mayor", "La menor armónica", "Cromática desde Re".
  const scaleTitle = (sp) => (kindOf(sp) === 'chrom' ? `Cromática desde ${kName(sp.key)}` : `${kName(sp.key)} ${KINDS[kindOf(sp)].name}`);
  const anyMinor = () => db.settings.kinds.some((k) => k === 'harm' || k === 'mel');
  const KIND_ROWS = { major: 'Mayores', harm: 'Menores armónicas', mel: 'Menores melódicas', chrom: 'Cromáticas (desde)' };
  const subText = (n) => SUBS[n].name;
  const DYN_NAMES = { pp: 'pianissimo, muy suave', mf: 'mezzoforte, medio', f: 'forte, fuerte' };
  const DYN_ORDER = ['pp', 'mf', 'f'];

  // ---------- settings ----------
  const form = $('settings');
  function buildKeyChips() {
    const box = $('key-chips');
    box.textContent = '';
    for (const k of KEYS) {
      const lab = document.createElement('label');
      // With minors on, the tonics that change name (Re♭ → Do♯ menor) show both.
      const minor = keyFor('harm', k.id);
      const two = anyMinor() && KEY[minor].l !== k.l;
      lab.innerHTML = `<input type="checkbox" name="keys" value="${k.id}"><span>${kName(k.id)}${two ? ' / ' + kName(minor) : ''}</span>`;
      box.appendChild(lab);
    }
  }
  function syncForm() {
    const s = db.settings;
    buildKeyChips();
    for (const el of form.querySelectorAll('input[name="keys"]')) el.checked = s.keys.includes(el.value);
    for (const el of form.querySelectorAll('input[name="hands"]')) el.checked = s.hands.includes(el.value);
    for (const el of form.querySelectorAll('input[name="subs"]')) el.checked = s.subs.includes(+el.value);
    for (const el of form.querySelectorAll('input[name="dyns"]')) el.checked = s.dyns.includes(el.value);
    for (const el of form.querySelectorAll('input[name="kinds"]')) el.checked = s.kinds.includes(el.value);
    for (const el of form.querySelectorAll('input[name="arts"]')) el.checked = s.arts.includes(el.value);
    for (const name of ['octs', 'dir', 'metro', 'names', 'shape', 'tempoMode']) {
      const el = form.querySelector(`input[name="${name}"][value="${s[name]}"]`);
      if (el) el.checked = true;
    }
    form.elements.bpmMin.value = s.bpmMin;
    form.elements.bpmMax.value = s.bpmMax;
    form.elements.sound.checked = !!s.sound;
    $('tempo-hint').textContent = s.bpmMin === s.bpmMax
      ? `Siempre a ♩=${s.bpmMin}.`
      : s.tempoMode === 'ladder'
        ? `Cada escala empieza a ♩=${s.bpmMin} y guarda su tempo: sube ${LADDER_STEP} cuando sale limpia (todas las notas y 80 o más en intensidad y ritmo), baja ${LADDER_STEP} si sale floja, hasta ♩=${s.bpmMax}.`
        : `Cada escala sale con un tempo al azar entre ${s.bpmMin} y ${s.bpmMax}.`;
    $('kind-hint').textContent = s.kinds.includes('mel')
      ? 'La melódica sube con la 6.ª y la 7.ª alzadas y baja natural. Solo sale con tónica en tecla blanca: en las demás la digitación cambia de subida a bajada.'
      : 'La cromática empieza en la tonalidad que salga: 3 en las negras, 1 en las blancas y 2 donde se juntan dos blancas.';
    $('metro-hint').textContent = {
      always: 'El ritmo se puntúa por lo regular que es el intervalo entre notas y si mantienes el tempo; la distancia al clic se enseña pero no resta.',
      countin: 'Tras la cuenta, sigues solo: se puntúa lo regular que es el intervalo entre notas y si mantienes el tempo pedido.',
      mix: 'Te digo antes de cada escala si habrá clic o no.',
    }[s.metro];
    $('shape-hint').textContent = s.shape === 'flat'
      ? 'Todas las notas igual de fuertes: un crescendo cuenta como desigualdad.'
      : 'Puedes hacer crescendo o diminuendo: se mide lo regular que es cada nota alrededor de esa línea.';
    renderMap();
  }
  // At least one box stays ticked in each multi-choice group.
  function listToggle(list, val, on) {
    if (on) return list.includes(val) ? list : list.concat([val]);
    const next = list.filter((x) => x !== val);
    return next.length ? next : list;
  }
  form.addEventListener('change', (e) => {
    const el = e.target;
    const s = db.settings;
    if (el.name === 'keys') s.keys = listToggle(s.keys, el.value, el.checked);
    else if (el.name === 'hands') s.hands = listToggle(s.hands, el.value, el.checked);
    else if (el.name === 'subs') s.subs = listToggle(s.subs, +el.value, el.checked);
    else if (el.name === 'dyns') s.dyns = listToggle(s.dyns, el.value, el.checked);
    else if (el.name === 'kinds') s.kinds = listToggle(s.kinds, el.value, el.checked);
    else if (el.name === 'arts') s.arts = listToggle(s.arts, el.value, el.checked);
    else if (el.name === 'octs') s.octs = +el.value;
    else if (el.name === 'bpmMin' || el.name === 'bpmMax') {
      // An emptied or unreadable box goes back to what it was, without touching the other one.
      if (el.value.trim() === '' || !Number.isFinite(+el.value)) { syncForm(); return; }
      const v = clamp(Math.round(+el.value), 30, 220);
      s[el.name] = v;
      if (s.bpmMin > s.bpmMax) {
        if (el.name === 'bpmMin') s.bpmMax = v; else s.bpmMin = v;
      }
    } else if (el.name === 'sound') s.sound = el.checked;
    else if (el.type === 'radio') s[el.name] = el.value;
    save();
    syncForm();
  });
  $('keys-all').addEventListener('click', () => { db.settings.keys = KEYS.map((k) => k.id); save(); syncForm(); });
  $('keys-white').addEventListener('click', () => { db.settings.keys = WHITE.slice(); save(); syncForm(); });
  $('reset').addEventListener('click', () => {
    if (!db.history.length) return;
    const btn = $('reset');
    if (btn.dataset.armed) {
      db.history = [];
      save();
      delete btn.dataset.armed;
      btn.textContent = 'Borrar historial';
      renderMap();
    } else {
      btn.dataset.armed = '1';
      btn.textContent = `¿Seguro? Se borran ${db.history.length} intentos. Pulsa otra vez.`;
      setTimeout(() => { delete btn.dataset.armed; btn.textContent = 'Borrar historial'; }, 4000);
    }
  });

  // ---------- history map ----------
  const band = (v) => (v == null ? 'none' : v >= 80 ? 'hi' : v >= 55 ? 'mid' : 'lo');
  function keyStats(id, kind) {
    const h = db.history.filter((x) => x.key === id && kindOf(x) === kind && x.vel != null);
    const recent = h.slice(-5);
    return { n: h.length, best: recent.length ? Math.max(...recent.map((x) => x.vel)) : null };
  }
  function renderMap() {
    const map = $('key-map');
    map.textContent = '';
    // One row per kind of scale that is ticked or already has takes.
    const kinds = Object.keys(KINDS).filter((k) => db.settings.kinds.includes(k) || db.history.some((x) => kindOf(x) === k));
    for (const kind of kinds) {
      if (kinds.length > 1) {
        const h = document.createElement('p');
        h.className = 'km-kind';
        h.textContent = KIND_ROWS[kind];
        map.appendChild(h);
      }
      for (const k of KEYS) {
        const d = document.createElement('div');
        if (kind === 'mel' && !MELODIC_OK.has(k.id)) { d.className = 'km off'; d.setAttribute('aria-hidden', 'true'); map.appendChild(d); continue; }
        const id = keyFor(kind, k.id);
        const st = keyStats(id, kind);
        const title = scaleTitle({ key: id, kind });
        d.className = 'km ' + band(st.best);
        d.title = st.n ? `${title}: ${st.n} ${st.n === 1 ? 'intento' : 'intentos'}` : `${title}: sin tocar`;
        d.innerHTML = `<b>${kName(id)}</b><span>${st.best == null ? '·' : st.best}</span>`;
        map.appendChild(d);
      }
    }
    const list = $('recent');
    list.textContent = '';
    const last = db.history.slice(-6).reverse();
    if (!last.length) {
      const li = document.createElement('li');
      li.className = 'empty';
      li.textContent = 'Aún no hay ninguno. Conecta el teclado y pulsa «Dame una escala».';
      list.appendChild(li);
    }
    for (const x of last) {
      const li = document.createElement('li');
      const when = new Date(x.t).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
      const kind = kindOf(x);
      li.innerHTML = `<span>${kName(x.key)}${kind === 'major' ? '' : ' ' + KINDS[kind].short} · ${HAND_SHORT[x.hand]} · ♩=${x.bpm} ${subText(x.sub)}${x.dyn ? ' · ' + x.dyn : ''}${x.art && x.art !== 'legato' ? ' · ' + ARTS[x.art] : ''}${x.metro === 'countin' ? ' · sin clic' : ''}</span><b class="${band(x.vel)}">${x.vel == null ? '–' : x.vel}</b><time>${when}</time>`;
      list.appendChild(li);
    }
  }

  // ---------- choosing the next scale ----------
  // Keys you haven't played, or that came out uneven, turn up more often.
  // Returns the key id for that kind (minor ids for the minors).
  function pickKey(kind, avoid) {
    let tonics = db.settings.keys;
    // The melodic minor only comes with a white-key tonic; if none is ticked, any white one.
    if (kind === 'mel') {
      tonics = tonics.filter((t) => MELODIC_OK.has(t));
      if (!tonics.length) tonics = [...MELODIC_OK];
    }
    let ids = tonics.map((t) => keyFor(kind, t));
    if (ids.length > 1) ids = ids.filter((k) => k !== avoid);
    const w = ids.map((id) => {
      const st = keyStats(id, kind);
      return st.best == null ? 4 : 1 + (100 - st.best) / 25;
    });
    let r = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < ids.length; i++) { r -= w[i]; if (r <= 0) return ids[i]; }
    return ids[ids.length - 1];
  }
  const ladderKey = (sp) => [kindOf(sp), sp.key, sp.hand, sp.sub, sp.art || 'legato'].join('|');
  function ladderBpm(sp) {
    const s = db.settings;
    const v = db.ladder[ladderKey(sp)];
    return clamp(typeof v === 'number' ? v : s.bpmMin, s.bpmMin, s.bpmMax);
  }
  function newSpec(avoid) {
    const s = db.settings;
    const kind = pick(s.kinds);
    // Even steps from the minimum, never past the maximum.
    const span = Math.floor((s.bpmMax - s.bpmMin) / 2);
    const sp = {
      kind,
      key: pickKey(kind, avoid),
      hand: pick(s.hands),
      octs: s.octs,
      dir: s.dir,
      sub: pick(s.subs),
      bpm: s.bpmMin + 2 * Math.floor(Math.random() * (span + 1)),
      metro: s.metro === 'mix' ? pick(['always', 'countin']) : s.metro,
      dyn: pick(s.dyns),
      shape: s.shape,
      art: pick(s.arts),
      ladder: s.tempoMode === 'ladder',
    };
    if (sp.ladder) sp.bpm = ladderBpm(sp);
    return sp;
  }

  // ---------- audio ----------
  let actx = null;
  function audio() {
    if (!actx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      actx = new C({ latencyHint: 'interactive' });
    }
    if (actx.state === 'suspended') actx.resume();
    return actx;
  }
  // Audio clock time -> performance.now() time at which it is heard, so clicks and MIDI timestamps share a clock.
  function ctxToPerf(t) {
    const c = actx;
    if (c.getOutputTimestamp) {
      const ts = c.getOutputTimestamp();
      if (ts.performanceTime) return ts.performanceTime + (t - ts.contextTime) * 1000;
    }
    return performance.now() + (t - c.currentTime + (c.outputLatency || c.baseLatency || 0)) * 1000;
  }
  let noiseBuf = null;
  function click(at, accent) {
    const c = actx;
    if (!noiseBuf) {
      noiseBuf = c.createBuffer(1, Math.floor(c.sampleRate * 0.03), c.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
    }
    const src = c.createBufferSource();
    src.buffer = noiseBuf;
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = accent ? 3200 : 2200;
    bp.Q.value = 1.2;
    const g = c.createGain();
    g.gain.value = accent ? 0.9 : 0.55;
    src.connect(bp).connect(g).connect(c.destination);
    src.start(at);
  }
  const voices = new Map();
  function noteOn(m, vel) {
    const c = audio();
    if (!c) return;
    noteOff(m);
    const f = 440 * Math.pow(2, (m - 69) / 12);
    const t = c.currentTime;
    const peak = 0.32 * Math.pow(vel / 127, 1.6);
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.005);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0005, peak * 0.25), t + 1.2);
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(9000, f * (3 + 6 * vel / 127)), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(300, f * 1.5), t + 1.0);
    const o1 = c.createOscillator();
    o1.type = 'triangle';
    o1.frequency.value = f;
    const o2 = c.createOscillator();
    o2.type = 'sawtooth';
    o2.frequency.value = f;
    const g2 = c.createGain();
    g2.gain.value = 0.12;
    o1.connect(lp);
    o2.connect(g2).connect(lp);
    lp.connect(g).connect(c.destination);
    o1.start(t); o2.start(t);
    o1.stop(t + 6); o2.stop(t + 6);
    voices.set(m, { g, o1, o2 });
  }
  function noteOff(m) {
    const v = voices.get(m);
    if (!v || !actx) return;
    voices.delete(m);
    const t = actx.currentTime;
    v.g.gain.cancelScheduledValues(t);
    v.g.gain.setValueAtTime(v.g.gain.value, t);
    v.g.gain.exponentialRampToValueAtTime(0.0003, t + 0.12);
    v.o1.stop(t + 0.15); v.o2.stop(t + 0.15);
  }

  // ---------- MIDI ----------
  const midi = { access: null, error: null, pending: null };
  function midiInputNames() {
    if (!midi.access) return [];
    return Array.from(midi.access.inputs.values()).filter((i) => i.state !== 'disconnected').map((i) => i.name || 'entrada MIDI');
  }
  function initMidi() {
    if (!navigator.requestMIDIAccess || midi.access || midi.pending) return;
    midi.pending = navigator.requestMIDIAccess().then((access) => {
      midi.access = access;
      midi.error = null;
      const bind = () => { for (const input of access.inputs.values()) input.onmidimessage = onMidi; };
      bind();
      access.onstatechange = () => { bind(); renderMidiLine(); };
      renderMidiLine();
    }, (err) => {
      // The browser's own message is in English; keep only what kind of failure it was.
      midi.error = err && (err.name === 'SecurityError' || err.name === 'NotAllowedError') ? 'denied' : 'failed';
      midi.pending = null;
      renderMidiLine();
    });
  }
  // blocked: no note can arrive, so a take can't start.
  function midiText() {
    if (!navigator.requestMIDIAccess) return { warn: true, blocked: true, text: 'Este navegador no tiene Web MIDI. Chrome, Edge, Opera y Firefox sí; Safari no.' };
    if (midi.error === 'denied') return { warn: true, blocked: true, text: 'El navegador ha bloqueado el acceso al MIDI. Dale permiso desde el candado de la barra de direcciones y recarga.' };
    if (midi.error) return { warn: true, blocked: true, text: 'No he podido abrir el MIDI. Comprueba que ningún otro programa esté usando el teclado y recarga.' };
    if (!midi.access) return { warn: false, blocked: true, text: 'Pidiendo acceso al MIDI…' };
    const n = midiInputNames();
    // Bluetooth MIDI adds tens of ms of jitter, which would read as uneven timing.
    if (n.some((x) => /bluetooth|\bble\b|widi|wireless|inal[aá]mbric/i.test(x))) {
      return { warn: true, text: 'Conectado: ' + n.join(', ') + '. Parece Bluetooth: añade decenas de ms de retraso irregular y el ritmo saldrá peor de lo que tocas. Con cable USB es fiable.' };
    }
    return n.length
      ? { warn: false, text: 'Conectado: ' + n.join(', ') }
      : { warn: true, blocked: true, text: 'No hay ningún teclado MIDI conectado. Enchúfalo; se detecta sin recargar.' };
  }
  function renderMidiLine() {
    const m = midiText();
    for (const id of ['midi-line', 'p-status']) {
      const el = $(id);
      if (id === 'p-status' && (!run || run.phase !== 'ready')) continue;
      el.textContent = id === 'p-status' ? readyText() : m.text;
      el.classList.toggle('warn', m.warn);
    }
  }
  let lastInput = '';
  function onMidi(ev) {
    const [status, d1, d2] = ev.data;
    lastInput = (ev.target && ev.target.name) || lastInput;
    const type = status & 0xf0;
    const ts = ev.timeStamp && ev.timeStamp > 0 ? ev.timeStamp : performance.now();
    if (type === 0x90 && d2 > 0) handleOn(d1, d2, ts);
    else if (type === 0x80 || (type === 0x90 && d2 === 0)) handleOff(d1, ts);
    else if (type === 0xb0 && (d1 === 64 || d1 === 66)) onPedal(d1, d2 >= 64);
  }
  // Pedals as buttons on the result screen: sustain repeats the scale, sostenuto asks for another.
  // Only a fresh press counts, and not in the first moment after the result appears, so a pedal
  // still held from the take (or pressed as it ends) doesn't skip the result.
  const pedalDown = { 64: false, 66: false };
  let resultAt = 0;
  function onPedal(cc, down) {
    const pressed = down && !pedalDown[cc];
    pedalDown[cc] = down;
    if (cc === 64) handlePedal(down);
    if (!pressed || current !== 'result' || performance.now() - resultAt < 700) return;
    if (cc === 64) $('repeat').click();
    else $('next').click();
  }

  // ---------- a take ----------
  let spec = null;
  let run = null;
  let lastResult = null;

  function readyText() {
    const m = midiText();
    if (m.blocked) return m.text;
    const go = 'Pulsa Empezar, Enter o el pedal de sustain. Cuento 4 y entras.';
    return m.warn ? go + ' ' + m.text : go;
  }
  function describeSpec(sp) {
    const metro = sp.metro === 'always' ? 'con clic' : 'clic solo en la cuenta';
    const shape = sp.shape === 'free' ? 'con forma libre' : 'plana';
    const art = sp.art && sp.art !== 'legato' ? ` · ${ARTS[sp.art]}` : '';
    return `${sp.octs} ${sp.octs === 1 ? 'octava' : 'octavas'}, ${sp.dir === 'up' ? 'subiendo' : 'sube y baja'}, ${HANDS[sp.hand]} · ${shape}${art} · ${metro}`;
  }
  function prepare(sp) {
    spec = sp;
    stopRun();
    const steps = buildScale(sp.key, sp.hand, sp.octs, sp.dir, kindOf(sp));
    run = { phase: 'ready', steps, played: [], active: new Map(), pedal: false, pedalUsed: false, liveShift: null };
    $('p-eyebrow').textContent = 'Toca';
    $('p-key').textContent = scaleTitle(sp);
    $('p-tempo').innerHTML = `<span class="note-sym">♩</span> = ${sp.bpm}${sp.ladder ? ' <span class="ladder-tag">escalera</span>' : ''} · ${subText(sp.sub)}${sp.dyn ? ` · <i class="dyn" title="${DYN_NAMES[sp.dyn]}">${sp.dyn}</i>` : ''}`;
    $('p-meta').textContent = describeSpec(sp);
    $('go').innerHTML = 'Empezar <kbd>Enter</kbd>';
    $('live').textContent = '';
    setBeat(-1);
    buildPiano(steps);
    renderMidiLine();
    show('play');
  }

  function startRun() {
    if (!run || run.phase !== 'ready') return;
    // Without a keyboard no note can arrive: say why now instead of counting in for nothing.
    const m = midiText();
    if (m.blocked) {
      $('p-status').textContent = m.text;
      $('p-status').classList.add('warn');
      return;
    }
    const c = audio();
    if (!c) { $('p-status').textContent = 'Este navegador no tiene Web Audio, así que no puedo marcar el tempo.'; return; }
    const beat = 60000 / spec.bpm;
    run.beat = beat;
    run.dt = beat / spec.sub;
    run.start = c.currentTime + 0.25;
    run.down = run.start + COUNT_IN * beat / 1000;
    run.t0 = ctxToPerf(run.down);
    run.nextBeat = 0;
    run.played = [];
    run.pedalUsed = false;
    run.liveShift = null;
    run.phase = 'count';
    run.finishAt = 0;
    $('live').textContent = '';
    $('go').innerHTML = 'Terminar <kbd>Enter</kbd>';
    $('p-status').classList.remove('warn');
    run.sched = setInterval(schedule, 25);
    schedule();
    run.raf = requestAnimationFrame(frame);
  }
  // Clicks are booked a little ahead on the audio clock, so they stay steady even if the page stutters.
  function schedule() {
    if (!run || !actx) return;
    // A hidden or covered page gets no animation frames, so the end of the take is checked here too.
    if (checkEnd(performance.now())) return;
    const horizon = actx.currentTime + 0.12;
    while (true) {
      const at = run.start + run.nextBeat * run.beat / 1000;
      if (at > horizon) break;
      if (run.nextBeat < COUNT_IN || spec.metro === 'always') click(at, run.nextBeat % 4 === 0);
      run.nextBeat++;
      // Re-anchor the grid on a fresh clock reading just before the first note is due.
      if (run.nextBeat === COUNT_IN) run.t0 = ctxToPerf(run.down);
    }
  }
  function frame() {
    if (!run || run.phase === 'ready') return;
    const now = performance.now();
    const b = Math.floor((now - run.t0) / run.beat);
    if (b < 0) {
      run.phase = 'count';
      setBeat(COUNT_IN + b);
      // Before the first click there's nothing to count yet.
      $('p-status').textContent = COUNT_IN + b >= 0 ? `${COUNT_IN + b + 1}…` : 'Atento…';
    } else {
      if (run.phase === 'count') {
        run.phase = 'play';
        $('p-status').textContent = spec.metro === 'always' ? 'Toca.' : 'Toca. El clic ya no suena: sigue tú.';
      }
      setBeat(spec.metro === 'always' ? b % 4 : -1);
      if (checkEnd(now)) return;
    }
    run.raf = requestAnimationFrame(frame);
  }
  function checkEnd(now) {
    const N = run.steps.length;
    const total = run.steps.reduce((a, st) => a + st.notes.length, 0);
    const p = run.played;
    if (!p.length) {
      if (now > run.t0 + 10 * run.beat) {
        stopRun();
        run.phase = 'ready';
        $('go').innerHTML = 'Empezar <kbd>Enter</kbd>';
        setBeat(-1);
        const m = midiText();
        $('p-status').textContent = m.warn ? m.text : 'No ha llegado ninguna nota. ¿Seguro que el teclado está conectado a este ordenador? Prueba otra vez.';
        $('p-status').classList.add('warn');
        return true;
      }
      return false;
    }
    const lastOn = p[p.length - 1].on;
    const silence = now - lastOn;
    if (silence > Math.max(1600, 3 * run.beat)) return finish(), true;
    if (now > run.t0 + 2 * N * run.dt + 8 * run.beat) return finish(), true;
    // The final note of the scale arrived and most of the scale is in: wrap up shortly after.
    const lastStep = run.steps[N - 1];
    const lastIsFinal = run.liveShift != null && lastStep.notes.some((n) => n.pitch === p[p.length - 1].p - run.liveShift);
    if (lastIsFinal && p.length >= 0.75 * total && silence > Math.max(350, run.dt * 1.2)) return finish(), true;
    return false;
  }
  function stopRun() {
    if (!run) return;
    clearInterval(run.sched);
    cancelAnimationFrame(run.raf);
    run.sched = 0;
  }

  function handleOn(p, v, ts) {
    if (db.settings.sound) noteOn(p, v);
    if (current !== 'play' || !run) return;
    if (run.phase === 'ready') { flashKey(p - (run.liveShift || 0), v); return; }
    // Timers in a hidden page run late: a note played after the take was over must not join it.
    if (checkEnd(ts)) return;
    const note = { p, v, on: ts, off: null };
    run.played.push(note);
    if (!run.kb) run.kb = lastInput || 'teclado';
    run.active.set(p, note);
    if (run.liveShift == null) {
      const first = run.steps[0].notes.map((n) => n.pitch);
      const near = first.reduce((a, b) => (Math.abs(p - b) < Math.abs(p - a) ? b : a));
      run.liveShift = 12 * Math.round((p - near) / 12);
    }
    keyDown(p - run.liveShift, v);
    addLive(v);
  }
  function handleOff(p, ts) {
    if (db.settings.sound && !(run && run.pedal)) noteOff(p);
    if (!run) return;
    keyUp(p - (run.liveShift || 0));
    const note = run.active.get(p);
    if (note) { note.off = ts; run.active.delete(p); }
  }
  function handlePedal(down) {
    if (!run || current !== 'play') return;
    if (down && !run.pedal && run.phase === 'ready') startRun();
    else if (down && run.phase !== 'ready' && run.played.length) run.pedalUsed = true;
    run.pedal = down;
    if (!down && db.settings.sound) for (const m of [...voices.keys()]) if (!run.active.has(m)) noteOff(m);
  }

  function finish() {
    if (!run || run.phase === 'ready' || run.phase === 'done') return;
    stopRun();
    if (run.played.length < 3) {
      run.phase = 'ready';
      $('go').innerHTML = 'Empezar <kbd>Enter</kbd>';
      setBeat(-1);
      $('p-status').textContent = 'Muy pocas notas para medir nada. Otra vez cuando quieras.';
      return;
    }
    run.phase = 'done';
    const res = analyze({
      key: spec.key, names: names(), steps: run.steps, played: run.played,
      dt: run.dt, beat: run.beat, sub: spec.sub, bpm: spec.bpm,
      t0: run.t0, metro: spec.metro, shape: spec.shape, pedal: run.pedalUsed, art: spec.art,
    });
    lastResult = { spec, res };
    db.history.push({
      t: Date.now(), kind: kindOf(spec), key: spec.key, hand: spec.hand, octs: spec.octs, dir: spec.dir, bpm: spec.bpm, sub: spec.sub, metro: spec.metro,
      dyn: spec.dyn, shape: spec.shape, art: spec.art || 'legato', kb: run.kb || '',
      vm: res.vel ? Math.round(res.vel.mean) : null, db: res.vel ? +res.vel.sdDb.toFixed(2) : null,
      n: res.N, ok: res.ok,
      vel: res.vel ? res.vel.score : null, sd: res.vel ? +res.vel.sd.toFixed(2) : null,
      time: res.time ? res.time.score : null, leg: res.leg ? res.leg.score : null, all: res.tooFew ? null : res.score,
    });
    if (db.history.length > HISTORY_MAX) db.history.splice(0, db.history.length - HISTORY_MAX);
    const ladder = spec.ladder ? climb(spec, res) : null;
    save();
    renderResult(spec, res, ladder);
    show('result');
    resultAt = performance.now();
  }

  // Escalera: a clean take moves this scale's tempo up, a poor one down; anything in between stays.
  function climb(sp, res) {
    const s = db.settings;
    const clean = !res.tooFew && res.accuracy >= 0.999 && res.vel.score >= 80 && res.time && res.time.score >= 80 && (!res.leg || res.leg.score >= 70);
    const poor = res.tooFew || res.accuracy < 0.85 || (res.vel && res.vel.score < 55) || (res.time && res.time.score < 55);
    const from = sp.bpm;
    let to = from;
    if (clean) to = Math.min(s.bpmMax, from + LADDER_STEP);
    else if (poor) to = Math.max(s.bpmMin, from - LADDER_STEP);
    db.ladder[ladderKey(sp)] = to;
    let text;
    if (clean) text = to > from ? `Limpia: la próxima vez, ♩=${to}.` : `Limpia, y ya estás en el tope del rango (♩=${to}). Sube el máximo en Ajustes.`;
    else if (poor) text = to < from ? `Ha costado: la próxima vez, más despacio, ♩=${to}.` : `Ha costado, y ya estás en el mínimo (♩=${to}): baja el mínimo en Ajustes o prueba con menos octavas.`;
    else text = `Casi: repite a ♩=${to}. Sube cuando salgan todas las notas y 80 o más en intensidad y ritmo.`;
    return { from, to, text, tone: clean ? 'good' : poor ? 'warn' : 'info' };
  }

  // ---------- play screen bits ----------
  function setBeat(k) {
    const dots = $('beats').children;
    for (let i = 0; i < dots.length; i++) dots[i].dataset.on = String(i === k);
    $('beats').dataset.count = String(run && run.phase === 'count');
  }
  function addLive(v) {
    const live = $('live');
    const bar = document.createElement('i');
    bar.style.height = (6 + 54 * v / 127).toFixed(1) + 'px';
    bar.title = 'velocity ' + v;
    live.appendChild(bar);
    live.scrollLeft = live.scrollWidth;
  }

  const BLACK = new Set([1, 3, 6, 8, 10]);
  const keyEls = new Map();
  function buildPiano(steps) {
    const piano = $('piano');
    piano.textContent = '';
    keyEls.clear();
    const all = steps.flatMap((s) => s.notes.map((n) => n.pitch));
    let lo = Math.min(...all) - 2, hi = Math.max(...all) + 2;
    while (BLACK.has(((lo % 12) + 12) % 12)) lo--;
    while (BLACK.has(((hi % 12) + 12) % 12)) hi++;
    const fingers = { r: new Map(), l: new Map() };
    for (const st of steps) for (const n of st.notes) if (!fingers[n.hand].has(n.pitch)) fingers[n.hand].set(n.pitch, n.finger);
    let whites = 0;
    for (let m = lo; m <= hi; m++) if (!BLACK.has(m % 12)) whites++;
    piano.style.setProperty('--whites', whites);
    let wi = 0;
    for (let m = lo; m <= hi; m++) {
      const black = BLACK.has(m % 12);
      const k = document.createElement('div');
      k.className = 'key ' + (black ? 'black' : 'white');
      if (black) k.style.setProperty('--x', wi);
      else k.style.setProperty('--x', wi++);
      const inScale = fingers.r.has(m) || fingers.l.has(m);
      if (inScale) k.classList.add('in');
      if (m === steps[0].notes[0].pitch || (steps[0].notes[1] && m === steps[0].notes[1].pitch)) k.classList.add('start');
      let html = '';
      if (fingers.r.has(m)) html += `<span class="fg r">${fingers.r.get(m)}</span>`;
      if (fingers.l.has(m)) html += `<span class="fg l">${fingers.l.get(m)}</span>`;
      if (!black && m % 12 === 0) html += `<span class="cname">${spell('C', m, names())}${Math.floor(m / 12) - 1}</span>`;
      k.innerHTML = html;
      k.title = spell(spec.key, m, names()) + (fingers.r.has(m) ? ` · MD ${fingers.r.get(m)}` : '') + (fingers.l.has(m) ? ` · MI ${fingers.l.get(m)}` : '');
      piano.appendChild(k);
      keyEls.set(m, k);
    }
    // On a narrow screen the keyboard scrolls: start with the first note of the scale in view, with
    // a white key and a half of room to its left. Measured on screen, once the play screen is laid out.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const first = piano.querySelector('.start');
      const wrap = piano.parentElement;
      if (!first || wrap.scrollWidth <= wrap.clientWidth) return;
      const kw = piano.getBoundingClientRect().width / whites;
      const dx = first.getBoundingClientRect().left - wrap.getBoundingClientRect().left;
      wrap.scrollLeft = Math.max(0, wrap.scrollLeft + dx - 1.5 * kw);
    }));
    const hands = steps[0].notes.map((n) => n.hand);
    $('finger-legend').innerHTML = (hands.includes('r') ? '<span class="fg r">1</span> dedos de la mano derecha ' : '')
      + (hands.includes('l') ? '<span class="fg l">1</span> dedos de la mano izquierda ' : '')
      + '· el borde marca la nota de salida';
  }
  function keyDown(m, v) {
    const k = keyEls.get(m);
    if (!k) return;
    k.style.setProperty('--vel', (v / 127).toFixed(3));
    k.classList.add('down');
  }
  function keyUp(m) {
    const k = keyEls.get(m);
    if (k) k.classList.remove('down');
  }
  function flashKey(m, v) {
    keyDown(m, v);
    setTimeout(() => keyUp(m), 180);
  }

  // ---------- result ----------
  const SVGNS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, parent) {
    const n = document.createElementNS(SVGNS, tag);
    for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, v);
    if (parent) parent.appendChild(n);
    return n;
  }
  const fmt = (n) => String(Math.round(n));
  const signed = (n) => (n > 0 ? '+' : n < 0 ? '−' : '±') + Math.abs(Math.round(n));

  const dec = (n) => n.toFixed(1).replace('.', ',');
  // Velocity depends on the keyboard and its velocity curve, so the take is compared only with your own
  // earlier takes on the same keyboard, at the same dynamic.
  function compareWithHistory(sp, res) {
    const out = [];
    const kb = (run && run.kb) || '';
    const mine = db.history.slice(0, -1).filter((x) => (x.kb || '') === kb && x.vel != null);
    const same = mine.filter((x) => x.dyn === sp.dyn).slice(-10);
    if (same.length >= 3) {
      const scores = same.map((x) => x.vel).sort((a, b) => a - b);
      const med = scores[scores.length >> 1];
      const d = res.vel.score - med;
      out.push({ area: 'you', tone: d >= 0 ? 'good' : 'info',
        text: `Tu intensidad habitual en ${sp.dyn || 'esta dinámica'} con este teclado (mediana de ${same.length} tomas) es ${med}; hoy ${res.vel.score} (${signed(d)}).` });
    } else {
      out.push({ area: 'you', tone: 'info',
        text: `Cada teclado responde distinto a la misma pulsación. Tras 3 tomas en ${sp.dyn || 'esta dinámica'} con ${kb || 'este teclado'}, te comparo con tu propia media.` });
    }
    // The dynamic asked for: compare today's average level with your usual level at the other dynamics.
    if (sp.dyn) {
      const lvl = (dyn) => {
        const v = mine.filter((x) => x.dyn === dyn && x.vm != null).slice(-10).map((x) => x.vm).sort((a, b) => a - b);
        return v.length >= 2 ? v[v.length >> 1] : null;
      };
      const me = DYN_ORDER.indexOf(sp.dyn);
      for (const other of DYN_ORDER) {
        if (other === sp.dyn) continue;
        const o = lvl(other);
        if (o == null) continue;
        const softer = DYN_ORDER.indexOf(other) < me;
        if (softer ? res.vel.mean <= o + 2 : res.vel.mean >= o - 2) {
          out.push({ area: 'vel', tone: 'warn', kind: 'vel-dyn', rank: 3,
            text: `Este ${sp.dyn} (media ${fmt(res.vel.mean)}) suena como tu ${other} habitual (${o}). ${softer ? 'Tócalo más fuerte' : 'Tócalo más suave'} para que se distingan.`,
            tip: `Antes de la cuenta, toca unas cuantas veces la primera nota en ${sp.dyn} y escúchala; luego toca la escala entera a ese nivel. Alterna una escala en ${sp.dyn} y otra en ${other} para notar la diferencia.` });
        }
      }
    }
    return out;
  }

  // What to work on first: the area losing the most points of the global score, and in it the most
  // specific warning (a cause such as the thumb beats the summary "uneven").
  function pickFocus(res, all) {
    const warns = all.filter((f) => f.tone === 'warn');
    if (!warns.length) return null;
    const w = res.weights || { vel: 0.5, time: 0.3, leg: 0.2 };
    const loss = {
      notes: 100 * (1 - Math.pow(res.accuracy, 3)),
      vel: res.vel ? (100 - res.vel.score) * w.vel : 0,
      time: res.time ? (100 - res.time.score) * w.time : 0,
      leg: res.leg ? (100 - res.leg.score) * w.leg : 0,
    };
    // A level that sounds like another dynamic isn't in the score but is worth saying first if nothing else is wrong.
    const areaLoss = (f) => (loss[f.area] || 0) + (f.kind === 'vel-dyn' ? 4 : 0);
    return warns.reduce((best, f) => {
      const d = areaLoss(f) - areaLoss(best);
      if (Math.abs(d) > 0.5) return d > 0 ? f : best;
      return (f.rank || 1) > (best.rank || 1) ? f : best;
    });
  }

  const AREA = { notes: 'Notas', vel: 'Intensidad', time: 'Ritmo', leg: 'Articulación', you: 'Tu historial', ladder: 'Escalera' };
  function findingItem(f) {
    const li = document.createElement('li');
    li.className = f.tone;
    li.innerHTML = `<span class="mark" aria-hidden="true">${f.tone === 'good' ? '✓' : f.tone === 'info' ? '·' : '!'}</span><b>${AREA[f.area]}</b> <span></span>`;
    li.lastChild.textContent = f.text;
    if (f.tip && f.tone === 'warn') {
      const t = document.createElement('small');
      t.className = 'f-tip';
      t.textContent = 'Ejercicio: ' + f.tip;
      li.lastChild.appendChild(t);
    }
    return li;
  }

  function renderResult(sp, res, ladder) {
    $('r-eyebrow').textContent = `${describeSpec(sp)} · ♩=${sp.bpm} ${subText(sp.sub)}${sp.dyn ? ' · ' + sp.dyn : ''}`;
    $('r-title').textContent = scaleTitle(sp);
    const setScore = (id, v, sub) => {
      $(id).textContent = v == null ? '–' : v;
      $(id).classList.remove('hi', 'mid', 'lo', 'none');
      $(id).classList.add(band(v));
      $(id + '-sub').textContent = sub || '';
    };
    const art = res.art || 'legato';
    $('r-leg-label').textContent = art === 'legato' ? 'Legato' : ARTS[art][0].toUpperCase() + ARTS[art].slice(1);
    if (res.vel) setScore('r-vel', res.vel.score, `±${dec(res.vel.sd)} velocity (≈${dec(res.vel.sdDb)} dB) · media ${fmt(res.vel.mean)}`);
    else setScore('r-vel', null, 'pocas notas bien para medirla');
    setScore('r-time', res.time ? res.time.score : null, res.time ? `±${fmt(res.time.sd)} ms entre notas (${fmt(res.time.ioiPct)} %) · ♩≈${fmt(res.time.bpm)}` : '');
    setScore('r-leg', res.leg ? res.leg.score : null, res.leg
      ? (art === 'legato' ? `solape ${signed(res.leg.mean)} % ±${fmt(res.leg.sd)} % del intervalo` : `cada nota dura el ${fmt(res.leg.held)} % ±${fmt(res.leg.sd)} % de su valor`)
      : (res.vel ? 'faltan note-off' : ''));
    $('r-notes').textContent = `${res.ok}/${res.N}`;
    $('r-notes').className = res.accuracy >= 0.95 ? 'hi' : res.accuracy >= 0.8 ? 'mid' : 'lo';
    const pl = (n, one, many) => `${n} ${n === 1 ? one : many}`;
    $('r-notes-sub').textContent = [res.wrong && pl(res.wrong, 'falsa', 'falsas'), res.missed && pl(res.missed, 'falta', 'faltan'), res.extra && `${res.extra} de más`].filter(Boolean).join(' · ');
    const w = res.weights || { vel: 0.5, time: 0.3, leg: 0.2 };
    const pc = (x) => Math.round(x * 100);
    setScore('r-all', res.tooFew ? null : res.score,
      `${pc(w.vel)} % intensidad, ${pc(w.time)} % ritmo, ${pc(w.leg)} % ${art === 'legato' ? 'legato' : 'articulación'}, × (notas bien)³${w.time > 0.3 ? ' · a esta velocidad el ritmo pesa más' : ''}`);

    const lad = $('r-ladder');
    lad.hidden = !ladder;
    if (ladder) {
      lad.className = 'ladder-line ' + ladder.tone;
      lad.innerHTML = '<b>Escalera</b> <span></span>';
      lad.lastChild.textContent = ladder.text;
    }

    const all = (res.vel ? compareWithHistory(sp, res) : []).concat(res.findings);
    if (res.tooFew) all.push({ area: 'notes', tone: 'warn', kind: 'few', rank: 3, text: 'Han salido muy pocas notas de la escala para medir nada. ¿Era la escala que pedía?' });
    const focus = pickFocus(res, all);
    const box = $('r-focus');
    box.textContent = '';
    const head = document.createElement('p');
    head.className = 'focus-eyebrow';
    head.textContent = focus ? `Trabaja esto ahora · ${AREA[focus.area]}` : 'Trabaja esto ahora';
    const text = document.createElement('p');
    text.className = 'focus-text';
    text.textContent = focus ? focus.text : 'Nada que corregir en esta toma. Para seguir: sube el tempo, prueba otra dinámica o la forma con crescendo.';
    box.append(head, text);
    if (focus && focus.tip) {
      const t = document.createElement('p');
      t.className = 'focus-tip';
      t.textContent = focus.tip;
      box.appendChild(t);
    }
    box.className = 'focus ' + (focus ? 'warn' : 'good');

    const rest = all.filter((f) => f !== focus);
    const ul = $('r-findings');
    ul.textContent = '';
    for (const f of rest) ul.appendChild(findingItem(f));
    const nw = rest.filter((f) => f.tone === 'warn').length;
    $('r-more-sum').textContent = `Todo el detalle: ${rest.length} ${rest.length === 1 ? 'observación' : 'observaciones'}${nw ? `, ${nw} ${nw === 1 ? 'aviso más' : 'avisos más'}` : ''}`;
    $('r-more').hidden = !rest.length;
    chartVel(sp, res);
    chartTime(sp, res);
    chartLeg(sp, res);
    renderTable(sp, res);
  }

  // Shared x layout: one column per step of the scale.
  function layout(nSteps) {
    const col = nSteps > 40 ? 20 : 26;
    const L = 44, R = 12;
    return { col, L, R, W: L + R + col * nSteps, x: (s) => L + col * (s + 0.5) };
  }
  function xLabels(svg, sp, res, lay, y, withFingers) {
    const steps = lastSteps();
    for (const st of steps) {
      const n = st.notes[st.notes.length - 1];
      const t = el('text', { x: lay.x(st.s), y, class: 'ax-lab', 'text-anchor': 'middle' }, svg);
      t.textContent = spell(sp.key, n.pitch, names());
      if (withFingers) {
        let ty = y + 13;
        for (const nn of st.notes) {
          const f = el('text', { x: lay.x(st.s), y: ty, class: 'fing ' + nn.hand + (nn.finger === 1 ? ' thumb' : ''), 'text-anchor': 'middle' }, svg);
          f.textContent = nn.finger;
          ty += 12;
        }
      }
    }
  }
  const lastSteps = () => (run && run.steps) || [];
  function hitCols(svg, lay, top, h, tipFor) {
    for (const st of lastSteps()) {
      const r = el('rect', { x: lay.x(st.s) - lay.col / 2, y: top, width: lay.col, height: h, class: 'hit' }, svg);
      r.addEventListener('pointerenter', (e) => showTip(e, tipFor(st.s)));
      r.addEventListener('pointermove', moveTip);
      r.addEventListener('pointerleave', hideTip);
      r.addEventListener('click', (e) => showTip(e, tipFor(st.s)));
    }
  }
  function gridY(svg, lay, y, vals, fmtv) {
    for (const v of vals) {
      el('line', { x1: lay.L, x2: lay.W - lay.R, y1: y(v), y2: y(v), class: v === 0 && fmtv ? 'zero' : 'grid' }, svg);
      const t = el('text', { x: lay.L - 6, y: y(v) + 4, class: 'ax-lab', 'text-anchor': 'end' }, svg);
      t.textContent = fmtv ? fmtv(v) : v;
    }
  }
  const handName = (h) => (h === 'l' ? 'MI' : 'MD');

  function chartVel(sp, res) {
    const svg = $('c-vel');
    svg.textContent = '';
    const steps = lastSteps();
    const lay = layout(steps.length);
    const nh = res.nh;
    const H = 230 + 12 * nh, top = 14, plotH = 170;
    svg.setAttribute('viewBox', `0 0 ${lay.W} ${H}`);
    svg.setAttribute('width', lay.W);
    svg.setAttribute('height', H);
    const ok = res.exp.filter((e) => e.st === 'ok');
    const vs = res.exp.filter((e) => e.v != null).map((e) => e.v);
    let lo = vs.length ? Math.min(...vs) : 40, hi = vs.length ? Math.max(...vs) : 100;
    lo = Math.max(0, Math.floor((lo - 8) / 10) * 10);
    hi = Math.min(127, Math.ceil((hi + 8) / 10) * 10);
    if (hi - lo < 30) { const mid = (hi + lo) / 2; lo = Math.max(0, Math.round(mid - 15)); hi = Math.min(127, lo + 30); }
    const y = (v) => top + plotH * (1 - (v - lo) / (hi - lo));
    const ticks = [];
    const stepT = hi - lo > 60 ? 20 : 10;
    for (let v = Math.ceil(lo / stepT) * stepT; v <= hi; v += stepT) ticks.push(v);
    gridY(svg, lay, y, ticks);
    $('c-vel-note').textContent = res.vel
      ? `Cada punto es una nota (velocity 0–127). La franja marca la intensidad típica de cada mano ± su desviación; cuanto más estrecha y más dentro caen los puntos, más pareja. Los números de abajo son los dedos; el pulgar va en negrita.${res.wrong ? ' × es una nota falsa' : ''}${res.wrong && res.extra ? ';' : res.wrong ? '.' : ''}${res.extra ? ' + es una nota de más, entre las dos en que cayó.' : ''}`
      : 'Sin notas suficientes para dibujar la intensidad.';
    if (res.vel) {
      for (const h of Object.keys(res.vel.byHand)) {
        const bh = res.vel.byHand[h];
        if (bh.n < 2) continue;
        el('rect', { x: lay.L, width: lay.W - lay.L - lay.R, y: y(Math.min(hi, bh.mean + bh.sd)), height: Math.max(1, y(Math.max(lo, bh.mean - bh.sd)) - y(Math.min(hi, bh.mean + bh.sd))), class: 'band ' + h }, svg);
        el('line', { x1: lay.L, x2: lay.W - lay.R, y1: y(bh.mean), y2: y(bh.mean), class: 'mean ' + h }, svg);
      }
    }
    // Top of the scale: a faint divider between going up and coming down.
    const turn = steps.find((st) => st.dir === 'down');
    if (turn) el('line', { x1: lay.x(turn.s) - lay.col / 2, x2: lay.x(turn.s) - lay.col / 2, y1: top, y2: top + plotH, class: 'turn' }, svg);
    for (const h of nh > 1 ? ['l', 'r'] : [res.exp[0].hand]) {
      const pts = ok.filter((e) => e.hand === h);
      let d = '';
      let prevS = null;
      for (const e of pts) {
        d += (prevS != null && e.s === prevS + 1 ? 'L' : 'M') + lay.x(e.s).toFixed(1) + ' ' + y(e.v).toFixed(1);
        prevS = e.s;
      }
      if (d) el('path', { d, class: 'series ' + h }, svg);
      for (const e of pts) el('circle', { cx: lay.x(e.s), cy: y(e.v), r: e.finger === 1 ? 5 : 4, class: 'dot ' + h + (e.finger === 1 ? ' thumb' : '') }, svg);
    }
    for (const e of res.exp.filter((x) => x.st === 'wrong')) {
      const cx = lay.x(e.s), cy = y(e.v);
      el('path', { d: `M${cx - 4} ${cy - 4}L${cx + 4} ${cy + 4}M${cx + 4} ${cy - 4}L${cx - 4} ${cy + 4}`, class: 'wrong' }, svg);
    }
    for (const e of res.exp.filter((x) => x.st === 'missed')) {
      el('text', { x: lay.x(e.s), y: top + plotH - 4, class: 'missed', 'text-anchor': 'middle' }, svg).textContent = '–';
    }
    // Extra notes: a + between the step played before them and the next one.
    for (const x of res.extras || []) {
      const cx = lay.x(x.after + 0.5), cy = y(clamp(x.v, lo, hi));
      el('path', { d: `M${cx - 4} ${cy}L${cx + 4} ${cy}M${cx} ${cy - 4}L${cx} ${cy + 4}`, class: 'extra' }, svg);
    }
    xLabels(svg, sp, res, lay, top + plotH + 18, true);
    if (nh > 1 && res.vel) {
      for (const h of ['l', 'r']) {
        const last = ok.filter((e) => e.hand === h).pop();
        if (!last) continue;
        const t = el('text', { x: lay.W - lay.R, y: y(res.vel.byHand[h].mean) - 5, class: 'direct', 'text-anchor': 'end' }, svg);
        t.textContent = handName(h);
      }
    }
    hitCols(svg, lay, top, plotH + 20, (s) => res.exp.filter((e) => e.s === s).map((e) => {
      const nm = spell(sp.key, e.pitch, names());
      const who = nh > 1 ? handName(e.hand) + ' · ' : '';
      if (e.st === 'missed') return `${who}${nm} (dedo ${e.finger}): no llegó`;
      if (e.st === 'wrong') return `${who}${spell(sp.key, e.played, names())} en vez de ${nm} · velocity ${e.v}`;
      return `${who}${nm} ${e.dir === 'up' ? '↑' : '↓'} · dedo ${e.finger} · velocity ${e.v} (${signed(e.r)} sobre la media)`;
    }).join('\n'));
  }

  function chartTime(sp, res) {
    const block = $('block-time');
    const svg = $('c-time');
    svg.textContent = '';
    if (!res.time) { block.hidden = true; return; }
    block.hidden = false;
    const tim = res.time;
    const band = tim.band || tim.ref / Math.SQRT2;
    const bandText = `La franja (±${fmt(band)} ms) es lo que se aparta del pulso un pianista profesional a este tempo; equivale a los ±${fmt(tim.ref)} ms de variación entre notas que se citan arriba.`;
    $('c-time-title').textContent = tim.grid ? 'Ritmo: cada nota contra el clic' : 'Ritmo: cada nota contra un pulso regular';
    $('c-time-note').textContent = tim.grid
      ? `Arriba, la nota llegó tarde respecto a su sitio en el clic; abajo, antes (ms). La nota de ritmo no mira esta distancia sino lo regular que es el intervalo entre notas: una fila de puntos paralela a la línea del 0 está bien aunque vaya por delante. ${bandText}`
      : `${tim.subPlayed ? 'Como la figura no era la pedida, se compara' : 'Sin clic se compara'} con la recta que mejor encaja con lo que tocaste (♩≈${fmt(tim.bpm)}). Arriba, tarde; abajo, antes (ms). ${bandText}`;
    const steps = lastSteps();
    const lay = layout(steps.length);
    const H = 170, top = 12, plotH = 126;
    svg.setAttribute('viewBox', `0 0 ${lay.W} ${H}`);
    svg.setAttribute('width', lay.W);
    svg.setAttribute('height', H);
    const maxAbs = Math.max(40, band * 2, ...tim.devs.map((d) => Math.abs(d.dev)));
    const lim = Math.ceil(maxAbs / 20) * 20;
    const y = (v) => top + plotH / 2 - (plotH / 2) * (v / lim);
    el('rect', { x: lay.L, width: lay.W - lay.L - lay.R, y: y(band), height: y(-band) - y(band), class: 'band neutral' }, svg);
    gridY(svg, lay, y, [-lim, -lim / 2, 0, lim / 2, lim], (v) => (v > 0 ? '+' : '') + v);
    for (const d of tim.devs) {
      const x = lay.x(d.s);
      el('line', { x1: x, x2: x, y1: y(0), y2: y(d.dev), class: 'stem' }, svg);
      el('circle', { cx: x, cy: y(d.dev), r: 4, class: 'dot t' }, svg);
    }
    xLabels(svg, sp, res, lay, top + plotH + 18, false);
    const byS = new Map(tim.devs.map((d) => [d.s, d.dev]));
    hitCols(svg, lay, top, plotH, (s) => {
      const st = steps[s];
      const nm = spell(sp.key, st.notes[st.notes.length - 1].pitch, names());
      if (!byS.has(s)) return `${nm}: sin nota correcta`;
      const v = byS.get(s);
      return `${nm}: ${Math.abs(v) < 1 ? 'en su sitio' : `${fmt(Math.abs(v))} ms ${v > 0 ? 'tarde' : 'antes'}`}`;
    });
  }

  function chartLeg(sp, res) {
    const block = $('block-leg');
    const svg = $('c-leg');
    svg.textContent = '';
    if (!res.leg) { block.hidden = true; return; }
    block.hidden = false;
    const art = res.leg.art || 'legato';
    $('c-leg-title').textContent = art === 'legato' ? 'Legato entre una nota y la siguiente' : `Articulación (${ARTS[art]}) entre una nota y la siguiente`;
    $('c-leg-note').textContent = 'Hacia arriba, la nota sigue pulsada después de tocar la siguiente; hacia abajo, silencio entre las dos. En % del intervalo entre notas, para que tempos distintos se puedan comparar.'
      + (art === 'nonlegato' ? ' En non legato lo bueno es un silencio corto e igual: barras algo por debajo de 0, todas a la misma altura.' : art === 'staccato' ? ' En staccato cada nota dura la mitad o menos: barras por debajo de −50 %, todas a la misma altura.' : '');
    const steps = lastSteps();
    const lay = layout(steps.length);
    const H = 170, top = 12, plotH = 126;
    svg.setAttribute('viewBox', `0 0 ${lay.W} ${H}`);
    svg.setAttribute('width', lay.W);
    svg.setAttribute('height', H);
    const maxAbs = Math.max(20, ...res.leg.trans.map((t) => Math.abs(t.pct)));
    const lim = Math.ceil(maxAbs / 10) * 10;
    const y = (v) => top + plotH / 2 - (plotH / 2) * (v / lim);
    gridY(svg, lay, y, [-lim, -lim / 2, 0, lim / 2, lim], (v) => (v > 0 ? '+' : '') + v + '%');
    const nh = res.nh;
    const bw = Math.max(4, (lay.col - 8) / nh);
    for (const t of res.leg.trans) {
      // Bar sits between the two notes it joins.
      const cx = lay.x(t.s) + lay.col / 2 + (nh > 1 ? (t.hand === 'l' ? -bw / 2 - 1 : bw / 2 + 1) : 0);
      const y0 = y(0), y1 = y(t.pct);
      const h = Math.max(1.5, Math.abs(y1 - y0));
      el('rect', { x: cx - bw / 2, y: Math.min(y0, y1), width: bw, height: h, rx: 2, class: 'bar ' + t.hand }, svg);
    }
    xLabels(svg, sp, res, lay, top + plotH + 18, false);
    const byS = new Map();
    for (const t of res.leg.trans) {
      if (!byS.has(t.s)) byS.set(t.s, []);
      byS.get(t.s).push(t);
    }
    hitCols(svg, lay, top, plotH, (s) => {
      const list = byS.get(s);
      if (!list) return 'Sin datos de legato aquí';
      return list.map((t) => {
        const who = nh > 1 ? handName(t.hand) + ' · ' : '';
        const a = spell(sp.key, t.a.pitch, names()), b = spell(sp.key, t.b.pitch, names());
        return `${who}${a} → ${b}: ${t.ov >= 0 ? `${fmt(t.ov)} ms de solape` : `${fmt(-t.ov)} ms de silencio`} (${signed(t.pct)} % del intervalo)`;
      }).join('\n');
    });
  }

  function renderTable(sp, res) {
    const tb = $('r-table');
    const nh = res.nh;
    const devs = res.time ? new Map(res.time.devs.map((d) => [d.s, d.dev])) : new Map();
    const legs = new Map();
    if (res.leg) for (const t of res.leg.trans) legs.set(t.hand + t.s, t.pct);
    let html = `<thead><tr><th>#</th>${nh > 1 ? '<th>Mano</th>' : ''}<th>Nota</th><th>Dedo</th><th>Velocity</th><th>Ritmo (ms)</th><th>${(res.art || 'legato') === 'legato' ? 'Legato' : 'Articulación'} (% intervalo)</th></tr></thead><tbody>`;
    const extraRows = (after) => (res.extras || []).filter((x) => x.after === after).map((x) =>
      `<tr class="extra"><td></td>${nh > 1 ? '<td></td>' : ''}<td>${spell(sp.key, x.q, names())} (de más)</td><td></td><td>${x.v}</td><td></td><td></td></tr>`).join('');
    html += extraRows(-1);
    for (const e of res.exp) {
      const nm = spell(sp.key, e.pitch, names());
      const note = e.st === 'ok' ? nm : e.st === 'wrong' ? `${spell(sp.key, e.played, names())} (era ${nm})` : `${nm} (faltó)`;
      const dv = devs.has(e.s) && e.st === 'ok' ? signed(devs.get(e.s)) : '';
      const lg = legs.has(e.hand + e.s) ? signed(legs.get(e.hand + e.s)) : '';
      html += `<tr class="${e.st}"><td>${e.s + 1}</td>${nh > 1 ? `<td>${handName(e.hand)}</td>` : ''}<td>${note} ${e.dir === 'up' ? '↑' : '↓'}</td><td>${e.finger}</td><td>${e.v == null ? '' : e.v}</td><td>${dv}</td><td>${lg}</td></tr>`;
      // Extras go after the last note of their step.
      const lastOfStep = res.exp.filter((x) => x.s === e.s).pop() === e;
      if (lastOfStep) html += extraRows(e.s);
    }
    tb.innerHTML = html + '</tbody>';
  }

  // ---------- tooltip ----------
  const tip = $('tip');
  function showTip(e, text) {
    tip.textContent = text;
    tip.hidden = false;
    moveTip(e);
  }
  function moveTip(e) {
    const pad = 14;
    const w = tip.offsetWidth, h = tip.offsetHeight;
    let x = e.clientX + pad, y = e.clientY + pad;
    if (x + w > window.innerWidth - 8) x = e.clientX - w - pad;
    if (y + h > window.innerHeight - 8) y = e.clientY - h - pad;
    tip.style.left = Math.max(8, x) + 'px';
    tip.style.top = Math.max(8, y) + 'px';
  }
  function hideTip() { tip.hidden = true; }
  window.addEventListener('scroll', hideTip, { passive: true });

  // ---------- navigation ----------
  function toMenu() {
    stopRun();
    run = null;
    hideTip();
    syncForm();
    renderMidiLine();
    show('menu');
  }
  function cancelTake() {
    stopRun();
    run.phase = 'ready';
    run.played = [];
    $('go').innerHTML = 'Empezar <kbd>Enter</kbd>';
    $('live').textContent = '';
    setBeat(-1);
    renderMidiLine();
  }
  $('start').addEventListener('click', () => { initMidi(); audio(); prepare(newSpec()); });
  $('go').addEventListener('click', () => {
    if (!run) return;
    if (run.phase === 'ready') startRun();
    else finish();
  });
  $('skip').addEventListener('click', () => prepare(newSpec(spec && spec.key)));
  $('to-menu-play').addEventListener('click', toMenu);
  $('next').addEventListener('click', () => prepare(newSpec(spec && spec.key)));
  $('repeat').addEventListener('click', () => prepare(spec.ladder ? { ...spec, bpm: ladderBpm(spec) } : spec));
  $('to-menu').addEventListener('click', toMenu);

  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' && e.target.type === 'number') return;
    if (current === 'menu' && e.key === 'Enter' && tag !== 'button') {
      e.preventDefault();
      $('start').click();
    } else if (current === 'play') {
      if ((e.key === 'Enter' || e.key === ' ') && tag !== 'button') {
        e.preventDefault();
        $('go').click();
      } else if (e.key === 'Escape') {
        if (run && run.phase !== 'ready') cancelTake();
        else toMenu();
      }
    } else if (current === 'result') {
      if (e.key === 'Enter' && tag !== 'button') { e.preventDefault(); $('next').click(); }
      else if (e.key === 'r' || e.key === 'R') $('repeat').click();
      else if (e.key === 'Escape') toMenu();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && run && run.phase !== 'ready' && run.phase !== 'done') cancelTake();
  });

  syncForm();
  initMidi();
  renderMidiLine();
});
