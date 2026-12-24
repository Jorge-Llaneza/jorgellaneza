<script>
  import { setContext } from 'svelte';
  import TopicDot from './TopicDot.svelte';

  /** Resúmenes. `sections`: un <section data-topic> por tema, que acaba en <TopicEnd>. `arg` del `screen`: tema al que saltar. */
  let { app, title, intro, sections } = $props();
  setContext('study', () => app);
  const goTo = (t, how) => document.querySelector(`section[data-topic="${t}"]`)?.scrollIntoView(how);

  $effect(() => {
    const topic = app.screen.arg;
    if (topic) setTimeout(() => goTo(topic), 30);
  });
</script>

<h1>{title}</h1>
<p class="muted">{@html intro}</p>
<div class="toc">{#each app.topicKeys as t}<button class="btn ghost sm" onclick={() => goTo(t, { behavior: 'smooth' })}><TopicDot topic={app.topics[t]} />{app.topics[t].short}{app.S.read[t] ? ' ✓' : ''}</button>{/each}</div>

{@render sections()}
