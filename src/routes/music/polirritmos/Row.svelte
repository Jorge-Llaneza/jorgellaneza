<script>
  import { INFO, itemHash, labelOf, nameOf, stepsFor } from './course.js';
  import { parse } from './engine.js';
  import Glyph from './Glyph.svelte';
  import { tr } from './i18n.js';

  /** A rhythm in a list, with how far along it is. */
  let { id, progress } = $props();
  const p = parse(id), steps = stepsFor(p);
  const top = $derived(progress.item(id).top || 0);
  const n = $derived(steps.filter((s) => progress.passed(id, s)).length);
  const [short, long] = $derived(
    progress.solid(id) ? (top >= p.goal ? [tr('en su meta'), tr('aprendido y en su tempo meta')] : [tr('{top} de {goal}', { top, goal: p.goal }), tr('aprendido, a {top} pulsos por minuto de {goal}', { top, goal: p.goal })])
    : progress.learned(id) ? [tr('falta repasarlo'), tr('ejercicios superados, falta repasarlo otro día')]
    : [progress.started(id) ? `${n}/${steps.length}` : '', tr('{n} de {length} ejercicios superados', { n, length: steps.length })]);
</script>

<li><a class="row" href={itemHash(id)}><Glyph {id} />{#if id[0] === 'g' || !INFO[id]}<span class="nm wide">{nameOf(id)}</span>{:else}<span class="ratio">{labelOf(id)}</span><span class="nm">{nameOf(id)}</span>{/if}<span class="st" role="img" aria-label={long}>{short}</span></a></li>
