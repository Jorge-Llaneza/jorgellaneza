<script>
  import Prefs from './Prefs.svelte';
  import StageEditor from './StageEditor.svelte';
  import Stages from './Stages.svelte';
  import Week from './Week.svelte';
  import { DAYS, REST_MIN, fmtM, fmtMin } from './plan.js';
  import { tr } from './i18n.js';

  let { app } = $props();
  const today = new Date();
  const NUMBERS = [tr('cero'), tr('una'), tr('dos'), tr('tres'), tr('cuatro'), tr('cinco'), tr('seis'), tr('siete'), tr('ocho'), tr('nueve'), tr('diez')];
  const count = $derived(app.db.plan.length);

  function fitHint({ mode, stages, total, floor, split, emergTotal }) {
    const fixed = stages.filter((s) => s.fixed && s.min).map((s) => tr('{a} en {b}', { a: s.name.toLowerCase(), b: fmtM(s.min) }));
    const asAlways = fixed.length ? tr('; {a}, como siempre', { a: fixed.join(tr(' y ')) }) : '';
    return {
      base: tr('El plan entero: {total} min.', { total }),
      more: tr('Con {minutes} min: lo que pasa de {total} se reparte según el peso de cada etapa (sobre todo repertorio){asAlways}.', { minutes: app.minutes, total, asAlways }),
      less: tr('Recortado a {minutes} min: repertorio es lo primero que encoge; escalas y lectura casi no se tocan{asAlways}.', { minutes: app.minutes, asAlways }),
      emerg: tr('Con menos de {floor} min no da para todo: plan de emergencia de {a} min.', { floor, a: fmtM(emergTotal) }),
    }[mode] + (split ? tr(' Repertorio va en bloques de como mucho 25 min, con {REST_MIN} de pausa entre ellos.', { REST_MIN }) : '');
  }
</script>

<section class="screen" data-active="true" aria-labelledby="plan-title">
  <header class="masthead">
    <p class="eyebrow">{tr('Hoy, {a} {b}{c}', { a: DAYS[today.getDay()], b: today.getDate(), c: app.earDay ? tr(' · día de oído') : '' })}</p>
    <h1 id="plan-title">{app.total === 60 ? tr('Una hora') : fmtMin(app.total * 60000)},<br><em>{NUMBERS[count] ?? count} {count === 1 ? tr('etapa') : tr('etapas')}.</em></h1>
    <p class="lead">{tr('Pulsa empezar y deja la pantalla en el atril. Cada etapa abre su app aquí mismo y ves siempre lo que queda; al acabar suena una campana y pasas a la siguiente.')}</p>
  </header>

  <div class="plan-grid">
    <div class="plan-main">
      <div class="fit">
        <label class="fit-label" for="avail">{tr('Hoy tengo')}</label>
        <div class="fit-input">
          <input type="number" id="avail" min="5" max="240" step="5" inputmode="numeric" bind:value={app.avail} onchange={() => app.clampAvail()}>
          <span>min</span>
        </div>
        <p class="hint">{app.editing
          ? tr('Editando el plan. El número grande son los minutos del plan base; debajo, cuántos le quedan en el mínimo, qué parte se lleva de cada minuto extra (0 a 1) y cuántos tiene en el plan de emergencia.')
          : fitHint(app.fit)}</p>
      </div>

      <label class="ear-toggle"><input type="checkbox" bind:checked={app.earDay}> <span>{tr('Día de oído: acordes de oído y un dictado largo en lugar de teoría')}</span></label>

      <ol class="stages">{#if app.editing}<StageEditor {app} />{:else}<Stages stages={app.fit.stages} />{/if}</ol>

      <div class="plan-actions">
        <button type="button" class="start" id="start" disabled={!app.fit.stages.some((s) => s.min > 0)} onclick={() => app.begin()}>{tr('Empezar')} <kbd>Enter</kbd></button>
        <button type="button" class="link-btn" onclick={() => { app.editing = !app.editing; }}>{app.editing ? tr('Listo') : tr('Editar el plan')}</button>
      </div>
    </div>

    <aside class="side">
      <Week history={app.db.history} goalMinutes={app.total} {today} />

      <section class="notes-box" aria-labelledby="notes-title">
        <h2 id="notes-title">{tr('Las reglas del plan')}</h2>
        <ul>
          <li>{tr('Pon cuántos minutos tienes y el plan se ajusta. Con menos de 80, repertorio es lo primero que encoge; escalas y lectura casi no se tocan. Con más, lo que sobra va sobre todo a repertorio y técnica.')}</li>
          <li>{tr('Teoría, afinar el canto y arreglar/componer, siempre 10 min cada una.')}</li>
          <li>{tr('Con menos de 50 min, plan de emergencia: escalas 10, lectura 5, teoría 10.')}</li>
          <li>{tr('Con más de 75 min, repertorio en bloques de 25 min como mucho, con una pausa entre ellos para soltar el antebrazo.')}</li>
          <li>{tr('Un día por semana, oído en vez de teoría: acordes de oído y un dictado largo.')}</li>
          <li>{tr('Si notas tensión en el brazo, para y suelta. Lo verás en pantalla toda la sesión.')}</li>
          <li>{tr('En lectura, canta la frase antes de tocarla: también entrena el oído.')}</li>
        </ul>
      </section>

      <Prefs {app} />
    </aside>
  </div>
</section>
