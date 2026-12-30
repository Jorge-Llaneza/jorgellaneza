<script>
  // One mark per exercise: done, to repeat or not tried yet.
  import { stateOf } from './schedule.js';
  import { tr } from './i18n.js';

  let { app, items } = $props();
  const states = $derived(items.map((x) => stateOf(app.records[x.id], app.day)));
  const done = $derived(states.filter((s) => s === 'done').length);
</script>

<span class="strip">
  <span class="marks" aria-hidden="true">{#each states as s, i (i)}<i class={s}></i>{/each}</span>
  <span class="count">{tr('{n} de {total} al día', { n: done, total: items.length })}</span>
</span>
