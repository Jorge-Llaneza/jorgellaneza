<script>
  import TopicDot from './TopicDot.svelte';

  let { app } = $props();
  const { T } = $derived(app);
  const due = $derived(app.dueQ.length), wrong = $derived(app.wrongQ.length), ahead = $derived(app.aheadQ.length);
</script>

<h1>{T.practice}</h1>
<p class="muted">{T.practiceIntro}</p>
<div class="card next"><h2 style="margin:0">{T.smartReview}</h2><p class="small muted">{T.smartHow(due, app.unseenQ().length)}</p><button class="btn" onclick={() => app.practise('smart')}>{T.start}</button></div>
<div class="grid g2">
  <div class="card"><h3 style="margin-top:0">{T.due}</h3><p class="small muted">{T.dueN(due)}</p><button class="btn ghost" disabled={!due} onclick={() => app.practise('due')}>{T.review}</button></div>
  <div class="card"><h3 style="margin-top:0">{T.myMistakes}</h3><p class="small muted">{T.mistakesN(wrong)}</p><button class="btn ghost" disabled={!wrong} onclick={() => app.practise('wrong')}>{T.reviewMistakes}</button></div>
</div>
<div class="card"><h3 style="margin-top:0">{T.byTopic}</h3><p class="small muted">{app.X.topicHow}</p>
  <div class="row">{#each app.topicKeys as t}<button class="btn ghost sm" onclick={() => app.practise(t)}><TopicDot topic={app.topics[t]} />{app.topics[t].short} ({T.nNew(app.unseenQ(t).length)})</button>{/each}</div></div>
<div class="card"><h3 style="margin-top:0">{T.ahead}</h3><p class="small muted">{T.aheadN(ahead)}</p><button class="btn ghost sm" disabled={!ahead} onclick={() => app.practise('ahead')}>{T.aheadBtn}</button></div>
