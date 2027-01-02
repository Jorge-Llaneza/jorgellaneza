<script>
  import { untrack } from 'svelte';
  import { reducedMotion } from '../effects.js';
  import { deliver, layout, slotAt, thud, wave } from '../cargo.js';

  /** Las subidas de hoy como contenedores: un hueco punteado por cada una posible y una grúa que los llena. */
  let { game } = $props();
  const COLORS = ['#c4492f', '#2f739f', '#2b8a66', '#d59a16', '#7a5a9e', '#b9bfc4'];
  const TALL = 18; // desde este alto se ven las puertas
  const RAIL = 26; // del carril a la pila

  const done = $derived(game.day.done);
  const total = $derived(game.day.total);
  const unit = $derived(game.spec.unit || ['palabra', 'palabras']);

  let width = $state(0);
  let height = $state(0);
  let landed = $state(untrack(() => done)); // contenedores ya posados
  let busy = $state(false);
  let dust = $state.raw(null);
  let fallen = $state.raw([]);              // los que se caen porque la carta ha bajado
  let lost = $state.raw([]);                // huecos que se pierden porque una carta ya no puede subir hoy
  let slots = untrack(() => total);
  let rig, cable, load;
  const boxes = [];
  let drops = 0;

  const grid = $derived(layout(total, width, height));
  const full = $derived(total > 0 && landed >= total);
  const flying = $derived(COLORS[landed % COLORS.length]);

  function land() {
    const k = landed;
    if (k >= done) return; // el número ha bajado con la grúa en marcha
    landed = k + 1;
    const { x, y } = slotAt(k, grid, height);
    dust = { id: ++drops, x: x + grid.w / 2, y: y + grid.h, w: grid.w };
    requestAnimationFrame(() => {
      thud(boxes[k]);
      if (landed >= total && game.firstFull()) {
        wave(boxes.slice(0, total));
        game.confetti(70);
      }
    });
  }

  async function work() {
    busy = true;
    while (landed < done && rig?.isConnected) {
      if (reducedMotion()) { landed = done; break; }
      await deliver({ rig, cable, load }, slotAt(landed, grid, height), { rail: RAIL, width, w: grid.w }, land, Math.min(2.5, done - landed));
    }
    busy = false;
  }

  $effect(() => {
    const now = total;
    if (!height) return;
    untrack(() => {
      if (now < slots && !reducedMotion()) {
        const old = layout(slots, width, height);
        lost = Array.from({ length: Math.min(slots - now, 6) }, (_, j) => ({ id: ++drops, w: old.w, h: old.h, ...slotAt(slots - 1 - j, old, height) }));
      }
      slots = now;
    });
  });

  $effect(() => {
    const target = done;
    if (!height) return;
    untrack(() => {
      if (target > landed) { if (!busy) work(); }
      else if (target < landed) {
        if (!reducedMotion()) {
          fallen = Array.from({ length: landed - target }, (_, j) => ({ id: ++drops, k: target + j, ...slotAt(target + j, grid, height) }));
        }
        landed = target;
      }
    });
  });
</script>

<aside
  class={['cargo', { full }]}
  role="meter"
  aria-label="Subidas de hoy: {done} de {total} {total === 1 ? unit[0] : unit[1]}"
  aria-valuemin="0"
  aria-valuemax={total}
  aria-valuenow={done}
  title="Hoy has subido {done} de {total} {unit[1]}"
>
  <div class="count" aria-hidden="true">
    {#key landed}<b>{landed}</b>{/key}
    <span>{!total ? 'al día' : full ? 'Fertig!' : `de ${total}`}</span>
  </div>

  <div class="yard" aria-hidden="true" bind:clientWidth={width} bind:clientHeight={height} style:margin-top="{RAIL}px">
    {#each { length: total } as _, k}
      {const at = $derived(slotAt(k, grid, height))}
      <i
        bind:this={boxes[k]}
        class={['box', { on: k < landed, tall: grid.h >= TALL }]}
        style:left="{at.x}px"
        style:top="{at.y}px"
        style:width="{grid.w}px"
        style:height="{grid.h}px"
        style:--c={COLORS[k % COLORS.length]}
      ></i>
    {/each}

    {#each fallen as f (f.id)}
      <i class={['box on fall', { tall: grid.h >= TALL }]} style:left="{f.x}px" style:top="{f.y}px" style:width="{grid.w}px" style:height="{grid.h}px" style:--c={COLORS[f.k % COLORS.length]} onanimationend={() => { fallen = fallen.filter((x) => x.id !== f.id); }}></i>
    {/each}

    {#each lost as l (l.id)}
      <i class="lost" style:left="{l.x}px" style:top="{l.y}px" style:width="{l.w}px" style:height="{l.h}px" onanimationend={() => { lost = lost.filter((x) => x.id !== l.id); }}></i>
    {/each}

    {#key dust?.id}
      {#if dust}<div class="dust" style:left="{dust.x}px" style:top="{dust.y}px" style:--w="{dust.w}px">{#each { length: 6 } as _, k}<i style:--dx={k < 3 ? -1 : 1} style:--dy={(k % 3) + 1}></i>{/each}</div>{/if}
    {/key}

    <div class="gantry" style:top="-{RAIL}px"></div>
    <div class="rig" bind:this={rig} style:top="-{RAIL}px" style:width="{grid.w}px">
      <i class="trolley"></i>
      <i class="cable" bind:this={cable}></i>
      <i class={['load box on', { tall: grid.h >= TALL }]} bind:this={load} style:height="{grid.h}px" style:--c={flying}></i>
    </div>
  </div>
</aside>

<style>
  .cargo {
    position: fixed;
    z-index: 4;
    top: 84px;
    bottom: max(18px, env(safe-area-inset-bottom));
    right: max(14px, calc(50% - 540px));
    width: 72px;
    display: flex;
    flex-direction: column;
    pointer-events: none;
    font-family: var(--display);
    text-align: center;
    animation: slide-in 0.4s cubic-bezier(.2, .9, .3, 1.3);
  }
  @keyframes slide-in { from { transform: translateX(120%); } }
  .count { line-height: 1; font-variant-numeric: tabular-nums; }
  .count b { display: block; font-size: 1.9rem; font-weight: 800; color: var(--go); animation: bump 0.5s cubic-bezier(.2, .9, .3, 1.6); }
  .count span { font-size: 0.95rem; font-weight: 700; color: var(--muted); }
  .full .count span { color: var(--go); }
  @keyframes bump { from { transform: scale(1.45); } }

  .yard { position: relative; flex: 1; min-height: 0; }
  /* el hueco: solo las cuatro esquinas donde encajará el contenedor */
  .box {
    --tick: color-mix(in srgb, var(--muted), transparent 35%);
    --h: linear-gradient(var(--tick), var(--tick));
    position: absolute;
    transform-origin: 50% 100%;
    border-radius: 2px;
    background:
      var(--h) left top / 6px 1px, var(--h) left top / 1px 35%, var(--h) right top / 6px 1px, var(--h) right top / 1px 35%,
      var(--h) left bottom / 6px 1px, var(--h) left bottom / 1px 35%, var(--h) right bottom / 6px 1px, var(--h) right bottom / 1px 35%,
      color-mix(in srgb, var(--muted), transparent 92%);
    background-repeat: no-repeat;
  }
  /* el contenedor: chapa ondulada, bastidor y cantoneras */
  .box.on {
    --e: 1px;
    --frame: linear-gradient(color-mix(in srgb, var(--c), #000 42%) 0 0);
    --knot: linear-gradient(color-mix(in srgb, var(--c), #fff 55%) 0 0);
    background:
      var(--knot) left top / var(--e) var(--e), var(--knot) right top / var(--e) var(--e),
      var(--knot) left bottom / var(--e) var(--e), var(--knot) right bottom / var(--e) var(--e),
      var(--frame) left top / 100% var(--e), var(--frame) left bottom / 100% var(--e),
      var(--frame) left top / var(--e) 100%, var(--frame) right top / var(--e) 100%,
      repeating-linear-gradient(90deg,
        var(--c) 0 2px, color-mix(in srgb, var(--c), #fff 22%) 2px 3px,
        var(--c) 3px 4px, color-mix(in srgb, var(--c), #000 30%) 4px 6px);
    background-repeat: no-repeat;
    box-shadow: 0 1px 0 rgba(0, 0, 0, 0.45);
  }
  .box.on.tall { --e: 3px; }
  /* las puertas, con sus barras de cierre */
  .box.on.tall::after {
    content: "";
    position: absolute;
    top: var(--e);
    bottom: var(--e);
    right: var(--e);
    width: 36%;
    --rod: linear-gradient(color-mix(in srgb, var(--c), #fff 65%) 0 0);
    background:
      var(--rod) 28% 0 / 1px 100%, var(--rod) 72% 0 / 1px 100%,
      var(--rod) 20% 62% / 22% 2px, var(--rod) 80% 62% / 22% 2px,
      linear-gradient(90deg, transparent calc(50% - 1px), rgba(0, 0, 0, 0.35) 0 50%, transparent 0),
      color-mix(in srgb, var(--c), #000 8%);
    background-repeat: no-repeat;
    border-left: 1px solid color-mix(in srgb, var(--c), #000 42%);
  }
  .lost { position: absolute; border: 2px solid #ff5a4d; border-radius: 2px; background: rgba(255, 90, 77, 0.3); animation: lost 0.9s ease-in forwards; }
  @keyframes lost {
    0%, 30% { transform: none; opacity: 1; }
    15% { transform: translateX(-4px); }
    22% { transform: translateX(4px); }
    to { transform: translateY(26px) scale(0.4) rotate(-25deg); opacity: 0; }
  }
  /* el muelle */
  .yard::after { content: ""; position: absolute; left: -3px; right: -3px; bottom: -6px; height: 5px; border-radius: 1px; background: repeating-linear-gradient(-45deg, #f2b134 0 4px, #1c1c1c 4px 8px); }
  .fall { animation: fall 0.8s cubic-bezier(.4, -.3, .9, .6) forwards; }
  @keyframes fall { to { transform: translate(26px, 90px) rotate(110deg); opacity: 0; } }

  .gantry { position: absolute; left: -3px; right: -3px; height: 4px; background: var(--muted); border-radius: 2px; }
  .gantry::before, .gantry::after { content: ""; position: absolute; top: 0; width: 3px; height: 14px; background: var(--muted); }
  .gantry::before { left: 0; }
  .gantry::after { right: 0; }
  .rig { position: absolute; left: 0; visibility: hidden; z-index: 2; }
  .trolley { position: absolute; left: 50%; top: -2px; width: 16px; height: 8px; margin-left: -8px; background: var(--text); border-radius: 2px; }
  .cable { position: absolute; left: 50%; top: 4px; width: 1px; height: 1px; background: var(--text); transform-origin: top; }
  .load { left: 0; top: 4px; width: 100%; transform-origin: 50% 0; filter: drop-shadow(0 6px 5px rgba(0, 0, 0, 0.5)); }

  .dust i { position: absolute; width: 5px; height: 5px; margin: -4px 0 0 -2px; border-radius: 50%; background: var(--text); opacity: 0; animation: puff 0.5s ease-out; }
  @keyframes puff {
    from { opacity: 0.8; transform: translate(calc(var(--dx) * var(--w) / 2), 0); }
    to { opacity: 0; transform: translate(calc(var(--dx) * (var(--w) / 2 + var(--dy) * 7px)), calc(var(--dy) * -5px)) scale(1.8); }
  }

  :global(main.with-cargo) { padding-right: 104px; }
  @media (max-width: 1100px) {
    .cargo { right: 6px; }
  }
  @media (max-width: 640px) {
    /* abajo queda «Weiter», fijo */
    .cargo { width: 40px; top: 72px; right: 5px; bottom: calc(100px + env(safe-area-inset-bottom)); }
    .count b { font-size: 1.4rem; }
    .count span { font-size: 0.8rem; }
    :global(main.with-cargo) { padding-right: 54px; padding-left: 12px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .cargo, .count b, .dust i { animation: none; }
  }
</style>
