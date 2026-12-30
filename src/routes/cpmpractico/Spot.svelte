<script>
  // Anything that can be pointed at. Once graded it says what it was: a mistake seen or missed, or fine.
  import { spotsOf } from './faults.js';
  import { tr } from './i18n.js';

  let { app, id, why, class: extra = '', children } = $props();
  const on = $derived(app.marked.has(id));
  const verdict = $derived(!app.checked ? '' : why ? (on ? 'hit' : 'miss') : on ? 'wrong' : '');
  const number = $derived(why ? spotsOf(app.item).filter((s) => s.why).findIndex((s) => s.key === id) + 1 : 0);
  const said = { hit: tr('fallo encontrado'), miss: tr('fallo que se te pasó'), wrong: tr('estaba bien') };
</script>

<button type="button" class="spot {extra} {verdict}" class:on aria-pressed={on} aria-disabled={app.checked} onclick={() => app.mark(id)}>
  {@render children()}
  {#if verdict}<span class="tag" aria-hidden="true">{number || '✕'}</span><span class="sr">({said[verdict]}{number ? ', ' + number : ''})</span>{/if}
</button>
