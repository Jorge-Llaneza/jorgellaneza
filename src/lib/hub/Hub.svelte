<script>
  // The menu of a section (/music/, /aleman/): one column per app, as tall as the screen and wider
  // under the pointer; one row per app on a narrow screen. `icon` is the inside of a 64x64 SVG, drawn
  // like those of the front page. `german` is a line of examples, the same in every language.
  import HomeLink from '#lib/components/HomeLink.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import css from './hub.css?inline';

  let { title, apps, note } = $props();
</script>

<Styles {css} />

<div class="hub">
  <header>
    <h1>{title}</h1>
    <HomeLink />
  </header>

  <main>
    <ul>
      {#each apps as { href, name, desc, german, foot, icon } (href)}
        <li>
          <a {href}>
            <svg viewBox="0 0 64 64" aria-hidden="true">{@html icon}</svg>
            <div>
              <h2><span class="mark">{name}</span></h2>
              {#if german}<p><i lang="de">{german}</i></p>{:else}<p>{desc}</p>{/if}
              <p class="foot">{foot}</p>
            </div>
          </a>
        </li>
      {/each}
    </ul>
  </main>

  <p class="note">{@render note()}</p>
</div>
