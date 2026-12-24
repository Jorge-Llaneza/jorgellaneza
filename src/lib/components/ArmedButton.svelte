<script>
  // A button that asks for a second press within four seconds before doing what can't be undone.
  // While `idle` there is nothing to undo, and it does nothing.
  let { label, confirm, onconfirm, idle = false } = $props();
  let armed = $state(false);
  $effect(() => {
    if (!armed) return;
    const id = setTimeout(() => { armed = false; }, 4000);
    return () => clearTimeout(id);
  });
  function press() {
    if (idle) return;
    if (armed) onconfirm();
    armed = !armed;
  }
</script>

<button type="button" class="link-btn" onclick={press}>{armed ? confirm : label}</button>
