<script>
  import TopicScores from '#lib/study/components/TopicScores.svelte';

  let { app } = $props();
  const E = app.exam, { right, wrong, blank, pts, max, grade, altGrade, hasFlags, per } = E.result;
</script>

<h1>Resultado del simulacro</h1>
<div class="grid g3"><div class="card"><div class="small muted">Nota</div><div class="kpi" style:color={grade >= 8 ? 'var(--ok)' : grade >= 5 ? 'var(--warn)' : 'var(--ko)'}>{grade.toFixed(2)}</div><div class="small muted">{pts} de {max} puntos</div></div>
  <div class="card"><div class="small muted">Aciertos / fallos / blancos</div><div class="kpi">{right} / {wrong} / {blank}</div></div>
  <div class="card"><div class="small muted">Si hubieras dejado en blanco las dudosas</div><div class="kpi">{hasFlags ? altGrade.toFixed(2) : '—'}</div><div class="small muted">{!hasFlags ? 'No marcaste ninguna como dudosa.' : altGrade > grade ? 'Te habría convenido dejarlas en blanco.' : altGrade < grade ? 'Hiciste bien en responderlas.' : 'Sin diferencia.'}</div></div></div>
<div class="card"><h3 style="margin-top:0">Por tema</h3><TopicScores {app} {per} name="Tema" /></div>
<div class="card"><h3 style="margin-top:0">Revisión</h3>{#each E.qs as q, k}{@const a = E.ans[k]}
  <div style="border-top:1px solid var(--border);padding:10px 0"><div class="small" style="font-weight:700" style:color={a == null ? 'var(--warn)' : a === q.a ? 'var(--ok)' : 'var(--ko)'}>{k + 1}. {a == null ? 'En blanco' : a === q.a ? 'Correcta' : 'Incorrecta'}{E.flag[k] ? ' · marcada como dudosa' : ''}</div>
    <div><b>{q.q}</b></div>{#if q.c}<pre>{q.c}</pre>{/if}{#if a != null && a !== q.a}<div style="color:var(--ko)">✘ Tu respuesta: {q.o[a]}</div>{/if}<div style="color:var(--ok)">✔ {q.o[q.a]}</div><div class="small muted">{q.e}</div></div>{/each}</div>
<div class="row"><button class="btn" onclick={() => app.show('exam')}>Otro simulacro</button><button class="btn ghost" onclick={() => app.practise('wrong')}>Repasar mis fallos</button></div>
