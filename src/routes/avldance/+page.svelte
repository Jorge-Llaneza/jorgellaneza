<script>
  import { onMount } from 'svelte';
  import Head from '#lib/components/Head.svelte';
  import HomeLink from '#lib/components/HomeLink.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import { loadScript } from '#lib/load-script.js';
  import { dance } from './dance.js';
  import { createMusic } from './music.js';
  import css from './styles.css?inline';
  import { tr } from './i18n.js';

  const THREE = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  let canvas, music;
  let caption = $state.raw(null);    // { name, text, ok }
  let failed = $state(false);        // sin Three.js o sin WebGL
  let sound = $state('off');         // off, on, paused o none (no hay audio)

  onMount(() => {
    let stop, gone = false;
    loadScript(THREE).then(() => {
      if (gone) return;
      music = createMusic();
      stop = dance(canvas, { time: () => music.time, oncaption: (c) => { caption = c; } });
    }).catch(() => { failed = true; });
    return () => { gone = true; stop?.(); music?.close(); };
  });
  function play() {
    if (failed || !music) return;
    try { music.start(); sound = 'on'; } catch (e) { sound = 'none'; }
  }
</script>

<svelte:head><link rel="preload" as="script" href={THREE}></svelte:head>
<Head
  title="AVL Dembow"
  description={tr('Tres bailarines hacen una rotación AVL a la derecha al ritmo de un perreo sintetizado: 10 ← 20 ← 30 pasa a 10 ← 20 → 30.')}
  themeColor="#070204"
  og={{"title":"AVL Dembow","description":tr('Una rotación AVL bailada en el Joker, con perreo sintetizado en el navegador.'),"url":"https://jorgellaneza.es/avldance/"}}
  twitter={{}}
/>
<Styles {css} />

<HomeLink title={tr('Volver a jorgellaneza.es')} />
<div id="title">{tr('AVL Dembow en el Joker')}<small>{tr('10 ← 20 ← 30 pasa a 10 ← 20 → 30. El brazo que apunta es la flecha.')}</small></div>
<div id="caption"><div id="case">{caption?.name}</div><div id="state" class={caption && (caption.ok ? 'ok' : 'bad')}>{caption?.text}</div></div>
{#if sound === 'off' || sound === 'none'}
  <button id="play" onclick={play}>{sound === 'none' ? tr('Audio no disponible aquí') : tr('▶ Dale play (con música)')}</button>
{:else}
  <button id="toggle" onclick={() => { sound = music.toggle() ? 'on' : 'paused'; }}>{sound === 'on' ? tr('⏸ Pausa') : tr('▶ Seguir')}</button>
{/if}
{#if failed}<div id="err">{tr('No se pudo cargar Three.js o WebGL no está disponible en este navegador.')}</div>{/if}
{#if !failed}<canvas bind:this={canvas}></canvas>{/if}
