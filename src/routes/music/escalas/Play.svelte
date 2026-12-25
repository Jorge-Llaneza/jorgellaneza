<script>
  import Keyboard from './Keyboard.svelte';
  import { DYN_NAMES, describeSpec, scaleTitle, subText } from './spec.js';
  import { tr } from './i18n.js';

  let { app } = $props();
  const { take } = app, { spec } = take, { names } = app.settings;
  const status = $derived(take.status ?? { text: app.readyText, warn: app.midi.warn });
</script>

<section class="screen" data-active="true" aria-labelledby="p-key">
  <div class="prompt">
    <p class="eyebrow">{tr('Toca')}</p>
    <h2 class="p-key" id="p-key">{scaleTitle(spec, names)}</h2>
    <p class="p-tempo"><span class="note-sym">♩</span> = {spec.bpm}{#if spec.ladder}{' '}<span class="ladder-tag">{tr('escalera')}</span>{/if} · {subText(spec.sub)}{#if spec.dyn}{' · '}<i class="dyn" title={DYN_NAMES[spec.dyn]}>{spec.dyn}</i>{/if}</p>
    <p class="p-meta">{describeSpec(spec)}</p>
  </div>

  <div class="beats" aria-hidden="true" data-count={take.phase === 'count'}>{#each { length: 4 } as _, i}<span data-on={i === take.beatOn}></span>{/each}</div>
  <p class={['p-status', { warn: status.warn }]} aria-live="polite">{status.text}</p>

  <Keyboard {take} {names} />

  <div class="live" aria-hidden="true" {@attach (el) => { take.heard.length; el.scrollLeft = el.scrollWidth; }}>{#each take.heard as v}<i style:height="{(6 + 54 * v / 127).toFixed(1)}px" title="velocity {v}"></i>{/each}</div>

  <div class="play-actions">
    <button type="button" class="start" onclick={() => app.go()}>{take.phase === 'ready' ? tr('Empezar') : tr('Terminar')} <kbd>Enter</kbd></button>
    <button type="button" class="link-btn" onclick={() => app.another()}>{tr('Otra escala')}</button>
    <button type="button" class="link-btn" onclick={() => app.toMenu()}>{tr('Ajustes')} <kbd>Esc</kbd></button>
  </div>
</section>
