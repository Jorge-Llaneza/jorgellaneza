<script>
  import AchList from './AchList.svelte';
  import { levelPct } from '../progress.js';

  /**
   * Pantalla de resultado. `arrival`: { label, class } del cartel de la parada nueva; `home`: el botón de volver;
   * `warns`: avisos de pocas subidas ({ again, review }); `scroll`: logros y fallos en un cuadro con su propio
   * desplazamiento; `score`: [nombre, valor] si no son los puntos; `mistake(fallo)`: cómo se pinta un fallo.
   */
  let { game, arrival, home, warns = {}, scroll = false, levelId, score, medal, mistake } = $props();
  const { R, title, sub, total, mistakes, mode, level: L, arrived } = $derived(game.result);

  // La barra se llena desde cero al llegar.
  let fill = $state('0%');
  $effect(() => {
    const to = levelPct(L);
    let id = requestAnimationFrame(() => { id = requestAnimationFrame(() => { fill = to; }); });
    return () => cancelAnimationFrame(id);
  });
</script>

{#snippet earned()}
  {#if R.newAch.length}
    <div class="res-ach">
      <h2>Erfolge desbloqueados</h2>
      <AchList list={R.newAch} plain={game.spec.plainIcons} />
    </div>
  {/if}

  {#if mistakes.length}
    <div class="res-mistakes">
      <h2>Para repasar</h2>
      <ul class="mistakes">{#each mistakes as m}<li>{@render mistake(m)}</li>{/each}</ul>
    </div>
  {/if}
{/snippet}

<section class="screen" id="screen-result" data-active="true">
  <p class="eyebrow">{mode}</p>
  <h1 class="res-title" data-medal={medal}>{title}</h1>
  <p class="lead">{sub}</p>

  <dl class="stats">
    <div><dt>{score?.[0] ?? 'Puntos'}</dt><dd>{score?.[1] ?? R.score}</dd></div>
    <div><dt>Aciertos</dt><dd>{R.correct}/{total}</dd></div>
    <div><dt>Mejor combo</dt><dd>{R.bestCombo}</dd></div>
    <div><dt>XP</dt><dd>+{R.xp}</dd></div>
  </dl>

  <div class="res-level" id={levelId}>
    {#if arrived}
      <div class="arrival">
        <span class="arrival-label">{arrival.label}</span>
        <span class={arrival.class || 'big-sign'}>{L.stop}</span>
      </div>
    {/if}
    <div class="res-bar-row">
      <span>{game.texts.level} {L.lvl} · {L.stop}</span>
      <span>{L.need ? `${L.need - L.into} XP para ${L.next}` : game.texts.routeEndResult}</span>
    </div>
    <div class="xp-bar big"><span class="xp-fill" style:width={fill}></span></div>
  </div>

  {#if scroll}<div class="res-scroll">{@render earned()}</div>{:else}{@render earned()}{/if}

  <div class="res-actions">
    <button type="button" class="btn-go small" onclick={() => game.again()}><span class="go-main">Otra ronda</span><span class="go-sub kbd-hint">o pulsa Enter</span></button>
    {#if mistakes.length}<button type="button" class="btn-ghost" onclick={() => game.review()}>Repasar fallos</button>{/if}
    <button type="button" class="btn-ghost" onclick={() => game.home()}>{home}</button>
  </div>
  {#if warns.again}<p class="up-warn">{warns.again}</p>{/if}
  {#if warns.review}<p class="up-warn">{warns.review}</p>{/if}
</section>
