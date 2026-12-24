<script>
  import Head from '#lib/components/Head.svelte';
  import HomeLink from '#lib/components/HomeLink.svelte';
  import { SUSTANTIVOS } from './sustantivos/data.js';
  import { VERBOS } from './verbos/data.js';
  import { WORTS } from './worts/data.js';
  import HubItem from './HubItem.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import css from './styles.css?inline';
</script>

<Head
  title="Alemán — vocabulario y declinación"
  description="Juegos de alemán en español: sustantivos con der/die/das, verbos, las palabras pequeñas de cada frase y las terminaciones de adjetivos y posesivos."
  cover
  themeColor="#2b2b2b"
  fonts="Anton|Inter:wght@400;500;600"
  og={{"title":"Alemán","description":"Sustantivos con der/die/das, verbos, palabras pequeñas y terminaciones de adjetivos. Cuatro rutas: Emden a Rügen, Aachen a Berlín, Basel a Wien y la U2 de Berlín.","url":"https://jorgellaneza.es/aleman/"}}
  twitter={{}}
/>
<Styles {css} />

  <div class="wrap">
    <HomeLink />

    <header>
      <h1>Alemán</h1>
      <p class="intro">Tres juegos de vocabulario y uno de declinación, con la misma mecánica: niveles, combos, Blitz y Überleben. Lo que más fallas sale más.</p>
    </header>

    <main>
      <ul class="games">
        {#snippet sustantivos()}{SUSTANTIVOS.length} sustantivos, del español al alemán y al revés, y el artículo con colores: azul der, rojo die, verde das.{/snippet}
        <HubItem href="sustantivos/" name="der die das" foot="Emden &rarr; R&uuml;gen" desc={sustantivos} />
        {#snippet verbos()}{VERBOS.length} verbos, del español al alemán y del alemán al español.{/snippet}
        <HubItem href="verbos/" name="Verben" foot="Aachen &rarr; Berl&iacute;n" desc={verbos} />
        {#snippet worts()}{WORTS.length} palabras pequeñas que salen en cada frase: <i>noch</i>, <i>fast</i>, <i>gegen&uuml;ber</i>, <i>geradeaus</i>. Alemán, español o mezclado.{/snippet}
        <HubItem href="worts/" name="W&ouml;rter" foot="Basel &rarr; Wien" desc={worts} />
        {#snippet endungen()}Terminaciones de adjetivos y posesivos: <i>der alte</i>, <i>einen alten</i>, <i>mit kaltem</i>, <i>seiner</i>, <i>eure</i>. Frases con huecos y tablas contrarreloj.{/snippet}
        <HubItem href="endungen/" name="Endungen" foot="U2 &middot; Pankow &rarr; Ruhleben" desc={endungen} />
      </ul>
      <p class="note">El progreso se guarda en este navegador. Para pasarlo a otro dispositivo, usa la copia de seguridad de <a href="/">jorgellaneza.es</a>.</p>
    </main>
  </div>
