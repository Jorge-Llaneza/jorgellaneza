<script>
  import { innerHeight } from 'svelte/reactivity/window';
  import { ORDER, STEPS, familyOf, infoOf, isTurned, labelOf, nameOf, stepsFor, turn } from './course.js';
  import { parse } from './engine.js';
  import Fit from './Fit.svelte';
  import Staff from './Staff.svelte';
  import { Take } from './take.svelte.js';
  import { tr } from './i18n.js';

  /** The stand: the rhythm's score, its exercises and the pads, all in one place. Listening and playing happen here. */
  let { app } = $props();
  const { progress, view } = app, { id } = view;
  const p = parse(id), turned = isTurned(id), base = turned ? turn(id) : id, ratio = id[0] !== 'g' && infoOf(id) ? labelOf(base) : '';
  const steps = stepsFor(p), at = ORDER.indexOf(base);
  const touch = matchMedia('(pointer: coarse)').matches;
  const PADS = { L: [tr('Izquierda'), tr('teclas A S D F')], R: [tr('Derecha'), tr('teclas J K L')], F: [tr('Pie'), tr('barra espaciadora')], C: [tr('Todos los golpes'), tr('cualquier tecla')] };

  let take = $state.raw(view.take);
  const { step, comp, mine } = $derived(take);
  const on = $derived(take.on), bpm = $derived(progress.bpmOf(id)), pads = $derived(comp ? ['C'] : ['L', 'R', 'F'].filter((l) => p.lanes[l]));
  // Listening moves the line too; in a take, the take says where it is.
  const head = $derived(on ? take.head : app.at ? Math.min(app.at.x, 1) : null), lit = $derived(on ? take.lit : app.at ? app.at.x % 1 : null);

  function pick(s) {
    if (view.name === 'play') { app.goPlay(id, s); return; }
    take = app.take = new Take(app, id, s);
  }
  /** On a phone the exercises are a strip that scrolls sideways: bring the chosen one into it. */
  function inSight(el) {
    const b = el.children[steps.indexOf(step)];
    el.scrollLeft = b.offsetLeft - (el.clientWidth - b.offsetWidth) / 2;
  }
  /** A button clicked with the mouse gives up the focus, so that Enter starts and doesn't press it again. */
  function letGo(el) {
    const drop = (e) => { if (e.detail > 0) e.target.closest('button')?.blur(); };
    el.addEventListener('click', drop);
    return () => el.removeEventListener('click', drop);
  }
  const start = () => (view.name === 'play' ? app.begin() : app.goPlay(id, step, true));

  const LEFT = 'QWERTASDFGZXCVB12345', RIGHT = 'YUIOPHJKLNM67890';
  function laneOfKey(code) {
    if (code === 'Space') return 'F';
    const c = code.replace(/^(Key|Digit)/, '');
    if (c.length === 1 && LEFT.includes(c)) return 'L';
    if ((c.length === 1 && RIGHT.includes(c)) || /^(Semicolon|Quote|Comma|Period|Slash)$/.test(code)) return 'R';
    return null;
  }
  function onkeydown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input')) return;
    if (e.key === 'Escape') { if (on) app.leavePlay(); return; }
    const onButton = !on && !!e.target.closest?.('button, a, summary');
    if (e.key === 'Enter') { if (!on && !onButton) { e.preventDefault(); start(); } return; }
    const l = laneOfKey(e.code);
    if (!l || (l === 'F' && onButton)) return; // space presses the focused button
    e.preventDefault();
    if (e.repeat) return;
    if (l === 'F' && !on && !p.lanes.F) app.listen(p); else app.hit(l, e.timeStamp, 'key');
  }
</script>

<svelte:document {onkeydown} />

{#snippet page(to, label, sign)}
  {#if to}<button class="page" type="button" aria-label={label} title={nameOf(to)} onclick={() => app.goItem(to, true)}>{sign}</button>{/if}
{/snippet}

<section {@attach letGo} class="screen stand" data-active="true" data-on={on}>
  <div class="sheet">
    <header>
      <h2 tabindex="-1" {@attach app.heading}>{nameOf(base)}{#if ratio && ratio !== nameOf(base)}{' '}<span class="ratio">{ratio}</span>{/if}</h2>
      <div class="pages">{@render page(ORDER[at - 1], tr('Ritmo anterior'), '‹')}{@render page(at < 0 ? null : ORDER[at + 1], tr('Ritmo siguiente'), '›')}</div>
      <p class="where">{turned ? tr('Manos cambiadas: la izquierda toca lo de la derecha y la derecha lleva el pulso. Tiene sus propias notas y su propio tempo.') : infoOf(id)?.where ?? ''}</p>
    </header>
    <div class="score-box">
      <Staff p={take.p} flat={innerHeight.current < 481 ? (p.lanes.F ? 0.65 : 0.9) : 0} same={on && take.straight} {comp} {mine} words={comp ? infoOf(id)?.say : null} {head} {lit} taps={take.taps} />
      <div class="count" aria-hidden="true">{take.count}</div>
    </div>
  </div>

  <div class="steps" role="group" aria-label={tr('Ejercicios')} {@attach inSight}>
    {#each steps as s}
      {@const best = progress.item(id).st[s]}{@const done = progress.passed(id, s)}
      <button type="button" class={{ done }} aria-pressed={s === step} onclick={() => pick(s)}>{STEPS[s].name}{#if best}{' '}<span class="best"><span class="sr">{tr('{a}, mejor nota{b}', { a: done ? tr('Superado') : tr('Sin superar'), b: ' ' })}</span>{best}</span>{/if}</button>
    {/each}
  </div>

  <div class="strip">
    <p class="phase" role="status" aria-live={take.message.quiet ? 'off' : 'polite'}>{take.message.text || STEPS[step].desc}</p>
    <button class="btn leave" type="button" onclick={() => app.leavePlay()}>{tr('Salir')} <kbd>Esc</kbd></button>
  </div>
  <div class="controls">
    <button class="btn primary" type="button" onclick={start}>{tr('Empezar')} <kbd>Enter</kbd></button>
    <button class="btn" type="button" onclick={() => app.listen(p)}>{app.player && !on ? tr('Parar') : tr('Escuchar')}</button>
    <button class="btn turn" type="button" onclick={() => app.turn()}>{turned ? tr('Volver a las manos de antes') : tr('Cambiar las manos')}</button>
    <div class="tempo">
      <button type="button" class="step" aria-label={tr('Más lento')} onclick={() => app.setBpm(bpm - 4)}>&minus;</button>
      <label><input type="range" aria-label={tr('Tempo, en pulsos por minuto')} min="20" max={Math.max(p.goal + 40, bpm)} value={bpm} oninput={(e) => app.setBpm(+e.currentTarget.value)}><span>{tr('{bpm} pulsos/min · meta {goal}', { bpm, goal: p.goal })}</span></label>
      <button type="button" class="step" aria-label={tr('Más rápido')} onclick={() => app.setBpm(bpm + 4)}>+</button>
    </div>
  </div>
  <!-- Screen readers press pads with a click and no pointer. -->
  <div class="pads">{#each pads as l (l)}<button type="button" class={['pad', l, { auto: !mine.includes(l), down: take.down[l] }]} tabindex="-1" onpointerdown={(e) => { if (on) e.preventDefault(); app.hit(l, e.timeStamp, 'touch'); }} onclick={(e) => { if (e.detail === 0) app.hit(l, performance.now(), 'touch'); }} oncontextmenu={(e) => e.preventDefault()}>{PADS[l][0]}<small>{!mine.includes(l) ? tr('la lleva la app') : touch ? tr('toca aquí') : PADS[l][1]}</small></button>{/each}</div>
</section>
{#if !on}<Fit {app} {p} about={familyOf(base)} where={infoOf(id)?.where} />{/if}
