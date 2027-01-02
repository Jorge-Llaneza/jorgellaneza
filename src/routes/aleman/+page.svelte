<script>
  import Head from '#lib/components/Head.svelte';
  import HomeLink from '#lib/components/HomeLink.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import { onReady } from '#lib/ready.js';
  import { tr } from './i18n.js';
  import Profile from './Profile.svelte';
  import css from './styles.css?inline';

  let now = $state(0);
  onReady(() => { now = Date.now(); });

  const APPS = [
    { href: 'sustantivos/', name: 'der die das', desc: tr('Sustantivos y su artículo.'),
      icon: '<path d="M6 12h33l19 20-19 20H6z"/><circle class="fill" cx="39" cy="32" r="7"/><path d="M15 25h12M15 39h12"/>' },
    { href: 'verbos/', name: 'Verben', desc: tr('Verbos, en las dos direcciones.'),
      icon: '<circle class="fill" cx="40" cy="11" r="7"/><path d="M36 23L27 39l12 8-4 14M27 39l-7 12H8M36 23l8 10h13M36 23H22l-7 9"/>' },
    { href: 'worts/', name: 'Wörter', german: 'Noch, fast, gegenüber…',
      icon: '<rect class="fill" x="6" y="8" width="25" height="21" rx="3"/><rect x="39" y="8" width="19" height="21" rx="3"/><rect x="6" y="37" width="15" height="19" rx="3"/><rect class="fill" x="27" y="35" width="33" height="23" rx="3"/>' },
    { href: 'endungen/', name: 'Endungen', german: 'Der alte, einen alten.',
      icon: '<path d="M6 46h20M6 32h20M6 18h20"/><rect class="fill" x="32" y="11" width="27" height="14" rx="2"/><rect x="34" y="27" width="23" height="10" rx="2"/><path d="M34 46h23"/>' },
    { href: 'konjugation/', name: 'Konjugation', german: 'Fahren, fuhr, ist gefahren.',
      icon: '<path d="M14 32h12M26 32c8 0 8-20 18-20M26 32h18M26 32c8 0 8 20 18 20"/><circle class="fill" cx="12" cy="32" r="9"/><circle class="fill" cx="50" cy="12" r="7"/><circle class="fill" cx="50" cy="32" r="7"/><circle class="fill" cx="50" cy="52" r="7"/>' }
  ];
</script>

<Head
  title={tr('Alemán — vocabulario, declinación y conjugación')}
  description={tr('Juegos de alemán en español: sustantivos con der/die/das, verbos, las palabras pequeñas de cada frase, las terminaciones de adjetivos y posesivos y los verbos irregulares.')}
  cover
  themeColor="#2b2b2b"
  fonts="Anton|Archivo:wght@400;600"
  og={{"title":tr('Alemán'),"description":tr('Sustantivos con der/die/das, verbos, palabras pequeñas terminaciones de adjetivos y verbos irregulares. Cinco rutas: Emden a Rügen, Aachen a Berlín, Basel a Wien, la U2 de Berlín y Kiel a Zürich.'),"url":"https://jorgellaneza.es/aleman/"}}
  twitter={{}}
/>
<Styles {css} />

<div class="front">
  <header>
    <h1>{tr('Alemán')}</h1>
    <HomeLink />
  </header>

  <main>
    <Profile {now} />

    <ul class="squares">
      {#each APPS as { href, name, desc, german, icon } (href)}
        <li>
          <a {href}>
            <svg viewBox="0 0 64 64" aria-hidden="true">{@html icon}</svg>
            <div>
              <h2>{name}</h2>
              {#if german}<p><i lang="de">{german}</i></p>{:else}<p>{desc}</p>{/if}
            </div>
          </a>
        </li>
      {/each}
    </ul>
  </main>

  <p class="note">{tr('El progreso se guarda en este navegador. Para pasarlo a otro dispositivo, usa la copia de seguridad de')} <a href="/">jorgellaneza.es</a>.</p>
</div>
