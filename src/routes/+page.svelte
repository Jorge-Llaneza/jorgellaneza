<script>
  import { account } from '#lib/account.js';
  import Head from '#lib/components/Head.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import { onReady } from '#lib/ready.js';
  import Account from './Account.svelte';
  import Backup from './Backup.svelte';
  import { SITES } from './sites.js';
  import css from './styles.css?inline';

  onReady(() => { account.prepare(); });
</script>

<Head
  title="Llaneza’s playground"
  description="Static sites hung off jorgellaneza.es: a handful of study tools and a music production page."
  cover
  themeColor="#2b2b2b"
  icon="/favicon.svg"
  appTitle="Llaneza's playground"
  installable
  fonts="Anton|Archivo:wght@400;600"
  og={{"title":"Llaneza’s playground","description":"Static sites hung off jorgellaneza.es. Do not take most of them seriously.","url":"https://jorgellaneza.es/"}}
  twitter={{}}
/>
<Styles {css} />

  <div class="wrap">
    <main class="tiles">
      <header>
        <h1>Llaneza&rsquo;s playground</h1>
        <p>Do not take most of it seriously.</p>
      </header>
      {#each SITES as { href, name, desc, icon } (href)}
        <a class="tile" {href}>
          <svg viewBox="0 0 64 64" aria-hidden="true">{@html icon}</svg>
          <div>
            <h2>{name}</h2>
            <p>{desc}</p>
          </div>
        </a>
      {/each}
    </main>

    <!-- One row of buttons at the foot of the first screen; what they do is explained below it. -->
    <div class="dock">
      <Account />
      <Backup />
      <a class="github" href="https://github.com/Jorge-Llaneza">My GitHub</a>
    </div>

    <footer>
      <span>Site fully vibe coded with Claude Code (Kinda obvious, isn't it?). Although I do have some nice hand-crafted projects on my <a href="https://github.com/Jorge-Llaneza">personal github</a></span>
      <a href="https://github.com/Jorge-Llaneza/jorgellaneza">Source on GitHub <span aria-hidden="true">&rarr;</span></a>
    </footer>
  </div>
