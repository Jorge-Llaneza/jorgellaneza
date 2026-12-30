import { MC_CAP } from '#lib/german/vocab.svelte.js';
import { WordsGame } from '#lib/german/words.js';
import { WORTS } from './data.js';
import { DEFS } from './defs.js';
import { DEFS_ES } from './defs-es.js';

export const createGame = () => new WordsGame({
  name: "Wörter",
      storeKey: "woerter-v1",
  words: WORTS,
  defs: DEFS,
  defsEs: DEFS_ES,
  // Ruta por los Alpes, de Suiza a Austria.
  stops: [
    "Basel", "Zürich", "Luzern", "St. Gallen", "Vaduz", "Bregenz", "Innsbruck",
    "Kitzbühel", "Salzburg", "Hallstatt", "Linz", "Melk", "Krems", "Wien",
  ],
  colors: ["#d6312b", "#ffffff", "#0b7a43", "#e9eef2", "#ff8a3d", "#14181d"],
  marksAnswered: true, // la pantalla lleva la clase .answered mientras se ve la corrección

  dirShort: { esde: "ES → DE", dees: "DE → ES" },
  dirName: { esde: "ES → DE", dees: "DE → ES", mix: "Mixto" },
  modeLabel: { train: "Training", review: "Repaso", blitz: "Blitz", survival: "Überleben" },
  modes: {
    blitz: { dirs: ["esde", "dees"], cap: MC_CAP },
    survival: { dirs: ["esde", "dees"] },
  },

  placeholder: "auf Deutsch",
  greeting: "Los geht's!",
  resetText: "¿Borrar XP, rachas, logros y el dominio de todas las palabras?",
  noun: `las ${WORTS.length} palabras`,
  topCombo: [20, "Gipfelsturm"],
  halfway: { id: "innsbruck", icon: "I", stop: "Innsbruck" },
  capital: { id: "wien", icon: "W", stop: "Wien" },
});
