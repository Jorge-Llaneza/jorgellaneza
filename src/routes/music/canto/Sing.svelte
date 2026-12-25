<script>
  import MicPick from './MicPick.svelte';
  import { fixed1, signed, toneOf } from './theory.js';
  import { tr } from './i18n.js';

  let { app } = $props();
  const { mic, stage } = app;
  const { message, heard, prompt: p, results, ti } = $derived(stage);
  const near = $derived(heard && Math.round(heard.m));
  const cents = $derived(heard && (heard.m - near) * 100);

  // The notes of a sequence. Blind, nothing about them shows until the last one.
  const targets = $derived(p?.targets.length > 1 ? p.targets.map((tg, i) => {
    const r = results[i], shown = r && !(p.blind && results.length < p.targets.length);
    return {
      text: (p.ex === 'eco' || (p.ex === 'int' && i === 1)) && !r ? '?' : tg.label,
      cls: shown ? (r.h ? toneOf(r.c) : 'miss') : r ? 'done' : i === ti ? 'now' : '',
      title: shown && r.h ? signed(r.c) + ' cents' : null,
    };
  }) : []);
</script>

<section class="screen" id="screen-sing" data-active="true" aria-labelledby="s-title">
  <div class="prompt">
    <p class="eyebrow">{stage.eyebrow}</p>
    <h2 class="s-title" id="s-title">{stage.title}</h2>
    <p class="s-sub">{stage.sub}</p>
  </div>
  <div class="targets">{#each targets as t}<span class={['tg', t.cls]} title={t.title}>{t.text}</span>{/each}</div>
  <p class={['s-status', message.tone, { warn: message.warn }]} aria-live="polite">{message.text}</p>

  <div class={['tracer', { blind: stage.blind, veiled: stage.veiled }]}>
    <canvas aria-hidden="true" {@attach stage.trace.mount}></canvas>
    <div class="readout" aria-live="off">
      <span class="heard">{heard ? stage.noteName(near) : '–'}</span>
      <span class={['cents', heard && toneOf(cents)]}>{heard ? signed(cents) + ' c' : ''}</span>
      <span class="extra">{heard?.hz ? `${fixed1(heard.hz)} Hz` + (heard.vib ? tr(' · vibrato {a} Hz ±{b} c', { a: fixed1(heard.vib.rate), b: Math.round(heard.vib.amp) }) : '') : ''}</span>
      <span class="meter" title={tr('Nivel del micrófono')}><i style:width={mic.level}></i></span>
    </div>
    <p class="blind-note">{tr('A ciegas: escúchate. La línea sale al terminar.')}</p>
    <p class="veil-note">{tr('Búscala de oído. La línea sale cuando la des.')}</p>
  </div>
  {#if mic.faint}<p class="level-hint" aria-live="polite">{tr('Te oigo flojo: acércate al micro (unos 20–30 cm) o elige otro. No subas la voz.')}</p>{/if}
  {#if mic.leak}<p class="level-hint" aria-live="polite">{tr('El micro oye el dron: bájalo, usa auriculares cerrados o desmarca «Uso auriculares».')}</p>{/if}
  <MicPick {app} />

  {#if stage.free}
    <div class="calib">
      <p>{tr('Para medir tu tesitura, haz una sirena hasta tu nota más grave cómoda, sostenla y pulsa. Luego lo mismo con la más aguda que salga sin apretar, sin subir el volumen y sin cambiar de registro; si dudas, quédate un tono por debajo. Te dejo dos semitonos de margen abajo y tres arriba.')}</p>
      <div class="calib-btns">
        <button type="button" class="ghost" onclick={() => stage.measure('lo')}>{tr('Esta es mi más grave')}</button>
        <button type="button" class="ghost" onclick={() => stage.measure('hi')}>{tr('Esta es mi más aguda')}</button>
      </div>
      <p class="calib-msg" aria-live="polite">{stage.measured}</p>
    </div>
  {/if}

  <p class="voice-care">{tr('Si notas picor, ronquera o dolor, para.')}</p>

  <div class="sing-actions">
    {#if !stage.free || stage.paused}<button type="button" class="ghost" onclick={() => stage.replay()}>{tr('Otra vez')} <kbd>{tr('Espacio')}</kbd></button>{/if}
    {#if !stage.free}<button type="button" class="link-btn" onclick={() => stage.skip()}>{tr('Saltar')} <kbd>S</kbd></button>{/if}
    <button type="button" class="link-btn" onclick={() => app.stop()}>{tr('Terminar')} <kbd>Esc</kbd></button>
  </div>
</section>
