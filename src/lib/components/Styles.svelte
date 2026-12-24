<script>
  // The page's own style sheet, there only while the page is: each app has its own look, and what one
  // says about `body` or `:root` must not reach the next one. Import it with `?inline`.
  let { css } = $props();
</script>

<svelte:head>{@html `<style>${css}</style>`}</svelte:head>
