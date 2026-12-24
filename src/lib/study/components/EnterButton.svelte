<script>
  /** Botón principal que también responde a Intro; `focus`: se lleva el foco al aparecer. */
  let { focus = false, children, ...rest } = $props();
</script>

<button class="btn" {...rest} {@attach (el) => { if (focus) el.focus(); }}>{@render children()} <span class="kbd" style="background:transparent;color:inherit">↵</span></button>
