<script>
  // Choices as pills. options: [value, label] pairs, or { value, label, glyph?, title? }.
  // A single value gives radio buttons; a list gives boxes, of which at least one stays ticked unless `empty`.
  let { name, value, options, onchange, id = null, text = null, empty = false } = $props();
  const many = $derived(Array.isArray(value));
  const list = $derived(options.map((o) => (Array.isArray(o) ? { value: o[0], label: o[1] } : o)));

  function toggle(v, box) {
    const next = box.checked ? [...value.filter((x) => x !== v), v] : value.filter((x) => x !== v);
    onchange(next.length || empty ? next : value);
    box.checked = value.includes(v);
  }
</script>

<div class="chips" {id}>
  {#each list as o (o.value)}
    <label title={o.title}>
      {#if many}<input type="checkbox" {name} value={String(o.value)} checked={value.includes(o.value)} onchange={(e) => toggle(o.value, e.currentTarget)}>{:else}<input type="radio" {name} value={String(o.value)} checked={o.value === value} onchange={() => onchange(o.value)}>{/if}<span>{#if text}{@render text(o)}{:else}{#if o.glyph}<i class="glyph">{o.glyph}</i>{' '}{/if}{o.label}{/if}</span></label>
  {/each}
</div>
