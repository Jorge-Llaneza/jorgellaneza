<script>
  import { INFO, SHORT } from './course.js';
  import { composite } from './engine.js';

  /** How the hands fit together, in words. now: the hit being heard. */
  let { p, now } = $props();
  const comp = composite(p), say = INFO[p.id]?.say;
  const word = (who) => ({ RL: 'juntas', RLF: 'todo' })[who] ?? who.split('').map((l) => SHORT[l]).join('+');
  const list = (l) => p.lanes[l].map((x) => x + 1).join(', ');
</script>

{#if comp.length <= 16}
  <p>Dilo en voz alta mientras suena:</p>
  <ul class="mantra">{#each comp as { pos, who }}<li class={[who.length === 1 && who, { lit: pos === now }]}>{word(who)}</li>{/each}</ul>
{/if}
{#if say}
  <p class="phrase">«{#each say as [text, strong], i}<svelte:element this={strong ? 'b' : 'span'} class={{ lit: p.comp[i] === now }}>{text}</svelte:element>{/each}»</p>
  <p class="hint">Una sílaba por golpe. Las sílabas en negrita son la mano de tres; todas juntas, el ritmo entero.</p>
{/if}
<p>
  {#if p.kind === 'group'}Cuenta {p.grid} partes iguales por vuelta. La derecha cae en {list('R')}; la izquierda, en {list('L')}.
  {:else if p.grid <= 30}Parte la vuelta en {p.grid}. La derecha cae en {list('R')}; la izquierda, en {list('L')}{p.lanes.F ? '; el pie, en ' + list('F') : ''}.
  {:else}El mínimo común múltiplo es {p.grid}: a tempo no se puede contar. Deja la izquierda en automático y aprende entre qué golpes de la derecha cae cada uno de los suyos.{/if}
</p>
