<script>
  /** Lista de logros. `got(logro)`: si está conseguido. `plain`: el icono va sin <span> interior. */
  let { list, got = () => true, plain = false } = $props();
</script>

<ul class="ach-list">
  {#each list as a (a.id)}<li class={['ach', { got: got(a) }]}><span class="ach-badge">{#if plain}{a.icon}{:else}<span>{a.icon}</span>{/if}</span><div><div class="ach-name">{a.name}</div><div class="ach-desc">{a.desc}</div></div></li>{/each}
</ul>
