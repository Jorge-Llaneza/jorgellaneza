<script>
  // One mark per exercise: known, due again, failed or not tried yet.
  import { stateOf } from './schedule.js';
  import { tr } from './i18n.js';

  let { app, items } = $props();
  const states = $derived(items.map((x) => stateOf(app.records[x.id], app.day)));
  const known = $derived(states.filter((s) => s === 'done' || s === 'due').length);
  const again = $derived(states.filter((s) => s === 'failed' || s === 'due').length);
</script>

<span class="strip">
  <span class="marks" aria-hidden="true">{#each states as s, i (i)}<i class={s}></i>{/each}</span>
  <span class="count">{tr('Bien: {n} de {total}', { n: known, total: items.length })}{#if again}<br>{tr('Para hoy: {n}', { n: again })}{/if}</span>
</span>
