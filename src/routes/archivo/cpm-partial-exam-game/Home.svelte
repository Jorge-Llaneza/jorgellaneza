<script>
  import Calibration from '#lib/study/components/Calibration.svelte';
  import TopicMastery from '#lib/study/components/TopicMastery.svelte';

  let { app } = $props();
  const { S, T } = $derived(app);
  const g = $derived(app.predicted), days = $derived(app.daysLeft), next = $derived(app.nextStep);
  const seen = $derived(app.questions.filter((q) => app.seenQ(q.id).seen).length);
  const breakEven = $derived(S.settings.minus / (S.settings.plus + S.settings.minus));
  let sure = $state(false); // «Borrar todo» pulsado una vez
</script>

<h1>Tu panel de estudio</h1>
<div class="card next"><div class="small muted">SIGUIENTE PASO RECOMENDADO</div><h2 style="margin:.2em 0">{next.t}</h2><p class="muted">{next.d}</p><button class="btn" onclick={next.a}>{next.b} →</button></div>
<div class="grid g3">
  <div class="card"><div class="small muted">Nota estimada</div><div class="kpi" style:color={g >= 8 ? 'var(--ok)' : g >= 5 ? 'var(--warn)' : 'var(--ko)'}>{g.toFixed(1)} <small>/ 10</small></div>
    <div class="bar" style="margin-top:8px;position:relative"><i style:width="{g * 10}%" style:background={g >= 8 ? 'var(--ok)' : 'var(--accent)'}></i></div>
    <div class="small muted" style="margin-top:4px">Objetivo: 8,0 · {g >= 8 ? '¡vas por encima!' : 'te faltan ' + (8 - g).toFixed(1)}</div></div>
  <div class="card"><div class="small muted">Examen</div>
    <div class="kpi">{#if days == null}—{:else if days < 0}Pasado{:else}{days} <small>días</small>{/if}</div>
    <label class="small muted">Fecha: <input type="date" value={S.settings.examDate} onchange={(e) => { S.settings.examDate = e.target.value; app.save(); }}></label></div>
  <div class="card"><div class="small muted">Progreso</div><div class="kpi">{seen}<small>/{app.questions.length} preguntas vistas</small></div>
    <div class="small muted">{app.dueQ.length} preguntas y {app.againF} flashcards pendientes de repaso</div></div>
</div>
<div class="card"><h2 style="margin-top:0">Dominio por tema</h2>
  {#each app.topicKeys as t}<TopicMastery {app} {t} margin="10px 0" readTag="leído" read="Leer" practise="Practicar" />{/each}
  <p class="small muted">Una pregunta cuenta como dominada cuando la aciertas 3 veces seguidas en repasos espaciados.</p>
</div>
<div class="grid g2">
  <div class="card"><h2 style="margin-top:0">Tu calibración</h2>
    <p class="small muted">¿Aciertas cuando dices que estás seguro? Responder solo compensa si tu tasa de acierto supera el <b>{Math.round(breakEven * 100)}%</b> (con +{S.settings.plus}/−{S.settings.minus}).</p>
    <Calibration conf={S.conf} head={['Cuando dices…', 'Aciertas', 'Respuestas']} names={T} {breakEven} /></div>
  <div class="card"><h2 style="margin-top:0">Simulacros</h2>
    {#if S.sims.length}
      <div class="hist">{#each S.sims.slice(-10) as s}<div style:height="{Math.max(4, s.grade * 9)}px" style:background={s.grade >= 8 ? 'var(--ok)' : 'var(--accent)'} title={new Date(s.date).toLocaleDateString()}><span>{s.grade.toFixed(1)}</span></div>{/each}</div>
      <p class="small muted">Últimas notas (verde = 8 o más).</p>
    {:else}<p class="muted">Aún no has hecho ninguno. Cuando domines más del 70% de cada tema, haz uno al día.</p>{/if}
    <button class="btn ghost sm" onclick={() => app.go('exam')}>Ir a Simulacro</button></div>
</div>
<div class="card"><h2 style="margin-top:0">Cómo funciona esta web</h2>
  <ol class="tight">
    <li><b>Aprender</b>: lee un tema (resumen + diagrama + trampas) y haz su test <b>en el momento</b>.</li>
    <li><b>Practicar → Repaso inteligente</b> cada día: mezcla temas y te enseña primero lo que estás a punto de olvidar.</li>
    <li><b>Flashcards</b> para datos sueltos (autores, fechas, tiempos, métodos de listeners).</li>
    <li><b>Cálculos</b>: Fitts, Hick, Power law, GOMS y Human Processor con problemas infinitos resueltos paso a paso.</li>
    <li><b>Simulacro</b> con tiempo y puntuación +4/−1, y al final un análisis de qué habría pasado si dejas en blanco las dudosas.</li>
  </ol>
  <p class="small muted">El progreso se guarda en este navegador. Atajos: <span class="kbd">1</span>–<span class="kbd">5</span> eligen opción, <span class="kbd">Q</span>/<span class="kbd">W</span>/<span class="kbd">E</span> la seguridad, <span class="kbd">Intro</span> pasa a la siguiente y <span class="kbd">Espacio</span> gira la flashcard.</p>
  <button class={['btn ghost sm', { ko: sure }]} onclick={() => (sure ? app.reset() : (sure = true))}>{sure ? '¿Seguro? Pulsa otra vez para borrar' : 'Borrar todo el progreso'}</button>
</div>
