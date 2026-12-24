<script>
  import { mean } from '#lib/math.js';
  import Chart from './Chart.svelte';
  import { band } from './score.js';
  import { fixed1, signed } from './theory.js';

  let { app } = $props();
  const { items, sc, findings, today } = app.result;
  const hits = items.filter((i) => i.h), first = items.filter((i) => i.f), missed = items.length - hits.length;
  const avg = (list, f) => mean(list.map(f));
  const focus = findings.find((f) => f.tone !== 'info'), rest = findings.filter((f) => f !== focus);
  const title = sc.all >= 85 ? 'Muy afinado.' : sc.all >= 65 ? 'Bien, con detalles.' : sc.all >= 40 ? 'Base hecha: ahora a pulirla.' : 'Primer paso: ve a por una sola cosa.';
  const side = [
    ['Estabilidad', Math.round(sc.estab), sc.estab, hits.length ? `±${Math.round(avg(hits, (i) => i.sd))} cents al sostener` : ''],
    ['Entrada', Math.round(sc.entrada), sc.entrada, first.length ? `${fixed1(avg(first, (i) => i.st))} s hasta la nota` : ''],
    ['A la primera', `${first.length}/${items.length}`, sc.first * 100, missed ? `${missed} sin acertar` : ''],
    ['Global', Math.round(sc.all), sc.all, ''],
  ];
</script>

<section class="screen" data-active="true" aria-labelledby="x-title">
  <p class="eyebrow">Ronda terminada</p>
  <h2 class="x-title" id="x-title">{title}</h2>

  <div class="scores">
    <div class="score-main">
      <span class="score-label">Afinación</span>
      <span class="score-big"><span class={band(sc.afin)}>{Math.round(sc.afin)}</span></span>
      <span class="score-sub">{hits.length ? `${Math.round(avg(hits, (i) => Math.abs(i.c)))} cents de error medio · tendencia ${signed(sc.bias)}` : 'ninguna nota acertada'}</span>
    </div>
    <dl class="score-side">
      {#each side as [name, value, mark, sub]}<div><dt>{name}</dt><dd class={band(mark)}>{value}</dd><span>{sub}</span></div>{/each}
    </dl>
  </div>

  <div class={['focus', { good: focus.tone === 'good' }]}>
    <p class="focus-eyebrow">{focus.tone === 'good' ? 'Siguiente paso' : 'Trabaja esto ahora'}</p>
    <p class="focus-text">{focus.text}</p>
    {#if focus.tip}<p class="focus-tip">{focus.tip}</p>{/if}
  </div>
  {#if rest.length}
    <details class="more">
      <summary>Todo el detalle</summary>
      <ul class="findings">{#each rest as f}<li class={f.tone}>{f.text}{#if f.tip}<span class="f-tip">{f.tip}</span>{/if}</li>{/each}</ul>
    </details>
  {/if}

  <section class="chart-block">
    <h3>Nota a nota</h3>
    <p class="chart-note">Cada punto es una nota, medida en su centro: arriba, alta; abajo, baja. La franja oscura es ±10 cents (no se oye), la clara ±25. Un punto con borde es una nota que no salió a la primera.</p>
    <div class="chart-scroll"><Chart {items} noteName={app.store.noteName} /></div>
  </section>

  {#if today >= 20}<p class="rest-note">Llevas {Math.round(today)} min cantando hoy. {today >= 30 ? 'Para aquí: la voz rinde más mañana que forzada hoy.' : 'Descansa la voz un rato antes de otra ronda.'}</p>{/if}
  <div class="result-actions">
    <button type="button" class="start" onclick={() => app.sing()}>Otra ronda{' '}{#if today < 30}<kbd>Enter</kbd>{/if}</button>
    <button type="button" class="link-btn" onclick={() => app.menu()}>Ajustes <kbd>Esc</kbd></button>
  </div>
</section>
