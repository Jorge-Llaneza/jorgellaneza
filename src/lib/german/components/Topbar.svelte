<script>
  import HomeLink from '#lib/components/HomeLink.svelte';
  import { DAILY_GOAL } from '../game.svelte.js';
  import { levelPct } from '../progress.js';

  /** Barra de arriba: volver (a Alemán desde la portada; a la portada desde una ronda o su resultado), nivel (`badge`: la señal con la parada), racha, objetivo y sonido. */
  let { game, badge, id, voiceTitle = 'Pronunciación en alemán' } = $props();
  const L = $derived(game.level);
  const { streak, todayXp } = $derived(game);
</script>

<header class="topbar">
  {#if game.screen === 'home'}
    <HomeLink href="/aleman/" label="Alemán" />
  {:else}
    <HomeLink href="./" label={game.spec.name} onback={() => game.quitRound()} />
  {/if}
  <div class="player" {id} title="Nivel y experiencia">
    {@render badge(L)}
    <span class="xp">
      <span class="xp-bar"><span class="xp-fill" style:width={levelPct(L)}></span></span>
      <span class="xp-label">{L.need ? `${L.into} / ${L.need} XP` : `${game.S.xp} XP · ${game.texts.routeEnd}`}</span>
    </span>
  </div>
  <div class="chips">
    <span class={['chip', { lit: game.playedToday }]} id="streak-chip" title={streak ? `Racha de ${streak} día${streak === 1 ? '' : 's'}` : 'Juega hoy para empezar una racha'}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2.5 1.2-3.8 2-5 .3 1.6 1 2.6 2 3 0-3.5-.5-6 1-9z"/></svg>
      <span>{streak}</span>
    </span>
    <span class={['chip goal', { done: todayXp >= DAILY_GOAL }]} id="goal-chip" title="Objetivo diario">
      <svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="14" class="ring-bg"/><circle cx="18" cy="18" r="14" class="ring" style:stroke-dashoffset={88 - 88 * Math.min(1, todayXp / DAILY_GOAL)}/></svg>
      <span id="goal-num">{Math.min(todayXp, DAILY_GOAL)}/{DAILY_GOAL}</span>
    </span>
    <button type="button" class="icon-btn" aria-pressed={game.S.sound} title="Efectos de sonido" onclick={() => game.toggleSound()}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path class="on" d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none"/><path class="off" d="M16 9l6 6M22 9l-6 6" fill="none"/></svg>
    </button>
    <button type="button" class="icon-btn" id="btn-voice" aria-pressed={game.S.voice} title={voiceTitle} onclick={() => game.toggleVoice()}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><text x="12" y="13.6" text-anchor="middle">DE</text></svg>
    </button>
  </div>
</header>
