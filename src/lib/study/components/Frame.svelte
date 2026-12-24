<script>
  import { onReady } from '#lib/ready.js';

  /**
   * Cabecera y menú de una app de estudio; dentro, la página que toque (`pages`: { nombre: snippet }), que se monta
   * de nuevo en cada visita. `T`: homeLink, streakTitle, themeTitle, theme, loading y nav ({ página: nombre }).
   */
  let { app, T, badge, name, streak, bar, pages, noscript = '' } = $props();
  const { screen } = $derived(app);

  onReady(() => app.start());
</script>

<svelte:document onkeydown={app.onkeydown} />

<header>
  <div class="hwrap">
    <a class="home" href="/" title={T.homeLink} aria-label={T.homeLink}>&larr;</a>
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
