<script>
  import { LANES, STEPS, bigOf, infoOf, isTurned, isWords, labelOf, stepsFor, turn } from './course.js';
  import { parse } from './engine.js';
  import Explain from './Explain.svelte';
  import Lanes from './Lanes.svelte';
  import Radio from './Radio.svelte';
  import Ring from './Ring.svelte';
  import { tr } from './i18n.js';

  let { app } = $props();
  const { progress, view: { id } } = app;
  const p = parse(id), turned = isTurned(id), base = turned ? turn(id) : id, info = infoOf(id), voices = LANES.filter((l) => p.lanes[l]);
  const LEAD = { R: tr('La derecha'), L: tr('La izquierda'), F: tr('El pie') };
  const VOICE = { R: tr('Derecha'), L: tr('Izquierda'), F: tr('Pie'), S: tr('Subdivisión') };
  const now = progress.pending(id) || progress.reviewStep(id);
  const known = Object.keys(progress.items).some((x) => progress.learned(x));

  const bpm = $derived(progress.bpmOf(id));
  const x = $derived(app.at ? app.at.x % 1 : null);
  const hit = $derived(app.at ? p.comp.findLast((pos) => pos <= app.at.x * p.grid + 0.01) : null);
  // Heard twice: time to play.
  let ready = $state(false);
  $effect(() => { if (app.at?.n >= 1) ready = true; });

  function onkeydown(e) {
    if (e.key !== ' ' || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, button, a')) return;
    e.preventDefault();
    app.listen(p);
  }
</script>

<svelte:document {onkeydown} />

<section class="screen" data-active="true">
  <header class="item-head">
    <h2 tabindex="-1" {@attach app.heading}><span class={['ratio', { words: isWords(base) }]} id="item-ratio">{bigOf(base)}</span> <span class="item-name">{info ? (id[0] === 'g' ? labelOf(base) : info.name) : ''}</span></h2>
    <p>{turned ? tr('Manos cambiadas: la izquierda toca lo de la derecha y la derecha lleva el pulso. Tiene sus propias notas y su propio tempo.') : info?.where ?? ''}</p>
    <button class="btn turn" type="button" onclick={() => app.turn()}>{turned ? tr('Volver a las manos de antes') : tr('Cambiar las manos')}</button>
  </header>
  <div class="item-grid">
    <div class="listen">
      <Ring {p} turn={app.at?.x ?? null} />
      <div class="transport">
        <div class="two"><button class={['btn', { primary: !ready }]} type="button" onclick={() => app.listen(p)}>{app.player ? tr('Parar') : tr('Escuchar')}</button><button class={['btn', { primary: ready }]} type="button" onclick={() => app.goPlay(id, now)}>{tr('Tocar: {a}', { a: STEPS[now].name.toLowerCase() })}</button></div>
        {#if !known && !turned}<p class="hint"><b>{tr('Vuelta')}</b>{tr(': lo que tarda el dibujo en repetirse.')} <b>{tr('Pulso')}</b>{tr(': los golpes regulares de la izquierda, los que marcarías con el pie.')} <b>{tr('Meta')}</b>{tr(': el tempo que quieres alcanzar.')}</p>{/if}
        <div class="tempo">
          <button type="button" class="step" aria-label={tr('Más lento')} onclick={() => app.setBpm(bpm - 4)}>&minus;</button>
          <label><input type="range" aria-label={tr('Tempo, en pulsos por minuto')} min="20" max={Math.max(p.goal + 40, bpm)} value={bpm} oninput={(e) => app.setBpm(+e.currentTarget.value)}><span>{tr('{bpm} pulsos/min · meta {goal}', { bpm, goal: p.goal })}</span></label>
          <button type="button" class="step" aria-label={tr('Más rápido')} onclick={() => app.setBpm(bpm + 4)}>+</button>
        </div>
        <div class="toggles" role="group" aria-label={tr('Qué suena')}>{#each [...voices, 'S'] as l}<button type="button" class="toggle {l}" aria-pressed={app.mute[l]} onclick={() => { app.mute[l] = !app.mute[l]; }}><span>{VOICE[l]}</span></button>{/each}</div>
        <fieldset class="chips lead-set"><legend>{tr('Siente como pulso')}</legend><div>{#each voices as l}<Radio name="lead" value={l} label={LEAD[l]} current={app.lead} onpick={(v) => { app.lead = v; }} />{/each}</div></fieldset>
      </div>
    </div>
    <div class="study">
      <h3>{tr('Cómo encajan')}</h3>
      <div class="lanes-wrap"><Lanes p={{ ...p, pulse: app.lead }} head={x} lit={x} /></div>
      <div><Explain {p} now={hit} /></div>
      <h3>{tr('Ejercicios')}</h3>
      <ol class="steps">
        {#each stepsFor(p) as s}
          {@const best = progress.item(id).st[s]}{@const done = progress.passed(id, s)}
          <li><button type="button" class={{ done, now: s === now }} aria-current={s === now ? 'step' : null} onclick={() => app.goPlay(id, s)}><i class="mark"></i><span><b>{STEPS[s].name}</b><small>{STEPS[s].desc}</small></span><span class="best">{#if best}<span class="sr">{tr('{a}, mejor nota{b}', { a: done ? tr('Superado') : tr('Sin superar'), b: ' ' })}</span>{best}{/if}</span></button></li>
        {/each}
      </ol>
    </div>
  </div>
</section>
