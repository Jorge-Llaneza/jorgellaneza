<script>
  import EnterButton from './EnterButton.svelte';
  import Options from './Options.svelte';
  import QuestionText from './QuestionText.svelte';
  import TopicPill from './TopicPill.svelte';
  import Verdict from './Verdict.svelte';

  /** Una pregunta de la sesión: elegir, decir la seguridad y ver la corrección. */
  let { app } = $props();
  const { T, session: P } = $derived(app);
  const A = $derived(P.current);
  const { q } = $derived(A);
  const seen = $derived(app.seenQ(q.id).seen);
  const LEVELS = [['sure', 'ok', 'Q'], ['doubt', 'warn', 'W'], ['guess', 'ko', 'E']];
</script>

{#if P.note && P.i === 0}<div class="card mnemo" style="margin-top:0">{P.note}</div>{/if}
<div class="row" style="justify-content:space-between"><TopicPill topic={app.topics[q.t]} /><span class="small muted">{P.i + 1}/{P.items.length} · {q.gen ? T.generated : q.again ? T.retry : seen ? T.seenTimes(seen) : T.fresh}{q.x ? ` · ${app.tr(q.x)}` : ''}</span></div>
<div class="bar" style="margin:8px 0 4px"><i style:width="{P.i / P.items.length * 100}%"></i></div>
<div class="card"><QuestionText {app} {q} /><Options {q} order={A.order} sel={A.sel} letters={T.letters} done={A.done} onpick={(i) => A.pick(i)} />
  {#if A.done}
    <Verdict {app} answer={A} />
    <div class="row" style="margin-top:12px"><EnterButton focus onclick={() => app.nextQuestion()}>{P.i + 1 < P.items.length ? T.next : T.seeResults}</EnterButton></div>
  {:else}
    {#if A.hasSel}<div class="conf"><div class="small" style="font-weight:600;margin-bottom:6px">{T.howSure} <span class="muted">{T.howSureWhy}</span></div>
      <div class="row">{#each LEVELS as [conf, cls, key]}<button class="btn {cls} sm" onclick={() => app.answer(conf)}>{T[conf]} <span class="kbd">{key}</span></button>{/each}</div></div>{/if}
    <div class="row" style="margin-top:8px"><button class="btn ghost sm" onclick={() => app.answer(null)}>{T.dontKnow}</button></div>
  {/if}</div>
