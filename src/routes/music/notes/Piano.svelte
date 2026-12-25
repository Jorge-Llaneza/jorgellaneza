<script>
  import { onMount } from 'svelte';
  import { groupsFor, midiOf } from './theory.js';
  import { tr } from './i18n.js';

  let { trainer, round } = $props();

  // The whole range of the clef, from a C or an F to an E or a B.
  const { clef, labels } = trainer.settings;
  const all = groupsFor(clef).flat().map((it) => it.d);
  let lo = Math.min(...all), hi = Math.max(...all);
  while (lo % 7 !== 0 && lo % 7 !== 3) lo--;
  while (hi % 7 !== 2 && hi % 7 !== 6) hi++;
  const whites = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  const keys = [
    ...whites.map((d) => ({ kind: 'wk', midi: midiOf(d, 0), text: labels || d % 7 === 0 ? trainer.nameOf(d, 0, d % 7 === 0) : '' })),
    ...whites.filter((d) => d < hi && d % 7 !== 2 && d % 7 !== 6).map((d) => ({ kind: 'bk', midi: midiOf(d, 1), left: ((d - lo + 1) / whites.length * 100) + '%', width: (0.6 / whites.length * 100) + '%' })),
  ];

  let wrap;
  let down = $state({}); // keys being pressed
  const els = {};
  function press(e, midi) {
    e.preventDefault();
    down[midi] = true;
    setTimeout(() => { delete down[midi]; }, 120);
    round.answer({ midi, source: 'piano' });
  }
  // Keep middle C in view on narrow screens.
  onMount(() => {
    const c = els[60];
    if (c && wrap.scrollWidth > wrap.clientWidth) requestAnimationFrame(() => { wrap.scrollLeft = c.offsetLeft - wrap.clientWidth / 2; });
  });
  // On phones the piano scrolls sideways; bring the right key into view.
  $effect(() => {
    const k = els[round.hint];
    if (!k) return;
    const left = k.offsetLeft - (k.classList.contains('bk') ? k.offsetWidth / 2 : 0);
    if (left < wrap.scrollLeft || left + k.offsetWidth > wrap.scrollLeft + wrap.clientWidth) {
      wrap.scrollTo({ left: left - wrap.clientWidth / 2 + k.offsetWidth / 2, behavior: 'smooth' });
    }
  });
</script>

<div class="piano-wrap" bind:this={wrap}>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="piano" aria-label={tr('Piano keyboard')} style:min-width="{whites.length * 26}px">
    {#each keys as k}<div class={[k.kind, round.flash[k.midi], { down: down[k.midi], hint: round.hint === k.midi }]} style:left={k.left} style:width={k.width} bind:this={els[k.midi]} onpointerdown={(e) => press(e, k.midi)}>{k.text}</div>{/each}
  </div>
</div>
