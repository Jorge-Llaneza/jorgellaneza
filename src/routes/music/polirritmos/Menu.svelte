<script>
  import { STEPS, bigOf } from './course.js';
  import { ROUTE } from './data.js';
  import Glyph from './Glyph.svelte';
  import Row from './Row.svelte';

  let { app } = $props();
  const { progress } = app, next = progress.next();
  const measured = Object.values(progress.lat).some((v) => v);
</script>

<section class="screen" data-active="true">
  <h1 tabindex="-1" {@attach app.heading}>Poli&shy;rritmos</h1>
  <p class="lead">Dos ritmos a la vez, uno en cada mano. Escuchas, tocas una mano, tocas la otra, las juntas y al final te quitan la guía. Cada toma dice qué golpe se te va y cuántos milisegundos.</p>
  <div class="next">
    <Glyph id={next.id} />
    <div><p class="why">{next.why}</p><p class="what">{bigOf(next.id)} · {next.step ? STEPS[next.step].name : 'escúchalo'}</p><p class="why">{progress.bpmOf(next.id)} pulsos por minuto</p></div>
    <button class="btn primary" type="button" onclick={() => (next.step ? app.goPlay(next.id, next.step) : app.goItem(next.id))}>{next.rest ? 'Subir tempo' : Object.keys(progress.items).length ? 'Seguir' : 'Empezar'}</button>
  </div>
  <div>
    {#each ROUTE as f}
      <section class="family"><div><h2>{f.title}</h2><p>{f.note}</p></div><ul class="rows">{#each f.items as { id }}<Row {id} {progress} />{/each}</ul></section>
    {/each}
  </div>
  <div class="extras">
    <a class="extra" href="#/lab"><strong>Laboratorio</strong><span>Monta el tuyo: cualquier división hasta 16, con tercera voz, desplazado o por grupos (2+2+3 contra 2).</span></a>
    <a class="extra" href="#/oido"><strong>De oído</strong><span>Suena un polirritmo y dices cuál es. Diez preguntas.</span></a>
    <a class="extra" href="#/ajustes"><strong>Ajustes</strong><span>Sonido, teclado MIDI y retardo de los auriculares. <em>{measured ? '' : 'Si usas Bluetooth, mide el retardo antes de empezar.'}</em></span></a>
  </div>
</section>
