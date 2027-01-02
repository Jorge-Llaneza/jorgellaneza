<script>
  import { clamp } from '#lib/math.js';
  import { STEPS, bigOf, infoOf, isWords, itemHash } from './course.js';
  import { PASS, parse } from './engine.js';
  import { equipment, findings } from './findings.js';
  import Lanes from './Lanes.svelte';
  import { tr } from './i18n.js';

  let { app } = $props();
  const { progress, view: { played: t, r, note, climb, wasDue } } = app;
  const { id, step, comp } = t, shownAt = Date.now();
  const { list, spot } = findings(t, r, progress.settings.split);
  const delay = equipment(r);
  const verdict = r.pass ? (r.score >= 95 ? tr('Clavado') : tr('Superado'))
    : r.score < PASS ? tr('Todavía no: hacen falta {PASS} puntos', { PASS })
    : delay ? tr('Casi: llegas tarde en todo por igual') : tr('Casi: tienes los puntos, pero falla algún golpe o las manos no van juntas');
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
    const next = { text: (n.rest ? tr('Subir tempo: ') : tr('Siguiente: ')) + where, run: () => (n.step ? app.goPlay(n.id, n.step) : app.goItem(n.id)) };
    const up = { text: climb ? tr('Otra vez, a ') + climb : tr('Otra vez'), run: () => app.replay(id, step, climb) };
    const fix = delay ? [{ text: tr('Descontar {a} ms', { a: Math.round(r.bias * 1000) }), run: discount, once: true }] : [];
    if (n.rest) return [{ text: tr('Terminar por hoy'), run: () => app.go('#/') }, up, next, ...fix];
    // A review that went well is the moment to raise the tempo, once.
    return [...(wasDue && climb && r.score >= 90 ? [up, next] : [next, up]), ...fix];
  }
  function afterFail() {
    // Much slower than the start is harder, not easier: long gaps are the ones people place worst.
    const slow = Math.max(Math.round(parse(id).bpm0 * 0.85), Math.round(t.bpm * 0.88)), down = slow < t.bpm;
    const fails = progress.log.slice(-3).filter((l) => l.id === id && l.s === step && !l.ok).length;
    const listen = { text: tr('Escúchalo y dilo'), run: () => app.goItem(id) };
    const again = { text: tr('Otra vez'), run: () => app.replay(id, step) };
    const slower = { text: tr('Más lento, a ') + slow, run: () => app.replay(id, step, slow) };
    const fix = delay ? [{ text: tr('Descontar {a} ms y repetir', { a: Math.round(r.bias * 1000) }), run: discount }] : [];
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
    <p class="play-title"><span class={['ratio', { words: isWords(id) }]}>{bigOf(id)}</span> <span>{STEPS[step].name}</span></p>
    <a class="btn" href={itemHash(id)} onclick={(e) => { e.preventDefault(); app.goItem(id); }}>{tr('Ver ejercicios')}</a>
  </header>
  <div class="res-top">
    <p class={['score', { ok: r.pass }]}>{r.score}</p>
    <div>
      <p class="verdict" role="heading" aria-level="2" tabindex="-1" aria-label={tr('{score} puntos. {verdict}', { score: r.score, verdict })} {@attach app.heading}>{verdict}</p>
      <p class="res-line">{tr('Has dado {hits} de {n} golpes, a {bpm} pulsos/min.{a}{note}', { hits: r.hits, n: r.n, bpm: t.bpm, a: ' ', note })}</p>
    </div>
  </div>
  <div class="res-actions">{#each actions as a, i}<button type="button" class={['btn', { primary: !i }]} disabled={a.once && discounted} onclick={a.run}>{a.once && discounted ? tr('Descontado') : a.text}{#if !i}{' '}<kbd>Enter</kbd>{/if}</button>{/each}</div>
  <ul class="findings">{#each list as { text, tip }}<li>{text}{#if tip}<small>{tip}</small>{/if}</li>{/each}</ul>
  <h3>{tr('Dónde ha caído cada golpe')}</h3>
  <div class="lanes-wrap"><Lanes p={t.p} big {comp} mine={t.mine} words={comp ? infoOf(id)?.say : null} {taps} {spot} /></div>
  <p class="legend">{tr('Todas las vueltas, una encima de otra. La figura hueca es el sitio exacto; cada raya, un golpe tuyo, y en rojo los que se salen del margen. A la izquierda de la figura, antes de tiempo; a la derecha, tarde. El círculo de puntos señala lo primero que hay que arreglar.')}</p>
</section>
