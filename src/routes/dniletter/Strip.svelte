<script>
  import { LETTERS } from '#lib/dni/dni.js';

  /** The 23 remainders with their letter; the slower, the darker. `items`: { r, ms or null, err }, sorted by r. */
  let { items, times = true } = $props();
  const known = $derived(items.map((i) => i.ms).filter((ms) => ms != null));
  const lo = $derived(Math.min(...known)), hi = $derived(Math.max(...known));
  const heat = (ms) => (ms != null && hi > lo ? (ms - lo) / (hi - lo) : 0);
</script>

<ol class={['strip', !times && 'strip-ref']}>{#each items as { r, ms, err }}<li class={['cell', { dark: heat(ms) > 0.55, err, unseen: times && ms == null }]} style:--h={heat(ms).toFixed(3)} title="{r} → {LETTERS[r]}{ms != null ? ` · ${Math.round(ms)} ms` : ''}"><span class="r">{r}</span><span class="l">{LETTERS[r]}</span>{#if times}<span class="t">{ms == null ? '' : Math.round(ms)}</span>{/if}</li>{/each}</ol>
