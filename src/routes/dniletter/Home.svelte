<script>
  import { totalTime } from './game.svelte.js';
  import Strip from './Strip.svelte';
  import { tr } from './i18n.js';

  let { game, tableOpen = $bindable() } = $props();
  const map = $derived(game.stats.perR.map((s, r) => ({ r, ms: s.n ? s.ema : null, err: s.err > 0 })));
  const played = $derived(game.stats.perR.some((s) => s.n));
</script>

<section class="screen" data-active="true" aria-labelledby="intro-title">
  <p class="eyebrow">{tr('DNI · NIE · módulo 23')}</p>
  <h1 id="intro-title">{tr('¿Qué letra')}<br>{tr('le toca al')} <span class="ink-num">17</span>?</h1>
  <p class="lead">{tr('Divides el número del DNI entre 23 y el resto decide la letra. Aquí sólo entrenas el último paso: ves el resto, tecleas la letra. El cronómetro arranca cuando aparece el número y se para con tu primera tecla.')}</p>

  <fieldset class="source">
    <legend>{tr('Qué te enseño')}</legend>
    <label><input type="radio" name="source" value="mod" bind:group={game.source}> <span>{tr('El resto (0–22)')}</span></label>
    <label><input type="radio" name="source" value="dni" bind:group={game.source}> <span>{tr('El DNI entero (8 cifras)')}</span></label>
  </fieldset>

  <div class="modes">
    <button class="mode mode-main" onclick={() => game.play('round')}>
      <kbd>1</kbd>
      <strong>{tr('Ronda de 23')}</strong>
      <span>{tr('Los 23 restos, cada uno una vez, en orden aleatorio. Un fallo vuelve a salir tres turnos después.')}</span>
      <em class="best">{game.best('round') ? tr('Mejor: {a}', { a: totalTime(game.best('round')) }) : ''}</em>
    </button>
    <button class="mode" onclick={() => game.play('sprint')}>
      <kbd>2</kbd>
      <strong>{tr('Sprint 60 s')}</strong>
      <span>{tr('Todos los aciertos que puedas en un minuto.')}</span>
      <em class="best">{game.best('sprint') ? tr('Mejor: {a} aciertos', { a: game.best('sprint') }) : ''}</em>
    </button>
    <button class="mode" onclick={() => game.play('weak')}>
      <kbd>3</kbd>
      <strong>{tr('Puntos flojos')}</strong>
      <span>{tr('25 preguntas, sesgadas hacia los restos en los que más tardas o fallas.')}</span>
    </button>
  </div>

  <section class="map" aria-labelledby="map-title">
    <div class="map-head">
      <h2 id="map-title">{tr('Tu mapa')}</h2>
      {#if played}<button class="link" type="button" onclick={() => game.clear()}>{tr('Borrar historial')}</button>{/if}
    </div>
    <p class="map-note">{played
      ? tr('Tiempo típico por resto (media móvil de tus últimas respuestas, en ms). Color más intenso = más lento; subrayado = lo has fallado alguna vez.')
      : tr('Aún no hay datos. Juega una ronda y aquí verás en qué restos te atascas.')}</p>
    <Strip items={map} />
  </section>

  <details class="table" bind:open={tableOpen}>
    <summary>{tr('Ver la tabla completa')}</summary>
    <p class="table-string" aria-label="T R W A G, M Y F P D, X B N J Z, S Q V H L, C K E">TRWAG MYFPD XBNJZ SQVHL CKE</p>
    <Strip items={game.stats.perR.map((_, r) => ({ r }))} times={false} />
    <p class="table-note">{tr('La I, la Ñ, la O y la U no se usan: se confunden con 1, N, 0 y V. Para un NIE, cambia X por 0, Y por 1 y Z por 2 antes de dividir.')}</p>
  </details>
</section>
