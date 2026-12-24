<script>
  import { clamp } from '#lib/math.js';
  import { INFO, itemHash } from './course.js';
  import { LAB_TRY } from './data.js';
  import { MAX_GRID, MAX_N, gcd, lcm, parse } from './engine.js';
  import Radio from './Radio.svelte';
  import Ring from './Ring.svelte';
  import Row from './Row.svelte';

  let { app } = $props();
  const { lab, progress } = app;
  const PARTS = { a: 'Golpes de la derecha', b: 'Golpes de la izquierda (pulso)', c: 'Golpes del pie', off: 'Desplazar la derecha' };
  const mine = Object.keys(progress.items).filter((id) => !INFO[id]);

  const groups = (v) => v.trim().replace(/[\s,;+-]+/g, '+').replace(/^\++|\++$/g, '');
  const id = $derived(lab.mode === 'group' ? `g${groups(lab.R)}|${groups(lab.L)}` : `${lab.a}:${lab.b}${lab.c ? ':' + lab.c : ''}${lab.off ? '+' + lab.off : ''}`);
  const p = $derived(parse(id));
  const message = $derived.by(() => {
    if (!p) return `Escribe grupos como 2+2+3 o 2 2 3, con números del 1 al 16 que no den una vuelta de más de ${MAX_GRID} corcheas.`;
    if (p.kind === 'ratio' && !p.c && !p.off) {
      const g = gcd(p.a, p.b);
      if (p.a === p.b) return 'Las dos manos tocan lo mismo.';
      if (p.a % p.b === 0 || p.b % p.a === 0) return 'Una mano es múltiplo de la otra: es una subdivisión, no un polirritmo.';
      if (g > 1) return `Es un ${p.a / g}:${p.b / g} repetido ${g} veces.`;
    }
    return `La vuelta se parte en ${p.grid}; las manos hacen ${p.comp.length} golpes distintos.`;
  });

  function change(k, d) {
    lab[k] = clamp(lab[k] + d, k === 'c' || k === 'off' ? 0 : 1, MAX_N);
    // The right hand can't move further than its own next hit.
    lab.off = Math.min(lab.off, lcm(lcm(lab.a, lab.b), lab.c || 1) / lab.a - 1);
  }
  function dice() {
    do { lab.a = 2 + Math.floor(Math.random() * 10); lab.b = 2 + Math.floor(Math.random() * 7); } while (gcd(lab.a, lab.b) > 1);
    Object.assign(lab, { mode: 'ratio', c: 0, off: 0 });
  }
</script>

<section class="screen" data-active="true">
  <p class="crumb"><a href="#/">Ruta</a></p>
  <h2 tabindex="-1" {@attach app.heading}>Laboratorio</h2>
  <div class="lab-grid">
    <form onsubmit={(e) => { e.preventDefault(); if (p) app.go(itemHash(id)); }}>
      <fieldset class="chips">
        <legend>Cómo se construye</legend>
        <Radio name="mode" value="ratio" label="Dividir la vuelta" current={lab.mode} onpick={(v) => { lab.mode = v; }} />
        <Radio name="mode" value="group" label="Agrupar corcheas" current={lab.mode} onpick={(v) => { lab.mode = v; }} />
      </fieldset>
      {#if lab.mode === 'ratio'}
        <div>
          {#each Object.entries(PARTS) as [k, label]}
            <div class="stepper"><span>{label}</span><button type="button" class="step" aria-label="Menos: {label.toLowerCase()}" onclick={() => change(k, -1)}>&minus;</button><output>{k === 'c' && !lab.c ? 'no' : lab[k]}</output><button type="button" class="step" aria-label="Más: {label.toLowerCase()}" onclick={() => change(k, 1)}>+</button></div>
          {/each}
        </div>
      {:else}
        <div>
          <label class="field">Grupos de la derecha <input type="text" inputmode="text" autocomplete="off" bind:value={lab.R}></label>
          <label class="field">Grupos de la izquierda (pulso) <input type="text" autocomplete="off" bind:value={lab.L}></label>
          <p class="hint">Cada número son corcheas hasta el golpe siguiente. Las dos manos repiten su grupo hasta volver a coincidir.</p>
        </div>
      {/if}
      <p class="lab-msg" role="status">{message}</p>
      <button class="btn primary" type="submit" disabled={!p}>Practicarlo</button>
      <button class="btn" type="button" onclick={dice}>Uno al azar</button>
    </form>
    <Ring {p} />
  </div>
  <h3>Para probar</h3>
  <ul class="try">{#each LAB_TRY as [id, name]}<li><a href={itemHash(id)}>{name}</a></li>{/each}</ul>
  <h3>Los que has montado</h3>
  {#if mine.length}<ul class="rows">{#each mine as id}<Row {id} {progress} />{/each}</ul>{:else}<p class="hint">Aún ninguno. Los que practiques se quedan aquí con su tempo y entran en los repasos.</p>{/if}
</section>
