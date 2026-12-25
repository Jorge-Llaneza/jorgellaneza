<script>
  import { localeOf } from '#lib/lang.js';
  import Calibration from '#lib/study/components/Calibration.svelte';
  import TopicMastery from '#lib/study/components/TopicMastery.svelte';
  import { tr } from './i18n.js';

  let { app } = $props();
  const { S, T } = $derived(app);
  const g = $derived(app.predicted), days = $derived(app.daysLeft), next = $derived(app.nextStep);
  const seen = $derived(app.questions.filter((q) => app.seenQ(q.id).seen).length);
  const breakEven = $derived(S.settings.minus / (S.settings.plus + S.settings.minus));
  let sure = $state(false); // «Borrar todo» pulsado una vez
</script>

<h1>{tr('Tu panel de estudio')}</h1>
<div class="card next"><div class="small muted">{tr('SIGUIENTE PASO RECOMENDADO')}</div><h2 style="margin:.2em 0">{next.t}</h2><p class="muted">{next.d}</p><button class="btn" onclick={next.a}>{next.b} →</button></div>
<div class="grid g3">
  <div class="card"><div class="small muted">{tr('Nota estimada')}</div><div class="kpi" style:color={g >= 8 ? 'var(--ok)' : g >= 5 ? 'var(--warn)' : 'var(--ko)'}>{g.toFixed(1)} <small>/ 10</small></div>
    <div class="bar" style="margin-top:8px;position:relative"><i style:width="{g * 10}%" style:background={g >= 8 ? 'var(--ok)' : 'var(--accent)'}></i></div>
    <div class="small muted" style="margin-top:4px">{tr('Objetivo: 8,0 · {a}', { a: g >= 8 ? tr('¡vas por encima!') : tr('te faltan ') + (8 - g).toFixed(1) })}</div></div>
  <div class="card"><div class="small muted">{tr('Examen')}</div>
    <div class="kpi">{#if days == null}—{:else if days < 0}{tr('Pasado')}{:else}{days} <small>{tr('días')}</small>{/if}</div>
    <label class="small muted">{tr('Fecha:')} <input type="date" value={S.settings.examDate} onchange={(e) => { S.settings.examDate = e.target.value; app.save(); }}></label></div>
  <div class="card"><div class="small muted">{tr('Progreso')}</div><div class="kpi">{seen}<small>{tr('/{length} preguntas vistas', { length: app.questions.length })}</small></div>
    <div class="small muted">{tr('{length} preguntas y {againF} flashcards pendientes de repaso', { length: app.dueQ.length, againF: app.againF })}</div></div>
</div>
<div class="card"><h2 style="margin-top:0">{tr('Dominio por tema')}</h2>
  {#each app.topicKeys as t}<TopicMastery {app} {t} margin="10px 0" readTag={tr('leído')} read={tr('Leer')} practise={tr('Practicar')} />{/each}
  <p class="small muted">{tr('Una pregunta cuenta como dominada cuando la aciertas 3 veces seguidas en repasos espaciados.')}</p>
</div>
<div class="grid g2">
  <div class="card"><h2 style="margin-top:0">{tr('Tu calibración')}</h2>
    <p class="small muted">{tr('¿Aciertas cuando dices que estás seguro? Responder solo compensa si tu tasa de acierto supera el')} <b>{Math.round(breakEven * 100)}%</b> {tr('(con +{plus}/−{minus}).', { plus: S.settings.plus, minus: S.settings.minus })}</p>
    <Calibration conf={S.conf} head={[tr('Cuando dices…'), tr('Aciertas'), tr('Respuestas')]} names={T} {breakEven} /></div>
  <div class="card"><h2 style="margin-top:0">{tr('Simulacros')}</h2>
    {#if S.sims.length}
      <div class="hist">{#each S.sims.slice(-10) as s}<div style:height="{Math.max(4, s.grade * 9)}px" style:background={s.grade >= 8 ? 'var(--ok)' : 'var(--accent)'} title={new Date(s.date).toLocaleDateString(localeOf('es'))}><span>{s.grade.toFixed(1)}</span></div>{/each}</div>
      <p class="small muted">{tr('Últimas notas (verde = 8 o más).')}</p>
    {:else}<p class="muted">{tr('Aún no has hecho ninguno. Cuando domines más del 70% de cada tema, haz uno al día.')}</p>{/if}
    <button class="btn ghost sm" onclick={() => app.go('exam')}>{tr('Ir a Simulacro')}</button></div>
</div>
<div class="card"><h2 style="margin-top:0">{tr('Cómo funciona esta web')}</h2>
  <ol class="tight">
    <li><b>{tr('Aprender')}</b>{tr(': lee un tema (resumen + diagrama + trampas) y haz su test')} <b>{tr('en el momento')}</b>.</li>
    <li><b>{tr('Practicar → Repaso inteligente')}</b> {tr('cada día: mezcla temas y te enseña primero lo que estás a punto de olvidar.')}</li>
    <li><b>{tr('Flashcards')}</b> {tr('para datos sueltos (autores, fechas, tiempos, métodos de listeners).')}</li>
    <li><b>{tr('Cálculos')}</b>{tr(': Fitts, Hick, Power law, GOMS y Human Processor con problemas infinitos resueltos paso a paso.')}</li>
    <li><b>{tr('Simulacro')}</b> {tr('con tiempo y puntuación +4/−1, y al final un análisis de qué habría pasado si dejas en blanco las dudosas.')}</li>
  </ol>
  <p class="small muted">{tr('El progreso se guarda en este navegador. Atajos:')} <span class="kbd">1</span>–<span class="kbd">5</span> {tr('eligen opción,')} <span class="kbd">Q</span>/<span class="kbd">W</span>/<span class="kbd">E</span> {tr('la seguridad,')} <span class="kbd">{tr('Intro')}</span> {tr('pasa a la siguiente y')} <span class="kbd">{tr('Espacio')}</span> {tr('gira la flashcard.')}</p>
  <button class={['btn ghost sm', { ko: sure }]} onclick={() => (sure ? app.reset() : (sure = true))}>{sure ? tr('¿Seguro? Pulsa otra vez para borrar') : tr('Borrar todo el progreso')}</button>
</div>
