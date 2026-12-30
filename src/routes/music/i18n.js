import { texts } from '#lib/lang.js';
import ast from './ast.js';
import es from './es.js';

/** This app is written in English; es.js has the Spanish and ast.js the Asturian. */
export const tr = texts('en', { es, ast });
