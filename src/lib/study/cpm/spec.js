/* Lo que comparten los apps de CPM (segundo parcial y final): temas 6 a 8, talleres y simulacro +4 / −1. */
import { lang } from '#lib/lang.js';
import { studyTexts } from '../texts.js';
import bank6to8 from './bank6to8.en.js';
import { Q1 } from './data1.js';
import { Q2 } from './data2.js';
import { F_RAW } from './data-extra.js';
import { tr } from './i18n.js';

export const questions6to8 = Q1.concat(Q2);
export const cards6to8 = F_RAW;

export const topics6to8 = {
  d:{name:tr('T6 · Técnicas de diseño y guías de estilo'),short:tr('T6 Diseño'),color:"var(--td)"},
  i:{name:tr('T7 · Internacionalización: conceptos'),short:"T7 i18n",color:"var(--ti)"},
  j:{name:tr('T7 · Internacionalización en Java'),short:tr('T7 Java'),color:"var(--tj)"},
  h:{name:tr('T8 · Soporte al usuario y ayuda'),short:tr('T8 Ayuda'),color:"var(--th)"},
  k:{name:tr('T8 · JavaHelp, instalador y classpath'),short:tr('T8 JavaHelp'),color:"var(--tk)"},
  c:{name:tr('Prácticas 8–11 · Componentes, menús y layouts'),short:tr('P8–P11'),color:"var(--tc)"}
};

export const cpm = {
  T: studyTexts('es', 'ABCDEF'),
  tr,
  bank: lang === 'en' ? bank6to8 : null,
  examTime: "T17:00:00",
  unseenChance: 0.25,
  codeFirst: true,
  labs: [
    { title: tr('JavaHelp, instalador y classpath'), topics: ["k"] },
    { title: tr('Internacionalización en Java'), topics: ["j"] }
  ]
};

/** Textos de la portada y el simulacro comunes a los dos; cada app pone el título, el primer paso y los talleres. */
export const cpmTexts = {
  examNow: {t:tr('Haz un simulacro'),d:tr('El examen es ya: comprueba tu estrategia de blancos con un simulacro cronometrado.'),b:tr('Empezar simulacro')},
  takeExam: (settings) => ({t:tr('Haz un simulacro'),d:tr('{n} preguntas con tiempo y penalización, como el examen.', { n: settings.n }),b:tr('Empezar simulacro')}),
  breakEven: (pct) => tr('Con +4 / −1, responder compensa si aciertas más del <b>{pct}%</b> de las veces.', { pct }),
  topicHow: tr('Lo pendiente y lo nuevo del tema; cuando no quede nada, ejercicios generados (si el tema los tiene).'),
  sessionGrade: () => tr('Nota con +4 / −1'),
  examIntro: tr('Como el examen: no se corrige nada hasta entregar, con tiempo y penalización. Puedes dejar preguntas en blanco y marcar las dudosas.'),
  examNote: tr('0,25 equivale al +4 / −1 de los exámenes de años anteriores. Las preguntas del banco se reparten entre los temas, eligiendo primero las que no has visto o no dominas, y evita las que acertaste en los últimos 3 días. En las de varias correctas cada opción buena suma su parte y cada mala resta, sin bajar de 0.')
};
