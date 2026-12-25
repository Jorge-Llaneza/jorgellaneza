/* CPM · Final (temas 1 a 8). El motor está en #lib/study/study.svelte.js; aquí va lo propio de esta app. */
import { lang } from '#lib/lang.js';
import bank1to5 from '#lib/study/cpm/bank1to5.en.js';
import bank6to8 from '#lib/study/cpm/bank6to8.en.js';
import { Study } from '#lib/study/study.svelte.js';
import { cards6to8, cpm, cpmTexts, questions6to8, topics6to8 } from '#lib/study/cpm/spec.js';
import { F0, Q0 } from './data0.js';
import { GEN } from './gen.js';
import { tr } from '#lib/study/cpm/i18n.js';

const topics1to5 = {
  t1:{name:tr('T1 · GUI en Java: AWT y Swing'),short:tr('T1 GUI'),color:"var(--t1)"},
  t2:{name:tr('T2 · Fundamentos HCI y usabilidad'),short:tr('T2 Usabilidad'),color:"var(--t2)"},
  t3:{name:tr('T3 · Diseño centrado en el usuario'),short:tr('T3 DCU'),color:"var(--t3)"},
  t4:{name:tr('T4 · Gestión de eventos'),short:tr('T4 Eventos'),color:"var(--t4)"},
  t5:{name:tr('T5 · Factor humano y modelado del usuario'),short:tr('T5 Modelado'),color:"var(--t5)"}
};

const bank = {
  questions: { ...bank1to5.questions, ...bank6to8.questions },
  cards: { ...bank1to5.cards, ...bank6to8.cards }
};

export const createApp = () => new Study({
  ...cpm,
  key: "cpm-final-v1",
  settings: {examDate:"2026-12-18",n:30,minutes:60,pen:0.25,gens:3},
  topics: { ...topics1to5, ...topics6to8 },
  questions: Q0.concat(questions6to8),
  cards: F0.concat(cards6to8),
  bank: lang === 'en' ? bank : null,
  generators: GEN,
  isMeta: /^(None of|None$|More than one|All of|All the answers|Every answer|Both\b|Only [A-E]\b|\(?[a-e]\)|[A-E] and [A-E]\b|Answers? [a-e]\))/i,
  examSizes: [10,15,20,25,30,40],
  labs: [{ title: tr('Modelado del usuario: Fitts, Hick y GOMS'), topics: ["t5"] }, ...cpm.labs],
  X: {
    ...cpmTexts,
    firstStep: {t:tr('Empieza por el tema 1'),d:tr('Lee el resumen de GUI en Java (10 minutos) y haz su test justo después. Así, tema a tema hasta el 8.'),b:tr('Ir al tema 1')},
    labs: tr('Fitts, Hick, GOMS, classpath, JavaHelp, HelpBroker y ResourceBundle generados al momento: cada ejercicio es nuevo.')
  }
});
