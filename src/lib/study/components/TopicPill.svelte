<script>
  import TopicDot from './TopicDot.svelte';

  let { topic } = $props();
</script>

<span class="pill"><TopicDot {topic} />{topic.short}</span>
