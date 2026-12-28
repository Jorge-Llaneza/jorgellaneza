<script>
  /**
   * Barra de nivel al pie de la tarjeta, solo del sentido que se pregunta. El segmento con borde es el
   * que se gana acertando ahora; al responder se animan los que cambian (Q.before: el nivel de antes).
   */
  import { MAX_M } from '../mastery.js';
  import { MC_CAP } from '../vocab.svelte.js';

  let { game } = $props();
  const { Q } = $derived(game);
  const m = $derived(game.getM(Q.card));
  const next = $derived(game.canRise(Q.card, Q.mc ? MC_CAP : MAX_M) ? m : -1);
  const before = $derived(Q.before ?? m);
</script>

{#key Q}
  <div class="lvl" data-dir={Q.card.dir} role="img" aria-label="Nivel de esta palabra: {m} de {MAX_M}">
    {#each { length: MAX_M }, i}
      <i class={{ on: i < m, nx: i === next, won: i >= before && i < m, lost: i >= m && i < before }}></i>
    {/each}
  </div>
{/key}
