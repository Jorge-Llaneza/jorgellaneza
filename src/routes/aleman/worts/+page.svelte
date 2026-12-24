<script>
  import Head from '#lib/components/Head.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import ModeButton from '#lib/german/components/ModeButton.svelte';
  import WordsApp from '#lib/german/components/WordsApp.svelte';
  import { WORTS } from './data.js';
  import { createGame } from './game.js';
  import css from './styles.css?inline';

  const n = WORTS.length;
  const game = createGame();
</script>

<Head
  title="Wörter — {n} palabras alemanas"
  description="{n} palabras alemanas de todos los días (adverbios, preposiciones, adjetivos): del alemán al español, al revés o mezclado. Una ruta por los Alpes de Basel a Wien."
  cover
  themeColor="#14181d"
  installable
  fonts="Fira+Sans+Condensed:wght@500;600;700;800|Fira+Sans:wght@400;500;600"
  og={{"title":"Wörter","description":`${n} palabras alemanas de todos los días: alemán → español, español → alemán o mezclado. Cada acierto te acerca a Wien.`,"url":"https://jorgellaneza.es/aleman/worts/"}}
  twitter={{}}
/>
<Styles {css} />

<WordsApp
  {game}
  go="Los geht’s"
  tip="Cada barra se llena con cinco aciertos escritos. Toca una palabra para oírla."
  scroll
>
  {#snippet hero()}
    <p class="eyebrow">Alemán · {n} palabras</p>
    <h1>Wörter</h1>
    <p class="lead">Las palabras pequeñas que salen en cada frase: <i>noch</i>, <i>fast</i>, <i>gegenüber</i>, <i>geradeaus</i>… Cada acierto te sube un paso por los Alpes, de <b>Basel</b> a <b>Wien</b>, y las que más fallas salen más.</p>
  {/snippet}

  {#snippet modes()}
    <ModeButton {game} mode="blitz" name="Blitz" warn={game.warns.blitz}>60 segundos, cuatro opciones, ambos sentidos. Solo cuenta la velocidad.</ModeButton>
    <ModeButton {game} mode="survival" name="Überleben" warn={game.warns.survival}>Tres vidas, todo escrito. El reloj se acorta con cada acierto.</ModeButton>
  {/snippet}

  {#snippet legend()}<i class="lg esde"></i>ES→DE <i class="lg dees"></i>DE→ES{/snippet}
</WordsApp>
