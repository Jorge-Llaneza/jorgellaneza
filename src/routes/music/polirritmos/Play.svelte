<script>
  import { STEPS, bigOf, infoOf, isWords } from './course.js';
  import Lanes from './Lanes.svelte';
  import { tr } from './i18n.js';

  let { app } = $props();
  const { progress, take } = app, { id, step, comp, mine } = take;
  const bpm = $derived(progress.bpmOf(id));
  const touch = matchMedia('(pointer: coarse)').matches;
  const PADS = { L: [tr('Izquierda'), tr('teclas A S D F')], R: [tr('Derecha'), tr('teclas J K L')], F: [tr('Pie'), tr('barra espaciadora')], C: [tr('Todos los golpes'), tr('cualquier tecla')] };
  const pads = comp ? ['C'] : ['L', 'R', 'F'].filter((l) => take.p.lanes[l]);

  const LEFT = 'QWERTASDFGZXCVB12345', RIGHT = 'YUIOPHJKLNM67890';
  function laneOfKey(code) {
    if (code === 'Space') return 'F';
    const c = code.replace(/^(Key|Digit)/, '');
    if (c.length === 1 && LEFT.includes(c)) return 'L';
    if ((c.length === 1 && RIGHT.includes(c)) || /^(Semicolon|Quote|Comma|Period|Slash)$/.test(code)) return 'R';
    return null;
  }
  function onkeydown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') { app.leavePlay(); return; }
    const onButton = !take.on && !!e.target.closest?.('button, a');
    if (e.key === 'Enter') { if (!take.on && !onButton) { e.preventDefault(); app.begin(); } return; }
    const l = laneOfKey(e.code);
    if (!l || (l === 'F' && onButton)) return; // space presses the focused button
    e.preventDefault();
    if (!e.repeat) app.hit(l, e.timeStamp, 'key');
  }
</script>

<svelte:document {onkeydown} />

<section class="screen" id="screen-play" data-active="true">
  <header class="play-head">
    <div>
      <p class="play-title" role="heading" aria-level="2" tabindex="-1" {@attach app.heading}><span class={['ratio', { words: isWords(id) }]}>{bigOf(id)}</span> <span>{STEPS[step].name}</span></p>
      <p class="play-help">{STEPS[step].desc}</p>
    </div>
    <button class="btn" type="button" onclick={() => app.leavePlay()}>{tr('Salir')} <kbd>Esc</kbd></button>
  </header>
  <div class="lanes-wrap big">
    <Lanes p={take.straight ? take.same : take.p} big {comp} {mine} words={comp ? infoOf(id)?.say : null} head={take.head} lit={take.lit} taps={take.taps} />
    <div class="count" aria-hidden="true">{take.count}</div>
  </div>
  <div class="strip">
    <p class="phase" role="status" aria-live={take.message.quiet ? 'off' : 'polite'}>{take.message.text}</p>
    <div class="play-go" data-off={take.on}>
      <button class="btn primary" type="button" onclick={() => app.begin()}>{tr('Empezar')} <kbd>Enter</kbd></button>
      <div class="tempo">
        <button type="button" class="step" aria-label={tr('Más lento')} onclick={() => app.setBpm(bpm - 4)}>&minus;</button>
        <span aria-live="polite">{tr('{bpm} pulsos/min', { bpm })}</span>
        <button type="button" class="step" aria-label={tr('Más rápido')} onclick={() => app.setBpm(bpm + 4)}>+</button>
      </div>
    </div>
  </div>
  <!-- Screen readers press pads with a click and no pointer. -->
  <div class="pads">{#each pads as l}<button type="button" class={['pad', l, { app: !mine.includes(l), down: take.down[l] }]} tabindex="-1" onpointerdown={(e) => { e.preventDefault(); app.hit(l, e.timeStamp, 'touch'); }} onclick={(e) => { if (e.detail === 0) app.hit(l, performance.now(), 'touch'); }} oncontextmenu={(e) => e.preventDefault()}>{PADS[l][0]}<small>{!mine.includes(l) ? tr('la lleva la app') : touch ? tr('toca aquí') : PADS[l][1]}</small></button>{/each}</div>
</section>
