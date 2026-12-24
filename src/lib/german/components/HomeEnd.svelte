<script>
  import AchList from './AchList.svelte';

  /** Final de la portada: los logros y el botón de borrar el progreso. */
  let { game } = $props();
  const { ach } = $derived(game.S);
</script>

<section class="block">
  <div class="block-head">
    <h2>Erfolge</h2>
    <span class="muted">{Object.keys(ach).length}/{game.achievements.length}</span>
  </div>
  <AchList list={game.achievements} got={(a) => !!ach[a.id]} plain={game.spec.plainIcons} />
</section>

<footer class="foot">
  <span>El progreso se guarda en este navegador.</span>
  <button type="button" class="link-btn" onclick={() => game.reset()}>Borrar progreso</button>
</footer>
