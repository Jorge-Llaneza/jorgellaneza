<script>
  import { ARTS } from './analysis.js';
  import ArticulationChart from './ArticulationChart.svelte';
  import NoteTable from './NoteTable.svelte';
  import { AREA } from './review.js';
  import { band, dec, describeSpec, fmt, scaleTitle, signed, subText } from './spec.js';
  import TimingChart from './TimingChart.svelte';
  import VelocityChart from './VelocityChart.svelte';
  import { tr } from './i18n.js';

  let { app } = $props();
  const { spec, res, ladder, focus, rest } = app.result;
  const { vel, time, leg } = res;
  const art = res.art || 'legato', artName = art === 'legato' ? 'Legato' : ARTS[art][0].toUpperCase() + ARTS[art].slice(1);
  const w = res.weights || { vel: 0.5, time: 0.3, leg: 0.2 };
  const pc = (x) => Math.round(x * 100);
  const count = (n, one, many) => n && `${n} ${n === 1 ? one : many}`;
  const more = rest.filter((f) => f.tone === 'warn').length;
  const MARK = { good: '✓', info: '·', warn: '!' };
  const legSub = !leg ? (vel ? tr('faltan note-off') : '')
    : art === 'legato' ? tr('solape {a} % ±{b} % del intervalo', { a: signed(leg.mean), b: fmt(leg.sd) }) : tr('cada nota dura el {a} % ±{b} % de su valor', { a: fmt(leg.held), b: fmt(leg.sd) });
</script>

{#snippet score(label, value, sub, tone = band(value))}
  <div><dt>{label}</dt><dd class={tone}>{value ?? '–'}</dd><span>{sub}</span></div>
{/snippet}

<section class="screen" data-active="true" aria-labelledby="r-title">
  <p class="eyebrow">{describeSpec(spec)} · ♩={spec.bpm} {subText(spec.sub)}{spec.dyn ? ' · ' + spec.dyn : ''}</p>
  <h2 class="r-title" id="r-title">{scaleTitle(spec, app.settings.names)}</h2>

  <div class="scores">
    <div class="score-main">
      <span class="score-label">{tr('Intensidad')}</span>
      <span class="score-big {band(vel?.score)}">{vel?.score ?? '–'}</span>
      <span class="score-sub">{vel ? tr('±{a} velocity (≈{b} dB) · media {c}', { a: dec(vel.sd), b: dec(vel.sdDb), c: fmt(vel.mean) }) : tr('pocas notas bien para medirla')}</span>
    </div>
    <dl class="score-side">
      {@render score(tr('Ritmo'), time?.score, time ? tr('±{a} ms entre notas ({b} %) · ♩≈{c}', { a: fmt(time.sd), b: fmt(time.ioiPct), c: fmt(time.bpm) }) : '')}
      {@render score(artName, leg?.score, legSub)}
      {@render score(tr('Notas bien'), `${res.ok}/${res.N}`,
        [count(res.wrong, tr('falsa'), tr('falsas')), count(res.missed, tr('falta'), tr('faltan')), res.extra && tr('{extra} de más', { extra: res.extra })].filter(Boolean).join(' · '),
        res.accuracy >= 0.95 ? 'hi' : res.accuracy >= 0.8 ? 'mid' : 'lo')}
      {@render score(tr('Global'), res.tooFew ? null : res.score,
        tr('{a} % intensidad, {b} % ritmo, {c} % {d}, × (notas bien)³{e}', { a: pc(w.vel), b: pc(w.time), c: pc(w.leg), d: art === 'legato' ? 'legato' : tr('articulación'), e: w.time > 0.3 ? tr(' · a esta velocidad el ritmo pesa más') : '' }))}
    </dl>
  </div>

  {#if ladder}<p class="ladder-line {ladder.tone}"><b>{tr('Escalera')}</b> <span>{ladder.text}</span></p>{/if}
  <div class="focus {focus ? 'warn' : 'good'}">
    <p class="focus-eyebrow">{tr('Trabaja esto ahora{a}', { a: focus ? ` · ${AREA[focus.area]}` : '' })}</p>
    <p class="focus-text">{focus?.text ?? tr('Nada que corregir en esta toma. Para seguir: sube el tempo, prueba otra dinámica o la forma con crescendo.')}</p>
    {#if focus?.tip}<p class="focus-tip">{focus.tip}</p>{/if}
  </div>
  {#if rest.length}
    <details class="more" bind:open={app.detailOpen}>
      <summary>{tr('Todo el detalle: {length} {a}{b}', { length: rest.length, a: rest.length === 1 ? tr('observación') : tr('observaciones'), b: more ? `, ${more} ${more === 1 ? tr('aviso más') : tr('avisos más')}` : '' })}</summary>
      <ul class="findings">
        {#each rest as f}<li class={f.tone}><span class="mark" aria-hidden="true">{MARK[f.tone]}</span><b>{AREA[f.area]}</b> <span>{f.text}{#if f.tip && f.tone === 'warn'}<small class="f-tip">{tr('Ejercicio: {tip}', { tip: f.tip })}</small>{/if}</span></li>{/each}
      </ul>
    </details>
  {/if}

  <VelocityChart {app} />
  {#if time}<TimingChart {app} />{/if}
  {#if leg}<ArticulationChart {app} />{/if}

  <details class="data-table" bind:open={app.tableOpen}>
    <summary>{tr('Ver los datos nota a nota')}</summary>
    <div class="table-scroll"><NoteTable {app} /></div>
  </details>

  <div class="result-actions">
    <button type="button" class="start" onclick={() => app.another()}>{tr('Otra escala')} <kbd>Enter</kbd></button>
    <button type="button" class="ghost" onclick={() => app.repeat()}>{tr('Repetir esta')} <kbd>R</kbd></button>
    <button type="button" class="link-btn" onclick={() => app.toMenu()}>{tr('Ajustes')} <kbd>Esc</kbd></button>
    <p class="pedal-hint">{tr('Con los pies:')} <b>sustain</b> {tr('repite esta,')} <b>sostenuto</b> {tr('(pedal central) da otra.')}</p>
  </div>
</section>
