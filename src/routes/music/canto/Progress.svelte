<script>
  import { mean } from '#lib/math.js';
  import { EXERCISES } from './exercises.js';
  import { band } from './score.js';
  import { DEGREE, INTERVALS, SCALES, cap, signed, toneOf } from './theory.js';
  import { localeOf } from '#lib/lang.js';
  import { tr } from './i18n.js';

  /** Your tuning over the last rounds. */
  let { store } = $props();
  const { stats } = $derived(store);
  const alone = $derived(stats.nota);

  // Each degree of each scale sung: average, and apart going up and down.
  const scales = $derived(Object.entries(SCALES).map(([kind, { name }]) => ({ name, degrees: [1, 2, 3, 4, 5, 6, 7].map((g) => {
    const key = `g:${kind}:${g}`, of = (dir) => stats[key + dir]?.rs ?? [];
    const rs = ['', ':s', ':u', ':d'].flatMap(of), up = of(':u'), down = of(':d');
    if (!rs.length) return null;
    return { m: mean(rs), tip: tr('{a} grado: {length} veces', { a: DEGREE[g - 1], length: rs.length }) + (up.length ? tr(', subiendo {a}', { a: signed(mean(up)) }) : '') + (down.length ? tr(', bajando {a}', { a: signed(mean(down)) }) : '') };
  }) })).filter((s) => s.degrees.some(Boolean)));

  // Week by week: mean absolute error of the notes hit.
  const weeks = $derived.by(() => {
    const out = {};
    for (const r of store.history) {
      const d = new Date(r.t), monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
      (out[monday.getTime()] ??= []).push(...r.items.filter((it) => it.h && it.c != null).map((it) => Math.abs(it.c)));
    }
    return Object.entries(out).sort((a, b) => a[0] - b[0]).slice(-6).filter(([, v]) => v.length);
  });
  const day = (t) => new Date(t).toLocaleDateString(localeOf('es'), { day: 'numeric', month: 'short' });
  const reset = () => { if (confirm(tr('¿Borrar todas tus rondas de canto?'))) store.forget(); };
</script>

<section class="progress" aria-labelledby="progress-title">
  <h2 id="progress-title">{tr('Tu afinación')}</h2>
  <p class="legend">{tr('Desviación media en cents de tus últimas 40 rondas, solo de las notas acertadas. Los intervalos se miden desde la nota de partida que cantaste; ↑ ascendente, ↓ descendente; negativo es bajo.')}</p>
  <div class="int-map">
    {#each INTERVALS as i}
      <div class="im"><b>{i.short}</b>{#each [['+', '↑'], ['-', '↓']] as [sign, arrow]}{@const a = stats['i' + sign + i.s]}{#if a?.rs.length}<span class={toneOf(mean(a.rs))} title={tr('{n} veces, {f} a la primera', { n: a.n, f: a.f })}>{arrow} {signed(mean(a.rs))}</span>{:else}<span class="none">{arrow} –</span>{/if}{/each}</div>
    {/each}
  </div>
  {#if scales.length}
    <div>
      <h3>{tr('Grados de la escala')}</h3>
      <p class="legend">{tr('Respecto a la tónica cantada. Pasa el ratón para ver subiendo y bajando.')}</p>
      <div class="deg-map">
        {#each scales as { name, degrees }}<div class="dm"><b>{cap(name)}</b>{#each degrees as d}{#if d}<span class={toneOf(d.m)} title={d.tip}>{signed(d.m)}</span>{:else}<span class="none">–</span>{/if}{/each}</div>{/each}
      </div>
    </div>
  {/if}
  <p class="nota-line">{alone?.rs.length ? tr('La nota sola: {a} cents de media en {n} intentos, {f} a la primera.', { a: signed(mean(alone.rs)), n: alone.n, f: alone.f }) : ''}</p>
  {#if weeks.length >= 2}
    <div>
      <h3>{tr('Por semana')}</h3>
      <ol class="recent">{#each weeks as [monday, v] (monday)}<li><span>{tr('Semana del {a} · {length} notas', { a: day(+monday), length: v.length })}</span><b class={toneOf(mean(v))}>{Math.round(mean(v))} c</b></li>{/each}</ol>
    </div>
  {/if}
  <h3>{tr('Últimas rondas')}</h3>
  <ol class="recent">
    {#each store.history.slice(-8).reverse() as r}
      <li><span>{tr('{a} · {n} notas · {b} c', { a: r.ex.map((e) => EXERCISES[e] || e).join(', '), n: r.n, b: signed(r.bias) })}</span><b class={band(r.score)}>{r.score}</b><time datetime={new Date(r.t).toISOString()}>{day(r.t)}</time></li>
    {:else}<li class="empty">{tr('Todavía no has cantado ninguna ronda.')}</li>{/each}
  </ol>
  {#if store.history.length}<button type="button" class="link-btn" onclick={reset}>{tr('Borrar historial')}</button>{/if}
</section>
