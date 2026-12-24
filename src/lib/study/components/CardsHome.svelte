<script>
  /** Flashcards: elegir tema y ver las cajas. `boxes`: cuántas hay además de «Nuevas». `intro` y `count` llevan HTML. */
  let { app, intro, count, texts: T, boxes } = $props();
  let topic = $state('');
  const due = $derived(app.dueF);
  const again = $derived(app.againF);
</script>

<h1>Flashcards</h1>
<p class="muted">{@html intro}</p>
<div class="card"><div class="row" style="justify-content:space-between"><span>{@html count(again, due.length - again, app.cards.length)}</span>
  <select bind:value={topic} aria-label={T.topic}><option value="">{T.allTopics}</option>{#each app.topicKeys as t}<option value={t}>{app.topics[t].name}</option>{/each}</select></div>
  <div class="row" style="margin-top:10px"><button class="btn" disabled={!due.length} onclick={() => app.startCards(topic, false)}>{T.startN(Math.min(due.length, 20))}</button><button class="btn ghost" onclick={() => app.startCards(topic, true)}>{T.wholeTopic}</button></div>
  {#if !due.length && T.noCards}<p class="small muted">{T.noCards}</p>{/if}</div>
<div class="card"><h3 style="margin-top:0">{T.boxes}</h3>{#each { length: boxes + 1 } as _, b}{@const n = app.cards.filter((f) => app.boxOf(f) === b).length}<div class="row small" style="margin:4px 0"><span style="width:110px">{b === 0 ? T.boxNew : T.box(b)}</span><div class="bar" style="flex:1"><i style:width="{n / app.cards.length * 100}%"></i></div><span style="width:30px;text-align:right">{n}</span></div>{/each}</div>
