<script>
  import { SHORT, infoOf } from './course.js';
  import { composite } from './engine.js';
  import { tr } from './i18n.js';

  /** How the hands fit together, in words. now: the hit being heard. */
  let { p, now } = $props();
  const comp = composite(p), say = infoOf(p.id)?.say;
  const word = (who) => ({ RL: tr('juntas'), RLF: tr('todo') })[who] ?? who.split('').map((l) => SHORT[l]).join('+');
  const list = (l) => p.lanes[l].map((x) => x + 1).join(', ');
</script>

{#if comp.length <= 16}
  <p>{tr('Dilo en voz alta mientras suena:')}</p>
  <ul class="mantra">{#each comp as { pos, who }}<li class={[who.length === 1 && who, { lit: pos === now }]}>{word(who)}</li>{/each}</ul>
{/if}
{#if say}
  <p class="phrase">«{#each say as [text, strong], i}<svelte:element this={strong ? 'b' : 'span'} class={{ lit: p.comp[i] === now }}>{text}</svelte:element>{/each}»</p>
  <p class="hint">{tr('Una sílaba por golpe. Las sílabas en negrita son la mano de tres; todas juntas, el ritmo entero.')}</p>
{/if}
<p>
  {#if p.kind === 'group'}{tr('Cuenta {grid} partes iguales por vuelta. La derecha cae en {a}; la izquierda, en {b}.', { grid: p.grid, a: list('R'), b: list('L') })}
  {:else if p.grid <= 30}{tr('Parte la vuelta en {grid}. La derecha cae en {a}; la izquierda, en {b}{c}.', { grid: p.grid, a: list('R'), b: list('L'), c: p.lanes.F ? tr('; el pie, en ') + list('F') : '' })}
  {:else if p.turned}{tr('El mínimo común múltiplo es {grid}: a tempo no se puede contar. Deja la derecha en automático y aprende entre qué golpes de la izquierda cae cada uno de los suyos.', { grid: p.grid })}
  {:else}{tr('El mínimo común múltiplo es {grid}: a tempo no se puede contar. Deja la izquierda en automático y aprende entre qué golpes de la derecha cae cada uno de los suyos.', { grid: p.grid })}{/if}
</p>
