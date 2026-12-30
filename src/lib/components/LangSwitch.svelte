<script>
  // Changes the language of the whole site and loads the page again: off is English, on is Spanish.
  // It is only on the front page, next to its title. It takes the colour of the text around it.
  import { LANGS, fallbackLang, setLang } from '#lib/lang.js';

  let { source } = $props(); // language the app is written in, for the prerendered page
  let on = $state((fallbackLang ?? source) === 'es');

  function flip() {
    on = !on; // so that it moves at once, before the page is back
    setLang(on ? 'es' : 'en');
  }
</script>

<button type="button" class="lang-switch" role="switch" aria-checked={on} aria-label={LANGS.es} onclick={flip}>
  <span class="name" aria-hidden="true">EN</span>
  <span class="track"></span>
  <span class="name" aria-hidden="true">ES</span>
</button>

<style>
  .lang-switch {
    all: unset;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    gap: 9px;
    min-height: 44px;
    color: inherit;
    font-size: 0.88rem;
    font-weight: 600;
    font-family: inherit;
    line-height: 1;
    cursor: pointer;
  }
  .track {
    box-sizing: border-box;
    width: 42px;
    height: 24px;
    padding: 3px;
    border: 2px solid currentColor;
    border-radius: 12px;
  }
  .track::before {
    content: "";
    display: block;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: currentColor;
    transition: transform 0.15s;
  }
  [aria-checked="true"] .track::before { transform: translateX(18px); }
  /* The language in use stands out; the other one is still readable. */
  .name { opacity: 0.65; }
  [aria-checked="false"] .name:first-child, [aria-checked="true"] .name:last-child { opacity: 1; }
  .lang-switch:focus-visible { outline: 2px solid currentColor; outline-offset: 0; }
  @media (prefers-reduced-motion: reduce) { .track::before { transition: none; } }
</style>
