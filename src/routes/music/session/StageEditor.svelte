<script>
  import ArmedButton from '#lib/components/ArmedButton.svelte';

  let { app } = $props();
  const plan = $derived(app.db.plan);
  /** The field shows what was kept, which may not be what was typed. */
  const edit = (s, field) => ({ currentTarget: el }) => { app.setStage(s, field, el.value); el.value = s[field]; };
</script>

{#snippet number(s, field, value, max, step, label = null)}
  <input type="number" min="0" {max} {step} aria-label={label} {value} disabled={s.fixed && (field === 'low' || field === 'w')} onchange={edit(s, field)}>
{/snippet}

{#each plan as s, i (s)}
  <li class="stage edit">
    <div>{@render number(s, 'min', s.min, 180, null, 'Minutos en el plan base')}</div>
    <div>
      <input type="text" aria-label="Nombre de la etapa" value={s.name} onchange={edit(s, 'name')}><textarea rows="2" aria-label="Qué hacer" value={s.what || ''} onchange={edit(s, 'what')}></textarea>
      <div class="st-tools st-nums">
        <label>en el mínimo {@render number(s, 'low', s.low ?? s.min, 180, 0.5)}</label>
        <label>peso extra {@render number(s, 'w', s.w || 0, 1, 0.05)}</label>
        <label>emergencia {@render number(s, 'emerg', s.emerg || 0, 60, 0.5)}</label>
        <label><input type="checkbox" checked={!!s.fixed} onchange={(e) => app.setStage(s, 'fixed', e.currentTarget.checked)}> siempre igual</label>
      </div>
      <div class="st-tools">
        <button type="button" class="link-btn" disabled={i === 0} onclick={() => app.moveStage(i, -1)}>Subir</button>
        <button type="button" class="link-btn" disabled={i === plan.length - 1} onclick={() => app.moveStage(i, 1)}>Bajar</button>
        <button type="button" class="link-btn" disabled={plan.length === 1} onclick={() => app.removeStage(i)}>Quitar</button>
      </div>
    </div>
  </li>
{/each}
<li class="stage">
  <div></div>
  <div class="st-tools">
    <button type="button" class="link-btn" onclick={() => app.addStage()}>Añadir una etapa</button>
    <ArmedButton label="Volver al plan original" confirm="¿Seguro? Se pierden tus cambios. Pulsa otra vez." onconfirm={() => app.restorePlan()} />
  </div>
</li>
