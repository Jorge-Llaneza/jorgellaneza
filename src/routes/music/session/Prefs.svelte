<script>
  import { DAYS } from './plan.js';
  import { canNotify } from './session.svelte.js';
  import { tr } from './i18n.js';

  let { app } = $props();
  const s = $derived(app.settings);
  const granted = $derived(!!s.notify && canNotify() && Notification.permission === 'granted');
  const cap = (t) => t[0].toUpperCase() + t.slice(1);
  async function notify(e) {
    const el = e.currentTarget;
    el.checked = await app.setNotify(el.checked);
  }
</script>

{#snippet flow(value, label)}
  <label><input type="radio" name="flow" {value} checked={s.flow === value} onchange={() => app.setSetting('flow', value)}><span>{label}</span></label>
{/snippet}
{#snippet check(name, label)}
  <label class="check"><input type="checkbox" {name} checked={!!s[name]} onchange={(e) => app.setSetting(name, e.currentTarget.checked)}> <span>{label}</span></label>
{/snippet}

<section class="prefs" aria-labelledby="prefs-title">
  <h2 id="prefs-title">{tr('Ajustes')}</h2>
  <form onsubmit={(e) => e.preventDefault()}>
    <fieldset>
      <legend>{tr('Al acabar una etapa')}</legend>
      <div class="chips">
        {@render flow('wait', tr('Suena y espero a que pulse'))}
        {@render flow('auto', tr('Suena y pasa sola'))}
      </div>
      <p class="hint">{s.flow === 'wait'
        ? tr('Si estás a mitad de frase, acábala: el reloj sigue contando en rojo lo que te pasas hasta que pulses siguiente.')
        : tr('La siguiente etapa empieza sola al sonar la campana. Si estás a mitad de una toma, espera a que la acabes (dos minutos como mucho).')}</p>
    </fieldset>
    <fieldset>
      <legend>{tr('Avisos')}</legend>
      {@render check('warn', tr('Aviso suave un minuto antes del final'))}
      {#if canNotify()}<label class="check"><input type="checkbox" name="notify" checked={granted} onchange={notify}> <span>{tr('Notificación del sistema si la pestaña está oculta')}</span></label>{/if}
      <label class="vol">{tr('Volumen')} <input type="range" name="volume" min="0" max="1" step="0.05" value={s.volume} onchange={(e) => app.setSetting('volume', +e.currentTarget.value)}> <button type="button" class="link-btn" onclick={() => app.testSound()}>{tr('Probar')}</button></label>
    </fieldset>
    <fieldset>
      <legend>{tr('Minutos')}</legend>
      {@render check('round5', tr('Redondear las etapas a múltiplos de 5'))}
    </fieldset>
    <fieldset>
      <legend>{tr('Día de oído fijo')}</legend>
      <select name="earDay" value={String(s.earDay)} onchange={(e) => app.setSetting('earDay', +e.currentTarget.value)}>
        <option value="-1">{tr('Ninguno, lo marco yo')}</option>
        {#each [1, 2, 3, 4, 5, 6, 0] as d}<option value={String(d)}>{cap(DAYS[d])}</option>{/each}
      </select>
    </fieldset>
  </form>
</section>
