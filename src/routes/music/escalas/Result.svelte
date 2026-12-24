<script>
  import { ARTS } from './analysis.js';
  import ArticulationChart from './ArticulationChart.svelte';
  import NoteTable from './NoteTable.svelte';
  import { AREA } from './review.js';
  import { band, dec, describeSpec, fmt, scaleTitle, signed, subText } from './spec.js';
  import TimingChart from './TimingChart.svelte';
  import VelocityChart from './VelocityChart.svelte';

  let { app } = $props();
  const { spec, res, ladder, focus, rest } = app.result;
  const { vel, time, leg } = res;
  const art = res.art || 'legato', artName = art === 'legato' ? 'Legato' : ARTS[art][0].toUpperCase() + ARTS[art].slice(1);
  const w = res.weights || { vel: 0.5, time: 0.3, leg: 0.2 };
  const pc = (x) => Math.round(x * 100);
  const count = (n, one, many) => n && `${n} ${n === 1 ? one : many}`;
  const more = rest.filter((f) => f.tone === 'warn').length;
  const MARK = { good: '✓', info: '·', warn: '!' };
  const legSub = !leg ? (vel ? 'faltan note-off' : '')
    : art === 'legato' ? `solape ${signed(leg.mean)} % ±${fmt(leg.sd)} % del intervalo` : `cada nota dura el ${fmt(leg.held)} % ±${fmt(leg.sd)} % de su valor`;
</script>

{#snippet score(label, value, sub, tone = band(value))}
  <div><dt>{label}</dt><dd class={tone}>{value ?? '–'}</dd><span>{sub}</span></div>
{/snippet}

<section class="screen" data-active="true" aria-labelledby="r-title">
  <p class="eyebrow">{describeSpec(spec)} · ♩={spec.bpm} {subText(spec.sub)}{spec.dyn ? ' · ' + spec.dyn : ''}</p>
  <h2 class="r-title" id="r-title">{scaleTitle(spec, app.settings.names)}</h2>

  <div class="scores">
    <div class="score-main">
      <span class="score-label">Intensidad</span>
      <span class="score-big {band(vel?.score)}">{vel?.score ?? '–'}</span>
      <span class="score-sub">{vel ? `±${dec(vel.sd)} velocity (≈${dec(vel.sdDb)} dB) · media ${fmt(vel.mean)}` : 'pocas notas bien para medirla'}</span>
    </div>
    <dl class="score-side">
      {@render score('Ritmo', time?.score, time ? `±${fmt(time.sd)} ms entre notas (${fmt(time.ioiPct)} %) · ♩≈${fmt(time.bpm)}` : '')}
      {@render score(artName, leg?.score, legSub)}
      {@render score('Notas bien', `${res.ok}/${res.N}`,
        [count(res.wrong, 'falsa', 'falsas'), count(res.missed, 'falta', 'faltan'), res.extra && `${res.extra} de más`].filter(Boolean).join(' · '),
        res.accuracy >= 0.95 ? 'hi' : res.accuracy >= 0.8 ? 'mid' : 'lo')}
      {@render score('Global', res.tooFew ? null : res.score,
        `${pc(w.vel)} % intensidad, ${pc(w.time)} % ritmo, ${pc(w.leg)} % ${art === 'legato' ? 'legato' : 'articulación'}, × (notas bien)³${w.time > 0.3 ? ' · a esta velocidad el ritmo pesa más' : ''}`)}
    </dl>
  </div>

  {#if ladder}<p class="ladder-line {ladder.tone}"><b>Escalera</b> <span>{ladder.text}</span></p>{/if}
  <div class="focus {focus ? 'warn' : 'good'}">
    <p class="focus-eyebrow">Trabaja esto ahora{focus ? ` · ${AREA[focus.area]}` : ''}</p>
    <p class="focus-text">{focus?.text ?? 'Nada que corregir en esta toma. Para seguir: sube el tempo, prueba otra dinámica o la forma con crescendo.'}</p>
    {#if focus?.tip}<p class="focus-tip">{focus.tip}</p>{/if}
  </div>
  {#if rest.length}
    <details class="more" bind:open={app.detailOpen}>
      <summary>Todo el detalle: {rest.length} {rest.length === 1 ? 'observación' : 'observaciones'}{more ? `, ${more} ${more === 1 ? 'aviso más' : 'avisos más'}` : ''}</summary>
      <ul class="findings">
        {#each rest as f}<li class={f.tone}><span class="mark" aria-hidden="true">{MARK[f.tone]}</span><b>{AREA[f.area]}</b> <span>{f.text}{#if f.tip && f.tone === 'warn'}<small class="f-tip">Ejercicio: {f.tip}</small>{/if}</span></li>{/each}
      </ul>
    </details>
  {/if}

  <VelocityChart {app} />
  {#if time}<TimingChart {app} />{/if}
  {#if leg}<ArticulationChart {app} />{/if}

  <details class="data-table" bind:open={app.tableOpen}>
    <summary>Ver los datos nota a nota</summary>
    <div class="table-scroll"><NoteTable {app} /></div>
  </details>

  <div class="result-actions">
    <button type="button" class="start" onclick={() => app.another()}>Otra escala <kbd>Enter</kbd></button>
    <button type="button" class="ghost" onclick={() => app.repeat()}>Repetir esta <kbd>R</kbd></button>
    <button type="button" class="link-btn" onclick={() => app.toMenu()}>Ajustes <kbd>Esc</kbd></button>
    <p class="pedal-hint">Con los pies: <b>sustain</b> repite esta, <b>sostenuto</b> (pedal central) da otra.</p>
  </div>
</section>
