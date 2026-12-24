<script>
  /** Lo primero de la portada: qué practicar (`options`: [[valor, nombre], …]) y el botón de empezar. */
  let { game, label, options, go, sub, warn } = $props();
  const { choice } = $derived(game.spec);
</script>

<div class="launch">
  <div class="seg" role="radiogroup" aria-label={label}>
    {#each options as [value, name]}
      <button type="button" role="radio" data-dir={value} aria-checked={game.S[choice] === value} onclick={() => game.setChoice(value)}>{#each name.split('→') as part, k}{#if k}<span>&rarr;</span>{/if}{part}{/each}</button>
    {/each}
  </div>
  <button type="button" class="btn-go" data-dir={game.S[choice]} onclick={() => game.startRound('train')}>
    <span class="go-main">{go}</span>
    <span class="go-sub">{sub}</span>
    {#if warn}<span class="go-warn">{warn}</span>{/if}
  </button>
</div>
