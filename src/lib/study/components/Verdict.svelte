<script>
  import Explanation from './Explanation.svelte';

  /** La corrección de una respuesta (`answer`: ver Answer en study.svelte.js). */
  let { app, answer, spaced = false } = $props();
  const { T } = $derived(app);
  const { q, result: r } = $derived(answer);
</script>

<div class={['fb', r.blank ? 'na' : r.ok ? 'ok' : 'ko']}><b>{r.blank ? T.blank0 : r.ok ? T.correct : q.m && r.pts > 0 ? T.partly(app.fmt(r.pts)) : T.wrong}</b> {#if !r.ok}{q.m ? T.rightOnes : T.rightOne}: <b>{app.rightLetters(answer)}</b>.{/if}{#if spaced}<div style="margin-top:8px"><Explanation {q} /></div>{:else}<Explanation {q} />{/if}</div>
