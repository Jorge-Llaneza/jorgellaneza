<script>
  // The music stand: the whole plan down the side with the time left, and next to it the app of this
  // stage, or what there is to do if it has none.
  import { clamp } from '#lib/math.js';
  import { localeOf } from '#lib/lang.js';
  import ArmedButton from '#lib/components/ArmedButton.svelte';
  import { APPS, fmtClock, fmtM, fmtPlayed } from './plan.js';
  import { CLOSING } from './session.svelte.js';
  import { tr } from './i18n.js';

  let { app } = $props();
  const { run, stage, left, metro } = $derived(app);
  const next = $derived(run.stages[run.idx + 1]);
  const paused = $derived(run.seg == null);
  const total = $derived(stage.min * 60000);
  const elapsed = $derived(total - left);
  const share = $derived(clamp(elapsed / total, 0, 1) * 100);
  const hasApp = $derived(!!APPS[stage.link]);
  let open = $state(false);          // on a phone the plan is folded under the clock
  let list;

  const status = $derived.by(() => {
    if (paused) return elapsed > 0 ? tr('En pausa') : tr('Pulsa empezar cuando estés sentado');
    const ends = new Date(app.time + app.sessionLeft).toLocaleTimeString(localeOf('es'), { hour: '2-digit', minute: '2-digit' });
    return tr('Quedan {a} de sesión. Acabas a las {b}.', { a: fmtClock(Math.ceil(app.sessionLeft / 1000) * 1000), b: ends });
  });
  const notice = $derived.by(() => {
    if (paused) return '';
    if (app.held) return next ? tr('Tiempo cumplido: acaba la toma y pasamos a {a}', { a: next.name }) : tr('Tiempo cumplido: acaba la toma');
    if (left < 0) return tr('Tiempo cumplido: acaba la frase y pasa a la siguiente');
    if (left <= CLOSING && total > 2 * CLOSING) return next ? tr('Ve cerrando. Después: {a}', { a: next.name }) : tr('Ve cerrando: es la última');
    return '';
  });
  $effect(() => { list.children[run.idx]?.scrollIntoView({ block: 'nearest' }); });

  // The host has to be there before the app loads.
  const frame = (i, link) => (el) => { el.host = app.hostFor(i); el.src = link; };
  const go = (by) => { open = false; if (by > 0) app.next(); else app.prev(); };
</script>

<main class="screen run" id="screen-run" data-active="true" aria-label={stage.name}>
  <aside class={['rail', { open }]} aria-label={tr('El plan de hoy')}>
    <div class={['rail-head', { paused, over: left < 0, last: left <= 60000 }]}>
      <span class="clock-time" role="timer" aria-live="off">{app.clock}</span>
      <p class="rail-status"><b>{stage.name}</b>{status}</p>
      <button type="button" class="ghost rail-toggle" aria-expanded={open} aria-controls="rail-plan" onclick={() => { open = !open; }}>{tr('Plan')}</button>
    </div>
    <p class="notice" role="status">{notice}</p>
    {#if !paused && !app.audible}<p class="sound-off"><button type="button" class="link-btn" onclick={() => app.wakeSound()}>{tr('El sonido está parado: pulsa aquí para que suenen los avisos')}</button></p>{/if}

    <ol class="rail-plan" id="rail-plan" bind:this={list}>
      {#each run.stages as s, i}
        {@const now = i === run.idx}
        {@const played = fmtPlayed(run.played?.[i])}
        <li class={{ done: i < run.idx, now, rest: s.rest }} aria-current={now ? 'step' : null} style:--p={now ? share.toFixed(1) + '%' : null}>
          <span class="rail-name">{s.name}{#if now && hasApp && s.what}<small>{s.what}</small>{:else if played}<small>{played}</small>{:else if i > run.idx && APPS[s.link] && APPS[s.link] !== s.name}<small>{APPS[s.link]}</small>{/if}</span>
          <span class="rail-min">{fmtM(s.min)} min</span>
        </li>
      {/each}
    </ol>

    <div class="rail-acts">
      <button type="button" class="start" onclick={() => app.togglePause()}>{!paused ? tr('Pausa') : elapsed > 0 ? tr('Seguir') : tr('Empezar')}{#if !hasApp} <kbd>{tr('Espacio')}</kbd>{/if}</button>
      <button type="button" class="ghost" onclick={() => app.more()}>{tr('2 min más')}</button>
      <button type="button" class="ghost" onclick={() => go(1)}>{next ? tr('Siguiente etapa') : tr('Terminar')}{#if !hasApp} <kbd>&rarr;</kbd>{/if}</button>
      {#if run.idx > 0}<button type="button" class="link-btn" onclick={() => go(-1)}>{tr('Repetir la anterior')}</button>{/if}
      <ArmedButton label={tr('Terminar la sesión')} confirm={tr('¿Terminar ya? Pulsa otra vez')} onconfirm={() => app.finish()} />
    </div>
    <p class="tension">{tr('Si notas tensión en el brazo, para y suelta.')}</p>
  </aside>

  <div class="desk">
    <!-- A place for each stage: a frame that is moved in the page loads again. -->
    {#each run.stages as s, i}
      {#if app.frames.includes(i)}
        {#key app.spent[i]}
          <iframe class="stage-app" title={APPS[s.link]} hidden={i !== run.idx} allow="microphone; midi; autoplay; screen-wake-lock" {@attach frame(i, s.link)}></iframe>
        {/key}
      {/if}
    {/each}
    {#if !hasApp}
      <div class="desk-own">
        <p class="r-step">{tr('Etapa {a} de {length}{b}', { a: run.idx + 1, length: run.stages.length, b: run.ear ? tr(' · día de oído') : '' })}</p>
        <h2 class="r-name">{stage.name}</h2>
        <p class="r-what">{stage.what || ''}</p>
        {#if !stage.rest}
          <div class="metro">
            <button type="button" class="metro-btn" aria-pressed={metro.on} onclick={() => app.toggleMetro()}>{tr('Metrónomo')} <kbd>M</kbd></button>
            <button type="button" class="metro-step" aria-label={tr('Más lento')} onclick={() => app.stepBpm(-1)}>&minus;</button>
            <span class="metro-bpm"><span class="note-sym">&#x2669;</span>=<b>{metro.bpm}</b></span>
            <button type="button" class="metro-step" aria-label={tr('Más rápido')} onclick={() => app.stepBpm(1)}>+</button>
          </div>
        {/if}
      </div>
    {/if}
  </div>
</main>
