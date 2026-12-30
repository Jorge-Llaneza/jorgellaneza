import { fallbackLang } from '#lib/lang.js';
import en from './en.js';
import es from './es.js';

/** Textos comunes de las apps de estudio en el idioma del visitante. `source`: en el que está escrita la app; `letters`: las de las opciones. */
export const studyTexts = (source, letters) => ({ ...{ es, en }[fallbackLang ?? source], letters });
