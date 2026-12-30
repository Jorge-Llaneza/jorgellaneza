<script>
  import Exercise from './Exercise.svelte';
  import { nameOf } from './topics.js';
  import { tr } from './i18n.js';

  let { app } = $props();

  const v = $derived(app.view);
  const done = $derived(v.step === v.exercise.steps.length);
</script>

<h1>{nameOf(v.kind)}</h1>
<p class="muted">{tr('Escribe - donde no haya nada e inf donde no haya camino. Intro corrige.')}</p>

<Exercise exercise={v.exercise} mode="fill" step={v.step} answers={v.answers} results={v.results} onanswer={app.answer} oncheck={app.check} />

<p class="message" role="status">
  {#if v.message?.wrong}{tr('Celdas mal: {n}. Están en rojo.', { n: v.message.wrong })}
  {:else if done}{v.mistakes ? tr('Terminada, con fallos por el camino.') : tr('Terminada sin un solo fallo.')}
  {:else if v.message}{tr('Bien. Siguiente paso.')}{/if}
</p>
<div class="row">
  {#if !done}
    <button class="btn" onclick={app.check}>{tr('Corregir')}</button>
    <button class="btn ghost" onclick={app.reveal}>{tr('Ver este paso')}</button>
  {/if}
  <button class="btn" class:ghost={!done} onclick={() => app.trace(v.kind)}>{tr('Otro ejercicio')}</button>
</div>
