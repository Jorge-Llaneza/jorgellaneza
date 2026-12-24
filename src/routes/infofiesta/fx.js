// Embers, sparks and fireworks on a canvas.
import { pick } from '#lib/random.js';

/** burst(x, y, how many, speed); celebrate() starts the fireworks; destroy(). */
export function createFx(cv, reduced) {
  const cx = cv.getContext("2d");
  const COLORS = ["90,135,225", "63,208,138", "30,160,95", "235,235,235", "140,175,240"];
  let W = 0, H = 0, embers = [], sparks = [], rockets = [], fireworks = false, nextRocket = 0, raf = 0;

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(160, (W * H) / 9000) * (reduced ? .3 : 1));
    embers = Array.from({ length: n }, () => ember(true));
  }
  function ember(anywhere) {
    return {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : H + 10,
      r: .6 + Math.random() * 2.2,
      vy: .25 + Math.random() * .9,
      ph: Math.random() * 6.28,
      a: .25 + Math.random() * .6,
      c: pick(COLORS)
    };
  }

  function burst(x, y, n, speed) {
    for (let i = 0; i < n && sparks.length < 1800; i++) {
      const ang = Math.random() * Math.PI * 2, v = speed * (.3 + Math.random() * .7);
      const life = 40 + Math.random() * 40;
      sparks.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, life, max: life, c: pick(COLORS), r: 1 + Math.random() * 1.8 });
    }
  }

  function launch() {
    const x = W * (.1 + Math.random() * .8);
    rockets.push({ x, y: H + 10, vx: (Math.random() - .5) * 1.5, vy: -(H / 75) * (.75 + Math.random() * .3), c: pick(COLORS) });
  }

  function frame(t) {
    cx.clearRect(0, 0, W, H);
    cx.globalCompositeOperation = "lighter";

    for (const e of embers) {
      e.y -= e.vy;
      e.x += Math.sin(e.ph + t * .0012) * .35;
      if (e.y < -10) Object.assign(e, ember(false));
      const a = e.a * (.55 + .45 * Math.sin(t * .004 + e.ph));
      cx.fillStyle = "rgba(" + e.c + "," + a + ")";
      cx.beginPath(); cx.arc(e.x, e.y, e.r, 0, 6.283); cx.fill();
    }

    if (fireworks && !reduced && t > nextRocket) { launch(); nextRocket = t + 350 + Math.random() * 650; }
    else if (fireworks && reduced && t > nextRocket) { burst(W * Math.random(), H * (.2 + Math.random() * .3), 50, 4); nextRocket = t + 2500; }

    for (let i = rockets.length - 1; i >= 0; i--) {
      const k = rockets[i];
      k.x += k.vx; k.y += k.vy; k.vy += .12;
      cx.strokeStyle = "rgba(" + k.c + ",.9)";
      cx.lineWidth = 2;
      cx.beginPath(); cx.moveTo(k.x, k.y); cx.lineTo(k.x - k.vx * 3, k.y - k.vy * 3); cx.stroke();
      if (k.vy >= -1) { burst(k.x, k.y, 110, 7); rockets.splice(i, 1); }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.x += p.vx; p.y += p.vy;
      p.vx *= .965; p.vy = p.vy * .965 + .06;
      if (--p.life <= 0) { sparks.splice(i, 1); continue; }
      cx.strokeStyle = "rgba(" + p.c + "," + (p.life / p.max) + ")";
      cx.lineWidth = p.r;
      cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - p.vx * 2.5, p.y - p.vy * 2.5); cx.stroke();
    }

    raf = requestAnimationFrame(frame);
  }

  addEventListener("resize", resize);
  resize();
  raf = requestAnimationFrame(frame);

  return {
    burst,
    celebrate() { fireworks = true; },
    destroy() { cancelAnimationFrame(raf); removeEventListener("resize", resize); },
  };
}
