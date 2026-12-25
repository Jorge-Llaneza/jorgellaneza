<script>
  import { clamp, sum } from '#lib/math.js';
  import { nameOf } from './course.js';
  import { parse } from './engine.js';
  import Lanes from './Lanes.svelte';
  import { tr } from './i18n.js';

  let { app } = $props();
  const { progress } = app;
  const IDS = ['3:2', '4:3', '5:2', '5:3', '5:4', '7:2', '7:3', '7:4', '8:3', '8:5'];
  const TOTAL = 10;

  let n = $state(0);                 // question number; 0 = not started
  let right = $state(0);
  let q = $state.raw(null);          // { id, p, options, bpm }; null = nothing asked
  let answer = $state(null);
  const before = $derived([0, 1].map((i) => sum(Object.values(progress.ear).map((v) => v[i]))));

  const mix = (a) => a.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
  function start() { n = right = 0; next(); }
  function next() {
    answer = null;
    if (n >= TOTAL) { app.stop(); q = null; return; }
    // Starts with the common ones; the longer ones come in once you have heard enough.
    const pool = IDS.slice(0, clamp(4 + Math.floor(before[0] / 8), 4, IDS.length));
    const weight = (id) => { const v = progress.ear[id] || [0, 0]; return id === last ? 0 : 1 + 3 * (1 - (v[0] + 1) / (v[1] + 2)); };
    const last = n ? q.id : null;
    let x = Math.random() * sum(pool.map(weight));
    const id = pool.find((o) => (x -= weight(o)) < 0) || pool[0];
    const options = [...mix(pool.filter((o) => o !== id)).slice(0, 3), id].sort((a, b) => IDS.indexOf(a) - IDS.indexOf(b));
    const p = parse(id);
    n++;
    q = { id, p, options, bpm: p.bpm0 * (0.95 + Math.random() * 0.35) };
    play();
  }
  function play() { const { p, bpm } = q; app.play({ poly: p, bpm: () => bpm, vol: () => 0.9 }); }
  function choose(o) {
    if (answer) return;
    answer = o;
    if (o === q.id) right++;
    progress.answerEar(q.id, o === q.id);
  }
  const focus = (el) => el.focus({ preventScroll: true });
</script>

<section class="screen" data-active="true">
  <p class="crumb"><a href="#/">{tr('Ruta')}</a></p>
  <h2 tabindex="-1" {@attach app.heading}>{tr('De oído')}</h2>
  <p class="lead">{tr('Suena un polirritmo en bucle. Escucha una voz, cuéntala, y después la otra.')}</p>
  {#if q}
    {#key q}
      <p class="hint">{tr('Pregunta {n} de {TOTAL}', { n, TOTAL })}</p>
      <div class="ear-opts">{#each q.options as o}<button type="button" class={{ right: answer && o === q.id, wrong: answer === o && o !== q.id }} onclick={() => choose(o)}>{o}</button>{/each}</div>
      <button class="btn" type="button" onclick={play} {@attach focus}>{tr('Volver a oírlo')}</button>
      <div role="status">
        {#if answer}
          <p class="verdict">{answer === q.id ? tr('Sí, ') : tr('Era ')}{nameOf(q.id).toLowerCase()}.</p>
          <div class="lanes-wrap"><Lanes p={q.p} /></div>
          <div class="res-actions"><button class="btn primary" type="button" onclick={next} {@attach (el) => el.focus()}>{tr('Siguiente')}</button></div>
        {/if}
      </div>
    {/key}
  {:else if n}
    <p class="score">{right}</p><p class="verdict">{tr('de {TOTAL}', { TOTAL })}</p><button class="btn primary" type="button" onclick={start}>{tr('Otras diez')}</button>
  {:else}
    <button class="btn primary" type="button" onclick={start}>{tr('Empezar')}</button>
    {#if before[1]}<p class="hint">{tr('Hasta ahora, {a} aciertos de {b}.', { a: before[0], b: before[1] })}</p>{/if}
  {/if}
</section>
