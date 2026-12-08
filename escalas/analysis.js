// Scales, fingerings and the scoring of a take. No DOM: everything here works on plain numbers,
// so a take can be re-analysed (or tested) without a keyboard. Exposed as window.SC.
(function (root) {
  'use strict';

  const STEPS = [0, 2, 4, 5, 7, 9, 11];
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
  const KEY = Object.fromEntries(KEYS.map((k) => [k.id, k]));
  const FLAT_KEYS = new Set(['F', 'Bb', 'Eb', 'Ab', 'Db']);

  const SUBS = {
    1: { name: 'negras', one: 'negra' },
    2: { name: 'corcheas', one: 'corchea' },
    3: { name: 'tresillos', one: 'tresillo' },
    4: { name: 'semicorcheas', one: 'semicorchea' },
  };
  const HANDS = { r: 'mano derecha', l: 'mano izquierda', b: 'dos manos' };
  const HAND_SHORT = { r: 'MD', l: 'MI', b: '2M' };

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
    const deg = STEPS.indexOf(mod(pitch - k.pc, 12));
    if (deg >= 0) {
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

  // The scale as a list of steps; each step holds one note per hand (left hand first, it's lower).
  function buildScale(id, hand, octs, dir) {
    const k = KEY[id];
    const rBase = 60 + k.pc - (k.pc >= 7 ? 12 : 0);
    const base = { r: rBase, l: rBase - 12 };
    const hands = hand === 'b' ? ['l', 'r'] : [hand];
    const top = 7 * octs;
    const up = [];
    for (let i = 0; i <= top; i++) up.push(i);
    const seq = dir === 'up' ? up : up.concat(up.slice(0, -1).reverse());
    const finger = (h, i) => {
      if (h === 'r') {
        if (i === 0) return k.rhFirst || k.rh[0];
        if (i === top) return k.rhTop || k.rh[0];
        return k.rh[i % 7];
      }
      if (i === 0) return k.lhBot || k.lh[0];
      return k.lh[i % 7];
    };
    return seq.map((i, s) => ({
      s, i,
      dir: s <= top ? 'up' : 'down',
      notes: hands.map((h) => ({ hand: h, pitch: base[h] + 12 * Math.floor(i / 7) + STEPS[i % 7], finger: finger(h, i) })),
    }));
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
  // Velocity: spread (standard deviation, within each hand) of 2 counts as perfect, 15 as nothing left.
  const velScore = (s) => Math.round(clamp(100 - (s - 2) * 7.7, 0, 100));
  // Timing: spread of 8 ms is as tight as a good player gets; 70 ms is audibly lumpy.
  const timeScore = (s) => Math.round(clamp(100 - (s - 8) * 1.6, 0, 100));
  const plural = (n, one, many) => (n === 1 ? one : many);
  const fmt = (n) => String(Math.round(n));
  const signed = (n) => (n > 0 ? '+' : n < 0 ? '−' : '±') + Math.abs(Math.round(n));

  // cfg: { key, names, steps, played: [{p, v, on, off}], dt (ms per note), beat (ms), sub,
  //        bpm, t0 (performance time of the first note on the grid, or null), metro: 'always'|'countin', pedal }
  function analyze(cfg) {
    const { steps, dt, beat, names, key } = cfg;
    const nh = steps[0].notes.length;
    const exp = [];
    steps.forEach((st) => st.notes.forEach((n) => exp.push({ hand: n.hand, pitch: n.pitch, finger: n.finger, s: st.s, i: st.i, dir: st.dir })));
    const N = exp.length;
    const top = Math.max(...steps.map((st) => st.i));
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
    const out = {
      exp, shift, nh, N, ok: ok.length, wrong: wrong.length, missed: missed.length, extra: extra.length,
      accuracy: N ? ok.length / N : 0,
      findings: [],
    };
    const say = (area, tone, text) => out.findings.push({ area, tone, text });

    if (wrong.length || missed.length || extra.length) {
      const bits = [];
      if (wrong.length) {
        const ex = wrong.slice(0, 3).map((e) => `${nm(e.played)} en vez de ${nm(e.pitch)}`).join(', ');
        bits.push(`${wrong.length} ${plural(wrong.length, 'nota equivocada', 'notas equivocadas')} (${ex})`);
      }
      if (missed.length) bits.push(`${missed.length} que ${plural(missed.length, 'faltó', 'faltaron')}`);
      if (extra.length) bits.push(`${extra.length} de más`);
      say('notes', 'warn', bits.join(', ') + '. No cuentan para la intensidad, el ritmo ni el legato.');
    }
    if (ok.length < 4) {
      out.tooFew = true;
      return out;
    }

    // ---------- intensity ----------
    const hands = nh > 1 ? ['l', 'r'] : [exp[0].hand];
    const byHand = {};
    for (const h of hands) {
      const vs = ok.filter((e) => e.hand === h).map((e) => e.v);
      byHand[h] = { n: vs.length, mean: mean(vs), sd: sd(vs), min: Math.min(...vs), max: Math.max(...vs) };
    }
    const handsWith = hands.filter((h) => byHand[h].n >= 2);
    const pooled = Math.sqrt(sum(handsWith.map((h) => byHand[h].n * byHand[h].sd ** 2)) / Math.max(1, sum(handsWith.map((h) => byHand[h].n))));
    ok.forEach((e) => { e.r = e.v - byHand[e.hand].mean; });
    const vel = {
      sd: pooled, mean: mean(ok.map((e) => e.v)), byHand,
      min: Math.min(...ok.map((e) => e.v)), max: Math.max(...ok.map((e) => e.v)),
      score: velScore(pooled),
    };
    out.vel = vel;

    const label = pooled < 3 ? 'Muy pareja' : pooled < 5 ? 'Pareja' : pooled < 8 ? 'Algo desigual' : 'Desigual';
    say('vel', pooled < 5 ? 'good' : 'warn', `${label}: las notas se separan ${pooled.toFixed(1).replace(".", ",")} de media de su intensidad típica (${fmt(vel.min)}–${fmt(vel.max)} sobre 127).`);

    const tr = fit(ok.map((e) => e.s), ok.map((e) => e.r));
    const span = Math.max(...ok.map((e) => e.s)) - Math.min(...ok.map((e) => e.s));
    const drift = tr.b * span;
    vel.trend = drift;
    if (Math.abs(drift) >= 8) {
      say('vel', 'warn', drift > 0
        ? `Haces un crescendo: del principio al final subes unos ${fmt(drift)} de intensidad.`
        : `Haces un decrescendo: del principio al final bajas unos ${fmt(-drift)} de intensidad.`);
    }
    if (steps.some((st) => st.dir === 'down')) {
      const upR = mean(ok.filter((e) => e.dir === 'up').map((e) => e.r));
      const dnR = mean(ok.filter((e) => e.dir === 'down').map((e) => e.r));
      vel.upDown = dnR - upR;
      if (Math.abs(dnR - upR) >= 5 && Math.abs(drift) < 8) {
        say('vel', 'warn', `Bajando tocas ${fmt(Math.abs(dnR - upR))} más ${dnR < upR ? 'suave' : 'fuerte'} que subiendo.`);
      }
    }
    // Thumb notes, leaving out the first and last note, where the hand starts or stops anyway.
    const inner = ok.filter((e) => e.s > 0 && e.s < steps.length - 1);
    const thumbs = inner.filter((e) => e.finger === 1);
    const others = inner.filter((e) => e.finger !== 1);
    if (thumbs.length >= 2 && others.length >= 2) {
      const d = mean(thumbs.map((e) => e.r)) - mean(others.map((e) => e.r));
      vel.thumb = d;
      if (Math.abs(d) >= 4) {
        const which = [...new Set(thumbs.map((e) => nm(e.pitch)))].join(', ');
        say('vel', 'warn', `El pulgar sale ${fmt(Math.abs(d))} más ${d > 0 ? 'fuerte' : 'flojo'} que los demás dedos (${which}).`);
      }
    }
    if (nh > 1 && byHand.l.n >= 2 && byHand.r.n >= 2) {
      const d = byHand.l.mean - byHand.r.mean;
      vel.hands = d;
      if (Math.abs(d) >= 5) say('vel', 'warn', `La mano izquierda suena ${fmt(Math.abs(d))} más ${d < 0 ? 'suave' : 'fuerte'} que la derecha.`);
      else say('vel', 'good', 'Las dos manos suenan igual de fuertes.');
    }
    const lim = Math.max(10, 2 * pooled);
    const outl = ok.filter((e) => Math.abs(e.r) >= lim).sort((x, y) => Math.abs(y.r) - Math.abs(x.r)).slice(0, 3);
    if (outl.length) {
      const list = outl.map((e) => `${nm(e.pitch)} ${e.dir === 'up' ? '↑' : '↓'}${nh > 1 ? ' ' + (e.hand === 'l' ? 'MI' : 'MD') : ''} (${signed(e.r)})`).join(', ');
      say('vel', 'warn', `${plural(outl.length, 'La nota que más se sale', 'Las notas que más se salen')}: ${list}.`);
    }

    // ---------- timing ----------
    const stepOn = [];
    for (const st of steps) {
      const ons = ok.filter((e) => e.s === st.s).map((e) => e.on);
      if (ons.length) stepOn.push({ s: st.s, on: mean(ons) });
    }
    if (stepOn.length >= 4) {
      const xs = stepOn.map((x) => x.s), ys = stepOn.map((x) => x.on);
      const f = fit(xs, ys);
      const bpmPlayed = 60000 / (f.b * cfg.sub);
      const resid = stepOn.map((x) => x.on - (f.a + f.b * x.s));
      const tim = { bpm: bpmPlayed, residSd: sd(resid), metro: cfg.metro };
      const half = Math.floor(stepOn.length / 2);
      if (stepOn.length >= 8) {
        const f1 = fit(xs.slice(0, half), ys.slice(0, half));
        const f2 = fit(xs.slice(half), ys.slice(half));
        tim.bpm1 = 60000 / (f1.b * cfg.sub);
        tim.bpm2 = 60000 / (f2.b * cfg.sub);
      }
      let devs, spread;
      if (cfg.metro === 'always' && typeof cfg.t0 === 'number') {
        let t0 = cfg.t0;
        const raw = stepOn.map((x) => x.on - (t0 + x.s * dt));
        const beatsLate = Math.round(median(raw) / beat);
        if (beatsLate !== 0) {
          t0 += beatsLate * beat;
          tim.beatsLate = beatsLate;
        }
        devs = stepOn.map((x) => x.on - (t0 + x.s * dt));
        tim.offset = mean(devs);
        spread = sd(devs);
        tim.grid = true;
      } else {
        devs = resid;
        spread = tim.residSd;
        tim.grid = false;
      }
      tim.devs = stepOn.map((x, k) => ({ s: x.s, dev: devs[k] }));
      tim.sd = spread;
      let score = timeScore(spread);
      const err = (bpmPlayed - cfg.bpm) / cfg.bpm;
      tim.err = err;
      if (!tim.grid) score = Math.round(clamp(score - Math.max(0, Math.abs(err) * 100 - 3) * 2, 0, 100));
      tim.score = score;
      out.time = tim;

      if (tim.grid) {
        say('time', spread < 20 ? 'good' : 'warn', `Con el clic, cada nota cae a ${fmt(spread)} ms de su sitio de media.`);
        if (tim.beatsLate) {
          const b = Math.abs(tim.beatsLate);
          say('time', 'warn', `Entraste ${b} ${plural(b, 'tiempo', 'tiempos')} ${tim.beatsLate > 0 ? 'tarde' : 'antes'}; se ha corrido la cuadrícula para no contarlo nota a nota.`);
        }
        if (Math.abs(tim.offset) >= 15) say('time', 'warn', `Vas ${fmt(Math.abs(tim.offset))} ms ${tim.offset < 0 ? 'por delante del' : 'por detrás del'} clic.`);
      } else {
        say('time', spread < 20 ? 'good' : 'warn', `Sin clic, las notas se apartan ${fmt(spread)} ms de un pulso regular.`);
        if (Math.abs(err) >= 0.03) say('time', 'warn', `Tocaste a ♩≈${fmt(bpmPlayed)} en vez de ♩=${cfg.bpm}.`);
        else say('time', 'good', `Mantuviste el tempo: ♩≈${fmt(bpmPlayed)}.`);
      }
      if (tim.bpm1 && Math.abs(tim.bpm2 - tim.bpm1) / tim.bpm1 >= 0.04) {
        say('time', 'warn', `${tim.bpm2 > tim.bpm1 ? 'Aceleras' : 'Frenas'}: empiezas a ♩≈${fmt(tim.bpm1)} y acabas a ♩≈${fmt(tim.bpm2)}.`);
      }
      let worst = null;
      for (let k = 1; k < tim.devs.length; k++) {
        const jump = Math.abs(tim.devs[k].dev - tim.devs[k - 1].dev);
        if (!worst || jump > worst.jump) worst = { jump, a: tim.devs[k - 1].s, b: tim.devs[k].s };
      }
      if (worst && worst.jump >= Math.max(40, 2.5 * spread)) {
        const pa = steps[worst.a].notes[nh - 1].pitch, pb = steps[worst.b].notes[nh - 1].pitch;
        say('time', 'warn', `El tropiezo más grande, entre ${nm(pa)} y ${nm(pb)}: ${fmt(worst.jump)} ms fuera de sitio.`);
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
          if (absMean >= 20) say('time', 'warn', `Las manos no caen juntas: se separan ${fmt(absMean)} ms de media${Math.abs(lead) >= 10 ? `, casi siempre ${lead > 0 ? 'por delante la izquierda' : 'por delante la derecha'}` : ''}.`);
          else say('time', 'good', `Las manos caen juntas (${fmt(absMean)} ms de diferencia media).`);
        }
      }
    }

    // ---------- legato ----------
    const trans = [];
    for (const h of hands) {
      const seq = exp.filter((e) => e.hand === h);
      for (let k = 0; k + 1 < seq.length; k++) {
        const a = seq[k], b = seq[k + 1];
        if (a.st !== 'ok' || b.st !== 'ok' || typeof a.off !== 'number' || a.off <= a.on) continue;
        trans.push({ hand: h, s: a.s, a, b, ov: a.off - b.on });
      }
    }
    if (trans.length >= 3) {
      const ovs = trans.map((t) => t.ov);
      const m = mean(ovs), s = sd(ovs);
      let score = 100 - Math.max(0, s - 8) * 1.1;
      if (m < -5) score -= (-m - 5) * 0.8;
      if (m > 80) score -= (m - 80) * 0.4;
      out.leg = { trans, mean: m, sd: s, score: Math.round(clamp(score, 0, 100)) };
      if (m > 10) say('leg', s < 25 ? 'good' : 'warn', `Legato: cada nota se suelta ${fmt(m)} ms después de tocar la siguiente.`);
      else if (m >= -10) say('leg', s < 25 ? 'good' : 'warn', 'Legato justo: sueltas cada nota casi a la vez que tocas la siguiente.');
      else say('leg', 'warn', `Las notas salen separadas: hay ${fmt(-m)} ms de silencio entre una y otra de media.`);
      if (s >= 25) say('leg', 'warn', `El legato cambia de nota a nota (±${fmt(s)} ms).`);
      const gap = trans.reduce((w, t) => (t.ov < w.ov ? t : w), trans[0]);
      if (gap.ov <= -40 && gap.ov < m - 2 * s) {
        const thumbTurn = (gap.a.finger === 1 || gap.b.finger === 1) && Math.abs(gap.a.finger - gap.b.finger) >= 2;
        say('leg', 'warn', `El hueco más grande, entre ${nm(gap.a.pitch)} y ${nm(gap.b.pitch)}: ${fmt(-gap.ov)} ms${thumbTurn ? ', justo en el paso del pulgar' : ''}.`);
      }
      if (cfg.pedal) say('leg', 'warn', 'Pisaste el pedal. El legato se mide con los dedos, como si no estuviera.');
    }

    // Overall: intensity carries half, as it's what the drill is for; wrong or missing notes scale it down.
    const parts = [[vel.score, 0.5], [out.time && out.time.score, 0.3], [out.leg && out.leg.score, 0.2]].filter((p) => typeof p[0] === 'number');
    const w = sum(parts.map((p) => p[1]));
    out.score = Math.round(sum(parts.map((p) => p[0] * p[1])) / w * out.accuracy);
    return out;
  }

  const SC = { KEYS, KEY, SUBS, HANDS, HAND_SHORT, keyName, spell, buildScale, analyze, mean, sd };
  root.SC = SC;
  if (typeof module !== 'undefined') module.exports = SC;
})(typeof window !== 'undefined' ? window : globalThis);
