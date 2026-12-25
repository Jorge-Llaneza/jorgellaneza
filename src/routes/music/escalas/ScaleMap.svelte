<script>
  import ArmedButton from '#lib/components/ArmedButton.svelte';
  import { ARTS, HAND_SHORT, KEYS, KINDS, MELODIC_OK, keyFor, keyName } from './analysis.js';
  import { band, kindOf, scaleTitle, subText } from './spec.js';
  import { localeOf } from '#lib/lang.js';
  import { tr } from './i18n.js';

  let { app } = $props();
  const { names, kinds: ticked } = $derived(app.settings);
  const { history } = $derived(app.db);
  const KIND_ROWS = { major: tr('Mayores'), harm: tr('Menores armónicas'), mel: tr('Menores melódicas'), chrom: tr('Cromáticas (desde)') };
  // One row per kind of scale that is ticked or already has takes.
  const kinds = $derived(Object.keys(KINDS).filter((k) => ticked.includes(k) || history.some((x) => kindOf(x) === k)));

  function cell(kind, tonic) {
    const key = keyFor(kind, tonic), { n, best } = app.keyStats(key, kind);
    return { name: keyName(key, names), best, title: `${scaleTitle({ key, kind }, names)}: ${n ? `${n} ${n === 1 ? tr('intento') : tr('intentos')}` : tr('sin tocar')}` };
  }
  const line = (x) => [
    keyName(x.key, names) + (kindOf(x) === 'major' ? '' : ' ' + KINDS[x.kind].short), HAND_SHORT[x.hand], `♩=${x.bpm} ${subText(x.sub)}`,
    x.dyn, x.art && x.art !== 'legato' && ARTS[x.art], x.metro === 'countin' && tr('sin clic'),
  ].filter(Boolean).join(' · ');
  const day = (t) => new Date(t).toLocaleDateString(localeOf('es'), { day: 'numeric', month: 'short' });
</script>

<section class="progress" aria-labelledby="progress-title">
  <h2 id="progress-title">{tr('Tus escalas')}</h2>
  <p class="legend">{tr('Nota de intensidad de tu mejor intento reciente (0–100), por tonalidad y tipo de escala.')}</p>
  <div class="key-map">
    {#each kinds as kind}
      {#if kinds.length > 1}<p class="km-kind">{KIND_ROWS[kind]}</p>{/if}
      {#each KEYS as { id }}
        {#if kind === 'mel' && !MELODIC_OK.has(id)}<div class="km off" aria-hidden="true"></div>{:else}
          {@const c = cell(kind, id)}
          <div class="km {band(c.best)}" title={c.title}><b>{c.name}</b><span>{c.best ?? '·'}</span></div>
        {/if}
      {/each}
    {/each}
  </div>
  <h3>{tr('Últimos intentos')}</h3>
  <ol class="recent">
    {#each history.slice(-6).reverse() as x}
      <li><span>{line(x)}</span><b class={band(x.vel)}>{x.vel ?? '–'}</b><time>{day(x.t)}</time></li>
    {:else}
      <li class="empty">{tr('Aún no hay ninguno. Conecta el teclado y pulsa «Dame una escala».')}</li>
    {/each}
  </ol>
  <ArmedButton label={tr('Borrar historial')} confirm={tr('¿Seguro? Se borran {length} intentos. Pulsa otra vez.', { length: history.length })} idle={!history.length} onconfirm={() => app.clearHistory()} />
</section>
