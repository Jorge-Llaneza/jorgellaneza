<script>
  // The drawing of a frame of a game. What can be touched calls onpick with its id; `look` gives each id
  // its state ('good', 'bad', 'picked' or nothing).
  import { flip } from 'svelte/animate';
  import { fade, scale } from 'svelte/transition';
  import { NAMES } from './kit.js';
  import { edgeId, places } from './play.js';
  import { tr } from './i18n.js';

  let { scene, look = () => '', onpick = null } = $props();

  const tap = (id, label) => (onpick ? {
    role: 'button', tabindex: 0, 'aria-label': label, 'data-id': id,
    onclick: () => onpick(id),
    onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onpick(id); } }
  } : {});

  // --- graph ---
  const at = (i, n) => {
    const a = Math.PI + (2 * Math.PI * i) / n;
    return [230 + 185 * Math.cos(a), 155 + 115 * Math.sin(a)];
  };
  const edges = $derived(scene.type !== 'graph' ? [] : scene.edges.map(([a, b, w]) => {
    const [x1, y1] = at(a, scene.n), [x2, y2] = at(b, scene.n), l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l, uy = (y2 - y1) / l;
    const off = scene.directed && scene.edges.some((e) => e[0] === b && e[1] === a) ? 7 : 0, ox = -uy * off, oy = ux * off;
    return {
      id: edgeId(a, b), a, b, w,
      x1: x1 + ux * 22 + ox, y1: y1 + uy * 22 + oy, x2: x2 - ux * 23 + ox, y2: y2 - uy * 23 + oy,
      tx: x1 + (x2 - x1) * 0.32 - uy * 11 + ox, ty: y1 + (y2 - y1) * 0.32 + ux * 11 + oy + 5
    };
  }));

  // --- binary tree: x by inorder, y by depth ---
  const tree = $derived.by(() => {
    if (scene.type !== 'tree') return null;
    const nodes = [], links = [], slots = [], heights = (t) => (t ? 1 + Math.max(heights(t.l), heights(t.r)) : 0);
    const free = scene.slots ? new Set(places(scene.root)) : new Set();
    let x = 0;
    const walk = (t, depth, parent, side) => {
      const key = t ? `k${t.k}` : `s${parent}${side}`;
      if (!t && !free.has(key)) return null;
      const node = { key, depth };
      if (t) {
        const l = walk(t.l, depth + 1, t.k, 'L');
        node.x = x++;
        const r = walk(t.r, depth + 1, t.k, 'R');
        Object.assign(node, { k: t.k, bf: heights(t.r) - heights(t.l) });
        nodes.push(node);
        for (const child of [l, r]) if (child) links.push([node, child]);
      } else { node.x = x++; slots.push(node); }
      return node;
    };
    walk(scene.root, 0, '-', '');
    const step = 46, width = Math.max(x * step, 280), pad = (width - x * step) / 2;
    const place = (n) => ({ x: pad + n.x * step + step / 2, y: n.depth * 62 + 30 });
    return {
      width, height: (Math.max(0, ...[...nodes, ...slots].map((n) => n.depth)) + 1) * 62 + 8,
      nodes: nodes.map((n) => ({ ...n, ...place(n) })).sort((a, b) => a.k - b.k),
      links: links.map(([a, b]) => ({ id: b.key, from: place(a), to: place(b), slot: b.k === undefined })),
      slots: slots.map((n) => ({ ...n, ...place(n) }))
    };
  });

  // --- heap: the tree of the array ---
  const heapAt = (i) => {
    const depth = Math.floor(Math.log2(i + 1)), count = 2 ** depth;
    return { x: ((i - count + 1) + 0.5) * (460 / count), y: depth * 60 + 26 };
  };

  // --- B-tree pages ---
  const rows = $derived.by(() => {
    if (scene.type !== 'pages') return [];
    const out = [];
    for (let row = [{ p: scene.root, path: '0' }]; row.length; row = row.flatMap(({ p, path }) => p.kids.map((c, i) => ({ p: c, path: `${path}.${i}` })))) out.push(row);
    return out;
  });
</script>

{#if scene.incoming !== undefined}
  <div class="incoming" in:scale={{ start: 0.5 }}><span>{scene.incoming}</span>{#if scene.hint}<small>{scene.hint}</small>{/if}</div>
{/if}
{#if scene.note}<p class="trail" lang="en">{scene.note}</p>{/if}

{#if scene.type === 'graph'}
  <svg class="board" viewBox="0 0 460 310" role="group" aria-label={tr('Grafo')}>
    <defs>
      <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="context-stroke" /></marker>
    </defs>
    {#each edges as e (e.id)}
      <g class="edge {look(e.id)}" class:tree={scene.tree.includes(e.id)} class:live={scene.current === e.a}>
        <line x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} marker-end={scene.directed ? 'url(#arrow)' : null} />
        {#if !scene.unweighted}<text x={e.tx} y={e.ty}>{e.w}</text>{/if}
        {#if scene.edgeTaps && !scene.tree.includes(e.id)}
          <line class="hit" x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} {...tap(e.id, `${NAMES[e.a]}${NAMES[e.b]}, ${e.w}`)} />
        {/if}
      </g>
    {/each}
    {#each Array(scene.n) as _, i}
      {@const [x, y] = at(i, scene.n)}
      <g class="node {look(`n${i}`)}" class:done={scene.done.includes(i)} class:current={scene.current === i} {...scene.edgeTaps ? {} : tap(`n${i}`, NAMES[i])}>
        <circle cx={x} cy={y} r="21" />
        <text {x} y={y + 6}>{NAMES[i]}</text>
        {#if scene.badges}
          {#key scene.badges[i]}
            <g class="badge" in:scale={{ start: 1.8, duration: 350 }}>
              <rect x={x - 17} y={y > 155 ? y + 23 : y - 43} width="34" height="20" rx="10" />
              <text {x} y={y > 155 ? y + 37 : y - 29}>{scene.badges[i]}</text>
            </g>
          {/key}
        {/if}
      </g>
    {/each}
  </svg>

{:else if scene.type === 'tree'}
  <svg class="board" viewBox="0 0 {tree.width} {tree.height}" style:max-width="{tree.width * 1.25}px" role="group" aria-label={tr('Árbol')}>
    {#each tree.links as l (l.id)}<line class="branch" class:slot={l.slot} x1={l.from.x} y1={l.from.y} x2={l.to.x} y2={l.to.y} />{/each}
    {#each tree.slots as s (s.key)}
      <g class="node free {look(s.key)}" {...tap(s.key, tr('Hueco {n}', { n: tree.slots.indexOf(s) + 1 }))}>
        <circle cx={s.x} cy={s.y} r="15" /><text x={s.x} y={s.y + 5}>+</text>
      </g>
    {/each}
    {#each tree.nodes as n (n.key)}
      <g class="node glide {look(n.key)}" class:current={scene.fresh === n.k} class:mark={scene.mark === n.k} style:translate="{n.x}px {n.y}px" {...scene.slots ? {} : tap(n.key, String(n.k))}>
        <circle r="19" />
        <text y="5">{n.k}</text>
        {#if scene.bf}<text class="bf" class:off={Math.abs(n.bf) > 1} x="25" y="-12">{n.bf > 0 ? '+' : ''}{n.bf}</text>{/if}
      </g>
    {/each}
  </svg>

{:else if scene.type === 'matrix'}
  <table class="matrix">
    <thead><tr><th>A</th>{#each scene.A as _, b}<th class:pivot={scene.pivot === b}>{NAMES[b]}</th>{/each}</tr></thead>
    <tbody>
      {#each scene.A as row, a}
        <tr>
          <th class:pivot={scene.pivot === a}>{NAMES[a]}</th>
          {#each row as value, b}
            <td class:pivot={scene.pivot === a || scene.pivot === b} class:changed={scene.changed?.includes(`m${a}-${b}`)}>
              <button class="cell {look(`m${a}-${b}`)}" data-id="m{a}-{b}" disabled={!onpick} aria-label="{NAMES[a]} {NAMES[b]}: {value}" onclick={() => onpick(`m${a}-${b}`)}>{value}</button>
            </td>
          {/each}
        </tr>
      {/each}
    </tbody>
  </table>

{:else if scene.type === 'heap'}
  <svg class="board" viewBox="0 0 460 {(Math.floor(Math.log2(scene.a.length)) + 1) * 60}" role="group" aria-label={tr('Montículo')}>
    {#each scene.a as _, i}
      {#if i}{@const up = heapAt((i - 1) >> 1)}{@const me = heapAt(i)}<line class="branch" x1={up.x} y1={up.y} x2={me.x} y2={me.y} />{/if}
    {/each}
    {#each scene.a as k, i (k)}
      {@const p = heapAt(i)}
      <g class="node glide {look(`c${i}`)}" class:current={scene.fresh === k} style:translate="{p.x}px {p.y}px">
        <circle r="19" /><text y="5">{k}</text>
      </g>
    {/each}
  </svg>
  <div class="cells">
    {#each scene.a as k, i (k)}
      <button class="cell {look(`c${i}`)}" class:current={scene.fresh === k} animate:flip={{ duration: 450 }} data-id="c{i}" disabled={!onpick} aria-label={tr('Posición {i}', { i })} onclick={() => onpick(`c${i}`)}><small>{i}</small>{k}</button>
    {/each}
  </div>

{:else if scene.type === 'slots'}
  {#if scene.old}
    <div class="cells old">{#each scene.old as k, i}<span class="cell"><small>{i}</small>{k ?? ''}</span>{/each}</div>
  {/if}
  <div class="cells">
    {#each scene.cells as k, i}
      <button class="cell {look(`c${i}`)}" class:full={k !== null} class:current={k !== null && scene.fresh === k} data-id="c{i}" disabled={!onpick} aria-label={tr('Posición {i}', { i })} onclick={() => onpick(`c${i}`)}><small>{i}</small>{#if k !== null}<b in:scale={{ start: 2 }}>{k}</b>{/if}</button>
    {/each}
  </div>

{:else if scene.type === 'pages'}
  <div class="pages">
    {#each rows as row, depth}
      <div class="level">
        {#each row as { p, path } (path)}
          <svelte:element this={onpick && !scene.overflow && !scene.keys && scene.mark === undefined ? 'button' : 'div'} class="page {look(`p${path}`)}" data-id="p{path}" onclick={onpick && !scene.overflow && !scene.keys && scene.mark === undefined ? () => onpick(`p${path}`) : null} role={onpick && !scene.overflow && !scene.keys && scene.mark === undefined ? 'button' : null} in:fade>
            {#each p.keys as k (k)}
              <span class={scene.keys ? look(`k${k}`) : ''} class:current={scene.fresh === k} class:gone={scene.mark === k} animate:flip={{ duration: 400 }}>
                {#if scene.keys}<button class="key" data-id="k{k}" disabled={!onpick} onclick={() => onpick(`k${k}`)}>{k}</button>{:else}{k}{/if}
              </span>
            {/each}
          </svelte:element>
        {/each}
      </div>
    {/each}
    {#if scene.overflow}
      <div class="level over">
        {#each scene.overflow as k}<button class="cell {look(`k${k}`)}" data-id="k{k}" disabled={!onpick} onclick={() => onpick(`k${k}`)}>{k}</button>{/each}
      </div>
    {/if}
  </div>

{:else if scene.type === 'code'}
  <pre class="code">{scene.code}</pre>
{/if}
