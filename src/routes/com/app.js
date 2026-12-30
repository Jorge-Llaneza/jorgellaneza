/* COM · Logic: what is specific to this app. The engine is in #lib/study/study.svelte.js. */
import { decimal, fallbackLang } from '#lib/lang.js';
import { Study } from '#lib/study/study.svelte.js';
import { studyTexts } from '#lib/study/texts.js';
import bank from './bank.es.js';
import { GEN } from './logic.js';
import { Q_L0 } from './data-l0.js';
import { Q_L1 } from './data-l1.js';
import { F_RAW } from './data-extra.js';
import { tr } from './i18n.js';

export const createApp = () => new Study({
  T: studyTexts('en', 'ABCDE'),
  tr,
  bank: fallbackLang === 'es' ? bank : null,
  key: "com-logica-v1",
  settings: {examDate:"",n:11,minutes:40,pen:0.25,gens:3},
  extraState: { nd: {} },
  topics: {
    p1:{name:tr('L0 · Formalization'),short:tr('L0 formalization'),color:"var(--p1)"},
    p2:{name:tr('L0 · Semantics and logical consequence'),short:tr('L0 semantics'),color:"var(--p2)"},
    p3:{name:tr('L0 · Clausal form, resolution and natural deduction'),short:tr('L0 resolution & ND'),color:"var(--p3)"},
    q1:{name:tr('L1 · Syntax and formalization'),short:tr('L1 formalization'),color:"var(--q1)"},
    q2:{name:tr('L1 · Interpretations and AND/OR trees'),short:tr('L1 semantics'),color:"var(--q2)"},
    q3:{name:tr('L1 · Clausal form, unification and resolution'),short:tr('L1 resolution'),color:"var(--q3)"},
    q4:{name:tr('L1 · Natural deduction and properties'),short:tr('L1 ND'),color:"var(--q4)"}
  },
  questions: Q_L0.concat(Q_L1),
  cards: F_RAW,
  generators: GEN,
  labs: [
    { title: tr('Propositional logic'), topics: ["p1", "p2", "p3"] },
    { title: tr('Predicate logic'), topics: ["q1", "q2", "q3", "q4"] }
  ],
  ownLab: "nd",
  isMeta: /^None of the/i,
  examTime: "T09:00:00",
  examSizes: [11,15,20,25],
  unseenChance: 0.3,
  codeInMistakes: true,
  cardBackClass: "fx",
  X: {
    firstStep: {t:tr('Start with unit 1'),d:tr('Read the formalization summary (10 minutes) and take its quiz right after.'),b:tr('Go to unit 1')},
    labs: tr('AND/OR trees, unification, Skolem and clausal form generated on the spot: every exercise is new.'),
    takeExam: () => ({t:tr('Take a mock exam'),d:tr('11 questions with a timer and penalties, like Campus Virtual.'),b:tr('Start a mock exam')}),
    breakEven: (pct, settings) => tr('With a penalty of {a}, answering pays off if you are right more than <b>{pct}%</b> of the time.', { a: decimal(settings.pen.toFixed(2), 'en'), pct }),
    topicHow: tr('What is due and what is new in the unit; once nothing is left, generated exercises.'),
    sessionGrade: (settings) => tr('Grade with a {a} penalty', { a: decimal(settings.pen.toFixed(2), 'en') }),
    examIntro: tr('Like the Campus Virtual quiz: nothing is marked until you submit, with a timer, single- and multi-answer questions and penalties. You can leave questions blank and flag the doubtful ones.'),
    examNote: tr('Bank questions are spread across the units, picking first the ones you have not seen or not mastered; it avoids the ones you got right in the last 3 days. Generated exercises are new every time. In multi-answer questions each correct option adds its share and each wrong one subtracts, never going below 0.')
  }
});
