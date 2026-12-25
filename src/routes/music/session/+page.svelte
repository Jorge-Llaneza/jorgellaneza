<script>
  import Head from '#lib/components/Head.svelte';
  import HomeLink from '#lib/components/HomeLink.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import { onReady } from '#lib/ready.js';
  import Done from './Done.svelte';
  import Plan from './Plan.svelte';
  import Run from './Run.svelte';
  import { Practice } from './session.svelte.js';
  import css from './styles.css?inline';
  import { tr } from './i18n.js';

  const app = new Practice();
  onReady(() => app.start());
</script>

<Head
  title={app.title}
  description={tr('El plan diario de piano por etapas: escalas, técnica, repertorio, lectura, oído y teoría. Cuenta atrás con aviso sonoro al cambiar de etapa, metrónomo y semana de práctica.')}
  cover
  themeColor={{"light":"#f1ede3","dark":"#121311"}}
  installable
  fonts="Instrument+Serif:ital@0;1|IBM+Plex+Mono:wght@400;500;600|IBM+Plex+Sans:wght@400;500;600"
  og={{"title":tr('Sesión · una hora de piano por etapas'),"description":tr('Escalas 10, técnica 5, repertorio 20, lectura 10, oído 5, teoría 10. Suena un aviso al cambiar de etapa; con más o menos tiempo, el plan se ajusta solo.'),"url":"https://jorgellaneza.es/music/session/"}}
  twitter={{"description":tr('Cuenta atrás por etapas para practicar piano, con aviso sonoro y metrónomo.')}}
/>
<Styles {css} />
<svelte:document onkeydown={app.onkeydown} onvisibilitychange={app.onvisibilitychange} />

<HomeLink href="/music/" label={tr('Music')} title={tr('Volver a Music')} />
<main class="app">
  {#if app.run}<Run {app} />{:else if app.done}<Done {app} />{:else}<Plan {app} />{/if}
</main>

<noscript><p class="noscript">{tr('Esta página necesita JavaScript para contar el tiempo.')}</p></noscript>
