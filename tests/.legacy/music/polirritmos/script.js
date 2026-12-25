KV.ready.then(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const HAND = { R: 'derecha', L: 'izquierda', F: 'pie' };
  const SHORT = { R: 'der', L: 'izq', F: 'pie' };
  const LANES = ['R', 'L', 'F'];
  const signed = (ms) => Math.abs(Math.round(ms)) + ' ms ' + (ms < 0 ? 'antes' : 'tarde');

  // ---------- storage ----------
  const KEY = 'polirritmos-v1';
  const LAT_KEY = 'polirritmos-lat'; // per device: depends on its headphones and screen
  const DEFAULTS = { tone: 'perc', echo: true, pan: true, sub: false, vol: 80, split: 60 };
  const BPM_MAX = 520;
  const db = load();

  function load() {
    let raw = null;
    try { raw = JSON.parse(KV.getItem(KEY)); } catch (e) { /* start clean */ }
    raw = raw && typeof raw === 'object' ? raw : {};
    const items = {};
    Object.entries(raw.items || {}).forEach(([id, it]) => {
      if (!PR.parse(id) || !it || typeof it !== 'object') return;
      const c = Object.assign({}, it, { st: {} });
      Object.entries(it.st || {}).forEach(([s, v]) => { if (Number.isFinite(v)) c.st[s] = v; });
      ['box', 'due', 'top', 'rev', 'days'].forEach((k) => { if (!Number.isFinite(c[k])) c[k] = 0; });
      if (!(c.bpm >= 20 && c.bpm <= BPM_MAX)) delete c.bpm;
      items[id] = c;
    });
    const settings = Object.assign({}, DEFAULTS, raw.settings);
    ['vol', 'split'].forEach((k) => { if (!Number.isFinite(settings[k])) settings[k] = DEFAULTS[k]; });
    const ear = {};
    Object.entries(raw.ear || {}).forEach(([k, v]) => { if (Array.isArray(v) && v.every(Number.isFinite)) ear[k] = v; });
    return { settings, items, log: (Array.isArray(raw.log) ? raw.log : []).filter((l) => l && l.d), ear };
  }
  function save() {
    db.log = db.log.slice(-300);
    try { KV.setItem(KEY, JSON.stringify(db)); } catch (e) { /* ignore */ }
  }
  let lat = { key: 0, touch: 0, midi: 0 };
  try { Object.assign(lat, JSON.parse(KV.getItem(LAT_KEY)) || {}); } catch (e) { /* ignore */ }
  const saveLat = () => { try { KV.setItem(LAT_KEY, JSON.stringify(lat)); } catch (e) { /* ignore */ } };

  // ---------- what there is to learn ----------
  const INFO = {};
  const ORDER = [];
  ROUTE.forEach((f) => f.items.forEach((it) => { INFO[it.id] = it; ORDER.push(it.id); }));
  const nameOf = (id) => (INFO[id] ? INFO[id].name : labelOf(id));
  function labelOf(id) {
    const own = LAB_TRY.find((t) => t[0] === id);
    if (own) return own[1];
    const p = PR.parse(id);
    if (p.kind === 'group') return p.R.join('+') + ' contra ' + p.L.join('+') + (p.rot ? ', desde ' + (p.rot + 1) : '');
    return p.a + ':' + p.b + (p.c ? ':' + p.c : '') + (p.off ? ' +' + p.off : '');
  }
  // Big label: the ratio, or the name for grouped patterns (their id is long).
  const bigOf = (id) => (id[0] === 'g' ? nameOf(id) : labelOf(id));

  const STEPS = {
    comp: { name: 'El ritmo entero', desc: 'Con un solo dedo, tocas seguidos todos los golpes de las dos manos.' },
    izq: { name: 'Solo la izquierda', desc: 'La app lleva la derecha. Tú pones la izquierda encima.' },
    der: { name: 'Solo la derecha', desc: 'La app lleva la izquierda. Tú pones la derecha encima.' },
    dos: { name: 'Dos manos con guía', desc: 'Tocas las dos y la app suena por debajo.' },
    entra: { name: 'Entrar y salir', desc: 'Dos vueltas tocando solo el pulso, dos con las dos manos, y otra vez.' },
    cambio: { name: 'Cambiar en marcha', desc: 'Dos vueltas con las manos iguales, dos de polirritmo, y otra vez. Así aparece en las partituras.' },
    solo: { name: 'Sin red', desc: 'Dos vueltas con guía, y después silencio: sigues tú.' },
    inv: { name: 'Manos cambiadas', desc: 'La izquierda toca lo de la derecha, y al revés. A las tres vueltas se va la guía.' },
    solo3: { name: 'Las manos sin red', desc: 'Dos vueltas con guía. Después la app solo lleva el pie y las manos son cosa tuya.' },
    pie: { name: 'Solo el pie', desc: 'La app lleva las manos. El pie es la barra espaciadora, el pedal o el botón ancho de abajo.' },
    pieiz: { name: 'Pie e izquierda', desc: 'La app lleva la derecha.' },
    pieder: { name: 'Pie y derecha', desc: 'La app lleva la izquierda.' },
    tres: { name: 'Las tres voces', desc: 'Las dos manos y el pie, con la app sonando por debajo.' },
  };
  // Changing from equal hands to the polyrhythm only makes sense when the left is a plain pulse
  // that the right can copy.
  const hasChange = (p) => p.kind === 'ratio' && !p.off && p.b > 1;
  const stepsFor = (p) => {
    if (p.lanes.F) return ['izq', 'der', 'dos', 'solo3', 'pie', 'pieiz', 'pieder', 'tres'];
    const go = hasChange(p) ? 'cambio' : 'entra';
    return INFO[p.id] && INFO[p.id].mirror ? ['der', 'dos', go, 'solo'] : ['comp', 'izq', 'der', 'dos', go, 'solo', 'inv'];
  };
  // Steps with the guide gone: the ones reviews use and the ones that raise the tempo.
  const HARD = ['solo', 'solo3', 'inv', 'tres'];
  const itemOf = (id) => db.items[id] || { st: {}, box: 0, due: 0 };
  const passed = (it, s) => (it.st[s] || 0) >= PR.PASS;
  // Seen: every exercise passed once. Learned: also played without the guide on two different days.
  const learned = (id) => stepsFor(PR.parse(id)).every((s) => passed(itemOf(id), s));
  const solid = (id) => learned(id) && (itemOf(id).days || 0) >= 2;
  const bpmOf = (id) => itemOf(id).bpm || PR.parse(id).bpm0;
  const DAYS = [1, 2, 4, 8, 16, 35];
  const dayStart = (plus) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + (plus || 0)); return d.getTime(); };
  const reviewStep = (id) => { const s = stepsFor(PR.parse(id)).filter((x) => HARD.includes(x)); return s[(itemOf(id).rev || 0) % s.length]; };
  const NEW_PER_DAY = 2;

  // What to do now. Reviews that are due alternate with the new one, so neither eats the session;
  // after two new ones in a day, the rest of the time goes to raising tempos. `at` is the one just
  // played: if it isn't finished, it counts as the new one.
  function nextTask(at) {
    const now = Date.now(), last = db.log[db.log.length - 1];
    const due = Object.keys(db.items).filter((id) => learned(id) && db.items[id].due <= now && id !== at)
      .sort((a, b) => db.items[a].due - db.items[b].due)[0];
    const cur = at && !learned(at) ? at : ORDER.find((id) => !learned(id));
    const fresh = Object.values(db.items).filter((it) => it.done >= dayStart()).length;
    // Six misses in a row on the same rhythm: leave it for a while if there is something else.
    const run = db.log.slice(-6), stuck = run.length === 6 && run.every((l) => !l.ok && l.id === cur);
    const others = Object.keys(db.items).some((id) => learned(id) && id !== cur);
    const open = cur && !(stuck && others) && (fresh < NEW_PER_DAY || Object.keys(itemOf(cur).st).length > 0);
    if (due && !(open && last && last.r)) return { id: due, step: reviewStep(due), why: 'Toca repasarlo' };
    if (open) {
      const step = stepsFor(PR.parse(cur)).find((s) => !passed(itemOf(cur), s));
      return Object.keys(itemOf(cur).st).length || cur === at ? { id: cur, step, why: 'Sigues con este' } : { id: cur, step: null, why: 'Nuevo en la ruta' };
    }
    const far = (id) => (itemOf(id).top || 0) / PR.parse(id).goal;
    const low = Object.keys(db.items).filter((id) => learned(id) && id !== at).sort((a, b) => far(a) - far(b))[0] || ORDER[0];
    return { id: low, step: reviewStep(low), rest: !stuck, why: stuck ? 'Descansa del otro y sube el tempo de este' : 'Por hoy está hecho. Si quieres más, sube el tempo de este' };
  }

  // ---------- audio ----------
  let ctx = null, out = null, noise = null;
  function audio() {
    if (!ctx) {
      // iPhones mute web sound with the ringer switch unless the page says it plays media.
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* not there */ }
      ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      let ran = false;
      ctx.onstatechange = () => {
        if (ctx.state === 'running') { ran = true; return; }
        // A call or Siri took the sound: the take can't be measured any more.
        if (ran && screen === 'play' && take && take.state === 'on') { openPlay(take.id, take.step); say('Se ha cortado el sonido y la toma se ha parado. Empieza otra vez.'); }
      };
      const comp = ctx.createDynamicsCompressor();
      out = ctx.createGain();
      out.connect(comp).connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    out.gain.value = db.settings.vol / 80;
    if (ctx.state !== 'running') ctx.resume();
    return ctx;
  }
  // One hit. Each hand keeps its own sound: right high and dry, left low and round.
  const live = new Set();
  function voice(lane, t, vol, accent) {
    const c = ctx;
    t = Math.max(t, c.currentTime);
    const g = c.createGain(), pan = c.createStereoPanner ? c.createStereoPanner() : null;
    if (pan) { pan.pan.value = db.settings.pan ? { R: 0.6, L: -0.6 }[lane] || 0 : 0; g.connect(pan).connect(out); } else g.connect(out);
    let src, len;
    if (lane === 'S') {
      src = c.createBufferSource(); src.buffer = noise;
      const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000;
      src.connect(f).connect(g); len = 0.03; vol *= 0.25;
    } else {
      src = c.createOscillator(); src.connect(g);
      if (db.settings.tone === 'notes') {
        src.type = 'triangle';
        src.frequency.value = { R: 659.26, L: 261.63, F: 130.81, C: 440 }[lane]; len = 0.28;
      } else {
        const f = { R: 1150, L: 260, F: 95, C: 700 }[lane] * (accent ? 1.25 : 1); // louder alone isn't heard: also higher
        src.type = lane === 'R' ? 'triangle' : 'sine';
        src.frequency.setValueAtTime(f * 1.5, t);
        src.frequency.exponentialRampToValueAtTime(f, t + 0.02);
        len = { R: 0.07, L: 0.16, F: 0.22, C: 0.08 }[lane];
      }
      vol *= { R: 0.5, L: 0.75, F: 0.95, C: 0.6 }[lane] * (accent ? 1.5 : 0.8);
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.start(t); src.stop(t + len + 0.02);
    const node = { g, src, t };
    live.add(node);
    src.onended = () => live.delete(node);
  }
  function hush(from) {
    live.forEach((n) => { if (n.t >= (from || ctx.currentTime)) { try { n.src.stop(); } catch (e) { /* ended */ } } });
  }

  // Every bar's first hit is accented, each hand by its own bar.
  const accent = (p, lane, pos) => (p.bars && p.bars[lane] ? p.bars[lane].includes(pos) : pos === 0);

  // Seconds of the audio clock being heard right now, minus performance.now() in seconds. The
  // browser's reading jitters by a few ms, so take the median of the last ones.
  let offs = [];
  function sampleClock() {
    if (!ctx) return;
    let v = null;
    const ts = ctx.getOutputTimestamp && ctx.getOutputTimestamp();
    if (ts && ts.performanceTime > 0 && ts.contextTime > 0) v = ts.contextTime - ts.performanceTime / 1000;
    else if (ctx.currentTime > 0) v = ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0) - performance.now() / 1000;
    if (v === null) return;
    // A jump means the audio clock stopped for a while (phone call, tab asleep): start over.
    if (offs.length && Math.abs(v - PR.median(offs)) > 0.15) offs = [];
    offs.push(v);
    if (offs.length > 60) offs.shift();
  }
  // NaN until the clock has been read: every comparison with it is false.
  const heard = (perf) => perf / 1000 + (offs.length ? PR.median(offs) : NaN);

  // ---------- player ----------
  // Books hits a little ahead, one cycle at a time. o: {poly, bpm(), vol(lane, cycle), sub(),
  // cycles, countIn, onEnd}. Count-in cycles have negative numbers.
  let player = null;
  function startPlayer(o) {
    stopPlayer();
    audio();
    offs = [];
    const p = { o, cycles: [], q: [], nextStart: null, n: -(o.countIn || 0), done: false };
    p.stop = () => { clearInterval(p.timer); hush(); if (player === p) player = null; };
    const fill = (c) => {
      const lanes = (o.lanes && o.lanes(c.n)) || o.poly.lanes;
      const add = (lane, pos) => p.q.push({ t: c.start + (pos / o.poly.grid) * c.dur, lane, pos, n: c.n });
      LANES.forEach((l) => { if (lanes[l]) lanes[l].forEach((x) => add(l, x)); });
      for (let i = 0; i < o.poly.grid; i++) add('S', i);
      p.q.sort((a, b) => a.t - b.t);
    };
    // New tempo from where we are, without waiting for the cycle to end.
    p.retempo = () => {
      const cut = ctx.currentTime + 0.03, at = p.at(cut);
      if (!at) return;
      const dur = PR.cycleSec(o.poly, o.bpm()), x = Math.min(at.x, 1);
      hush(cut);
      const c = { n: at.n, start: cut - x * dur, dur };
      p.cycles = p.cycles.filter((k) => k.start < c.start && k.n < at.n).concat(c);
      p.q = [];
      fill(c);
      p.q = p.q.filter((e) => e.t >= cut);
      p.nextStart = c.start + dur;
      p.n = at.n + 1;
    };
    const book = () => {
      if (ctx.state !== 'running') return;
      if (p.nextStart === null) p.nextStart = ctx.currentTime + 0.25;
      while (!p.done && p.nextStart < ctx.currentTime + 0.4) {
        const dur = PR.cycleSec(o.poly, o.bpm());
        const c = { n: p.n, start: p.nextStart, dur };
        p.cycles.push(c);
        if (p.cycles.length > 400) p.cycles.shift();
        fill(c);
        p.nextStart += dur;
        p.n++;
        if (o.cycles && p.n >= o.cycles) p.done = true;
      }
      while (p.q.length && p.q[0].t < ctx.currentTime + 0.15) {
        const e = p.q.shift();
        if (e.t < ctx.currentTime - 0.05) continue; // woke up late: don't pile up old hits
        let v;
        if (e.lane === 'S') v = (e.n < 0 ? o.poly.kind === 'group' : o.sub && o.sub()) ? 1 : 0;
        else if (e.n < 0) v = e.lane === o.poly.pulse ? 1 : 0;
        else v = o.vol(e.lane, e.n);
        if (v > 0) voice(e.lane, e.t, v, accent(o.poly, e.lane, e.pos));
      }
    };
    p.timer = setInterval(book, 25);
    p.at = (t) => {
      for (let i = p.cycles.length - 1; i >= 0; i--) if (t >= p.cycles[i].start) return { n: p.cycles[i].n, x: (t - p.cycles[i].start) / p.cycles[i].dur, c: p.cycles[i] };
      return null;
    };
    player = p;
    book();
    return p;
  }
  function stopPlayer() { if (player) player.stop(); }

  // ---------- drawing ----------
  const pt = (cx, cy, r, f) => { const a = f * 2 * Math.PI - Math.PI / 2; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  function shapes(p, R) {
    const C = 150;
    const poly = (l, cls, r) => {
      const v = p.lanes[l].map((x) => pt(C, C, r, x / p.grid).map((n) => n.toFixed(1)).join(','));
      if (v.length === 1) v.push(C + ',' + C);
      return `<polygon class="${cls}" points="${v.join(' ')}" stroke-width="${v.length < 3 ? 9 : 3}" stroke-linejoin="round"/>`;
    };
    return `<circle class="rim" cx="150" cy="150" r="${R}"/>` + poly('L', 'l', R) + poly('R', 'r', R) + (p.lanes.F ? poly('F', 'f', R).replace('stroke-width="3"', 'stroke-width="7"') : '');
  }
  const glyph = (id) => `<svg class="glyph" viewBox="0 0 300 300" aria-hidden="true">${shapes(PR.parse(id), 138)}</svg>`;
  function drawRing(svg, p) {
    let s = shapes(p, 118);
    LANES.forEach((l, k) => { if (p.lanes[l]) p.lanes[l].forEach((x) => { const [cx, cy] = pt(150, 150, l === 'R' ? 131 : l === 'L' ? 118 : 143, x / p.grid); s += `<circle class="dot ${l}" data-l="${l}" data-p="${x}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6"/>`; }); });
    svg.innerHTML = s + '<line class="hand" x1="150" y1="150" x2="150" y2="32" visibility="hidden"/>';
    svg.setAttribute('aria-label', describe(p));
  }
  function describe(p) {
    return LANES.filter((l) => p.lanes[l]).map((l) => HAND[l] + ': ' + p.lanes[l].length + ' golpes').join(', ') + ', en ' + p.grid + ' partes';
  }

  const clean = (w) => w[0].trim().replace(/,$/, '');
  // The rhythm as a row per hand. shape: circle right, square left, diamond foot.
  function lanesView(svg, p, opt) {
    opt = opt || {};
    const W = Math.max(300, svg.clientWidth || 600), padL = 46, padR = 22, small = window.innerHeight < 480, H = opt.big && !small ? (p.lanes.F ? 58 : 74) : small ? 42 : 54, top = 26;
    const rows = opt.comp ? ['C'] : LANES.filter((l) => p.lanes[l]);
    const h = top + rows.length * H + (opt.words ? 26 : 0);
    const x = (pos) => padL + (pos / p.grid) * (W - padL - padR);
    const y = (l) => top + rows.indexOf(l) * H + H / 2;
    svg.setAttribute('viewBox', `0 0 ${W} ${h}`);
    svg.style.height = h + 'px';
    svg.setAttribute('aria-label', describe(p));
    let s = '';
    const pulses = p.lanes[p.pulse];
    const gap = (W - padL - padR) / p.grid;
    for (let i = 0; i <= p.grid; i++) {
      if (gap >= 5) s += `<line class="tick" x1="${x(i)}" x2="${x(i)}" y1="${top}" y2="${h}"/>`;
    }
    pulses.forEach((i) => { s += `<line class="beat" x1="${x(i)}" x2="${x(i)}" y1="${top}" y2="${h}"/>`; });
    // Numbered like the text under it: the cycle's steps from 1.
    if (p.grid <= 40) for (let i = 0; i < p.grid; i++) {
      const on = p.comp.includes(i);
      if (gap >= 19 || (on && gap * p.minGap >= 17)) s += `<text class="${on ? 'on' : ''}" x="${x(i)}" y="16">${i + 1}</text>`;
    }
    if (p.bars) rows.forEach((l) => { if (p.bars[l]) p.bars[l].forEach((i) => { s += `<line class="bar" style="stroke:var(--${l})" x1="${x(i)}" x2="${x(i)}" y1="${y(l) - H / 2 + 3}" y2="${y(l) + H / 2 - 3}"/>`; }); });
    rows.forEach((l) => {
      s += `<line class="rail" x1="${x(0)}" x2="${x(p.grid)}" y1="${y(l)}" y2="${y(l)}"/>`;
      if (l !== 'C') s += `<text class="side" x="0" y="${y(l) + 4}" style="fill:var(--${l})">${SHORT[l]}</text>`;
    });
    const r = Math.min(opt.big ? 13 : 9, Math.max(4, gap * p.minGap * 0.42 + 3));
    const mark = (l, pos, cls) => {
      const cx = x(pos), cy = y(opt.comp ? 'C' : l), k = `class="hit ${cls}" data-l="${opt.comp ? 'C' : l}" data-p="${pos}"`;
      if (l === 'L') return `<rect ${k} x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}"/>`;
      if (l === 'F') return `<path ${k} d="M${cx} ${cy - r * 1.3}L${cx + r * 1.3} ${cy}L${cx} ${cy + r * 1.3}L${cx - r * 1.3} ${cy}Z"/>`;
      return `<circle ${k} cx="${cx}" cy="${cy}" r="${r}"/>`;
    };
    if (opt.comp) PR.composite(p).forEach((c) => { s += c.who.length > 1 ? mark('L', c.pos, 'L') + mark('R', c.pos, 'R').replace(/r="[^"]*"/, `r="${r * 0.6}"`) : mark(c.who, c.pos, c.who); });
    else rows.forEach((l) => p.lanes[l].forEach((pos) => { s += mark(l, pos, l + (opt.mine && !opt.mine.includes(l) ? ' off' : '')); }));
    if (opt.words) opt.words.forEach((w, i) => {
      // The two of a close pair grow away from each other.
      const c = p.comp, tight = (k) => k >= 0 && k + 1 < c.length && c[k + 1] - c[k] === p.minGap;
      const side = tight(i) ? 'end' : tight(i - 1) ? 'start' : 'middle', room = Math.min(r, gap * p.minGap / 2 - 2), push = tight(i) ? room : tight(i - 1) ? -room : 0;
      s += `<text class="syl ${w[1] ? 'on' : ''}" style="text-anchor:${side}" x="${x(p.comp[i]) + push}" y="${h - 8}">${clean(w)}</text>`; });
    svg.innerHTML = s + '<g class="taps"></g>' + `<line class="head" y1="${top - 4}" y2="${h}" x1="0" x2="0" visibility="hidden"/>`;
    const taps = svg.querySelector('.taps'), head = svg.querySelector('.head'), hits = [...svg.querySelectorAll('.hit')];
    return {
      head(f) { head.setAttribute('visibility', f === null ? 'hidden' : 'visible'); if (f !== null) { const v = x(f * p.grid); head.setAttribute('x1', v); head.setAttribute('x2', v); } },
      light(f, on) { hits.forEach((n) => { const d = (f - n.dataset.p / p.grid + 1) % 1; n.classList.toggle('lit', on && d < 0.055); }); },
      tap(lane, f, cls) { const v = x(f * p.grid), cy = y(opt.comp ? 'C' : lane), l = r + 8; taps.insertAdjacentHTML('beforeend', `<line class="tap ${cls || ''}" x1="${v}" x2="${v}" y1="${cy - l}" y2="${cy + l}"/>`); },
      clear() { taps.innerHTML = ''; },
      point(lane, pos) { const l = opt.comp ? 'C' : lane; taps.insertAdjacentHTML('beforeend', `<circle class="point" cx="${x(pos)}" cy="${y(l)}" r="${r + 13}"/>`); },
    };
  }

  // ---------- screens ----------
  let screen = '';
  const TITLES = { menu: 'Polirritmos', item: '', play: '', result: 'Resultado', lab: 'Laboratorio', ear: 'De oído', settings: 'Ajustes' };
  function show(name, title) {
    stopPlayer();
    wake(false);
    take = null;
    const first = !screen;
    screen = name;
    document.title = name === 'menu' ? 'Polirritmos · una mano no sabe lo que hace la otra' : (title || TITLES[name]) + ' · Polirritmos';
    document.querySelectorAll('.screen').forEach((s) => { s.dataset.active = s.id === 'screen-' + name; });
    window.scrollTo(0, 0);
    // Screen readers and the keyboard start from the new screen's heading.
    const head = $('screen-' + name).querySelector('[tabindex="-1"]');
    if (head && !first) head.focus({ preventScroll: true });
  }
  // Exercises have their own address (#/t/3:2/dos), so the phone's back button leaves the exercise
  // and not the app. From one exercise to the next the entry is replaced.
  function goPlay(id, step, start) {
    const h = '#/t/' + encodeURIComponent(id) + '/' + step;
    if (location.hash.startsWith('#/t/')) history.replaceState(history.state, '', h); else history.pushState({ from: location.hash }, '', h);
    openPlay(id, step, start);
  }
  const itemHash = (id) => '#/i/' + encodeURIComponent(id);
  function goItem(id) {
    // Back to the page the exercise was opened from, without leaving it twice in the history.
    if (location.hash.startsWith('#/t/') && history.state && decodeURIComponent(history.state.from) === decodeURIComponent(itemHash(id))) history.back();
    else if (location.hash.startsWith('#/t/')) { history.replaceState(null, '', itemHash(id)); route(); } else go(itemHash(id));
  }
  function route() {
    let h = '';
    try { h = decodeURIComponent(location.hash.replace(/^#\/?/, '')); } catch (e) { /* odd address: menu */ }
    endCalib(true);
    askSplit = false;
    const t = /^t\/(.+)\/(\w+)$/.exec(h);
    if (t && PR.parse(t[1]) && stepsFor(PR.parse(t[1])).includes(t[2])) return openPlay(t[1], t[2]);
    if (h.startsWith('i/') && PR.parse(h.slice(2))) return openItem(h.slice(2));
    if (h === 'lab') return openLab();
    if (h === 'oido') return openEar();
    if (h === 'ajustes') return openSettings();
    openMenu();
  }
  const go = (h) => { if (location.hash === h) route(); else location.hash = h; };
  window.addEventListener('hashchange', route);

  // ---------- menu ----------
  function rowHtml(id) {
    const it = itemOf(id), p = PR.parse(id), done = learned(id);
    const top = it.top || 0, n = stepsFor(p).filter((s) => passed(it, s)).length, of = stepsFor(p).length;
    const st = done ? (solid(id) ? (top >= p.goal ? 'en su meta' : `${top} de ${p.goal}`) : 'falta repasarlo') : Object.keys(it.st).length ? `${n}/${of}` : '';
    const label = done ? (solid(id) ? (top >= p.goal ? 'aprendido y en su tempo meta' : `aprendido, a ${top} pulsos por minuto de ${p.goal}`) : 'ejercicios superados, falta repasarlo otro día') : `${n} de ${of} ejercicios superados`;
    const nm = id[0] === 'g' || !INFO[id] ? `<span class="nm wide">${esc(nameOf(id))}</span>` : `<span class="ratio">${labelOf(id)}</span><span class="nm">${esc(nameOf(id))}</span>`;
    return `<li><a class="row" href="#/i/${encodeURIComponent(id)}">${glyph(id)}${nm}<span class="st" role="img" aria-label="${label}">${st}</span></a></li>`;
  }
  function openMenu() {
    show('menu');
    const t = nextTask();
    $('next').innerHTML = glyph(t.id) + `<div><p class="why">${t.why}</p><p class="what">${esc(bigOf(t.id))} · ${t.step ? STEPS[t.step].name : 'escúchalo'}</p><p class="why">${bpmOf(t.id)} pulsos por minuto</p></div><button class="btn primary" type="button" id="next-go">${t.rest ? 'Subir tempo' : Object.keys(db.items).length ? 'Seguir' : 'Empezar'}</button>`;
    $('next-go').onclick = () => { if (t.step) goPlay(t.id, t.step); else goItem(t.id); };
    $('route').innerHTML = ROUTE.map((f) => `<section class="family"><div><h2>${f.title}</h2><p>${f.note}</p></div><ul class="rows">${f.items.map((i) => rowHtml(i.id)).join('')}</ul></section>`).join('');
    const l = Object.values(lat).some((v) => v);
    $('lat-note').textContent = l ? '' : 'Si usas Bluetooth, mide el retardo antes de empezar.';
  }

  // ---------- one polyrhythm ----------
  let cur = null; // {id, p}
  const mute = { R: true, L: true, F: true, S: false };
  let itemView = null;
  // Which voice you feel as the beat while listening: it is played louder and draws the dotted lines.
  let lead = 'L';
  const leading = (p) => Object.assign({}, p, { pulse: lead });
  function openItem(id) {
    show('item', nameOf(id));
    if (!cur || cur.id !== id) lead = 'L';
    cur = { id, p: PR.parse(id) };
    const { p } = cur;
    $('item-ratio').textContent = bigOf(id);
    $('item-ratio').classList.toggle('words', !/^[\d: +]+$/.test(bigOf(id)));
    $('listen-btn').classList.add('primary'); $('item-go').classList.remove('primary');
    $('item-name').textContent = id[0] === 'g' ? (INFO[id] ? labelOf(id) : '') : INFO[id] ? INFO[id].name : '';
    $('item-where').textContent = INFO[id] ? INFO[id].where : '';
    drawRing($('ring'), p);
    itemView = lanesView($('item-lanes'), leading(p));
    $('explain').innerHTML = explain(id, p);
    $('words').hidden = Object.keys(db.items).some(learned);
    $('lead').innerHTML = LANES.filter((l) => p.lanes[l]).map((l) => `<label><input type="radio" name="lead" value="${l}" ${l === lead ? 'checked' : ''}><span>${{ R: 'La derecha', L: 'La izquierda', F: 'El pie' }[l]}</span></label>`).join('');
    $('mutes').innerHTML = LANES.concat('S').filter((l) => l === 'S' || p.lanes[l]).map((l) => `<button type="button" class="toggle ${l}" data-l="${l}" aria-pressed="${mute[l]}"><span>${{ R: 'Derecha', L: 'Izquierda', F: 'Pie', S: 'Subdivisión' }[l]}</span></button>`).join('');
    paintTempo();
    $('listen-btn').textContent = 'Escuchar';
    const it = itemOf(id), now = stepsFor(p).find((s) => !passed(it, s)) || reviewStep(id);
    $('steps').innerHTML = stepsFor(p).map((s) => `<li><button type="button" data-s="${s}" class="${passed(it, s) ? 'done' : ''} ${s === now ? 'now' : ''}" ${s === now ? 'aria-current="step"' : ''}><i class="mark"></i><span><b>${STEPS[s].name}</b><small>${STEPS[s].desc}</small></span><span class="best">${it.st[s] ? `<span class="sr">${passed(it, s) ? 'Superado' : 'Sin superar'}, mejor nota </span>${it.st[s]}` : ''}</span></button></li>`).join('');
    $('item-go').textContent = 'Tocar: ' + STEPS[now].name.toLowerCase();
    $('item-go').onclick = () => goPlay(id, now);
  }
  function paintTempo() {
    const b = bpmOf(cur.id);
    $('tempo').max = Math.max(cur.p.goal + 40, b);
    $('tempo').value = b;
    $('tempo-text').textContent = b + ' pulsos/min · meta ' + cur.p.goal;
    $('ptempo-text').textContent = b + ' pulsos/min';
  }
  function setBpm(b) {
    b = PR.clamp(Math.round(b), 20, BPM_MAX);
    const it = db.items[cur.id] = itemOf(cur.id);
    it.bpm = b;
    save();
    paintTempo();
    if (player && screen === 'item') player.retempo();
  }
  $('lead').onchange = (e) => { lead = e.target.value; itemView = lanesView($('item-lanes'), leading(cur.p)); };
  $('tempo').oninput = (e) => setBpm(+e.target.value);
  ['tempo-down', 'ptempo-down'].forEach((i) => { $(i).onclick = () => setBpm(bpmOf(cur.id) - 4); });
  ['tempo-up', 'ptempo-up'].forEach((i) => { $(i).onclick = () => setBpm(bpmOf(cur.id) + 4); });
  $('mutes').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    mute[b.dataset.l] = !mute[b.dataset.l];
    b.setAttribute('aria-pressed', mute[b.dataset.l]);
  };
  $('listen-btn').onclick = () => {
    if (player) { stopPlayer(); $('listen-btn').textContent = 'Escuchar'; itemView.head(null); itemView.light(0, false); $('ring').querySelector('.hand').setAttribute('visibility', 'hidden'); return; }
    startPlayer({ poly: cur.p, bpm: () => bpmOf(cur.id), vol: (l) => (!mute[l] ? 0 : l === lead ? 1.1 : 0.55), sub: () => mute.S });
    $('listen-btn').textContent = 'Parar';
  };
  $('steps').onclick = (e) => { const b = e.target.closest('button'); if (b) goPlay(cur.id, b.dataset.s); };

  function explain(id, p) {
    const word = (w) => (w.length > 1 ? (w === 'RL' ? 'juntas' : w === 'RLF' ? 'todo' : w.split('').map((l) => SHORT[l]).join('+')) : SHORT[w]);
    const comp = PR.composite(p);
    let s = '';
    if (comp.length <= 16) s += `<p>Dilo en voz alta mientras suena:</p><ul class="mantra">${comp.map((c) => `<li data-p="${c.pos}" class="${c.who.length === 1 ? c.who : ''}">${word(c.who)}</li>`).join('')}</ul>`;
    const say = INFO[id] && INFO[id].say;
    if (say) s += `<p class="phrase">«${say.map(([t, on], i) => (on ? `<b data-p="${p.comp[i]}">${t}</b>` : `<span data-p="${p.comp[i]}">${t}</span>`)).join('')}»</p><p class="hint">Una sílaba por golpe. Las sílabas en negrita son la mano de tres; todas juntas, el ritmo entero.</p>`;
    const list = (l) => p.lanes[l].map((x) => x + 1).join(', ');
    if (p.kind === 'group') {
      s += `<p>Cuenta ${p.grid} partes iguales por vuelta. La derecha cae en ${list('R')}; la izquierda, en ${list('L')}.</p>`;
    } else if (p.grid <= 30) {
      s += `<p>Parte la vuelta en ${p.grid}. La derecha cae en ${list('R')}; la izquierda, en ${list('L')}${p.lanes.F ? '; el pie, en ' + list('F') : ''}.</p>`;
    } else {
      s += `<p>El mínimo común múltiplo es ${p.grid}: a tempo no se puede contar. Deja la izquierda en automático y aprende entre qué golpes de la derecha cae cada uno de los suyos.</p>`;
    }
    return s;
  }

  // ---------- playing ----------
  let take = null; // {id, step, p, state: ready|on, exp, m, taps, view, input}
  function build(id, step) {
    const base = PR.parse(id), bpm = bpmOf(id), cyc = PR.cycleSec(base, bpm);
    const p = step === 'inv' ? PR.swap(base) : base;
    const n = PR.clamp(Math.round(16 / cyc), 4, 12);
    const t = { id, step, p, bpm, cyc, cycles: n, mine: ['R', 'L'], vol: () => 0.55, free: () => false, comp: false };
    if (step === 'comp') { t.comp = true; t.mine = ['C']; }
    if (step === 'izq') { t.mine = ['L']; t.vol = (l) => (l === 'L' ? 0 : 0.9); }
    if (step === 'der') { t.mine = ['R']; t.vol = (l) => (l === 'R' ? 0 : 0.9); }
    if (step === 'dos' && p.lanes.F) t.vol = (l) => (l === 'F' ? 0.9 : 0.5);
    if (step === 'pie') { t.mine = ['F']; t.vol = (l) => (l === 'F' ? 0 : 0.8); }
    if (step === 'pieiz' || step === 'pieder') { const h = step === 'pieiz' ? 'L' : 'R'; t.mine = [h, 'F']; t.vol = (l) => (t.mine.includes(l) ? 0.3 : 0.8); }
    if (step === 'entra') {
      t.cycles = 8;
      t.vol = (l) => (l === p.pulse ? 0.8 : 0);
      t.lanesAt = (c) => (c % 4 < 2 ? { [p.pulse]: p.lanes[p.pulse] } : p.lanes);
      t.alt = (c) => c % 4 < 2;
    }
    if (step === 'cambio') {
      t.cycles = 8;
      t.vol = (l) => (l === p.pulse ? 0.8 : 0.3);
      t.same = Object.assign({}, p, { lanes: { R: p.lanes.L, L: p.lanes.L }, comp: p.lanes.L });
      t.lanesAt = (c) => (c % 4 < 2 ? t.same.lanes : p.lanes);
      t.alt = (c) => c % 4 < 2;
    }
    if (step === 'solo') { t.cycles = 2 + PR.clamp(Math.round(12 / cyc), 3, 8); t.free = (c) => c >= 2; t.vol = (l, c) => (c < 2 ? 0.55 : 0); }
    if (step === 'solo3') { t.cycles = 2 + PR.clamp(Math.round(12 / cyc), 3, 8); t.vol = (l, c) => (l === 'F' ? 0.9 : c < 2 ? 0.55 : 0); }
    if (step === 'inv') { t.cycles = 3 + PR.clamp(Math.round(10 / cyc), 3, 8); t.free = (c) => c >= 3; t.vol = (l, c) => (c < 3 ? 0.55 : 0); }
    if (step === 'tres') t.mine = ['R', 'L', 'F'];
    // Notes of one hand this close are a chord, even a rolled one.
    const near = Math.min(...LANES.filter((l) => p.lanes[l]).map((l) => cyc / p.lanes[l].length));
    t.chord = t.comp ? 35 : Math.min(80, near * 400);
    t.countIn = cyc < 2.2 ? 2 : 1;
    return t;
  }
  function expected(t, start) {
    const out = [];
    for (let c = 0; c < t.cycles; c++) {
      const lanes = t.lanesAt ? t.lanesAt(c) : t.p.lanes, alt = !!(t.alt && t.alt(c));
      t.mine.forEach((l) => (l === 'C' ? t.p.comp : lanes[l] || []).forEach((pos, i) => out.push({ t: start + c * t.cyc + (pos / t.p.grid) * t.cyc, lane: l, pos, i, cyc: c, free: t.free(c), alt })));
    }
    return out.sort((a, b) => a.t - b.t);
  }
  const TOUCH = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  const PADS = { L: ['Izquierda', 'teclas A S D F'], R: ['Derecha', 'teclas J K L'], F: ['Pie', 'barra espaciadora'], C: ['Todos los golpes', 'cualquier tecla'] };
  // quiet: shown but not read aloud, so a screen reader doesn't talk over the rhythm.
  const say = (msg, quiet) => { if ($('phase').textContent === msg) return; $('phase').setAttribute('aria-live', quiet ? 'off' : 'polite'); $('phase').textContent = msg; };
  function openPlay(id, step, start) {
    show('play', bigOf(id) + ', ' + STEPS[step].name.toLowerCase());
    cur = { id, p: PR.parse(id) };
    take = Object.assign(build(id, step), { state: 'ready' });
    $('play-ratio').textContent = bigOf(id);
    $('play-ratio').classList.toggle('words', !/^[\d: +]+$/.test(bigOf(id)));
    $('play-step').textContent = STEPS[step].name;
    $('play-help').textContent = STEPS[step].desc;
    say('');
    $('count').textContent = '';
    $('play-go').dataset.off = 'false';
    const lanes = take.comp ? ['C'] : ['L', 'R', 'F'].filter((l) => take.p.lanes[l]);
    $('pads').innerHTML = lanes.map((l) => `<button type="button" class="pad ${l} ${take.mine.includes(l) ? '' : 'app'}" data-l="${l}" tabindex="-1">${PADS[l][0]}<small>${!take.mine.includes(l) ? 'la lleva la app' : TOUCH ? 'toca aquí' : PADS[l][1]}</small></button>`).join('');
    drawTake();
    paintTempo();
    if (start) begin();
  }
  // In a transition the straight cycles have their own drawing.
  function drawTake(c) {
    take.shown = !!(take.same && take.alt(c === undefined ? 2 : c));
    take.view = lanesView($('play-lanes'), take.shown ? take.same : take.p, { big: true, comp: take.comp, mine: take.mine, words: take.comp && INFO[take.id] && INFO[take.id].say });
  }
  function begin() {
    const { id, step } = take;
    take = Object.assign(build(id, step), { state: 'on', last: -99 });
    drawTake(0);
    $('play-go').dataset.off = 'true';
    if (document.activeElement) document.activeElement.blur();
    wake(true);
    const t = take;
    startPlayer({ poly: t.p, bpm: () => t.bpm, vol: t.vol, lanes: (c) => (t.lanesAt && c >= 0 ? t.lanesAt(c) : null), sub: () => db.settings.sub && !HARD.includes(step), cycles: t.cycles, countIn: t.countIn });
  }
  function finish() {
    const t = take, r = PR.analyse(t.p, t.exp, t.m.extras, t.cyc);
    wake(false);
    if (!r.hits) { openPlay(t.id, t.step); say('No ha llegado ningún golpe. Prueba las zonas táctiles o las teclas antes de empezar.'); return; }
    record(t, r);
  }
  $('go').onclick = () => begin();
  $('play-stop').onclick = () => leavePlay();
  function leavePlay() {
    wake(false);
    if (take && take.state === 'on') openPlay(take.id, take.step);
    else goItem(cur.id);
  }
  let lock = null;
  async function wake(on) {
    try {
      if (on && (!lock || lock.released) && navigator.wakeLock) lock = await navigator.wakeLock.request('screen');
      else if (!on && lock) { lock.release(); lock = null; }
    } catch (e) { lock = null; }
  }

  // ---------- input ----------
  // lane: L, R or F, or null for "any". perf: event time on the performance.now() clock.
  const chord = {};
  function hit(lane, perf, input) {
    if (calib) return calibTap(perf, input);
    if (screen !== 'play' || !take) return;
    if (take.comp) lane = 'C';
    // Alone on one hand, a piano plays it from any key.
    if (input === 'midi' && lane !== 'F' && take.mine.length === 1 && take.mine[0] !== 'F') lane = take.mine[0];
    if (!take.p.lanes[lane] && lane !== 'C') return;
    // The notes of a chord or an octave are one hit.
    if (input === 'midi') { if (perf - (chord[lane] || -1e9) < take.chord) return; chord[lane] = perf; }
    if (db.settings.echo) { audio(); voice(lane, 0, 0.9); }
    flash(lane);
    if (take.state !== 'on' || !take.m) return;
    if (!take.mine.includes(lane)) { take.wrong = performance.now(); return; }
    const t = heard(perf) - (lat[input] || 0) / 1000;
    if (Number.isNaN(t)) return;
    take.input = input;
    const m = take.m.add(t, lane);
    const at = player && player.at(t);
    if (m) take.view.tap(lane, m.e.pos / take.p.grid + m.err / take.cyc, Math.abs(m.err) > PR.tolerance(take.p, take.cyc) ? 'bad' : '');
    else if (at && at.n >= 0) take.view.tap(lane, Math.min(at.x, 1), 'extra');
  }
  function flash(lane) {
    const b = $('pads').querySelector(`[data-l="${lane}"]`);
    if (!b) return;
    b.classList.add('down');
    clearTimeout(b._t);
    b._t = setTimeout(() => b.classList.remove('down'), 90);
  }
  $('pads').addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.pad');
    if (!b) return;
    e.preventDefault();
    hit(b.dataset.l, e.timeStamp || performance.now(), 'touch');
  });
  // Screen readers press pads with a click and no pointer.
  $('pads').addEventListener('click', (e) => { const b = e.target.closest('.pad'); if (b && e.detail === 0) hit(b.dataset.l, performance.now(), 'touch'); });
  $('pads').addEventListener('contextmenu', (e) => e.preventDefault());
  const LEFT = 'QWERTASDFGZXCVB12345', RIGHT = 'YUIOPHJKLNM67890';
  function laneOfKey(code) {
    if (code === 'Space') return 'F';
    const c = code.replace(/^(Key|Digit)/, '');
    if (LEFT.includes(c) && c.length === 1) return 'L';
    if ((RIGHT.includes(c) && c.length === 1) || /^(Semicolon|Quote|Comma|Period|Slash)$/.test(code)) return 'R';
    return null;
  }
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const field = e.target.closest && e.target.closest('input, textarea');
    if (calib) { if (e.key === 'Escape') { endCalib(); return; } if (!e.repeat) { e.preventDefault(); hit(null, e.timeStamp || performance.now(), 'key'); } return; }
    if (field && screen !== 'play') return;
    const onButton = e.target.closest && e.target.closest('button, a');
    if (screen === 'play') {
      if (e.key === 'Escape') { leavePlay(); return; }
      if (e.key === 'Enter') { if (take.state === 'ready' && !onButton) { e.preventDefault(); begin(); } return; }
      const l = laneOfKey(e.code);
      if (l === 'F' && onButton && take.state === 'ready') return; // space presses the focused button
      if (l) { e.preventDefault(); if (!e.repeat) hit(l, e.timeStamp || performance.now(), 'key'); }
      return;
    }
    if (screen === 'result' && !onButton && e.key === 'Enter') { const b = $('res-actions').querySelector('.primary'); if (b && Date.now() - resultAt > 600) { e.preventDefault(); b.click(); } }
    if (screen === 'item' && !onButton && e.key === ' ') { e.preventDefault(); $('listen-btn').click(); }
  });

  // MIDI: below middle C is the left hand, from middle C up the right; sustain pedal is the foot.
  let midi = null, pedal = false, askSplit = false;
  async function connectMidi() {
    if (!navigator.requestMIDIAccess) { paintMidi('Este navegador no tiene Web MIDI. Usa Chrome, Edge o Firefox.'); return; }
    try { midi = await navigator.requestMIDIAccess(); } catch (e) { paintMidi('El navegador no ha dado permiso para usar MIDI.'); return; }
    const bind = () => { midi.inputs.forEach((i) => { i.onmidimessage = onMidi; }); paintMidi(); };
    midi.onstatechange = (e) => {
      bind();
      if (e.port && e.port.type === 'input' && e.port.state === 'disconnected' && take && take.state === 'on' && take.input === 'midi') { openPlay(take.id, take.step); say('Se ha desconectado el teclado y la toma se ha parado.'); }
    };
    bind();
  }
  function onMidi(e) {
    const [st, d1, d2] = e.data, perf = e.timeStamp > 0 ? e.timeStamp : performance.now();
    if ((st & 0xf0) === 0x90 && d2 > 0) { if (askSplit) { askSplit = false; db.settings.split = d1; save(); paintMidi(); return; } hit(d1 < db.settings.split ? 'L' : 'R', perf, 'midi'); }
    if ((st & 0xf0) === 0xb0 && d1 === 64) { const down = d2 >= 64; if (down && !pedal) hit('F', perf, 'midi'); pedal = down; }
  }
  function paintMidi(msg) {
    const names = midi ? [...midi.inputs.values()].map((i) => i.name) : [];
    $('midi-status').textContent = msg || (names.length ? 'Conectado: ' + names.join(', ') + `. La derecha empieza en ${noteName(db.settings.split)}; por debajo toca la izquierda. El pedal es el pie.` : midi ? 'No hay ningún teclado enchufado. Conéctalo y aparecerá solo.' : 'Puedes tocar con un piano digital en vez de con el ordenador.');
    $('midi-btn').hidden = !!midi;
    $('split-btn').hidden = !names.length;
    $('split-btn').textContent = askSplit ? 'Toca ahora esa nota…' : 'Cambiar dónde empieza la derecha';
  }
  const noteName = (m) => ['do', 'do♯', 're', 'mi♭', 'mi', 'fa', 'fa♯', 'sol', 'la♭', 'la', 'si♭', 'si'][m % 12] + (Math.floor(m / 12) - 1) + (m === 60 ? ' (do central)' : '');
  $('split-btn').onclick = () => { askSplit = true; paintMidi(); };
  $('midi-btn').onclick = connectMidi;
  if (navigator.permissions && navigator.requestMIDIAccess) navigator.permissions.query({ name: 'midi' }).then((s) => { if (s.state === 'granted') connectMidi(); }).catch(() => {});

  // ---------- frame loop ----------
  function frame() {
    requestAnimationFrame(frame);
    if (!player) return;
    sampleClock();
    const t = heard(performance.now()), at = player.at(t);
    if (offs.length < 5 || !at) return;
    if (screen === 'item') {
      itemView.head(at.x % 1); itemView.light(at.x % 1, true);
      if (at.n >= 1) { $('listen-btn').classList.remove('primary'); $('item-go').classList.add('primary'); } // heard twice: time to play
      const says = [...$('explain').querySelectorAll('[data-p]')], k = at.x * cur.p.grid;
      const nowP = cur.p.comp.filter((x) => x <= k + 0.01).pop();
      says.forEach((n) => n.classList.toggle('lit', +n.dataset.p === nowP));
      const hand = $('ring').querySelector('.hand'), [x, y] = pt(150, 150, 118, at.x);
      hand.setAttribute('visibility', 'visible'); hand.setAttribute('x2', x); hand.setAttribute('y2', y);
      return;
    }
    if (screen !== 'play' || !take || take.state !== 'on') return;
    if (!take.m) {
      const first = player.cycles.find((c) => c.n === 0) || { start: player.cycles[0].start + take.countIn * take.cyc };
      take.start = first.start;
      take.exp = expected(take, first.start);
      take.m = PR.matcher(take.exp, true);
    }
    const free = at.n >= 0 && take.free(at.n);
    if (at.n < 0) {
      const beats = take.p.lanes[take.p.pulse].filter((x) => x / take.p.grid <= at.x).length;
      $('count').textContent = beats || '';
      say(at.n === -1 ? 'Entras en el próximo 1' : 'Escucha el pulso');
      take.view.head(at.x);
    } else {
      if (at.n !== take.last && at.n < take.cycles) { take.last = at.n; if (take.same && take.shown !== take.alt(at.n)) drawTake(at.n); else if (!free) take.view.clear(); }
      $('count').textContent = '';
      const over = at.n >= take.cycles - 1 && at.x >= 1;
      take.view.head(free || over ? null : at.x);
      take.view.light(at.x % 1, !free && !over);
      say(performance.now() - take.wrong < 1200 ? 'Esa mano la lleva la app' : phaseText(at.n, free), !free && !take.alt);
      // Without the guide the player may be running behind: wait for the last hit a little longer.
      const end = take.start + take.cycles * take.cyc, last = take.exp[take.exp.length - 1];
      if (t > end + (take.free(take.cycles - 1) && last.tap === null ? 1 : 0.25)) finish();
    }
  }
  function phaseText(n, free) {
    const left = take.cycles - n;
    if (take.step === 'entra' || take.step === 'cambio') {
      const alone = take.step === 'entra' ? 'Toca solo la ' + HAND[take.p.pulse] : 'Las dos manos iguales';
      if (n % 4 === 1) return alone + '. En el próximo 1, las dos: ' + bigOf(take.id);
      return n % 4 < 2 ? alone : take.step === 'entra' ? 'Las dos manos' : bigOf(take.id);
    }
    if (free) return left > 0 ? `Sin guía, sigue tú. ${left === 1 ? 'Última vuelta' : 'Quedan ' + left}` : 'Sin guía, sigue tú';
    return 'Vuelta ' + Math.min(n + 1, take.cycles) + ' de ' + take.cycles;
  }
  requestAnimationFrame(frame);

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    endCalib(true);
    if (screen === 'play' && take && take.state === 'on') { openPlay(take.id, take.step); say('La toma se ha parado al cambiar de ventana.'); } else if (player) { if (screen === 'item') $('listen-btn').click(); else stopPlayer(); }
  });

  // ---------- result ----------
  let resultAt = 0;
  function record(t, r) {
    const it = db.items[t.id] = itemOf(t.id);
    const was = learned(t.id), wasDue = was && it.due <= Date.now(), p = PR.parse(t.id);
    it.st[t.step] = Math.max(it.st[t.step] || 0, r.pass ? r.score : Math.min(r.score, PR.PASS - 1));
    const rec = { d: Date.now(), id: t.id, s: t.step, sc: r.score, b: t.bpm, ok: r.pass ? 1 : 0 };
    if (wasDue) rec.r = 1;
    const hard = HARD.includes(t.step), day = dayStart();
    // Playing it without the guide on another day is what tells learning from a good moment.
    if (hard && r.pass) {
      it.top = Math.max(it.top || 0, t.bpm);
      if (it.day !== day) { it.day = day; it.days = (it.days || 0) + 1; }
    }
    db.log.push(rec);
    let note = '', climb = 0;
    const faster = () => (t.bpm >= p.goal ? 0 : Math.min(p.goal, Math.max(t.bpm + 1, Math.round(t.bpm * (r.score >= 90 ? 1.08 : 1.05)))));
    if (!was && learned(t.id)) {
      it.box = 0; it.due = dayStart(1); it.rev = 0; it.done = Date.now();
      climb = faster();
      note = 'Has superado todos los ejercicios. Mañana lo repasas: si sale sin guía otro día, está aprendido.';
    } else if (was && hard) {
      if (r.pass) {
        climb = faster();
        if (climb) { it.bpm = climb; note = `La próxima vez, a ${climb}.`; } else note = 'Está en su tempo meta.';
        if (wasDue) { it.rev = (it.rev || 0) + 1; it.box = Math.min((it.box || 0) + 1, DAYS.length - 1); it.due = dayStart(DAYS[it.box]); note += ` Repaso en ${DAYS[it.box]} días.`; }
      } else if (wasDue) {
        it.bpm = Math.max(Math.min(p.bpm0, t.bpm), Math.round(t.bpm * 0.92));
        it.box = Math.max((it.box || 0) - 1, 0); it.due = dayStart(1);
        note = `Mañana lo repasas, a ${it.bpm} pulsos/min.`;
      }
    }
    save();
    openResult(t, r, note, climb, wasDue);
  }
  function openResult(t, r, note, climb, wasDue) {
    show('result');
    resultAt = Date.now();
    $('res-ratio').textContent = bigOf(t.id);
    $('res-step').textContent = STEPS[t.step].name;
    $('res-item').href = '#/i/' + encodeURIComponent(t.id);
    $('res-item').onclick = (e) => { e.preventDefault(); goItem(t.id); };
    $('res-score').textContent = r.score;
    $('res-score').className = 'score' + (r.pass ? ' ok' : '');
    $('res-verdict').textContent = r.pass ? (r.score >= 95 ? 'Clavado' : 'Superado') : r.score >= PR.PASS ? (equipment(r) ? 'Casi: llegas tarde en todo por igual' : 'Casi: tienes los puntos, pero falla algún golpe o las manos no van juntas') : `Todavía no: hacen falta ${PR.PASS} puntos`;
    $('res-verdict').setAttribute('aria-label', r.score + ' puntos. ' + $('res-verdict').textContent);
    $('res-line').textContent = `Has dado ${r.hits} de ${r.n} golpes, a ${t.bpm} pulsos/min. ${note || ''}`;
    // Next move
    const acts = [];
    // Much slower than the start is harder, not easier: long gaps are the ones people place worst.
    const floor = Math.round(PR.parse(t.id).bpm0 * 0.85), slow = Math.max(floor, Math.round(t.bpm * 0.88));
    const fails = db.log.slice(-3).filter((l) => l.id === t.id && l.s === t.step && !l.ok).length;
    const listen = { text: 'Escúchalo y dilo', fn: () => goItem(t.id) };
    const again = { text: 'Otra vez', fn: () => goPlay(t.id, t.step, true) };
    const slower = { text: 'Más lento, a ' + slow, fn: () => { cur = { id: t.id, p: PR.parse(t.id) }; setBpm(slow); goPlay(t.id, t.step, true); } };
    if (r.pass) {
      const n = nextTask(t.id);
      const next = { text: (n.rest ? 'Subir tempo: ' : 'Siguiente: ') + (n.id !== t.id ? bigOf(n.id) + (n.step ? ', ' : '') : '') + (n.step ? STEPS[n.step].name.toLowerCase() : ''), fn: () => { if (n.step) goPlay(n.id, n.step); else goItem(n.id); } };
      const up = climb ? { text: 'Otra vez, a ' + climb, fn: () => { cur = { id: t.id, p: PR.parse(t.id) }; setBpm(climb); goPlay(t.id, t.step, true); } } : again;
      // A review that went well is the moment to raise the tempo, once.
      if (n.rest) acts.push({ text: 'Terminar por hoy', fn: () => go('#/') }, up, next);
      else if (wasDue && climb && r.score >= 90) acts.push(up, next);
      else acts.push(next, up);
    } else {
      const down = slow < t.bpm;
      if (fails >= 3) acts.push(listen, again); else if (r.score < 60 && down) acts.push(slower, again); else acts.push(again);
      if (down && !acts.includes(slower)) acts.push(slower);
      if (!down && fails < 3) acts.push(listen);
    }
    const f = findings(t, r);
    if (equipment(r)) acts[r.pass ? 'push' : 'unshift']({ text: `Descontar ${Math.round(r.bias * 1000)} ms${r.pass ? '' : ' y repetir'}`, fn: (b) => { lat[t.input] = PR.clamp(Math.round((lat[t.input] || 0) + r.bias * 1000), -400, 400); saveLat(); if (!r.pass) return goPlay(t.id, t.step, true); b.disabled = true; b.textContent = 'Descontado'; } });
    $('res-actions').innerHTML = acts.map((a, i) => `<button type="button" class="btn ${i ? '' : 'primary'}">${esc(a.text)}${i ? '' : ' <kbd>Enter</kbd>'}</button>`).join('');
    [...$('res-actions').children].forEach((b, i) => { b.onclick = () => acts[i].fn(b); });
    $('findings').innerHTML = f.map(([a, b]) => `<li>${a}${b ? `<small>${b}</small>` : ''}</li>`).join('');
    const v = lanesView($('res-lanes'), t.p, { big: true, comp: t.comp, mine: t.mine, words: t.comp && INFO[t.id] && INFO[t.id].say });
    if (f.spot) v.point(f.spot.lane, f.spot.pos);
    t.exp.forEach((e) => { if (e.tap !== null && !e.alt) v.tap(e.lane, e.pos / t.p.grid + e.err / t.cyc, Math.abs(e.err) > r.tol ? 'bad' : ''); });
  }

  // Late by the same amount in both hands: headphones or screen, not the player. Early is never the
  // equipment.
  const equipment = (r) => r.bias > 0.035 && Math.abs(r.flam) < 0.03 && Math.max(...Object.values(r.sides)) - Math.min(...Object.values(r.sides)) < 0.03;

  const ORD = ['primer', 'segundo', 'tercer', 'cuarto', 'quinto', 'sexto', 'séptimo', 'octavo', 'noveno'];
  const ord = (i) => (ORD[i] ? ORD[i] + ' golpe' : 'golpe ' + (i + 1));
  function where(t, s) {
    const words = t.p.comp.length && INFO[t.id] && INFO[t.id].say;
    if (s.lane === 'C') return words ? `El golpe de «${clean(words[s.i])}»` : `El ${ord(s.i)} del ritmo entero`;
    return `El ${ord(s.i)} ${s.lane === 'F' ? 'del pie' : 'de la ' + HAND[s.lane]}`;
  }
  // The hit of the other voice closest to this one, to say what it should follow or precede.
  function neighbour(t, s) {
    if (s.lane === 'C') return '';
    let best = null;
    LANES.forEach((l) => { if (l !== s.lane && t.p.lanes[l]) t.p.lanes[l].forEach((q, i) => {
      let d = s.pos - q;
      if (d > t.p.grid / 2) d -= t.p.grid; else if (d < -t.p.grid / 2) d += t.p.grid;
      if (!best || Math.abs(d) < Math.abs(best.d)) best = { d, l, i };
    }); });
    if (!best) return '';
    const who = `el ${ord(best.i)} ${best.l === 'F' ? 'del pie' : 'de la ' + HAND[best.l]}`;
    if (!best.d) return `Va a la vez que ${who}.`;
    return `Su sitio está ${Math.round((Math.abs(best.d) / t.p.grid) * t.cyc * 1000)} ms ${best.d > 0 ? 'después' : 'antes'} d${who}.`;
  }
  // In a transition: did the right hand keep copying the other one after the change?
  function stayed(t) {
    if (!t.same) return false;
    const taps = t.exp.filter((e) => e.lane === 'R' && e.tap !== null).map((e) => e.tap).concat(t.m.extras.filter((e) => e.lane === 'R').map((e) => e.t));
    let n = 0, on = 0;
    taps.forEach((x) => {
      const c = Math.floor((x - t.start) / t.cyc + 0.02), f = (x - t.start) / t.cyc - c;
      if (c < 0 || c >= t.cycles || t.alt(c)) return;
      n++;
      if (t.same.lanes.R.some((q) => Math.abs(f - q / t.p.grid) * t.cyc < 0.07)) on++;
    });
    return n >= t.p.lanes.L.length * 2 && on / n > 0.85;
  }
  function findings(t, r) {
    const out = [], tolMs = r.tol * 1000;
    const spots = r.spots.filter((s) => s.n >= 2);
    const missing = spots.filter((s) => s.miss / s.n >= 0.5).sort((a, b) => b.miss - a.miss)[0];
    const pick = (s) => { if (!out.spot) out.spot = s; };
    const mute = ['L', 'R'].find((l) => t.input === 'midi' && r.lanes[l] && !r.lanes[l].got);
    // One whole hand off: say so, and don't blame the other one for being "early".
    const gap = r.sides.R !== undefined && r.sides.L !== undefined ? r.sides.R - r.sides.L : 0, lag = Math.abs(gap) > 0.03;
    if (mute) out.push([`No ha llegado ninguna nota de la ${HAND[mute]}.`, `Para la app, la derecha empieza en ${noteName(db.settings.split)}. Puedes cambiarlo en Ajustes.`]);
    else if (stayed(t)) out.push([`No has cambiado: la derecha ha seguido igual que la ${HAND[t.p.pulse]}.`, 'Prepara el cambio en la vuelta anterior: di por dentro el ritmo nuevo antes de tocarlo.']);
    else if (r.missed > r.n * 0.4) out.push(['Se han perdido muchos golpes.', 'Baja el tempo o vuelve al ejercicio anterior; con la mitad de velocidad se aprende igual.']);
    else if (missing) { out.push([`${where(t, missing)} se te pierde.`, neighbour(t, missing)]); pick(missing); }
    const words = INFO[t.id] && INFO[t.id].say;
    const uneven = t.p.comp.length > 2 && r.even > 0.45;
    if (out.length && (mute || stayed(t))) return out;
    if (lag) {
      const h = Math.abs(r.sides.R) > Math.abs(r.sides.L) ? 'R' : 'L', late = r.sides[h] > r.sides[h === 'R' ? 'L' : 'R'];
      out.push([`Toda la ${HAND[h]} llega ${Math.round(Math.abs(gap) * 1000)} ms ${late ? 'tarde' : 'pronto'} respecto a la otra mano.`, 'Fíjate en el golpe en que coinciden: tienen que sonar como uno solo.']);
    } else if (uneven) out.push(['Los estás tocando casi todos a la misma distancia.', words ? `Este ritmo tiene huecos largos y cortos. Dilo en voz alta con la app, «${words.map((w) => w[0]).join('')}», y toca lo que dices.` : 'Este ritmo tiene huecos largos y cortos. Vuelve a escucharlo despacio y di qué mano toca en cada golpe.']);
    else if (r.squash) {
      const q = r.squash, nm = (x) => (x.lanes.length > 1 ? 'el golpe de las dos manos' : x.lanes[0] === 'C' ? (words ? '«' + clean(words[t.p.comp.indexOf(x.pos)]) + '»' : 'golpe ' + (t.p.comp.indexOf(x.pos) + 1)) : SHORT[x.lanes[0]]);
      out.push([`Aprietas demasiado ${nm(q.a)} y ${nm(q.b)}: entre esos dos golpes tiene que haber ${Math.round(q.want * 1000)} ms y dejas ${Math.max(0, Math.round(q.got * 1000))}.`, 'Baja el tempo hasta que oigas los dos golpes separados.']);
      pick({ lane: q.b.lanes[0], pos: q.b.pos });
    }
    const own = (s) => s.mean - r.rest; // without what the whole take is late or early
    const worst = spots.filter((s) => s.errs.length >= 2 && Math.abs(own(s)) > Math.max(0.015, 0.4 * r.tol)).sort((a, b) => Math.abs(own(b)) - Math.abs(own(a)))[0];
    if (worst && !uneven && !lag) { out.push([`${where(t, worst)} llega ${Math.abs(Math.round(own(worst) * 1000))} ms ${own(worst) < 0 ? 'pronto' : 'tarde'} respecto al resto.`, (own(worst) < 0 ? 'Espera un poco más. ' : 'Adelántalo un poco. ') + neighbour(t, worst)]); pick(worst); }
    if (Math.abs(r.flam) > 0.025 && !lag) out.push([`Cuando van juntas, la ${r.flam > 0 ? 'izquierda' : 'derecha'} llega ${Math.abs(Math.round(r.flam * 1000))} ms antes.`, 'Que caigan a la vez: esa coincidencia es tu referencia para todo lo demás.']);
    if (Math.abs(r.drift) > 0.03) out.push([`Sin guía ${r.drift > 0 ? 'frenas' : 'corres'} un ${Math.abs(r.drift * 100).toFixed(0)} %.`, 'No resta puntos si la proporción entre las manos se mantiene.']);
    if (r.lanes.R && r.lanes.L) {
      const a = r.lanes.R.sd * 1000, b = r.lanes.L.sd * 1000;
      if (Math.max(a, b) > 18 && Math.max(a, b) > 1.6 * Math.min(a, b)) out.push([`La ${a > b ? 'derecha' : 'izquierda'} baila más: ±${Math.round(Math.max(a, b))} ms, frente a ±${Math.round(Math.min(a, b))} de la otra.`, `Repite «${STEPS[(a > b) !== !!t.p.swapped ? 'der' : 'izq'].name}» unas cuantas veces.`]);
    }
    if (r.extras) out.push([`${r.extras} ${r.extras === 1 ? 'golpe' : 'golpes'} de más.`, '']);
    if (equipment(r)) out.push([`${t.mine.length > 1 ? 'Las dos manos llegan' : 'Llegas'} ${Math.round(r.bias * 1000)} ms tarde en todos los golpes por igual.`, 'Suele ser el retardo de los auriculares o de la pantalla, no tú. Puedes descontarlo con el botón de arriba.']);
    else if (r.bias < -0.045) out.push([`Vas ${Math.abs(Math.round(r.bias * 1000))} ms por delante del sonido.`, 'Escucha y toca con el golpe, no antes.']);
    if (!out.length) out.push([`Sin fallos que señalar: el margen era de ±${Math.round(tolMs)} ms.`, '']);
    const best = out.slice(0, 3);
    best.spot = out.spot;
    return best;
  }

  // ---------- lab ----------
  const lab = { a: 5, b: 4, c: 0, off: 0 };
  const LAB_LABEL = { a: 'Golpes de la derecha', b: 'Golpes de la izquierda (pulso)', c: 'Golpes del pie', off: 'Desplazar la derecha' };
  const labMode = () => $('lab-form').elements.mode.value;
  function labId() {
    if (labMode() === 'group') { const f = (v) => v.trim().replace(/[\s,;+-]+/g, '+').replace(/^\++|\++$/g, ''); return `g${f($('lab-R').value)}|${f($('lab-L').value)}`; }
    return `${lab.a}:${lab.b}${lab.c ? ':' + lab.c : ''}${lab.off ? '+' + lab.off : ''}`;
  }
  function paintLab() {
    const group = labMode() === 'group';
    $('lab-ratio').hidden = group; $('lab-group').hidden = !group;
    const grid = lab.c ? PR.lcm(PR.lcm(lab.a, lab.b), lab.c) : PR.lcm(lab.a, lab.b);
    lab.off = Math.min(lab.off, grid / lab.a - 1);
    document.querySelectorAll('.stepper').forEach((d) => {
      const k = d.dataset.k;
if (!d.firstChild) d.innerHTML = `<span>${LAB_LABEL[k]}</span><button type="button" class="step" data-d="-1" aria-label="Menos: ${LAB_LABEL[k].toLowerCase()}">&minus;</button><output></output><button type="button" class="step" data-d="1" aria-label="Más: ${LAB_LABEL[k].toLowerCase()}">+</button>`;
      d.querySelector('output').textContent = k === 'c' && !lab.c ? 'no' : lab[k];
    });
    const p = PR.parse(labId());
    $('lab-open').disabled = !p;
    if (!p) { $('lab-msg').textContent = 'Escribe grupos como 2+2+3 o 2 2 3, con números del 1 al 16 que no den una vuelta de más de ' + PR.MAX_GRID + ' corcheas.'; $('lab-glyph').innerHTML = ''; return; }
    let msg = `La vuelta se parte en ${p.grid}; las manos hacen ${p.comp.length} golpes distintos.`;
    if (p.kind === 'ratio' && !p.c && !p.off) {
      const g = PR.gcd(p.a, p.b);
      if (p.a % p.b === 0 || p.b % p.a === 0) msg = p.a === p.b ? 'Las dos manos tocan lo mismo.' : 'Una mano es múltiplo de la otra: es una subdivisión, no un polirritmo.';
      else if (g > 1) msg = `Es un ${p.a / g}:${p.b / g} repetido ${g} veces.`;
    }
    $('lab-msg').textContent = msg;
    drawRing($('lab-glyph'), p);
  }
  function openLab() {
    show('lab');
    paintLab();
    $('lab-try').innerHTML = LAB_TRY.map(([id, n]) => `<li><a href="#/i/${encodeURIComponent(id)}">${n}</a></li>`).join('');
    const mine = Object.keys(db.items).filter((id) => !INFO[id]);
    $('lab-mine').innerHTML = mine.length ? `<ul class="rows">${mine.map(rowHtml).join('')}</ul>` : '<p class="hint">Aún ninguno. Los que practiques se quedan aquí con su tempo y entran en los repasos.</p>';
  }
  $('lab-form').onclick = (e) => {
    const b = e.target.closest('.step');
    if (!b) return;
    const k = b.parentNode.dataset.k, d = +b.dataset.d;
    lab[k] = PR.clamp(lab[k] + d, k === 'c' || k === 'off' ? 0 : 1, PR.MAX_N);
    paintLab();
  };
  $('lab-form').oninput = paintLab;
  $('lab-form').onsubmit = (e) => { e.preventDefault(); const id = labId(); if (PR.parse(id)) go('#/i/' + encodeURIComponent(id)); };
  $('lab-dice').onclick = () => {
    $('lab-form').elements.mode.value = 'ratio';
    do { lab.a = 2 + Math.floor(Math.random() * 10); lab.b = 2 + Math.floor(Math.random() * 7); } while (PR.gcd(lab.a, lab.b) > 1);
    lab.c = 0; lab.off = 0;
    paintLab();
  };

  // ---------- ear ----------
  const EAR = ['3:2', '4:3', '5:2', '5:3', '5:4', '7:2', '7:3', '7:4', '8:3', '8:5'];
  let ear = null;
  function openEar() {
    show('ear');
    const tot = Object.values(db.ear).reduce((s, v) => [s[0] + v[0], s[1] + v[1]], [0, 0]);
    $('ear-body').innerHTML = `<button class="btn primary" type="button" id="ear-go">Empezar</button>${tot[1] ? `<p class="hint">Hasta ahora, ${tot[0]} aciertos de ${tot[1]}.</p>` : ''}`;
    $('ear-go').onclick = () => { ear = { n: 0, ok: 0 }; earNext(); };
  }
  // Starts with the common ones; the longer ones come in once you have heard enough.
  function earPool() {
    const tot = Object.values(db.ear).reduce((s, v) => s + v[0], 0);
    return EAR.slice(0, PR.clamp(4 + Math.floor(tot / 8), 4, EAR.length));
  }
  function earNext() {
    if (ear.n >= 10) {
      stopPlayer();
      $('ear-body').innerHTML = `<p class="score">${ear.ok}</p><p class="verdict">de 10</p><button class="btn primary" type="button" id="ear-go">Otras diez</button>`;
      $('ear-go').onclick = () => { ear = { n: 0, ok: 0 }; earNext(); };
      return;
    }
    const pool = earPool();
    const weight = (id) => { const v = db.ear[id] || [0, 0]; return id === ear.id ? 0 : 1 + 3 * (1 - (v[0] + 1) / (v[1] + 2)); };
    let x = Math.random() * PR.sum(pool.map(weight));
    const id = pool.find((q) => (x -= weight(q)) < 0) || pool[0];
    const mix = (a) => a.map((v) => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map((v) => v[1]);
    const opts = mix(pool.filter((q) => q !== id)).slice(0, 3).concat(id).sort((a, b) => EAR.indexOf(a) - EAR.indexOf(b));
    ear.id = id; ear.n++;
    const p = PR.parse(id), bpm = p.bpm0 * (0.95 + Math.random() * 0.35);
    $('ear-body').innerHTML = `<p class="hint">Pregunta ${ear.n} de 10</p><div class="ear-opts">${opts.map((o) => `<button type="button" data-o="${o}">${o}</button>`).join('')}</div><button class="btn" type="button" id="ear-play">Volver a oírlo</button><div id="ear-after" role="status"></div>`;
    const play = () => startPlayer({ poly: p, bpm: () => bpm, vol: () => 0.9 });
    $('ear-play').onclick = play;
    $('ear-play').focus({ preventScroll: true });
    play();
    let answered = false;
    $('ear-body').querySelector('.ear-opts').onclick = (e) => {
      const b = e.target.closest('button');
      if (!b || answered) return;
      answered = true;
      const ok = b.dataset.o === id, v = db.ear[id] = db.ear[id] || [0, 0];
      v[1]++; if (ok) { v[0]++; ear.ok++; }
      save();
      $('ear-body').querySelector(`[data-o="${id}"]`).classList.add('right');
      if (!ok) b.classList.add('wrong');
      $('ear-after').innerHTML = `<p class="verdict">${ok ? 'Sí, ' : 'Era '}${nameOf(id).toLowerCase()}.</p><div class="lanes-wrap"><svg class="lanes" id="ear-lanes" role="img"></svg></div><div class="res-actions"><button class="btn primary" type="button" id="ear-more">Siguiente</button></div>`;
      lanesView($('ear-lanes'), p);
      $('ear-more').onclick = earNext;
      $('ear-more').focus();
    };
  }

  // ---------- settings ----------
  let calib = null;
  const form = $('settings-form');
  function openSettings() {
    show('settings');
    const s = db.settings;
    form.elements.tone.value = s.tone;
    ['echo', 'pan', 'sub'].forEach((k) => { form.elements[k].checked = s[k]; });
    form.elements.vol.value = s.vol;
    paintMidi(); paintLat();
  }
  form.oninput = (e) => {
    const s = db.settings, f = form.elements;
    s.tone = f.tone.value; s.vol = +f.vol.value;
    ['echo', 'pan', 'sub'].forEach((k) => { s[k] = f[k].checked; });
    save();
    audio();
    if (e.target.name === 'tone' || e.target.name === 'pan' || e.target.name === 'vol') { voice('L', 0, 0.9); voice('R', ctx.currentTime + 0.2, 0.9); }
  };
  form.onsubmit = (e) => e.preventDefault();
  function paintLat(msg) {
    const n = { key: 'teclado', touch: 'pantalla', midi: 'MIDI' };
    const on = Object.keys(n).filter((k) => lat[k]).map((k) => `${n[k]}, ${lat[k]} ms`);
    $('lat-status').textContent = msg || (on.length ? 'Descontando: ' + on.join('; ') + '.' : 'Ahora mismo no se descuenta nada.');
  }
  const CAL_N = 16;
  $('lat-btn').onclick = () => {
    endCalib(true);
    const poly = PR.parse('1:1');
    calib = { errs: {} };
    $('lat-pad').hidden = false;
    paintLat('Toca a la vez que cada clic.');
    $('lat-btn').blur();
    startPlayer({ poly, bpm: () => 80, vol: (l) => (l === 'R' ? 1 : 0), cycles: CAL_N });
    calib.timer = setTimeout(() => endCalib(), 250 + CAL_N * 750 + 400);
  };
  function calibTap(perf, input) {
    const t = heard(perf);
    if (Number.isNaN(t)) return;
    let best = null;
    player && player.cycles.forEach((c) => { if (best === null || Math.abs(t - c.start) < Math.abs(best)) best = t - c.start; });
    if (best !== null) (calib.errs[input] = calib.errs[input] || []).push(best * 1000);
  }
  function endCalib(cancel) {
    const c = calib;
    calib = null;
    if (!c) return;
    clearTimeout(c.timer);
    stopPlayer();
    $('lat-pad').hidden = true;
    if (cancel === true) return paintLat();
    const [k, e] = Object.entries(c.errs).sort((a, b) => b[1].length - a[1].length)[0] || [];
    const x = (e || []).slice(3);
    if (x.length < 6) return paintLat('Han llegado pocos golpes. Prueba otra vez y toca en todos los clics.');
    if (PR.sd(x) > 60) return paintLat('Los golpes han salido demasiado irregulares para fiarse. Prueba otra vez.');
    lat[k] = Math.round(PR.median(x));
    saveLat();
    paintLat();
  }
  $('lat-pad').addEventListener('pointerdown', (e) => { e.preventDefault(); if (calib) calibTap(e.timeStamp || performance.now(), 'touch'); });
  $('lat-reset').onclick = () => { lat = { key: 0, touch: 0, midi: 0 }; saveLat(); paintLat(); };

  let rs = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rs);
    rs = setTimeout(() => {
      if (screen === 'item') itemView = lanesView($('item-lanes'), leading(cur.p));
      if (screen === 'play' && take) drawTake(take.state === 'on' ? Math.max(take.last, 0) : undefined);
    }, 150);
  });

  // Test hook, local only.
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    window.__poli = {
      db, hit, openPlay, goPlay, learned, solid, begin, heard, lat, nextTask,
      state: () => ({ screen, take: take && { step: take.step, state: take.state, cyc: take.cyc, bpm: take.bpm, start: take.start, exp: take.exp } }),
      // Plays the current take on its own. err(e): seconds to add to each hit; null skips it.
      auto: (err) => {
        let q = null;
        const w = setInterval(() => {
          if (!q && take && take.state === 'on' && take.exp) { q = take.exp.map((e) => [e, err ? err(e) : 0]).filter((x) => x[1] !== null).map(([e, d]) => ({ e, t: e.t + d })).sort((a, b) => a.t - b.t); }
          if (!take) return clearInterval(w);
          if (!q) return;
          const now = performance.now(), h = heard(now);
          while (q.length && q[0].t <= h) { const x = q.shift(); hit(x.e.lane, now - (h - x.t) * 1000, 'key'); }
          if (!q.length) clearInterval(w);
        }, 4);
      },
    };
  }

  route();
});
