<script>
  import Head from '#lib/components/Head.svelte';
  import Rich from '#lib/components/Rich.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import CardCorner from '#lib/german/components/CardCorner.svelte';
  import LevelBar from '#lib/german/components/LevelBar.svelte';
  import ModeButton from '#lib/german/components/ModeButton.svelte';
  import VocabApp from '#lib/german/components/VocabApp.svelte';
  import { restart } from '#lib/restart.js';
  import { ARTS, full, plFull } from './check.js';
  import { SUSTANTIVOS } from './data.js';
  import { NounsGame } from './game.js';
  import css from './styles.css?inline';

  const n = SUSTANTIVOS.length;
  const game = new NounsGame();
  const { Q } = $derived(game);

  const DIR_LABEL = { esde: 'Español → Deutsch', dees: 'Deutsch → Español', genus: 'der, die o das', plural: 'Singular → Plural' };
  const TICKET_DIR = { esde: 'ES → DE', dees: 'DE → ES', genus: 'GÉNERO', plural: 'SG → PL' };
  const PICTURE = { der: 'héroe', die: 'reina', das: 'objeto' };
</script>

<Head
  title="der die das — {n} sustantivos alemanes"
  description="{n} sustantivos alemanes: del español al alemán, del alemán al español y der/die/das con colores por género. Una ruta en ferry de Emden a Rügen."
  cover
  themeColor="#0e1a24"
  installable
  fonts="Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800|Atkinson+Hyperlegible:wght@400;700"
  og={{"title":"der die das","description":`${n} sustantivos alemanes: traducción en los dos sentidos y género con colores. Azul der, rojo die, verde das.`,"url":"https://jorgellaneza.es/aleman/sustantivos/"}}
  twitter={{}}
/>
<Styles {css} />

<VocabApp
  {game}
  choice="Qué practicar"
  options={[['esde', 'ES → DE'], ['dees', 'DE → ES'], ['genus', 'Género'], ['plural', 'Plural'], ['mix', 'Mixto']]}
  go="Leinen los!"
  routeTitle="Fährroute"
  stopName="port"
  tip="El color del artículo aparece cuando aciertas el género (si la terminación es regular, con cualquier acierto). Cada barra se llena con cinco aciertos. Toca una palabra para oírla."
  tileClass={(w) => ({ long: w.de.length > 13 })}
  tileGender={(w, ms) => (game.knowsGender(w, ms) ? w.art : null)}
  tileName={(w, ms) => (game.knowsGender(w, ms) ? full(w) : w.de)}
  placeholder={(Q) => game.placeholder(Q)}
  keysClass="keyrow"
  solutionClass="fb-noun"
  arrival={{ label: 'Nuevo puerto', class: 'big-stub' }}
  mistakeSub={(w, card) => card.dir === 'plural' && `pl. ${plFull(w)}`}
>
  {#snippet badge(L)}<span class="stub"><span class="stub-lvl">{L.lvl}</span><span id="lvl-port">{L.stop}</span></span>{/snippet}

  {#snippet hero()}
    <p class="eyebrow">Alemán · {n} sustantivos</p>
    <h1><span class="g-der">der</span> <span class="g-die">die</span> <span class="g-das">das</span></h1>
    <p class="lead">Traduce del español al alemán y vuelta, fija el género con tus colores y pasa del singular al plural. Cada acierto te lleva un puerto más lejos, de <b>Emden</b> a <b>Rügen</b>.</p>
  {/snippet}

  {#snippet modes()}
    <ModeButton {game} mode="blitz" name="Sturmflut" warn={game.warns.blitz}>60 segundos de der, die o das. Teclas 1, 2 y 3.</ModeButton>
    <ModeButton {game} mode="survival" name="Seenot" warn={game.warns.survival}>Tres vidas, todo escrito y con artículo. El reloj se acorta con cada acierto.</ModeButton>
  {/snippet}

  {#snippet extra()}
    <section class="block">
      <h2>Tus colores</h2>
      <p class="muted small">Tu tabla de asociaciones. Las respuestas, los botones y la colección usan estos colores.</p>
      <div class="keys">
        <div class="key der"><b>der</b><span>Azul</span><small>Fuego · fuerza · héroe</small></div>
        <div class="key die"><b>die</b><span>Rojo</span><small>Agua · naturaleza · reina</small></div>
        <div class="key das"><b>das</b><span>Verde</span><small>Metal · hielo · bebé u objeto</small></div>
      </div>
    </section>
  {/snippet}

  {#snippet legend()}<i class="lg esde"></i>ES→DE <i class="lg dees"></i>DE→ES <i class="lg genus"></i>Género <i class="lg plural"></i>Plural{/snippet}

  {#snippet face(w, ms)}
    {@const known = game.knowsGender(w, ms)}
    <span class="tile-de"><span class="tile-art">{known ? w.art : '···'}</span><span class="tile-word" lang="de">{w.hy || w.de}</span></span><span class="tile-tr">{w.es}</span>
  {/snippet}

  {#snippet board()}
    {@const { word, card: { dir } } = Q}
    {@const revealed = dir === 'genus' && Q.answered}
    <div class={['ticket', game.mood]} data-dir={dir} data-reveal={revealed ? word.art : null} {@attach restart(() => game.shakes)}>
      <div class="ticket-stub"><span>{TICKET_DIR[dir]}</span></div>
      <div class="ticket-body">
        <span class="ticket-label">{Q.def ? 'Beschreibung' : DIR_LABEL[dir]}</span>
        {#if Q.def}<div class="card-def" lang="de">{Q.def}</div>
        {:else}<div class="ticket-word">{#if dir === 'esde'}{word.es}{:else}{#if dir !== 'genus' || revealed}<span class="w-art {word.art}">{word.art}</span>{/if}{word.de}{/if}</div>{/if}
        <span class="ticket-hint"><Rich parts={Q.line ?? game.hintLine(Q)} /></span>
      </div>
      <LevelBar {game} />
      <CardCorner {game} />
    </div>
  {/snippet}

  {#snippet tap()}
    <div class="genders">
      {#each ARTS as art, k}<button type="button" class={['gbtn', art, game.genderClass(art)]} data-key={k + 1} disabled={Q.answered} onclick={() => game.answerGenus(art)}><b>{art}</b><small>{PICTURE[art]}</small></button>{/each}
    </div>
  {/snippet}

  {#snippet keys()}
    {#each ARTS as art}<button type="button" class="art {art}" aria-pressed={game.typedArt === art} onclick={() => game.setArticle(art)}>{art}</button>{/each}
    <span class="keyrow-gap"></span>
  {/snippet}

  {#snippet solution(w)}
    <div class="fb-de"><b class="fb-art {w.art}">{w.art}</b> <b>{w.de}</b> <span class="fb-pl">{w.pl ? `· pl. die ${w.pl}` : '· sin plural habitual'}</span></div>
    <div class="fb-es">{w.es}{w.ok.length ? ` (también: ${w.ok.join(', ')})` : ''}</div>
  {/snippet}

  {#snippet mistakeMain(w)}<span class={w.art}>{w.art}</span> <span>{w.de}</span>{/snippet}
</VocabApp>
