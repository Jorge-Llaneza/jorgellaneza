<script>
  import { decimal } from '#lib/lang.js';
  import Exercise from './Exercise.svelte';
  import { tr } from './i18n.js';

  let { app } = $props();

  const paper = $derived(app.view.paper);
  const sheet = $derived(app.sheet);
  const clock = $derived(`${Math.floor(app.left / 60)}:${String(app.left % 60).padStart(2, '0')}`);
  const unmarked = $derived(paper.exercises.length - Object.keys(sheet.marks).length);
  const MARKS = [[1, tr('Bien')], [0.5, tr('A medias')], [0, tr('Mal')]];
</script>

<h1>{tr('Hoja de examen')}</h1>
<div class="row bar noprint">
  {#if !sheet.done}<strong class="clock">{clock}</strong>{/if}
  <span class="muted">{sheet.done ? tr('Hoja entregada. Abre las soluciones y marca cómo te ha salido cada ejercicio.') : app.left ? tr('Hazlo en papel. Abre las soluciones al acabar.') : tr('Se acabó el tiempo.')}</span>
  <button class="btn ghost" onclick={() => window.print()}>{tr('Imprimir')}</button>
</div>

{#each paper.exercises as exercise, i}
  <section class="question">
    <h2 lang="en">{i + 1}. {exercise.title}</h2>
    <Exercise {exercise} mode={sheet.open[i] ? 'solution' : 'blank'} />
    <div class="row noprint">
      <button class="btn ghost" aria-expanded={!!sheet.open[i]} onclick={() => app.solve(i)}>{sheet.open[i] ? tr('Ocultar la solución') : tr('Ver la solución')}</button>
      {#if sheet.open[i]}
        <span>{tr('¿Cómo te ha salido?')}</span>
        {#each MARKS as [value, label]}
          <button class="btn ghost" class:on={sheet.marks[i] === value} aria-pressed={sheet.marks[i] === value} onclick={() => app.mark(i, value)}>{label}</button>
        {/each}
      {/if}
    </div>
  </section>
{/each}

<h2>{tr('Test')}</h2>
{#each paper.questions as q, i}
  <fieldset>
    <legend lang="en">{i + 1}. {q.q}</legend>
    {#each q.options as option, k}
      <label lang="en" class:ok={sheet.done && k === q.right} class:ko={sheet.done && k === sheet.picked[i] && k !== q.right}>
        <input type="radio" name="q{i}" checked={sheet.picked[i] === k} disabled={sheet.done} onchange={() => app.pick(i, k)}> {option}
      </label>
    {/each}
  </fieldset>
{/each}

<div class="result noprint">
  {#if sheet.done}
    <p class="grade">{tr('Nota: {grade} sobre 10', { grade: decimal(app.grade) })}</p>
    {#if unmarked}<p class="muted">{tr('Faltan ejercicios por valorar: {n}. Cuentan como cero hasta que los marques.', { n: unmarked })}</p>{/if}
    <button class="btn" onclick={app.newPaper}>{tr('Sacar un examen nuevo')}</button>
  {:else}
    <button class="btn" onclick={app.hand}>{tr('Entregar y ver la nota')}</button>
  {/if}
</div>
