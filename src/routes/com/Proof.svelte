<script>
  import TopicPill from '#lib/study/components/TopicPill.svelte';
  import { ND } from './data-extra.js';
  import { boxesOf, gapsOf } from './natural-deduction.js';
  import { tr } from './i18n.js';

  let { app, i, onback, onnext } = $props();
  const proof = ND[i];
  const boxes = boxesOf(i);
  const gaps = $state(gapsOf(i));
  let checked = $state(false), shown = $state(false);
  const all = Object.values(gaps);
  const right = $derived(all.filter((g) => g.val === g.right).length);

  function check() {
    checked = true;
    shown = false;
    const s = app.stateIn(app.S.nd, i, {});
    s.best = Math.max(s.best || 0, right / all.length);
    app.touchDay();
    app.save();
    marked = Object.fromEntries(Object.entries(gaps).map(([k, g]) => [k, g.val && (g.val === g.right ? 'okg' : 'kog')]));
  }
  let marked = $state.raw({}); // colour of each gap since the last check; choosing again clears it
</script>

{#snippet cell(key, text)}{@const g = gaps[key]}{#if !g}{text}{:else if shown}<b style="color:var(--accent)">{g.right}</b>{:else}<select bind:value={g.val} class={marked[key]} aria-label={tr('Gap')} onchange={() => { marked = { ...marked, [key]: '' }; }}><option value="">{tr('— choose —')}</option>{#each g.opts as o}<option value={o}>{o}</option>{/each}</select>{/if}{/snippet}
{#snippet lines(list)}{#each list as li}{#if Array.isArray(li)}<div class="ndbox">{@render lines(li)}</div>{:else}<div class="ndl"><span class="n">{li + 1}.</span><span>{@render cell(li + 'f', proof.lines[li][1])}</span><span class="j">{@render cell(li + 'j', proof.lines[li][2])}</span></div>{/if}{/each}{/snippet}

<div class="row" style="justify-content:space-between"><button class="btn ghost sm" onclick={onback}>{tr('← Proofs')}</button><TopicPill topic={app.topics[proof.t]} /></div>
<h1 style="margin-top:.4em" class="fx">{proof.goal}</h1><p class="small muted">{tr('{src} · {length} gaps', { src: tr(proof.src), length: all.length })}</p>
<div class="card"><div class="nd">{@render lines(boxes)}</div>
  {#if checked && !shown}<div class={['fb', right === all.length ? 'ok' : 'ko']}><b>{tr('{right} of {length} gaps right.', { right, length: all.length })}</b> {right === all.length ? tr('Proof complete.') : tr('The drop-downs in red are wrong; fix them and check again.')}</div>{/if}
  <div class="row" style="margin-top:12px"><button class="btn" onclick={check}>{tr('Check')}</button><button class="btn ghost" onclick={() => (shown = !shown)}>{shown ? tr('Hide the solution') : tr('Show the solution')}</button><button class="btn ghost" onclick={onnext}>{tr('Another proof')}</button></div></div>
<p class="small muted">{tr('Remember: the line after a box tells you which rule closed it, and every box starts with an assumption (or with “(t) free” for ∀I).')}</p>
