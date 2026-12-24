<script>
  import { MAX_M } from '#lib/german/mastery.js';

  /** Nivel de una casilla, en puntos. */
  let { level } = $props();
</script>

<span class="pips">{#each { length: MAX_M } as _, j}<i class={{ on: j < level }}></i>{/each}</span>
