<script>
  /**
   * Calculadora de nota. `fields`: { clave: { label, value, …atributos del input } }; `compute(valores)` devuelve
   * { grade, note, good, hint }: la nota ya escrita, lo que va a su lado, si llega al objetivo y la explicación.
   */
  let { fields, compute } = $props();
  const values = $state(Object.fromEntries(Object.entries(fields).map(([k, f]) => [k, f.value])));
  const out = $derived(compute(values));
</script>

<div class="row">
{#each Object.entries(fields) as [k, { label, value: _, width = 70, ...attrs }]}
<label>{label} <input type="number" bind:value={values[k]} {...attrs} style:width="{width}px"></label>
{/each}
</div>
<p class="kpi" style="margin-top:10px" style:color={out.good ? 'var(--ok)' : 'var(--text)'}>{out.grade} <small>/ 10 · {out.note}</small></p>
<p class="muted">{out.hint}</p>
