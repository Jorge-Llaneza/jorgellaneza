/* CPM · Objetivo 8 (archivada). Comparte la base de las apps de estudio, pero con su propio repaso de cinco cajas,
   puntuación +4 / −1 y problemas de cálculo en vez de talleres. */
import { lang } from '#lib/lang.js';
import { shuffled } from '#lib/random.js';
import { DAY, Session, StudyBase, translateBank } from '#lib/study/base.svelte.js';
import bank from '#lib/study/cpm/bank1to5.en.js';
import { F, Q, TOPICS } from './data.js';
import { GEN } from './problems.js';
import { tr } from './i18n.js';

export const T = {
  // Cabecera
  homeLink: tr('Volver a jorgellaneza.es'), streakTitle: tr('Días seguidos estudiando'), themeTitle: tr('Cambiar tema'), theme: tr('Cambiar tema'), loading: '',
  nav: { home: tr('Inicio'), learn: tr('Aprender'), practice: tr('Practicar'), flash: tr('Flashcards'), problems: tr('Cálculos'), exam: tr('Simulacro'), strategy: tr('Estrategia') },
  markRead: tr('Marcar como leído'),

  // Calibración
  sure: tr('Seguro'), doubt: tr('Dudo'), guess: tr('A ciegas'),
  calibrateMore: tr('Marca tu seguridad en cada pregunta: con unas 10 dudosas ya podremos decirte si te conviene responderlas en el examen.'),
  answerDoubts: (pct) => tr('✅ Cuando dudas aciertas el {pct}%: <b>responde las dudosas</b> en el examen.', { pct }),
  leaveDoubts: (pct) => tr('⚠️ Cuando dudas solo aciertas el {pct}%: <b>déjalas en blanco</b> salvo que hayas descartado opciones.', { pct }),
  atThreshold: tr('Estás justo en el umbral: responde solo si has descartado al menos una opción.'),

  // Flashcards
  allTopics: tr('Todos los temas'), startN: (n) => tr('Empezar ({n})', { n }), wholeTopic: tr('Repasar todas del tema'),
  boxes: tr('Estado por caja (Leitner)'), boxNew: tr('Nuevas'), box: (b) => tr('Caja ') + b,
  cardsDone: (n) => tr('✅ Has repasado {n} tarjetas.', { n }), back: tr('Volver'), nowQuestions: tr('Ahora, preguntas tipo test →'),
  flip: tr('Piensa la respuesta y pulsa para girar'), space: tr('Espacio'), knewNot: tr('No lo sabía'), knewPartly: tr('A medias'), knewIt: tr('Lo sabía'),

  // Simulacro
  mockExam: tr('Simulacro'), questionOf: (i, n) => tr('Pregunta {i} de {n}', { i, n }),
  answeredFlagged: (answered, flagged) => tr('{answered} respondidas · {flagged} marcadas como dudosas · pulsa una opción seleccionada para dejarla en blanco', { answered, flagged }),
  flag: tr('Marcar como dudosa'), prevBtn: tr('Anterior'), nextBtn: tr('Siguiente →'), submit: tr('Entregar examen'), submitSure: tr('Confirmar entrega'),
  blanksLeft: (n) => tr('Tienes {n} en blanco.', { n }), allAnswered: tr('Todas respondidas.'),
};

const topics = Object.fromEntries(Object.entries(TOPICS).map(([t, { name, short, color }]) => [t, { name: tr(name), short: tr(short), color }]));

const BOX_DAYS = [0, 0.007, 1, 2, 4, 8];
const BOX_CHANCE = [0.3, 0.45, 0.65, 0.8, 0.9, 0.95];   // probabilidad de acertar según la caja

export class Goal8 extends StudyBase {
  T = T;
  problemKind = 'fitts';

  constructor() {
    super({
      key: 'cpm-objetivo8-v1', topics, ...translateBank(Q, F, lang === 'en' ? bank : null), extraState: { prob: {} },
      settings: { examDate: '', plus: 4, minus: 1, n: 20, minutes: 30 }, examTime: 'T09:00:00',
      isMeta: /^(None|All of them|Every answer|More than one|Both|Only [A-E]\b|\([a-e]\)|[a-e]\)|[A-E] and [A-E])/i,
    });
  }

  schedule(st, ok) {
    st.box = ok ? Math.min(5, (st.box || 0) + 1) : 1;
    let d = BOX_DAYS[st.box] * DAY;
    const ex = this.examMs;
    if (ex) { const left = ex - Date.now(); if (left > 0) d = Math.min(d, Math.max(left / 3, 0.007 * DAY)); }
    st.due = Date.now() + d;
  }
  box(q) { return this.seenQ(q.id).box || 0; }
  mastery(t) { const qs = this.ofTopic(t); return qs.reduce((s, q) => s + Math.min(this.box(q), 3) / 3, 0) / qs.length; }
  get wrongQ() { return this.questions.filter((q) => { const s = this.seenQ(q.id); return s.ko > 0 && s.box < 3; }); }
  /** Nota estimada, a medias con la media de los dos últimos simulacros. */
  get predicted() {
    const { plus, minus } = this.S.settings;
    const ev = this.questions.reduce((s, q) => { const p = BOX_CHANCE[this.box(q)]; return s + Math.max(0, p * plus - (1 - p) * minus); }, 0) / this.questions.length;
    let g = ev / plus * 10;
    const sims = this.S.sims.slice(-2);
    if (sims.length) g = 0.5 * g + 0.5 * sims.reduce((s, x) => s + x.grade, 0) / sims.length;
    return Math.max(0, Math.min(10, g));
  }
  /** Qué hacer ahora: { t, d, b, a } (título, porqué, botón y acción). */
  get nextStep() {
    const { S, topics, topicKeys } = this;
    const unread = topicKeys.filter((t) => !S.read[t]), dq = this.dueQ.length, df = this.againF;
    if (unread.length === topicKeys.length) return { t: tr('Empieza por el T1'), d: tr('Lee el resumen del T1 (10 min) y haz su test justo después. Lo que recuerdas al terminar de leer es lo que de verdad has aprendido.'), b: tr('Ir al T1'), a: () => this.go('learn', 't1') };
    if (dq + df >= 8) return { t: tr('Repaso espaciado: {dq} preguntas y {df} flashcards pendientes', { dq, df }), d: tr('Repasar justo antes de olvidar es lo que más rinde por minuto invertido.'), b: dq ? tr('Repasar preguntas') : tr('Repasar flashcards'), a: () => (dq ? this.practise('due') : this.go('flash')) };
    if (unread.length) return { t: tr('Aprende {name}', { name: topics[unread[0]].name }), d: tr('Lee el resumen y haz el test del tema enseguida.'), b: tr('Ir al tema'), a: () => this.go('learn', unread[0]) };
    const [weak, m] = topicKeys.map((t) => [t, this.mastery(t)]).sort((a, b) => a[1] - b[1])[0];
    if (m < 0.7) return { t: tr('Refuerza tu tema más flojo: {name}', { name: topics[weak].name }), d: tr('Dominio actual: {a}%. Practica hasta pasar del 70%.', { a: Math.round(m * 100) }), b: tr('Practicar este tema'), a: () => this.practise(weak) };
    if (Object.values(S.prob).reduce((s, x) => s + (x.ok || 0), 0) < 8) return { t: tr('Practica los cálculos (Fitts, Hick, GOMS…)'), d: tr('Son puntos casi seguros si dominas las fórmulas.'), b: tr('Ir a Cálculos'), a: () => this.go('problems') };
    return { t: tr('Haz un simulacro cronometrado'), d: tr('Practica en condiciones de examen y comprueba tu estrategia de blancos.'), b: tr('Empezar simulacro'), a: () => this.go('exam') };
  }

  // ---------------------------------------------------------------- práctica
  selectQuestions(mode, n = 10) {
    const { questions } = this, now = Date.now(), st = (q) => this.seenQ(q.id), byBox = (a, b) => this.box(a) - this.box(b);
    if (mode === 'due') return shuffled(this.dueQ).sort(byBox).slice(0, n);
    if (mode === 'wrong') return shuffled(this.wrongQ).slice(0, n);
    if (this.topics[mode]) {
      const pool = this.ofTopic(mode);
      const unseen = shuffled(pool.filter((q) => !st(q).seen));
      const rest = shuffled(pool.filter((q) => st(q).seen && st(q).due > now)).sort(byBox);
      return shuffled(pool.filter((q) => st(q).seen && st(q).due <= now)).concat(unseen, rest).slice(0, n);
    }
    // Repaso inteligente: pendientes, nuevas de los temas más flojos y, si faltan, las de menor caja.
    const out = shuffled(this.dueQ).slice(0, Math.ceil(n * 0.6));
    const order = this.topicKeys.slice().sort((a, b) => this.mastery(a) - this.mastery(b));
    const unseen = order.map((t) => shuffled(this.ofTopic(t).filter((q) => !st(q).seen)));
    for (let k = 0; out.length < n && unseen.some((a) => a.length); k++) { const a = unseen[k % unseen.length]; if (a.length) out.push(a.shift()); }
    if (out.length < n) out.push(...questions.filter((q) => !out.includes(q)).sort((a, b) => byBox(a, b) || (st(a).due || 0) - (st(b).due || 0)).slice(0, n - out.length));
    return shuffled(out);
  }
  /** `mode`: smart, due, wrong o un tema. */
  practise(mode) {
    const items = this.selectQuestions(mode);
    if (!items.length) { this.show('practice'); return; }
    this.session = new Session({ mode, items });
    this.askNext(0);
    this.show('session', 'practice');
    window.scrollTo(0, 0);
  }
  /** `conf`: sure, doubt o guess; null = en blanco. */
  answer(conf) {
    const P = this.session, A = P.current, blank = conf === null, ok = !blank && A.sel === A.q.a;
    P.results[P.i] = { ok, blank, conf };
    this.recordQ(A.q.id, ok);
    if (!blank) { this.S.conf[conf][ok ? 0 : 1]++; this.save(); }
    A.result = P.results[P.i];
  }
  nextQuestion() {
    const P = this.session;
    if (P.i + 1 >= P.items.length) { this.show('sessionEnd', 'practice'); return; }
    this.askNext(P.i + 1);
    window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------- flashcards y cálculos
  rateCard(r) {
    const { round } = this, c = round.card, st = this.cardState(c.id);
    if (r === 0) { st.box = 1; st.due = Date.now(); round.cards = [...round.cards, c]; }
    else if (r === 1) { st.box = Math.max(1, st.box); st.due = Date.now() + 0.5 * DAY; }
    else this.schedule(st, true);
    round.next();
    this.touchDay();
    this.save();
  }
  recordProblem(kind, ok) {
    const s = this.stateIn(this.S.prob, kind, { ok: 0, ko: 0 });
    ok ? s.ok++ : s.ko++;
    this.touchDay();
    this.save();
  }
  newProblem(kind = this.problemKind) { this.problemKind = kind; return { kind, ...GEN[kind].make() }; }

  // ---------------------------------------------------------------- simulacro
  startExam() {
    const { n, minutes } = this.S.settings, { topicKeys } = this, quota = {};
    let sum = 0;
    topicKeys.forEach((t) => { quota[t] = Math.floor(n * this.ofTopic(t).length / this.questions.length); sum += quota[t]; });
    const order = shuffled(topicKeys);
    for (let i = 0; sum < n; i++, sum++) quota[order[i % order.length]]++;
    this.startRound(shuffled(topicKeys.flatMap((t) => shuffled(this.ofTopic(t)).slice(0, quota[t]))), minutes);
  }
  finishExam() {
    const { exam: E, S } = this, { plus, minus } = S.settings;
    if (!E || E.finished) return;
    E.stop();
    E.finished = true;
    let right = 0, wrong = 0, blank = 0, alt = 0;
    const per = {};
    E.qs.forEach((q, k) => {
      const a = E.ans[k], ok = a === q.a, col = a == null ? 2 : ok ? 0 : 1;
      (per[q.t] ||= [0, 0, 0])[col]++;
      if (a == null) { blank++; return; }
      ok ? right++ : wrong++;
      if (!E.flag[k]) alt += ok ? plus : -minus;
      this.recordQ(q.id, ok);
    });
    const max = E.qs.length * plus, pts = right * plus - wrong * minus;
    const grade = Math.max(0, pts) / max * 10, altGrade = Math.max(0, alt) / max * 10;
    const hasFlags = E.flag.some((f, k) => f && E.answered(k));
    S.sims.push({ date: Date.now(), grade, right, wrong, blank, n: E.qs.length, alt: hasFlags ? altGrade : null });
    this.save();
    E.result = { right, wrong, blank, pts, max, grade, altGrade, hasFlags, per };
    this.show('examEnd', 'exam');
    this.touchDay();
  }

  // ---------------------------------------------------------------- teclado
  onkeydown = (e) => {
    if (e.target.matches?.('input,select,textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
    const { page } = this.screen;
    if (page === 'session') {
      const A = this.session.current, conf = { q: 'sure', w: 'doubt', e: 'guess' }[e.key.toLowerCase()];
      if (A.done) { if (e.key === 'Enter') { e.preventDefault(); this.nextQuestion(); } }
      else if (/^[1-5]$/.test(e.key)) A.pickNth(+e.key - 1);
      else if (conf && A.hasSel) this.answer(conf);
    } else if (page === 'cards') this.round.key(e, (r) => this.rateCard(r));
    else if (page === 'examRun') this.exam.key(e, 'ABCDE');
  };
}
