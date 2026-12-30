import { texts } from '#lib/lang.js';
import ast from './ast.js';
import en from './en.js';

/** This app is written in Spanish; en.js has the English and ast.js the Asturian. */
export const tr = texts('es', { en, ast });
