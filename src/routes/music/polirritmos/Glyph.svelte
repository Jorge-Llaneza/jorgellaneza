<script>
  import { parse } from './engine.js';
  import Shapes from './Shapes.svelte';
  let { id } = $props();
</script>

<svg class="glyph" viewBox="0 0 300 300" aria-hidden="true"><Shapes p={parse(id)} radius={138} /></svg>
