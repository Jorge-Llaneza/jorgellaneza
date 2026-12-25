<script>
  import TopicDot from '#lib/study/components/TopicDot.svelte';
  import { tr } from './i18n.js';

  let { app } = $props();
  const due = $derived(app.dueQ.length), wrong = $derived(app.wrongQ.length);
</script>

<h1>{tr('Practicar')}</h1>
<p class="muted">{tr('Sesiones de 10 preguntas con feedback inmediato. Antes de ver la solución te pido tu nivel de seguridad: así aprendes cuándo te conviene dejar una pregunta en blanco.')}</p>
<div class="grid g2">
  <div class="card"><h3 style="margin-top:0">{tr('🔀 Repaso inteligente')} <span class="tag">{tr('recomendado')}</span></h3><p class="small muted">{tr('Mezcla temas: primero lo pendiente de repaso, después lo nuevo de tus temas más flojos.')}</p><button class="btn" onclick={() => app.practise('smart')}>{tr('Empezar')}</button></div>
  <div class="card"><h3 style="margin-top:0">{tr('⏰ Pendientes de repaso')}</h3><p class="small muted">{tr('{due} preguntas en su momento óptimo de repaso.', { due })}</p><button class="btn ghost" disabled={!due} onclick={() => app.practise('due')}>{tr('Repasar')}</button></div>
  <div class="card"><h3 style="margin-top:0">{tr('❌ Mis fallos')}</h3><p class="small muted">{tr('{wrong} preguntas falladas que aún no dominas.', { wrong })}</p><button class="btn ghost" disabled={!wrong} onclick={() => app.practise('wrong')}>{tr('Repasar fallos')}</button></div>
  <div class="card"><h3 style="margin-top:0">{tr('📚 Por tema')}</h3><div class="row">{#each app.topicKeys as t}<button class="btn ghost sm" onclick={() => app.practise(t)}><TopicDot topic={app.topics[t]} />{app.topics[t].short} ({app.ofTopic(t).length})</button>{/each}</div></div>
</div>
