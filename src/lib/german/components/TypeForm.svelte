<script>
  import AnswerActions from './AnswerActions.svelte';

  /** Respuesta escrita. `before`: lo que va antes de la caja; `keysClass` y `keys`: fila de teclas (las diéresis van siempre). */
  let { game, placeholder, before, keysClass, keys } = $props();
  const { Q } = $derived(game);
  let box;

  // Cada pregunta nueva deja el cursor en la caja.
  $effect(() => { if (Q) box.focus({ preventScroll: true }); });
  const attach = (el) => { game.box = box = el; return () => { game.box = null; }; };
</script>

<form class="type-form" autocomplete="off" onsubmit={(e) => { e.preventDefault(); game.submit(); }}>
  {@render before?.()}
  <input type="text" id="answer-input" class={{ ok: Q.ok === true, ko: Q.ok === false }} bind:value={Q.text} {@attach attach} readonly={Q.answered} {placeholder} autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-label="Tu respuesta">
  {#if Q.card.dir !== 'dees'}
    <!-- Las teclas no le roban el foco a la caja. -->
    <div class={keysClass} onmousedown={(e) => e.preventDefault()}>
      {@render keys?.()}
      {#each ['ä', 'ö', 'ü', 'ß'] as ch}<button type="button" onclick={() => game.typeChar(ch)}>{ch}</button>{/each}
    </div>
  {/if}
  <AnswerActions {game} hintOff={Q.answered || Q.hint >= 3} skipOff={Q.answered}>
    <button type="submit" class="btn-check">{!Q.answered ? 'Comprobar' : game.dead ? 'Ver resultado →' : 'Weiter →'}</button>
  </AnswerActions>
</form>
