<script>
  import { onMount } from 'svelte';
  import Head from '#lib/components/Head.svelte';
  import HomeLink from '#lib/components/HomeLink.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import Chain from './Chain.svelte';
  import Quiz from './Quiz.svelte';
  import Result from './Result.svelte';
  import css from './styles.css?inline';
  import { QUICK_COUNT, TOTAL, Trainer } from './trainer.svelte.js';
  import { tr } from './i18n.js';

  const trainer = new Trainer();
  onMount(() => () => trainer.stop());
</script>

<Head
  title={tr('Sistema Mayor — Entrenador')}
  robots="noindex, nofollow"
  icon={null}
  fonts="Space+Grotesk:wght@500;600;700|JetBrains+Mono:wght@500;700"
/>
<Styles {css} />

<HomeLink title={tr('Volver a jorgellaneza.es')} />

<div class="scene">
  {#if trainer.screen === 'quiz'}
    <Quiz quiz={trainer.quiz} />
  {:else if trainer.screen === 'chain'}
    <Chain chain={trainer.chain} />
  {:else if trainer.screen === 'result'}
    <Result {trainer} />
  {:else}
    <section class="screen" data-active="true">
      <span class="eyebrow">{tr('Entrenador de memoria')}</span>
      <h1>Sistema<br>Mayor</h1>
      <p class="lead">{tr('Se te mostrará un número. Escribe la palabra asociada en el sistema mayor, sin preocuparte por mayúsculas, acentos o puntuación.')}</p>
      <p class="meta">{tr('Ronda completa: los {TOTAL} números. Ronda rápida: {QUICK_COUNT} al azar. Modo cadena: se muestran 4 números de dos cifras, uno por segundo, y luego escribes las 4 palabras en orden. En orden aleatorio, y si fallas una palabra vuelve a aparecer más adelante hasta que la aciertes.', { TOTAL, QUICK_COUNT })}</p>
      <div class="mode-buttons">
        <button class="btn" onclick={() => trainer.start('full')}>{tr('Ronda completa')}</button>
        <button class="btn btn-ghost" onclick={() => trainer.start('quick')}>{tr('Ronda rápida (20)')}</button>
        <button class="btn btn-ghost" onclick={() => trainer.start('chain')}>{tr('Modo cadena (4 en 4)')}</button>
      </div>
    </section>
  {/if}
</div>
