<script>
  let { app } = $props();
  const { T } = $derived(app);
</script>

<h1>{T.practice}</h1><div class="card"><h2 style="margin-top:0">{T.allDone}</h2><p>{T.allDoneWhy}</p><div class="row"><button class="btn" onclick={() => app.go('practice')}>{T.backToPractice}</button><button class="btn ghost" onclick={() => app.go('lab')}>{T.goToLabs}</button></div></div>
