<script>
  import { clamp } from '#lib/math.js';
  import { INFO, STEPS, bigOf, itemHash } from './course.js';
  import { PASS, parse } from './engine.js';
  import { equipment, findings } from './findings.js';
  import Lanes from './Lanes.svelte';

  let { app } = $props();
  const { progress, view: { played: t, r, note, climb, wasDue } } = app;
  const { id, step, comp } = t, shownAt = Date.now();
  const { list, spot } = findings(t, r, progress.settings.split);
  const delay = equipment(r);
  const verdict = r.pass ? (r.score >= 95 ? 'Clavado' : 'Superado')
    : r.score < PASS ? `Todavía no: hacen falta ${PASS} puntos`
    : delay ? 'Casi: llegas tarde en todo por igual' : 'Casi: tienes los puntos, pero falla algún golpe o las manos no van juntas';
  const taps = t.exp.filter((e) => e.tap !== null && !e.alt).map((e) => ({ lane: e.lane, f: e.pos / t.p.grid + e.err / t.cyc, tone: Math.abs(e.err) > r.tol ? 'bad' : '' }));

  let discounted = $state(false);
  function discount() {
    progress.setLat({ [t.input]: clamp(Math.round((progress.lat[t.input] || 0) + r.bias * 1000), -400, 400) });
    if (r.pass) discounted = true; else app.replay(id, step);
  }
  const actions = r.pass ? afterPass() : afterFail();
  function afterPass() {
    const n = progress.next(id);
    const where = [n.id !== id && bigOf(n.id), n.step && STEPS[n.step].name.toLowerCase()].filter(Boolean).join(', ');
    const next = { text: (n.rest ? 'Subir tempo: ' : 'Siguiente: ') + where, run: () => (n.step ? app.goPlay(n.id, n.step) : app.goItem(n.id)) };
    const up = { text: climb ? 'Otra vez, a ' + climb : 'Otra vez', run: () => app.replay(id, step, climb) };
    const fix = delay ? [{ text: `Descontar ${Math.round(r.bias * 1000)} ms`, run: discount, once: true }] : [];
    if (n.rest) return [{ text: 'Terminar por hoy', run: () => app.go('#/') }, up, next, ...fix];
    // A review that went well is the moment to raise the tempo, once.
    return [...(wasDue && climb && r.score >= 90 ? [up, next] : [next, up]), ...fix];
  }
  function afterFail() {
    // Much slower than the start is harder, not easier: long gaps are the ones people place worst.
    const slow = Math.max(Math.round(parse(id).bpm0 * 0.85), Math.round(t.bpm * 0.88)), down = slow < t.bpm;
    const fails = progress.log.slice(-3).filter((l) => l.id === id && l.s === step && !l.ok).length;
    const listen = { text: 'Escúchalo y dilo', run: () => app.goItem(id) };
    const again = { text: 'Otra vez', run: () => app.replay(id, step) };
    const slower = { text: 'Más lento, a ' + slow, run: () => app.replay(id, step, slow) };
    const fix = delay ? [{ text: `Descontar ${Math.round(r.bias * 1000)} ms y repetir`, run: discount }] : [];
    if (fails >= 3) return [...fix, listen, again, ...(down ? [slower] : [])];
    if (!down) return [...fix, again, listen];
    return [...fix, ...(r.score < 60 ? [slower, again] : [again, slower])];
  }
  function onkeydown(e) {
    if (e.key !== 'Enter' || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('button, a') || Date.now() - shownAt <= 600) return;
    e.preventDefault();
    actions[0].run();
  }
</script>

<svelte:document {onkeydown} />

<section class="screen" data-active="true">
  <header class="play-head">
    <p class="play-title"><span class="ratio">{bigOf(id)}</span> <span>{STEPS[step].name}</span></p>
    <a class="btn" href={itemHash(id)} onclick={(e) => { e.preventDefault(); app.goItem(id); }}>Ver ejercicios</a>
  </header>
  <div class="res-top">
    <p class={['score', { ok: r.pass }]}>{r.score}</p>
    <div>
      <p class="verdict" role="heading" aria-level="2" tabindex="-1" aria-label="{r.score} puntos. {verdict}" {@attach app.heading}>{verdict}</p>
      <p class="res-line">Has dado {r.hits} de {r.n} golpes, a {t.bpm} pulsos/min.{' '}{note}</p>
    </div>
  </div>
  <div class="res-actions">{#each actions as a, i}<button type="button" class={['btn', { primary: !i }]} disabled={a.once && discounted} onclick={a.run}>{a.once && discounted ? 'Descontado' : a.text}{#if !i}{' '}<kbd>Enter</kbd>{/if}</button>{/each}</div>
  <ul class="findings">{#each list as { text, tip }}<li>{text}{#if tip}<small>{tip}</small>{/if}</li>{/each}</ul>
  <h3>Dónde ha caído cada golpe</h3>
  <div class="lanes-wrap"><Lanes p={t.p} big {comp} mine={t.mine} words={comp ? INFO[id]?.say : null} {taps} {spot} /></div>
  <p class="legend">Todas las vueltas, una encima de otra. La figura hueca es el sitio exacto; cada raya, un golpe tuyo, y en rojo los que se salen del margen. A la izquierda de la figura, antes de tiempo; a la derecha, tarde. El círculo de puntos señala lo primero que hay que arreglar.</p>
</section>
