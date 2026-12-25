<script>
  import Head from '#lib/components/Head.svelte';
  import HomeLink from '#lib/components/HomeLink.svelte';
  import { VERBS } from './konjugation/data.js';
  import { SUSTANTIVOS } from './sustantivos/data.js';
  import { VERBOS } from './verbos/data.js';
  import { WORTS } from './worts/data.js';
  import HubItem from './HubItem.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import css from './styles.css?inline';
  import { tr } from './i18n.js';
</script>

<Head
  title={tr('Alemán — vocabulario, declinación y conjugación')}
  description={tr('Juegos de alemán en español: sustantivos con der/die/das, verbos, las palabras pequeñas de cada frase, las terminaciones de adjetivos y posesivos y los verbos irregulares.')}
  cover
  themeColor="#2b2b2b"
  fonts="Anton|Inter:wght@400;500;600"
  og={{"title":tr('Alemán'),"description":tr('Sustantivos con der/die/das, verbos, palabras pequeñas terminaciones de adjetivos y verbos irregulares. Cinco rutas: Emden a Rügen, Aachen a Berlín, Basel a Wien, la U2 de Berlín y Kiel a Zürich.'),"url":"https://jorgellaneza.es/aleman/"}}
  twitter={{}}
/>
<Styles {css} />

  <div class="wrap">
    <HomeLink />

    <header>
      <h1>{tr('Alemán')}</h1>
      <p class="intro">{tr('Tres juegos de vocabulario, uno de declinación y uno de conjugación, con la misma mecánica: niveles, combos, Blitz y Überleben. Lo que más fallas sale más.')}</p>
    </header>

    <main>
      <ul class="games">
        {#snippet sustantivos()}{tr('{length} sustantivos, del español al alemán y al revés, y el artículo con colores: azul der, rojo die, verde das.', { length: SUSTANTIVOS.length })}{/snippet}
        <HubItem href="sustantivos/" name="der die das" foot="Emden &rarr; R&uuml;gen" desc={sustantivos} />
        {#snippet verbos()}{tr('{length} verbos, del español al alemán y del alemán al español.', { length: VERBOS.length })}{/snippet}
        <HubItem href="verbos/" name="Verben" foot="Aachen &rarr; Berl&iacute;n" desc={verbos} />
        {#snippet worts()}{tr('{length} palabras pequeñas que salen en cada frase:', { length: WORTS.length })} <i>noch</i>, <i>fast</i>, <i>gegen&uuml;ber</i>, <i>geradeaus</i>{tr('. Alemán, español o mezclado.')}{/snippet}
        <HubItem href="worts/" name="W&ouml;rter" foot="Basel &rarr; Wien" desc={worts} />
        {#snippet endungen()}{tr('Terminaciones de adjetivos y posesivos:')} <i>der alte</i>, <i>einen alten</i>, <i>mit kaltem</i>, <i>seiner</i>, <i>eure</i>{tr('. Frases con huecos y tablas contrarreloj.')}{/snippet}
        <HubItem href="endungen/" name="Endungen" foot="U2 &middot; Pankow &rarr; Ruhleben" desc={endungen} />
        {#snippet konjugation()}{tr('{length} verbos irregulares por familias:', { length: VERBS.length })} <i>fahren</i>, <i>f&auml;hrt</i>, <i>fuhr</i>, <i>ist gefahren</i>{tr('. Eliges, escribes y completas frases.')}{/snippet}
        <HubItem href="konjugation/" name="Konjugation" foot="Kiel &rarr; Z&uuml;rich" desc={konjugation} />
      </ul>
      <p class="note">{tr('El progreso se guarda en este navegador. Para pasarlo a otro dispositivo, usa la copia de seguridad de')} <a href="/">jorgellaneza.es</a>.</p>
    </main>
  </div>
