<script>
  import Progress from './Progress.svelte';
  import Seconds from './Seconds.svelte';
  import { tr } from './i18n.js';

  let { quiz } = $props();
  const { verdict, paused } = $derived(quiz);
  const state = $derived(verdict && (verdict.ok ? 'is-correct' : 'is-wrong'));
</script>

<section class="screen" id="screen-quiz" data-active="true">
  <Progress done={quiz.mastered} total={quiz.total} time={quiz.clock.text}>
    <button type="button" class="btn-pause" onclick={() => quiz.togglePause()}>{paused ? tr('Continuar') : tr('Pausa')}</button>
  </Progress>

  <div class={['card', state]}>
    <span class="card-tag">{tr('Número')}</span>
    <div class="number">{quiz.current[0]}</div>
    {#if paused}<div class="pause-overlay"><span>{tr('En pausa')}</span></div>{/if}
  </div>

  <form id="answer-form" autocomplete="off" onsubmit={(e) => { e.preventDefault(); quiz.submit(); }}>
    <input type={quiz.hidden ? 'password' : 'text'} id="answer-input" placeholder={tr('Escribe la palabra...')} autocomplete="off" autocapitalize="off" spellcheck="false" disabled={paused}
      value={quiz.answer} oninput={(e) => { quiz.answer = e.target.value; }} onkeydown={(e) => { if (e.key === ' ') { e.preventDefault(); e.target.form.requestSubmit(); } }}
      {@attach (el) => { if (quiz.focus) el.focus(); }}>
    <button type="button" class="btn-hide" aria-pressed={quiz.hidden} title={tr('Ocultar lo que escribes')} onclick={() => quiz.toggleHidden()}>{quiz.hidden ? tr('Mostrar') : tr('Ocultar')}</button>
    <button type="submit" class="btn btn-small">{tr('Comprobar')}</button>
  </form>

  <p class={['feedback', verdict && (verdict.ok ? 'good' : 'bad')]} aria-live="polite">{verdict?.text}</p>

  <Seconds bind:value={quiz.limit} max={15} name={tr('Límite')} label={tr('Tiempo límite por número')} />
</section>
