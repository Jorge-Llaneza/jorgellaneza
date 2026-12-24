<script>
  import TopicDot from './TopicDot.svelte';

  /** Dominio de un tema, con sus botones de leer y practicar. */
  let { app, t, margin, readTag, read, practise, count = '' } = $props();
  const topic = $derived(app.topics[t]);
  const m = $derived(app.mastery(t));
</script>

<div style:margin><div class="row" style="justify-content:space-between"><span><TopicDot {topic} /> {topic.name} {#if app.S.read[t]}<span class="tag">{readTag}</span>{/if}</span><span class="small muted">{Math.round(m * 100)}%{count}</span></div>
  <div class="bar" style="margin-top:4px"><i style:width="{m * 100}%" style:background={topic.color}></i></div>
  <div class="row" style="margin-top:6px"><button class="btn ghost sm" onclick={() => app.go('learn', t)}>{read}</button><button class="btn ghost sm" onclick={() => app.practise(t)}>{practise}</button></div></div>
