<script>
  import LangSwitch from '#lib/components/LangSwitch.svelte';
  import { account } from '#lib/account.js';
  import Head from '#lib/components/Head.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import { onReady } from '#lib/ready.js';
  import Account from './Account.svelte';
  import Backup from './Backup.svelte';
  import DockIcon from './DockIcon.svelte';
  import { SITES } from './sites.js';
  import css from './styles.css?inline';
  import { tr } from './i18n.js';

  onReady(() => { account.prepare(); });
</script>

{#snippet wip()}{tr('Translations are a work in progress. Leave your suggestions on')} <a href="https://github.com/Jorge-Llaneza/jorgellaneza/issues">GitHub issues</a>.{/snippet}

<Head
  title={tr('Llaneza’s playground')}
  description={tr('Static sites hung off jorgellaneza.es: a handful of study tools and a music production page.')}
  cover
  themeColor="#2b2b2b"
  icon="/favicon.svg"
  appTitle={tr('Llaneza\'s playground')}
  installable
  fonts="Anton|Archivo:wght@400;600|Roboto:wght@500"
  og={{"title":tr('Llaneza’s playground'),"description":tr('Static sites hung off jorgellaneza.es. Do not take most of them seriously.'),"url":"https://jorgellaneza.es/"}}
  twitter={{}}
/>
<Styles {css} />

  <div class="wrap">
    <main class="tiles">
      <header>
        <h1>{tr('Llaneza’s playground')}</h1>
        <p>{tr('Do not take most of it seriously.')}</p>
        <LangSwitch source="en" />
        <p class="wip">{@render wip()}</p>
      </header>
      {#each SITES as { href, name, desc, icon } (href)}
        <a class="tile" {href}>
          <svg viewBox="0 0 64 64" aria-hidden="true">{@html icon}</svg>
          <div>
            <h2><span class="mark">{name}</span></h2>
            <p>{desc}</p>
          </div>
        </a>
      {/each}
    </main>

    <!-- One row of buttons at the foot of the first screen; what they do is explained below it. -->
    <div class="dock">
      <Account />
      <Backup />
      <a class="github" href="https://github.com/Jorge-Llaneza"><DockIcon name="github" /><span class="label">{tr('My GitHub')}</span></a>
    </div>

    <footer>
      <!-- On a phone the note about the translations doesn't fit under the switch. -->
      <p class="wip">{@render wip()}</p>
      <span>{tr('Site fully vibe coded with Claude Code (Kinda obvious, isn\'t it?). Although I do have some nice hand-crafted projects on my')} <a href="https://github.com/Jorge-Llaneza">{tr('personal github')}</a></span>
      <a href="https://github.com/Jorge-Llaneza/jorgellaneza">{tr('Source on GitHub')} <span aria-hidden="true">&rarr;</span></a>
    </footer>
  </div>
