<script>
  import EnterButton from './EnterButton.svelte';
  import Options from './Options.svelte';
  import QuestionText from './QuestionText.svelte';
  import TopicPill from './TopicPill.svelte';
  import Verdict from './Verdict.svelte';

  let { app } = $props();
  const { T, lab: A } = $derived(app);
  const { q } = $derived(A);
</script>

<div class="row" style="justify-content:space-between"><button class="btn ghost sm" onclick={() => app.go('lab')}>← {T.labs}</button><TopicPill topic={app.topics[q.t]} /></div>
<h1 style="margin-top:.4em">{app.generators[q.gen].name}</h1>
<div class="card"><QuestionText {app} {q} /><Options {q} order={A.order} sel={A.sel} letters={T.letters} done={A.done} onpick={(i) => A.pick(i)} />
  {#if A.done}
    <Verdict {app} answer={A} spaced />
    <div class="row" style="margin-top:12px"><EnterButton focus onclick={() => app.newLab(q.gen)}>{T.another}</EnterButton></div>
  {:else}
    <div class="row" style="margin-top:10px"><EnterButton disabled={!A.hasSel} onclick={() => app.checkLab()}>{T.check}</EnterButton></div>
  {/if}</div>
