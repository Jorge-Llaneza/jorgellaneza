/* CPM · Final (temas 1 a 8). El motor está en #lib/study/study.svelte.js; aquí va lo propio de esta app. */
import { Study } from '#lib/study/study.svelte.js';
import { cards6to8, cpm, cpmTexts, questions6to8, topics6to8 } from '#lib/study/cpm/spec.js';
import { F0, Q0 } from './data0.js';
import { GEN } from './gen.js';

const topics1to5 = {
  t1:{name:"T1 · GUI en Java: AWT y Swing",short:"T1 GUI",color:"var(--t1)"},
  t2:{name:"T2 · Fundamentos HCI y usabilidad",short:"T2 Usabilidad",color:"var(--t2)"},
  t3:{name:"T3 · Diseño centrado en el usuario",short:"T3 DCU",color:"var(--t3)"},
  t4:{name:"T4 · Gestión de eventos",short:"T4 Eventos",color:"var(--t4)"},
  t5:{name:"T5 · Factor humano y modelado del usuario",short:"T5 Modelado",color:"var(--t5)"}
};

export const createApp = () => new Study({
  ...cpm,
  key: "cpm-final-v1",
  settings: {examDate:"2026-12-18",n:30,minutes:60,pen:0.25,gens:3},
  topics: { ...topics1to5, ...topics6to8 },
  questions: Q0.concat(questions6to8),
  cards: F0.concat(cards6to8),
  generators: GEN,
  isMeta: /^(None of|None$|More than one|All of|All the answers|Every answer|Both\b|Only [A-E]\b|\(?[a-e]\)|[A-E] and [A-E]\b|Answers? [a-e]\))/i,
  examSizes: [10,15,20,25,30,40],
  labs: [{ title: "Modelado del usuario: Fitts, Hick y GOMS", topics: ["t5"] }, ...cpm.labs],
  X: {
    ...cpmTexts,
    firstStep: {t:"Empieza por el tema 1",d:"Lee el resumen de GUI en Java (10 minutos) y haz su test justo después. Así, tema a tema hasta el 8.",b:"Ir al tema 1"},
    labs: "Fitts, Hick, GOMS, classpath, JavaHelp, HelpBroker y ResourceBundle generados al momento: cada ejercicio es nuevo."
  }
});
