<script>
  // Changes the language of the whole site and loads the page again. It is only on the front page,
  // next to its title. It takes the colour of the text around it.
  import { LANGS, lang, setLang } from '#lib/lang.js';

  let { source } = $props(); // language the app is written in, for the prerendered page
  let on = $state(lang ?? source);

  function choose(to) {
    if (to === on) return;
    on = to; // so that it shows at once, before the page is back
    setLang(to);
  }
</script>

<div class="lang-switch" role="group" aria-label={Object.values(LANGS).join(' / ')}>
  {#each Object.entries(LANGS) as [code, name] (code)}
    <button type="button" lang={code} aria-label="{code.toUpperCase()} {name}" aria-pressed={on === code} onclick={() => choose(code)}><span>{code.toUpperCase()}</span></button>
  {/each}
</div>

<style>
  .lang-switch { display: flex; margin-left: -10px; }
  button {
    all: unset;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    min-height: 44px;
    color: inherit;
    font-size: 0.88rem;
    font-weight: 600;
    font-family: inherit;
    line-height: 1;
    cursor: pointer;
  }
  /* The language in use stands out; the others are still readable. */
  span { padding: 4px 0; border-bottom: 2px solid transparent; opacity: 0.65; }
  button:hover span { opacity: 1; }
  [aria-pressed="true"] span { border-color: currentColor; opacity: 1; }
  button:focus-visible { outline: 2px solid currentColor; outline-offset: -4px; }
</style>
