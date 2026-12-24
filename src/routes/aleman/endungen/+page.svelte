<script>
  import Head from '#lib/components/Head.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import Feedback from '#lib/german/components/Feedback.svelte';
  import GameApp from '#lib/german/components/GameApp.svelte';
  import HomeEnd from '#lib/german/components/HomeEnd.svelte';
  import Launch from '#lib/german/components/Launch.svelte';
  import ModeButton from '#lib/german/components/ModeButton.svelte';
  import ResultScreen from '#lib/german/components/ResultScreen.svelte';
  import Route from '#lib/german/components/Route.svelte';
  import SpeakButton from '#lib/german/components/SpeakButton.svelte';
  import Topbar from '#lib/german/components/Topbar.svelte';
  import Board from './Board.svelte';
  import Minimap from './Minimap.svelte';
  import Picker from './Picker.svelte';
  import RasterMode from './RasterMode.svelte';
  import Tables from './Tables.svelte';
  import { POSS } from './data.js';
  import { EndingsGame, FOCUS_LABEL, fmtTime } from './game.svelte.js';
  import { GEN_SHORT, parseCell } from './grammar.js';
  import css from './styles.css?inline';

  const game = new EndingsGame();
  const { Q, R } = $derived(game);

  /** Etiqueta de un fallo: la persona del posesivo, o el caso y el género. */
  function cellTag(k) {
    const c = parseCell(k);
    return c.kind === 'p' ? POSS[Number(c.T)].p.replace(' ·pl', '') : `${c.C} ${GEN_SHORT[c.G]}`;
  }
</script>

<Head
  title="Endungen — adjetivos y posesivos en alemán"
  description="Declinación de adjetivos y posesivos en alemán: der alte, einen alten, mit kaltem, seiner, eure. Frases con huecos, tablas contrarreloj y una línea de U-Bahn de Pankow a Ruhleben."
  cover
  themeColor="#0e1420"
  installable
  fonts="Barlow+Condensed:wght@500;600;700;800|Barlow:wght@400;500;600"
  og={{"title":"Endungen","description":"der alte, einen alten, mit kaltem, seiner, eure: las terminaciones de adjetivos y posesivos en alemán, casilla a casilla.","url":"https://jorgellaneza.es/aleman/endungen/"}}
  twitter={{}}
/>
<Styles {css} />

<GameApp {game} mode={R?.mode} detail={game.hudDetail} clock={game.clock}>
  {#snippet topbar()}
    <Topbar {game} voiceTitle="Leer la frase en alemán">
      {#snippet badge(L)}<span class="mini-sign"><span class="mini-u">U</span><span id="lvl-city">{L.stop}</span></span>{/snippet}
    </Topbar>
  {/snippet}

  {#snippet home()}
    <div class="hero">
      <p class="eyebrow">Alemán · declinación</p>
      <h1>End<span>ungen</span></h1>
      <p class="lead"><i>der alte</i>, <i>einen alten</i>, <i>mit kaltem</i>, <i>seiner</i>, <i>eure</i>. Rellenas el hueco, la frase te dice el caso. Cada acierto es una parada de la U2, de <b>Pankow</b> a <b>Ruhleben</b>.</p>
    </div>

    <Launch {game} label="Qué practicar" options={Object.entries(FOCUS_LABEL)} go="Einsteigen" sub={game.trainText} />

    <ul class="modes">
      <ModeButton {game} mode="blitz" name="Blitz">60 segundos. Solo la terminación del adjetivo, cinco botones: -e -en -er -es -em.</ModeButton>
      <ModeButton {game} mode="survival" name="Überleben">Tres vidas, frase entera, sin pistas. El reloj se acorta con cada acierto.</ModeButton>
      <RasterMode {game} />
    </ul>

    <Route {game} title="Linie U2" />
    <Tables {game} />
    <HomeEnd {game} />
  {/snippet}

  {#snippet board()}
    {#if R.mode === 'raster'}<Minimap {game} />{/if}
    <Board {game} />
  {/snippet}

  {#snippet answer()}
    {#if !Q.feedback}<Picker {game} />{/if}
    <Feedback {game}>
      {#snippet children(fb)}
        <div class="fb-line">
          <SpeakButton {game} label="Escuchar la frase" />
          <p class="fb-sent" lang="de">{fb.sentence}</p>
        </div>
        <ul class="fb-rules">{#each fb.rules as r}<li class={{ miss: r.bad }}>{r.text}</li>{/each}</ul>
      {/snippet}
    </Feedback>
  {/snippet}

  {#snippet result()}
    {@const { R } = game.result}
    <ResultScreen
      {game}
      arrival={{ label: 'Nächster Halt' }}
      home="Volver a la línea"
      score={R.mode === 'raster' ? ['Tiempo', fmtTime(R.final)] : null}
      medal={R.mode === 'raster' ? R.medal : null}
    >
      {#snippet mistake({ card, given, right })}
        <span class="m-tag">{cellTag(card.k)}</span><div><div class="m-main" lang="de">{right}</div><div class="m-sub">{#if given}tú: <s>{given}</s>{:else}sin responder{/if}</div></div>
      {/snippet}
    </ResultScreen>
  {/snippet}
</GameApp>
