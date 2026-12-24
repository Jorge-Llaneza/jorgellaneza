<script>
  import { getContext } from 'svelte';

  /** Final de un resumen: test del tema, talleres (`labs`: [[clave, nombre], …]) y «leído». */
  let { topic, labs = [], quiz, read } = $props();
  const app = getContext('study')();
  const { T, S } = $derived(app);
</script>

<div class="row"><button class="btn" onclick={() => { S.read[topic] = true; app.save(); app.practise(topic); }}>{quiz ?? T.takeQuiz}</button>{#each labs as [lab, name]}<button class="btn ghost" onclick={() => app.go('lab', lab)}>{name}</button>{/each}<label class="row small"><input type="checkbox" checked={!!S.read[topic]} onchange={(e) => { S.read[topic] = e.target.checked; app.touchDay(); app.save(); }}> {read ?? T.markRead}</label></div>
