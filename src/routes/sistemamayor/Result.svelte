<script>
  import { clock } from './trainer.svelte.js';

  let { trainer } = $props();
  const { elapsed, right, total, attempts, mistakes, slowest } = trainer.result;
</script>

{#snippet stat(value, label)}
  <div class="stat-box">
    <span class="stat-value">{value}</span>
    <span class="stat-label">{label}</span>
  </div>
{/snippet}

<section class="screen" data-active="true">
  <span class="eyebrow">Ronda completa</span>
  <h2>Resultados</h2>

  <div class="stat-grid">
    {@render stat(clock(elapsed), 'Tiempo total')}
    {@render stat(`${Math.round((right / total) * 100)}%`, 'Precisión')}
    {@render stat(`${right} / ${total}`, 'Aciertos')}
    {@render stat(`${(elapsed / attempts / 1000).toFixed(1)}s`, 'Media por número')}
  </div>

  {#if mistakes.length}
  <div class="review">
    <h3>Para repasar</h3>
    <ul class="review-list">
      {#each mistakes as [num, m]}
      <li>
        <span class="rl-num">{num}</span>
        <span class="rl-answers"><b>{m.word}</b>{m.given ? ` (escribiste: ${m.given})` : ' (sin respuesta)'}{m.fails > 1 ? ` · fallada ${m.fails} veces` : ''}</span>
      </li>
      {/each}
    </ul>
  </div>
  {/if}

  {#if slowest.length}
  <div class="review">
    <h3>Palabras más lentas</h3>
    <ul class="review-list">
      {#each slowest as [num, m]}
      <li>
        <span class="rl-num">{num}</span>
        <span class="rl-answers"><b>{m.word}</b> ({(m.ms / 1000).toFixed(1)}s)</span>
      </li>
      {/each}
    </ul>
  </div>
  {/if}

  <button class="btn" onclick={() => trainer.start()}>Otra ronda</button>
</section>
