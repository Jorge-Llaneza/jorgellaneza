<script>
  import Explanation from './Explanation.svelte';
  import Options from './Options.svelte';
  import QuestionText from './QuestionText.svelte';
  import TopicScores from './TopicScores.svelte';

  let { app } = $props();
  const { T, exam: E } = $derived(app);
  const { right, wrong, blank, pts, n, grade, altGrade, hasFlags, per, res } = $derived(E.result);
  const verdict = (q, r) => (r.blank ? T.qBlank : r.ok ? T.qRight : q.m && r.pts > 0 ? T.qPartial(app.fmt(r.pts)) : T.qWrong);
</script>

<h1>{T.examResults}</h1>
<div class="grid g3"><div class="card"><div class="small muted">{T.grade}</div><div class="kpi" style:color={grade >= 8 ? 'var(--ok)' : grade >= 5 ? 'var(--warn)' : 'var(--ko)'}>{app.fmt(grade)}</div><div class="small muted">{T.pointsOf(app.fmt(pts), n)}</div></div>
  <div class="card"><div class="small muted">{T.rightWrongBlank}</div><div class="kpi">{right} / {wrong} / {blank}</div></div>
  <div class="card"><div class="small muted">{T.ifBlank}</div><div class="kpi">{hasFlags ? app.fmt(altGrade) : '—'}</div><div class="small muted">{!hasFlags ? T.noFlags : altGrade > grade ? T.blankBetter : altGrade < grade ? T.answerBetter : T.noDifference}</div></div></div>
<div class="card"><h3 style="margin-top:0">{T.byTopic}</h3><div class="tablewrap"><TopicScores {app} {per} name={T.topicHead} /></div></div>
<div class="card"><h3 style="margin-top:0">{T.reviewHead}</h3>{#each E.qs as q, k}{@const r = res[k]}
  <div class="aowrap"><div class="small" style="font-weight:700" style:color={r.blank ? 'var(--warn)' : r.ok ? 'var(--ok)' : 'var(--ko)'}>{k + 1}. {verdict(q, r)} · {T.points(app.fmt(r.pts))}{E.flag[k] ? ' ' + T.flagged : ''}{q.gen ? ' ' + T.generatedTag : ''}</div>
    <QuestionText {app} {q} /><Options {q} order={E.orders[k]} sel={E.ans[k]} letters={T.letters} done /><details class="self"><summary>{T.explanation}</summary><Explanation {q} /></details></div>{/each}</div>
<div class="row"><button class="btn" onclick={() => app.show('exam')}>{T.anotherExam}</button><button class="btn ghost" onclick={() => app.practise('wrong')}>{T.reviewMyMistakes}</button></div>
