<script>
  import Calibration from './Calibration.svelte';
  import TopicMastery from './TopicMastery.svelte';

  /** Portada. Snippets de cada app: `title` y `how` (la lista de «Cómo funciona»). */
  let { app, title, how } = $props();
  const { T, S } = $derived(app);
  const g = $derived(app.predicted);
  const days = $derived(app.daysLeft);
  const next = $derived(app.nextStep);
  const seen = $derived(app.questions.filter((q) => app.seenQ(q.id).seen).length);
  let sure = $state(false); // «Borrar todo» pulsado una vez
</script>

{@render title()}
<div class="split">
  <div class="card next"><div class="small muted">{T.nextStep}</div><h2 style="margin:.15em 0">{next.t}</h2><p class="muted">{next.d}</p><button class="btn" onclick={next.a}>{next.b} →</button></div>
  <div class="card"><div class="small muted">{T.estimated}</div><div class="kpi" style:color={g >= 8 ? 'var(--ok)' : g >= 5 ? 'var(--warn)' : 'var(--ko)'}>{app.fmt(g, 1)} <small>/ 10</small></div>
    <div class="bar" style="margin-top:8px"><i style:width="{g * 10}%" style:background={g >= 8 ? 'var(--ok)' : 'var(--accent)'}></i></div>
    <div class="small muted" style="margin-top:6px">{T.estimatedHow}</div></div>
</div>
<div class="grid g3">
  <div class="card"><div class="small muted">{T.bank(app.questions.length)}</div><div class="kpi">{seen}<small>{' '}{T.seen}</small></div>
    <div class="small muted">{T.masteredNew(app.masteredQ.length, app.unseenQ().length)}</div></div>
  <div class="card"><div class="small muted">{T.today}</div><div class="kpi">{app.dueQ.length}<small>{' '}{T.reviews}</small></div>
    <div class="small muted">{T.mistakesCards(app.wrongQ.length, app.againF)}</div></div>
  <div class="card"><div class="small muted">{T.exam}</div><div class="kpi">{#if days == null}—{:else if days < 0}{T.past}{:else if days === 0 && T.isToday}{T.isToday}{:else}{days}<small>{' '}{T.days}</small>{/if}</div>
    <label class="small muted">{T.date} <input type="date" value={S.settings.examDate} onchange={(e) => { S.settings.examDate = e.target.value; app.save(); }}></label></div>
</div>
<div class="card"><h2 style="margin-top:0">{T.masteryByTopic}</h2>
  {#each app.topicKeys as t}
    <TopicMastery {app} {t} margin="12px 0" readTag={T.read} read={T.readBtn} practise={T.practiseBtn} count=" · {T.questions(app.ofTopic(t).length)}" />
  {/each}
  <p class="small muted">{T.masteredWhen}</p>
</div>
<div class="grid g2">
  <div class="card"><h2 style="margin-top:0">{T.calibration}</h2>
    <p class="small muted">{@html app.X.breakEven(Math.round(S.settings.pen / (1 + S.settings.pen) * 100), S.settings)}</p>
    <Calibration conf={S.conf} head={[T.whenYouSay, T.youAreRight, T.answers]} names={T} breakEven={S.settings.pen / (1 + S.settings.pen)} /></div>
  <div class="card"><h2 style="margin-top:0">{T.mockExams}</h2>
    {#if S.sims.length}
      <div class="hist">{#each S.sims.slice(-10) as s}<div style:height="{Math.max(4, s.grade * 7)}px" style:background={s.grade >= 8 ? 'var(--ok)' : 'var(--accent)'} title={app.dateStr(s.date)}><span>{app.fmt(s.grade, 1)}</span></div>{/each}</div>
      <p class="small muted">{T.latestGrades}</p>
    {:else}<p class="muted">{T.noExams}</p>{/if}
    <button class="btn ghost sm" onclick={() => app.go('exam')}>{T.goToExam}</button></div>
</div>
<div class="card"><h2 style="margin-top:0">{T.howItWorks}</h2>
  <ol class="tight">{@render how()}</ol>
  <p class="small muted">{@html T.progressSaved(T.letters.length)}</p>
  <button class={['btn ghost sm', { ko: sure }]} onclick={() => (sure ? app.reset() : (sure = true))}>{sure ? T.resetSure : T.reset}</button></div>
