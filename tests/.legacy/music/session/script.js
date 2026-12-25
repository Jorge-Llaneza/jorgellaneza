KV.ready.then(() => {
  'use strict';

  // ---------- the plan ----------
  // The daily plan (plan-estudio-diario.md). min: minutes in the 80-minute plan. low: minutes when
  // there are only the sum of lows (50) in all. w: share of each minute over the plan's length (they add up
  // to 1). fixed: always min, whatever the time. emerg: minutes in the emergency plan, used when there
  // isn't time even for the lows. block: longest stretch before a rest (only above BLOCK_FROM min).
  // keep: the plan says not to cut it (the end screen warns if it fell short). ear: what the stage
  // becomes on the weekly ear day. link: the drill on this site for that stage.
  const DEFAULT_PLAN = [
    { id: 'escalas', name: 'Escalas', min: 10, low: 6, w: 0.1, emerg: 10, keep: true, bpm: 60, link: '/music/escalas/',
      what: 'Escalas de la fase 1, manos juntas, con metrónomo. Meta: semicorcheas a ♩=60.' },
    { id: 'tecnica', name: 'Técnica', min: 5, low: 2, w: 0.2, emerg: 0, bpm: 60,
      what: 'Arpegios o Hanon, lento y con el antebrazo suelto.' },
    { id: 'repertorio', name: 'Repertorio', min: 20, low: 4, w: 0.5, emerg: 0, block: 25,
      what: 'Los pasajes difíciles, lento y por secciones. De corrido, solo al final.' },
    { id: 'lectura', name: 'Lectura a primera vista', min: 10, low: 5, w: 0.1, emerg: 5, keep: true, link: '/music/notes/',
      what: 'Material fácil y nuevo, sin parar. Canta la frase antes de tocarla.' },
    { id: 'oido', name: 'Oído', min: 5, low: 3, w: 0.1, emerg: 0,
      what: 'Intervalos y dictados melódicos de 2 a 4 compases (Tenuto / Complete Ear Trainer).',
      ear: { name: 'Oído: acordes', what: 'Identifica acordes de oído: mayor, menor, disminuido, aumentado, y luego séptimas.' } },
    { id: 'canto', name: 'Afinar el canto', min: 10, low: 10, w: 0, emerg: 0, fixed: true,
      what: 'Da la nota en el piano y cántala; luego escalas e intervalos cantados, comprobando con el piano. Siempre 10 min.', link: '/music/canto/' },
    { id: 'teoria', name: 'Teoría / armonía', min: 10, low: 10, w: 0, emerg: 10, fixed: true,
      what: 'Un ejercicio escrito al día, o composición. Es la lección diaria: siempre 10 min.',
      ear: { name: 'Dictado largo', what: 'Hoy, en lugar de teoría, un dictado melódico largo: escúchalo entero, escribe el ritmo y luego las notas.' } },
    { id: 'arreglo', name: 'Arreglar / componer', min: 10, low: 10, w: 0, emerg: 0, fixed: true,
      what: 'Arregla una pieza o sigue una composición tuya. Siempre 10 min.' },
  ];
  // Stages added to the plan after it was first saved: plans saved before PLAN_V get them once.
  const PLAN_V = 2;
  const ADDED = [{ id: 'canto', after: 'oido' }, { id: 'arreglo', after: null }];
  // Long repertoire is split into blocks with a rest between them (forearm tension) above this many minutes.
  const BLOCK_FROM = 75;
  const REST_MIN = 2;
  const REST_STAGE = { id: 'pausa', name: 'Pausa', rest: true,
    what: 'Levántate y suelta brazos, hombros y muñecas. Nada de piano: vuelves con el antebrazo suelto.' };
  const LINK_TEXT = { '/music/escalas/': 'Abrir Escalas, que mide lo pareja que sale', '/music/notes/': 'Abrir Notes para leer notas sueltas', '/music/canto/': 'Abrir Canto, que mide la afinación en cents' };
  const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const DAY_SHORT = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
  const HISTORY_MAX = 500;
  // Overtime beyond this isn't counted as practice (a session left running by mistake).
  const OVER_CAP = 30 * 60000;

  const clone = (x) => JSON.parse(JSON.stringify(x));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const num = (v) => (Number.isFinite(+v) && +v > 0 ? +v : 0);
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  // Minutes may be halves: 3,5.
  const fmtM = (m) => String(Math.round(m * 2) / 2).replace('.', ',');
  const $ = (id) => document.getElementById(id);

  // ---------- storage ----------
  const STORE_KEY = 'music-session-v1';
  const DEFAULTS = {
    planV: PLAN_V,
    plan: clone(DEFAULT_PLAN),
    settings: { flow: 'wait', warn: true, notify: false, volume: 0.7, earDay: -1, round5: false },
    history: [],
    run: null,
  };
  const db = load();
  function load() {
    try {
      const raw = JSON.parse(KV.getItem(STORE_KEY));
      if (raw && typeof raw === 'object') {
        return {
          planV: PLAN_V,
          plan: Array.isArray(raw.plan) && raw.plan.length ? addStages(raw.plan.map(migrateStage).map(addLink), +raw.planV || 1) : clone(DEFAULT_PLAN),
          settings: { ...DEFAULTS.settings, ...raw.settings },
          history: Array.isArray(raw.history) ? raw.history : [],
          run: raw.run && Array.isArray(raw.run.stages) ? raw.run : null,
        };
      }
    } catch (e) { /* missing or corrupt: start fresh */ }
    return clone(DEFAULTS);
  }
  // Plans saved before the time formula had no low/w/emerg: take them from the default stage with
  // the same id, and the texts too if they were never edited. A stage of the user's own stays as it
  // is when time is short and gets nothing extra.
  function migrateStage(s) {
    if (s.low !== undefined) return s;
    const d = DEFAULT_PLAN.find((x) => x.id === s.id);
    if (!d) return { ...s, low: s.min, w: 0, emerg: 0 };
    const out = { ...s, low: d.low, w: d.w, emerg: d.emerg };
    for (const k of ['fixed', 'block', 'keep']) if (d[k] !== undefined) out[k] = d[k];
    if (+s.min === d.min) out.what = d.what;
    return out;
  }
  // Links to drills added after a plan was saved (canto) reach the stored stage with the same id.
  function addLink(s) {
    const d = DEFAULT_PLAN.find((x) => x.id === s.id);
    return d && d.link && s.link === undefined ? { ...s, link: d.link } : s;
  }
  function addStages(plan, v) {
    if (v >= PLAN_V) return plan;
    for (const a of ADDED) {
      if (plan.some((s) => s.id === a.id)) continue;
      const st = clone(DEFAULT_PLAN.find((x) => x.id === a.id));
      const at = a.after ? plan.findIndex((s) => s.id === a.after) : -1;
      if (at >= 0) plan.splice(at + 1, 0, st); else plan.push(st);
    }
    return plan;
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
  // The plan's formula, with T the minutes there are, base the plan's length and floor the fixed
  // stages plus every other stage's low:
  //   T > base:          stage = min + w · (T − base)        (fixed stages stay at min)
  //   floor ≤ T < base:  stage = low + (min − low) · (T − floor) / (base − floor)
  //   T < floor:         the emergency plan (each stage's emerg), shrunk in proportion if even that doesn't fit.
  // Minutes go in halves (or fives, with round5) by largest remainder, so they still add up.
  function roundShare(raw, step) {
    const units = raw.map((r) => r / step);
    const out = units.map(Math.floor);
    let left = Math.round(sum(units)) - sum(out);
    units.map((u, i) => [u - Math.floor(u), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { out[i]++; left--; } });
    return out.map((u) => u * step);
  }
  function fitPlan(avail, earDay) {
    const plan = db.plan.map((s) => {
      const min = num(s.min);
      const st = { ...s, min, low: s.fixed ? min : clamp(s.low === undefined ? min : num(s.low), 0, min), w: num(s.w), emerg: num(s.emerg) };
      if (earDay && s.ear) { st.name = s.ear.name; st.what = s.ear.what; st.isEar = true; }
      return st;
    }).filter((s) => s.min > 0);
    const total = sum(plan.map((s) => s.min));
    const floor = sum(plan.map((s) => s.low));
    const flex = plan.filter((s) => !s.fixed);
    const T = avail || total;
    let mode, raw;
    if (T === total || !flex.length) { mode = 'base'; raw = plan.map((s) => s.min); }
    else if (T > total) {
      mode = 'more';
      const W = sum(flex.map((s) => s.w));
      const M = sum(flex.map((s) => s.min));
      raw = plan.map((s) => (s.fixed ? s.min : s.min + (T - total) * (W ? s.w / W : s.min / M)));
    } else if (T >= floor) {
      mode = 'less';
      const f = total === floor ? 1 : (T - floor) / (total - floor);
      raw = plan.map((s) => s.low + (s.min - s.low) * f);
    } else {
      mode = 'emerg';
      let e = plan.map((s) => s.emerg);
      if (!sum(e)) e = plan.map((s) => s.low);
      const et = sum(e);
      // Too short even for that: fixed stages keep their time if they fit, the rest share what's left.
      const ef = sum(plan.map((s, i) => (s.fixed ? e[i] : 0)));
      if (et <= T) raw = e;
      else if (ef < T && et > ef) raw = e.map((x, i) => (plan[i].fixed ? x : (x * (T - ef)) / (et - ef)));
      else raw = e.map((x) => (x * T) / et);
    }
    const mins = roundShare(raw, db.settings.round5 ? 5 : 0.5);
    // Long stretches (repertoire) go in blocks with a rest between them.
    const stages = [];
    let split = false;
    plan.forEach((s, i) => {
      const m = mins[i];
      const blk = num(s.block);
      if (!blk || m <= blk || T <= BLOCK_FROM) { stages.push({ ...s, orig: s.min, min: m }); return; }
      split = true;
      const n = Math.ceil(m / blk);
      const play = m - REST_MIN * (n - 1);
      const each = Math.round((play / n) * 2) / 2;
      for (let k = 0; k < n; k++) {
        const last = k === n - 1;
        stages.push({ ...s, name: `${s.name} · ${k + 1} de ${n}`, orig: null, min: last ? play - each * (n - 1) : each,
          what: last ? s.what : 'Los pasajes difíciles, lento y por secciones. Pausa al acabar el bloque.' });
        if (!last) stages.push({ ...REST_STAGE, orig: null, min: REST_MIN });
      }
    });
    return { stages, mode, total, floor, split, emergTotal: mode === 'emerg' ? sum(mins) : 0 };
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
    const fixedNames = fit.stages.filter((s) => s.fixed && s.min).map((s) => `${s.name.toLowerCase()} en ${fmtM(s.min)}`);
    const fixedTxt = fixedNames.length ? `; ${fixedNames.join(' y ')}, como siempre` : '';
    if (fit.mode === 'base') hint.textContent = `El plan entero: ${fit.total} min.`;
    else if (fit.mode === 'more') hint.textContent = `Con ${avail} min: lo que pasa de ${fit.total} se reparte según el peso de cada etapa (sobre todo repertorio)${fixedTxt}.`;
    else if (fit.mode === 'less') hint.textContent = `Recortado a ${avail} min: repertorio es lo primero que encoge; escalas y lectura casi no se tocan${fixedTxt}.`;
    else hint.textContent = `Con menos de ${fit.floor} min no da para todo: plan de emergencia de ${fmtM(fit.emergTotal)} min.`;
    if (fit.split) hint.textContent += ` Repertorio va en bloques de como mucho 25 min, con ${REST_MIN} de pausa entre ellos.`;
    for (const s of fit.stages) {
      const li = document.createElement('li');
      li.className = 'stage' + (s.min ? '' : ' off') + (s.rest ? ' rest' : '');
      const minHtml = `${fmtM(s.min)}${s.orig != null && s.min !== s.orig ? `<s>${fmtM(s.orig)}</s>` : ''}`;
      const badge = s.fixed ? 'siempre igual' : s.keep ? 'no la recortes' : '';
      li.innerHTML = `<div class="st-min" aria-label="${fmtM(s.min)} minutos">${minHtml}</div><div><span class="st-name"></span>${badge ? `<span class="st-keep">${badge}</span>` : ''}<p class="st-what"></p></div>`;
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
    $('fit-hint').textContent = 'Editando el plan. El número grande son los minutos del plan base; debajo, cuántos le quedan en el mínimo, qué parte se lleva de cada minuto extra (0 a 1) y cuántos tiene en el plan de emergencia.';
    db.plan.forEach((s, i) => {
      const li = document.createElement('li');
      li.className = 'stage edit';
      li.innerHTML = `<div><input type="number" min="0" max="180" data-f="min" aria-label="Minutos en el plan base"></div>
        <div><input type="text" data-f="name" aria-label="Nombre de la etapa"><textarea data-f="what" rows="2" aria-label="Qué hacer"></textarea>
        <div class="st-tools st-nums"><label>en el mínimo <input type="number" min="0" max="180" step="0.5" data-f="low"></label>
        <label>peso extra <input type="number" min="0" max="1" step="0.05" data-f="w"></label>
        <label>emergencia <input type="number" min="0" max="60" step="0.5" data-f="emerg"></label>
        <label><input type="checkbox" data-f="fixed"> siempre igual</label></div>
        <div class="st-tools">
        <button type="button" class="link-btn" data-a="up"${i === 0 ? ' disabled' : ''}>Subir</button>
        <button type="button" class="link-btn" data-a="down"${i === db.plan.length - 1 ? ' disabled' : ''}>Bajar</button>
        <button type="button" class="link-btn" data-a="del"${db.plan.length === 1 ? ' disabled' : ''}>Quitar</button></div></div>`;
      li.querySelector('[data-f="min"]').value = s.min;
      li.querySelector('[data-f="name"]').value = s.name;
      li.querySelector('[data-f="what"]').value = s.what || '';
      li.querySelector('[data-f="low"]').value = s.low === undefined ? s.min : s.low;
      li.querySelector('[data-f="w"]').value = s.w || 0;
      li.querySelector('[data-f="emerg"]').value = s.emerg || 0;
      li.querySelector('[data-f="fixed"]').checked = !!s.fixed;
      li.querySelector('[data-f="low"]').disabled = !!s.fixed;
      li.querySelector('[data-f="w"]').disabled = !!s.fixed;
      li.addEventListener('change', (e) => {
        const f = e.target.dataset.f;
        if (!f) return;
        if (f === 'min') s.min = clamp(Math.round(+e.target.value || 0), 0, 180);
        else if (f === 'low') s.low = clamp(Math.round(num(e.target.value) * 2) / 2, 0, 180);
        else if (f === 'emerg') s.emerg = clamp(Math.round(num(e.target.value) * 2) / 2, 0, 60);
        else if (f === 'w') s.w = clamp(num(e.target.value), 0, 1);
        else if (f === 'fixed') {
          s.fixed = e.target.checked;
          li.querySelector('[data-f="low"]').disabled = s.fixed;
          li.querySelector('[data-f="w"]').disabled = s.fixed;
        }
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
      db.plan.push({ id: 'e' + Date.now().toString(36), name: 'Nueva etapa', min: 5, low: 5, w: 0, emerg: 0, what: '' });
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
    prefs.elements.round5.checked = !!s.round5;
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
    else if (el.name === 'round5') { s.round5 = el.checked; renderPlan(); }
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
      // A compressor lets the stage-change bell be loud over a piano without clipping.
      const comp = actx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.knee.value = 6;
      comp.ratio.value = 6;
      comp.attack.value = 0.002;
      comp.release.value = 0.2;
      master.connect(comp).connect(actx.destination);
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
  // When the bell being booked starts: a bell that has started is left to ring out.
  let bellAt = 0;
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
    booked.push({ o, at: bellAt });
  }
  // A small bell: fundamental plus an inharmonic partial.
  function ding(at, f, dur, gain) {
    tone(at, f, dur, gain);
    tone(at, f * 2.76, dur * 0.45, gain * 0.25);
    tone(at, f * 5.4, dur * 0.2, gain * 0.08);
  }
  // A brighter, louder strike for the change of stage: a triangle an octave up cuts through a piano.
  function strike(at, f, dur, gain) {
    ding(at, f, dur, gain);
    tone(at, f * 2, dur * 0.6, gain * 0.4, 'triangle');
  }
  function bell(at, kind) {
    if (!actx) return;
    bellAt = at;
    if (kind === 'warn') { ding(at, 880, 0.9, 0.18); return; }
    // Change of stage: a low strike for body, then a rising E-G-C played twice and a held top C,
    // about three seconds in all, so it's heard over the piano.
    const notes = kind === 'end' ? [659.3, 784, 1046.5] : [523.3, 659.3, 784, 1046.5];
    tone(at, 261.6, 1.8, 0.5);
    for (const round of [0, 1]) {
      const t = at + round * (notes.length * 0.17 + 0.45);
      notes.forEach((f, i) => strike(t + i * 0.17, f, round ? 1.4 : 0.9, 0.6));
    }
    const top = at + 2 * (notes.length * 0.17 + 0.45);
    strike(top, notes[notes.length - 1], 2.8, 0.65);
    strike(top, notes[notes.length - 1] / 2, 2.4, 0.4);
  }
  // Cancels the bells still to come. One already ringing (the end of the stage that just finished)
  // rings out: rescheduling happens right as it starts.
  function cancelBooked() {
    const t = actx ? actx.currentTime : 0;
    for (let i = booked.length - 1; i >= 0; i--) {
      const b = booked[i];
      if (b.at > t + 0.01) {
        try { b.o.stop(t); } catch (e) { /* already stopped */ }
        booked.splice(i, 1);
      } else if (b.at < t - 5) booked.splice(i, 1);
    }
  }

  // Browsers freeze background tabs that make no sound (Chrome with Energy Saver, and phones as
  // soon as you switch app), and a frozen tab's audio clock stops, bells included. A tab playing
  // audio isn't frozen, so while the session runs a 40 Hz hum plays at −50 dB: under what speakers
  // give out at that level, but enough for the browser to count the tab as playing.
  let hum = null;
  function setHum(on) {
    if (on && !hum && actx && actx.state === 'running') {
      const o = actx.createOscillator();
      o.frequency.value = 40;
      const g = actx.createGain();
      g.gain.value = 0.003;
      o.connect(g).connect(actx.destination);
      o.start();
      hum = o;
    } else if (!on && hum) {
      try { hum.stop(); } catch (e) { /* already stopped */ }
      hum = null;
    }
  }

  // Media Session: the phone shows the session as something playing (which also keeps it alive),
  // and the media keys pause, resume and change stage.
  function mediaSession() {
    if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
    try {
      if (!run) { navigator.mediaSession.playbackState = 'none'; return; }
      const st = run.stages[run.idx];
      navigator.mediaSession.metadata = new MediaMetadata({
        title: st.name, artist: `Sesión de piano · etapa ${run.idx + 1} de ${run.stages.length}`,
        artwork: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }],
      });
      navigator.mediaSession.playbackState = run.seg == null ? 'paused' : 'playing';
    } catch (e) { /* not supported here */ }
  }
  if ('mediaSession' in navigator) {
    const on = (action, fn) => { try { navigator.mediaSession.setActionHandler(action, fn); } catch (e) { /* unsupported action */ } };
    on('play', () => { if (run) { audio(); resume(); } });
    on('pause', () => { if (run) pause(); });
    on('nexttrack', () => { if (run) { audio(); next(); } });
    on('previoustrack', () => { if (run && run.idx > 0) { audio(); prev(); } });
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
    const stages = fit.stages.filter((s) => s.min > 0).map((s) => ({ id: s.id, name: s.name, what: s.what, min: s.min, link: s.link || null, bpm: s.bpm || null, keep: !!s.keep, rest: !!s.rest }));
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
    setHum(false);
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
    if (!run || run.seg == null || !actx || actx.state !== 'running') { setHum(false); updateSoundNote(); return; }
    setHum(true);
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
          body: nxt ? `${st.name} ha terminado. ${fmtM(nxt.min)} min de ${nxt.name.toLowerCase()}.` : `${st.name} ha terminado.`,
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
    setHum(false);
    clearTimeout(timer);
    setMetro(false);
    const r = run;
    // Rests between repertoire blocks aren't practice.
    const total = r.base.reduce((a, b, i) => a + (r.stages[i].rest ? 0 : b), 0);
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
    mediaSession();
    renderDone(r, total);
    show('done');
  }

  function renderDone(r, total) {
    const planned = r.stages.reduce((a, s) => a + (s.rest ? 0 : s.min), 0) * 60000;
    $('d-eyebrow').textContent = new Date(r.start).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }) + (r.ear ? ' · día de oído' : '');
    $('d-title').textContent = total >= planned * 0.97 ? `${fmtMin(total)}. Hecho.` : `${fmtMin(total)} de ${fmtMin(planned)}.`;
    let html = '<thead><tr><th>Etapa</th><th class="num">Plan</th><th class="num">Tocado</th></tr></thead><tbody>';
    r.stages.forEach((s, i) => {
      const ms = r.base[i];
      const short = ms < s.min * 60000 * 0.9;
      html += `<tr class="${short && !s.rest ? 'short' : ''}"><td></td><td class="num">${fmtM(s.min)} min</td><td class="num">${fmtClock(ms)}</td></tr>`;
    });
    html += `</tbody><tfoot><tr><td>Total</td><td class="num">${fmtMin(planned)}</td><td class="num">${fmtClock(total)}</td></tr></tfoot>`;
    const tb = $('d-table');
    tb.innerHTML = html;
    tb.querySelectorAll('tbody tr').forEach((tr, i) => { tr.firstChild.textContent = r.stages[i].name; });
    const skipped = [...new Set(r.stages.filter((s, i) => s.keep && r.base[i] < s.min * 60000 * 0.9).map((s) => s.name.toLowerCase()))];
    $('d-note').textContent = total < 60000
      ? 'Menos de un minuto: no se guarda en la semana.'
      : skipped.length
        ? `Ojo: ${skipped.join(' y ')} se ${skipped.length === 1 ? 'quedó' : 'quedaron'} corta${skipped.length === 1 ? '' : 's'}, y el plan dice no recortar${skipped.length === 1 ? 'la' : 'las'}.`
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
    $('r-next').innerHTML = nx ? `Después: <b></b> · ${fmtM(nx.min)} min` : 'Es la última etapa.';
    if (nx) $('r-next').querySelector('b').textContent = nx.name;
    $('pause').innerHTML = (run.seg == null ? (elapsed() > 0 ? 'Seguir' : 'Empezar') : 'Pausa') + ' <kbd>Espacio</kbd>';
    $('next').innerHTML = (run.idx === n - 1 ? 'Terminar' : 'Siguiente etapa') + ' <kbd>&rarr;</kbd>';
    $('prev').hidden = run.idx === 0;
    $('metro-bpm').textContent = metro.bpm;
    // Timeline: one segment per stage, as wide as its minutes.
    const tl = $('timeline');
    if (tl.childElementCount !== n) {
      tl.textContent = '';
      run.stages.forEach((s) => { const i = document.createElement('i'); i.style.flex = String(s.min); i.title = `${s.name} · ${fmtM(s.min)} min`; tl.appendChild(i); });
    }
    [...tl.children].forEach((el, i) => { el.className = i < run.idx ? 'done' : i === run.idx ? 'now' : ''; });
    tick();
    updateSoundNote();
    mediaSession();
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
