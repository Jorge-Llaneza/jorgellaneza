<script>
  import { focus } from './focus.js';
  import { tr } from './i18n.js';

  let { app } = $props();
</script>

<h1 tabindex="-1" {@attach focus}>{tr('{n} de {total} bien', { n: app.clean, total: app.queue.length })}</h1>
<p>{app.clean === app.queue.length ? tr('Vuelven a partir de mañana.') : tr('Lo que ha fallado vuelve en las próximas rondas.')}</p>
<div class="row-actions">
  <button class="main" id="again" onclick={() => app.open(app.round)}>{tr('Otra ronda')}</button>
  <button id="to-menu" onclick={app.menu}>{tr('Volver al menú')}</button>
</div>
