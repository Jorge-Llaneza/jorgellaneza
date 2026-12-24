<script>
  // The way back from every screen: to the root page, or to the app's hub. Each site styles
  // .home-link with its own tokens.
  let { href = '/', label = 'jorgellaneza.es', title = null, arrowOnly = false } = $props();
</script>

{#if arrowOnly}
  <a class="home-link" {href} aria-label={title} {title}>&larr;</a>
{:else}
  <a class="home-link" {href} {title}><span aria-hidden="true">&larr;</span> {label}</a>
{/if}
