<script>
  import { decimal } from '#lib/lang.js';
  import { tr } from './i18n.js';

  let { game } = $props();
  const { settings, voice } = $derived(game);
  const note = $derived(!voice.available ? tr('Este navegador no puede leer en voz alta. El juego funciona igual, pero en silencio.')
    : voice.foreignOnly ? tr('Tu navegador no trae voces en español; se usará la que tenga por defecto y puede leer los números en inglés.') : '');
</script>

{#snippet choice(name, value, label)}<label><input type="radio" {name} {value} checked={settings[name] === value} onchange={() => game.set({ [name]: value })}><span>{label}</span></label>{/snippet}

<section class="settings" aria-labelledby="settings-title">
  <h2 id="settings-title">{tr('Ajustes')}</h2>

  {#if voice.available}
  <div class="row">
    <label class="check"><input type="checkbox" checked={settings.voice} onchange={(e) => game.set({ voice: e.target.checked })}> <span>{tr('Leer en voz alta')}</span></label>
    {#if voice.options.length}
    <select aria-label={tr('Voz')} value={voice.current.voiceURI} onchange={(e) => game.pickVoice(e.target.value)}>{#each voice.options as v}<option value={v.voiceURI}>{v.name} ({v.lang})</option>{/each}</select>
    {/if}
  </div>
  {/if}
  {#if note}<p class="note">{note}</p>{/if}

  <div class="row">
    <span class="row-label" id="lbl-read">{tr('Cómo lee «412»')}</span>
    <div class="seg" role="radiogroup" aria-labelledby="lbl-read">
      {@render choice('read', 'number', tr('cuatrocientos doce'))}
      {@render choice('read', 'digits', tr('cuatro, uno, dos'))}
    </div>
  </div>

  <div class="row">
    <label class="row-label" for="opt-rate">{tr('Velocidad de la voz')}</label>
    <input type="range" id="opt-rate" min="0.7" max="1.8" step="0.1" value={settings.rate} oninput={(e) => game.set({ rate: parseFloat(e.target.value) })}>
    <output for="opt-rate">{decimal(settings.rate)}×</output>
  </div>

  <div class="row">
    <span class="row-label" id="lbl-adv">{tr('Pasar de trozo')}</span>
    <div class="seg" role="radiogroup" aria-labelledby="lbl-adv">
      {@render choice('advance', 'manual', tr('con Enter'))}
      {@render choice('advance', 'auto', tr('solo, al acabar la voz'))}
    </div>
  </div>

  <div class="row">
    <label class="check"><input type="checkbox" checked={settings.ears} onchange={(e) => game.set({ ears: e.target.checked })}> <span>{tr('Sólo de oído: no enseñar las cifras')}</span></label>
  </div>

  {#if voice.available}<div class="row">
    <button class="link" type="button" onclick={() => voice.test()}>{tr('Probar la voz')}</button>
  </div>{/if}
</section>
