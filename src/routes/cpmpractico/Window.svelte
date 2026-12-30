<script>
  // A Swing window drawn from its description in faults.js. Each component is a Spot; rows of buttons and
  // panels have a tab of their own, so that they can be pointed at too.
  import Spot from './Spot.svelte';
  import Text from './Text.svelte';
  import { tr } from './i18n.js';

  let { app, parts } = $props();
  const containers = $derived(parts.some((p) => p.type === 'buttons' || p.type === 'group'));
</script>

<div class="window" lang="es">
  {#each parts as p, i (i)}
    {@const id = String(i)}
    {#if p.type === 'titlebar'}
      <Spot {app} {id} why={p.why} class="titlebar"><span><span class="icon" aria-hidden="true"></span>{p.text}</span><span class="x" aria-hidden="true">✕</span></Spot>
    {:else if p.type === 'field'}
      <Spot {app} {id} why={p.why} class="field">
        <span><Text text={p.label} /></span>
        <span class="input {p.input}">{p.value}{#if p.input === 'combo'}<span aria-hidden="true">▾</span>{:else if p.input === 'spinner'}<span aria-hidden="true">▴▾</span>{/if}</span>
      </Spot>
    {:else if p.type === 'list'}
      <Spot {app} {id} why={p.why} class="field list">
        <span><Text text={p.label} /></span>
        <span class="input">{#each p.items as x, j (j)}<span class="row" class:selected={p.selected === j}>{x}</span>{:else}<span class="row empty">{p.empty}</span>{/each}</span>
      </Spot>
    {:else if p.type === 'text'}
      <Spot {app} {id} why={p.why} class="text">{p.text}</Spot>
    {:else if p.type === 'menubar'}
      <div class="menubar">{#each p.items as x, j (j)}<Spot {app} id="{i}.{j}" why={x.why}><Text text={x.text} /></Spot>{/each}</div>
    {:else if p.type === 'menu'}
      <div class="menu">
        {#each p.items as x, j (j)}
          {#if x.separator}<hr>{:else}<Spot {app} id="{i}.{j}" why={x.why}><span><Text text={x.text} /></span><span class="accel">{x.accel}</span></Spot>{/if}
        {/each}
      </div>
    {:else if p.type === 'group'}
      <div class="group" class:titled={p.title}>
        <Spot {app} {id} why={p.why} class="handle">{tr('panel')}<span class="sr">({p.title ? tr('con borde y título') : tr('sin borde ni título')})</span></Spot>
        {#if p.title}<span class="legend">{p.title}</span>{/if}
        {#each p.items as x, j (j)}<Spot {app} id="{i}.{j}" why={x.why} class={p.kind}><span class="box" class:selected={x.selected} aria-hidden="true"></span><Text text={x.text} />{#if x.selected}<span class="sr">({tr('elegido')})</span>{/if}</Spot>{/each}
      </div>
    {:else if p.type === 'buttons'}
      <div class="buttons" class:left={p.align === 'left'}>
        <Spot {app} {id} why={p.why} class="handle">{tr('fila')}<span class="sr">({p.align === 'left' ? tr('a la izquierda') : tr('a la derecha')})</span></Spot>
        {#each p.items as x, j (j)}<Spot {app} id="{i}.{j}" why={x.why} class="btn{x.default ? ' default' : ''}{x.disabled ? ' off' : ''}"><Text text={x.text} />{#if x.default}<span class="sr">({tr('por defecto')})</span>{/if}{#if x.disabled}<span class="sr">({tr('deshabilitado')})</span>{/if}</Spot>{/each}
      </div>
    {/if}
  {/each}
</div>
{#if containers}<p class="muted">{tr('Borde azul: botón por defecto. En gris claro: deshabilitado. Las pestañas «panel» y «fila» señalan el contenedor entero.')}</p>{/if}
