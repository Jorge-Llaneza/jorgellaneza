<script>
  import TopicDot from './TopicDot.svelte';

  /** Aciertos, fallos y blancos de cada tema en un simulacro. */
  let { app, per, name } = $props();
</script>

<table><tbody><tr><th>{name}</th><th>✔</th><th>✘</th><th>—</th></tr>{#each app.topicKeys.filter((t) => per[t]) as t}<tr><td><TopicDot topic={app.topics[t]} /> {app.topics[t].name}</td>{#each per[t] as n}<td>{n}</td>{/each}</tr>{/each}</tbody></table>
