<script>
  /** Resultado de la sesión. Solo cuenta la primera vez que salió cada pregunta. */
  let { app } = $props();
  const { T, S, X, session: P } = $derived(app);
  const firsts = $derived(P.items.map((q, i) => ({ q, r: P.results[i] })).filter(({ q }) => !q.again));
  const ok = $derived(firsts.filter(({ r }) => r.ok).length), blank = $derived(firsts.filter(({ r }) => r.blank).length);
  const grade = $derived(Math.max(0, firsts.reduce((s, { r }) => s + r.pts, 0)) / firsts.length * 10);
  const failed = $derived(firsts.filter(({ r }) => !r.ok).map(({ q }) => q));
</script>

<h1>{T.sessionResults}</h1>
<div class="grid g3"><div class="card"><div class="small muted">{T.right}</div><div class="kpi" style="color:var(--ok)">{ok}<small> / {firsts.length}</small></div></div>
  <div class="card"><div class="small muted">{T.wrongBlank}</div><div class="kpi">{firsts.length - ok - blank} / {blank}</div></div>
  <div class="card"><div class="small muted">{X.sessionGrade(S.settings)}</div><div class="kpi" style:color={grade >= 8 ? 'var(--ok)' : 'var(--warn)'}>{app.fmt(grade, 1)}</div></div></div>
{#if failed.length}<div class="card"><h3 style="margin-top:0">{T.whatYouMissed}</h3>{#each failed as q}<div style="border-top:1px solid var(--border);padding:8px 0"><b>{q.q}</b>{#if app.spec.codeInMistakes && q.c}<pre>{q.c}</pre>{/if}<div style="color:var(--ok)">{#each q.m ? q.a : [q.a] as i, k}{#if k}<br>{/if}✔ {q.o[i]}{/each}</div></div>{/each}</div>
{:else}<div class="card"><p>{T.perfect}</p></div>{/if}
<div class="row"><button class="btn" onclick={() => app.practiseAgain()}>{T.anotherSession}</button><button class="btn ghost" onclick={() => app.go('home')}>{T.backHome}</button></div>
