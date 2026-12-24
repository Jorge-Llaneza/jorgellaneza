<script>
  /** One of the apps. desc: snippet with what it is. */
  let { href, name, desc, foot, color } = $props();
</script>

<li>
  <a class="app {color}" {href}>
    <img src="{href}favicon.svg" alt="">
    <div>
      <span class="name">{name}</span>
      <span class="desc">{@render desc()}</span>
      <span class="meta">{foot}</span>
    </div>
    <span class="arrow" aria-hidden="true">&rarr;</span>
  </a>
</li>
