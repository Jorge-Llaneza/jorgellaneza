<script>
  import EnterButton from '#lib/study/components/EnterButton.svelte';
  import Options from '#lib/study/components/Options.svelte';
  import TopicPill from '#lib/study/components/TopicPill.svelte';
  import { LET } from './problems.js';
  import QuestionText from './QuestionText.svelte';
  import { tr } from './i18n.js';

  let { app } = $props();
  const { session: P } = $derived(app);
  const A = $derived(P.current);
  const { q, result: r } = $derived(A);
  const seen = $derived(app.seenQ(q.id).seen);
</script>

<div class="row" style="justify-content:space-between"><TopicPill topic={app.topics[q.t]} /><span class="small muted">{tr('Pregunta {a}/{length}{b}', { a: P.i + 1, length: P.items.length, b: seen ? tr(' · vista {seen} {a}', { seen, a: seen === 1 ? tr('vez') : tr('veces') }) : tr(' · nueva') })}</span></div>
<div class="bar" style="margin:8px 0 4px"><i style:width="{P.i / P.items.length * 100}%"></i></div>
<div class="card"><QuestionText {q} />
  <Options {q} order={A.order} sel={A.sel} letters={LET} done={A.done} onpick={(i) => A.pick(i)} />
  {#if A.done}
    <div class={['fb', r.blank ? 'na' : r.ok ? 'ok' : 'ko']}><b>{r.blank ? tr('En blanco (0 puntos en el examen).') : r.ok ? tr('✔ Correcto') : tr('✘ Incorrecto')}</b> {#if !r.blank && !r.ok}{tr('La correcta es')} <b>{LET[A.order.indexOf(q.a)]}</b>.{/if}<p style="margin:.4em 0 0">{q.e}</p></div>
    <div class="row" style="margin-top:12px"><EnterButton focus onclick={() => app.nextQuestion()}>{P.i + 1 < P.items.length ? tr('Siguiente') : tr('Ver resultado')}</EnterButton></div>
  {:else if A.hasSel}
    <div class="conf"><div class="small" style="font-weight:600;margin-bottom:6px">{tr('¿Cuánta seguridad tienes?')} <span class="muted">{tr('(en el examen decidirías si responder o dejarla en blanco)')}</span></div>
      <div class="row"><button class="btn ok sm" onclick={() => app.answer('sure')}>{tr('Seguro')} <span class="kbd">Q</span></button><button class="btn warn sm" onclick={() => app.answer('doubt')}>{tr('Dudo')} <span class="kbd">W</span></button><button class="btn ko sm" onclick={() => app.answer('guess')}>{tr('A ciegas')} <span class="kbd">E</span></button></div></div>
  {:else}
    <div class="row" style="margin-top:8px"><button class="btn ghost sm" onclick={() => app.answer(null)}>{tr('No lo sé: la dejaría en blanco')}</button></div>
  {/if}</div>
