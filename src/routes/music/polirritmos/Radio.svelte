<script>
  /** One of the choices of a group. current: the chosen one; onpick(value). */
  let { name, value, label, current, onpick } = $props();
</script>

<label><input type="radio" {name} {value} checked={value === current} onchange={() => onpick(value)}><span>{label}</span></label>
