<script>
  let { app } = $props();
  const { items, results, mode } = app.session, { plus, minus } = app.S.settings;
  const ok = results.filter((r) => r.ok).length, blank = results.filter((r) => r.blank).length, wrong = results.length - ok - blank;
  const grade = Math.max(0, ok * plus - wrong * minus) / (results.length * plus) * 10;
  const failed = items.filter((_, i) => !results[i].ok);
</script>

<h1>Resultado de la sesión</h1>
<div class="grid g3"><div class="card"><div class="small muted">Aciertos</div><div class="kpi" style="color:var(--ok)">{ok}</div></div>
  <div class="card"><div class="small muted">Fallos / blancos</div><div class="kpi">{wrong} / {blank}</div></div>
  <div class="card"><div class="small muted">Nota equivalente (+{plus}/−{minus})</div><div class="kpi" style:color={grade >= 8 ? 'var(--ok)' : 'var(--warn)'}>{grade.toFixed(1)}</div></div></div>
{#if failed.length}<div class="card"><h3 style="margin-top:0">Repasa ahora lo que fallaste (volverá a salirte pronto)</h3>{#each failed as q}<p><b>{q.q}</b><br><span style="color:var(--ok)">✔ {q.o[q.a]}</span><br><span class="small muted">{q.e}</span></p>{/each}</div>
{:else}<div class="card"><p>🎯 ¡Sesión perfecta! Estas preguntas volverán más espaciadas.</p></div>{/if}
<div class="row"><button class="btn" onclick={() => app.practise(mode === 'due' && !app.dueQ.length ? 'smart' : mode)}>Otra sesión</button><button class="btn ghost" onclick={() => app.go('home')}>Volver al inicio</button></div>
