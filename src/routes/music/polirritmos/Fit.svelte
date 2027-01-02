<script>
  import { LANES } from './course.js';
  import Explain from './Explain.svelte';
  import Lanes from './Lanes.svelte';
  import Radio from './Radio.svelte';
  import Ring from './Ring.svelte';
  import { tr } from './i18n.js';

  /** Under the stand: how the hands fit together, in words, on a line and as a circle, and what is heard. */
  let { app, p, about, where = '' } = $props();
  const { progress } = app, voices = LANES.filter((l) => p.lanes[l]), known = Object.keys(progress.items).some((x) => progress.learned(x));
  const LEAD = { R: tr('La derecha'), L: tr('La izquierda'), F: tr('El pie') };
  const VOICE = { R: tr('Derecha'), L: tr('Izquierda'), F: tr('Pie'), S: tr('Subdivisión') };
  const x = $derived(app.at ? app.at.x % 1 : null);
  const hit = $derived(app.at ? p.comp.findLast((pos) => pos <= app.at.x * p.grid + 0.01) : null);
</script>

<section class="fit">
  <h3>{tr('Cómo encajan')}</h3>
  <div class="fit-grid">
    <div>
      <div class="lanes-wrap"><Lanes p={{ ...p, pulse: app.lead }} head={x} lit={x} /></div>
      {#if where}<p class="where-phone">{where}</p>{/if}
      <Explain {p} now={hit} />
      {#if about}<p class="hint">{about}</p>{/if}
      {#if !known}<p class="hint"><b>{tr('Vuelta')}</b>{tr(': lo que tarda el dibujo en repetirse.')} <b>{tr('Pulso')}</b>{tr(': los golpes regulares de la izquierda, los que marcarías con el pie.')} <b>{tr('Meta')}</b>{tr(': el tempo que quieres alcanzar.')}</p>{/if}
    </div>
    <div>
      <Ring {p} turn={app.at?.x ?? null} />
      <fieldset><legend>{tr('Qué suena')}</legend><div class="toggles">{#each [...voices, 'S'] as l}<button type="button" class="toggle {l}" aria-pressed={app.mute[l]} onclick={() => { app.mute[l] = !app.mute[l]; }}><span>{VOICE[l]}</span></button>{/each}</div></fieldset>
      <fieldset class="chips"><legend>{tr('Siente como pulso')}</legend><div>{#each voices as l}<Radio name="lead" value={l} label={LEAD[l]} current={app.lead} onpick={(v) => { app.lead = v; }} />{/each}</div></fieldset>
    </div>
  </div>
</section>
