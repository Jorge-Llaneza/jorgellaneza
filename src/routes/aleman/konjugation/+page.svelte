<script>
  import Head from '#lib/components/Head.svelte';
  import Rich from '#lib/components/Rich.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import Choices from '#lib/german/components/Choices.svelte';
  import Feedback from '#lib/german/components/Feedback.svelte';
  import GameApp from '#lib/german/components/GameApp.svelte';
  import HomeEnd from '#lib/german/components/HomeEnd.svelte';
  import Launch from '#lib/german/components/Launch.svelte';
  import ModeButton from '#lib/german/components/ModeButton.svelte';
  import ResultScreen from '#lib/german/components/ResultScreen.svelte';
  import Route from '#lib/german/components/Route.svelte';
  import SpeakButton from '#lib/german/components/SpeakButton.svelte';
  import Topbar from '#lib/german/components/Topbar.svelte';
  import TypeForm from '#lib/german/components/TypeForm.svelte';
  import { restart } from '#lib/restart.js';
  import { FAMILIES, VERBS } from './data.js';
  import Board from './Board.svelte';
  import Families from './Families.svelte';
  import { ConjugationGame, familyOf, TENSES } from './game.svelte.js';
  import { parts, perfect } from './forms.js';
  import css from './styles.css?inline';

  const n = VERBS.length;
  const game = new ConjugationGame();
  const { Q } = $derived(game);
</script>

<Head
  title="Konjugation — {n} verbos irregulares alemanes"
  description="{n} verbos irregulares alemanes por familias: presente, Präteritum y participio con hat o ist. Primero eliges, luego escribes y al final completas frases."
  cover
  themeColor="#d9dcd6"
  installable
  fonts="Barlow+Condensed:wght@500;600;700;800|Barlow:wght@400;500;600"
  og={{"title":"Konjugation","description":`fahren, fährt, fuhr, ist gefahren: ${n} verbos irregulares alemanes en ${FAMILIES.length} familias.`,"url":"https://jorgellaneza.es/aleman/konjugation/"}}
  twitter={{}}
/>
<Styles {css} />

<GameApp {game}>
  {#snippet topbar()}
    <Topbar {game}>
      {#snippet badge(L)}<span class="mini-sign"><span class="mini-lvl">{L.lvl}</span><span id="lvl-city">{L.stop}</span></span>{/snippet}
    </Topbar>
  {/snippet}

  {#snippet home()}
    <div class="hero">
      <p class="eyebrow">Alemán · {n} verbos irregulares</p>
      <h1>Konju&shy;gation</h1>
      <p class="lead"><i>fahren, fährt, fuhr, ist gefahren.</i> Los irregulares van por familias que cambian igual: aprendes el patrón y luego los mezclas. Cada acierto acerca el tren nocturno de <b>Kiel</b> a <b>Zürich</b>.</p>
    </div>

    <Launch {game} label="Qué tiempo practicar" options={[['mix', 'Alles'], ...Object.entries(TENSES)]} go="Abfahrt" sub={game.trainText} warn={game.warns.train} />

    <ul class="modes">
      <ModeButton {game} mode="blitz" name="Blitz" warn={game.warns.blitz}>60 segundos, cuatro opciones, los tres tiempos.</ModeButton>
      <ModeButton {game} mode="survival" name="Überleben" warn={game.warns.survival}>Tres vidas, todo escrito. El reloj se acorta con cada acierto.</ModeButton>
    </ul>

    <Families {game} />
    <Route {game} title="Strecke" />
    <HomeEnd {game} />
  {/snippet}

  {#snippet board()}<Board {game} />{/snippet}

  {#snippet answer()}
    {#if Q.mc}<Choices {game} />
    {:else}
      <TypeForm {game} placeholder={Q.card.dir === 'pp' ? 'Partizip II' : TENSES[Q.card.dir]} keysClass="umlauts">
        {#snippet before()}
          {#if game.asksAux(Q)}
            <div class={['aux', { need: game.auxNeeded }]} role="radiogroup" aria-label="Verbo auxiliar" {@attach restart(() => game.auxNeeded)}>
              {#each ['hat', 'ist'] as aux}<button type="button" role="radio" aria-checked={game.aux === aux} onclick={() => { if (Q.answered) return; game.pickAux(aux); game.box.focus({ preventScroll: true }); }}>{aux}</button>{/each}
            </div>
          {/if}
        {/snippet}
      </TypeForm>
    {/if}

    <Feedback {game}>
      {#snippet children(fb)}
        {@const v = Q.word}
        <p class="fb-msg"><Rich parts={fb.msg} /></p>
        <div class="fb-verb">
          <SpeakButton {game} />
          <div>
            <div class="fb-de" lang="de">{#if Q.card.dir === 'pp'}<b>{perfect(v)}</b>{:else}{Q.sentence ? '' : `${Q.person} `}<b>{Q.form}</b>{/if}</div>
            <div class="fb-row" lang="de">{v.de} · {v.pres ? `${v.pres.er} · ` : ''}{v.prat} · {perfect(v)}</div>
            {#if !Q.sentence}<p class="fb-ex" lang="de">{#each parts(v.ex[Q.card.dir]) as p}{#if p.gap}<b>{p.gap}</b>{:else}{p.text}{/if}{/each}</p>{/if}
            <div class="fb-note"><b>{familyOf(v).pattern}.</b> {v.note || ''}</div>
          </div>
        </div>
      {/snippet}
    </Feedback>
  {/snippet}

  {#snippet result()}
    <ResultScreen {game} arrival={{ label: 'Nächster Halt' }} home="Volver a la estación" warns={game.resultWarns}>
      {#snippet mistake({ card, given })}
        {@const v = VERBS[card.i]}
        <span class="m-dir">{game.spec.dirShort[card.dir]}</span><div><div class="m-main" lang="de">{v.de} · {#if card.dir === 'pres'}<b>er {v.pres.er}</b>{:else if card.dir === 'prat'}<b>{v.prat}</b>{:else}<b>{perfect(v)}</b>{/if}</div><div class="m-sub">{v.es}{#if given}{' · tú: '}<s>{given}</s>{/if}</div></div>
      {/snippet}
    </ResultScreen>
  {/snippet}
</GameApp>
