<script>
  let { game } = $props();
  const { settings, voice } = $derived(game);
  const note = $derived(!voice.available ? 'Este navegador no puede leer en voz alta. El juego funciona igual, pero en silencio.'
    : voice.foreignOnly ? 'Tu navegador no trae voces en español; se usará la que tenga por defecto y puede leer los números en inglés.' : '');
</script>

{#snippet choice(name, value, label)}<label><input type="radio" {name} {value} checked={settings[name] === value} onchange={() => game.set({ [name]: value })}><span>{label}</span></label>{/snippet}

<section class="settings" aria-labelledby="settings-title">
  <h2 id="settings-title">Ajustes</h2>

  {#if voice.available}
  <div class="row">
    <label class="check"><input type="checkbox" checked={settings.voice} onchange={(e) => game.set({ voice: e.target.checked })}> <span>Leer en voz alta</span></label>
    {#if voice.options.length}
    <select aria-label="Voz" value={voice.current.voiceURI} onchange={(e) => game.pickVoice(e.target.value)}>{#each voice.options as v}<option value={v.voiceURI}>{v.name} ({v.lang})</option>{/each}</select>
    {/if}
  </div>
  {/if}
  {#if note}<p class="note">{note}</p>{/if}

  <div class="row">
    <span class="row-label" id="lbl-read">Cómo lee «412»</span>
    <div class="seg" role="radiogroup" aria-labelledby="lbl-read">
      {@render choice('read', 'number', 'cuatrocientos doce')}
      {@render choice('read', 'digits', 'cuatro, uno, dos')}
    </div>
  </div>

  <div class="row">
    <label class="row-label" for="opt-rate">Velocidad de la voz</label>
    <input type="range" id="opt-rate" min="0.7" max="1.8" step="0.1" value={settings.rate} oninput={(e) => game.set({ rate: parseFloat(e.target.value) })}>
    <output for="opt-rate">{String(settings.rate).replace('.', ',')}×</output>
  </div>

  <div class="row">
    <span class="row-label" id="lbl-adv">Pasar de trozo</span>
    <div class="seg" role="radiogroup" aria-labelledby="lbl-adv">
      {@render choice('advance', 'manual', 'con Enter')}
      {@render choice('advance', 'auto', 'solo, al acabar la voz')}
    </div>
  </div>

  <div class="row">
    <label class="check"><input type="checkbox" checked={settings.ears} onchange={(e) => game.set({ ears: e.target.checked })}> <span>Sólo de oído: no enseñar las cifras</span></label>
  </div>

  {#if voice.available}<div class="row">
    <button class="link" type="button" onclick={() => voice.test()}>Probar la voz</button>
  </div>{/if}
</section>
