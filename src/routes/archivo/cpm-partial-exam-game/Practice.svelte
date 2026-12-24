<script>
  import TopicDot from '#lib/study/components/TopicDot.svelte';

  let { app } = $props();
  const due = $derived(app.dueQ.length), wrong = $derived(app.wrongQ.length);
</script>

<h1>Practicar</h1>
<p class="muted">Sesiones de 10 preguntas con feedback inmediato. Antes de ver la solución te pido tu nivel de seguridad: así aprendes cuándo te conviene dejar una pregunta en blanco.</p>
<div class="grid g2">
  <div class="card"><h3 style="margin-top:0">🔀 Repaso inteligente <span class="tag">recomendado</span></h3><p class="small muted">Mezcla temas: primero lo pendiente de repaso, después lo nuevo de tus temas más flojos.</p><button class="btn" onclick={() => app.practise('smart')}>Empezar</button></div>
  <div class="card"><h3 style="margin-top:0">⏰ Pendientes de repaso</h3><p class="small muted">{due} preguntas en su momento óptimo de repaso.</p><button class="btn ghost" disabled={!due} onclick={() => app.practise('due')}>Repasar</button></div>
  <div class="card"><h3 style="margin-top:0">❌ Mis fallos</h3><p class="small muted">{wrong} preguntas falladas que aún no dominas.</p><button class="btn ghost" disabled={!wrong} onclick={() => app.practise('wrong')}>Repasar fallos</button></div>
  <div class="card"><h3 style="margin-top:0">📚 Por tema</h3><div class="row">{#each app.topicKeys as t}<button class="btn ghost sm" onclick={() => app.practise(t)}><TopicDot topic={app.topics[t]} />{app.topics[t].short} ({app.ofTopic(t).length})</button>{/each}</div></div>
</div>
