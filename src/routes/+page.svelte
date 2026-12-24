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
  const day = (iso) => { const [y, m, d] = iso.split('-'); return `${+d} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]} ${y}`; };
</script>

<Head
  title="Llaneza’s playground"
  description="Static sites hung off jorgellaneza.es: a handful of study tools and a music production page."
  cover
  themeColor="#2b2b2b"
  icon="/favicon.svg"
  appTitle="Llaneza's playground"
  installable
  fonts="Anton|Inter:wght@400;500;600"
  og={{"title":"Llaneza’s playground","description":"Static sites hung off jorgellaneza.es. Do not take most of them seriously.","url":"https://jorgellaneza.es/"}}
  twitter={{}}
/>
<Styles {css} />

  <div class="wrap">
    <header>
      <span class="eyebrow">jorgellaneza.es</span>
      <h1>Llaneza&rsquo;s playground</h1>
      <p class="intro">A handful of static sites built for one-off reasons. <b>Do not take most of them seriously.</b></p>
    </header>

    <Account />

    <main>
      <ul class="sites">
        {#each SITES as { href, date, name, desc, tag, green } (href)}
          <li>
            <a class="site" {href}>
              <time class="date" datetime={date}>{day(date)}</time>
              <div>
                <span class="name">{name}</span>
                <span class="desc">{desc}</span>
              </div>
              <span class={['tag', { green }]}>{tag}</span>
              <span class="arrow" aria-hidden="true">&rarr;</span>
            </a>
          </li>
        {/each}
      </ul>
    </main>

    <Backup />

    <footer>
      <span>Site fully vibe coded with Claude Code (Kinda obvious, isn't it?). Although I do have some nice hand-crafted projects on my <a href="https://github.com/Jorge-Llaneza">personal github</a></span>
      <a href="https://github.com/Jorge-Llaneza/jorgellaneza">Source on GitHub <span aria-hidden="true">&rarr;</span></a>
    </footer>
  </div>
