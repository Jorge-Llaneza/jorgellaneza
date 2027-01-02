// Which passwords a new account can't have. Length is what protects; the rest only leaves out those that
// are long and still among the first to be tried. No rules about capitals or symbols: they end in Password1!

export const MIN = 12;
/** What has to be left once the parts that anyone would try are taken out. */
const OWN = 6;

const COMMON = [
  'contrasena', 'password', 'passwort', 'passwd', 'clave', 'secreto', 'secret', 'usuario', 'administrador', 'administrator', 'admin',
  'bienvenido', 'welcome', 'letmein', 'iloveyou', 'tequiero', 'teamo', 'princesa', 'princess', 'sunshine', 'football', 'futbol',
  'baseball', 'superman', 'batman', 'pokemon', 'monkey', 'dragon', 'master', 'shadow', 'changeme', 'realmadrid', 'barcelona',
  'oviedo', 'sporting', 'asturias', 'espana', 'uniovi', 'universidad', 'google', 'jorgellaneza', 'llaneza', 'playground'
];
const ROWS = ['01234567890', 'abcdefghijklmnopqrstuvwxyz', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm', '1q2w3e4r5t6y7u8i9o0p', '1qaz2wsx3edc4rfv5tgb6yhn7ujm'];
const SERIES = ROWS.flatMap((r) => [r, [...r].reverse().join('')]);
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i' };

const plain = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const without = (s, words) => words.reduce((t, w) => t.split(w).join(''), s);

/** Without its series of four or more: 1234, qwerty, dcba. */
function withoutSeries(s) {
  let out = '';
  for (let i = 0; i < s.length;) {
    let n = 1;
    while (i + n < s.length && SERIES.some((r) => r.includes(s.slice(i, i + n + 1)))) n++;
    if (n < 4) { out += s[i]; i++; } else i += n;
  }
  return out;
}
/** The piece that a text repeats: "hola" in "holaholahola". The whole of it, if it repeats nothing. */
function unit(s) {
  let n = 1;
  while (n < s.length && [...s].some((c, i) => c !== s[i % n])) n++;
  return s.slice(0, n);
}

/** Whether a password is among the first to be tried: common words, series, repetitions or the email itself. */
export function guessable(password, email = '') {
  const mine = plain(email).split('@')[0].split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2);
  const words = [...mine, ...COMMON];
  const text = plain(password);
  return [text, text.replace(/[013457@$!]/g, (c) => LEET[c])].some((t) => {
    const left = unit(withoutSeries(without(t, words)).replace(/[^\p{L}\p{N}]/gu, ''));
    return left.length < OWN || new Set(left).size < 4;
  });
}
