import { account } from '#lib/account.js';
import KV from '#lib/kv.js';
import { pick, shuffled } from '#lib/random.js';
import { Answer, cardsWithIds, DAY, HOUR, MIN, Session, StudyBase, translateBank, withIds } from './base.svelte.js';

/* Repetición espaciada, cajas 0-6. Un fallo vuelve a los 10 minutos (y una vez más en la misma sesión).
   Un acierto no vuelve antes de 20 horas: «Seguro» salta al menos a la caja 3 (3 días), «Dudo» al menos a la
   2 (1 día) y «A ojo» cuenta como suerte (1 día, misma caja). Con fecha de examen, los intervalos se acortan
   para que todo vuelva al menos una vez antes. */
const STEP = [0, 10 * MIN, DAY, 3 * DAY, 7 * DAY, 16 * DAY, 35 * DAY];

/**
 * Las apps de estudio (com, cpm2, cpmfinal): portada, resúmenes, práctica con repetición espaciada, talleres
 * de ejercicios generados, flashcards, simulacros y estrategia. Las pinta StudyApp.svelte.
 *
 * `spec` describe la app:
 *   key, settings, extraState   clave guardada, ajustes iniciales y campos propios del progreso
 *   T                           textos del idioma (texts.js: es.js o en.js)
 *   X                           textos propios: primeros pasos, talleres, notas del simulacro
 *   topics                      { clave: { name, short, color } }, en orden
 *   questions, cards            banco [{t, q, o, a, e, c?, m?, ns?…}] y flashcards [[tema, anverso, reverso]]
 *   bank, tr                    traducción del banco (translateBank) y el `tr` de la app, para el origen de cada pregunta (`x`)
 *   generators                  { clave: { t, name, desc, make } }
 *   labs                        [{ title, topics }]: cómo se agrupan los talleres; ownLab: clave del que no es un generador
 *   isMeta                      opciones que van siempre al final («None of…»)
 *   examTime, examSizes, unseenChance, codeFirst, codeInMistakes, cardBackClass
 */
export class Study extends StudyBase {
  lab = $state.raw(null);   // ejercicio del taller

  constructor(spec) {
    super({ ...spec, ...translateBank(withIds(spec.questions), cardsWithIds(spec.cards), spec.bank), extraState: { gen: {}, ...spec.extraState } });
    this.T = spec.T;
    this.X = spec.X;
    this.tr = spec.tr;
    this.generators = spec.generators;
    this.genKeys = Object.keys(spec.generators);
  }
  start() { const stop = super.start(); account.prepare(); return stop; }

  // ---------------------------------------------------------------- formato
  fmt(x, d = 2) { return x.toFixed(d).replace('.', this.T.decimal); }
  dateStr(t) { return new Date(t).toLocaleDateString(this.T.locale, { day: 'numeric', month: 'short' }); }
  dateTimeStr(t) { return new Date(t).toLocaleString(this.T.locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }
  rightLetters({ q, order }) { return (q.m ? q.a : [q.a]).map((i) => this.T.letters[order.indexOf(i)]).sort().join(', '); }

  // ---------------------------------------------------------------- repetición espaciada
  capByExam(d) {
    const ex = this.examMs;
    if (ex) { const left = ex - Date.now(); if (left > 0) d = Math.min(d, Math.max(left * 0.5, 20 * HOUR)); }
    return d;
  }
  schedule(st, ok, conf) {
    const now = Date.now();
    if (!ok) { st.box = 1; st.due = now + 10 * MIN; st.lastOk = false; return; }
    st.lastOk = true;
    if (conf === 'guess') { st.box = Math.max(st.box || 0, 1); st.due = now + this.capByExam(DAY); return; }
    st.box = Math.min(6, Math.max(conf === 'sure' ? 3 : 2, (st.box || 0) + (conf === 'sure' ? 2 : 1)));
    st.due = now + this.capByExam(STEP[st.box]);
  }
  recordGen(k, ok) { const g = this.stateIn(this.S.gen, k, { ok: 0, ko: 0 }); ok ? g.ok++ : g.ko++; }

  get wrongQ() { return this.questions.filter((q) => this.seenQ(q.id).lastOk === false); }
  unseenQ(t) { return this.ofTopic(t).filter((q) => !this.seenQ(q.id).seen); }
  get masteredQ() { return this.questions.filter((q) => { const s = this.seenQ(q.id); return (s.box || 0) >= 4 && s.lastOk !== false; }); }
  get aheadQ() { const now = Date.now(); return this.questions.filter((q) => { const s = this.seenQ(q.id); return s.seen && s.due > now; }); }
  mastery(t) {
    const qs = this.ofTopic(t);
    return qs.reduce((s, q) => { const x = this.seenQ(q.id); return s + (x.lastOk === false ? 0 : Math.min(x.box || 0, 4) / 4); }, 0) / qs.length;
  }
  /** Nota estimada: según lo asentada que está cada pregunta y los dos últimos simulacros. */
  get predicted() {
    const { pen } = this.S.settings, chance = [this.spec.unseenChance, 0.4, 0.6, 0.75, 0.88, 0.93, 0.96];
    const ev = this.questions.reduce((s, q) => { const x = this.seenQ(q.id), p = x.lastOk === false ? 0.35 : chance[x.box || 0]; return s + Math.max(0, p - (1 - p) * pen); }, 0) / this.questions.length;
    let g = ev * 10;
    const sims = this.S.sims.slice(-2);
    if (sims.length) g = 0.5 * g + 0.5 * sims.reduce((s, x) => s + x.grade, 0) / sims.length;
    return Math.max(0, Math.min(10, g));
  }

  genItem(k) { const g = this.generators[k]; return { ...g.make(), t: g.t, gen: k, id: 'g:' + k }; }

  /** Puntuación tipo examen: +1 / −pen (con +4/−1, pen = 0,25); varias correctas como Moodle. */
  score(q, sel) {
    if (!q.m) {
      if (sel == null) return { ok: false, blank: true, pts: 0 };
      const ok = sel === q.a;
      return { ok, blank: false, pts: ok ? 1 : -this.S.settings.pen };
    }
    if (!sel?.length) return { ok: false, blank: true, pts: 0 };
    const nG = q.a.length, nB = q.o.length - nG, g = sel.filter((i) => q.a.includes(i)).length, b = sel.length - g;
    return { ok: g === nG && b === 0, blank: false, pts: Math.max(0, g / nG - (nB ? b / nB : 0)) };
  }

  /** Qué hacer ahora: { t, d, b, a } (título, porqué, botón y acción). */
  get nextStep() {
    const { T, X, S, topics, topicKeys } = this;
    const unread = topicKeys.filter((t) => !S.read[t]), seen = this.questions.some((q) => this.seenQ(q.id).seen);
    const dq = this.dueQ.length, df = this.againF, dl = this.daysLeft, fresh = this.unseenQ().length;
    const learn = (t) => () => this.go('learn', t);
    if (!seen && unread.length === topicKeys.length) return { ...X.firstStep, a: learn(topicKeys[0]) };
    if (dq + df >= 8) return { t: T.reviewsDue(dq, df), d: T.reviewsDueWhy, b: dq ? T.reviewQuestions : T.reviewCards, a: () => (dq ? this.practise('due') : this.go('flash')) };
    if (X.examNow && dl != null && dl >= 0 && dl <= 1 && S.sims.length < 2) return { ...X.examNow, a: () => this.go('exam') };
    if (unread.length) return { t: T.learnTopic(topics[unread[0]].name), d: T.learnTopicWhy, b: T.goToTopic, a: learn(unread[0]) };
    const [weak, m] = topicKeys.map((t) => [t, this.mastery(t)]).sort((a, b) => a[1] - b[1])[0];
    if (m < 0.6 && this.unseenQ(weak).length) return { t: T.weakest(topics[weak].name), d: T.mastery(Math.round(m * 100)), b: T.practiseTopic, a: () => this.practise(weak) };
    if (Object.values(S.gen).reduce((s, x) => s + (x.ok || 0) + (x.ko || 0), 0) < 12) return { t: T.tryLabs, d: X.labs, b: T.goToLabs, a: () => this.go('lab') };
    if (fresh) return { t: T.smartReview, d: T.newLeft(fresh), b: T.start, a: () => this.practise('smart') };
    return { ...X.takeExam(S.settings), a: () => this.go('exam') };
  }

  // ---------------------------------------------------------------- navegación
  go(page, arg) {
    super.go(page, arg);
    if (page !== 'lab' || !arg) return;
    if (this.generators[arg]) this.newLab(arg);
    else if (arg === this.spec.ownLab) this.show('ownLab', 'lab');
  }

  // ---------------------------------------------------------------- práctica
  /** `mode`: smart, due, wrong, ahead o un tema. */
  practise(mode) {
    const { items, note } = this.buildSession(mode);
    if (!items.length) { this.show('allDone', 'practice'); return; }
    this.session = new Session({ mode, items, note });
    this.askNext(0);
    this.show('session', 'practice');
    window.scrollTo(0, 0);
  }
  buildSession(mode, n = 10) {
    const { T, topics, generators, genKeys } = this;
    const now = Date.now(), st = (q) => this.seenQ(q.id), box = (q) => st(q).box || 0;
    const due = this.dueQ.sort((a, b) => (st(a).lastOk === false ? 0 : 1) - (st(b).lastOk === false ? 0 : 1) || box(a) - box(b) || st(a).due - st(b).due);
    let items = [], note = '';
    if (mode === 'due') items = due.slice(0, n);
    else if (mode === 'wrong') items = shuffled(this.wrongQ).slice(0, n);
    else if (mode === 'ahead') items = shuffled(this.questions.filter((q) => st(q).seen && st(q).due > now).sort((a, b) => box(a) - box(b) || st(a).due - st(b).due).slice(0, n));
    else if (topics[mode]) {
      const d = due.filter((q) => q.t === mode), half = Math.ceil(n / 2);
      items = d.slice(0, half).concat(shuffled(this.unseenQ(mode)));
      if (items.length < n) items = items.concat(d.slice(half));
      items = shuffled(items.slice(0, n));
      const gk = genKeys.filter((k) => generators[k].t === mode);
      if (items.length < n && gk.length) {
        if (!items.length) note = T.topicDone;
        while (items.length < n) items.push(this.genItem(pick(gk)));
      }
    } else {
      const nS = n - 2, out = due.slice(0, Math.ceil(nS * 0.6));
      const pools = this.topicKeys.slice().sort((a, b) => this.mastery(a) - this.mastery(b)).map((t) => shuffled(this.unseenQ(t)));
      for (let k = 0; out.length < nS && pools.some((p) => p.length); k++) { const p = pools[k % pools.length]; if (p.length) out.push(p.shift()); }
      for (const q of due) { if (out.length >= nS) break; if (!out.includes(q)) out.push(q); }
      items = shuffled(out);
      if (!out.length) note = T.bankDone;
      const gk = shuffled(genKeys).sort((a, b) => this.mastery(generators[a].t) - this.mastery(generators[b].t));
      for (let i = 0; items.length < n; i++) items.splice(Math.floor(Math.random() * (items.length + 1)), 0, this.genItem(gk[i % gk.length]));
    }
    return { items, note };
  }
  /** `conf`: sure, doubt o guess; null = en blanco. */
  answer(conf) {
    const { S, session: P } = this, A = P.current, { q } = A;
    if (A.done || (conf && !A.hasSel)) return;
    const r = this.score(q, conf === null ? null : A.sel);
    r.conf = conf;
    P.results[P.i] = r;
    if (q.gen) { this.recordGen(q.gen, r.ok); this.touchDay(); this.save(); }
    else if (!q.again) this.recordQ(q.id, r.ok, conf);
    if (conf && !r.blank) { S.conf[conf][r.ok ? 0 : 1]++; this.save(); }
    if (!r.ok && !q.again) P.items = P.items.toSpliced(Math.min(P.items.length, P.i + 4), 0, { ...q, again: true });
    A.result = r;
  }
  nextQuestion() {
    const P = this.session;
    if (P.i + 1 >= P.items.length) { this.show('sessionEnd', 'practice'); KV?.flush(); return; }
    this.askNext(P.i + 1);
    window.scrollTo(0, 0);
  }
  practiseAgain() {
    const { mode } = this.session;
    const empty = (mode === 'due' && !this.dueQ.length) || (mode === 'wrong' && !this.wrongQ.length);
    this.practise(empty ? 'smart' : mode);
  }

  // ---------------------------------------------------------------- talleres
  newLab(k) {
    const q = this.genItem(k);
    this.lab = new Answer(q, this.optOrder(q));
    this.show('labExercise', 'lab');
    window.scrollTo(0, 0);
  }
  checkLab() {
    const A = this.lab;
    if (!A.hasSel || A.done) return;
    const r = this.score(A.q, A.sel);
    this.recordGen(A.q.gen, r.ok);
    this.touchDay();
    this.save();
    A.result = r;
  }

  // ---------------------------------------------------------------- flashcards
  rateCard(r) {
    const { round } = this, c = round.card, st = this.cardState(c.id), now = Date.now();
    if (r === 0) {
      st.box = 1;
      st.due = now + 10 * MIN;
      if (!round.requeued.has(c.id)) { round.requeued.add(c.id); round.cards = round.cards.toSpliced(Math.min(round.cards.length, round.i + 5), 0, c); }
    } else if (r === 1) { st.box = Math.max(1, st.box); st.due = now + this.capByExam(DAY); }
    else { st.box = Math.min(6, Math.max(2, st.box + 1)); st.due = now + this.capByExam(STEP[st.box]); }
    st.last = now; // which answer counts when two devices have one (#lib/merge.js)
    round.next();
    this.touchDay();
    this.save();
  }

  // ---------------------------------------------------------------- simulacro
  startExam() {
    const { n, gens, minutes } = this.S.settings;
    this.startRound(this.pickExam(n, Math.min(gens, n)), minutes);
  }
  /** Reparte las preguntas entre los temas; dentro de cada uno, antes las no vistas y las flojas. */
  pickExam(n, gens) {
    const { topicKeys } = this, now = Date.now(), nS = n - gens, quota = {};
    let sum = 0;
    topicKeys.forEach((t) => { quota[t] = Math.floor(nS * this.ofTopic(t).length / this.questions.length); sum += quota[t]; });
    const ord = shuffled(topicKeys);
    for (let i = 0; sum < nS; i++, sum++) quota[ord[i % ord.length]]++;
    const rank = (q) => {
      const s = this.seenQ(q.id);
      if (!s.seen) return 0;
      const r = s.lastOk === false ? 1 : s.due <= now ? 2 : (s.box || 0) < 4 ? 3 : 4;
      return s.lastOk && now - (s.last || 0) < 3 * DAY ? r + 3 : r;
    };
    const qs = topicKeys.flatMap((t) => shuffled(this.ofTopic(t)).sort((a, b) => rank(a) - rank(b)).slice(0, quota[t]));
    shuffled(this.genKeys).slice(0, gens).forEach((k) => qs.push(this.genItem(k)));
    return shuffled(qs);
  }
  finishExam() {
    const { exam: E, S } = this;
    if (!E || E.finished) return;
    E.stop();
    E.finished = true;
    let right = 0, wrong = 0, blank = 0, pts = 0, alt = 0;
    const per = {};
    const res = E.qs.map((q, k) => {
      const r = this.score(q, E.ans[k]), col = r.blank ? 2 : r.ok ? 0 : 1;
      (per[q.t] ||= [0, 0, 0])[col]++;
      if (r.blank) blank++; else if (r.ok) right++; else wrong++;
      pts += r.pts;
      if (!E.flag[k]) alt += r.pts;
      if (q.gen) this.recordGen(q.gen, r.ok);
      else if (!r.blank) this.recordQ(q.id, r.ok, 'doubt');
      return r;
    });
    const n = E.qs.length, grade = Math.max(0, pts) / n * 10, altGrade = Math.max(0, alt) / n * 10;
    const hasFlags = E.flag.some((f, k) => f && E.answered(k));
    S.sims.push({ date: Date.now(), grade, right, wrong, blank, n, alt: hasFlags ? altGrade : null });
    this.save();
    E.result = { right, wrong, blank, pts, n, grade, altGrade, hasFlags, per, res };
    this.show('examEnd', 'exam');
    this.touchDay();
    KV?.flush();
    window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------- teclado
  onkeydown = (e) => {
    if (e.target.matches?.('input,select,textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
    const { page } = this.screen, { letters } = this.T, k = e.key.toLowerCase();
    const nth = /^[1-9]$/.test(k) && +k <= letters.length ? +k - 1 : -1;
    if (page === 'session') {
      const A = this.session.current, conf = { q: 'sure', w: 'doubt', e: 'guess' }[k];
      if (A.done) { if (k === 'enter') { e.preventDefault(); this.nextQuestion(); } }
      else if (nth >= 0) A.pickNth(nth);
      else if (conf) this.answer(conf);
    } else if (page === 'labExercise') {
      const A = this.lab;
      if (nth >= 0) A.pickNth(nth);
      else if (k === 'enter') { e.preventDefault(); if (A.done) this.newLab(A.q.gen); else this.checkLab(); }
    } else if (page === 'cards') this.round.key(e, (r) => this.rateCard(r));
    else if (page === 'examRun') this.exam.key(e, letters);
  };
}
