<script>
  import { DAYS, DAY_SHORT, fmtMin } from './plan.js';
  import { localeOf } from '#lib/lang.js';
  import { tr } from './i18n.js';

  let { history, goalMinutes, today } = $props();
  const DAY_MIN = 300000; // a day counts for the streak from five minutes on

  const at = (offset) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
  const key = (t) => new Date(t).toDateString();
  const byDay = $derived.by(() => {
    const out = {};
    for (const h of history) out[key(h.t)] = (out[key(h.t)] || 0) + h.ms;
    return out;
  });
  const goal = $derived(goalMinutes * 60000 || 3600000);
  const week = $derived(Array.from({ length: 7 }, (_, i) => {
    const d = at(i - ((today.getDay() + 6) % 7));
    return { d, ms: byDay[key(d)] || 0 };
  }));
  const total = $derived(week.reduce((a, x) => a + x.ms, 0));
  const days = $derived(week.filter((x) => x.ms > 0).length);
  // Consecutive days, counting back from today (or yesterday, if today is still empty).
  const streak = $derived.by(() => {
    const enough = (offset) => (byDay[key(at(offset))] || 0) >= DAY_MIN;
    const from = enough(0) ? 0 : -1;
    let n = 0;
    while (enough(from - n)) n++;
    return n;
  });
  const when = (t) => new Date(t).toLocaleDateString(localeOf('es'), { weekday: 'short', day: 'numeric', month: 'short' });
</script>

<section class="week" aria-labelledby="week-title">
  <h2 id="week-title">{tr('Esta semana')}</h2>
  <p class="week-total">{total ? tr('{a} en {days} {b}', { a: fmtMin(total), days, b: days === 1 ? tr('día') : tr('días') }) : tr('Aún nada esta semana.')}</p>
  <div class="week-bars" role="img" aria-label={tr('Minutos por día esta semana. {a}', { a: week.map(({ d, ms }) => `${DAYS[d.getDay()]}: ${Math.round(ms / 60000)} min`).join(', ') })}>
    {#each week as { d, ms }}
      <div class={['wb', { today: key(d) === key(today) }]}><b>{ms ? Math.round(ms / 60000) : ''}</b><i class={ms >= goal * 0.95 ? 'goal' : 'part'} style:height="{(Math.min(1, ms / goal) * 78).toFixed(1)}px" style:border={ms ? null : '0'}></i><span>{DAY_SHORT[d.getDay()]}</span></div>
    {/each}
  </div>
  <p class="hint" id="streak">{streak >= 2 ? tr('{streak} días seguidos tocando.', { streak }) : ''}</p>
  <h3>{tr('Últimas sesiones')}</h3>
  <ol class="recent">
    {#each history.slice(-5).reverse() as h}
      <li><span>{when(h.t)}{h.ear ? tr(' · oído') : ''}</span><b>{fmtMin(h.ms)}</b></li>
    {:else}
      <li class="empty">{tr('Aún no hay ninguna. La primera se guarda al terminar.')}</li>
    {/each}
  </ol>
</section>
