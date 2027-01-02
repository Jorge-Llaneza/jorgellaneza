<script>
  import { innerHeight, innerWidth } from 'svelte/reactivity/window';
  import { STEPS, infoOf, itemHash, nameOf } from './course.js';
  import { parse } from './engine.js';
  import Staff from './Staff.svelte';
  import { tr } from './i18n.js';

  /** What comes next, already on the stand. On a phone it is the bar at the foot of the list. */
  let { app } = $props();
  const { progress } = app, next = progress.next(), p = parse(next.id);
</script>

<section class="screen next" data-active="true" aria-label={tr('Lo siguiente')}>
  <a class="sheet" href={itemHash(next.id)}>
    <span class="why">{next.why}</span>
    <strong class="name">{nameOf(next.id)}</strong>
    <span class="where">{infoOf(next.id)?.where ?? ''}</span>
    <Staff {p} flat={innerWidth.current < 900 || innerHeight.current < 481 ? 0.6 : 0} />
  </a>
  <div class="go">
    <p>{next.step ? STEPS[next.step].name : tr('Primero, escúchalo')}<span>{tr('{a} pulsos por minuto', { a: progress.bpmOf(next.id) })}</span></p>
    <button class="btn primary" type="button" onclick={() => app.practise()}>{next.rest ? tr('Subir tempo') : Object.keys(progress.items).length ? tr('Seguir') : tr('Empezar')}</button>
  </div>
  <p class="lead">{tr('Un ritmo en cada mano. Escuchas, tocas una mano, tocas la otra, las juntas y al final te quitan la guía. Cada toma dice qué golpe se te va y cuántos milisegundos.')}</p>
</section>
