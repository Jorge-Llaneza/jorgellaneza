/* COM · Logic: what is specific to this app. The engine is in #lib/study/study.svelte.js. */
import T from '#lib/study/en.js';
import { Study } from '#lib/study/study.svelte.js';
import { GEN } from './logic.js';
import { Q_L0 } from './data-l0.js';
import { Q_L1 } from './data-l1.js';
import { F_RAW } from './data-extra.js';

export const createApp = () => new Study({
  T,
  key: "com-logica-v1",
  settings: {examDate:"",n:11,minutes:40,pen:0.25,gens:3},
  extraState: { nd: {} },
  topics: {
    p1:{name:"L0 · Formalization",short:"L0 formalization",color:"var(--p1)"},
    p2:{name:"L0 · Semantics and logical consequence",short:"L0 semantics",color:"var(--p2)"},
    p3:{name:"L0 · Clausal form, resolution and natural deduction",short:"L0 resolution & ND",color:"var(--p3)"},
    q1:{name:"L1 · Syntax and formalization",short:"L1 formalization",color:"var(--q1)"},
    q2:{name:"L1 · Interpretations and AND/OR trees",short:"L1 semantics",color:"var(--q2)"},
    q3:{name:"L1 · Clausal form, unification and resolution",short:"L1 resolution",color:"var(--q3)"},
    q4:{name:"L1 · Natural deduction and properties",short:"L1 ND",color:"var(--q4)"}
  },
  questions: Q_L0.concat(Q_L1),
  cards: F_RAW,
  generators: GEN,
  labs: [
    { title: "Propositional logic", topics: ["p1", "p2", "p3"] },
    { title: "Predicate logic", topics: ["q1", "q2", "q3", "q4"] }
  ],
  ownLab: "nd",
  isMeta: /^None of the/i,
  examTime: "T09:00:00",
  examSizes: [11,15,20,25],
  unseenChance: 0.3,
  codeInMistakes: true,
  cardBackClass: "fx",
  X: {
    firstStep: {t:"Start with unit 1",d:"Read the formalization summary (10 minutes) and take its quiz right after.",b:"Go to unit 1"},
    labs: "AND/OR trees, unification, Skolem and clausal form generated on the spot: every exercise is new.",
    takeExam: () => ({t:"Take a mock exam",d:"11 questions with a timer and penalties, like Campus Virtual.",b:"Start a mock exam"}),
    breakEven: (pct, settings) => `With a penalty of ${settings.pen.toFixed(2)}, answering pays off if you are right more than <b>${pct}%</b> of the time.`,
    topicHow: "What is due and what is new in the unit; once nothing is left, generated exercises.",
    sessionGrade: (settings) => `Grade with a ${settings.pen.toFixed(2)} penalty`,
    examIntro: "Like the Campus Virtual quiz: nothing is marked until you submit, with a timer, single- and multi-answer questions and penalties. You can leave questions blank and flag the doubtful ones.",
    examNote: "Bank questions are spread across the units, picking first the ones you have not seen or not mastered; it avoids the ones you got right in the last 3 days. Generated exercises are new every time. In multi-answer questions each correct option adds its share and each wrong one subtracts, never going below 0."
  }
});
