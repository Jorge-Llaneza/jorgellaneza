<svelte:options namespace="svg" />
<script>
  /** Each voice as a polygon inside the circle of the cycle. */
  let { p, radius } = $props();
  const C = 150;
  const drawn = $derived(['L', 'R', 'F'].filter((l) => p.lanes[l]).map((l) => {
    const v = p.lanes[l].map((x) => {
      const a = (x / p.grid) * 2 * Math.PI - Math.PI / 2;
      return (C + radius * Math.cos(a)).toFixed(1) + ',' + (C + radius * Math.sin(a)).toFixed(1);
    });
    if (v.length === 1) v.push(C + ',' + C);
    return { l, points: v.join(' '), width: v.length < 3 ? 9 : l === 'F' ? 7 : 3 };
  }));
</script>

<circle class="rim" cx={C} cy={C} r={radius} />{#each drawn as { l, points, width }}<polygon class={l.toLowerCase()} {points} stroke-width={width} stroke-linejoin="round" />{/each}
