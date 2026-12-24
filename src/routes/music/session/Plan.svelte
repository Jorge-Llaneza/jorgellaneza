<script>
  import Prefs from './Prefs.svelte';
  import StageEditor from './StageEditor.svelte';
  import Stages from './Stages.svelte';
  import Week from './Week.svelte';
  import { DAYS, REST_MIN, fmtM, fmtMin } from './plan.js';

  let { app } = $props();
  const today = new Date();
  const NUMBERS = ['cero', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];
  const count = $derived(app.db.plan.length);

  function fitHint({ mode, stages, total, floor, split, emergTotal }) {
    const fixed = stages.filter((s) => s.fixed && s.min).map((s) => `${s.name.toLowerCase()} en ${fmtM(s.min)}`);
    const asAlways = fixed.length ? `; ${fixed.join(' y ')}, como siempre` : '';
    return {
      base: `El plan entero: ${total} min.`,
      more: `Con ${app.minutes} min: lo que pasa de ${total} se reparte según el peso de cada etapa (sobre todo repertorio)${asAlways}.`,
      less: `Recortado a ${app.minutes} min: repertorio es lo primero que encoge; escalas y lectura casi no se tocan${asAlways}.`,
      emerg: `Con menos de ${floor} min no da para todo: plan de emergencia de ${fmtM(emergTotal)} min.`,
    }[mode] + (split ? ` Repertorio va en bloques de como mucho 25 min, con ${REST_MIN} de pausa entre ellos.` : '');
  }
</script>

<section class="screen" data-active="true" aria-labelledby="plan-title">
  <header class="masthead">
    <p class="eyebrow">Hoy, {DAYS[today.getDay()]} {today.getDate()}{app.earDay ? ' · día de oído' : ''}</p>
    <h1 id="plan-title">{app.total === 60 ? 'Una hora' : fmtMin(app.total * 60000)},<br><em>{NUMBERS[count] ?? count} {count === 1 ? 'etapa' : 'etapas'}.</em></h1>
    <p class="lead">Pulsa empezar y deja la pantalla en el atril. Cuando acaba una etapa suena una campana y te digo qué toca después; un minuto antes, un aviso suave.</p>
  </header>

  <div class="plan-grid">
    <div class="plan-main">
      <div class="fit">
        <label class="fit-label" for="avail">Hoy tengo</label>
        <div class="fit-input">
          <input type="number" id="avail" min="5" max="240" step="5" inputmode="numeric" bind:value={app.avail} onchange={() => app.clampAvail()}>
          <span>min</span>
        </div>
        <p class="hint">{app.editing
          ? 'Editando el plan. El número grande son los minutos del plan base; debajo, cuántos le quedan en el mínimo, qué parte se lleva de cada minuto extra (0 a 1) y cuántos tiene en el plan de emergencia.'
          : fitHint(app.fit)}</p>
      </div>

      <label class="ear-toggle"><input type="checkbox" bind:checked={app.earDay}> <span>Día de oído: acordes de oído y un dictado largo en lugar de teoría</span></label>

      <ol class="stages">{#if app.editing}<StageEditor {app} />{:else}<Stages stages={app.fit.stages} />{/if}</ol>

      <div class="plan-actions">
        <button type="button" class="start" id="start" disabled={!app.fit.stages.some((s) => s.min > 0)} onclick={() => app.begin()}>Empezar <kbd>Enter</kbd></button>
        <button type="button" class="link-btn" onclick={() => { app.editing = !app.editing; }}>{app.editing ? 'Listo' : 'Editar el plan'}</button>
      </div>
    </div>

    <aside class="side">
      <Week history={app.db.history} goalMinutes={app.total} {today} />

      <section class="notes-box" aria-labelledby="notes-title">
        <h2 id="notes-title">Las reglas del plan</h2>
        <ul>
          <li>Pon cuántos minutos tienes y el plan se ajusta. Con menos de 80, repertorio es lo primero que encoge; escalas y lectura casi no se tocan. Con más, lo que sobra va sobre todo a repertorio y técnica.</li>
          <li>Teoría, afinar el canto y arreglar/componer, siempre 10 min cada una.</li>
          <li>Con menos de 50 min, plan de emergencia: escalas 10, lectura 5, teoría 10.</li>
          <li>Con más de 75 min, repertorio en bloques de 25 min como mucho, con una pausa entre ellos para soltar el antebrazo.</li>
          <li>Un día por semana, oído en vez de teoría: acordes de oído y un dictado largo.</li>
          <li>Si notas tensión en el brazo, para y suelta. Lo verás en pantalla toda la sesión.</li>
          <li>En lectura, canta la frase antes de tocarla: también entrena el oído.</li>
        </ul>
      </section>

      <Prefs {app} />
    </aside>
  </div>
</section>
