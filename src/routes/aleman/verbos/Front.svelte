<script>
  /**
   * La primera pantalla de Verben: el vocabulario activo de los tres juegos (ver level.js) con su perfil de
   * las dos últimas semanas y lo que falta para los niveles siguientes, y abajo los modos en cuadrados.
   */
  import KV from '#lib/kv.js';
  import ModeButton from '#lib/german/components/ModeButton.svelte';
  import { SUSTANTIVOS } from '../sustantivos/data.js';
  import { WORTS } from '../worts/data.js';
  import { VERBOS } from './data.js';
  import { LEVELS, WINDOW, activeVocab, forecast } from './level.js';

  let { game } = $props();

  const NOUN_KEYS = SUSTANTIVOS.map((n) => `${n.de}:esde`);
  const VERB_KEYS = VERBOS.map((_, i) => `${i}:esde`);
  const WORT_KEYS = WORTS.map((_, i) => `${i}:esde`);
  const LISTED = NOUN_KEYS.length + VERB_KEYS.length + WORT_KEYS.length;

  // lo guardado por los otros dos juegos
  const saved = (key) => {
    try { return JSON.parse(KV.getItem(key))?.mastery ?? {}; } catch (e) { return {}; }
  };
  // null hasta que está cargado lo guardado (y al prerenderizar)
  const stats = $derived.by(() => {
    if (!game.now) return null;
    const vocab = activeVocab([
      { mastery: saved('substantive-v1'), keys: NOUN_KEYS },
      { mastery: game.S.mastery, keys: VERB_KEYS },
      { mastery: saved('woerter-v1'), keys: WORT_KEYS },
    ], game.now);
    return { ...vocab, ...forecast(vocab, game.now) };
  });
  const next = $derived(stats?.ahead[0]);

  const day = (date, now) => date.toLocaleDateString('es-ES', {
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
        .map((l) => ({ name: l.name, x: x(WINDOW + l.days), y: y(l.words), text: day(l.date, game.now) })),
      base: H - B,
      last: new Date(new Date(game.now).setDate(new Date(game.now).getDate() + span - WINDOW)).toLocaleDateString('es-ES', { month: 'short', year: 'numeric' }),
    };
  });
</script>

<div class="front">
  <h1 class="sr">Verben</h1>

  <dl class="figures">
    <div><dt>Ahora</dt><dd>{!stats ? '–' : stats.level ? `Nivel ${stats.level.name}` : `Camino a ${next.name}`}</dd></div>
    <div><dt>Palabras activas</dt><dd class="f-total">{stats?.total ?? '–'}</dd></div>
    <div><dt>Últimos {WINDOW} días</dt><dd class="f-recent">{stats ? `+${stats.recent}` : '–'}</dd></div>
    {#if !stats || next}
      <div><dt>Llegas a {next?.name ?? 'A1'}</dt><dd class="f-date">{next?.date ? day(next.date, game.now) : '–'}</dd></div>
    {/if}
  </dl>

  <p class="f-note">
    Cuentan las palabras de der/die/das, Verben y Wörter que dominas escribiéndolas en alemán.
    {#if next}
      Para {next.name} {next.missing === 1 ? 'falta 1' : `faltan ${next.missing}`}{#if !stats.recent}; sin ninguna nueva en {WINDOW} días no hay fecha{/if}.
      {#if next.words > LISTED}Tus listas suman {LISTED}: hay que añadir {next.words - LISTED}.{/if}
    {/if}
  </p>

  <div class="profile" bind:clientWidth={W} bind:clientHeight={H}>
    {#if chart}
      <svg viewBox="0 0 {W} {H}" role="img" aria-label="Palabras activas en los últimos {WINDOW} días y proyección a este ritmo">
        {#each chart.grid as g}
          <line class="p-grid" x1={L} x2={W - R} y1={g.y} y2={g.y} />
          <text x={W - R + 8} y={g.y + 5}>{g.name}</text>
          <text x={L} y={g.y - 5}>{g.words} palabras</text>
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
        <text x={chart.now[0]} y={H - 3} text-anchor="middle">hoy</text>
        <text x={W - R} y={H - 3} text-anchor="end">{chart.last}</text>
      </svg>
    {/if}
  </div>

  <div class="dock">
    <div class="seg" role="radiogroup" aria-label="Sentido de la traducción">
      {#each [['esde', 'ES → DE'], ['dees', 'DE → ES'], ['mix', 'Mixto']] as [value, name]}
        <button type="button" role="radio" aria-checked={game.S.dir === value} onclick={() => game.setChoice(value)}>{name}</button>
      {/each}
    </div>
    <ul class="squares">
      <li>
        <button type="button" class="btn-go" onclick={() => game.startRound('train')}>
          <span class="go-main">Training</span>
          <span class="go-sub">{game.trainText}</span>
          <span class="go-rec">Losfahren →</span>
          {#if game.warns.train}<span class="go-warn">{game.warns.train}</span>{/if}
        </button>
      </li>
      <ModeButton {game} mode="blitz" name="Blitz" warn={game.warns.blitz}>60 segundos, cuatro opciones.</ModeButton>
      <ModeButton {game} mode="survival" name="Überleben" warn={game.warns.survival}>Tres vidas, todo escrito.</ModeButton>
      <ModeButton {game} mode="perf" name="Perfekt" record="{game.perfDone}/{game.perfTotal}" warn={game.warns.perf}><i>hat</i> o <i>ist</i> y el participio.</ModeButton>
    </ul>
  </div>
</div>
