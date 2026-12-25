<script>
  import { tr } from './i18n.js';

  /** Which microphone. test: with a button to try it and its level. */
  let { app, test = false } = $props();
  const { mic } = app;
  const list = $derived(mic.devices.flatMap((d, i) => (d.deviceId === 'default' || d.deviceId === 'communications' ? [] : [{ id: d.deviceId, label: d.label || tr('Micrófono {a}', { a: i + 1 }) }])));
  const has = (id) => id && list.some((d) => d.id === id);
</script>

<div class={['mic-pick', { center: !test }]}>
  <label>{tr('Micrófono')} <select class="mic-select" aria-label={tr('Micrófono')} title={!mic.id && has(mic.using?.id) ? tr('Ahora: ') + mic.using.label : ''} value={has(mic.id) ? mic.id : ''} onchange={(e) => app.chooseMic(e.currentTarget.value)}><option value="">{tr('El predeterminado del sistema')}</option>{#each list as { id, label } (id)}<option value={id}>{label}</option>{/each}</select></label>
  {#if test}
    <button type="button" class="link-btn" onclick={() => app.test()}>{tr('Probar')}</button>
    <span class="meter" title={tr('Nivel del micrófono')}><i style:width={mic.level}></i></span>
  {/if}
</div>
