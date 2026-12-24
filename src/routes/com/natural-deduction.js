/* Natural deduction proofs with gaps: `ND` in data-extra.js, one [depth, formula, justification, gaps] per line. */
import { pick, shuffled } from '#lib/random.js';
import { ND } from './data-extra.js';

const negation = (f) => {
  if (f.startsWith('¬') && !f.startsWith('¬(')) return f.slice(1);
  if (f.startsWith('¬(') && f.endsWith(')')) return f.slice(2, -1);
  return /\s/.test(f) ? `¬(${f})` : '¬' + f;
};

/** Wrong justifications that look like `j`: the opposite rule, another connective, a line number that is one off. */
function otherJustifications(j) {
  const m = /^(\S+?)([IE]) (.+)$/.exec(j);
  if (!m) return ['Assumption', 'Premise'];
  const [, sym, kind, refs] = m, other = kind === 'I' ? 'E' : 'I', out = new Set([sym + other + ' ' + refs]);
  const syms = ['∧', '∨', '→', '¬', '∀', '∃', '↔'].filter((s) => s !== sym);
  out.add(pick(syms) + kind + ' ' + refs);
  out.add(pick(syms) + other + ' ' + refs);
  const nums = refs.match(/\d+/g);
  if (nums) {
    const i = Math.floor(Math.random() * nums.length), v = +nums[i], near = v > 1 && Math.random() < 0.5 ? v - 1 : v + 1;
    let c = 0;
    out.add(sym + kind + ' ' + refs.replace(/\d+/g, (x) => (c++ === i ? String(near) : x)));
  }
  out.delete(j);
  return [...out];
}

/** The gaps of proof `i`, by line and column ("3f": formula of line 3, "3j": its justification): { right, opts, val }. */
export function gapsOf(i) {
  const { lines } = ND[i], formulas = lines.map((l) => l[1]), gaps = {};
  const gap = (right, others) => ({ right, opts: shuffled([right].concat(shuffled(others).slice(0, 3))), val: '' });
  lines.forEach(([, formula, just, hidden = ''], li) => {
    if (hidden.includes('f')) {
      const others = new Set([negation(formula)]);
      shuffled(formulas).forEach((f) => { if (others.size < 5 && f !== formula && !/free$/.test(f)) others.add(f); });
      others.delete(formula);
      gaps[li + 'f'] = gap(formula, [...others]);
    }
    if (hidden.includes('j')) gaps[li + 'j'] = gap(just, otherJustifications(just));
  });
  return gaps;
}

/** The lines as a tree: numbers of lines, and lists for the boxes (one per level of depth). */
export function boxesOf(i) {
  const root = [], open = [root];
  ND[i].lines.forEach(([depth], li) => {
    while (open.length - 1 > depth) open.pop();
    while (open.length - 1 < depth) { const box = []; open.at(-1).push(box); open.push(box); }
    open.at(-1).push(li);
  });
  return root;
}
