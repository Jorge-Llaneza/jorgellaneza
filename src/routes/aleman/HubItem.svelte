<script>
  /** One of the games. desc: snippet with what it is. */
  let { href, name, desc, foot } = $props();
</script>

<li>
  <a class="game" {href}>
    <img src="{href}favicon.svg" alt="">
    <div>
      <span class="name">{name}</span>
      <span class="desc">{@render desc()}</span>
      <span class="route">{foot}</span>
    </div>
    <span class="arrow" aria-hidden="true">&rarr;</span>
  </a>
</li>
