<script>
  import Head from '#lib/components/Head.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import css from './styles.css?inline';
</script>

<Head
  title="Page not found — MP Productions"
  robots="noindex"
  icon="/mpproductions/favicon.svg"
  fonts="Anton|Inter:wght@400;500;600"
/>
<Styles {css} />

  <span class="eyebrow">404</span>
  <h1>Dead Air</h1>
  <p>That track doesn't exist. The page you're looking for was never recorded — or got pulled from the release.</p>
  <a class="btn" href="/">Back to jorgellaneza.es</a>
  <a class="alt" href="/mpproductions/">or the MP Productions studio</a>
