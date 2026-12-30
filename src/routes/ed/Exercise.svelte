<script>
  // One exercise: its statement, its figure and its table, which is filled in ('fill'), printed empty
  // to be done on paper ('blank') or shown solved ('solution').
  import { shown } from './kit.js';
  import Figure from './Figure.svelte';
  import { tr } from './i18n.js';

  let { exercise, mode, step = 0, answers = {}, results = {}, onanswer = null, oncheck = null } = $props();

  const visible = $derived(mode === 'fill' ? exercise.steps.slice(0, step + 1) : exercise.steps);
</script>

<p class="statement" lang="en">{exercise.text}</p>
{#if exercise.figure}<div class="figure"><Figure figure={exercise.figure} /></div>{/if}

<div class="scroll">
  <table>
    <thead>
      <tr><th scope="col"><span class="sr">{tr('Paso')}</span></th>{#each exercise.cols as col}<th scope="col" class:wide={col.wide}>{col.name}</th>{/each}</tr>
    </thead>
    <tbody>
      {#each visible as s, n}
        {#if s.title}<tr class="title"><th colspan={exercise.cols.length + 1} lang="en">{s.title}</th></tr>{/if}
        {#each s.rows as row, r}
          <tr>
            <th scope="row">{row.head}</th>
            {#each exercise.cols as col, c}
              {@const key = `${n}.${r}.${c}`}
              <td class:ok={results[key] === true} class:ko={results[key] === false}>
                {#if c < row.cells.length}
                  {#if mode === 'solution'}
                    {shown(row.cells[c])}
                  {:else if mode === 'fill' && n === step}
                    <input class:wide={col.wide} aria-label="{row.head} {col.name}" aria-invalid={results[key] === false}
                      autocomplete="off" autocapitalize="off" spellcheck="false" value={answers[key] ?? ''}
                      oninput={(e) => onanswer(key, e.currentTarget.value)} onkeydown={(e) => { if (e.key === 'Enter') oncheck(); }}>
                  {:else if mode === 'fill'}
                    {answers[key] || '-'}
                  {/if}
                {/if}
              </td>
            {/each}
          </tr>
        {/each}
      {/each}
    </tbody>
  </table>
</div>
