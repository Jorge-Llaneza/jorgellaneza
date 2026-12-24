<script>
  import { MAX_M } from '../mastery.js';

  /** Una ficha por palabra con lo dominada que está en cada sentido. `face(palabra, niveles)`: la cara de la ficha; `tileGender`: el género que la colorea. */
  let { game, face, tileClass, tileGender, tileName = (w) => w.de } = $props();
  const { words, dirs } = $derived(game.spec);
</script>

<div class="collection">
  {#each words as word, i}
    {@const ms = dirs.map((dir) => game.getM({ i, dir }))}
    {@const own = ms.filter((_, k) => game.hasCard(i, dirs[k]))}
    <button type="button" class={['tile', { gold: own.every((m) => m >= MAX_M), fresh: own.every((m) => m === 0) }, tileClass?.(word)]} data-g={tileGender?.(word, ms)} aria-label="{tileName(word, ms)}: {word.es}. Dominio {own.join(', ')} de {MAX_M}" onclick={() => game.speak(game.spokenWord(word), true)}>{@render face(word, ms)}<span class="meters">{#each dirs as dir, k}<span class={['meter', dir, { none: !game.hasCard(i, dir) }]}>{#each { length: MAX_M } as _, j}<i class={{ on: j < ms[k] }}></i>{/each}</span>{/each}</span></button>
  {/each}
</div>
