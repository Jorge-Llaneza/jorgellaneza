<script>
  import { clock } from './trainer.svelte.js';
  import { tr } from './i18n.js';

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
  <span class="eyebrow">{tr('Ronda completa')}</span>
  <h2>{tr('Resultados')}</h2>

  <div class="stat-grid">
    {@render stat(clock(elapsed), tr('Tiempo total'))}
    {@render stat(`${Math.round((right / total) * 100)}%`, tr('Precisión'))}
    {@render stat(`${right} / ${total}`, tr('Aciertos'))}
    {@render stat(`${(elapsed / attempts / 1000).toFixed(1)}s`, tr('Media por número'))}
  </div>

  {#if mistakes.length}
  <div class="review">
    <h3>{tr('Para repasar')}</h3>
    <ul class="review-list">
      {#each mistakes as [num, m]}
      <li>
        <span class="rl-num">{num}</span>
        <span class="rl-answers"><b>{m.word}</b>{m.given ? tr(' (escribiste: {given})', { given: m.given }) : tr(' (sin respuesta)')}{m.fails > 1 ? tr(' · fallada {fails} veces', { fails: m.fails }) : ''}</span>
      </li>
      {/each}
    </ul>
  </div>
  {/if}

  {#if slowest.length}
  <div class="review">
    <h3>{tr('Palabras más lentas')}</h3>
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

  <button class="btn" onclick={() => trainer.start()}>{tr('Otra ronda')}</button>
</section>
