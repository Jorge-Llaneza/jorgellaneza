KV.ready.then(() => {
  'use strict';

  // ---------- the plan ----------
  // The daily plan (plan-estudio-diario.md). keep: never shortened when time is short.
  // ear: what the stage becomes on the weekly ear day. link: the drill on this site for that stage.
  const DEFAULT_PLAN = [
    { id: 'escalas', name: 'Escalas', min: 10, keep: true, bpm: 60, link: '/music/escalas/',
      what: 'Escalas de la fase 1, manos juntas, con metrónomo. Meta: semicorcheas a ♩=60.' },
    { id: 'tecnica', name: 'Técnica', min: 5, bpm: 60,
      what: 'Arpegios o Hanon, lento y con el antebrazo suelto.' },
    { id: 'repertorio', name: 'Repertorio', min: 20,
      what: 'Los pasajes difíciles, lento y por secciones. De corrido, solo al final.' },
    { id: 'lectura', name: 'Lectura a primera vista', min: 10, keep: true, link: '/music/notes/',
      what: 'Material fácil y nuevo, sin parar. Canta la frase antes de tocarla.' },
    { id: 'oido', name: 'Oído', min: 5,
      what: 'Intervalos y dictados melódicos de 2 a 4 compases (Tenuto / Complete Ear Trainer).',
      ear: { name: 'Oído: acordes', what: 'Identifica acordes de oído: mayor, menor, disminuido, aumentado, y luego séptimas.' } },
    { id: 'teoria', name: 'Teoría / armonía', min: 10,
      what: 'Un ejercicio escrito al día, o composición.',
      ear: { name: 'Dictado largo', what: 'Hoy, en lugar de teoría, un dictado melódico largo: escúchalo entero, escribe el ritmo y luego las notas.' } },
  ];
  const LINK_TEXT = { '/music/escalas/': 'Abrir Escalas, que mide lo pareja que sale', '/music/notes/': 'Abrir Notes para leer notas sueltas' };
  const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const DAY_SHORT = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
  const HISTORY_MAX = 500;
  // Overtime beyond this isn't counted as practice (a session left running by mistake).
  const OVER_CAP = 30 * 60000;
  // When the plan is cut short, a stage gets at least this many minutes or none.
  const MIN_STAGE = 3;

  const clone = (x) => JSON.parse(JSON.stringify(x));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const $ = (id) => document.getElementById(id);

  // ---------- storage ----------
  const STORE_KEY = 'music-session-v1';
  const DEFAULTS = {
    plan: clone(DEFAULT_PLAN),
    settings: { flow: 'wait', warn: true, notify: false, volume: 0.7, earDay: -1 },
    history: [],
    run: null,
  };
  const db = load();
  function load() {
    try {
      const raw = JSON.parse(KV.getItem(STORE_KEY));
      if (raw && typeof raw === 'object') {
        return {
          plan: Array.isArray(raw.plan) && raw.plan.length ? raw.plan : clone(DEFAULT_PLAN),
          settings: { ...DEFAULTS.settings, ...raw.settings },
          history: Array.isArray(raw.history) ? raw.history : [],
          run: raw.run && Array.isArray(raw.run.stages) ? raw.run : null,
        };
      }
    } catch (e) { /* missing or corrupt: start fresh */ }
    return clone(DEFAULTS);
  }
  function save() {
    try { KV.setItem(STORE_KEY, JSON.stringify(db)); } catch (e) { /* ignore */ }
  }

  // ---------- screens ----------
  const screens = { plan: $('screen-plan'), run: $('screen-run'), done: $('screen-done') };
  let current = 'plan';
  function show(name) {
    current = name;
    for (const [k, el] of Object.entries(screens)) el.dataset.active = String(k === name);
    window.scrollTo(0, 0);
  }

  const fmtClock = (ms) => {
    const s = Math.max(0, Math.round(ms / 1000));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(r).padStart(2, '0');
  };
  const fmtMin = (ms) => {
    const m = Math.round(ms / 60000);
    if (m < 60) return m + ' min';
    return Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '');
  };
  const planTotal = () => db.plan.reduce((a, s) => a + (+s.min || 0), 0);

  // ---------- fitting the plan to the time there is ----------
  // Stages marked keep stay whole; the rest shrink in proportion, in whole minutes (largest
  // remainder), and drop out if they'd get under MIN_STAGE. If even the kept stages don't fit, they share
  // the time in proportion.
  function fitPlan(avail, earDay) {
    const plan = db.plan.map((s) => {
      const st = { ...s, min: Math.max(0, Math.round(+s.min || 0)) };
      if (earDay && s.ear) { st.name = s.ear.name; st.what = s.ear.what; st.isEar = true; }
      return st;
    }).filter((s) => s.min > 0);
    const total = plan.reduce((a, s) => a + s.min, 0);
    if (!avail || avail >= total) return { stages: plan.map((s) => ({ ...s, orig: s.min })), cut: false, total };
    const kept = plan.filter((s) => s.keep).reduce((a, s) => a + s.min, 0);
    const share = (list, budget) => {
      const sum = list.reduce((a, s) => a + s.min, 0) || 1;
      const raw = list.map((s) => (s.min * budget) / sum);
      const out = raw.map(Math.floor);
      let left = budget - out.reduce((a, b) => a + b, 0);
      raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { out[i]++; left--; } });
      return out;
    };
    let mins;
    if (avail <= kept) {
      const keptList = plan.filter((s) => s.keep);
      const k = share(keptList, avail);
      mins = plan.map((s) => (s.keep ? k[keptList.indexOf(s)] : 0));
    } else {
      // A stage left with under MIN_STAGE minutes isn't worth starting: it drops out and its
      // time goes to the others.
      let rest = plan.filter((s) => !s.keep);
      let r = share(rest, avail - kept);
      while (rest.length > 1 && r.some((m) => m < MIN_STAGE)) {
        const worst = r.indexOf(Math.min(...r));
        rest = rest.filter((_, i) => i !== worst);
        r = share(rest, avail - kept);
      }
      mins = plan.map((s) => (s.keep ? s.min : rest.includes(s) ? r[rest.indexOf(s)] : 0));
    }
    const stages = plan.map((s, i) => ({ ...s, orig: s.min, min: mins[i] }));
    return { stages, cut: true, total, kept, onlyKept: avail <= kept };
  }

  // ---------- plan screen ----------
  let editing = false;
  const todayIsEarDay = () => db.settings.earDay >= 0 && new Date().getDay() === +db.settings.earDay;
  $('ear-day').checked = todayIsEarDay();
  $('avail').value = planTotal();

  function availMin() {
    const v = Math.round(+$('avail').value);
    return Number.isFinite(v) && v > 0 ? v : planTotal();
  }

  function renderPlan() {
    const now = new Date();
    $('today-line').textContent = `Hoy, ${DAYS[now.getDay()]} ${now.getDate()}${$('ear-day').checked ? ' · día de oído' : ''}`;
    const total = planTotal();
    $('plan-title').innerHTML = `${total === 60 ? 'Una hora' : fmtMin(total * 60000)},<br><em>${['cero', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'][db.plan.length] || db.plan.length} ${db.plan.length === 1 ? 'etapa' : 'etapas'}.</em>`;
    const list = $('stages');
    list.textContent = '';
    if (editing) { renderEdit(list); return; }
    const fit = fitPlan(availMin(), $('ear-day').checked);
    const avail = availMin();
    const hint = $('fit-hint');
    if (!fit.cut) hint.textContent = avail > fit.total ? `El plan dura ${fit.total} min; te sobran ${avail - fit.total}.` : `El plan entero: ${fit.total} min.`;
    else if (fit.onlyKept) hint.textContent = `Con ${avail} min solo da para lo que no se recorta, y aun así más corto.`;
    else hint.textContent = `Recortado a ${avail} min: escalas y lectura enteras, lo demás más corto.`;
    for (const s of fit.stages) {
      const li = document.createElement('li');
      li.className = 'stage' + (s.min ? '' : ' off');
      const minHtml = `${s.min}${s.min !== s.orig ? `<s>${s.orig}</s>` : ''}`;
      li.innerHTML = `<div class="st-min" aria-label="${s.min} minutos">${minHtml}</div><div><span class="st-name"></span>${s.keep ? '<span class="st-keep">no se recorta</span>' : ''}<p class="st-what"></p></div>`;
      li.querySelector('.st-name').textContent = s.name;
      const what = li.querySelector('.st-what');
      what.textContent = s.min ? s.what : 'Hoy no da tiempo.';
      if (s.min && s.link) {
        const a = document.createElement('a');
        a.href = s.link;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = LINK_TEXT[s.link] || 'Abrir';
        what.append(' ', a, '.');
      }
      list.appendChild(li);
    }
    $('start').disabled = !fit.stages.some((s) => s.min > 0);
    const r = db.run;
    $('resume-hint').hidden = !r;
    if (r) $('resume-hint').textContent = 'Tienes una sesión a medias: al pulsar empezar sigue donde la dejaste.';
    $('start').innerHTML = (r ? 'Seguir la sesión' : 'Empezar') + ' <kbd>Enter</kbd>';
    renderWeek();
  }

  function renderEdit(list) {
    $('fit-hint').textContent = 'Editando el plan. Los minutos de arriba se ajustan solos al total.';
    db.plan.forEach((s, i) => {
      const li = document.createElement('li');
      li.className = 'stage edit';
      li.innerHTML = `<div><input type="number" min="0" max="180" data-f="min" aria-label="Minutos"></div>
        <div><input type="text" data-f="name" aria-label="Nombre de la etapa"><textarea data-f="what" rows="2" aria-label="Qué hacer"></textarea>
        <div class="st-tools"><label><input type="checkbox" data-f="keep"> no se recorta</label>
        <button type="button" class="link-btn" data-a="up"${i === 0 ? ' disabled' : ''}>Subir</button>
        <button type="button" class="link-btn" data-a="down"${i === db.plan.length - 1 ? ' disabled' : ''}>Bajar</button>
        <button type="button" class="link-btn" data-a="del"${db.plan.length === 1 ? ' disabled' : ''}>Quitar</button></div></div>`;
      li.querySelector('[data-f="min"]').value = s.min;
      li.querySelector('[data-f="name"]').value = s.name;
      li.querySelector('[data-f="what"]').value = s.what || '';
      li.querySelector('[data-f="keep"]').checked = !!s.keep;
      li.addEventListener('change', (e) => {
        const f = e.target.dataset.f;
        if (!f) return;
        if (f === 'min') s.min = clamp(Math.round(+e.target.value || 0), 0, 180);
        else if (f === 'keep') s.keep = e.target.checked;
        else s[f] = e.target.value.trim() || (f === 'name' ? 'Etapa' : '');
        save();
        $('avail').value = planTotal();
        renderPlanTitleOnly();
      });
      li.addEventListener('click', (e) => {
        const a = e.target.dataset.a;
        if (!a) return;
        if (a === 'up' && i > 0) [db.plan[i - 1], db.plan[i]] = [db.plan[i], db.plan[i - 1]];
        else if (a === 'down' && i < db.plan.length - 1) [db.plan[i + 1], db.plan[i]] = [db.plan[i], db.plan[i + 1]];
        else if (a === 'del' && db.plan.length > 1) db.plan.splice(i, 1);
        else return;
        save();
        $('avail').value = planTotal();
        renderPlan();
      });
      list.appendChild(li);
    });
    const li = document.createElement('li');
    li.className = 'stage';
    li.innerHTML = '<div></div><div class="st-tools"><button type="button" class="link-btn" id="add-stage">Añadir una etapa</button><button type="button" class="link-btn" id="restore">Volver al plan original</button></div>';
    list.appendChild(li);
    $('add-stage').addEventListener('click', () => {
      db.plan.push({ id: 'e' + Date.now().toString(36), name: 'Nueva etapa', min: 5, what: '' });
      save();
      $('avail').value = planTotal();
      renderPlan();
    });
    $('restore').addEventListener('click', (e) => {
      const btn = e.target;
      if (!btn.dataset.armed) {
        btn.dataset.armed = '1';
        btn.textContent = '¿Seguro? Se pierden tus cambios. Pulsa otra vez.';
        setTimeout(() => { if (btn.isConnected) { delete btn.dataset.armed; btn.textContent = 'Volver al plan original'; } }, 4000);
        return;
      }
      db.plan = clone(DEFAULT_PLAN);
      save();
      $('avail').value = planTotal();
      renderPlan();
    });
  }
  function renderPlanTitleOnly() {
    const total = planTotal();
    $('plan-title').innerHTML = `${total === 60 ? 'Una hora' : fmtMin(total * 60000)},<br><em>${db.plan.length} ${db.plan.length === 1 ? 'etapa' : 'etapas'}.</em>`;
  }

  $('edit').addEventListener('click', () => {
    editing = !editing;
    $('edit').textContent = editing ? 'Listo' : 'Editar el plan';
    renderPlan();
  });
  $('avail').addEventListener('input', () => { if (!editing) renderPlan(); });
  $('avail').addEventListener('change', () => {
    const v = Math.round(+$('avail').value);
    if (!Number.isFinite(v) || v <= 0) $('avail').value = planTotal();
    else $('avail').value = clamp(v, 5, 240);
    renderPlan();
  });
  $('ear-day').addEventListener('change', renderPlan);

  // ---------- week ----------
  function dayKey(t) { const d = new Date(t); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); }
  function renderWeek() {
    const byDay = new Map();
    for (const h of db.history) byDay.set(dayKey(h.t), (byDay.get(dayKey(h.t)) || 0) + h.ms);
    const now = new Date();
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
    const goal = planTotal() * 60000 || 3600000;
    const box = $('week-bars');
    box.textContent = '';
    let total = 0, days = 0;
    const desc = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      const ms = byDay.get(dayKey(d)) || 0;
      total += ms;
      if (ms > 0) days++;
      const col = document.createElement('div');
      col.className = 'wb' + (dayKey(d) === dayKey(now) ? ' today' : '');
      const h = Math.min(1, ms / goal);
      col.innerHTML = `<b>${ms ? Math.round(ms / 60000) : ''}</b><i class="${ms >= goal * 0.95 ? 'goal' : 'part'}" style="height:${(h * 78).toFixed(1)}px"></i><span>${DAY_SHORT[d.getDay()]}</span>`;
      if (!ms) col.querySelector('i').style.border = '0';
      box.appendChild(col);
      desc.push(`${DAYS[d.getDay()]}: ${Math.round(ms / 60000)} min`);
    }
    box.setAttribute('aria-label', 'Minutos por día esta semana. ' + desc.join(', '));
    $('week-total').textContent = total ? `${fmtMin(total)} en ${days} ${days === 1 ? 'día' : 'días'}` : 'Aún nada esta semana.';
    // Streak: consecutive days with at least 5 minutes, counting back from today (or yesterday, if today is still empty).
    let streak = 0;
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if ((byDay.get(dayKey(d)) || 0) < 300000) d.setDate(d.getDate() - 1);
    while ((byDay.get(dayKey(d)) || 0) >= 300000) { streak++; d.setDate(d.getDate() - 1); }
    $('streak').textContent = streak >= 2 ? `${streak} días seguidos tocando.` : '';
    const list = $('recent');
    list.textContent = '';
    const last = db.history.slice(-5).reverse();
    if (!last.length) {
      const li = document.createElement('li');
      li.className = 'empty';
      li.textContent = 'Aún no hay ninguna. La primera se guarda al terminar.';
      list.appendChild(li);
    }
    for (const h of last) {
      const li = document.createElement('li');
      const when = new Date(h.t).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
      li.innerHTML = `<span>${when}${h.ear ? ' · oído' : ''}</span><b>${fmtMin(h.ms)}</b>`;
      list.appendChild(li);
    }
  }

  // ---------- settings ----------
  const prefs = $('prefs');
  function syncPrefs() {
    const s = db.settings;
    for (const el of prefs.querySelectorAll('input[name="flow"]')) el.checked = el.value === s.flow;
    prefs.elements.warn.checked = !!s.warn;
    prefs.elements.notify.checked = !!s.notify && typeof Notification !== 'undefined' && Notification.permission === 'granted';
    prefs.elements.volume.value = s.volume;
    prefs.elements.earDay.value = String(s.earDay);
    $('flow-hint').textContent = s.flow === 'wait'
      ? 'Si estás a mitad de frase, acábala: el reloj sigue contando en rojo lo que te pasas hasta que pulses siguiente.'
      : 'La siguiente etapa empieza sola al sonar la campana.';
  }
  prefs.addEventListener('change', (e) => {
    const el = e.target, s = db.settings;
    if (el.name === 'flow') s.flow = el.value;
    else if (el.name === 'warn') s.warn = el.checked;
    else if (el.name === 'volume') { s.volume = +el.value; if (master) master.gain.value = s.volume; }
    else if (el.name === 'earDay') { s.earDay = +el.value; $('ear-day').checked = todayIsEarDay(); renderPlan(); }
    else if (el.name === 'notify') {
      if (el.checked && typeof Notification !== 'undefined') {
        Notification.requestPermission().then((p) => { s.notify = p === 'granted'; save(); syncPrefs(); });
        return;
      }
      s.notify = false;
    }
    save();
    syncPrefs();
    if (run) reschedule();
  });
  if (typeof Notification === 'undefined') prefs.elements.notify.closest('label').hidden = true;
  $('test-sound').addEventListener('click', () => { const c = audio(); if (c) bell(c.currentTime + 0.05, 'end'); });

  // ---------- audio ----------
  let actx = null, master = null;
  function audio() {
    if (!actx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      actx = new C();
      master = actx.createGain();
      master.connect(actx.destination);
      // Sound often only starts after a tap: book the bells as soon as it does.
      actx.onstatechange = () => {
        if (run && run.seg != null && actx.state === 'running') reschedule();
        else updateSoundNote();
      };
    }
    if (actx.state === 'suspended') actx.resume();
    master.gain.value = db.settings.volume;
    return actx;
  }
  // Bells are booked on the audio clock, which keeps time even when the browser throttles a
  // background tab's timers, so the change of stage still sounds on time.
  const booked = [];
  function tone(at, freq, dur, gain, type) {
    const c = actx;
    const o = c.createOscillator();
    o.type = type || 'sine';
    o.frequency.value = freq;
    const g = c.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(gain, at + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0004, at + dur);
    o.connect(g).connect(master);
    o.start(at);
    o.stop(at + dur + 0.05);
    booked.push(o);
  }
  // A small bell: fundamental plus an inharmonic partial.
  function ding(at, f, dur, gain) {
    tone(at, f, dur, gain);
    tone(at, f * 2.76, dur * 0.45, gain * 0.25);
    tone(at, f * 5.4, dur * 0.2, gain * 0.08);
  }
  function bell(at, kind) {
    if (!actx) return;
    if (kind === 'warn') ding(at, 880, 0.9, 0.18);
    else if (kind === 'end') { ding(at, 659.3, 1.6, 0.35); ding(at + 0.28, 784, 1.6, 0.35); ding(at + 0.56, 1046.5, 2.2, 0.35); }
    else { [523.3, 659.3, 784, 1046.5].forEach((f, i) => ding(at + i * 0.22, f, 2.4, 0.3)); }
  }
  function cancelBooked() {
    const t = actx ? actx.currentTime : 0;
    while (booked.length) {
      const o = booked.pop();
      try { if (actx) o.stop(t); } catch (e) { /* already stopped */ }
    }
  }

  // ---------- metronome ----------
  const metro = { on: false, bpm: 60, next: 0, timer: 0, beat: 0 };
  function metroTick() {
    if (!metro.on || !actx) return;
    const ahead = actx.currentTime + 0.12;
    while (metro.next < ahead) {
      const at = metro.next;
      const accent = metro.beat % 4 === 0;
      const o = actx.createOscillator();
      o.frequency.value = accent ? 1760 : 1320;
      const g = actx.createGain();
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(accent ? 0.5 : 0.32, at + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0004, at + 0.05);
      o.connect(g).connect(master);
      o.start(at);
      o.stop(at + 0.06);
      metro.next += 60 / metro.bpm;
      metro.beat++;
    }
  }
  function setMetro(on) {
    metro.on = on && !!audio();
    clearInterval(metro.timer);
    if (metro.on) {
      metro.next = actx.currentTime + 0.08;
      metro.beat = 0;
      metro.timer = setInterval(metroTick, 25);
      metroTick();
    }
    $('metro-toggle').setAttribute('aria-pressed', String(metro.on));
  }
  function setBpm(v) {
    metro.bpm = clamp(Math.round(v), 30, 240);
    $('metro-bpm').textContent = metro.bpm;
    if (run) {
      const st = run.stages[run.idx];
      st.bpm = metro.bpm;
      // Remember it in the plan too, so the stage opens at that tempo next time.
      const p = db.plan.find((x) => x.id === st.id);
      if (p) p.bpm = metro.bpm;
      save();
    }
  }
  $('metro-toggle').addEventListener('click', () => setMetro(!metro.on));
  $('metro-down').addEventListener('click', () => setBpm(metro.bpm - (metro.bpm > 120 ? 4 : 2)));
  $('metro-up').addEventListener('click', () => setBpm(metro.bpm + (metro.bpm >= 120 ? 4 : 2)));

  // ---------- the session ----------
  // run: { stages: [{id, name, what, min, link, bpm, keep}], idx, acc (ms counted this visit before
  // the running stretch), seg (Date.now() when the running stretch began, or null when paused),
  // base: [ms counted in earlier visits to each stage], start, ear (weekly ear day) }
  let run = db.run;
  let raf = 0, timer = 0, wakeLock = null;
  const now = () => Date.now();
  const stageMs = (i) => run.stages[i].min * 60000;
  const elapsed = () => run.acc + (run.seg != null ? now() - run.seg : 0);

  function startSession() {
    if (run) { openRun(); return; }
    const fit = fitPlan(availMin(), $('ear-day').checked);
    const stages = fit.stages.filter((s) => s.min > 0).map((s) => ({ id: s.id, name: s.name, what: s.what, min: s.min, link: s.link || null, bpm: s.bpm || null, keep: !!s.keep }));
    if (!stages.length) return;
    run = { stages, idx: 0, acc: 0, seg: null, base: stages.map(() => 0), start: now(), ear: $('ear-day').checked };
    db.run = run;
    save();
    audio();
    if (db.settings.notify && typeof Notification !== 'undefined' && Notification.permission === 'default') Notification.requestPermission();
    enterStage(0, true);
    resume();
    openRun();
  }
  function openRun() {
    $('timeline').textContent = '';
    editing = false;
    $('edit').textContent = 'Editar el plan';
    show('run');
    renderRun();
    loop();
    keepAwake();
  }

  function enterStage(i, fresh) {
    run.idx = i;
    run.acc = 0;
    if (fresh) run.base[i] = run.base[i] || 0;
    const st = run.stages[i];
    setMetro(false);
    metro.bpm = st.bpm || metro.bpm || 60;
    $('metro-bpm').textContent = metro.bpm;
  }
  // Leaving a stage adds this visit's time (with overtime capped) to what it already had.
  function leaveStage() {
    const e = Math.min(elapsed(), stageMs(run.idx) + OVER_CAP);
    run.base[run.idx] += e;
    run.acc = 0;
  }
  function pause() {
    if (!run || run.seg == null) return;
    run.acc += now() - run.seg;
    run.seg = null;
    cancelBooked();
    setMetro(false);
    save();
    renderRun();
  }
  function resume() {
    if (!run || run.seg != null) return;
    run.seg = now();
    save();
    reschedule();
    renderRun();
  }
  function next() {
    if (!run) return;
    const running = run.seg != null;
    leaveStage();
    if (run.idx >= run.stages.length - 1) { finishSession(); return; }
    enterStage(run.idx + 1);
    run.seg = running ? now() : null;
    save();
    reschedule();
    renderRun();
  }
  function prev() {
    if (!run || run.idx === 0) return;
    const running = run.seg != null;
    leaveStage();
    enterStage(run.idx - 1);
    run.seg = running ? now() : null;
    save();
    reschedule();
    renderRun();
  }

  // Book the bells still to come for this stage (and, if stages follow on by themselves, for the
  // rest of the session) on the audio clock.
  function reschedule() {
    cancelBooked();
    clearTimeout(timer);
    if (!run || run.seg == null || !actx || actx.state !== 'running') { updateSoundNote(); return; }
    updateSoundNote();
    const t0 = actx.currentTime;
    let left = stageMs(run.idx) - elapsed();
    let i = run.idx;
    const warnOn = db.settings.warn;
    while (true) {
      if (left > 0) {
        if (warnOn && left > 61000 && stageMs(i) >= 3 * 60000) bell(t0 + (left - 60000) / 1000, 'warn');
        bell(t0 + left / 1000, i === run.stages.length - 1 ? 'last' : 'end');
      }
      if (db.settings.flow !== 'auto' || i >= run.stages.length - 1) break;
      i++;
      left += stageMs(i);
    }
    // A timer as well, for the system notification and the screen (timers may run late in a hidden tab; the bells don't).
    const rem = stageMs(run.idx) - elapsed();
    if (rem > 0) timer = setTimeout(onStageEnd, rem + 30);
  }
  function onStageEnd() {
    if (!run || run.seg == null) return;
    const st = run.stages[run.idx];
    const nxt = run.stages[run.idx + 1];
    if (navigator.vibrate) navigator.vibrate([180, 90, 180]);
    if (db.settings.notify && document.hidden && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        new Notification(nxt ? `Ahora: ${nxt.name}` : 'Sesión terminada', {
          body: nxt ? `${st.name} ha terminado. ${nxt.min} min de ${nxt.name.toLowerCase()}.` : `${st.name} ha terminado.`,
          icon: 'icon-192.png', tag: 'music-session',
        });
      } catch (e) { /* some browsers only allow notifications from a service worker */ }
    }
    if (db.settings.flow === 'auto') advanceAuto();
    renderRun();
  }
  // In "auto" a stage that has run out hands its extra time to the next one, as many times as needed
  // (after a reload or a long while hidden several may have gone by).
  function advanceAuto() {
    if (!run || db.settings.flow !== 'auto' || run.seg == null) return;
    let changed = false;
    while (elapsed() >= stageMs(run.idx)) {
      const over = elapsed() - stageMs(run.idx);
      run.base[run.idx] += stageMs(run.idx);
      if (run.idx >= run.stages.length - 1) {
        // Already counted in full: nothing more for finishSession to add.
        run.acc = 0;
        run.seg = null;
        finishSession();
        return;
      }
      enterStage(run.idx + 1);
      run.seg = now() - over;
      changed = true;
    }
    if (changed) { save(); reschedule(); }
  }

  function finishSession() {
    if (!run) return;
    leaveStage();
    cancelBooked();
    clearTimeout(timer);
    setMetro(false);
    const r = run;
    const total = r.base.reduce((a, b) => a + b, 0);
    run = null;
    db.run = null;
    if (total >= 60000) {
      db.history.push({
        t: r.start, end: now(), ms: Math.round(total), ear: !!r.ear,
        stages: r.stages.map((s, i) => ({ name: s.name, plan: s.min, ms: Math.round(r.base[i]) })),
      });
      if (db.history.length > HISTORY_MAX) db.history.splice(0, db.history.length - HISTORY_MAX);
    }
    save();
    releaseAwake();
    renderDone(r, total);
    show('done');
  }

  function renderDone(r, total) {
    const planned = r.stages.reduce((a, s) => a + s.min, 0) * 60000;
    $('d-eyebrow').textContent = new Date(r.start).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }) + (r.ear ? ' · día de oído' : '');
    $('d-title').textContent = total >= planned * 0.97 ? `${fmtMin(total)}. Hecho.` : `${fmtMin(total)} de ${fmtMin(planned)}.`;
    let html = '<thead><tr><th>Etapa</th><th class="num">Plan</th><th class="num">Tocado</th></tr></thead><tbody>';
    r.stages.forEach((s, i) => {
      const ms = r.base[i];
      const short = ms < s.min * 60000 * 0.9;
      html += `<tr class="${short ? 'short' : ''}"><td></td><td class="num">${s.min} min</td><td class="num">${fmtClock(ms)}</td></tr>`;
    });
    html += `</tbody><tfoot><tr><td>Total</td><td class="num">${fmtMin(planned)}</td><td class="num">${fmtClock(total)}</td></tr></tfoot>`;
    const tb = $('d-table');
    tb.innerHTML = html;
    tb.querySelectorAll('tbody tr').forEach((tr, i) => { tr.firstChild.textContent = r.stages[i].name; });
    const skipped = r.stages.filter((s, i) => s.keep && r.base[i] < s.min * 60000 * 0.9).map((s) => s.name.toLowerCase());
    $('d-note').textContent = total < 60000
      ? 'Menos de un minuto: no se guarda en la semana.'
      : skipped.length
        ? `Ojo: ${skipped.join(' y ')} se ${skipped.length === 1 ? 'quedó' : 'quedaron'} corta${skipped.length === 1 ? '' : 's'}, y son lo que no se recorta.`
        : 'Guardada en tu semana.';
  }

  // ---------- drawing the session ----------
  function renderRun() {
    if (!run) return;
    advanceAuto();
    if (!run) return;
    const st = run.stages[run.idx];
    const n = run.stages.length;
    $('r-step').textContent = `Etapa ${run.idx + 1} de ${n}${run.ear ? ' · día de oído' : ''}`;
    $('r-name').textContent = st.name;
    $('r-what').textContent = st.what || '';
    const link = $('r-link');
    link.hidden = !st.link;
    if (st.link) {
      link.textContent = '';
      const a = document.createElement('a');
      a.href = st.link;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = (LINK_TEXT[st.link] || 'Abrir') + ' (en otra pestaña: aquí el tiempo sigue)';
      link.appendChild(a);
    }
    const nx = run.stages[run.idx + 1];
    $('r-next').innerHTML = nx ? `Después: <b></b> · ${nx.min} min` : 'Es la última etapa.';
    if (nx) $('r-next').querySelector('b').textContent = nx.name;
    $('pause').innerHTML = (run.seg == null ? (elapsed() > 0 ? 'Seguir' : 'Empezar') : 'Pausa') + ' <kbd>Espacio</kbd>';
    $('next').innerHTML = (run.idx === n - 1 ? 'Terminar' : 'Siguiente etapa') + ' <kbd>&rarr;</kbd>';
    $('prev').hidden = run.idx === 0;
    $('metro-bpm').textContent = metro.bpm;
    // Timeline: one segment per stage, as wide as its minutes.
    const tl = $('timeline');
    if (tl.childElementCount !== n) {
      tl.textContent = '';
      run.stages.forEach((s) => { const i = document.createElement('i'); i.style.flex = String(s.min); i.title = `${s.name} · ${s.min} min`; tl.appendChild(i); });
    }
    [...tl.children].forEach((el, i) => { el.className = i < run.idx ? 'done' : i === run.idx ? 'now' : ''; });
    tick();
    updateSoundNote();
  }
  function tick() {
    if (!run) return;
    const e = elapsed();
    const total = stageMs(run.idx);
    const left = total - e;
    const clock = $('clock');
    clock.classList.toggle('paused', run.seg == null);
    clock.classList.toggle('over', left < 0);
    // Counting down shows the second we're in (ceil); overtime counts up whole seconds.
    const shown = left > 0 ? Math.ceil(left / 1000) : Math.floor(-left / 1000);
    $('clock-time').textContent = (left < 0 ? '+' : '') + fmtClock(shown * 1000);
    let sub = '';
    if (run.seg == null) sub = e > 0 ? 'En pausa' : 'Pulsa empezar cuando estés sentado';
    else if (left < 0) sub = 'Tiempo cumplido: acaba la frase y pasa a la siguiente';
    else if (left <= 60000) sub = 'Último minuto';
    const sessionLeft = run.stages.slice(run.idx).reduce((a, s) => a + s.min * 60000, 0) - Math.min(e, total);
    if (!sub) sub = `Quedan ${fmtMin(sessionLeft)} de sesión`;
    $('clock-sub').textContent = sub;
    const p = clamp(e / total, 0, 1);
    $('bar-fill').style.width = (p * 100).toFixed(2) + '%';
    const nowSeg = $('timeline').children[run.idx];
    if (nowSeg) nowSeg.style.setProperty('--p', (p * 100).toFixed(1) + '%');
    document.title = run.seg == null ? `En pausa · ${run.stages[run.idx].name}` : `${left < 0 ? '+' : ''}${fmtClock(shown * 1000)} · ${run.stages[run.idx].name}`;
  }
  function loop() {
    cancelAnimationFrame(raf);
    const step = () => {
      if (!run || current !== 'run') { document.title = 'Sesión · una hora de piano por etapas'; return; }
      if (db.settings.flow === 'auto' && run.seg != null && elapsed() >= stageMs(run.idx)) renderRun();
      else tick();
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  function updateSoundNote() {
    const off = !!run && run.seg != null && (!actx || actx.state !== 'running');
    $('sound-off').hidden = !off;
  }
  $('sound-on').addEventListener('click', () => {
    const c = audio();
    if (!c) return;
    c.resume().then(() => { reschedule(); });
  });

  // Keep the screen on while practising (the phone sits on the music stand).
  async function keepAwake() {
    if (!('wakeLock' in navigator) || wakeLock || document.hidden) return;
    try {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } catch (e) { /* not allowed (battery saver, iframe): the screen may turn off */ }
  }
  function releaseAwake() {
    if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    if (run && current === 'run') {
      keepAwake();
      renderRun();
      if (actx && actx.state === 'running') reschedule();
    }
  });

  // ---------- buttons and keys ----------
  $('start').addEventListener('click', startSession);
  $('pause').addEventListener('click', () => {
    audio();
    if (run.seg == null) resume(); else pause();
  });
  $('next').addEventListener('click', () => { audio(); next(); });
  $('prev').addEventListener('click', () => { audio(); prev(); });
  $('finish').addEventListener('click', (e) => {
    const btn = e.target;
    if (!btn.dataset.armed) {
      btn.dataset.armed = '1';
      btn.textContent = '¿Terminar ya? Pulsa otra vez';
      setTimeout(() => { delete btn.dataset.armed; btn.textContent = 'Terminar la sesión'; }, 4000);
      return;
    }
    delete btn.dataset.armed;
    btn.textContent = 'Terminar la sesión';
    finishSession();
  });
  $('back').addEventListener('click', () => { show('plan'); renderPlan(); });

  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (current === 'plan' && e.key === 'Enter' && tag !== 'button' && !editing) { e.preventDefault(); startSession(); }
    else if (current === 'run') {
      if (e.key === ' ' && tag !== 'button') { e.preventDefault(); $('pause').click(); }
      else if (e.key === 'ArrowRight' || e.key === 'n' || e.key === 'N') $('next').click();
      else if (e.key === 'ArrowLeft') { if (run && run.idx > 0) $('prev').click(); }
      else if (e.key === 'm' || e.key === 'M') $('metro-toggle').click();
      else if (e.key === '+') $('metro-up').click();
      else if (e.key === '-') $('metro-down').click();
    } else if (current === 'done' && e.key === 'Enter' && tag !== 'button') { e.preventDefault(); $('back').click(); }
  });

  syncPrefs();
  renderPlan();
  // A session left open (reload, phone locked): go straight back to it. The browser won't play
  // sound until the page is touched again, so the bells wait for that.
  if (run) {
    if (run.stages[run.idx]) { metro.bpm = run.stages[run.idx].bpm || 60; openRun(); }
    else { run = null; db.run = null; save(); }
  }
});
