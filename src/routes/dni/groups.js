// How the 8 digits are split into groups of 1, 2 or 3.
// Relative weight of each group size. Calibrated so that, on average,
// 40% of digits come in groups of 3, 45% in groups of 2 and 15% alone.
const GROUP_WEIGHTS = { 1: 1.0, 2: 6.328, 3: 15.695 };

const compositions = (n) => (n === 0 ? [[]] : [1, 2, 3].filter((size) => size <= n).flatMap((size) => compositions(n - size).map((rest) => [size, ...rest])));

const COMPOSITIONS = compositions(8);
const WEIGHTS = COMPOSITIONS.map((c) => c.reduce((w, size) => w * GROUP_WEIGHTS[size], 1));
const TOTAL = WEIGHTS.reduce((a, b) => a + b, 0);

/** [[from, to], …] covering the 8 digits. */
export function randomGroups() {
  let x = Math.random() * TOTAL;
  const sizes = COMPOSITIONS.find((_, i) => (x -= WEIGHTS[i]) <= 0) ?? COMPOSITIONS.at(-1);
  let from = 0;
  return sizes.map((size) => [from, (from += size)]);
}
