<script>
  /** Top of a round: how far it has got and the time; `children` goes between them. */
  let { done, total, time, children } = $props();
</script>

<div class="quiz-top">
  <span class="progress">{done} / {total}</span>
  {@render children?.()}
  <span class="timer">{time}</span>
</div>
<div class="progress-track"><div class="progress-fill" style:width="{(done / total) * 100}%"></div></div>
