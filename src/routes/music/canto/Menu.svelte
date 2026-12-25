<script>
  import MicPick from './MicPick.svelte';
  import Progress from './Progress.svelte';
  import Settings from './Settings.svelte';
  import { tr } from './i18n.js';

  let { app } = $props();
</script>

<section class="screen" data-active="true" aria-labelledby="menu-title">
  <header class="masthead">
    <p class="eyebrow">{tr('Canto · micrófono')}</p>
    <h1 id="menu-title">{tr('El piano da la nota.')}<br><em>{tr('Tú la cantas.')}</em></h1>
    <p class="lead">{tr('Suena una nota, un intervalo o la cadencia de una tonalidad. La cantas y ves tu voz como una línea contra la franja de la nota: cuántos cents te quedas corto o te pasas, si la nota se mueve al sostenerla y si entras desde abajo. Con auriculares puedes cantar sobre un dron.')}</p>
    <p class={['mic-line', { warn: app.mic.line.warn }]} aria-live="polite">{app.mic.line.text}</p>
    <MicPick {app} test />
    {#if !app.mic.devices.some((d) => d.label)}<p class="hint">{tr('Los nombres de los micrófonos salen cuando le das permiso: pulsa «Probar».')}</p>{/if}
    <p class="hint">{tr('Un micro cerca de la boca (de diadema, o el móvil a 20–30 cm) te deja cantar a volumen de hablar, sin forzar.')}</p>
    <p class="voice-care">{tr('Canta de pie o sentado erguido, con la pantalla a la altura de los ojos. Si notas picor, ronquera o dolor, para; no practiques con la voz tomada. Bebe agua a sorbos.')}</p>
  </header>

  <div class="menu-grid">
    <Settings {app} />

    <aside class="side">
      <Progress store={app.store} />

      <section class="how" aria-labelledby="how-title">
        <h2 id="how-title">{tr('Qué se mide')}</h2>
        <dl>
          <dt>{tr('Cents')}</dt>
          <dd>{tr('Un semitono son 100 cents. Por debajo de unos 10 cuesta oír la diferencia; a partir de 25 suena desafinado. La franja oscura de la gráfica es ±10, la clara ±25.')}</dd>
          <dt>{tr('Afinación (70 %)')}</dt>
          <dd>{tr('El centro de tu voz mientras sostienes la nota, sin el ataque ni el deslizamiento de entrada. 10 cents o menos es un 100; 50 o más, un 0. Los intervalos se miden desde la nota que cantaste al empezar y los grados desde tu tónica, no desde el piano: si das la de partida baja y saltas bien, el intervalo está bien.')}</dd>
          <dt>{tr('Estabilidad (20 %)')}</dt>
          <dd>{tr('Cuánto se mueve la nota al sostenerla, con la voz suavizada (dos medias de 0,2 y 0,25 s): ±8 cents es un 100, ±35 un 0. El vibrato regular (de 4 a 8,5 Hz) casi no resta: el suavizado lo quita y se señala aparte. En notas de más de 1,2 s, también si se cae o se sube.')}</dd>
          <dt>{tr('Entrada (10 %)')}</dt>
          <dd>{tr('Lo que tardas desde que empiezas a cantar hasta estar en la nota: 0,4 s o menos es un 100, 2 s un 0. Sin prisa: mejor un ataque suave que uno de golpe. Si llegas resbalando desde abajo, te lo señalo.')}</dd>
          <dt>{tr('A la primera')}</dt>
          <dd>{tr('Si sostienes otra nota (a más de 50 cents), te lo digo y puedes buscar la buena durante 10 s, pero ya no cuenta como a la primera. La nota global se multiplica por 0,5 + 0,5 × la proporción a la primera.')}</dd>
          <dt>{tr('Con dron')}</dt>
          <dd>{tr('Sobre un dron, una 3ª mayor afinada «pura» queda 14 cents por debajo del piano. Las dos formas cuentan como afinadas.')}</dd>
          <dt>{tr('Octavas')}</dt>
          <dd>{tr('Do4 es el do central (numeración científica; en algunos conservatorios se llama Do3). Con «cualquier octava», la primera nota de cada ejercicio vale en otra octava; las siguientes tienen que seguir en esa, para que una 4ª hacia abajo no pase por una 5ª hacia arriba.')}</dd>
        </dl>
      </section>
    </aside>
  </div>
</section>
