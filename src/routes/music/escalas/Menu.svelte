<script>
  import Chips from '#lib/music/Chips.svelte';
  import { clamp } from '#lib/math.js';
  import { KEY, KEYS, keyFor, keyName } from './analysis.js';
  import ScaleMap from './ScaleMap.svelte';
  import { DYN_NAMES, LADDER_STEP } from './spec.js';

  let { app } = $props();
  const s = $derived(app.settings);
  const WHITE = ['C', 'G', 'D', 'A', 'E', 'B', 'F'];

  // With minors on, the tonics that change name (Re♭ → Do♯ menor) show both.
  const tonics = $derived(KEYS.map(({ id, l }) => {
    const minor = keyFor('harm', id), both = (s.kinds.includes('harm') || s.kinds.includes('mel')) && KEY[minor].l !== l;
    return [id, keyName(id, s.names) + (both ? ' / ' + keyName(minor, s.names) : '')];
  }));
  const tempoHint = $derived(s.bpmMin === s.bpmMax ? `Siempre a ♩=${s.bpmMin}.`
    : s.tempoMode === 'ladder' ? `Cada escala empieza a ♩=${s.bpmMin} y guarda su tempo: sube ${LADDER_STEP} cuando sale limpia (todas las notas y 80 o más en intensidad y ritmo), baja ${LADDER_STEP} si sale floja, hasta ♩=${s.bpmMax}.`
    : `Cada escala sale con un tempo al azar entre ${s.bpmMin} y ${s.bpmMax}.`);
  const METRO_HINT = {
    always: 'El ritmo se puntúa por lo regular que es el intervalo entre notas y si mantienes el tempo; la distancia al clic se enseña pero no resta.',
    countin: 'Tras la cuenta, sigues solo: se puntúa lo regular que es el intervalo entre notas y si mantienes el tempo pedido.',
    mix: 'Te digo antes de cada escala si habrá clic o no.',
  };
  const DYNS = Object.entries(DYN_NAMES).map(([value, title]) => ({ value, title }));

  // An emptied or unreadable box goes back to what it was, without touching the other one.
  function setBpm(name, el) {
    if (el.value.trim() !== '' && Number.isFinite(+el.value)) app.set(name, clamp(Math.round(+el.value), 30, 220));
    el.value = s[name];
  }
</script>

{#snippet chips(name, options, text = null)}<Chips {name} {options} {text} value={s[name]} onchange={(v) => app.set(name, v)} />{/snippet}
{#snippet dyn({ value })}<i class="dyn">{value}</i>{/snippet}
{#snippet bpm(name, label)}<label>{label} <span class="note-sym">&#x2669;</span>=<input type="number" {name} min="30" max="220" step="2" inputmode="numeric" value={s[name]} onchange={(e) => setBpm(name, e.currentTarget)}></label>{/snippet}

<section class="screen" data-active="true" aria-labelledby="menu-title">
  <header class="masthead">
    <p class="eyebrow">Escalas · teclado MIDI</p>
    <h1 id="menu-title">Que todas las notas<br><em>pesen lo mismo.</em></h1>
    <p class="lead">Te digo una escala, un tempo y una mano. La tocas en tu teclado MIDI y te enseño, nota a nota, con qué fuerza la tocaste, si cayó en su sitio y cuánto la ligaste con la siguiente. El pulgar que pega de más se ve a la primera.</p>
    <p class={['midi-line', { warn: app.midi.warn }]} aria-live="polite">{app.loaded ? app.midi.text : ''}</p>
  </header>

  <div class="menu-grid">
    <form class="settings" onsubmit={(e) => e.preventDefault()}>
      <fieldset>
        <legend>Tonalidades</legend>
        <Chips id="key-chips" name="keys" options={tonics} value={s.keys} onchange={(v) => app.set('keys', v)} />
        <p class="hint"><button type="button" class="link-btn" onclick={() => app.set('keys', KEYS.map((k) => k.id))}>Todas</button> · <button type="button" class="link-btn" onclick={() => app.set('keys', WHITE)}>Solo las de teclas blancas (Do, Sol, Re, La, Mi, Si, Fa)</button></p>
      </fieldset>

      <fieldset>
        <legend>Escala</legend>
        {@render chips('kinds', [['major', 'Mayor'], ['harm', 'Menor armónica'], ['mel', 'Menor melódica'], ['chrom', 'Cromática']])}
        <p class="hint">{s.kinds.includes('mel')
          ? 'La melódica sube con la 6.ª y la 7.ª alzadas y baja natural. Solo sale con tónica en tecla blanca: en las demás la digitación cambia de subida a bajada.'
          : 'La cromática empieza en la tonalidad que salga: 3 en las negras, 1 en las blancas y 2 donde se juntan dos blancas.'}</p>
      </fieldset>

      <fieldset>
        <legend>Mano</legend>
        {@render chips('hands', [['r', 'Derecha'], ['l', 'Izquierda'], ['b', 'Las dos, a una octava'], ['c', 'Las dos, por movimiento contrario']])}
        <p class="hint">Si marcas varias, cada escala te toca con una al azar. En movimiento contrario las dos manos salen de la tónica (los dos pulgares en la misma tecla) y se abren; cada una con su digitación de siempre.</p>
      </fieldset>

      <fieldset>
        <legend>Extensión</legend>
        {@render chips('octs', [[1, '1 octava'], [2, '2 octavas'], [3, '3 octavas']])}
        {@render chips('dir', [['updown', 'Sube y baja'], ['up', 'Solo sube']])}
      </fieldset>

      <fieldset>
        <legend>Figura</legend>
        {@render chips('subs', [[1, 'Negras'], [2, 'Corcheas'], [3, 'Tresillos'], [4, 'Semicorcheas']])}
      </fieldset>

      <fieldset>
        <legend>Tempo</legend>
        {@render chips('tempoMode', [['random', 'Al azar en el rango'], ['ladder', 'Escalera: sube cuando sale limpia']])}
        <div class="tempo-row">
          {@render bpm('bpmMin', 'de')}
          {@render bpm('bpmMax', 'a')}
        </div>
        <p class="hint">{tempoHint}</p>
      </fieldset>

      <fieldset>
        <legend>Dinámica</legend>
        {@render chips('dyns', DYNS, dyn)}
        <p class="hint">Tocar suave cuesta más ser regular. Cada dinámica se compara con tus tomas en esa misma dinámica, y te aviso si tu pp suena como tu mf.</p>
      </fieldset>

      <fieldset>
        <legend>Forma</legend>
        {@render chips('shape', [['flat', 'Plana'], ['free', 'Con crescendo o diminuendo']])}
        <p class="hint">{s.shape === 'flat'
          ? 'Todas las notas igual de fuertes: un crescendo cuenta como desigualdad.'
          : 'Puedes hacer crescendo o diminuendo: se mide lo regular que es cada nota alrededor de esa línea.'}</p>
      </fieldset>

      <fieldset>
        <legend>Articulación</legend>
        {@render chips('arts', [['legato', 'Legato'], ['nonlegato', 'Non legato'], ['staccato', 'Staccato']])}
        <p class="hint">La misma escala con otra articulación es otra forma de trabajar la igualdad. Non legato: un silencio corto entre notas; staccato: cada nota la mitad o menos de su valor.</p>
      </fieldset>

      <fieldset>
        <legend>Metrónomo</legend>
        {@render chips('metro', [['always', 'Suena mientras toco'], ['countin', 'Solo cuenta 4 y calla'], ['mix', 'A veces uno, a veces otro']])}
        <p class="hint">{METRO_HINT[s.metro]}</p>
      </fieldset>

      <fieldset>
        <legend>Nombres</legend>
        {@render chips('names', [['solfege', 'Do Re Mi'], ['letters', 'C D E']])}
      </fieldset>

      <fieldset class="toggles">
        <legend>Sonido</legend>
        <label><input type="checkbox" name="sound" checked={!!s.sound} onchange={(e) => app.set('sound', e.currentTarget.checked)}> <span>Hacer sonar lo que toco (para teclados que no suenan solos)</span></label>
      </fieldset>

      <button type="button" class="start" id="start" onclick={() => app.begin()}>Dame una escala <kbd>Enter</kbd></button>
    </form>

    <aside class="side">
      <ScaleMap {app} />

      <section class="how" aria-labelledby="how-title">
        <h2 id="how-title">Qué se mide</h2>
        <dl>
          <dt>Intensidad</dt>
          <dd>Cuánto se aparta la velocity MIDI de cada nota de la típica de su mano, medido en decibelios: el volumen crece más o menos con el cuadrado de la velocity, así que una unidad pesa más tocando suave. Con 0,6 dB de desviación (por debajo de lo que se oye) es un 100; con 4 dB, un 0. La primera nota no cuenta, y un acento ligero en cada tiempo se señala pero no resta. Como cada teclado tiene su curva de velocity, la referencia de verdad es tu propio historial en ese teclado.</dd>
          <dt>Ritmo</dt>
          <dd>Lo regular que es el intervalo entre una nota y la siguiente, en proporción al tempo. Un pianista profesional varía unos 8 ms en semicorcheas a &#x2669;=120 y unos 35 ms en negras a 60: eso es un 100. Resta también no mantener el tempo pedido o acelerar y frenar. Ir un poco por delante del clic es normal y no cuenta.</dd>
          <dt>Articulación</dt>
          <dd>Cuánto sigue pulsada cada tecla después de tocar la siguiente, como parte del intervalo entre las dos (o el silencio que queda). En legato cuenta sobre todo que se mantenga igual de nota a nota; en non legato y staccato, además, que caiga en su sitio: un silencio corto, o la nota durando la mitad o menos.</dd>
          <dt>Global</dt>
          <dd>Intensidad 50 %, ritmo 30 % y articulación 20 % a velocidad moderada. Deprisa (de 4 a 8 notas por segundo) lo desigual que se oye es sobre todo el ritmo, así que pasa a 35 % intensidad y 45 % ritmo.</dd>
          <dt>Notas</dt>
          <dd>Las equivocadas y las que faltan se señalan y no entran en las medidas, pero en una escala una nota falsa pesa: la nota global se multiplica por la proporción de notas bien al cubo (1 mal de 29: un 10 % menos). La octava da igual: si tu teclado está transpuesto, se ajusta solo.</dd>
        </dl>
      </section>
    </aside>
  </div>
</section>
