import KV from '#lib/kv.js';
import { dayKey } from '#lib/dates.js';
import { shuffled } from '#lib/random.js';

export const MIN = 6e4, HOUR = 36e5, DAY = 864e5;

const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };

/** Da a cada pregunta su identificador, sacado del enunciado y las opciones: si cambian, su progreso empieza de cero. */
export function withIds(questions) {
  const seen = new Set();
  return questions.map((q, i) => {
    let id = 'q' + hash(q.q + '|' + q.o.join('|'));
    if (seen.has(id)) id += '-' + i;
    seen.add(id);
    return { ...q, id };
  });
}
export const cardsWithIds = (cards) => cards.map(([t, f, b]) => ({ id: 'f' + hash(f), t, f, b }));

/**
 * El banco con las explicaciones y las tarjetas en otro idioma. `bank`: { questions: { id: explicación },
 * cards: { id: [anverso, reverso] } }, con los ids de withIds y cardsWithIds; sin él, tal cual. Se aplica con los
 * ids ya puestos, que salen del texto original: el progreso es el mismo en los dos idiomas.
 */
export function translateBank(questions, cards, bank) {
  if (!bank) return { questions, cards };
  return {
    questions: questions.map((q) => ({ ...q, e: bank.questions['q' + hash(q.q + '|' + q.o.join('|'))] ?? q.e })),
    cards: cards.map((c) => { const [f, b] = bank.cards['f' + hash(c.f)] ?? [c.f, c.b]; return { ...c, f, b }; }),
  };
}

export const mmss = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };

/**
 * Lo que comparten todas las apps de estudio: progreso guardado (`S`), días de estudio, tema claro u oscuro,
 * fecha del examen y navegación. `screen` es lo que se ve: { page, nav, arg }; cada una es una visita nueva.
 */
export class StudyBase {
  screen = $state.raw({ page: 'home', nav: 'home' });
  ready = $state(false);
  S = $state({});
  session = $state.raw(null);
  round = $state.raw(null);
  exam = $state.raw(null);

  constructor(spec) {
    this.spec = spec;
    this.topics = spec.topics;
    this.topicKeys = Object.keys(spec.topics);
    this.questions = spec.questions;
    this.cards = spec.cards;
    this.S = this.defaults();
  }

  defaults() {
    const { extraState, settings } = this.spec;
    return {
      q: {}, f: {}, read: {}, sims: [], conf: { sure: [0, 0], doubt: [0, 0], guess: [0, 0] },
      ...structuredClone(extraState), settings: { ...settings }, days: [], theme: '',
    };
  }
  load() {
    try {
      const raw = KV.getItem(this.spec.key);
      if (raw) {
        const s = JSON.parse(raw), d = this.defaults();
        return Object.assign(d, s, { settings: Object.assign(d.settings, s.settings || {}), conf: Object.assign(d.conf, s.conf || {}) });
      }
    } catch (e) { /* sin progreso guardado */ }
    return this.defaults();
  }
  save() { try { KV.setItem(this.spec.key, JSON.stringify(this.S)); } catch (e) { /* ignorar */ } }

  /** Arranca con lo guardado. Devuelve cómo pararlo al salir de la página. */
  start() {
    this.S = this.load();
    this.applyTheme();
    this.go('home');
    this.ready = true;
    return () => { this.stop(); document.documentElement.removeAttribute('data-theme'); };
  }
  stop() { this.exam?.stop(); }
  reset() { this.S = this.defaults(); this.save(); this.show('home'); }

  // ---------------------------------------------------------------- días, tema y examen
  touchDay() { const t = dayKey(); if (!this.S.days.includes(t)) { this.S.days.push(t); this.save(); } }
  get streak() {
    let n = 0;
    const days = new Set(this.S.days), d = new Date();
    if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
    while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  applyTheme() {
    const { theme } = this.S;
    if (theme) document.documentElement.setAttribute('data-theme', theme);
    else document.documentElement.removeAttribute('data-theme');
  }
  toggleTheme() {
    const dark = this.S.theme ? this.S.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    this.S.theme = dark ? 'light' : 'dark';
    this.save();
    this.applyTheme();
  }
  get examMs() {
    const { examDate } = this.S.settings;
    if (!examDate) return null;
    const t = new Date(examDate + this.spec.examTime).getTime();
    return isNaN(t) ? null : t;
  }
  get daysLeft() { const t = this.examMs; return t == null ? null : Math.ceil((t - Date.now()) / DAY); }

  // ---------------------------------------------------------------- navegación
  /** Enseña una página; `nav`: la entrada del menú que queda marcada. */
  show(page, nav = page, arg = null) { this.screen = { page, nav, arg }; }
  go(page, arg) {
    window.scrollTo(0, 0);
    // Un simulacro a medias sigue donde estaba.
    if (page === 'exam' && this.exam && !this.exam.finished) { this.exam.touched(); this.show('examRun', 'exam'); }
    else this.show(page, page, arg);
  }

  // ---------------------------------------------------------------- preguntas y flashcards
  seenQ(id) { return this.S.q[id] || {}; }
  questionState(id) { return this.stateIn(this.S.q, id, { box: 0, due: 0, ok: 0, ko: 0, seen: 0 }); }
  cardState(id) { return this.stateIn(this.S.f, id, { box: 0, due: 0 }); }
  stateIn(map, id, empty) { if (!map[id]) map[id] = empty; return map[id]; }
  ofTopic(t) { return t ? this.questions.filter((q) => q.t === t) : this.questions; }
  get dueQ() { const now = Date.now(); return this.questions.filter((q) => { const s = this.seenQ(q.id); return s.seen && s.due <= now; }); }
  get dueF() { const now = Date.now(); return this.cards.filter((f) => { const s = this.S.f[f.id]; return !s || s.due <= now; }); }
  /** Flashcards que tocan y ya se habían visto. */
  get againF() { return this.dueF.filter((f) => this.S.f[f.id]).length; }
  /** Apunta una respuesta; cada app decide en `schedule` cuándo vuelve la pregunta. */
  recordQ(id, ok, conf) {
    const st = this.questionState(id);
    st.seen++;
    ok ? st.ok++ : st.ko++;
    st.last = Date.now();
    this.schedule(st, ok, conf);
    this.touchDay();
    this.save();
  }
  startCards(topic, all) {
    const cards = CardRound.pick(this, topic, all);
    if (!cards.length) return;
    this.round = new CardRound(cards);
    this.show('cards', 'flash');
  }
  startRound(qs, minutes) {
    this.exam?.stop();
    this.exam = new ExamRound(qs, qs.map((q) => this.optOrder(q)), minutes, () => this.finishExam());
    this.show('examRun', 'exam');
  }
  askNext(i) {
    const P = this.session, q = P.items[i];
    P.i = i;
    P.current = new Answer(q, this.optOrder(q));
  }
  boxOf(f) { return this.S.f[f.id]?.box || 0; }

  /** Orden en que salen las opciones: barajadas, menos las que hablan de las demás («None of…»), que van al final. */
  optOrder(q) {
    const all = q.o.map((_, i) => i);
    if (q.ns) return all;
    const isMeta = (i) => this.spec.isMeta.test(q.o[i]);
    return shuffled(all.filter((i) => !isMeta(i))).concat(all.filter(isMeta));
  }
}

/** Una pregunta que se está respondiendo, de la sesión o de un taller. `sel`: opción elegida, o lista si hay varias. */
export class Answer {
  sel = $state.raw(null);
  result = $state.raw(null);   // corrección: { ok, blank, pts }
  constructor(q, order) { this.q = q; this.order = order; if (q.m) this.sel = []; }
  get done() { return !!this.result; }
  get hasSel() { return this.q.m ? this.sel.length > 0 : this.sel != null; }
  pick(oi) { if (!this.done) this.sel = this.q.m ? toggled(this.sel, oi) : oi; }
  pickNth(n) { const oi = this.order[n]; if (oi != null) this.pick(oi); }
}

/** Una sesión de práctica. */
export class Session {
  i = $state(0);
  items = $state.raw([]);
  current = $state.raw(null);
  results = [];
  constructor(init) { Object.assign(this, init); }
}

/** Una tanda de flashcards. */
export class CardRound {
  i = $state(0);
  flip = $state(false);
  done = $state(0);
  cards = $state.raw([]);
  requeued = new Set();
  constructor(cards) { this.cards = cards; }
  get card() { return this.cards[this.i]; }

  static pick(app, topic, all) {
    const pool = shuffled((all ? app.cards : app.dueF).filter((f) => !topic || f.t === topic));
    return all ? pool : pool.sort((a, b) => app.boxOf(a) - app.boxOf(b)).slice(0, 20);
  }
  next() { this.done++; this.i++; this.flip = false; }

  /** Espacio gira; 1-3 puntúan con `rate`. */
  key(e, rate) {
    if (!this.card) return;
    if (e.key === ' ') { e.preventDefault(); this.flip = true; }
    else if (this.flip && /^[1-3]$/.test(e.key)) rate(+e.key - 1);
  }
}

/** Un simulacro en marcha: respuestas, marcas de duda y reloj. `sel` es una opción, o una lista si hay varias correctas. */
export class ExamRound {
  i = $state(0);
  ans = $state([]);
  flag = $state([]);
  left = $state(0);
  confirming = $state(false);  // «Entregar» pulsado una vez
  finished = $state(false);
  result = $state.raw(null);

  constructor(qs, orders, minutes, onTimeout) {
    this.qs = qs;
    this.orders = orders;
    this.ans = qs.map((q) => (q.m ? [] : null));
    this.flag = qs.map(() => false);
    this.end = Date.now() + minutes * MIN;
    this.left = this.end - Date.now();
    this.timer = setInterval(() => {
      const left = this.end - Date.now();
      if (left <= 0) onTimeout(); else this.left = left;
    }, 1000);
  }
  get q() { return this.qs[this.i]; }
  get order() { return this.orders[this.i]; }
  answered(k) { const a = this.ans[k]; return Array.isArray(a) ? a.length > 0 : a != null; }
  get blanks() { return this.qs.filter((_, k) => !this.answered(k)).length; }

  touched() { this.confirming = false; this.left = this.end - Date.now(); }
  goTo(k) { if (k < 0 || k >= this.qs.length) return; this.i = k; this.touched(); }
  pick(oi) { this.ans[this.i] = this.q.m ? toggled(this.ans[this.i], oi) : this.ans[this.i] === oi ? null : oi; this.touched(); }
  mark(on) { this.flag[this.i] = on; this.touched(); }
  stop() { clearInterval(this.timer); }

  key(e, letters) {
    const n = +e.key;
    if (n >= 1 && n <= letters.length) { const oi = this.order[n - 1]; if (oi != null) this.pick(oi); }
    else if (e.key === 'ArrowRight') this.goTo(this.i + 1);
    else if (e.key === 'ArrowLeft') this.goTo(this.i - 1);
  }
}

export const toggled = (list, x) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);
