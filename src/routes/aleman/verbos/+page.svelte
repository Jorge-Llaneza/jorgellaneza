<script>
  import Head from '#lib/components/Head.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import ModeButton from '#lib/german/components/ModeButton.svelte';
  import WordsApp from '#lib/german/components/WordsApp.svelte';
  import { restart } from '#lib/restart.js';
  import { VERBOS } from './data.js';
  import { PERF_TOTAL, VerbsGame, perfect } from './game.svelte.js';
  import css from './styles.css?inline';

  const n = VERBOS.length;
  const game = new VerbsGame();
</script>

<Head
  title="Verben — {n} verbos alemanes"
  description="{n} verbos alemanes: del español al alemán y del alemán al español. Combos, niveles y una ruta de Aachen a Berlín."
  cover
  themeColor="#1b1d1f"
  installable
  fonts="Barlow+Condensed:wght@500;600;700;800|Barlow:wght@400;500;600"
  og={{"title":"Verben","description":`${n} verbos alemanes: español → alemán y alemán → español. Cada acierto te acerca a Berlín.`,"url":"https://jorgellaneza.es/aleman/verbos/"}}
  twitter={{}}
/>
<Styles {css} />

<WordsApp
  {game}
  go="Losfahren"
  tip="Cada barra se llena con cinco aciertos escritos. Toca un verbo para oírlo."
>
  {#snippet hero()}
    <p class="eyebrow">Alemán · {n} verbos</p>
    <h1>Verben</h1>
    <p class="lead">Del español al alemán y del alemán al español. Cada acierto suma kilómetros en la ruta de <b>Aachen</b> a <b>Berlín</b>; los verbos que más fallas salen más.</p>
  {/snippet}

  {#snippet modes()}
    <ModeButton {game} mode="blitz" name="Blitz" warn={game.warns.blitz}>60 segundos, cuatro opciones, ambos sentidos. Solo cuenta la velocidad.</ModeButton>
    <ModeButton {game} mode="survival" name="Überleben" warn={game.warns.survival}>Tres vidas, todo escrito. El reloj se acorta con cada acierto.</ModeButton>
    <ModeButton {game} mode="perf" name="Perfekt" record="{game.perfDone}/{PERF_TOTAL}" warn={game.warns.perf}>Elige <i>hat</i> o <i>ist</i> y escribe el participio. Sin los regulares en <i>-ieren</i>; los irregulares básicos están en Konjugation.</ModeButton>
  {/snippet}

  {#snippet legend()}<i class="lg esde"></i>ES→DE <i class="lg dees"></i>DE→ES <i class="lg perf"></i>Perfekt{/snippet}

  {#snippet before()}
    {#if game.Q.type === 'perf'}
      <div class={['aux', { need: game.auxNeeded }]} role="radiogroup" aria-label="Verbo auxiliar" {@attach restart(() => game.auxNeeded)}>
        {#each ['hat', 'ist'] as aux}<button type="button" role="radio" aria-checked={game.aux === aux} onclick={() => { if (game.Q.answered) return; game.pickAux(aux); game.box.focus({ preventScroll: true }); }}>{aux}</button>{/each}
      </div>
    {/if}
  {/snippet}

  {#snippet more(v)}{' · '}<span>{perfect(v)}</span>{/snippet}
  {#snippet mistakeMain(v)}<b>{v.de}</b> · <span>{perfect(v)}</span>{/snippet}
</WordsApp>
