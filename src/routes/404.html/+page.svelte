<script>
  // This page has no JavaScript of its own: it carries the three languages, and the style sheet shows the visitor's.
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
  <h1 lang="en">Dead Air</h1><h1 lang="es">Silencio en antena</h1><h1 lang="ast">Silenciu n’antena</h1>
  <p lang="en">That track doesn't exist. The page you're looking for was never recorded — or got pulled from the release.</p>
  <p lang="es">Ese tema no existe. La página que buscas no llegó a grabarse, o se cayó del lanzamiento.</p>
  <p lang="ast">Esi tema nun esiste. La páxina que busques nun llegó a grabase, o cayóse del llanzamientu.</p>
  <a class="btn" href="/"><span lang="en">Back to</span><span lang="es">Volver a</span><span lang="ast">Volver a</span> jorgellaneza.es</a>
  <a class="alt" href="/mpproductions/"><span lang="en">or the MP Productions studio</span><span lang="es">o al estudio de MP Productions</span><span lang="ast">o al estudiu de MP Productions</span></a>
