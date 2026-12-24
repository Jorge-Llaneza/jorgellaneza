<script>
  import TopicPill from './TopicPill.svelte';

  /** Talleres: ejercicios generados, por secciones. `first`: lo que va antes. */
  let { app, first } = $props();
  const { T, S } = $derived(app);
  const inSection = ({ topics }) => app.genKeys.filter((k) => topics.includes(app.generators[k].t));
</script>

<h1>{T.labs}</h1>
<p class="muted">{T.labsIntro}</p>
{@render first?.()}
{#each app.spec.labs as section}
  <h2>{section.title}</h2>
  <div class="grid g3">
    {#each inSection(section) as k}
      {@const gen = app.generators[k]}
      {@const { ok, ko } = S.gen[k] ?? { ok: 0, ko: 0 }}
      <div class="card gencard"><div class="row" style="justify-content:space-between"><TopicPill topic={app.topics[gen.t]} />{#if ok + ko}<span class="tag">{T.nRight(ok, ok + ko)}</span>{/if}</div><h3>{gen.name}</h3><p class="small muted" style="margin:0">{gen.desc}</p><div><button class="btn sm" onclick={() => app.newLab(k)}>{T.start}</button></div></div>
    {/each}
  </div>
{/each}
