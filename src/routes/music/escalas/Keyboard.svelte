<script>
  import { onMount } from 'svelte';
  import { mod } from '#lib/math.js';
  import { spell } from './analysis.js';
  import { tr } from './i18n.js';

  /** El teclado con la digitación de la escala: qué dedo va en cada tecla y cuáles se están pulsando. */
  let { take, names } = $props();
  const { steps, spec } = take;
  const BLACK = new Set([1, 3, 6, 8, 10]);
  const isBlack = (m) => BLACK.has(mod(m, 12));

  const pitches = steps.flatMap((s) => s.notes.map((n) => n.pitch));
  let lo = Math.min(...pitches) - 2, hi = Math.max(...pitches) + 2;
  while (isBlack(lo)) lo--;
  while (isBlack(hi)) hi++;
  const fingers = { r: new Map(), l: new Map() };
  for (const st of steps) for (const n of st.notes) if (!fingers[n.hand].has(n.pitch)) fingers[n.hand].set(n.pitch, n.finger);
  const first = steps[0].notes;

  let whites = 0;
  const keys = [];
  for (let m = lo; m <= hi; m++) {
    const black = isBlack(m), r = fingers.r.get(m), l = fingers.l.get(m);
    keys.push({
      m, black, r, l, x: black ? whites : whites++, start: first.some((n) => n.pitch === m),
      c: m % 12 === 0 ? spell('C', m, names) + (Math.floor(m / 12) - 1) : null,
      title: spell(spec.key, m, names) + (r ? tr(' · MD {r}', { r }) : '') + (l ? tr(' · MI {l}', { l }) : ''),
    });
  }
  const hands = first.map((n) => n.hand);

  // On a narrow screen the keyboard scrolls: start with the first note of the scale in view, with
  // a white key and a half of room to its left. Measured on screen, once the play screen is laid out.
  let wrap, piano;
  onMount(() => {
    let id = requestAnimationFrame(() => { id = requestAnimationFrame(() => {
      if (wrap.scrollWidth <= wrap.clientWidth) return;
      const kw = piano.getBoundingClientRect().width / whites;
      const dx = piano.querySelector('.start').getBoundingClientRect().left - wrap.getBoundingClientRect().left;
      wrap.scrollLeft = Math.max(0, wrap.scrollLeft + dx - 1.5 * kw);
    }); });
    return () => cancelAnimationFrame(id);
  });
</script>

<div class="piano-wrap" bind:this={wrap}>
  <div class="piano" aria-label={tr('Teclado con la digitación de la escala')} style:--whites={whites} bind:this={piano}>
    {#each keys as k}<div class={['key', k.black ? 'black' : 'white', { in: k.r || k.l, start: k.start, down: take.keys[k.m]?.down }]} title={k.title} style:--x={k.x} style:--vel={take.keys[k.m]?.vel}>{#if k.r}<span class="fg r">{k.r}</span>{/if}{#if k.l}<span class="fg l">{k.l}</span>{/if}{#if k.c}<span class="cname">{k.c}</span>{/if}</div>{/each}
  </div>
</div>
<p class="finger-legend">{#if hands.includes('r')}<span class="fg r">1</span> {tr('dedos de la mano derecha{a}', { a: ' ' })}{/if}{#if hands.includes('l')}<span class="fg l">1</span> {tr('dedos de la mano izquierda{a}', { a: ' ' })}{/if}{tr('· el borde marca la nota de salida')}</p>
