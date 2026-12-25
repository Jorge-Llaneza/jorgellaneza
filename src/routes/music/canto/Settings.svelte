<script>
  import Chips from '#lib/music/Chips.svelte';
  import { EXERCISES } from './exercises.js';
  import { INTERVALS, VOICES } from './theory.js';
  import { tr } from './i18n.js';

  let { app } = $props();
  const { store } = app;
  const s = $derived(store.settings);
  const NOTES = Array.from({ length: 49 }, (_, i) => 36 + i);
  const EX = Object.entries(EXERCISES).filter(([k]) => k !== 'enfriar');
  const INTS = INTERVALS.map((i) => ({ value: i.s, label: i.short, title: i.name }));

  const span = $derived(s.hi - s.lo);
  const rangeHint = $derived(tr('De {a} a {b}: {span} semitonos (Do4 es el do central). ', { a: store.noteName(s.lo), b: store.noteName(s.hi), span }) +
    (span < 7 ? tr('Con tan poco margen casi no caben intervalos; abre un poco el rango.') : span < 12 ? tr('Las escalas y arpegios serán de 5 notas: la octava no cabe.') : tr('Caben escalas de una octava.')) +
    (span > 19 ? tr(' Es tu zona de trabajo, no tu nota más aguda: por encima del paso de registro es fácil apretar.') : '') +
    (s.voice || s.ranged ? '' : tr(' Si no sabes tu tesitura, mídela con el afinador libre.')));

  // Lists are saved in the order they are shown.
  const values = (options) => options.map((o) => (Array.isArray(o) ? o[0] : o.value));
  const set = (name, options, v) => store.set(name, Array.isArray(v) ? values(options).filter((x) => v.includes(x)) : v);
</script>

{#snippet chips(name, options, id = null)}<Chips {id} {name} {options} empty value={s[name]} onchange={(v) => set(name, options, v)} />{/snippet}
{#snippet toggle(name, text, off = false)}<label class={{ off }}><input type="checkbox" {name} disabled={off} checked={!!s[name]} onchange={(e) => store.set(name, e.currentTarget.checked)}> <span>{text}</span></label>{/snippet}
{#snippet limit(name, label, range)}<label>{label} <select {name} value={s[name]} onchange={(e) => store.setRange(...range(+e.currentTarget.value))}>{#each NOTES as m}<option value={m}>{store.noteName(m) + (m === 60 ? tr(' (central)') : '')}</option>{/each}</select></label>{/snippet}

<form class="settings" onsubmit={(e) => e.preventDefault()}>
  <fieldset>
    <legend>{tr('Tu voz')}</legend>
    <Chips name="voice" options={Object.entries(VOICES).map(([k, v]) => [k, v.name])} value={s.voice} onchange={(v) => store.setVoice(v)} />
    <div class="range-row">
      {@render limit('lo', tr('de'), (m) => [m, s.hi])}
      {@render limit('hi', tr('a'), (m) => [s.lo, m])}
    </div>
    <p class="hint">{rangeHint}</p>
  </fieldset>

  <fieldset>
    <legend>{tr('Sesión')}</legend>
    {@render chips('mode', [['guided', tr('Guiada, 10 min')], ['free', tr('A mi gusto')]])}
    {#if s.mode === 'guided'}<p class="hint">{tr('Calentamiento con sirenas y un 5-4-3-2-1 hacia abajo (1,5 min), la nota y la memoria (1 min), grados e intervalos en una tonalidad (3 min), escalas y arpegios en otra tonalidad, con dron si usas auriculares (2 min), eco a ciegas (2 min) y vuelta a la calma (30 s). Entre bloques, 10 s de pausa.')}</p>{/if}
  </fieldset>

  {#if s.mode !== 'guided'}
    <div>
      <fieldset>
        <legend>{tr('Ejercicios')}</legend>
        {@render chips('ex', EX)}
        <p class="hint">{tr('Memoria: suena, unos segundos de silencio y la cantas; a veces te pide la tónica sin oírla. Grados: te digo un grado de la tonalidad y lo cantas. Intervalos: cantas la nota de partida y saltas. Dos a la vez: suenan dos notas juntas y cantas la de arriba o la de abajo. Si no marcas el calentamiento, la ronda empieza con una sirena suave. Eco: el acorde y una frase de cuatro notas que repites.')}</p>
      </fieldset>
      <fieldset>
        <legend>{tr('Ronda')}</legend>
        {@render chips('len', [[5, tr('5 ejercicios')], [10, '10'], [20, '20']])}
      </fieldset>
    </div>
  {/if}

  <fieldset>
    <legend>{tr('Intervalos')}</legend>
    {@render chips('ints', INTS, 'int-chips')}
    {@render chips('dir', [['both', tr('Suben y bajan')], ['up', tr('Solo suben')], ['down', tr('Solo bajan')]])}
    <p class="hint">{tr('Para empezar: 2ª mayor, 3ª mayor, 5ª y octava. Los que más fallas salen más a menudo.')}</p>
  </fieldset>

  <fieldset>
    <legend>{tr('Tonalidad')}</legend>
    {@render chips('scales', [['major', tr('Mayor')], ['minor', tr('Menor natural')], ['harm', tr('Menor armónica')]])}
    <div class="toggles">
      {@render toggle('tonal', tr('Toda la ronda en la misma tonalidad, empezando con una cadencia'))}
    </div>
  </fieldset>

  <fieldset>
    <legend>{tr('Sonido')}</legend>
    {@render chips('tone', [['piano', tr('Piano')], ['organ', tr('Tono sostenido')]])}
    <div class="toggles">
      {@render toggle('phones', tr('Uso auriculares: el micro no oye el piano y puedo cantar con dron'))}
      {@render toggle('drone', tr('Dron de tónica y quinta en grados, escalas y arpegios'), !s.phones)}
    </div>
    {@render chips('droneVol', [[0.12, tr('Dron suave')], [0.2, tr('Dron medio')], [0.32, tr('Dron fuerte')]])}
    <p class="hint">{tr('Un tono sostenido es más fácil de igualar que una nota de piano que se apaga. Sin auriculares, el micro deja de escuchar mientras suena el piano. Con auriculares, deja una oreja destapada: si no te oyes, empujas.')}</p>
  </fieldset>

  <fieldset>
    <legend>{tr('Ver la línea')}</legend>
    {@render chips('blind', [['off', tr('Siempre')], ['auto', tr('A ciegas a partir de la 4ª ronda')], ['on', tr('Siempre a ciegas')]])}
    <p class="hint">{tr('A ciegas no ves la línea ni los cents mientras cantas: aparecen al terminar cada ejercicio. Si no, acabas afinando con los ojos, y eso no te sirve sin pantalla.')}</p>
  </fieldset>

  <fieldset>
    <legend>{tr('Sostener')}</legend>
    {@render chips('hold', [[0.6, tr('Corto')], [0.8, tr('Normal')], [1.5, tr('Largo')]])}
    <p class="hint">{tr('Una nota se da por cantada cuando la sostienes ese tiempo: una nota sola o un intervalo, 1 / 1,5 / 2 s; cada nota de una escala, un arpegio o el eco, 0,5 / 0,6 / 0,8 s. Se sigue midiendo mientras la mantengas, hasta 3 s: así se ve si se cae.')}</p>
  </fieldset>

  <fieldset class="toggles">
    <legend>{tr('Comprobar')}</legend>
    {@render toggle('check', tr('Al acabar cada ejercicio, tocar lo correcto en el piano (si fallas una nota, suena siempre)'))}
    {@render toggle('anyOct', tr('La primera nota me vale en cualquier octava'))}
  </fieldset>

  <fieldset>
    <legend>{tr('Nombres')}</legend>
    {@render chips('names', [['solfege', 'Do Re Mi'], ['letters', 'C D E']])}
  </fieldset>

  <div class="start-row">
    <button type="button" class="start" disabled={store.problems.length > 0} onclick={() => app.sing()}>{tr('Empezar a cantar')} <kbd>Enter</kbd></button>
    <button type="button" class="ghost" onclick={() => app.tune()}>{tr('Afinador libre y tesitura')}</button>
  </div>
  <p class="hint warn" aria-live="polite">{store.problems.join(' ')}</p>
</form>
