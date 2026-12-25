<script>
  import { mean } from '#lib/math.js';
  import Chart from './Chart.svelte';
  import { band } from './score.js';
  import { fixed1, signed } from './theory.js';
  import { tr } from './i18n.js';

  let { app } = $props();
  const { items, sc, findings, today } = app.result;
  const hits = items.filter((i) => i.h), first = items.filter((i) => i.f), missed = items.length - hits.length;
  const avg = (list, f) => mean(list.map(f));
  const focus = findings.find((f) => f.tone !== 'info'), rest = findings.filter((f) => f !== focus);
  const title = sc.all >= 85 ? tr('Muy afinado.') : sc.all >= 65 ? tr('Bien, con detalles.') : sc.all >= 40 ? tr('Base hecha: ahora a pulirla.') : tr('Primer paso: ve a por una sola cosa.');
  const side = [
    [tr('Estabilidad'), Math.round(sc.estab), sc.estab, hits.length ? tr('±{a} cents al sostener', { a: Math.round(avg(hits, (i) => i.sd)) }) : ''],
    [tr('Entrada'), Math.round(sc.entrada), sc.entrada, first.length ? tr('{a} s hasta la nota', { a: fixed1(avg(first, (i) => i.st)) }) : ''],
    [tr('A la primera'), `${first.length}/${items.length}`, sc.first * 100, missed ? tr('{missed} sin acertar', { missed }) : ''],
    [tr('Global'), Math.round(sc.all), sc.all, ''],
  ];
</script>

<section class="screen" data-active="true" aria-labelledby="x-title">
  <p class="eyebrow">{tr('Ronda terminada')}</p>
  <h2 class="x-title" id="x-title">{title}</h2>

  <div class="scores">
    <div class="score-main">
      <span class="score-label">{tr('Afinación')}</span>
      <span class="score-big"><span class={band(sc.afin)}>{Math.round(sc.afin)}</span></span>
      <span class="score-sub">{hits.length ? tr('{a} cents de error medio · tendencia {b}', { a: Math.round(avg(hits, (i) => Math.abs(i.c))), b: signed(sc.bias) }) : tr('ninguna nota acertada')}</span>
    </div>
    <dl class="score-side">
      {#each side as [name, value, mark, sub]}<div><dt>{name}</dt><dd class={band(mark)}>{value}</dd><span>{sub}</span></div>{/each}
    </dl>
  </div>

  <div class={['focus', { good: focus.tone === 'good' }]}>
    <p class="focus-eyebrow">{focus.tone === 'good' ? tr('Siguiente paso') : tr('Trabaja esto ahora')}</p>
    <p class="focus-text">{focus.text}</p>
    {#if focus.tip}<p class="focus-tip">{focus.tip}</p>{/if}
  </div>
  {#if rest.length}
    <details class="more">
      <summary>{tr('Todo el detalle')}</summary>
      <ul class="findings">{#each rest as f}<li class={f.tone}>{f.text}{#if f.tip}<span class="f-tip">{f.tip}</span>{/if}</li>{/each}</ul>
    </details>
  {/if}

  <section class="chart-block">
    <h3>{tr('Nota a nota')}</h3>
    <p class="chart-note">{tr('Cada punto es una nota, medida en su centro: arriba, alta; abajo, baja. La franja oscura es ±10 cents (no se oye), la clara ±25. Un punto con borde es una nota que no salió a la primera.')}</p>
    <div class="chart-scroll"><Chart {items} noteName={app.store.noteName} /></div>
  </section>

  {#if today >= 20}<p class="rest-note">{tr('Llevas {a} min cantando hoy. {b}', { a: Math.round(today), b: today >= 30 ? tr('Para aquí: la voz rinde más mañana que forzada hoy.') : tr('Descansa la voz un rato antes de otra ronda.') })}</p>{/if}
  <div class="result-actions">
    <button type="button" class="start" onclick={() => app.sing()}>{tr('Otra ronda{a}', { a: ' ' })}{#if today < 30}<kbd>Enter</kbd>{/if}</button>
    <button type="button" class="link-btn" onclick={() => app.menu()}>{tr('Ajustes')} <kbd>Esc</kbd></button>
  </div>
</section>
