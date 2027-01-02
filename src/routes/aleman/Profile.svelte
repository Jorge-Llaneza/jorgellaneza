<script>
  // El vocabulario activo de los tres juegos de palabras (ver level.js): las cifras, el perfil de las dos
  // últimas semanas y lo que falta para los niveles siguientes.
  import KV from '#lib/kv.js';
  import { localeOf } from '#lib/lang.js';
  import { tr } from './i18n.js';
  import { LEVELS, WINDOW, activeVocab, forecast } from './level.js';
  import { SUSTANTIVOS } from './sustantivos/data.js';
  import { VERBOS } from './verbos/data.js';
  import { WORTS } from './worts/data.js';

  /** `now`: 0 hasta que está cargado lo guardado (y al prerenderizar). */
  let { now } = $props();

  // cada juego guarda sus cartas por la palabra (sustantivos) o por su posición en la lista
  const DECKS = [
    ['substantive-v1', SUSTANTIVOS.map((n) => `${n.de}:esde`)],
    ['verben-v1', VERBOS.map((_, i) => `${i}:esde`)],
    ['woerter-v1', WORTS.map((_, i) => `${i}:esde`)],
  ];
  const LISTED = DECKS.reduce((n, [, keys]) => n + keys.length, 0);

  const saved = (key) => {
    try { return JSON.parse(KV.getItem(key))?.mastery ?? {}; } catch (e) { return {}; }
  };
  const stats = $derived.by(() => {
    if (!now) return null;
    const vocab = activeVocab(DECKS.map(([key, keys]) => ({ mastery: saved(key), keys })), now);
    return { ...vocab, ...forecast(vocab, now) };
  });
  const next = $derived(stats?.ahead[0]);

  const later = (days) => new Date(new Date(now).setDate(new Date(now).getDate() + days));
  const day = (date) => date.toLocaleDateString(localeOf('es'), {
    day: 'numeric', month: 'short', ...(date.getFullYear() !== new Date(now).getFullYear() && { year: 'numeric' }),
  });

  // ---------------------------------------------------------------- el perfil
  let W = $state(0), H = $state(0);
  const L = 4, R = 30, T = 16, B = 20;
  const chart = $derived.by(() => {
    if (!stats || !W || !H) return null;
    const { total, history, perDay, ahead } = stats;
    const [a, b] = ahead;
    // hasta dónde llega: en ancho, los dos niveles siguientes; en estrecho, algo más allá del primero
    const far = !a?.days ? WINDOW : W < 500 || !b ? a.days * 1.5 : b.days * 1.05;
    const span = WINDOW + Math.max(WINDOW, Math.min(1095, Math.ceil(far)));
    const top = (b ?? a)?.words ?? Math.max(total, LEVELS.at(-1).words);
    const x = (d) => L + (d / span) * (W - L - R);
    const y = (v) => H - B - (v / top) * (H - B - T);
    const line = history.map((v, d) => `${d ? 'L' : 'M'}${x(d)} ${y(v)}`).join('');
    const end = perDay ? Math.min(span - WINDOW, (top - total) / perDay) : 0;
    return {
      line,
      area: `${line}L${x(WINDOW)} ${H - B}L${x(0)} ${H - B}Z`,
      now: [x(WINDOW), y(total)],
      to: end ? [x(WINDOW + end), y(total + end * perDay)] : null,
      grid: LEVELS.filter((l) => l.words <= top).map((l) => ({ ...l, y: y(l.words) })),
      marks: ahead.filter((l) => l.days && l.days <= span - WINDOW && l.words <= top)
        .map((l) => ({ name: l.name, x: x(WINDOW + l.days), y: y(l.words), text: day(l.date) })),
      base: H - B,
      last: later(span - WINDOW).toLocaleDateString(localeOf('es'), { month: 'short', year: 'numeric' }),
    };
  });
</script>

<dl class="figures">
  <div><dt>{tr('Ahora')}</dt><dd>{!stats ? '–' : stats.level ? tr('Nivel {name}', { name: stats.level.name }) : tr('Camino a {name}', { name: next.name })}</dd></div>
  <div><dt>{tr('Palabras activas')}</dt><dd class="f-total">{stats?.total ?? '–'}</dd></div>
  <div><dt>{tr('Últimos {n} días', { n: WINDOW })}</dt><dd class="f-recent">{stats ? `+${stats.recent}` : '–'}</dd></div>
  {#if !stats || next}
    <div><dt>{tr('Llegas a {name}', { name: next?.name ?? 'A1' })}</dt><dd class="f-date">{next?.date ? day(next.date) : '–'}</dd></div>
  {/if}
</dl>

<p class="f-note">
  {tr('Cuentan las palabras de der/die/das, Verben y Wörter que dominas escribiéndolas en alemán.')}
  {#if next}
    {next.missing === 1 ? tr('Para {name} falta 1.', { name: next.name }) : tr('Para {name} faltan {n}.', { name: next.name, n: next.missing })}
    {#if !stats.recent}{tr('Sin ninguna nueva en {n} días no hay fecha.', { n: WINDOW })}{/if}
    {#if next.words > LISTED}{tr('Tus listas suman {listed}: hay que añadir {n}.', { listed: LISTED, n: next.words - LISTED })}{/if}
  {/if}
</p>

<div class="profile" bind:clientWidth={W} bind:clientHeight={H}>
  {#if chart}
    <svg viewBox="0 0 {W} {H}" role="img" aria-label={tr('Palabras activas en los últimos {n} días y proyección a este ritmo', { n: WINDOW })}>
      {#each chart.grid as g}
        <line class="p-grid" x1={L} x2={W - R} y1={g.y} y2={g.y} />
        <text x={W - R + 8} y={g.y + 5}>{g.name}</text>
        <text x={L} y={g.y - 5}>{tr('{n} palabras', { n: g.words })}</text>
      {/each}
      <path class="p-area" d={chart.area} />
      <path class="p-past" d={chart.line} />
      {#if chart.to}<line class="p-ahead" x1={chart.now[0]} y1={chart.now[1]} x2={chart.to[0]} y2={chart.to[1]} />{/if}
      {#each chart.marks as m}
        <circle class="p-mark" cx={m.x} cy={m.y} r="6" />
        <text class="p-date" x={Math.min(m.x, W - R - 24)} y={m.y + 24} text-anchor="middle">{m.text}</text>
      {/each}
      <circle class="p-now" cx={chart.now[0]} cy={chart.now[1]} r="5" />
      <line class="p-axis" x1={L} x2={W - R} y1={chart.base} y2={chart.base} />
      <text x={L} y={H - 3}>−{WINDOW} d</text>
      <text x={chart.now[0]} y={H - 3} text-anchor="middle">{tr('hoy')}</text>
      <text x={W - R} y={H - 3} text-anchor="end">{chart.last}</text>
    </svg>
  {/if}
</div>
