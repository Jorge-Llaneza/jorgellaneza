// Polyrhythm maths and scoring, no DOM. window.PR.
//
// Ids: "3:2" divides the cycle in 3 (right hand) and 2 (left, the pulse); "4:3:2" adds a third
// voice (foot). "3:2+1" moves the right hand one step of the common grid. "g3+3+2|2" lays both
// hands on the same subdivision: the right repeats groups of 3+3+2 and the left plays every 2,
// and the cycle lasts until both start together again. "~8" at the end starts the right hand's
// pattern 8 steps in (the 2-3 clave is the 3-2 one turned round).
(function () {
  'use strict';

  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const lcm = (a, b) => (a * b) / gcd(a, b);
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const mean = (a) => (a.length ? sum(a) / a.length : 0);
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  function median(a) {
    if (!a.length) return 0;
    const s = a.slice().sort((x, y) => x - y), h = s.length >> 1;
    return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2;
  }
  const sd = (a) => { const m = mean(a); return a.length ? Math.sqrt(mean(a.map((x) => (x - m) ** 2))) : 0; };

  const MAX_N = 16, MAX_GRID = 96;
  const every = (grid, n) => Array.from({ length: n }, (_, i) => (i * grid) / n);

  // Lanes hold integer positions on a grid of `grid` steps per cycle. Returns null for a bad id.
  function parse(id) {
    let m;
    if ((m = /^(\d+):(\d+)(?::(\d+))?(?:\+(\d+))?$/.exec(id))) {
      const [a, b, c] = [m[1], m[2], m[3]].map((x) => (x ? +x : 0));
      if (a < 1 || b < 1 || a > MAX_N || b > MAX_N || c > MAX_N || (m[3] && c < 1)) return null;
      const grid = c ? lcm(lcm(a, b), c) : lcm(a, b);
      const off = m[4] ? +m[4] : 0;
      if (off >= grid / a && off) return null;
      const lanes = { R: every(grid, a).map((x) => x + off), L: every(grid, b) };
      if (c) lanes.F = every(grid, c);
      return finish({ id, kind: 'ratio', a, b, c, off, grid, lanes });
    }
    if ((m = /^g(\d+(?:\+\d+)*)\|(\d+(?:\+\d+)*)(?:~(\d+))?$/.exec(id))) {
      const R = m[1].split('+').map(Number), L = m[2].split('+').map(Number);
      if (R.concat(L).some((x) => x < 1 || x > MAX_N)) return null;
      const grid = lcm(sum(R), sum(L)), rot = m[3] ? +m[3] : 0;
      if (grid > MAX_GRID || rot >= grid) return null;
      const turn = (a) => a.map((x) => (x - rot + grid) % grid).sort((x, y) => x - y);
      const lay = (g) => { const out = []; let t = 0, i = 0; while (t < grid) { out.push(t); t += g[i++ % g.length]; } return out; };
      // Where each hand's own bar starts: that is what makes two metres audible.
      const bars = { R: turn(every(grid, grid / sum(R))), L: every(grid, grid / sum(L)) };
      // A plain beat (claves over 4, a bar of 7/8 over quarters) only marks the cycle's start.
      if (L.length === 1 && (grid === sum(R) || L[0] < 3)) bars.L = [0];
      if (rot) bars.R = [];
      return finish({ id, kind: 'group', R, L, rot, off: 0, grid, bars, lanes: { R: turn(lay(R)), L: lay(L) } });
    }
    return null;
  }

  function finish(p) {
    p.pulse = 'L';
    p.nPulse = p.lanes.L.length;
    p.nMax = Math.max(...Object.values(p.lanes).map((l) => l.length));
    p.comp = [...new Set([].concat(...Object.values(p.lanes)))].sort((x, y) => x - y);
    // Smallest distance between two different hits, wrapping round the cycle.
    p.minGap = Math.min(...p.comp.map((x, i) => (i + 1 < p.comp.length ? p.comp[i + 1] : p.comp[0] + p.grid) - x));
    // Tempo is counted in pulses per minute. The route sets its own start and goal (TEMPO, from
    // data.js); otherwise the busiest hand starts with 0.6 s between hits and ends at 0.35 s.
    const own = (window.TEMPO || {})[p.id];
    p.bpm0 = own ? own[0] : clamp(Math.round((p.nPulse * 60) / (p.nMax * 0.6)), 20, 200);
    const goal = own ? own[1] : Math.round((p.nPulse * 60) / (p.nMax * 0.35));
    // Under 80 ms between two hits, right and squashed can no longer be told apart by tapping.
    const cap = Math.round((p.nPulse * 60 * p.minGap) / (p.grid * 0.08));
    p.goal = clamp(Math.min(goal, cap), Math.round(p.bpm0 * 1.5), 520);
    return p;
  }

  const swap = (p) => Object.assign({}, p, { lanes: Object.assign({}, p.lanes, { R: p.lanes.L, L: p.lanes.R }), bars: p.bars && { R: p.bars.L, L: p.bars.R }, pulse: p.pulse === 'L' ? 'R' : 'L', swapped: !p.swapped });
  const cycleSec = (p, bpm) => (p.nPulse * 60) / bpm;
  // How far off a hit may be: under half the closest pair, so playing two hits together where
  // they should be apart never passes.
  const tolerance = (p, cyc) => clamp((0.45 * p.minGap * cyc) / p.grid, 0.034, 0.09);

  // Which hand plays each hit of the composite: [{pos, who: 'RL'}]
  const composite = (p, lanes) => p.comp
    .map((pos) => ({ pos, who: ['R', 'L', 'F'].filter((l) => (!lanes || lanes.includes(l)) && p.lanes[l] && p.lanes[l].includes(pos)).join('') }))
    .filter((c) => c.who);

  // Pairs taps with expected hits as they arrive. Expected: [{t, lane, pos, i, cyc, free}] by time.
  // In the free part (no guide) the player's own clock drifts, so the matcher follows it.
  function matcher(exp, follow) {
    const lanes = {};
    exp.forEach((e) => { (lanes[e.lane] = lanes[e.lane] || []).push(e); });
    Object.values(lanes).forEach((l) => l.forEach((e, i) => {
      const before = i ? e.t - l[i - 1].t : Infinity, after = i + 1 < l.length ? l[i + 1].t - e.t : Infinity;
      e.win = Math.min(0.48 * Math.min(before, after), 0.4);
      e.tap = null;
    }));
    let shift = 0;
    const extras = [];
    return {
      extras,
      add(t, lane) {
        const l = lanes[lane] || [];
        let best = null;
        l.forEach((e) => {
          const d = Math.abs(t - shift - e.t);
          if (!best || d < best.d) best = { e, d };
        });
        const early = exp.length && t < exp[0].t; // still tapping along with the count-in
        if (!best || best.d > best.e.win || best.e.tap !== null) {
          if (!early) extras.push({ t, lane });
          return null;
        }
        best.e.tap = t;
        const err = t - shift - best.e.t;
        if (follow && best.e.free) shift += 0.3 * err;
        return { e: best.e, err };
      },
    };
  }

  function fitLine(xs, ys) {
    const mx = mean(xs), my = mean(ys);
    const den = sum(xs.map((x) => (x - mx) ** 2));
    const b = den ? sum(xs.map((x, i) => (x - mx) * (ys[i] - my))) / den : 1;
    return { a: my - b * mx, b };
  }

  const PASS = 80, BIAS_MAX = 0.05;

  // Scores a finished take. exp has .tap filled in by the matcher.
  function analyse(p, exp, extras, cyc) {
    const tol = tolerance(p, cyc);
    const hits = exp.filter((e) => e.tap !== null);
    const guided = hits.filter((e) => !e.free), free = hits.filter((e) => e.free);
    // A constant offset is the equipment or the player's habit, not the rhythm: up to 50 ms is
    // taken out of the score and reported on its own. Each hand weighs the same, so the busier one
    // can't pass its own delay off as the equipment's.
    const sides = {};
    new Set(guided.map((e) => e.lane)).forEach((l) => { sides[l] = median(guided.filter((e) => e.lane === l).map((e) => e.tap - e.t)); });
    const raw = mean(Object.values(sides));
    const bias = guided.length ? clamp(raw, -BIAS_MAX, BIAS_MAX) : 0;
    guided.forEach((e) => { e.err = e.tap - e.t - bias; });
    let drift = 0;
    if (free.length >= 4) {
      const f = fitLine(free.map((e) => e.t), free.map((e) => e.tap));
      free.forEach((e) => { e.err = e.tap - (f.a + f.b * e.t); });
      // Nobody drifts in a straight line: also take out what the hits around each one do (a
      // cycle each way, 2.5 s at most: in long cycles the tempo sways within the cycle).
      const slow = free.map((e) => mean(free.filter((o) => Math.abs(o.t - e.t) <= Math.min(cyc, 2.5)).map((o) => o.err)));
      free.forEach((e, i) => { e.err -= slow[i]; });
      drift = f.b - 1; // > 0: slowing down
    } else free.forEach((e) => { e.err = e.tap - e.t - bias; });

    const value = (e) => {
      if (e.tap === null) return 0;
      const x = Math.abs(e.err) / tol;
      return x <= 0.4 ? 1 : x <= 1 ? 1 - (0.5 * (x - 0.4)) / 0.6 : 0;
    };
    const lanes = {};
    exp.forEach((e) => {
      const l = lanes[e.lane] = lanes[e.lane] || { n: 0, got: 0, ok: 0, errs: [] };
      l.n++;
      if (e.tap !== null) { l.got++; l.errs.push(e.err); if (Math.abs(e.err) <= tol) l.ok++; }
    });
    Object.values(lanes).forEach((l) => { l.rate = l.ok / l.n; });
    const n = exp.length || 1;
    const score = Math.round(100 * clamp(sum(exp.map(value)) / n - (0.5 * extras.length) / n, 0, 1));
    // Mean error at each place of the cycle, to find the hit that is always early or late.
    const by = {};
    exp.forEach((e) => {
      if (e.alt) return; // the straight cycles of a transition count for the score only
      const k = e.lane + e.pos;
      const s = by[k] = by[k] || { lane: e.lane, pos: e.pos, i: e.i, n: 0, miss: 0, errs: [] };
      s.n++;
      if (e.tap === null) s.miss++; else s.errs.push(e.err);
    });
    const spots = Object.values(by).map((s) => Object.assign(s, { mean: mean(s.errs), sd: sd(s.errs) }));
    // Unevenness of each hand: spread around each place's own mean, so that a hit that is always
    // late in the same way doesn't pass for a shaky hand.
    Object.entries(lanes).forEach(([k, l]) => {
      const res = [].concat(...spots.filter((s) => s.lane === k && s.n > 1).map((s) => s.errs.map((x) => x - s.mean)));
      l.sd = res.length ? Math.sqrt(mean(res.map((x) => x * x))) : 0;
    });
    // Both hands on the same hit: how far apart they land (right minus left).
    let flam = 0;
    const pairs = [];
    exp.forEach((e) => {
      if (e.lane !== 'R' || e.tap === null) return;
      const o = exp.find((x) => x.lane === 'L' && x.tap !== null && Math.abs(x.t - e.t) < 1e-6);
      if (o) pairs.push(e.tap - o.tap);
    });
    if (pairs.length >= 3) flam = median(pairs);

    // The shape of the rhythm, from the means: position in the cycle each hit really takes.
    const played = p.comp.filter((pos) => spots.some((s) => s.pos === pos));
    const shape = played.map((pos) => {
      const at = spots.filter((s) => s.pos === pos && s.errs.length);
      return at.length ? { pos, lanes: at.map((s) => s.lane), m: mean(at.map((s) => s.mean)) } : null;
    });
    let squash = null, even = 0;
    if (shape.length > 2 && shape.every(Boolean)) {
      // Closest pairs, and how much of their gap is left.
      shape.forEach((s, i) => {
        const o = shape[(i + 1) % shape.length], g = (o.pos - s.pos + p.grid) % p.grid;
        if (g !== p.minGap) return;
        const want = (g / p.grid) * cyc, got = want + o.m - s.m;
        if (got < 0.6 * want && (!squash || got < squash.got)) squash = { a: s, b: o, want, got };
      });
      // 1 = every hit at the same distance from the next, whatever the rhythm says; 0 = as written.
      const d = shape.map((s, i) => (i / shape.length - (s.pos - played[0]) / p.grid) * cyc);
      const md = mean(d), mm = mean(shape.map((s) => s.m)), den = sum(d.map((x) => (x - md) ** 2));
      if (den > 1e-9) even = sum(d.map((x, i) => (x - md) * (shape[i].m - mm))) / den;
    }
    // Passing takes the score, both hands, and the right shape: no hit that is always lost or
    // always out of place, and the shared hits together.
    // The more places a rhythm has, the likelier one of them looks off by chance: allow more noise.
    const k = clamp(spots.length / 14, 0.5, 1.5);
    const off = spots.filter((s) => s.errs.length >= 2 && Math.abs(s.mean) > 0.5 * tol + (k * s.sd) / Math.sqrt(s.errs.length));
    const lost = spots.filter((s) => s.miss / s.n > 0.5);
    const shaped = !off.length && !lost.length && Math.abs(flam) <= 0.04;
    const pass = score >= PASS && shaped && Object.values(lanes).every((l) => l.rate >= 0.75);
    return { score, pass, rest: raw - bias, shaped, squash, even, sides, tol, bias: raw, drift, lanes, spots, flam, extras: extras.length, missed: exp.length - hits.length, n: exp.length, hits: hits.length };
  }

  window.PR = { gcd, lcm, sum, mean, median, sd, clamp, parse, swap, cycleSec, tolerance, composite, matcher, analyse, PASS, MAX_N, MAX_GRID };
})();
