/* CPM · Parcial 2. El motor está en #lib/study/study.svelte.js; aquí va lo propio de esta app. */
import { Study } from '#lib/study/study.svelte.js';
import { GEN } from '#lib/study/cpm/gen.js';
import { cards6to8, cpm, cpmTexts, questions6to8, topics6to8 } from '#lib/study/cpm/spec.js';
import { tr } from '#lib/study/cpm/i18n.js';

export const createApp = () => new Study({
  ...cpm,
  key: "cpm-parcial2-v1",
  settings: {examDate:"2026-12-10",n:15,minutes:40,pen:0.25,gens:2},
  topics: topics6to8,
  questions: questions6to8,
  cards: cards6to8,
  generators: GEN,
  isMeta: /^(None of|More than one|All of|All the answers|Answers? [a-e]\)|Both a\))/i,
  examSizes: [10,15,20,25],
  X: {
    ...cpmTexts,
    firstStep: {t:tr('Empieza por el tema 6'),d:tr('Lee el resumen de técnicas de diseño (10 minutos) y haz su test justo después.'),b:tr('Ir al tema 6')},
    labs: tr('Classpath, qué tocar en JavaHelp, HelpBroker y ResourceBundle generados al momento: cada ejercicio es nuevo.')
  }
});
