<script>
  import HomeLink from '#lib/components/HomeLink.svelte';
  import { onReady } from '#lib/ready.js';

  /**
   * Cabecera y menú de una app de estudio; dentro, la página que toque (`pages`: { nombre: snippet }), que se monta
   * de nuevo en cada visita. `T`: streakTitle, themeTitle, theme, loading y nav ({ página: nombre }).
   */
  let { app, T, badge, name, streak, bar, pages, noscript = '' } = $props();
  const { screen } = $derived(app);

  onReady(() => app.start());
</script>

<svelte:document onkeydown={app.onkeydown} />

<header>
  <HomeLink href="/examenes/" label={T.exams} />
  <div class="hwrap">
    <div class="brand"><span class="dot" aria-hidden="true">{badge}</span>{name}</div>
    <div class="spacer"></div>
    <span class="pill" title={T.streakTitle}>{streak(app.streak)}</span>
    <button class="btn ghost sm" title={T.themeTitle} aria-label={T.theme} onclick={() => app.toggleTheme()}>◐</button>
  </div>
  <nav>
    {#each Object.entries(T.nav) as [page, label]}
      <button class={{ on: app.ready && screen.nav === page }} onclick={() => app.go(page)}>{label}</button>
    {/each}
  </nav>
</header>
{@render bar?.()}
<main>
  {#if app.ready}
    {#key screen}{@render pages[screen.page]()}{/key}
  {:else}
    <p class="muted">{T.loading}</p>{#if noscript}<noscript><p>{noscript}</p></noscript>{/if}
  {/if}
</main>
