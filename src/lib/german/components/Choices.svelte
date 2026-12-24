<script>
  /** Las opciones de una pregunta de elegir. */
  let { game } = $props();
  const { Q } = $derived(game);
</script>

<div class="choices">
  {#key Q}{#each Q.options as opt, k}<button type="button" class={['choice', game.optionClass(opt)]} data-key={k + 1} disabled={Q.answered} onclick={() => game.answerChoice(opt)}>{opt.label}</button>{/each}{/key}
</div>
