<script>
  let { app } = $props();
  const { T, S, X, spec } = $derived(app);
  const { settings } = app.S;
  let n = $state(app.spec.examSizes.includes(settings.n) ? settings.n : app.spec.examSizes[0]);
  let gens = $state(Math.min(5, settings.gens)), minutes = $state(settings.minutes), pen = $state(settings.pen);

  function start() {
    Object.assign(S.settings, { n, gens, minutes: minutes || spec.settings.minutes, pen: pen == null ? 0.25 : Math.min(1, Math.max(0, pen)) });
    app.save();
    app.startExam();
  }
</script>

<h1>{T.mockExam}</h1>
<p class="muted">{X.examIntro}</p>
<div class="card"><h3 style="margin-top:0">{T.settings}</h3><div class="row">
  <label>{T.questionsLabel} <select bind:value={n}>{#each spec.examSizes as size}<option value={size}>{size}</option>{/each}</select></label>
  <label>{T.minutes} <input type="number" bind:value={minutes} min="5" max="180" style="width:70px"></label>
  <label>{T.penalty} <input type="number" bind:value={pen} step="0.05" min="0" max="1" style="width:80px"></label>
  <label>{T.generatedLabel} <select bind:value={gens}>{#each { length: 6 } as _, k}<option value={k}>{k}</option>{/each}</select></label></div>
  <p class="small muted">{X.examNote}</p>
  <button class="btn" onclick={start}>{T.startExam}</button></div>
{#if S.sims.length}<div class="card"><h3 style="margin-top:0">{T.history}</h3><div class="tablewrap"><table><tbody><tr>{#each T.historyHead as h}<th>{h}</th>{/each}</tr>{#each S.sims.slice(-10).reverse() as x}<tr><td>{app.dateTimeStr(x.date)}</td><td><b>{app.fmt(x.grade)}</b></td><td>{x.right} / {x.wrong} / {x.blank}</td><td>{x.alt != null ? app.fmt(x.alt) : '—'}</td></tr>{/each}</tbody></table></div></div>{/if}
