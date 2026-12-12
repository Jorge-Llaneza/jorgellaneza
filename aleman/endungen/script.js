KV.ready.then(() => {
  "use strict";

  const STORE_KEY = "endungen-v1";
  const ROUND_LEN = 12;
  const DAILY_GOAL = 100;
  const MAX_M = 5;
  const BLITZ_SECS = 60;
  const SURVIVAL_START = 25; // segundos por frase al empezar
  const SURVIVAL_MIN = 9;
  const RASTER_PENALTY = 5;  // segundos por fallo en Raster
  const SCAFFOLD_LVL = 2;    // por debajo, la frase lleva caso y género a la vista
  const DET_LVL = 2;         // desde aquí, en Training también hay que poner el artículo
  // La U2 de Berlín, de punta a punta.
  const STATIONS = [
    "Pankow", "Vinetastraße", "Schönhauser Allee", "Eberswalder Straße", "Senefelderplatz",
    "Rosa-Luxemburg-Platz", "Alexanderplatz", "Klosterstraße", "Märkisches Museum", "Spittelmarkt",
    "Hausvogteiplatz", "Stadtmitte", "Mohrenstraße", "Potsdamer Platz", "Mendelssohn-Bartholdy-Park",
    "Gleisdreieck", "Bülowstraße", "Nollendorfplatz", "Wittenbergplatz", "Zoologischer Garten",
    "Ernst-Reuter-Platz", "Deutsche Oper", "Bismarckstraße", "Sophie-Charlotte-Platz", "Kaiserdamm",
    "Theodor-Heuss-Platz", "Neu-Westend", "Olympia-Stadion", "Ruhleben",
  ];
  const MODE_LABEL = { train: "Training", review: "Repaso", blitz: "Blitz", survival: "Überleben", raster: "Raster" };
  const FOCUS_LABEL = { adj: "Adjektive", pos: "Possessiv", mix: "Alles" };

  // ---------------------------------------------------------------- gramática
  const CASES = ["N", "A", "D", "G"];
  const GENS = ["m", "f", "n", "pl"];
  const TYPES = ["def", "ein", "none"];
  const CASE_DE = { N: "Nominativ", A: "Akkusativ", D: "Dativ", G: "Genitiv" };
  const CASE_ES = { N: "nominativo", A: "acusativo", D: "dativo", G: "genitivo" };
  const GEN_ES = { m: "masculino", f: "femenino", n: "neutro", pl: "plural" };
  const GEN_SHORT = { m: "m", f: "f", n: "n", pl: "pl" };
  const TYPE_LABEL = { def: "der", ein: "ein", none: "—" };
  const TYPE_ES = { def: "con der/die/das", ein: "con ein/kein/mein", none: "sin artículo" };
  const DEF = {
    N: { m: "der", f: "die", n: "das", pl: "die" },
    A: { m: "den", f: "die", n: "das", pl: "die" },
    D: { m: "dem", f: "der", n: "dem", pl: "den" },
    G: { m: "des", f: "der", n: "des", pl: "der" },
  };
  const EIN = {
    N: { m: "", f: "e", n: "", pl: "e" },
    A: { m: "en", f: "e", n: "", pl: "e" },
    D: { m: "em", f: "er", n: "em", pl: "en" },
    G: { m: "es", f: "er", n: "es", pl: "er" },
  };
  const ADJ_END = {
    def: {
      N: { m: "e", f: "e", n: "e", pl: "en" }, A: { m: "en", f: "e", n: "e", pl: "en" },
      D: { m: "en", f: "en", n: "en", pl: "en" }, G: { m: "en", f: "en", n: "en", pl: "en" },
    },
    ein: {
      N: { m: "er", f: "e", n: "es", pl: "en" }, A: { m: "en", f: "e", n: "es", pl: "en" },
      D: { m: "en", f: "en", n: "en", pl: "en" }, G: { m: "en", f: "en", n: "en", pl: "en" },
    },
    none: {
      N: { m: "er", f: "e", n: "es", pl: "e" }, A: { m: "en", f: "e", n: "es", pl: "e" },
      D: { m: "em", f: "er", n: "em", pl: "en" }, G: { m: "en", f: "er", n: "en", pl: "er" },
    },
  };
  const ADJ_OPTS = ["e", "en", "er", "es", "em"];
  const EIN_OPTS = ["", "e", "en", "em", "er", "es"];
  const DEF_OPTS = ["der", "die", "das", "den", "dem", "des"];
  const EIN_STEMS_SG = ["ein", "ein", "ein", "kein", "mein", "dein", "sein", "ihr", "unser"];
  const EIN_STEMS_PL = ["kein", "mein", "dein", "sein", "ihr", "unser"];
  const endLabel = (e) => (e ? "-" + e : "—");
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  // euer pierde la e interior en cuanto lleva terminación: eure, euren, eurem…
  const possForm = (stem, end) => (stem === "euer" && end ? "eur" + end : stem + end);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function nounForm(noun, C, G) {
    if (G === "pl") return C === "D" && !/[ns]$/.test(noun.pl) ? noun.pl + "n" : noun.pl;
    return C === "G" ? noun.gs : noun.w;
  }

  // ---------------------------------------------------------------- casillas
  // a:T:C:G terminación del adjetivo · d:T:C:G artículo (der… / ein+terminación) · p:i posesivo.
  const ADJ_CELLS = [], DET_CELLS = [];
  TYPES.forEach((T) => CASES.forEach((C) => GENS.forEach((G) => {
    ADJ_CELLS.push(`a:${T}:${C}:${G}`);
    if (T !== "none") DET_CELLS.push(`d:${T}:${C}:${G}`);
  })));
  const POS_CELLS = POSS.map((_, i) => "p:" + i);
  const ORDER = {};
  ADJ_CELLS.forEach((k, i) => (ORDER[k] = i));       // primero der, luego ein, luego sin artículo
  POS_CELLS.forEach((k, i) => (ORDER[k] = i * 4));
  const parseCell = (k) => { const [kind, T, C, G] = k.split(":"); return { kind, T, C, G }; };

  const $ = (id) => document.getElementById(id);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------------------------------------------------------------- estado persistente
  const defaults = () => ({
    xp: 0, mastery: {}, ach: {}, streak: 0, lastDay: null, todayDate: null, todayXp: 0,
    best: { blitz: 0, survival: 0 }, raster: {}, stats: { gen: 0, strongGen: 0, euer: 0, answered: 0 },
    sound: true, voice: true, focus: "adj", peek: false,
  });
  let S = load();

  function load() {
    try {
      const raw = KV.getItem(STORE_KEY);
      if (raw) {
        const d = defaults();
        const s = Object.assign(d, JSON.parse(raw));
        s.best = Object.assign(defaults().best, s.best);
        s.stats = Object.assign(defaults().stats, s.stats);
        s.raster = s.raster || {};
        return s;
      }
    } catch (e) { /* almacenamiento no disponible */ }
    return defaults();
  }
  function save() {
    try { KV.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { /* ignorar */ }
  }

  // ---------------------------------------------------------------- niveles y días
  const levelNeed = (n) => 60 + 20 * (n - 1);
  function levelInfo(xp) {
    let lvl = 1, base = 0;
    while (lvl < STATIONS.length && xp >= base + levelNeed(lvl)) { base += levelNeed(lvl); lvl++; }
    const need = lvl < STATIONS.length ? levelNeed(lvl) : null;
    return { lvl, into: xp - base, need, city: STATIONS[lvl - 1] };
  }
  function dayKey(d = new Date()) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function yesterdayKey() { const d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d); }
  function rollDay() { const t = dayKey(); if (S.todayDate !== t) { S.todayDate = t; S.todayXp = 0; } }
  function touchStreak() {
    const t = dayKey();
    if (S.lastDay === t) return;
    S.streak = S.lastDay === yesterdayKey() ? S.streak + 1 : 1;
    S.lastDay = t;
  }
  function liveStreak() { return S.lastDay === dayKey() || S.lastDay === yesterdayKey() ? S.streak : 0; }

  // ---------------------------------------------------------------- maestría por casilla
  // Igual que en los juegos de vocabulario: nivel 0-5; para subir desde m hay que acertar cuando ya
  // han pasado GAP[m] desde el último cambio, así que cinco aciertos en una tarde no la dominan.
  const MIN = 6e4, HOUR = 36e5, DAY = 864e5;
  const GAP = [0, 0, 10 * MIN, 20 * HOUR, 68 * HOUR, 21 * DAY];
  const NEW_CAP = 4;
  const LEARN_LVL = 3;
  const LEARN_SHARE = 0.5;
  const getM = (k) => (S.mastery[k] ? S.mastery[k].m : 0);
  const seen = (k) => !!S.mastery[k];
  function setM(k, m) {
    const now = Date.now();
    const hit = S.mastery[k] && S.mastery[k].hit;
    S.mastery[k] = { m: Math.max(0, Math.min(MAX_M, m)), s: now, t: now };
    if (hit) S.mastery[k].hit = 1;
  }
  function seenM(k) { const st = S.mastery[k]; if (st) st.t = Date.now(); else setM(k, 0); }
  const isDue = (st, now) => now - (st.s ?? st.t) >= GAP[st.m];
  function creditM(k) {
    const st = S.mastery[k];
    if (!st || isDue(st, Date.now())) {
      const m = st ? st.m : 0;
      if (m < MAX_M) return setM(k, m + 1);
      return setM(k, m); // repaso del nivel máximo: el plazo empieza de nuevo
    }
    seenM(k);
  }
  // Una casilla «destapada» es la que se ha acertado alguna vez (o se ha visto con nivel > 0).
  const unlocked = (k) => !!S.mastery[k] && (S.mastery[k].m > 0 || S.mastery[k].hit);

  function pickCards(pool, n, avoid = [], newLeft = NEW_CAP) {
    const now = Date.now();
    const fresh = [], learn = [], due = [], rest = [];
    pool.forEach((k) => {
      const st = S.mastery[k];
      if (!st) { fresh.push({ k, w: ORDER[k] + Math.random() * 10 }); return; }
      let list = rest, w;
      if (isDue(st, now)) {
        list = st.m < LEARN_LVL ? learn : due;
        const late = GAP[st.m] ? Math.min(4, (now - (st.s ?? st.t)) / GAP[st.m]) : 4;
        w = (MAX_M + 1 - st.m) ** 2 * late;
      } else {
        w = (MAX_M + 1 - st.m) * (1 + Math.min((now - st.t) / HOUR, 48));
      }
      list.push({ k, w: -(Math.random() ** (1 / w)) });
    });
    // fresh: orden pedagógico con algo de azar; el resto, sorteo ponderado (w negativo = más arriba)
    [fresh, learn, due, rest].forEach((l) => l.sort((a, b) => a.w - b.w));
    const used = new Set(avoid);
    const out = [];
    const take = (list, max) => {
      for (const { k } of list) {
        if (out.length >= max) break;
        if (used.has(k)) continue;
        used.add(k);
        out.push(k);
      }
    };
    const learnMax = n > 1 ? Math.round(n * LEARN_SHARE) : (Math.random() < LEARN_SHARE ? 1 : 0);
    take(fresh, Math.min(n, newLeft));
    take(learn, learnMax);
    take(due, n);
    take(rest, n);
    take(learn, n);
    take(fresh, n);
    return shuffle(out);
  }

  // ---------------------------------------------------------------- generar frases
  // Devuelve { tokens, gaps, before, after, … }. tokens: piezas del sintagma (texto o hueco).
  function chooseNoun(T, C, G, needKinds) {
    let kind, noun;
    if (T === "none" && G !== "pl") {
      kind = "m";
      noun = pick(MASS.filter((x) => x.g === G));
    } else {
      const kinds = (needKinds || "pt").split("");
      kind = pick(kinds);
      noun = pick(NOUNS.filter((x) => x.k === kind && (G === "pl" || x.g === G)));
    }
    return { kind, noun };
  }
  function chooseTemplate(C, kind, noStart) {
    const list = TEMPLATES.filter((t) => t.c === C && t.k.includes(kind) && !(noStart && t.t.startsWith("_")));
    return pick(list);
  }

  // opts: { det: poner hueco en el artículo, adj: poner hueco en el adjetivo }
  function makeAdjQ(cell, opts) {
    const { T, C, G } = parseCell(cell);
    const { kind, noun } = chooseNoun(T, C, G);
    const tpl = chooseTemplate(C, kind, false);
    const adj = pick(ADJ.filter((a) => a.k.includes(kind)));
    const gaps = [];
    const tokens = [];
    if (T === "def") {
      const ans = DEF[C][G];
      if (opts.det) {
        tokens.push({ gap: gaps.length });
        gaps.push({ type: "word", options: DEF_OPTS.map((w) => ({ label: w, val: w })), answer: ans, cell: `d:def:${C}:${G}` });
      } else tokens.push({ text: ans });
    } else if (T === "ein") {
      const stem = pick(G === "pl" ? EIN_STEMS_PL : EIN_STEMS_SG);
      const end = EIN[C][G];
      if (opts.det) {
        tokens.push({ gap: gaps.length, stem });
        gaps.push({ type: "end", stem, options: EIN_OPTS.map((e) => ({ label: endLabel(e), val: e })), answer: end, cell: `d:ein:${C}:${G}` });
      } else tokens.push({ text: stem + end });
    }
    tokens.push({ gap: gaps.length, stem: adj.w });
    gaps.push({ type: "end", stem: adj.w, options: ADJ_OPTS.map((e) => ({ label: endLabel(e), val: e })), answer: ADJ_END[T][C][G], cell: cell });
    tokens.push({ text: nounForm(noun, C, G) });
    return finishQ({ cell, kind: "adj", T, C, G, tpl, noun, adj, tokens, gaps });
  }

  function makePosQ(cell, opts) {
    const pi = Number(cell.split(":")[1]);
    const P = POSS[pi];
    const C = pick(CASES);
    const G = pick(GENS);
    const { kind, noun } = chooseNoun("ein", C, G);
    const tpl = chooseTemplate(C, kind, true);
    const end = EIN[C][G];
    const answer = possForm(P.stem, end);
    // opciones: la buena, la misma raíz con otras dos terminaciones y la raíz confundible
    const others = shuffle(EIN_OPTS.filter((e) => e !== end));
    const cand = [{ stem: P.stem, end }, { stem: P.stem, end: others[0] }, { stem: P.stem, end: others[1] }, { stem: P.conf, end }];
    const seenLabels = new Set();
    const options = [];
    for (const c of cand) {
      const label = possForm(c.stem, c.end);
      if (seenLabels.has(label)) continue;
      seenLabels.add(label);
      options.push({ label, val: label, stem: c.stem, end: c.end });
    }
    for (const e of others.slice(2)) {
      if (options.length >= 4) break;
      const label = possForm(P.stem, e);
      if (!seenLabels.has(label)) { seenLabels.add(label); options.push({ label, val: label, stem: P.stem, end: e }); }
    }
    shuffle(options);
    const gaps = [{ type: "word", owner: P, options, answer, cell, endCell: `d:ein:${C}:${G}`, stem: P.stem, end }];
    const tokens = [{ gap: 0 }];
    let adj = null;
    if (opts.adj) {
      adj = pick(ADJ.filter((a) => a.k.includes(kind)));
      tokens.push({ gap: 1, stem: adj.w });
      gaps.push({ type: "end", stem: adj.w, options: ADJ_OPTS.map((e) => ({ label: endLabel(e), val: e })), answer: ADJ_END.ein[C][G], cell: `a:ein:${C}:${G}` });
    }
    tokens.push({ text: nounForm(noun, C, G) });
    return finishQ({ cell, kind: "pos", T: "ein", C, G, tpl, noun, adj, tokens, gaps, P });
  }

  function finishQ(q) {
    const [before, after] = q.tpl.t.split("_");
    const verb = (s) => s.replace(/\{([^|}]*)\|([^}]*)\}/g, (_, sg, pl) => (q.G === "pl" ? pl : sg));
    q.before = verb(before);
    q.after = verb(after);
    q.initial = q.before === "";
    q.gaps.forEach((g) => { g.chosen = null; });
    q.active = 0;
    return q;
  }

  // Texto del token i con lo que se ha elegido (o la respuesta buena si solution).
  function tokenText(q, tok, i, solution) {
    let s;
    if (tok.text != null) s = tok.text;
    else {
      const g = q.gaps[tok.gap];
      const v = solution ? g.answer : g.chosen;
      if (g.type === "word") s = v == null ? null : v;
      else s = v == null ? null : g.stem + v;
    }
    if (s != null && i === 0 && q.initial) s = cap(s);
    return s;
  }
  function sentenceOf(q, solution) {
    const phrase = q.tokens.map((t, i) => tokenText(q, t, i, solution)).join(" ");
    return q.before + phrase + q.after;
  }

  // ---------------------------------------------------------------- explicaciones
  function adjRule(T, C, G) {
    const end = ADJ_END[T][C][G];
    const cg = `${CASE_ES[C]} ${GEN_ES[G]}`;
    if (T === "def") {
      return end === "e"
        ? `Tras ${DEF[C][G]} el artículo ya lo dice todo: el adjetivo solo pone -e. Pasa en nominativo singular y en acusativo femenino y neutro.`
        : `Con der/die/das, todo lo que no es nominativo singular ni acusativo f/n lleva -en (${cg}).`;
    }
    if (T === "ein") {
      if (C === "N" && G === "m") return "ein no dice si es masculino o neutro, así que el adjetivo pone la marca de der: -er.";
      if ((C === "N" || C === "A") && G === "n") return "ein no muestra el neutro, así que el adjetivo toma la -s de das: -es.";
      if ((C === "N" || C === "A") && G === "f") return "eine ya marca el femenino: el adjetivo solo pone -e.";
      return `Tras ein/kein/mein con terminación propia (${cg}), el adjetivo lleva -en.`;
    }
    if (C === "G" && (G === "m" || G === "n")) return "Sin artículo el adjetivo hace de artículo… salvo en genitivo masculino y neutro: el sustantivo ya lleva la -s, así que el adjetivo se queda en -en.";
    return `Sin artículo, el adjetivo hace de artículo y copia su final: ${DEF[C][G]} → -${end} (${cg}).`;
  }
  function detRule(gap, q) {
    const cg = `${CASE_ES[q.C]} ${GEN_ES[q.G]}`;
    if (gap.type === "word") return `Artículo en ${cg}: ${DEF[q.C][q.G]}.`;
    const e = EIN[q.C][q.G];
    return `${gap.stem} en ${cg}: ${e ? "+" + e + " → " + gap.stem + e : "sin terminación (" + gap.stem + ")"}, como ${"ein" + e}.`;
  }
  function posRule(gap, q) {
    const P = gap.owner;
    const e = EIN[q.C][q.G];
    let s = `${P.p.replace(" ·pl", " (ellos)")} → ${P.stem} (${P.es}). En ${CASE_ES[q.C]} ${GEN_ES[q.G]} termina como ein${e}: ${gap.answer}.`;
    if (P.stem === "euer" && e) s += " euer pierde la e: eure, euren, eurem, eurer.";
    if (P.p === "ihr") s += " ¡Ojo! El posesivo de ihr (vosotros) es euer, no ihr.";
    return s;
  }

  // ---------------------------------------------------------------- sonido y voz
  let ac = null;
  function audio() {
    if (!S.sound) return null;
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ac.state === "suspended") ac.resume();
    return ac;
  }
  function tone(freq, start, dur, type = "triangle", vol = 0.14) {
    const c = audio();
    if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    const t = c.currentTime + start;
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.03);
  }
  const SFX = {
    click() { tone(880, 0, 0.05, "square", 0.03); },
    good(combo) { const b = 523 * Math.pow(2, Math.min(combo, 12) / 12); tone(b, 0, 0.12); tone(b * 1.5, 0.07, 0.2); },
    bad() { tone(196, 0, 0.22, "sawtooth", 0.06); tone(147, 0.1, 0.32, "sawtooth", 0.06); },
    tick() { tone(1100, 0, 0.04, "square", 0.03); },
    mult() { [659, 784, 988, 1319].forEach((f, i) => tone(f, i * 0.05, 0.14, "square", 0.05)); },
    // Gong de la U-Bahn: dos notas descendentes al llegar a una parada
    level() { tone(784, 0, 0.6, "sine", 0.18); tone(622, 0.35, 0.9, "sine", 0.18); },
    ach() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.08, 0.22, "triangle", 0.12)); },
    end() { [392, 523, 659].forEach((f, i) => tone(f, i * 0.12, 0.35)); },
  };

  let deVoice = null;
  function findVoice() {
    if (!("speechSynthesis" in window)) return;
    const vs = speechSynthesis.getVoices();
    deVoice = vs.find((v) => /^de[-_]DE/i.test(v.lang)) || vs.find((v) => /^de/i.test(v.lang)) || null;
  }
  if ("speechSynthesis" in window) { findVoice(); speechSynthesis.onvoiceschanged = findVoice; }
  function speak(text, force = false) {
    if ((!S.voice && !force) || !("speechSynthesis" in window)) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "de-DE";
      if (deVoice) u.voice = deVoice;
      u.rate = 0.92;
      speechSynthesis.speak(u);
    } catch (e) { /* sin voz */ }
  }

  // ---------------------------------------------------------------- efectos visuales
  function toast(title, sub, icon = "★") {
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `<span class="toast-icon"><span></span></span><div><b></b><small></small></div>`;
    el.querySelector(".toast-icon span").textContent = icon;
    el.querySelector("b").textContent = title;
    el.querySelector("small").textContent = sub;
    $("toasts").appendChild(el);
    setTimeout(() => el.remove(), 3700);
  }
  function floatText(text, big = false) {
    if (reduceMotion) return;
    const el = document.createElement("span");
    el.className = "float" + (big ? " big" : "");
    el.textContent = text;
    $("float-layer").appendChild(el);
    el.addEventListener("animationend", () => el.remove());
  }
  function confetti(amount = 140) {
    if (reduceMotion) return;
    const cv = $("confetti");
    const ctx = cv.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    cv.width = innerWidth * dpr;
    cv.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const colors = ["#1c5fae", "#ffffff", "#f5c400", "#6cb6ff", "#ff7b72", "#3fcf8e"];
    const parts = Array.from({ length: amount }, () => ({
      x: innerWidth / 2 + (Math.random() - 0.5) * 120, y: innerHeight * 0.35,
      vx: (Math.random() - 0.5) * 16, vy: -Math.random() * 15 - 5,
      w: 6 + Math.random() * 6, h: 8 + Math.random() * 10,
      r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4,
      c: colors[(Math.random() * colors.length) | 0],
    }));
    const t0 = performance.now();
    (function frame(now) {
      const t = now - t0;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (const p of parts) {
        p.vy += 0.45; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - t / 2200);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)));
        ctx.restore();
      }
      if (t < 2200) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, innerWidth, innerHeight);
    })(t0);
  }
  function restartAnim(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

  // ---------------------------------------------------------------- logros
  const tableDone = (T) => CASES.every((C) => GENS.every((G) => getM(`a:${T}:${C}:${G}`) >= MAX_M));
  const medal = (T) => (S.raster[T] ? S.raster[T].medal : 0);
  const ACHIEVEMENTS = [
    { id: "first", icon: "1", name: "Eingestiegen", desc: "Tu primera frase entera bien.", test: (r) => r && r.correct >= 1 },
    { id: "combo10", icon: "10", name: "Zehn am Stück", desc: "10 frases seguidas sin fallo.", test: (r) => r && r.bestCombo >= 10 },
    { id: "combo20", icon: "20", name: "Expresszug", desc: "20 frases seguidas sin fallo.", test: (r) => r && r.bestCombo >= 20 },
    { id: "flawless", icon: "0", name: "Fehlerfrei", desc: "Training de 12 sin un solo fallo.", test: (r, end) => end && r.mode === "train" && r.wrong === 0 && r.correct >= ROUND_LEN },
    { id: "blitz20", icon: "B", name: "Blitzschnell", desc: "20 aciertos en un Blitz.", test: (r) => r && r.mode === "blitz" && r.correct >= 20 },
    { id: "blitz35", icon: "B+", name: "Donnerwetter", desc: "35 aciertos en un Blitz.", test: (r) => r && r.mode === "blitz" && r.correct >= 35 },
    { id: "survive10", icon: "Ü", name: "Durchhalten", desc: "10 frases en Überleben.", test: (r) => r && r.mode === "survival" && r.correct >= 10 },
    { id: "survive25", icon: "Ü+", name: "Unkaputtbar", desc: "25 frases en Überleben.", test: (r) => r && r.mode === "survival" && r.correct >= 25 },
    { id: "rdef", icon: "der", name: "Bestimmt", desc: "Oro en el Raster de der/die/das.", test: () => medal("def") >= 3 },
    { id: "rein", icon: "ein", name: "Unbestimmt", desc: "Oro en el Raster de ein/kein/mein.", test: () => medal("ein") >= 3 },
    { id: "rnone", icon: "—", name: "Artikellos", desc: "Oro en el Raster sin artículo.", test: () => medal("none") >= 3 },
    { id: "gen", icon: "G", name: "Genitiv-Fan", desc: "25 huecos en genitivo bien.", test: () => S.stats.gen >= 25 },
    { id: "strong", icon: "-en", name: "Die Ausnahme", desc: "5 veces «kalten Wassers»: genitivo m/n sin artículo.", test: () => S.stats.strongGen >= 5 },
    { id: "euer", icon: "eu", name: "Eure Hoheit", desc: "10 posesivos de ihr (euer, eure, euren…) bien.", test: () => S.stats.euer >= 10 },
    { id: "goal", icon: "✓", name: "Tagesziel", desc: `Gana ${DAILY_GOAL} XP en un día.`, test: () => S.todayXp >= DAILY_GOAL },
    { id: "streak3", icon: "3", name: "Dranbleiben", desc: "Racha de 3 días.", test: () => liveStreak() >= 3 },
    { id: "streak7", icon: "7", name: "Eine Woche", desc: "Racha de 7 días.", test: () => liveStreak() >= 7 },
    { id: "alex", icon: "A", name: "Umsteigen", desc: "Llega a Alexanderplatz.", test: () => levelInfo(S.xp).lvl >= 7 },
    { id: "zoo", icon: "Z", name: "Zoologischer Garten", desc: "Llega a Zoologischer Garten.", test: () => levelInfo(S.xp).lvl >= 20 },
    { id: "end", icon: "R", name: "Endstation", desc: "Llega a Ruhleben, final de la línea.", test: () => levelInfo(S.xp).lvl >= STATIONS.length },
    { id: "tdef", icon: "d", name: "Tabelle der", desc: "Domina las 16 casillas de der/die/das.", test: () => tableDone("def") },
    { id: "tein", icon: "e", name: "Tabelle ein", desc: "Domina las 16 casillas de ein/kein/mein.", test: () => tableDone("ein") },
    { id: "tnone", icon: "∅", name: "Tabelle ohne", desc: "Domina las 16 casillas sin artículo.", test: () => tableDone("none") },
    { id: "poss", icon: "P", name: "Besitzer", desc: `Domina los ${POSS.length} posesivos.`, test: () => POS_CELLS.every((k) => getM(k) >= MAX_M) },
  ];
  function checkAchievements(end = false) {
    for (const a of ACHIEVEMENTS) {
      if (S.ach[a.id]) continue;
      let ok = false;
      try { ok = a.test(R, end); } catch (e) { ok = false; }
      if (ok) {
        S.ach[a.id] = dayKey();
        if (R) R.newAch.push(a);
        toast(a.name, a.desc, a.icon);
        SFX.ach();
      }
    }
  }

  // ---------------------------------------------------------------- XP
  function addXp(pts) {
    if (pts <= 0) return;
    rollDay();
    const before = levelInfo(S.xp).lvl;
    const goalBefore = S.todayXp >= DAILY_GOAL;
    S.xp += pts;
    S.todayXp += pts;
    touchStreak();
    if (R) R.xp += pts;
    const after = levelInfo(S.xp);
    if (after.lvl > before) {
      toast(`Nächster Halt: ${after.city}`, `Parada ${after.lvl} de ${STATIONS.length}`, "U");
      SFX.level();
      confetti(80);
    }
    if (!goalBefore && S.todayXp >= DAILY_GOAL && S.ach.goal) {
      toast("Objetivo diario cumplido", `${DAILY_GOAL} XP hoy. La racha sigue viva.`, "✓");
    }
    renderTopbar();
  }

  // ---------------------------------------------------------------- top bar y home
  function renderTopbar() {
    const L = levelInfo(S.xp);
    $("lvl-city").textContent = L.city;
    $("xp-fill").style.width = (L.need ? (L.into / L.need) * 100 : 100) + "%";
    $("xp-label").textContent = L.need ? `${L.into} / ${L.need} XP` : `${S.xp} XP · Endstation`;
    const st = liveStreak();
    $("streak-num").textContent = st;
    $("streak-chip").classList.toggle("lit", S.lastDay === dayKey());
    $("streak-chip").title = st ? `Racha de ${st} día${st === 1 ? "" : "s"}` : "Juega hoy para empezar una racha";
    const today = S.todayDate === dayKey() ? S.todayXp : 0;
    $("goal-num").textContent = `${Math.min(today, DAILY_GOAL)}/${DAILY_GOAL}`;
    $("goal-ring").style.strokeDashoffset = 88 - 88 * Math.min(1, today / DAILY_GOAL);
    $("goal-chip").classList.toggle("done", today >= DAILY_GOAL);
    $("btn-sound").setAttribute("aria-pressed", String(S.sound));
    $("btn-voice").setAttribute("aria-pressed", String(S.voice));
  }

  const focusPool = (f) => (f === "adj" ? ADJ_CELLS : f === "pos" ? POS_CELLS : ADJ_CELLS.concat(POS_CELLS));
  const MEDAL_NAME = ["", "Bronce", "Plata", "Oro"];
  const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  function renderHome() {
    renderTopbar();
    document.querySelectorAll("#focus-seg button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.focus === S.focus)));
    const pool = focusPool(S.focus);
    const done = pool.filter((k) => getM(k) >= MAX_M).length;
    const fresh = pool.filter((k) => !seen(k)).length;
    $("train-sub").textContent = done === pool.length
      ? `${ROUND_LEN} frases · todo dominado, a mantenerlo`
      : fresh === pool.length
        ? `${ROUND_LEN} frases · primero solo el adjetivo, luego también el artículo`
        : `${ROUND_LEN} frases · ${done}/${pool.length} casillas dominadas`;
    $("rec-blitz").textContent = `Récord ${S.best.blitz}`;
    $("rec-survival").textContent = `Récord ${S.best.survival}`;

    // botones de Raster con su mejor tiempo
    const rb = $("raster-btns");
    rb.innerHTML = "";
    TYPES.forEach((T) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "raster-btn";
      const rec = S.raster[T];
      b.dataset.medal = rec ? rec.medal : 0;
      b.innerHTML = `<b></b><small></small>`;
      b.querySelector("b").textContent = TYPE_LABEL[T];
      b.querySelector("small").textContent = rec ? `${fmtTime(rec.time)} · ${MEDAL_NAME[rec.medal]}` : "sin tiempo";
      b.title = `Raster ${TYPE_ES[T]}`;
      b.addEventListener("click", () => startRound("raster", null, T));
      rb.appendChild(b);
    });

    // línea
    const L = levelInfo(S.xp);
    const route = $("route");
    route.innerHTML = "";
    STATIONS.forEach((city, idx) => {
      const li = document.createElement("li");
      const n = idx + 1;
      if (n < L.lvl) li.className = "passed";
      if (n === L.lvl) li.className = "here";
      const N = STATIONS.length;
      // nombre: la parada actual y los extremos cuando la actual no les queda encima
      if (n === L.lvl || (n === 1 && L.lvl > 6) || (n === N && L.lvl < N - 5)) li.classList.add("label");
      if (n <= 6) li.classList.add("left");
      if (n > N - 6) li.classList.add("right");
      li.title = `${n}. ${city}`;
      li.innerHTML = `<span class="dot"></span><span class="city"></span>`;
      li.querySelector(".city").textContent = city;
      route.appendChild(li);
    });
    const frac = L.need ? L.into / L.need : 0;
    route.style.setProperty("--progress", ((L.lvl - 1 + frac) / (STATIONS.length - 1)).toFixed(4));
    const rt = $("route-text");
    rt.innerHTML = L.need ? `Estás en <b></b>. Faltan <b></b> XP para <b></b>.` : `Has llegado a <b></b>. Endstation, bitte alle aussteigen. <b></b> XP.`;
    const bs = rt.querySelectorAll("b");
    if (L.need) { bs[0].textContent = L.city; bs[1].textContent = L.need - L.into; bs[2].textContent = STATIONS[L.lvl]; }
    else { bs[0].textContent = L.city; bs[1].textContent = S.xp; }

    renderTables();

    const list = $("ach-list");
    list.innerHTML = "";
    ACHIEVEMENTS.forEach((a) => list.appendChild(achItem(a, !!S.ach[a.id])));
    $("ach-count").textContent = `${Object.keys(S.ach).length}/${ACHIEVEMENTS.length}`;
  }

  function pips(m) { return `<span class="pips">${Array.from({ length: MAX_M }, (_, j) => `<i class="${j < m ? "on" : ""}"></i>`).join("")}</span>`; }

  // Las tres tablas: cada casilla muestra el artículo y la terminación cuando ya se ha acertado.
  function renderTables() {
    $("btn-peek").setAttribute("aria-pressed", String(S.peek));
    $("btn-peek").textContent = S.peek ? "Tapar" : "Ver todas";
    const wrap = $("tables");
    wrap.innerHTML = "";
    let open = 0;
    TYPES.forEach((T) => {
      const box = document.createElement("div");
      box.className = "tbl";
      const head = GENS.map((G) => `<th scope="col" class="g-${G}">${GEN_SHORT[G]}</th>`).join("");
      let rows = "";
      CASES.forEach((C) => {
        rows += `<tr><th scope="row">${C}</th>`;
        GENS.forEach((G) => {
          const k = `a:${T}:${C}:${G}`;
          const m = getM(k);
          const show = S.peek || unlocked(k);
          if (unlocked(k)) open++;
          const art = T === "def" ? DEF[C][G] : T === "ein" ? (G === "pl" ? "kein" : "ein") + EIN[C][G] : "";
          const end = ADJ_END[T][C][G];
          const exc = T === "none" && C === "G" && (G === "m" || G === "n");
          rows += show
            ? `<td class="lv${m}${exc ? " exc" : ""}" title="${CASE_DE[C]} ${GEN_ES[G]}: ${art ? art + " " : ""}…${end}"><span class="art">${art || "&nbsp;"}</span><b>-${end}</b>${pips(m)}</td>`
            : `<td class="locked" title="${CASE_DE[C]} ${GEN_ES[G]}: sin destapar"><span class="art">&nbsp;</span><b>?</b>${pips(0)}</td>`;
        });
        rows += "</tr>";
      });
      box.innerHTML = `<div class="tbl-head"><span class="tbl-name"></span><span class="tbl-sub"></span></div>
        <table><thead><tr><th></th>${head}</tr></thead><tbody>${rows}</tbody></table>`;
      box.querySelector(".tbl-name").textContent = TYPE_LABEL[T] === "—" ? "ohne" : TYPE_LABEL[T];
      box.querySelector(".tbl-sub").textContent = TYPE_ES[T];
      wrap.appendChild(box);
    });
    $("tables-note").textContent = `${open}/${ADJ_CELLS.length} casillas destapadas. Cada una se destapa la primera vez que la aciertas y se rellena con cinco aciertos en días distintos.`;

    const pg = $("poss-grid");
    pg.innerHTML = "";
    POSS.forEach((P, i) => {
      const k = "p:" + i;
      const m = getM(k);
      const show = S.peek || unlocked(k);
      const el = document.createElement("div");
      el.className = "poss lv" + m + (show ? "" : " locked");
      el.innerHTML = `<span class="pp"></span><b></b><small></small>${pips(m)}`;
      el.querySelector(".pp").textContent = P.p.replace(" ·pl", " (pl)");
      el.querySelector("b").textContent = show ? P.stem : "?";
      el.querySelector("small").textContent = P.es;
      pg.appendChild(el);
    });
  }

  function achItem(a, got) {
    const li = document.createElement("li");
    li.className = "ach" + (got ? " got" : "");
    li.innerHTML = `<span class="ach-badge"><span></span></span><div><div class="ach-name"></div><div class="ach-desc"></div></div>`;
    li.querySelector(".ach-badge span").textContent = a.icon;
    li.querySelector(".ach-name").textContent = a.name;
    li.querySelector(".ach-desc").textContent = a.desc;
    return li;
  }

  function show(name) {
    document.querySelectorAll(".screen").forEach((s) => (s.dataset.active = String(s.id === "screen-" + name)));
    window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------- ronda
  let R = null;
  let Q = null;
  let timerId = null;
  let advanceId = null;

  function startRound(mode, cards, table) {
    const pool = mode === "train" ? focusPool(S.focus) : mode === "blitz" ? ADJ_CELLS : ADJ_CELLS.concat(POS_CELLS);
    let queue = [];
    if (cards) queue = cards.slice();
    else if (mode === "train") queue = pickCards(pool, ROUND_LEN);
    else if (mode === "raster") queue = shuffle(CASES.flatMap((C) => GENS.map((G) => `a:${table}:${C}:${G}`)));
    R = {
      mode, pool, table,
      queue: queue.map((k) => ({ k, retries: 0 })),
      total: queue.length,
      done: 0, correct: 0, wrong: 0, score: 0, xp: 0, combo: 0, bestCombo: 0,
      lives: 3, mistakes: [], newAch: [], recent: [], fresh: 0, results: {},
      startXp: S.xp, startLvl: levelInfo(S.xp).lvl,
      t0: performance.now(), penalty: 0,
      deadline: mode === "blitz" ? performance.now() + BLITZ_SECS * 1000 : 0,
      qLimit: SURVIVAL_START,
      over: false,
    };
    $("hud-mode").textContent = MODE_LABEL[mode] + (mode === "raster" ? " · " + (table === "none" ? "ohne" : TYPE_LABEL[table]) : "");
    $("hud-score").textContent = "0";
    $("hud-status").innerHTML = "";
    $("combo").hidden = true;
    $("minimap").hidden = mode !== "raster";
    if (mode === "raster") buildMinimap();
    $("screen-play").dataset.mode = mode;
    shownLives = 3;
    show("play");
    clearInterval(timerId);
    if (mode === "blitz" || mode === "survival" || mode === "raster") timerId = setInterval(tickTimer, 100);
    nextQuestion();
  }

  function nextQuestion() {
    clearTimeout(advanceId);
    if (!R || R.over) return;
    let card;
    if (R.mode === "blitz" || R.mode === "survival") {
      const newLeft = R.fresh < NEW_CAP && R.done % 3 === 2 ? 1 : 0;
      const k = pickCards(R.pool, 1, R.recent, newLeft)[0];
      if (!seen(k)) R.fresh++;
      R.recent.push(k);
      if (R.recent.length > 6) R.recent.shift();
      card = { k, retries: 0 };
    } else {
      card = R.queue.shift();
      if (!card) return endRound();
    }
    const isPos = card.k.startsWith("p:");
    let q;
    if (R.mode === "blitz") q = makeAdjQ(card.k, { det: false });
    else if (isPos) q = makePosQ(card.k, { adj: R.mode !== "train" || getM(card.k) >= 1 ? Math.random() < 0.65 : false });
    else {
      const { T, C, G } = parseCell(card.k);
      const fullDet = R.mode === "survival" || R.mode === "raster" || getM(card.k) >= DET_LVL || (T !== "none" && getM(`d:${T}:${C}:${G}`) >= 1 && Math.random() < 0.5);
      q = makeAdjQ(card.k, { det: T !== "none" && fullDet });
    }
    q.card = card;
    q.hint = false;
    q.answered = false;
    q.start = performance.now();
    q.limit = R.qLimit;
    // Andamio: con casillas aún flojas se ven caso y género sin pedirlo.
    const lowest = Math.min(...q.gaps.map((g) => getM(g.cell)));
    q.tagsOpen = R.mode === "blitz" || R.mode === "raster" || (R.mode !== "survival" && lowest < SCAFFOLD_LVL);
    Q = q;
    renderQuestion();
  }

  function renderQuestion() {
    const board = $("board");
    board.classList.remove("good", "bad");
    $("feedback").hidden = true;
    $("picker").hidden = false;
    $("screen-play").classList.remove("answered");
    renderTags();
    renderSentence();
    renderChoices();
    $("btn-hint").hidden = Q.tagsOpen || R.mode === "survival";
    $("btn-hint").disabled = false;
    $("btn-skip").hidden = R.mode === "blitz";
    updateBack();
    if (R.mode === "raster") paintMinimap();
    updateHud();
  }

  function renderTags() {
    const tags = $("tags");
    tags.innerHTML = "";
    if (!Q.tagsOpen) return;
    const add = (txt, cls) => { const s = document.createElement("span"); s.className = "tag " + cls; s.textContent = txt; tags.appendChild(s); };
    add(CASE_DE[Q.C], "case");
    add(GEN_ES[Q.G], "g-" + Q.G);
    if (R.mode !== "blitz") add(Q.tpl.why, "why");
  }

  function renderSentence() {
    const el = $("sentence");
    el.innerHTML = "";
    if (Q.before) el.append(Q.before);
    Q.tokens.forEach((tok, i) => {
      if (i > 0) el.append(" ");
      if (tok.text != null) {
        const s = document.createElement("span");
        s.className = "fixed" + (tok === Q.tokens[Q.tokens.length - 1] ? " noun g-" + Q.G : "");
        s.textContent = i === 0 && Q.initial ? cap(tok.text) : tok.text;
        el.append(s);
        return;
      }
      const g = Q.gaps[tok.gap];
      const b = document.createElement("button");
      b.type = "button";
      b.className = "gap " + g.type;
      b.dataset.gap = tok.gap;
      if (tok.gap === Q.active && !Q.answered) b.classList.add("active");
      if (Q.answered) b.classList.add(g.chosen === g.answer ? "ok" : "ko");
      if (g.owner) {
        const o = document.createElement("span");
        o.className = "owner";
        o.textContent = g.owner.p.replace(" ·pl", " (pl)");
        b.append(o);
      }
      if (g.type === "end") {
        const st = document.createElement("span");
        st.className = "stem";
        st.textContent = i === 0 && Q.initial ? cap(g.stem) : g.stem;
        b.append(st);
      }
      const slot = document.createElement("span");
      slot.className = "slot";
      let v = g.chosen;
      if (v != null && g.type === "word" && i === 0 && Q.initial) v = cap(v);
      slot.textContent = v == null ? "" : v;
      if (v === "") slot.classList.add("empty-end");
      b.append(slot);
      if (Q.answered && g.chosen !== g.answer) {
        const fix = document.createElement("span");
        fix.className = "fix";
        fix.textContent = g.type === "end" ? (g.answer ? g.answer : "∅") : i === 0 && Q.initial ? cap(g.answer) : g.answer;
        b.append(fix);
      }
      b.addEventListener("click", () => { if (!Q.answered) { Q.active = tok.gap; renderSentence(); renderChoices(); updateBack(); } });
      el.append(b);
    });
    if (Q.after) el.append(Q.after);
    $("gloss").textContent = Q.adj ? `${Q.adj.w} = ${Q.adj.es} · ${Q.noun.w} = ${Q.noun.es}` : `${Q.noun.w} = ${Q.noun.es}`;
  }

  function renderChoices() {
    const box = $("choices");
    box.innerHTML = "";
    const g = Q.gaps[Q.active];
    box.dataset.type = g.type;
    g.options.forEach((opt, k) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "choice";
      b.dataset.key = k + 1;
      const first = Q.tokens.findIndex((t) => t.gap === Q.active) === 0 && Q.initial;
      b.innerHTML = `<span class="lbl"></span><kbd class="kbd-hint">${k + 1}</kbd>`;
      b.querySelector(".lbl").textContent = g.type === "word" && first ? cap(opt.label) : opt.label;
      if (g.chosen === opt.val) b.classList.add("picked");
      b.addEventListener("click", () => choose(opt));
      box.appendChild(b);
    });
  }

  function updateBack() {
    $("btn-back").hidden = Q.gaps.length < 2 || R.mode === "blitz";
    $("btn-back").disabled = Q.active === 0 || Q.answered;
  }

  function choose(opt) {
    if (!Q || Q.answered) return;
    const g = Q.gaps[Q.active];
    g.chosen = opt.val;
    g.pickedOpt = opt;
    SFX.click();
    const next = Q.gaps.findIndex((x, i) => i > Q.active && x.chosen == null);
    const anyEmpty = Q.gaps.findIndex((x) => x.chosen == null);
    if (next >= 0) Q.active = next;
    else if (anyEmpty >= 0) Q.active = anyEmpty;
    else return resolve(false);
    renderSentence();
    renderChoices();
    updateBack();
  }

  const comboMult = (c) => (c >= 10 ? 4 : c >= 6 ? 3 : c >= 3 ? 2 : 1);

  // skip: «No lo sé» o tiempo agotado (timeout = true)
  function resolve(skip, timeout) {
    if (Q.answered) return;
    Q.answered = true;
    $("screen-play").classList.add("answered");
    const elapsed = (performance.now() - Q.start) / 1000;
    const ok = !skip && Q.gaps.every((g) => g.chosen === g.answer);
    const prevMult = comboMult(R.combo);
    let pts = 0;

    // maestría hueco a hueco
    Q.gaps.forEach((g) => {
      const right = !skip && g.chosen === g.answer;
      if (g.owner) {
        // posesivo: la raíz cuenta para la persona, la terminación para la casilla de ein
        const o = g.pickedOpt;
        const stemOk = !skip && o && o.stem === g.stem;
        const endOk = !skip && o && o.end === g.end;
        mark(g.cell, stemOk ? (right ? true : null) : false);
        mark(g.endCell, endOk ? (right ? true : null) : false);
        if (right && g.stem === "euer") S.stats.euer++;
      } else {
        mark(g.cell, right);
      }
      if (right && Q.C === "G") S.stats.gen++;
    });
    if (ok && Q.kind === "adj" && Q.T === "none" && Q.C === "G" && (Q.G === "m" || Q.G === "n")) S.stats.strongGen++;
    S.stats.answered++;

    if (ok) {
      R.combo++;
      R.bestCombo = Math.max(R.bestCombo, R.combo);
      R.correct++;
      const base = R.mode === "blitz" ? 5 : 4 + 3 * Q.gaps.length;
      const mult = comboMult(R.combo);
      const fast = R.mode !== "blitz" && !Q.hint && elapsed < 3 + 2.5 * Q.gaps.length;
      pts = Math.round(base * (Q.hint ? 0.5 : 1)) * mult + (fast ? 3 : 0);
      Q.fast = fast;
    } else {
      R.combo = 0;
      R.wrong++;
      R.mistakes.push({ k: Q.card.k, given: skip ? "" : sentenceOf(Q, false), right: sentenceOf(Q, true) });
      if (R.mode === "survival") R.lives--;
      if (R.mode === "raster") R.penalty += RASTER_PENALTY;
      if ((R.mode === "train" || R.mode === "review") && Q.card.retries < 2) {
        R.queue.splice(Math.min(3, R.queue.length), 0, { k: Q.card.k, retries: Q.card.retries + 1 });
      }
    }
    if (R.mode === "raster") {
      R.results[Q.card.k] = ok;
      if (!R.queue.length) R.endTime = performance.now();
      paintMinimap();
    }
    R.done++;
    R.score += pts;
    addXp(pts);

    const board = $("board");
    if (ok) {
      restartAnim(board, "good");
      SFX.good(R.combo);
      floatText(`+${pts}`);
      const mult = comboMult(R.combo);
      if (mult > prevMult) {
        setTimeout(() => { floatText(`×${mult}`, true); SFX.mult(); }, 220);
        if (mult === 4) confetti(60);
      }
    } else {
      restartAnim(board, "bad");
      SFX.bad();
    }
    if (R.mode === "survival" && ok) R.qLimit = Math.max(SURVIVAL_MIN, R.qLimit - 0.75);

    // completar los huecos vacíos con la solución para que la frase se lea entera
    // En Blitz y Raster los aciertos pasan solos: sin panel, solo el botón elegido en verde.
    const quick = ok && (R.mode === "blitz" || R.mode === "raster");
    Q.tagsOpen = true;
    renderTags();
    renderSentence();
    if (quick) {
      renderChoices();
      [...$("choices").children].forEach((b) => { b.disabled = true; if (b.classList.contains("picked")) b.classList.add("right"); });
    } else showFeedback(ok, pts, skip, timeout);
    if (R.mode !== "blitz") speak(sentenceOf(Q, true));

    checkAchievements(false);
    save();
    updateHud();

    if (R.mode === "survival" && R.lives <= 0) {
      R.over = true;
      clearInterval(timerId);
      $("btn-next").textContent = "Ver resultado →";
    } else {
      $("btn-next").innerHTML = "Weiter <span>&rarr;</span>";
    }
    if (R.mode === "blitz") advanceId = setTimeout(nextQuestion, ok ? 450 : 1600);
    else if (R.mode === "raster" && ok) advanceId = setTimeout(nextQuestion, 650);
    else $("btn-next").focus({ preventScroll: true });
  }

  // right: true acierto limpio, false fallo, null visto sin subir
  function mark(k, right) {
    if (right === true) {
      if (Q.hint) seenM(k);
      else creditM(k);
      S.mastery[k].hit = 1;
    } else if (right === false) {
      setM(k, getM(k) - 2);
    } else seenM(k);
  }

  function showFeedback(ok, pts, skip, timeout) {
    $("picker").hidden = true;
    const fb = $("feedback");
    fb.hidden = false;
    fb.className = "feedback" + (ok ? "" : " bad");
    $("fb-title").textContent = ok ? (Q.fast ? "Blitzschnell!" : pick(["Richtig!", "Genau!", "Super!", "Stimmt!"])) : timeout ? "Zeit um!" : skip ? "Lösung" : "Falsch";
    $("fb-points").textContent = pts ? `+${pts}` + (comboMult(R.combo) > 1 ? ` · ×${comboMult(R.combo)}` : "") : "";
    $("fb-sent").textContent = sentenceOf(Q, true);
    const ul = $("fb-rules");
    ul.innerHTML = "";
    const rule = (txt, bad) => { const li = document.createElement("li"); li.textContent = txt; if (bad) li.className = "miss"; ul.appendChild(li); };
    // En Blitz solo si se falla; en el resto, la regla de cada hueco (las falladas, marcadas).
    ul.hidden = false;
    if (!ok || R.mode === "train" || R.mode === "review") rule(cap(Q.tpl.why) + ".", false);
    Q.gaps.forEach((g) => {
      const bad = g.chosen !== g.answer;
      if (ok && R.mode === "raster") return;
      if (g.owner) rule(posRule(g, Q), bad);
      else if (g.cell.startsWith("d:")) rule(detRule(g, Q), bad);
      else rule(adjRule(Q.T, Q.C, Q.G), bad);
    });
    if (ok && Q.hint) rule("Con pista: mitad de puntos y la casilla no sube de nivel.", false);
    if (timeout) rule("Se acabó el tiempo. Pierdes una vida.", true);
    else if (!ok && R.mode === "survival") rule("Pierdes una vida.", true);
    if (!ok && R.mode === "raster") rule(`+${RASTER_PENALTY} s de penalización.`, true);
  }

  function useHint() {
    if (!Q || Q.answered || Q.tagsOpen) return;
    Q.hint = true;
    Q.tagsOpen = true;
    renderTags();
    $("btn-hint").hidden = true;
  }

  function tickTimer() {
    if (!R || R.over) return;
    const now = performance.now();
    if (R.mode === "blitz") {
      const left = Math.max(0, R.deadline - now) / 1000;
      if (left <= 0) { R.over = true; clearInterval(timerId); clearTimeout(advanceId); setTimeout(endRound, 400); }
      updateHud(left);
    } else if (R.mode === "survival" && Q && !Q.answered) {
      const left = Math.max(0, Q.limit - (now - Q.start) / 1000);
      if (left <= 0) resolve(true, true);
      else {
        if (left <= 3 && Math.ceil(left) !== Q.lastTick) { Q.lastTick = Math.ceil(left); SFX.tick(); }
        updateHud(left);
      }
    } else if (R.mode === "raster") {
      updateHud();
    }
  }

  function heartSvg(lost, broke) {
    return `<svg viewBox="0 0 24 24" class="${lost ? "lost" : ""}${broke ? " broke" : ""}"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.1 0 3.6 1.2 5.4 3.2 1.8-2 3.3-3.2 5.4-3.2 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"/></svg>`;
  }

  const rasterTime = () => (R.endTime || performance.now()) - R.t0;
  let shownLives = 3;
  function updateHud(left) {
    if (!R) return;
    const status = $("hud-status");
    const fill = $("track-fill");
    status.classList.remove("warn");
    fill.classList.remove("timer", "low");
    if (R.mode === "blitz") {
      const l = left != null ? left : Math.max(0, R.deadline - performance.now()) / 1000;
      status.textContent = `0:${String(Math.ceil(l)).padStart(2, "0")}`;
      status.classList.toggle("warn", l <= 10);
      fill.classList.add("timer");
      fill.classList.toggle("low", l <= 10);
      fill.style.width = (l / BLITZ_SECS) * 100 + "%";
    } else if (R.mode === "survival") {
      if (shownLives !== R.lives || !status.querySelector(".hearts")) {
        status.innerHTML = `<span class="hearts">${[0, 1, 2].map((k) => heartSvg(k >= R.lives, k === R.lives && shownLives > R.lives)).join("")}</span>`;
        shownLives = R.lives;
      }
      const l = left != null ? left : Q && !Q.answered ? Q.limit : 0;
      fill.classList.add("timer");
      fill.classList.toggle("low", l <= 3);
      fill.style.width = (Q ? (l / Q.limit) * 100 : 0) + "%";
    } else if (R.mode === "raster") {
      const t = rasterTime() / 1000 + R.penalty;
      status.textContent = fmtTime(t) + (R.penalty ? ` (+${R.penalty})` : "");
      fill.style.width = (R.done / R.total) * 100 + "%";
    } else {
      const total = R.done + R.queue.length + (Q && !Q.answered ? 1 : 0);
      const pos = Math.min(total, R.done + (Q && !Q.answered ? 1 : 0));
      status.textContent = `${pos} / ${total}`;
      fill.style.width = (total ? (R.done / total) * 100 : 0) + "%";
    }
    const scoreEl = $("hud-score");
    if (scoreEl.textContent !== String(R.score)) { scoreEl.textContent = R.score; restartAnim(scoreEl, "bump"); }
    const combo = $("combo");
    if (R.combo >= 2) {
      const mult = comboMult(R.combo);
      combo.hidden = false;
      $("combo-n").textContent = R.combo;
      $("combo-x").textContent = "×" + mult;
      if (combo.dataset.mult !== String(mult)) { combo.dataset.mult = mult; restartAnim(combo, "pop"); }
    } else {
      combo.hidden = true;
      combo.dataset.mult = "1";
    }
  }

  // Mini tabla de Raster: se va rellenando casilla a casilla.
  function buildMinimap() {
    const mm = $("minimap");
    let html = `<table><thead><tr><th></th>${GENS.map((G) => `<th class="g-${G}">${GEN_SHORT[G]}</th>`).join("")}</tr></thead><tbody>`;
    CASES.forEach((C) => {
      html += `<tr><th>${C}</th>${GENS.map((G) => `<td data-k="a:${R.table}:${C}:${G}"></td>`).join("")}</tr>`;
    });
    mm.innerHTML = html + "</tbody></table>";
  }
  function paintMinimap() {
    document.querySelectorAll("#minimap td").forEach((td) => {
      const k = td.dataset.k;
      const { T, C, G } = parseCell(k);
      td.classList.toggle("cur", !!(Q && Q.card.k === k && !Q.answered));
      if (k in R.results) {
        td.className = R.results[k] ? "ok" : "ko";
        td.textContent = "-" + ADJ_END[T][C][G];
      }
    });
  }

  let resultAt = 0;
  function endRound() {
    clearInterval(timerId);
    clearTimeout(advanceId);
    if (!R) return;
    R.over = true;
    let record = false;
    if (R.mode === "blitz" && R.correct > S.best.blitz) { S.best.blitz = R.correct; record = true; }
    if (R.mode === "survival" && R.correct > S.best.survival) { S.best.survival = R.correct; record = true; }
    if (R.mode === "raster") {
      R.endTime = R.endTime || performance.now();
      const t = rasterTime() / 1000 + R.penalty;
      R.final = t;
      R.medal = t <= 60 && R.wrong === 0 ? 3 : t <= 100 && R.wrong <= 2 ? 2 : 1;
      const prev = S.raster[R.table];
      record = !prev || t < prev.time;
      S.raster[R.table] = {
        time: prev ? Math.min(prev.time, t) : t,
        medal: Math.max(prev ? prev.medal : 0, R.medal),
      };
    }
    checkAchievements(true);
    save();
    renderResult(record);
    show("result");
    resultAt = performance.now();
    SFX.end();
    const perfect = (R.mode === "train" || R.mode === "raster") && R.wrong === 0 && R.correct > 0;
    if (record || perfect) setTimeout(() => confetti(), 300);
  }

  function renderResult(record) {
    const total = R.correct + R.wrong;
    const acc = total ? R.correct / total : 0;
    $("res-mode").textContent = MODE_LABEL[R.mode] + (R.mode === "train" ? " · " + FOCUS_LABEL[S.focus] : R.mode === "raster" ? " · " + TYPE_ES[R.table] : "");
    let title, sub;
    if (R.mode === "blitz") {
      title = record ? "Neuer Rekord!" : R.correct >= 20 ? "Blitzschnell!" : "Zeit um!";
      sub = `${R.correct} terminaciones en ${BLITZ_SECS} segundos.` + (record ? "" : ` Récord: ${S.best.blitz}.`);
    } else if (R.mode === "survival") {
      title = record ? "Neuer Rekord!" : R.correct >= 10 ? "Stark!" : "Game over";
      sub = `Has aguantado ${R.correct} frase${R.correct === 1 ? "" : "s"}.` + (record ? "" : ` Récord: ${S.best.survival}.`);
    } else if (R.mode === "raster") {
      title = ["", "Bronze", "Silber", "Gold!"][R.medal];
      sub = `Tabla completa en ${fmtTime(R.final)}${R.penalty ? ` (con ${R.penalty} s de penalización)` : ""}.` +
        (record ? " Mejor tiempo." : ` Mejor: ${fmtTime(S.raster[R.table].time)}.`) +
        (R.medal < 3 ? " Oro: menos de 1:00 sin fallos." : "");
    } else {
      title = R.wrong === 0 ? "Fehlerfrei!" : acc >= 0.85 ? "Ausgezeichnet!" : acc >= 0.65 ? "Gut gemacht!" : acc >= 0.45 ? "Weiter so" : "Noch einmal";
      sub = R.wrong === 0 ? "Ni un fallo. Las casillas suben de nivel." : `Los fallos volvieron con otra frase hasta dos veces. Precisión ${Math.round(acc * 100)} %.`;
    }
    $("res-title").textContent = title;
    $("res-title").dataset.medal = R.mode === "raster" ? R.medal : "";
    $("res-sub").textContent = sub;
    $("res-score-label").textContent = R.mode === "raster" ? "Tiempo" : "Puntos";
    $("res-score").textContent = R.mode === "raster" ? fmtTime(R.final) : R.score;
    $("res-acc").textContent = `${R.correct}/${total}`;
    $("res-combo").textContent = R.bestCombo;
    $("res-xp").textContent = "+" + R.xp;

    const L = levelInfo(S.xp);
    $("res-lvl").textContent = `Parada ${L.lvl} · ${L.city}`;
    $("res-next").textContent = L.need ? `${L.need - L.into} XP para ${STATIONS[L.lvl]}` : "Endstation";
    const fill = $("res-fill");
    fill.style.width = "0%";
    requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = (L.need ? (L.into / L.need) * 100 : 100) + "%"; }));
    $("arrival").hidden = L.lvl <= R.startLvl;
    $("arrival-city").textContent = L.city;

    $("res-ach").hidden = R.newAch.length === 0;
    const al = $("res-ach-list");
    al.innerHTML = "";
    R.newAch.forEach((a) => al.appendChild(achItem(a, true)));

    const seenK = new Set();
    const uniq = R.mistakes.filter((m) => { if (seenK.has(m.k)) return false; seenK.add(m.k); return true; });
    $("res-mistakes").hidden = uniq.length === 0;
    $("btn-review").hidden = uniq.length === 0;
    const ml = $("mistake-list");
    ml.innerHTML = "";
    uniq.forEach(({ k, given, right }) => {
      const li = document.createElement("li");
      li.innerHTML = `<span class="m-tag"></span><div><div class="m-main" lang="de"></div><div class="m-sub"></div></div>`;
      const c = parseCell(k);
      li.querySelector(".m-tag").textContent = c.kind === "p" ? POSS[Number(c.T)].p.replace(" ·pl", "") : `${c.C} ${GEN_SHORT[c.G]}`;
      li.querySelector(".m-main").textContent = right;
      const sub = li.querySelector(".m-sub");
      if (given) { sub.append("tú: "); const s = document.createElement("s"); s.textContent = given; sub.append(s); }
      else sub.textContent = "sin responder";
      ml.appendChild(li);
    });
    R.reviewCards = uniq.map((m) => m.k);
  }

  function quitRound() {
    clearInterval(timerId);
    clearTimeout(advanceId);
    if (R && R.done > 0 && !R.over) { checkAchievements(false); save(); }
    R = null;
    Q = null;
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    renderHome();
    show("home");
  }

  // ---------------------------------------------------------------- eventos
  $("focus-seg").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-focus]");
    if (!b) return;
    S.focus = b.dataset.focus;
    save();
    renderHome();
  });
  $("btn-train").addEventListener("click", () => startRound("train"));
  document.querySelectorAll("button.mode[data-mode]").forEach((b) => b.addEventListener("click", () => startRound(b.dataset.mode)));
  $("btn-peek").addEventListener("click", () => { S.peek = !S.peek; save(); renderTables(); });

  $("btn-next").addEventListener("click", () => {
    if (!R) return;
    if (R.over) return endRound();
    nextQuestion();
  });
  $("btn-hint").addEventListener("click", useHint);
  $("btn-back").addEventListener("click", goBack);
  $("btn-skip").addEventListener("click", () => { if (Q && !Q.answered) resolve(true, false); });
  $("btn-speak").addEventListener("click", () => Q && speak(sentenceOf(Q, true), true));
  $("btn-quit").addEventListener("click", quitRound);
  $("btn-again").addEventListener("click", () => {
    if (!R) return startRound("train");
    if (R.mode === "review") return startRound("train");
    startRound(R.mode, null, R.table);
  });
  $("btn-review").addEventListener("click", () => R && startRound("review", R.reviewCards));
  $("btn-home").addEventListener("click", () => { R = null; renderHome(); show("home"); });

  function goBack() {
    if (!Q || Q.answered || Q.active === 0) return;
    Q.active--;
    renderSentence();
    renderChoices();
    updateBack();
  }

  $("btn-sound").addEventListener("click", () => { S.sound = !S.sound; save(); renderTopbar(); if (S.sound) SFX.good(0); });
  $("btn-voice").addEventListener("click", () => {
    S.voice = !S.voice;
    save();
    renderTopbar();
    if (S.voice) speak("Einsteigen, bitte!");
    else if ("speechSynthesis" in window) speechSynthesis.cancel();
  });
  $("btn-reset").addEventListener("click", () => {
    if (!confirm("¿Borrar XP, rachas, logros, tiempos y el dominio de todas las casillas?")) return;
    const keep = { sound: S.sound, voice: S.voice, focus: S.focus };
    S = Object.assign(defaults(), keep);
    save();
    renderHome();
  });

  document.addEventListener("keydown", (e) => {
    if ($("screen-result").dataset.active === "true") {
      const btn = e.target.closest("button, a");
      if (e.key === "Enter" && !e.repeat && !(btn && btn.getClientRects().length) && performance.now() - resultAt > 600) {
        e.preventDefault();
        $("btn-again").click();
      }
      return;
    }
    if (!Q || !R || $("screen-play").dataset.active !== "true") return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape") { quitRound(); return; }
    if (Q.answered) {
      if (e.key === "Enter" && !e.repeat && document.activeElement !== $("btn-next")) {
        e.preventDefault();
        $("btn-next").click();
      }
      return;
    }
    if (/^[1-6]$/.test(e.key)) {
      const b = $("choices").children[Number(e.key) - 1];
      if (b) { e.preventDefault(); b.click(); }
    } else if (e.key === "Backspace") {
      e.preventDefault();
      goBack();
    } else if (e.key === "?" || e.key.toLowerCase() === "t") {
      useHint();
    }
  });

  // ---------------------------------------------------------------- arranque
  rollDay();
  renderHome();
});
