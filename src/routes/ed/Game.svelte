<script>
  import { fly } from 'svelte/transition';
  import Board from './Board.svelte';
  import { nameOf } from './topics.js';
  import { tr } from './i18n.js';

  let { app } = $props();

  const v = $derived(app.view);
  const frame = $derived(v.frames[v.at]);
  const scene = $derived(v.solved && frame.after ? frame.after : frame.scene);
  const last = $derived(v.at === v.frames.length - 1);

  /** How each touchable thing looks: what was picked, what was wrong and, once answered, what was right. */
  const look = (id) => {
    if (v.solved) return frame.choices || !frame.targets.includes(id) ? (v.bad.includes(id) ? 'bad' : '') : 'good';
    if (v.bad.includes(id)) return 'bad';
    if (v.picked.includes(id)) return frame.ordered ? 'good' : 'picked';
    return '';
  };
</script>

<div class="hud">
  <h1>{nameOf(v.kind)}</h1>
  <span class="score">{v.score}</span>
  {#if v.streak > 1}{#key v.streak}<span class="streak" in:fly={{ y: 8 }}>×{v.streak}</span>{/key}{/if}
</div>
<div class="progress" role="progressbar" aria-label={tr('Progreso')} aria-valuemin="0" aria-valuemax={v.frames.length} aria-valuenow={v.at + (v.solved ? 1 : 0)}>
  <i style:width="{(100 * (v.at + (v.solved ? 1 : 0))) / v.frames.length}%"></i>
</div>

{#if v.over}
  <div class="over" in:fly={{ y: 24 }}>
    <p class="stars" role="img" aria-label={tr('Estrellas: {n} de 3', { n: v.stars })}>{#each [1, 2, 3] as s}<span class:on={s <= v.stars} style:animation-delay="{s * 0.18}s">★</span>{/each}</p>
    <p class="final">{v.score}</p>
    <p class="muted">{v.misses ? tr('Fallos: {n}', { n: v.misses }) : tr('Ni un fallo.')}</p>
    <div class="row">
      <button class="btn" onclick={() => app.play(v.kind)}>{tr('Otra partida')}</button>
      <button class="btn ghost" onclick={app.home}>{tr('Elegir otro')}</button>
    </div>
  </div>
{:else}
  <p class="ask" role="status">{frame.ask}</p>
  {#key v.shake}<div class="stage" class:shake={v.shake}>
    <Board {scene} {look} onpick={v.solved ? null : app.touch} />
  </div>{/key}

  {#if frame.choices}
    <div class="choices">
      {#each frame.choices as choice, i}
        <button class="choice {look(String(i))}" disabled={v.solved} onclick={() => app.touch(String(i))}>{choice}</button>
      {/each}
    </div>
  {/if}

  <div class="row controls">
    {#if v.solved}
      <button class="btn" onclick={app.next}>{last ? tr('Ver resultado') : tr('Seguir')}</button>
    {:else}
      {#if frame.many}<button class="btn" onclick={app.confirm}>{v.picked.length ? tr('Comprobar') : tr('Ninguno')}</button>{/if}
      <button class="btn ghost" onclick={app.show}>{tr('No lo sé')}</button>
    {/if}
    <button class="btn ghost quiet" onclick={() => app.trace(v.kind)}>{tr('En tabla, como en el examen')}</button>
  </div>
{/if}
