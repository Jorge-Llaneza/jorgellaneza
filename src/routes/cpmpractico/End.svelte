<script>
  import { tr } from './i18n.js';

  let { app } = $props();
</script>

<h1>{tr('{n} de {total} a la primera', { n: app.clean, total: app.queue.length })}</h1>
<p>{app.clean === app.queue.length ? tr('Volverán dentro de unos días.') : tr('Lo que ha fallado sale lo primero en la siguiente ronda.')}</p>
<div class="row-actions">
  <button class="main" id="again" onclick={() => app.open(app.round)}>{tr('Otra ronda')}</button>
  <button id="to-menu" onclick={app.menu}>{tr('Volver al menú')}</button>
</div>
