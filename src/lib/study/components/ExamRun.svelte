<script>
  import { mmss } from '../base.svelte.js';
  import Options from './Options.svelte';

  /** El simulacro en marcha (app.exam). `question(q)`: el enunciado; `timer(tiempo)`: el reloj. */
  let { app, texts: T, letters, question, timer } = $props();
  const { exam: E } = $derived(app);
  const { q, i } = $derived(E);
</script>

<div class="row" style="justify-content:space-between"><h1 style="margin:0">{T.mockExam}</h1><span class="pill timer">{@render timer(mmss(E.left))}</span></div>
<div class="card"><div class="navgrid">{#each E.qs as _, k}<button class={{ ans: E.answered(k), flag: E.flag[k], cur: k === i }} aria-label={T.questionN?.(k + 1)} onclick={() => E.goTo(k)}>{k + 1}</button>{/each}</div>
  <p class="small muted" style="margin:.6em 0 0">{T.answeredFlagged(E.qs.length - E.blanks, E.flag.filter(Boolean).length)}</p></div>
<div class="card"><div class="small muted">{T.questionOf(i + 1, E.qs.length)}</div>{@render question(q)}<Options {q} order={E.order} sel={E.ans[i]} {letters} onpick={(oi) => E.pick(oi)} />
  <div class="row" style="margin-top:10px;justify-content:space-between">
    <label class="row small"><input type="checkbox" checked={E.flag[i]} onchange={(e) => E.mark(e.target.checked)}> {T.flag}</label>
    <div class="row"><button class="btn ghost sm" disabled={i === 0} onclick={() => E.goTo(i - 1)}>← {T.prevBtn}</button><button class="btn ghost sm" disabled={i === E.qs.length - 1} onclick={() => E.goTo(i + 1)}>{T.nextBtn}</button></div></div></div>
<div class="row"><button class="btn" onclick={() => (E.confirming ? app.finishExam() : (E.confirming = true))}>{E.confirming ? T.submitSure : T.submit}</button><span class="small muted">{#if E.confirming}{E.blanks ? T.blanksLeft(E.blanks) : T.allAnswered}{/if}</span></div>
