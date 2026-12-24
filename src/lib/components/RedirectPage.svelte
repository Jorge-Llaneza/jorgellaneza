<script>
  // Left at an old address for bookmarks and installed apps.
  let { to, title, text, background, color, link } = $props();
  const url = $derived('jorgellaneza.es' + to);
  const css = $derived(`<style>body { background: ${background}; color: ${color}; font-family: sans-serif; padding: 24px; } a { color: ${link}; }</style>`);
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="robots" content="noindex">
  <link rel="canonical" href="https://{url}">
  <meta http-equiv="refresh" content="0; url={to}">
  {@html css}
</svelte:head>

<p>{text} <a href={to}>{url}</a>.</p>
