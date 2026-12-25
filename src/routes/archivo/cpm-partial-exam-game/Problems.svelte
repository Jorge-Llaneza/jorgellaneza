<script>
  import { GEN, fmt, isRight } from './problems.js';
  import { tr } from './i18n.js';

  /** Problemas de cálculo generados al azar. */
  let { app } = $props();
  const { S } = $derived(app);
  let problem = $state.raw(app.newProblem());
  let value = $state(''), result = $state(null); // null hasta responder; luego si se acertó

  function start(kind) { problem = app.newProblem(kind); value = ''; result = null; }
  function check(answer) {
    const ok = isRight(problem, answer);
    if (ok === null) return;
    app.recordProblem(problem.kind, ok);
    result = ok;
  }
  const focus = (el) => el.focus();
</script>

<h1>{tr('Cálculos')}</h1>
<p class="muted">{tr('Problemas generados al azar (infinitos). Primero mira algún')} <b>{tr('ejemplo resuelto')}</b>{tr(', después resuélvelos tú: escribe la fórmula, sustituye y calcula. Se admite un margen del 3% por redondeos.')}</p>
<div class="card"><div class="row">{#each Object.entries(GEN) as [kind, { name }]}<button class="btn ghost sm" onclick={() => start(kind)}>{name}{#if S.prob[kind]?.ok}{' '}<span class="tag">{S.prob[kind].ok}✓</span>{/if}</button>{/each}</div>
  <label class="row small" style="margin-top:10px"><input type="checkbox" checked={!!S.workedFirst} onchange={(e) => { S.workedFirst = e.target.checked; app.save(); }}> {tr('Modo ejemplo resuelto (ver los pasos antes de responder)')}</label></div>
{#key problem}
<div><div class="card"><div class="pill">{GEN[problem.kind].name}</div><p class="qtext" style="font-weight:500">{@html problem.st}</p>
  {#if result !== null}
    <div class={['fb', result ? 'ok' : 'ko']}><b>{result ? tr('✔ Correcto') : tr('✘ Revisa los pasos')}</b> {tr('· Solución:')} <b>{problem.choice ? problem.choice[problem.ans] : `${fmt(problem.ans)} ${problem.unit}`}</b>{#if !problem.choice}{tr('{a}(tú: {value})', { a: ' ', value })}{/if}</div>
  {:else if problem.choice}
    <div class="row">{#each problem.choice as c, i}<button class="btn ghost" onclick={() => check(i)}>{c}</button>{/each}</div>
  {:else}
    <div class="row"><input type="text" inputmode="decimal" bind:value onkeydown={(e) => { if (e.key === 'Enter') check(value); }} placeholder={tr('Tu resultado en {unit}', { unit: problem.unit })} style="width:180px" {@attach (el) => { S.workedFirst; el.focus(); }}><button class="btn" onclick={() => check(value)}>{tr('Comprobar')}</button></div>
  {/if}
  {#if result !== null || S.workedFirst}<div style="margin-top:10px"><div class="small muted" style="font-weight:600">{tr('PASOS')}</div><ol>{#each problem.steps as s}<li>{@html s}</li>{/each}</ol></div>{/if}
  {#if result !== null}<button class="btn" onclick={() => start(problem.kind)} {@attach focus}>{tr('Otro problema')}</button>{/if}
</div></div>
{/key}
<div class="card"><h3 style="margin-top:0">{tr('Chuleta de fórmulas')}</h3><div class="tablewrap"><table><tbody>
  <tr><td>Fitts</td><td>{tr('T = 0,1 · log₂(D/A + 1) s')}</td></tr><tr><td>Hick</td><td>{tr('T = 0,15 · log₂(n + 1) s')}</td></tr>
  <tr><td>Power law</td><td>{tr('Tn = T1 · n^(−0,4)')}</td></tr><tr><td>GOMS</td><td>{tr('K 0,2 · H 0,4 · P 1,1 o 0,1·log₂(2D/S + 1) · M 1,35 o 0,15·log₂(n + 1) · R 0,25 · D 0,9n + 0,16l')}</td></tr>
  <tr><td>Human Processor</td><td>{tr('τP 100 ms · τC 70 ms · τM 70 ms → reacción 240 ms')}</td></tr></tbody></table></div>
  <p class="small muted">{tr('log₂(x) = ln(x)/ln(2). Valores útiles: log₂3 ≈ 1,585 · log₂5 ≈ 2,322 · log₂6 ≈ 2,585 · log₂9 ≈ 3,17 · log₂12 ≈ 3,585.')}</p></div>
