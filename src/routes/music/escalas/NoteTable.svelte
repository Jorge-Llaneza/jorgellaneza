<script>
  import { spell } from './analysis.js';
  import { signed } from './spec.js';
  import { tr } from './i18n.js';

  let { app } = $props();
  const { res, spec } = app.result, two = res.nh > 1;
  const name = (pitch) => spell(spec.key, pitch, app.settings.names);
  const devs = new Map(res.time?.devs.map((d) => [d.s, d.dev]));
  const legs = new Map(res.leg?.trans.map((t) => [t.hand + t.s, t.pct]));
  const show = (map, key) => (map.has(key) ? signed(map.get(key)) : '');

  // Extras go after the last note of their step.
  const extras = (after) => (res.extras ?? []).filter((x) => x.after === after).map((x) => ({ st: 'extra', note: tr('{a} (de más)', { a: name(x.q) }), v: x.v }));
  const rows = [...extras(-1), ...res.exp.flatMap((e, i) => [{
    st: e.st, n: e.s + 1, hand: e.hand === 'l' ? tr('MI') : tr('MD'), finger: e.finger, v: e.v,
    note: `${e.st === 'ok' ? name(e.pitch) : e.st === 'wrong' ? tr('{a} (era {b})', { a: name(e.played), b: name(e.pitch) }) : tr('{a} (faltó)', { a: name(e.pitch) })} ${e.dir === 'up' ? '↑' : '↓'}`,
    dev: e.st === 'ok' ? show(devs, e.s) : '', leg: show(legs, e.hand + e.s),
  }, ...(res.exp.findLastIndex((x) => x.s === e.s) === i ? extras(e.s) : [])])];
</script>

<table>
  <thead><tr><th>#</th>{#if two}<th>{tr('Mano')}</th>{/if}<th>{tr('Nota')}</th><th>{tr('Dedo')}</th><th>Velocity</th><th>{tr('Ritmo (ms)')}</th><th>{tr('{a} (% intervalo)', { a: (res.art || 'legato') === 'legato' ? 'Legato' : tr('Articulación') })}</th></tr></thead>
  <tbody>
    {#each rows as r}<tr class={r.st}><td>{r.n}</td>{#if two}<td>{r.hand}</td>{/if}<td>{r.note}</td><td>{r.finger}</td><td>{r.v}</td><td>{r.dev}</td><td>{r.leg}</td></tr>{/each}
  </tbody>
</table>
