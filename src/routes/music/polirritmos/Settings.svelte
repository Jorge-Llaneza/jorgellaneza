<script>
  import { noteName } from './course.js';
  import Radio from './Radio.svelte';

  let { app } = $props();
  const { progress, midi, sound } = app;
  const s = $derived(progress.settings);
  const INPUTS = { key: 'teclado', touch: 'pantalla', midi: 'MIDI' };

  function set(name, value, sample = false) {
    s[name] = value;
    progress.save();
    const ctx = sound.open();
    if (sample) { sound.hit('L', 0, 0.9); sound.hit('R', ctx.currentTime + 0.2, 0.9); }
  }
  let tried = $state(false); // pressed Connect: worth saying that it can't
  const midiText = $derived(
    midi.ready ? (midi.names.length ? `Conectado: ${midi.names.join(', ')}. La derecha empieza en ${noteName(s.split)}; por debajo toca la izquierda. El pedal es el pie.` : 'No hay ningún teclado enchufado. Conéctalo y aparecerá solo.')
    : tried && !midi.supported ? 'Este navegador no tiene Web MIDI. Usa Chrome, Edge o Firefox.'
    : midi.error || 'Puedes tocar con un piano digital en vez de con el ordenador.');
  const delays = $derived(Object.keys(INPUTS).filter((k) => progress.lat[k]).map((k) => `${INPUTS[k]}, ${progress.lat[k]} ms`));

  function onkeydown(e) {
    if (!app.calib || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') app.endCalib();
    else if (!e.repeat) { e.preventDefault(); app.hit(null, e.timeStamp, 'key'); }
  }
</script>

<svelte:document {onkeydown} />

{#snippet check(name, label, sample = false)}
  <label class="check"><input type="checkbox" {name} checked={s[name]} oninput={(e) => set(name, e.currentTarget.checked, sample)}> {label}</label>
{/snippet}

<section class="screen" data-active="true">
  <p class="crumb"><a href="#/">Ruta</a></p>
  <h2 tabindex="-1" {@attach app.heading}>Ajustes</h2>
  <form class="settings" onsubmit={(e) => e.preventDefault()}>
    <fieldset class="chips">
      <legend>Sonido</legend>
      <Radio name="tone" value="perc" label="Percusión" current={s.tone} onpick={(v) => set('tone', v, true)} />
      <Radio name="tone" value="notes" label="Notas" current={s.tone} onpick={(v) => set('tone', v, true)} />
    </fieldset>
    {@render check('echo', 'Oír mis golpes (desmárcalo si tu teclado ya suena)')}
    {@render check('pan', 'Cada mano por su lado de los auriculares', true)}
    {@render check('sub', 'Subdivisión de fondo en los ejercicios con guía')}
    <label class="field">Volumen <input type="range" name="vol" min="0" max="100" value={s.vol} oninput={(e) => set('vol', +e.currentTarget.value, true)}></label>
  </form>
  <h3>Teclado MIDI</h3>
  <p>{midiText}</p>
  {#if !midi.ready}<button class="btn" type="button" onclick={() => { tried = true; midi.connect(); }}>Conectar</button>{/if}
  {#if midi.names.length}<button class="btn" type="button" onclick={() => { app.askSplit = true; }}>{app.askSplit ? 'Toca ahora esa nota…' : 'Cambiar dónde empieza la derecha'}</button>{/if}
  <h3>Retardo</h3>
  <p>Los auriculares Bluetooth y algunas pantallas llegan tarde. Toca a la vez que suenan 16 clics y la app descuenta el retraso. Se guarda solo en este dispositivo.</p>
  <p role="status">{app.latMessage || (delays.length ? `Descontando: ${delays.join('; ')}.` : 'Ahora mismo no se descuenta nada.')}</p>
  <div class="res-actions">
    <button class="btn primary" type="button" onclick={(e) => { e.currentTarget.blur(); app.calibrate(); }}>Medir el retardo</button>
    <button class="btn" type="button" onclick={() => { progress.setLat({ key: 0, touch: 0, midi: 0 }); app.latMessage = ''; }}>Volver a cero</button>
  </div>
  {#if app.calib}<button class="pad" type="button" id="lat-pad" onpointerdown={(e) => { e.preventDefault(); app.hit(null, e.timeStamp, 'touch'); }}>Toca aquí o pulsa cualquier tecla</button>{/if}
</section>
