<script>
  // Everything a page declares in <head>. Icon and manifest live in static/, next to the page's
  // address, so relative paths reach them.
  let {
    title,
    description = null,
    robots = null,
    cover = false, // draw under the notch (viewport-fit=cover)
    themeColor = null, // "#rrggbb" or { light, dark }
    icon = 'favicon.svg',
    installable = false, // has a manifest.webmanifest and icon-192.png
    appTitle = null,
    fonts = null, // Google Fonts families, separated by "|"
    og = null, // { title, description, url?, image? }
    twitter = null // only what differs from og; {} for the same card
  } = $props();

  const card = $derived(twitter && { card: 'summary', title: og?.title, description: og?.description, image: og?.image, ...twitter });
  const ogAll = $derived(og && { type: 'website', ...og });
</script>

<svelte:head>
  <meta name="viewport" content="width=device-width, initial-scale=1{cover ? ', viewport-fit=cover' : ''}">
  <title>{title}</title>
  {#if description}<meta name="description" content={description}>{/if}
  {#if robots}<meta name="robots" content={robots}>{/if}
  {#if typeof themeColor === 'string'}
    <meta name="theme-color" content={themeColor}>
  {:else if themeColor}
    <meta name="theme-color" content={themeColor.light} media="(prefers-color-scheme: light)">
    <meta name="theme-color" content={themeColor.dark} media="(prefers-color-scheme: dark)">
  {/if}
  {#if icon}<link rel="icon" type="image/svg+xml" href={icon}>{/if}
  {#if installable}
    <link rel="manifest" href="manifest.webmanifest">
    <link rel="apple-touch-icon" href="icon-192.png">
  {/if}
  {#if appTitle}<meta name="apple-mobile-web-app-title" content={appTitle}>{/if}
  {#each Object.entries(ogAll ?? {}) as [key, value]}<meta property="og:{key}" content={value}>{/each}
  {#each Object.entries(card ?? {}) as [key, value]}{#if value}<meta name="twitter:{key}" content={value}>{/if}{/each}
  {#if fonts}
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family={fonts.replaceAll('|', '&family=')}&display=swap">
  {/if}
</svelte:head>
