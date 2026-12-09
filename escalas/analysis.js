// Scales, fingerings and the scoring of a take. No DOM: everything here works on plain numbers,
// so a take can be re-analysed (or tested) without a keyboard. Exposed as window.SC.
(function (root) {
  'use strict';

  const NAT = [0, 2, 4, 5, 7, 9, 11];
  const SOL = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
  const LET = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const ACC = { '-2': '𝄫', '-1': '♭', 0: '', 1: '♯', 2: '𝄪' };
  const mod = (n, m) => ((n % m) + m) % m;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // Standard fingerings. rh / lh: finger on each degree in the middle of the scale (degree 1 first);
  // rhFirst / rhTop / lhBot override the very first or top note where the hand starts or turns round.
  const RH = [1, 2, 3, 1, 2, 3, 4];
  const LH = [1, 4, 3, 2, 1, 3, 2];
  const LH_FLAT = [3, 2, 1, 4, 3, 2, 1];
  const KEYS = [
    { id: 'C', l: 0, pc: 0, rh: RH, rhTop: 5, lh: LH, lhBot: 5 },
    { id: 'G', l: 4, pc: 7, rh: RH, rhTop: 5, lh: LH, lhBot: 5 },
    { id: 'D', l: 1, pc: 2, rh: RH, rhTop: 5, lh: LH, lhBot: 5 },
    { id: 'A', l: 5, pc: 9, rh: RH, rhTop: 5, lh: LH, lhBot: 5 },
    { id: 'E', l: 2, pc: 4, rh: RH, rhTop: 5, lh: LH, lhBot: 5 },
    { id: 'B', l: 6, pc: 11, rh: RH, rhTop: 5, lh: [1, 3, 2, 1, 4, 3, 2], lhBot: 4 },
    { id: 'Fs', l: 3, pc: 6, rh: [2, 3, 4, 1, 2, 3, 1], lh: [4, 3, 2, 1, 3, 2, 1] },
    { id: 'Db', l: 1, pc: 1, rh: [2, 3, 1, 2, 3, 4, 1], lh: LH_FLAT },
    { id: 'Ab', l: 5, pc: 8, rh: [3, 4, 1, 2, 3, 1, 2], lh: LH_FLAT },
    { id: 'Eb', l: 2, pc: 3, rh: [3, 1, 2, 3, 4, 1, 2], lh: LH_FLAT },
    { id: 'Bb', l: 6, pc: 10, rh: [4, 1, 2, 3, 1, 2, 3], rhFirst: 2, lh: LH_FLAT },
    { id: 'F', l: 3, pc: 5, rh: [1, 2, 3, 4, 1, 2, 3], rhTop: 4, lh: LH, lhBot: 5 },
  ];
  // Minor keys (harmonic; the melodic uses the same fingering, only for white-key tonics, where it
  // doesn't change between going up and coming down). Same fields as the majors.
  const MINORS = [
    { id: 'Am', l: 5, pc: 9, rh: RH, rhTop: 5, lh: LH, lhBot: 5 },
    { id: 'Em', l: 2, pc: 4, rh: RH, rhTop: 5, lh: LH, lhBot: 5 },
    { id: 'Bm', l: 6, pc: 11, rh: RH, rhTop: 5, lh: [1, 3, 2, 1, 4, 3, 2], lhBot: 4 },
    { id: 'Fsm', l: 3, pc: 6, rh: [3, 4, 1, 2, 3, 1, 2], lh: [4, 3, 2, 1, 3, 2, 1] },
    { id: 'Csm', l: 0, pc: 1, rh: [3, 4, 1, 2, 3, 1, 2], lh: [3, 2, 1, 4, 3, 2, 1] },
    { id: 'Gsm', l: 4, pc: 8, rh: [3, 4, 1, 2, 3, 1, 2], lh: [3, 2, 1, 4, 3, 2, 1] },
    { id: 'Ebm', l: 2, pc: 3, rh: [3, 1, 2, 3, 4, 1, 2], lh: [2, 1, 4, 3, 2, 1, 3] },
    { id: 'Bbm', l: 6, pc: 10, rh: [4, 1, 2, 3, 1, 2, 3], rhFirst: 2, lh: [2, 1, 3, 2, 1, 4, 3] },
    { id: 'Fm', l: 3, pc: 5, rh: [1, 2, 3, 4, 1, 2, 3], rhTop: 4, lh: LH, lhBot: 5 },
    { id: 'Cm', l: 0, pc: 0, rh: RH, rhTop: 5, lh: LH, lhBot: 5 },
    { id: 'Gm', l: 4, pc: 7, rh: RH, rhTop: 5, lh: LH, lhBot: 5 },
    { id: 'Dm', l: 1, pc: 2, rh: RH, rhTop: 5, lh: LH, lhBot: 5 },
  ].map((k) => ({ ...k, minor: true }));
  const KEY = Object.fromEntries(KEYS.concat(MINORS).map((k) => [k.id, k]));
  // Settings hold the tonic as a major key id; this gives the minor key on the same tonic.
  const MINOR_OF = { C: 'Cm', G: 'Gm', D: 'Dm', A: 'Am', E: 'Em', B: 'Bm', Fs: 'Fsm', Db: 'Csm', Ab: 'Gsm', Eb: 'Ebm', Bb: 'Bbm', F: 'Fm' };
  const MELODIC_OK = new Set(['C', 'D', 'E', 'F', 'G', 'A', 'B']);
  const KINDS = {
    major: { name: 'mayor', short: 'May' },
    harm: { name: 'menor armónica', short: 'm arm' },
    mel: { name: 'menor melódica', short: 'm mel' },
    chrom: { name: 'cromática', short: 'Crom' },
  };
  // The key id a kind uses for a tonic given as a major id (chromatic keeps the major id: it's just where it starts).
  const keyFor = (kind, id) => (kind === 'harm' || kind === 'mel' ? MINOR_OF[id] : id);
  const FLAT_KEYS = new Set(['F', 'Bb', 'Eb', 'Ab', 'Db', 'Dm', 'Gm', 'Cm', 'Fm', 'Bbm', 'Ebm']);
  // Semitones from the tonic for each kind (melodic: up and down differ).
  const MODE = {
    major: [0, 2, 4, 5, 7, 9, 11],
    harm: [0, 2, 3, 5, 7, 8, 11],
    melUp: [0, 2, 3, 5, 7, 9, 11],
    melDown: [0, 2, 3, 5, 7, 8, 10],
    chrom: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  };
  // Semitones from the tonic -> scale degree (letter), for spelling.
  const DEG_MAJOR = { 0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 9: 5, 11: 6 };
  const DEG_MINOR = { 0: 0, 2: 1, 3: 2, 5: 3, 7: 4, 8: 5, 9: 5, 10: 6, 11: 6 };

  const SUBS = {
    1: { name: 'negras', one: 'negra' },
    2: { name: 'corcheas', one: 'corchea' },
    3: { name: 'tresillos', one: 'tresillo' },
    4: { name: 'semicorcheas', one: 'semicorchea' },
  };
  const HANDS = { r: 'mano derecha', l: 'mano izquierda', b: 'dos manos', c: 'dos manos por movimiento contrario' };
  const HAND_SHORT = { r: 'MD', l: 'MI', b: '2M', c: 'MC' };
  const ARTS = { legato: 'legato', nonlegato: 'non legato', staccato: 'staccato' };

  function letterName(l, acc, names) {
    return (names === 'letters' ? LET[l] : SOL[l]) + (ACC[acc] || '');
  }
  function keyName(id, names) {
    const k = KEY[id];
    return letterName(k.l, mod(k.pc - NAT[k.l] + 6, 12) - 6, names);
  }
  // A pitch spelled the way the key spells it; notes outside the key get sharps or flats by the key's side.
  function spell(id, pitch, names) {
    const k = KEY[id];
    const deg = (k.minor ? DEG_MINOR : DEG_MAJOR)[mod(pitch - k.pc, 12)];
    if (deg != null) {
      const l = (k.l + deg) % 7;
      return letterName(l, mod(pitch - NAT[l] + 6, 12) - 6, names);
    }
    const pc = mod(pitch, 12);
    if (FLAT_KEYS.has(id)) {
      const l = NAT.indexOf(pc + 1);
      if (l >= 0) return letterName(l, -1, names);
    }
    const l = NAT.indexOf(pc - 1);
    return letterName(l >= 0 ? l : NAT.indexOf(pc), l >= 0 ? 1 : 0, names);
  }

  // Chromatic fingering: 3 on every black key, thumb on the white ones, except 2 on the white key
  // that follows another white one going up (F and C in the right hand) or down (E and B in the left).
  function chromFinger(h, pitch, first) {
    const pc = mod(pitch, 12);
    if ([1, 3, 6, 8, 10].includes(pc)) return 3;
    if (first) return 1;
    if (h === 'r') return pc === 5 || pc === 0 ? 2 : 1;
    return pc === 4 || pc === 11 ? 2 : 1;
  }

  // The scale as a list of steps; each step holds one note per hand (left hand first, it's lower).
  // hand: r, l, b (both, an octave apart) or c (contrary motion: both start on the same key and
  // move apart; that shared key is one MIDI note, so those steps hold a single note).
  // kind: major, harm, mel (white-key tonics), chrom (starting on the tonic of id).
  function buildScale(id, hand, octs, dir, kind) {
    kind = kind || 'major';
    const k = KEY[id];
    const L = kind === 'chrom' ? 12 : 7;
    const rBase = 60 + k.pc - (k.pc >= 7 ? 12 : 0);
    const contrary = hand === 'c';
    const base = { r: rBase, l: contrary ? rBase - 12 * octs : rBase - 12 };
    const hands = hand === 'b' || contrary ? ['l', 'r'] : [hand];
    const top = L * octs;
    const up = [];
    for (let i = 0; i <= top; i++) up.push(i);
    const seq = dir === 'up' ? up : up.concat(up.slice(0, -1).reverse());
    const finger = (h, i, pitch) => {
      if (kind === 'chrom') return chromFinger(h, pitch, i === 0 && h === 'r' || i === top && h === 'l' && contrary);
      if (h === 'r') {
        if (i === 0) return k.rhFirst || k.rh[0];
        if (i === top) return k.rhTop || k.rh[0];
        return k.rh[i % 7];
      }
      if (i === 0) return k.lhBot || k.lh[0];
      return k.lh[i % 7];
    };
    const pitchAt = (h, i, goingUp) => {
      const m = kind === 'mel' ? MODE[goingUp ? 'melUp' : 'melDown'] : MODE[kind];
      return base[h] + 12 * Math.floor(i / L) + m[i % L];
    };
    return seq.map((i, s) => {
      const up1 = s < top || (s === top && dir === 'up');
      const notes = hands.map((h) => {
        // In contrary motion the left hand walks the scale from the top down while the right goes up.
        const j = contrary && h === 'l' ? top - i : i;
        const handUp = contrary && h === 'l' ? !up1 : up1;
        const pitch = pitchAt(h, j, handUp);
        return { hand: h, pitch, finger: finger(h, j, pitch) };
      });
      const one = notes.length === 2 && notes[0].pitch === notes[1].pitch;
      return {
        s, i,
        dir: s <= top ? 'up' : 'down',
        notes: one ? [{ hand: 'r', pitch: notes[1].pitch, finger: 1 }] : notes,
      };
    });
  }

  // ---------- statistics ----------
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const mean = (a) => (a.length ? sum(a) / a.length : 0);
  const sd = (a) => {
    if (a.length < 2) return 0;
    const m = mean(a);
    return Math.sqrt(sum(a.map((x) => (x - m) * (x - m))) / a.length);
  };
  function median(a) {
    if (!a.length) return 0;
    const b = a.slice().sort((x, y) => x - y);
    const h = b.length >> 1;
    return b.length % 2 ? b[h] : (b[h - 1] + b[h]) / 2;
  }
  // Least squares y = a + b x.
  function fit(xs, ys) {
    const n = xs.length;
    if (n < 2) return { a: ys[0] || 0, b: 0 };
    const mx = mean(xs), my = mean(ys);
    let num = 0, den = 0;
    for (let i = 0; i < n; i++) { num += (xs[i] - mx) * (ys[i] - my); den += (xs[i] - mx) * (xs[i] - mx); }
    const b = den ? num / den : 0;
    return { a: my - b * mx, b };
  }

  // Notes struck together (both hands) come in as a pair in either order: put the lower one first,
  // since the expected list has the left hand first.
  function groupChords(notes, tol, size) {
    const out = [];
    let i = 0;
    while (i < notes.length) {
      const g = [notes[i]];
      let j = i + 1;
      while (j < notes.length && g.length < size && notes[j].on - notes[i].on <= tol) g.push(notes[j++]);
      g.sort((a, b) => a.p - b.p);
      out.push(...g);
      i = j;
    }
    return out;
  }

  // Edit-distance alignment of the expected pitches against what was played. A matched pair is right
  // or wrong; an expected note with nothing against it was missed; a played note with nothing against it is extra.
  function align(a, b) {
    const n = a.length, m = b.length;
    const D = [];
    for (let i = 0; i <= n; i++) {
      D.push(new Array(m + 1).fill(0));
      D[i][0] = i;
    }
    for (let j = 0; j <= m; j++) D[0][j] = j;
    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        D[i][j] = Math.min(D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), D[i - 1][j] + 1, D[i][j - 1] + 1);
      }
    }
    const res = new Array(n).fill(null);
    const used = new Set();
    let i = n, j = m;
    while (i > 0 && j > 0) {
      const same = a[i - 1] === b[j - 1];
      if (D[i][j] === D[i - 1][j - 1] + (same ? 0 : 1)) {
        res[i - 1] = { j: j - 1, ok: same };
        used.add(j - 1);
        i--; j--;
      } else if (D[i][j] === D[i - 1][j] + 1) i--;
      else j--;
    }
    const extra = [];
    for (let k = 0; k < m; k++) if (!used.has(k)) extra.push(k);
    return { res, extra };
  }

  // ---------- scoring ----------
  // Reference points, taken from studies of pianists playing scales on MIDI keyboards:
  // - Timing: professionals playing C major in 16ths at ♩=120 (125 ms between notes) show an
  //   inter-onset spread of about 8-9 ms, and the spread grows with the interval (a few per cent at
  //   slow tempi). Reference for an interval dt: sqrt(7² + (3.5 % of dt)²), 8.3 ms at 125 ms and
  //   36 ms at 1000 ms. That reference scores 100, twice it 75 (a typical amateur), five times it 0.
  // - Intensity: MIDI velocity is not loudness. Amplitude grows roughly with velocity squared, so
  //   spread is measured in dB (40·log10(v/127)): one velocity step weighs more played softly.
  //   0.6 dB of spread (under the smallest loudness step most people hear) scores 100; 4 dB scores 0.
  // - Legato: overlap as a share of the interval, so slow tempi aren't punished for longer overlaps.
  const dB = (v) => 40 * Math.log10(Math.max(v, 4) / 127);
  const velScore = (sdDb) => Math.round(clamp(100 - (sdDb - 0.6) * 29.4, 0, 100));
  const timeRef = (dt) => Math.sqrt(49 + (0.035 * dt) ** 2);
  const timeScore = (s, ref) => Math.round(clamp(100 - (s / ref - 1) * 25, 0, 100));
  const plural = (n, one, many) => (n === 1 ? one : many);
  const fmt = (n) => String(Math.round(n));
  const dec = (n) => n.toFixed(1).replace('.', ',');
  const signed = (n) => (n > 0 ? '+' : n < 0 ? '−' : '±') + Math.abs(Math.round(n));
  const TIP_TREND = 'Piensa en el mismo peso del brazo de principio a fin: toca la escala entera en pp, luego entera en f, sin que cambie por dentro, y después en mf.';
  const rms = (a) => (a.length ? Math.sqrt(mean(a.map((x) => x * x))) : 0);

  // cfg: { key, names, steps, played: [{p, v, on, off}], dt (ms per note), beat (ms), sub,
  //        bpm, t0 (performance time of the first note on the grid, or null), metro: 'always'|'countin',
  //        shape: 'flat'|'free', art: 'legato'|'nonlegato'|'staccato', pedal }
  function analyze(cfg) {
    const { steps, dt, names, key } = cfg;
    const shape = cfg.shape || 'flat';
    const art = cfg.art || 'legato';
    const nh = Math.max(...steps.map((st) => st.notes.length));
    const lastNote = (st) => st.notes[st.notes.length - 1];
    const exp = [];
    steps.forEach((st) => st.notes.forEach((n) => exp.push({ hand: n.hand, pitch: n.pitch, finger: n.finger, s: st.s, i: st.i, dir: st.dir })));
    const N = exp.length;
    const nm = (p) => spell(key, p, names);

    let played = cfg.played.filter((n) => typeof n.on === 'number').slice().sort((x, y) => x.on - y.on);
    if (nh > 1) played = groupChords(played, Math.min(90, dt * 0.45), nh);

    // Keyboards and transposition differ: try whole-octave shifts and keep the one that fits most notes.
    const expPitches = new Set(exp.map((e) => e.pitch));
    let shift = 0, bestHits = -1;
    for (const k of [0, -1, 1, -2, 2, -3, 3, -4, 4]) {
      let hits = 0;
      for (const n of played) if (expPitches.has(n.p - 12 * k)) hits++;
      if (hits > bestHits) { bestHits = hits; shift = 12 * k; }
    }
    const P = played.map((n) => ({ p: n.p, q: n.p - shift, v: n.v, on: n.on, off: n.off }));
    const { res, extra } = align(exp.map((e) => e.pitch), P.map((n) => n.q));

    exp.forEach((e, idx) => {
      const r = res[idx];
      if (!r) { e.st = 'missed'; return; }
      const n = P[r.j];
      e.st = r.ok ? 'ok' : 'wrong';
      e.played = n.q;
      e.v = n.v; e.on = n.on; e.off = n.off;
    });
    const ok = exp.filter((e) => e.st === 'ok');
    const wrong = exp.filter((e) => e.st === 'wrong');
    const missed = exp.filter((e) => e.st === 'missed');
    // Extra notes, placed after the last expected step played before them (for the charts and the table).
    const extras = extra.map((j) => {
      const n = P[j];
      let after = -1;
      for (const e of exp) if (e.on != null && e.on <= n.on && e.s > after) after = e.s;
      return { p: n.p, q: n.q, v: n.v, on: n.on, after };
    });
    const out = {
      exp, shift, nh, N, ok: ok.length, wrong: wrong.length, missed: missed.length, extra: extra.length, extras,
      accuracy: N ? ok.length / N : 0,
      art,
      findings: [],
    };
    // kind names the finding; rank says how specific it is (a cause beats a summary when choosing
    // what to work on); tip is the exercise a teacher would give for it.
    const say = (area, tone, text, kind, rank, tip) => out.findings.push({ area, tone, text, kind, rank: rank || 1, tip });

    if (wrong.length || missed.length || extra.length) {
      const bits = [];
      if (wrong.length) {
        const ex = wrong.slice(0, 3).map((e) => `${nm(e.played)} en vez de ${nm(e.pitch)}`).join(', ');
        bits.push(`${wrong.length} ${plural(wrong.length, 'nota equivocada', 'notas equivocadas')} (${ex})`);
      }
      if (missed.length) bits.push(`${missed.length} que ${plural(missed.length, 'faltó', 'faltaron')}`);
      if (extra.length) bits.push(`${extra.length} de más`);
      say('notes', 'warn', bits.join(', ') + '. No entran en la intensidad, el ritmo ni el legato, y bajan la nota global.', 'notes', 2,
        'Tócala a la mitad de tempo mirando la digitación hasta que salga tres veces seguidas sin fallo: las notas falsas suelen venir de un cambio de dedo que dudas.');
    }
    if (ok.length < 4) {
      out.tooFew = true;
      return out;
    }

    // ---------- intensity ----------
    const hands = nh > 1 ? ['l', 'r'] : [exp[0].hand];
    const byHand = {};
    for (const h of hands) {
      const es = ok.filter((e) => e.hand === h);
      const vs = es.map((e) => e.v);
      byHand[h] = { n: vs.length, mean: mean(vs), sd: sd(vs), meanDb: mean(es.map((e) => dB(e.v))), min: Math.min(...vs), max: Math.max(...vs) };
    }
    // Residuals from each hand's typical level, in velocity (for the messages) and dB (for the score).
    ok.forEach((e) => { e.r = e.v - byHand[e.hand].mean; e.rd = dB(e.v) - byHand[e.hand].meanDb; });
    const vel = {
      mean: mean(ok.map((e) => e.v)), byHand, shape,
      min: Math.min(...ok.map((e) => e.v)), max: Math.max(...ok.map((e) => e.v)),
    };
    out.vel = vel;

    // The overall shape. In "flat" it's a fault and stays in the spread; in "free" a deliberate
    // crescendo or diminuendo (one straight line going up, one coming down) is taken out first.
    const hasDown = steps.some((st) => st.dir === 'down');
    const tr = fit(ok.map((e) => e.s), ok.map((e) => e.r));
    const span = Math.max(...ok.map((e) => e.s)) - Math.min(...ok.map((e) => e.s));
    vel.trend = tr.b * span;
    ok.forEach((e) => { e.rs = e.r; e.rds = e.rd; });
    // Going up and coming down are fitted apart: a crescendo up and diminuendo down would cancel out
    // in one straight line.
    const segs = hasDown ? [ok.filter((e) => e.dir === 'up'), ok.filter((e) => e.dir === 'down')] : [ok];
    segs.forEach((seg, k) => {
      if (seg.length < 3) return;
      const fv = fit(seg.map((e) => e.s), seg.map((e) => e.r));
      const fd = fit(seg.map((e) => e.s), seg.map((e) => e.rd));
      if (shape === 'free') seg.forEach((e) => { e.rs = e.r - (fv.a + fv.b * e.s); e.rds = e.rd - (fd.a + fd.b * e.s); });
      const d = fv.b * (seg[seg.length - 1].s - seg[0].s);
      if (k === 0) vel.upTrend = d; else vel.downTrend = d;
    });
    // The first note is usually struck harder to set off; it doesn't count toward the spread.
    const counted = ok.filter((e) => e.s > 0);
    // A slightly heavier note on each beat is a habit (and sometimes taught): it is measured on its
    // own and taken out of the spread, with a penalty only once it is clearly audible.
    let accentPenalty = 0;
    if (cfg.sub > 1) {
      const onB = counted.filter((e) => e.s % cfg.sub === 0);
      const offB = counted.filter((e) => e.s % cfg.sub !== 0);
      if (onB.length >= 2 && offB.length >= 3) {
        const aDb = mean(onB.map((e) => e.rds)) - mean(offB.map((e) => e.rds));
        const aV = mean(onB.map((e) => e.rs)) - mean(offB.map((e) => e.rs));
        if (Math.abs(aDb) >= 0.8) {
          vel.accent = aV;
          vel.accentDb = aDb;
          onB.forEach((e) => { e.rds -= aDb; e.rs -= aV; });
          accentPenalty = Math.max(0, Math.abs(aDb) - 1.5) * 10;
        }
      }
    }
    vel.sdDb = rms(counted.map((e) => e.rds));
    vel.sd = rms(counted.map((e) => e.rs));
    vel.score = Math.round(clamp(velScore(vel.sdDb) - accentPenalty, 0, 100));

    const label = vel.sdDb < 0.9 ? 'Muy pareja' : vel.sdDb < 1.5 ? 'Pareja' : vel.sdDb < 2.3 ? 'Algo desigual' : 'Desigual';
    say('vel', vel.sdDb < 1.5 ? 'good' : 'warn',
      `${label}: cada nota se aparta ±${dec(vel.sd)} de velocity (≈${dec(vel.sdDb)} dB) de la intensidad típica de su mano${shape === 'free' ? ', sin contar la forma' : ''} (${fmt(vel.min)}–${fmt(vel.max)} sobre 127).`,
      'vel-spread', 1, 'Tócala con ritmos con puntillo (larga-corta y luego corta-larga) y con acentos cada 3 y cada 4 notas: obliga a controlar cada dedo, y al volver a tocarla plana sale más igual.');
    if (vel.accent != null) {
      const a = Math.abs(vel.accent), aDb = Math.abs(vel.accentDb);
      say('vel', aDb > 1.5 ? 'warn' : 'info', vel.accent > 0
        ? `Acentúas cada tiempo: la primera nota de cada pulso sale ${fmt(a)} más fuerte (≈${dec(aDb)} dB).${aDb > 1.5 ? ' Ya se oye como acento y resta.' : ' Es ligero y no resta.'}`
        : `La primera nota de cada pulso sale ${fmt(a)} más floja que las demás (≈${dec(aDb)} dB).${aDb > 1.5 ? ' Resta.' : ''}`,
        'vel-accent', 3, 'Agrupa las notas de 3 en 3 aunque vayas en corcheas o semicorcheas, o pon el clic solo cada dos tiempos: así el acento deja de ir pegado al pulso.');
    }
    if (shape === 'flat') {
      const up = vel.upTrend || 0, down = vel.downTrend || 0;
      const word = (d) => (d > 0 ? 'crescendo' : 'diminuendo');
      if (hasDown && (Math.abs(up) >= 8 || Math.abs(down) >= 8)) {
        const bits = [];
        if (Math.abs(up) >= 8) bits.push(`subiendo haces un ${word(up)} de ${fmt(Math.abs(up))}`);
        if (Math.abs(down) >= 8) bits.push(`bajando, un ${word(down)} de ${fmt(Math.abs(down))}`);
        const txt = bits.join('; ');
        say('vel', 'warn', `${txt[0].toUpperCase()}${txt.slice(1)}. Pedía la escala plana.`, 'vel-trend', 3, TIP_TREND);
      } else if (!hasDown && Math.abs(up) >= 8) {
        say('vel', 'warn', `Haces un ${word(up)} de ${fmt(Math.abs(up))} de principio a fin. Pedía la escala plana.`, 'vel-trend', 3, TIP_TREND);
      }
      if (hasDown && Math.abs(up) < 8 && Math.abs(down) < 8) {
        const upR = mean(ok.filter((e) => e.dir === 'up').map((e) => e.r));
        const dnR = mean(ok.filter((e) => e.dir === 'down').map((e) => e.r));
        vel.upDown = dnR - upR;
        if (Math.abs(dnR - upR) >= 5) {
          say('vel', 'warn', `Bajando tocas ${fmt(Math.abs(dnR - upR))} más ${dnR < upR ? 'suave' : 'fuerte'} que subiendo.`, 'vel-updown', 3,
            'Practica solo la bajada, empezando arriba, escuchando que llegue al mismo nivel que la subida. Bajando, los dedos 3-4-5 tienen que trabajar más.');
        }
      }
    } else {
      const part = (d) => (Math.abs(d) < 5 ? 'plano' : `${d > 0 ? 'crescendo' : 'diminuendo'} de ${fmt(Math.abs(d))}`);
      const bits = [];
      if (vel.upTrend != null) bits.push(hasDown ? `subiendo, ${part(vel.upTrend)}` : part(vel.upTrend));
      if (vel.downTrend != null) bits.push(`bajando, ${part(vel.downTrend)}`);
      if (bits.length) say('vel', 'info', `Forma: ${bits.join('; ')}. No resta: se mide lo regular que es cada nota alrededor de esa línea.`, 'vel-shape');
    }
    // Thumb notes, leaving out the first and last note, where the hand starts or stops anyway.
    const inner = ok.filter((e) => e.s > 0 && e.s < steps.length - 1);
    const thumbs = inner.filter((e) => e.finger === 1);
    const others = inner.filter((e) => e.finger !== 1);
    if (thumbs.length >= 2 && others.length >= 2) {
      const d = mean(thumbs.map((e) => e.rs)) - mean(others.map((e) => e.rs));
      vel.thumb = d;
      if (Math.abs(d) >= 4) {
        const which = [...new Set(thumbs.map((e) => nm(e.pitch)))].join(', ');
        say('vel', 'warn', `El pulgar sale ${fmt(Math.abs(d))} más ${d > 0 ? 'fuerte' : 'flojo'} que los demás dedos (${which}).`, 'vel-thumb', 3, d > 0
          ? 'Pasa el pulgar por debajo en silencio, rozando la tecla, antes de que le toque; luego toca la escala lenta tocando a propósito pp solo las notas de pulgar.'
          : 'El pulgar se queda corto: tócalo con el peso del brazo y no empujando con el dedo. Toca la escala acentuando solo las notas de pulgar y luego quita el acento.');
      }
    }
    if (nh > 1 && byHand.l.n >= 2 && byHand.r.n >= 2) {
      const d = byHand.l.mean - byHand.r.mean;
      const dd = byHand.l.meanDb - byHand.r.meanDb;
      vel.hands = d;
      if (Math.abs(dd) >= 1.5) {
        say('vel', 'warn', `La mano izquierda suena ${fmt(Math.abs(d))} más ${d < 0 ? 'suave' : 'fuerte'} que la derecha (≈${dec(Math.abs(dd))} dB).`, 'vel-hands', 3,
          `Toca a manos juntas escuchando solo la ${d < 0 ? 'izquierda' : 'derecha'}; luego cada mano sola, una detrás de otra, hasta que suenen al mismo nivel.`);
      } else say('vel', 'good', 'Las dos manos suenan igual de fuertes.', 'vel-hands');
    }
    const lim = Math.max(10, 2.2 * vel.sd);
    const outl = counted.filter((e) => Math.abs(e.rs) >= lim).sort((x, y) => Math.abs(y.rs) - Math.abs(x.rs)).slice(0, 3);
    if (outl.length) {
      const list = outl.map((e) => `${nm(e.pitch)} ${e.dir === 'up' ? '↑' : '↓'}${nh > 1 ? ' ' + (e.hand === 'l' ? 'MI' : 'MD') : ''} (${signed(e.rs)})`).join(', ');
      say('vel', 'warn', `${plural(outl.length, 'La nota que más se sale', 'Las notas que más se salen')}: ${list}.`, 'vel-outlier', 2,
        `Aísla ${plural(outl.length, 'esa nota', 'esas notas')}: repite en bucle las 3 o 4 notas de alrededor, lento, hasta que ${plural(outl.length, 'no destaque', 'no destaquen')}; luego vuelve a la escala entera.`);
    }

    // ---------- timing ----------
    const stepOn = [];
    for (const st of steps) {
      const ons = ok.filter((e) => e.s === st.s).map((e) => e.on);
      if (ons.length) stepOn.push({ s: st.s, on: mean(ons) });
    }
    const iois = [];
    for (let k = 1; k < stepOn.length; k++) {
      if (stepOn[k].s === stepOn[k - 1].s + 1) iois.push({ s: stepOn[k].s, ioi: stepOn[k].on - stepOn[k - 1].on });
    }
    if (stepOn.length >= 4 && iois.length >= 3) {
      const xs = stepOn.map((x) => x.s), ys = stepOn.map((x) => x.on);
      const f = fit(xs, ys);
      const bpmPlayed = 60000 / (f.b * cfg.sub);
      const resid = stepOn.map((x) => x.on - (f.a + f.b * x.s));
      const ioiSd = sd(iois.map((x) => x.ioi));
      const ref = timeRef(dt);
      const tim = { bpm: bpmPlayed, ioiSd, ref, ioiPct: (100 * ioiSd) / dt, metro: cfg.metro };
      const half = Math.floor(stepOn.length / 2);
      if (stepOn.length >= 8) {
        const f1 = fit(xs.slice(0, half), ys.slice(0, half));
        const f2 = fit(xs.slice(half), ys.slice(half));
        tim.bpm1 = 60000 / (f1.b * cfg.sub);
        tim.bpm2 = 60000 / (f2.b * cfg.sub);
      }
      // Playing a different note value (16ths when 8ths were asked) shows up as a tempo ratio that
      // matches another figure: say so instead of a wild tempo error and a grid that makes no sense.
      const ratio = bpmPlayed / cfg.bpm;
      for (const k of [1, 2, 3, 4, 6, 8]) {
        if (k !== cfg.sub && Math.abs(cfg.sub * ratio - k) / k < 0.06) { tim.subPlayed = k; break; }
      }
      // The chart shows each note against the click (or, without one, against the steadiest line
      // through the notes). The score leaves the click offset out: playing a little ahead is normal.
      let devs;
      if (cfg.metro === 'always' && typeof cfg.t0 === 'number' && !tim.subPlayed) {
        let t0 = cfg.t0;
        const raw = stepOn.map((x) => x.on - (t0 + x.s * dt));
        // Coming in early or late by whole notes of the figure: move the grid rather than count it note by note.
        const notesLate = Math.round(median(raw) / dt);
        if (notesLate !== 0) {
          t0 += notesLate * dt;
          tim.notesLate = notesLate;
        }
        devs = stepOn.map((x) => x.on - (t0 + x.s * dt));
        tim.offset = mean(devs);
        tim.grid = true;
      } else {
        devs = resid;
        tim.grid = false;
      }
      tim.devs = stepOn.map((x, k) => ({ s: x.s, dev: devs[k] }));
      tim.sd = ioiSd;
      const err = (bpmPlayed - cfg.bpm) / cfg.bpm;
      tim.err = err;
      const driftPct = tim.bpm1 ? (100 * (tim.bpm2 - tim.bpm1)) / tim.bpm1 : 0;
      let score = timeScore(ioiSd, ref);
      score -= Math.max(0, Math.abs(err) * 100 - 3) * 2;
      score -= Math.max(0, Math.abs(driftPct) - 4) * 1.5;
      tim.score = Math.round(clamp(score, 0, 100));
      out.time = tim;

      // Onsets against the pulse spread about IOI spread / √2: that's the band in the chart.
      tim.band = ref / Math.SQRT2;
      say('time', ioiSd < 1.5 * ref ? 'good' : 'warn',
        `Entre nota y nota el intervalo varía ±${fmt(ioiSd)} ms (${fmt(tim.ioiPct)} % de los ${fmt(dt)} ms que tocan). Un pianista profesional anda por ±${fmt(ref)} ms a este tempo.`,
        'time-spread', 1, `Pon el metrónomo en la figura que tocas (un clic por ${SUBS[cfg.sub].one}) y toca contra él; cuando salga, vuelve a un clic por tiempo y luego a uno cada dos.`);
      if (tim.subPlayed) {
        const k = tim.subPlayed;
        const name = SUBS[k] ? SUBS[k].name : `${k} notas por tiempo`;
        say('time', 'warn', `Parece que tocaste ${name} en vez de ${SUBS[cfg.sub].name}: ${k > cfg.sub ? 'más' : 'menos'} notas por tiempo de las que pedía, con el pulso a ♩≈${fmt(cfg.bpm * cfg.sub * ratio / k)}.`, 'time-figure', 3,
          `Antes de entrar, cuenta en voz alta la subdivisión durante la cuenta (${cfg.sub === 1 ? 'un golpe por tiempo' : cfg.sub === 2 ? '«1-y-2-y»' : cfg.sub === 3 ? '«1-y-a-2-y-a»' : '«1-e-y-a»'}) y toca una nota por sílaba.`);
      }
      if (tim.grid) {
        if (tim.notesLate) {
          const n = Math.abs(tim.notesLate);
          const beats = n % cfg.sub === 0;
          const what = beats ? `${n / cfg.sub} ${plural(n / cfg.sub, 'tiempo', 'tiempos')}` : `${n} ${plural(n, SUBS[cfg.sub].one, SUBS[cfg.sub].name)}`;
          say('time', 'info', `Entraste ${what} ${tim.notesLate > 0 ? 'tarde' : 'antes'}; se ha corrido la cuadrícula para no contarlo nota a nota.`, 'time-entry');
        }
        if (Math.abs(tim.offset) >= 30) {
          const big = Math.abs(tim.offset) >= 60;
          say('time', 'info', tim.offset < 0
            ? `Vas ${fmt(-tim.offset)} ms por delante del clic. ${big ? 'Es más de lo habitual (unas decenas de ms): escucha si el clic cae dentro de tu nota. No resta.' : 'Adelantarse un poco es normal al tocar con metrónomo y no resta.'}`
            : `Vas ${fmt(tim.offset)} ms por detrás del clic. No resta, pero escucha si entras a tiempo.`, 'time-offset');
        }
      }
      if (!tim.subPlayed && Math.abs(err) >= 0.03) {
        say('time', 'warn', `Tocaste a ♩≈${fmt(bpmPlayed)} en vez de ♩=${cfg.bpm}.`, 'time-tempo', 2,
          cfg.metro === 'always'
            ? 'Escucha la cuenta entera sin tocar y sigue cantando el pulso por dentro; entra solo cuando lo tengas.'
            : 'Sin clic se te va el tempo: toca con el clic toda la escala y, cuando salga, quítalo solo en la segunda mitad.');
      } else if (!tim.grid && !tim.subPlayed) say('time', 'good', `Mantuviste el tempo: ♩≈${fmt(bpmPlayed)}.`, 'time-tempo');
      if (tim.bpm1 && Math.abs(driftPct) >= 4) {
        const faster = tim.bpm2 > tim.bpm1;
        say('time', 'warn', `${faster ? 'Aceleras' : 'Frenas'}: empiezas a ♩≈${fmt(tim.bpm1)} y acabas a ♩≈${fmt(tim.bpm2)}.`, 'time-drift', 3, faster
          ? 'Acelerar suele ser prisa en la parte fácil: con clic en cada nota, toca la escala pensando en llegar tarde a cada tecla; luego quita el clic solo en la segunda mitad.'
          : 'Frenar suele venir de un paso que cuesta: busca dónde (mira la gráfica de ritmo) y ensaya ese trozo en bucle hasta que no te pida tiempo.');
      }
      const medIoi = median(iois.map((x) => x.ioi));
      const worst = iois.reduce((w, x) => (Math.abs(x.ioi - medIoi) > Math.abs(w.ioi - medIoi) ? x : w), iois[0]);
      const off = worst.ioi - medIoi;
      if (Math.abs(off) >= Math.max(4 * ref, 3 * ioiSd)) {
        const pa = lastNote(steps[worst.s - 1]), pb = lastNote(steps[worst.s]);
        const thumbTurn = (pa.finger === 1 || pb.finger === 1) && Math.abs(pa.finger - pb.finger) >= 2;
        say('time', 'warn', `El tropiezo más grande, de ${nm(pa.pitch)} a ${nm(pb.pitch)}: la nota llegó ${fmt(Math.abs(off))} ms ${off > 0 ? 'tarde' : 'antes'}${thumbTurn ? ', en el paso del pulgar' : ''}.`, 'time-stumble', 3,
          `Aísla el paso: repite en bucle unas 4 notas alrededor de ${nm(pa.pitch)}–${nm(pb.pitch)}, lento y con clic${thumbTurn ? ', con el pulgar ya colocado debajo antes de que le toque' : ''}, y ve subiendo el tempo.`);
      }
      if (nh > 1) {
        const diffs = [];
        for (const st of steps) {
          const l = ok.find((e) => e.s === st.s && e.hand === 'l');
          const r = ok.find((e) => e.s === st.s && e.hand === 'r');
          if (l && r) diffs.push(r.on - l.on);
        }
        if (diffs.length >= 3) {
          const absMean = mean(diffs.map(Math.abs));
          const lead = mean(diffs);
          tim.handGap = absMean;
          if (absMean >= 20) {
            say('time', 'warn', `Las manos no caen juntas: se separan ${fmt(absMean)} ms de media${Math.abs(lead) >= 10 ? `, casi siempre por delante la ${lead > 0 ? 'izquierda' : 'derecha'}` : ''}.`, 'time-hands', 3,
              'A manos juntas, a la mitad de tempo, escucha que cada pareja suene como una sola nota; si una mano se adelanta, piensa en esperarla.');
          } else say('time', 'good', `Las manos caen juntas (${fmt(absMean)} ms de diferencia media).`, 'time-hands');
        }
      }
    }

    // ---------- articulation ----------
    // Overlap of each note with the next as a share of the interval between them: positive is
    // overlap, negative is silence. Legato is scored mostly on how steady it is; non legato and
    // staccato on landing in their range (a short gap; half the value or less) and staying there.
    const trans = [];
    for (const h of hands) {
      const seq = exp.filter((e) => e.hand === h);
      for (let k = 0; k + 1 < seq.length; k++) {
        const a = seq[k], b = seq[k + 1];
        if (a.st !== 'ok' || b.st !== 'ok' || typeof a.off !== 'number' || a.off <= a.on) continue;
        const ov = a.off - b.on;
        trans.push({ hand: h, s: a.s, a, b, ov, pct: (100 * ov) / dt });
      }
    }
    if (trans.length >= 3) {
      const pcts = trans.map((t) => t.pct);
      const m = mean(pcts), s = sd(pcts);
      const mMs = mean(trans.map((t) => t.ov));
      const held = 100 + m;
      let score;
      if (art === 'legato') {
        score = 100 - Math.max(0, s - 4) * 2.5;
        if (m < -5) score -= (-m - 5) * 1.5;
        if (m > 60) score -= (m - 60) * 0.5;
      } else if (art === 'nonlegato') {
        score = 100 - Math.max(0, s - 5) * 2.5;
        if (m > -8) score -= (m + 8) * 2;
        if (m < -45) score -= (-m - 45) * 1.5;
      } else {
        score = 100 - Math.max(0, s - 6) * 2;
        if (m > -45) score -= (m + 45) * 1.5;
      }
      out.leg = { trans, mean: m, sd: s, meanMs: mMs, held, art, score: Math.round(clamp(score, 0, 100)) };
      const steady = s < (art === 'legato' ? 12 : 15);
      if (art === 'legato') {
        const tipGap = 'Lento y de dos en dos notas: suelta la tecla justo cuando baja la siguiente, sintiendo cómo pasa el peso de un dedo al otro.';
        if (m > 8) say('leg', steady ? 'good' : 'warn', `Legato: cada nota se suelta ${fmt(mMs)} ms después de tocar la siguiente (${fmt(m)} % del intervalo).`, 'leg-mean', 1);
        else if (m >= -5) say('leg', steady ? 'good' : 'warn', 'Legato justo: sueltas cada nota casi a la vez que tocas la siguiente.', 'leg-mean', 1);
        else say('leg', 'warn', `Las notas salen separadas: queda un silencio de ${fmt(-mMs)} ms entre una y otra (${fmt(-m)} % del intervalo).`, 'leg-mean', 2, tipGap);
      } else if (art === 'nonlegato') {
        if (m > -8) say('leg', 'warn', `Pedía non legato y sale ligado: cada nota dura el ${fmt(held)} % de su valor. Suéltala un poco antes de tocar la siguiente.`, 'leg-mean', 2,
          'Toca lento levantando la muñeca un poco entre nota y nota, como si respirara: un silencio corto e igual cada vez.');
        else if (m < -45) say('leg', 'warn', `Tan separado que suena a staccato: cada nota dura el ${fmt(held)} % de su valor. En non legato dura casi todo (un 70–90 %).`, 'leg-mean', 2,
          'Deja la tecla abajo más tiempo: piensa en soltarla justo antes de la siguiente, no justo después de tocarla.');
        else say('leg', steady ? 'good' : 'warn', `Non legato: entre nota y nota queda un silencio de ${fmt(-mMs)} ms (cada nota dura el ${fmt(held)} % de su valor).`, 'leg-mean', 1);
      } else {
        if (m > -45) say('leg', 'warn', `Pedía staccato y las notas duran demasiado: cada una ocupa el ${fmt(held)} % de su valor; en staccato, la mitad o menos.`, 'leg-mean', 2,
          'Rebota desde la tecla: toca lento cada nota como si quemara y deja que la mano suba sola; luego ve subiendo el tempo sin que la nota se alargue.');
        else say('leg', steady ? 'good' : 'warn', `Staccato: cada nota dura el ${fmt(held)} % de su valor.`, 'leg-mean', 1);
      }
      if (!steady) {
        say('leg', 'warn', `${art === 'legato' ? 'El legato' : 'La articulación'} cambia de nota a nota (±${fmt(s)} % del intervalo).`, 'leg-var', 2,
          'Lento y en piano, escuchando el final de cada nota y no solo el principio: cada nota tiene que acabar igual que la anterior.');
      }
      const gap = trans.reduce((w, t) => (t.pct < w.pct ? t : w), trans[0]);
      if (art === 'legato' && gap.pct <= -25 && gap.pct < m - 2 * s) {
        const thumbTurn = (gap.a.finger === 1 || gap.b.finger === 1) && Math.abs(gap.a.finger - gap.b.finger) >= 2;
        say('leg', 'warn', `El hueco más grande, entre ${nm(gap.a.pitch)} y ${nm(gap.b.pitch)}: ${fmt(-gap.ov)} ms de silencio${thumbTurn ? ', justo en el paso del pulgar' : ''}.`, 'leg-gap', 3,
          thumbTurn
            ? 'El pulgar llega tarde a su tecla: ensaya ese paso solo, pasando el pulgar por debajo mientras el dedo anterior aún está abajo.'
            : `Repite en bucle ${nm(gap.a.pitch)}–${nm(gap.b.pitch)} y las notas de alrededor, sin soltar la primera hasta que baje la segunda.`);
      }
      if (cfg.pedal) say('leg', 'info', 'Pisaste el pedal. La articulación se mide con los dedos, como si no estuviera.', 'leg-pedal');
    }

    // Overall: intensity carries half at moderate speed, as it's what the drill is for. Fast, the
    // unevenness you hear is mostly timing, so timing gains weight as the notes get shorter (from
    // 4 notes a second up to 8). A wrong or missing note in a scale is a real fault, so the share
    // of right notes counts cubed (1 wrong out of 29: −10 %).
    const fast = clamp((250 - dt) / 125, 0, 1);
    out.weights = { vel: 0.5 - 0.15 * fast, time: 0.3 + 0.15 * fast, leg: 0.2 };
    const parts = [[vel.score, out.weights.vel], [out.time && out.time.score, out.weights.time], [out.leg && out.leg.score, out.weights.leg]].filter((p) => typeof p[0] === 'number');
    const w = sum(parts.map((p) => p[1]));
    out.score = Math.round((sum(parts.map((p) => p[0] * p[1])) / w) * Math.pow(out.accuracy, 3));
    return out;
  }

  const SC = { KEYS, MINORS, KEY, KINDS, ARTS, MELODIC_OK, keyFor, SUBS, HANDS, HAND_SHORT, keyName, spell, buildScale, analyze, mean, sd, median, dB };
  root.SC = SC;
  if (typeof module !== 'undefined') module.exports = SC;
})(typeof window !== 'undefined' ? window : globalThis);
