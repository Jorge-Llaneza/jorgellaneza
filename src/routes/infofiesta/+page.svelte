<script>
  import { onMount } from 'svelte';
  import Head from '#lib/components/Head.svelte';
  import HomeLink from '#lib/components/HomeLink.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import { retrigger } from '#lib/restart.js';
  import Digits from './Digits.svelte';
  import { createFx } from './fx.js';
  import css from './styles.css?inline';
  import { tr } from './i18n.js';

  // Saturday 14 Nov 2026, 23:00 in Madrid (CET, UTC+1 — DST already over).
  let target = Date.parse('2026-11-14T23:00:00+01:00');
  const pad = (n) => String(n).padStart(2, '0');

  let left = $state(null);           // seconds to go; null until the clock starts
  let started = $state(false);       // the letters have landed: from here on, every second hits
  let final = $state(false);         // last ten seconds
  let beats = $state(0), shakes = $state(0);
  let shocks = $state.raw([]);       // shock waves on their way: { id, x, y }
  const done = $derived(left === 0);
  const units = $derived(left === null ? [] : [['days', tr('Días'), Math.floor(left / 86400)], ['hours', tr('Horas'), Math.floor(left / 3600) % 24], ['mins', tr('Minutos'), Math.floor(left / 60) % 60], ['secs', tr('Segundos'), left % 60]].map(([key, label, n]) => ({ key, label, text: pad(n) })));
  const title = $derived(left === null ? 'INFOFIESTA' : done ? tr('¡INFOFIESTA!') : (left >= 86400 ? units[0].text.replace(/^0/, '') + 'd ' : '') + units.slice(1).map((u) => u.text).join(':') + ' · INFOFIESTA');

  let canvas, clock, heading, flash, fx, reduced;
  const timers = new Set();
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };

  const shake = () => { if (!reduced) shakes++; };
  const light = (strength) => flash.animate([{ opacity: strength }, { opacity: 0 }], { duration: 700, easing: 'ease-out' });
  function shock(x, y) {
    const wave = { x, y };
    shocks = [...shocks, wave];
    later(() => { shocks = shocks.filter((s) => s !== wave); }, 1200);
  }

  function tick() {
    const s = Math.max(0, Math.ceil((target - Date.now()) / 1000)), first = left === null;
    if (s === left) return;
    left = s;
    if (s === 0) { celebrate(!first); return; }
    if (first || !started) return;
    // Every second, a heartbeat.
    beats++;
    const r = clock.querySelector('.secs').getBoundingClientRect();
    fx.burst(r.left + r.width / 2, r.top + r.height * 0.4, reduced ? 0 : 14, 3);
    // Every minute, a shock wave.
    if (s % 60 === 59) { shock(innerWidth / 2, clock.getBoundingClientRect().top + 40); shake(); }
    if (s <= 10) {
      final = true;
      light(0.35);
      fx.burst(innerWidth / 2, innerHeight / 2, reduced ? 0 : 60 + (10 - s) * 12, 7);
      shake();
    }
  }
  function celebrate(live) {
    final = false;
    if (live) {
      light(1);
      shock(innerWidth / 2, innerHeight / 2);
      shake();
      for (let i = 0; i < 6; i++) later(() => fx.burst(innerWidth * (0.15 + Math.random() * 0.7), innerHeight * (0.2 + Math.random() * 0.4), 140, 9), i * 140);
    }
    fx.celebrate();
  }
  // Once the letters land, hit it.
  function intro() {
    started = true;
    if (done) return;
    light(0.5);
    const r = heading.getBoundingClientRect();
    shock(r.left + r.width / 2, r.top + r.height / 2);
    shake();
    if (!reduced) for (let i = 0; i < 5; i++) fx.burst(r.left + r.width * (i + 0.5) / 5, r.top + r.height / 2, 50, 8);
  }

  onMount(() => {
    // Preview helper: ?t=15 starts the countdown 15 seconds from now.
    const preview = new URLSearchParams(location.search).get('t');
    if (preview !== null && !isNaN(+preview)) target = Date.now() + +preview * 1000;
    reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    fx = createFx(canvas, reduced);
    tick();
    later(intro, reduced ? 0 : 1050);
    (function loop() {
      tick();
      if (!done) later(loop, 1000 - ((Date.now() - target) % 1000 + 1000) % 1000 + 8);
    })();
    return () => { timers.forEach(clearTimeout); fx.destroy(); document.body.classList.remove('final', 'done'); };
  });
  $effect(() => { document.body.classList.toggle('final', final); document.body.classList.toggle('done', done); });
</script>

<Head
  title={title}
  description={tr('Cuenta atrás para la INFOFIESTA: sábado 14 de noviembre, 23:00 (hora peninsular).')}
  robots="noindex"
  cover
  themeColor="#111111"
  fonts="Anton|Inter:wght@500;700"
  og={{"title":"INFOFIESTA","description":tr('Sábado 14 de noviembre, 23:00. Empieza la cuenta atrás.'),"url":"https://jorgellaneza.es/infofiesta/"}}
  twitter={{}}
/>
<Styles {css} />
<svelte:document onvisibilitychange={tick} />

<HomeLink title={tr('Volver a jorgellaneza.es')} />
<canvas id="fx" aria-hidden="true" bind:this={canvas}></canvas>
<div class="floor" aria-hidden="true"></div>
<div class="beams" aria-hidden="true">
  <div class="beam b"></div><div class="beam g"></div><div class="beam g"></div><div class="beam b"></div>
</div>
<div class="vignette" aria-hidden="true"></div>

<main class="stage" {@attach retrigger('shake', () => shakes)}>
  <p class="eyebrow">{tr('Sábado')} <b>14</b> {tr('de noviembre ·')} <b>{done ? tr('ya es la hora') : '23:00'}</b></p>

  <div class="title-wrap" {@attach retrigger('beat', () => beats)}>
    <div class="halo" aria-hidden="true"></div>
    <h1 data-text="INFOFIESTA" aria-label="INFOFIESTA" bind:this={heading}>{#if left !== null}{#each 'INFOFIESTA' as ch, i}<span class="l" style:--i={i} aria-hidden="true">{ch}</span>{/each}{/if}</h1>
  </div>

  <p class="sr">{done ? tr('¡Ya ha empezado la INFOFIESTA!') : tr('Cuenta atrás hasta el sábado 14 de noviembre de 2026 a las 23:00, hora peninsular española.')}</p>

  <div class="clock" aria-hidden="true" bind:this={clock} {@attach retrigger('beat', () => beats)}>
    {#each units as { key, label, text }, i (key)}
      {#if i}<div class="sep">:</div>{/if}
      <div class="unit {key}"><div class="num"><Digits {text} live={started && !reduced} /></div><div class="lbl">{label}</div></div>
    {/each}
  </div>
  <p class="party">{tr('¡Que empiece la fiesta!')}</p>

  <p class="foot">{tr('Hora peninsular española')}</p>
</main>

<div id="final" aria-hidden="true">{#if final}{#key left}<span class="go">{left}</span>{/key}{/if}</div>
<div class="flash" aria-hidden="true" bind:this={flash}></div>
{#each shocks as s (s)}<div class="shock" style:left="{s.x}px" style:top="{s.y}px"></div>{/each}
