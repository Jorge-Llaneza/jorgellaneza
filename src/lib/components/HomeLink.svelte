<script>
  // The way back from every screen, always the same round arrow in the same corner. Where it leads (the root
  // page, the app's hub or, from inside an app, its menu: `onback`) is its name, for screen readers and
  // as a tooltip. Each site gives .home-link its colours.
  let { href = '/', label = 'jorgellaneza.es', onback = null } = $props();

  function click(e) {
    if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onback();
  }
</script>

<a class="home-link" {href} title={label} onclick={onback ? click : undefined}><span aria-hidden="true">&larr;</span><span class="name">{label}</span></a>

<style>
  /* Its shape and its corner are decided here and are the same on every page: a site only gives it
     colours (.home-link), and the selectors below outrank anything else it says. */
  :global(a.home-link) {
    position: fixed;
    top: max(10px, env(safe-area-inset-top));
    left: max(12px, env(safe-area-inset-left));
    z-index: 60;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    margin: 0;
    padding: 0;
    font: 600 18px/1 system-ui, -apple-system, "Segoe UI", sans-serif;
    letter-spacing: normal;
    text-transform: none;
    text-decoration: none;
    border-width: 1px;
    border-style: solid;
    border-radius: 999px;
  }
  :global(:where(a.home-link)) {
    color: inherit;
    background: var(--bg, transparent);
    border-color: color-mix(in srgb, currentColor 35%, transparent);
  }
  .name { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  /* Inside a session (guest.js) the way out to the hub is the session's; an app's own menu stays within reach. */
  :global([data-guest] a.home-link[href="/music/"]) { display: none; }
  /* In a top bar it takes its place in the row, which is in that same corner. */
  :global(.topbar a.home-link) { position: static; flex: none; }
</style>
