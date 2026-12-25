<script>
  // Changes the language of the whole site and loads the page again. It is only on the
  // front page, next to its title. It takes the colour of the text around it.
  import { LANGS, lang, setLang } from '#lib/lang.js';

  let { source } = $props(); // language the app is written in, for the prerendered page
  const other = $derived((lang ?? source) === 'es' ? 'en' : 'es');
</script>

<button type="button" class="lang-switch" lang={other} onclick={() => setLang(other)}>{LANGS[other]}</button>

<style>
  .lang-switch {
    all: unset;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 0;
    color: inherit;
    font-size: 0.85rem;
    font-weight: 600;
    font-family: inherit;
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
  .lang-switch:focus-visible { outline: 2px solid currentColor; outline-offset: -4px; }
</style>
