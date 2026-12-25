<script>
  import Progress from './Progress.svelte';
  import Seconds from './Seconds.svelte';
  import { tr } from './i18n.js';

  let { chain } = $props();
  const { group, step, results } = $derived(chain);
  const allRight = $derived(results?.every(Boolean));

  /** Enter goes to the next word; on the last one it checks them. */
  function onkeydown(e) {
    const next = e.key === 'Enter' && e.target.closest('.chain-row').nextElementSibling?.querySelector('input');
    if (next) { e.preventDefault(); next.focus(); }
  }
</script>

<section class="screen" data-active="true">
  <Progress done={chain.index} total={chain.groups.length} time={chain.clock.text} />

  {#if step !== null}
  <div class="card">
    <span class="card-tag">{tr('Secuencia')}</span>
    <div class="number">{group[step][0]}</div>
    <div class="chain-dots">
      {#each group as _, i}<span class={['chain-dot', { 'is-active': i === step, 'is-done': i < step }]}></span>{/each}
    </div>
  </div>
  {/if}
  <form class="chain-form" autocomplete="off" onsubmit={(e) => { e.preventDefault(); chain.submit(); }}>
    {#each group as [num, word], i}
    <div class={['chain-row', results && (results[i] ? 'is-correct' : 'is-wrong')]}>
      <span class="chain-row-tag">{i + 1}</span>
      <input type="text" class="chain-input" autocomplete="off" autocapitalize="off" spellcheck="false" bind:value={chain.given[i]} {onkeydown} {@attach (el) => { if (i === 0 && chain.step === null) el.focus(); }}>
      <span class="chain-row-answer">{#if results && !results[i]}{num}: {word}{/if}</span>
    </div>
    {/each}
    <button type="submit" class="btn btn-small">{tr('Comprobar')}</button>
  </form>

  <p class={['feedback', results && (allRight ? 'good' : 'bad')]} aria-live="polite">{#if results}{allRight ? tr('Las 4 correctas') : tr('Revisa los fallos')}{/if}</p>

  <Seconds bind:value={chain.seconds} max={5} name={tr('Entre números')} label={tr('Tiempo entre números')} />
</section>
