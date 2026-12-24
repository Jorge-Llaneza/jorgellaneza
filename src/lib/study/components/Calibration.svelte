<script>
  /**
   * Cuánto se acierta según la seguridad que se dijo tener, y si compensa contestar las dudosas. `names`: textos
   * (sure, doubt, guess, calibrateMore, answerDoubts, leaveDoubts, atThreshold); `breakEven`: acierto mínimo.
   */
  let { conf, head, names, breakEven } = $props();
  const total = ([ok, ko]) => ok + ko;
  const pct = (c) => (total(c) ? Math.round(c[0] / total(c) * 100) + '%' : '—');
  const advice = $derived.by(() => {
    const n = total(conf.doubt), p = conf.doubt[0] / n, shown = Math.round(p * 100);
    if (n < 10) return names.calibrateMore;
    return p > breakEven + 0.05 ? names.answerDoubts(shown) : p < breakEven - 0.05 ? names.leaveDoubts(shown) : names.atThreshold;
  });
</script>

<table><tbody><tr>{#each head as h}<th>{h}</th>{/each}</tr>
{#each ['sure', 'doubt', 'guess'] as k}<tr><td>{names[k]}</td><td>{pct(conf[k])}</td><td>{total(conf[k])}</td></tr>{/each}</tbody></table>
<p class="small">{@html advice}</p>
