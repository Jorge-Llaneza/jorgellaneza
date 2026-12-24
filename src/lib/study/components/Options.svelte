<script>
  /** Opciones de una pregunta. `sel`: la elegida, o una lista si hay varias correctas. Sin `onpick` sale corregida. */
  let { q, order, sel, letters, done = false, onpick } = $props();
  const chosen = (i) => (q.m ? sel.includes(i) : sel === i);
  const good = (i) => (q.m ? q.a.includes(i) : q.a === i);
  function state(i) {
    if (!done) return chosen(i) && 'sel';
    if (good(i)) return chosen(i) || !q.m ? 'lock right' : 'lock missed';
    return chosen(i) ? 'lock wrong' : 'lock';
  }
</script>

<div>{#each order as i, pos (i)}<button class={['opt', q.m && 'multi', state(i)]} onclick={() => { if (!done) onpick(i); }}><span class="let">{letters[pos]}</span><span>{q.o[i]}</span></button>{/each}</div>
