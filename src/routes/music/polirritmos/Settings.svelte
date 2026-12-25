<script>
  import { noteName } from './course.js';
  import Radio from './Radio.svelte';
  import { tr } from './i18n.js';

  let { app } = $props();
  const { progress, midi, sound } = app;
  const s = $derived(progress.settings);
  const INPUTS = { key: tr('teclado'), touch: tr('pantalla'), midi: 'MIDI' };

  function set(name, value, sample = false) {
    s[name] = value;
    progress.save();
    const ctx = sound.open();
    if (sample) { sound.hit('L', 0, 0.9); sound.hit('R', ctx.currentTime + 0.2, 0.9); }
  }
  let tried = $state(false); // pressed Connect: worth saying that it can't
  const midiText = $derived(
    midi.ready ? (midi.names.length ? tr('Conectado: {a}. La derecha empieza en {b}; por debajo toca la izquierda. El pedal es el pie.', { a: midi.names.join(', '), b: noteName(s.split) }) : tr('No hay ningún teclado enchufado. Conéctalo y aparecerá solo.'))
    : tried && !midi.supported ? tr('Este navegador no tiene Web MIDI. Usa Chrome, Edge o Firefox.')
    : midi.error || tr('Puedes tocar con un piano digital en vez de con el ordenador.'));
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
  <p class="crumb"><a href="#/">{tr('Ruta')}</a></p>
  <h2 tabindex="-1" {@attach app.heading}>{tr('Ajustes')}</h2>
  <form class="settings" onsubmit={(e) => e.preventDefault()}>
    <fieldset class="chips">
      <legend>{tr('Sonido')}</legend>
      <Radio name="tone" value="perc" label={tr('Percusión')} current={s.tone} onpick={(v) => set('tone', v, true)} />
      <Radio name="tone" value="notes" label={tr('Notas')} current={s.tone} onpick={(v) => set('tone', v, true)} />
    </fieldset>
    {@render check('echo', tr('Oír mis golpes (desmárcalo si tu teclado ya suena)'))}
    {@render check('pan', tr('Cada mano por su lado de los auriculares'), true)}
    {@render check('sub', tr('Subdivisión de fondo en los ejercicios con guía'))}
    <label class="field">{tr('Volumen')} <input type="range" name="vol" min="0" max="100" value={s.vol} oninput={(e) => set('vol', +e.currentTarget.value, true)}></label>
  </form>
  <h3>{tr('Teclado MIDI')}</h3>
  <p>{midiText}</p>
  {#if !midi.ready}<button class="btn" type="button" onclick={() => { tried = true; midi.connect(); }}>{tr('Conectar')}</button>{/if}
  {#if midi.names.length}<button class="btn" type="button" onclick={() => { app.askSplit = true; }}>{app.askSplit ? tr('Toca ahora esa nota…') : tr('Cambiar dónde empieza la derecha')}</button>{/if}
  <h3>{tr('Retardo')}</h3>
  <p>{tr('Los auriculares Bluetooth y algunas pantallas llegan tarde. Toca a la vez que suenan 16 clics y la app descuenta el retraso. Se guarda solo en este dispositivo.')}</p>
  <p role="status">{app.latMessage || (delays.length ? tr('Descontando: {a}.', { a: delays.join('; ') }) : tr('Ahora mismo no se descuenta nada.'))}</p>
  <div class="res-actions">
    <button class="btn primary" type="button" onclick={(e) => { e.currentTarget.blur(); app.calibrate(); }}>{tr('Medir el retardo')}</button>
    <button class="btn" type="button" onclick={() => { progress.setLat({ key: 0, touch: 0, midi: 0 }); app.latMessage = ''; }}>{tr('Volver a cero')}</button>
  </div>
  {#if app.calib}<button class="pad" type="button" id="lat-pad" onpointerdown={(e) => { e.preventDefault(); app.hit(null, e.timeStamp, 'touch'); }}>{tr('Toca aquí o pulsa cualquier tecla')}</button>{/if}
</section>
