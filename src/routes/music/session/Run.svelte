<script>
  import { clamp } from '#lib/math.js';
  import ArmedButton from '#lib/components/ArmedButton.svelte';
  import { fmtM, fmtMin, linkText } from './plan.js';
  import { tr } from './i18n.js';

  let { app } = $props();
  const { run, stage, left, metro } = $derived(app);
  const next = $derived(run.stages[run.idx + 1]);
  const paused = $derived(run.seg == null);
  const total = $derived(stage.min * 60000);
  const elapsed = $derived(total - left);
  const share = $derived(clamp(elapsed / total, 0, 1) * 100);
  const status = $derived.by(() => {
    if (paused) return elapsed > 0 ? tr('En pausa') : tr('Pulsa empezar cuando estés sentado');
    if (left < 0) return tr('Tiempo cumplido: acaba la frase y pasa a la siguiente');
    if (left <= 60000) return tr('Último minuto');
    const session = run.stages.slice(run.idx).reduce((a, s) => a + s.min * 60000, 0) - Math.min(elapsed, total);
    return tr('Quedan {a} de sesión', { a: fmtMin(session) });
  });
</script>

<section class="screen" id="screen-run" data-active="true" aria-labelledby="r-name">
  <!-- One segment per stage, as wide as its minutes. -->
  <div class="timeline" aria-hidden="true">
    {#each run.stages as s, i}<i class={{ done: i < run.idx, now: i === run.idx }} style:flex={String(s.min)} style:--p={i === run.idx ? share.toFixed(1) + '%' : null} title="{s.name} · {fmtM(s.min)} min"></i>{/each}
  </div>
  <p class="r-step">{tr('Etapa {a} de {length}{b}', { a: run.idx + 1, length: run.stages.length, b: run.ear ? tr(' · día de oído') : '' })}</p>
  <h2 class="r-name" id="r-name">{stage.name}</h2>
  <p class="r-what">{stage.what || ''}</p>
  {#if stage.link}<p class="r-link"><a href={stage.link} target="_blank" rel="noopener">{tr('{a} (en otra pestaña: aquí el tiempo sigue)', { a: linkText(stage.link) })}</a></p>{/if}

  <div class={['clock', { paused, over: left < 0 }]} role="timer" aria-live="off">
    <span class="clock-time">{app.clock}</span>
    <span class="clock-sub">{status}</span>
  </div>
  <div class="bar" aria-hidden="true"><i style:width="{share.toFixed(2)}%"></i></div>

  {#if !paused && !app.audible}<p class="sound-off"><button type="button" class="link-btn" onclick={() => app.wakeSound()}>{tr('El sonido está parado: pulsa aquí para que suenen los avisos')}</button></p>{/if}

  <div class="run-actions">
    <button type="button" class="start" onclick={() => app.togglePause()}>{!paused ? tr('Pausa') : elapsed > 0 ? tr('Seguir') : tr('Empezar')} <kbd>{tr('Espacio')}</kbd></button>
    <button type="button" class="ghost" onclick={() => app.next()}>{next ? tr('Siguiente etapa') : tr('Terminar')} <kbd>&rarr;</kbd></button>
    {#if run.idx > 0}<button type="button" class="link-btn" onclick={() => app.prev()}>{tr('Repetir la anterior')} <kbd>&larr;</kbd></button>{/if}
    <ArmedButton label={tr('Terminar la sesión')} confirm={tr('¿Terminar ya? Pulsa otra vez')} onconfirm={() => app.finish()} />
  </div>

  <div class="metro">
    <button type="button" class="metro-btn" aria-pressed={metro.on} onclick={() => app.toggleMetro()}>{tr('Metrónomo')} <kbd>M</kbd></button>
    <button type="button" class="metro-step" aria-label={tr('Más lento')} onclick={() => app.stepBpm(-1)}>&minus;</button>
    <span class="metro-bpm"><span class="note-sym">&#x2669;</span>=<b>{metro.bpm}</b></span>
    <button type="button" class="metro-step" aria-label={tr('Más rápido')} onclick={() => app.stepBpm(1)}>+</button>
  </div>

  <p class="r-next">{#if next}{tr('Después:')} <b>{next.name}</b> · {fmtM(next.min)} min{:else}{tr('Es la última etapa.')}{/if}</p>
  <p class="tension">{tr('Si notas tensión en el brazo, para y suelta.')}</p>
</section>
