<script>
  import Calculator from '../components/Calculator.svelte';
  import { tr } from './i18n.js';

  /** Página «Estrategia» de CPM. `right` y `wrong`: valores iniciales de la calculadora. */
  let { app, right, wrong, generated, exam, tips, plan } = $props();
  const fields = {
    n: { label: tr('Preguntas'), value: app.S.settings.n, min: 5, max: 60 },
    right: { label: tr('Aciertos'), value: right, min: 0 },
    wrong: { label: tr('Fallos'), value: wrong, min: 0 },
  };

  function compute(v) {
    const n = v.n || 15, right = v.right || 0, wrong = v.wrong || 0;
    const raw = 4 * right - wrong, g = Math.max(0, raw) / (4 * n) * 10;
    const need = (grade) => Math.ceil((grade * 4 * n + wrong) / 4 - 1e-9);
    return {
      grade: app.fmt(g),
      note: tr('{raw} de {a} puntos · {b} en blanco', { raw, a: 4 * n, b: Math.max(0, n - right - wrong) }),
      good: g >= 5,
      hint: right + wrong > n ? tr('Los aciertos y los fallos no pueden sumar más que el número de preguntas.') : tr('Para un 5 con {wrong} fallos necesitas {a} aciertos de {n}; para un 8, {b}.', { wrong, a: need(0.5), n, b: need(0.8) }),
    };
  }
</script>

<section class="hero">
<h1>{tr('Estrategia de examen')}</h1>
<blockquote>
<p>{tr('«The documentation of a product is part of its user interface.»')}</p>
<footer>{tr('Tema 8, diapositiva 2. Con el examen pasa igual: cómo lo respondes cuenta tanto como lo que sabes.')}</footer>
</blockquote>
</section>
<div class="card">
{@render exam()}
</div>
<div class="card">
<h2 style="margin-top:0">{tr('¿Responder o dejar en blanco?')}</h2>
<p>{tr('Con +4 / −1, responder compensa si tu probabilidad de acertar')} <i>{tr('p')}</i> {tr('cumple 4p − (1 − p) > 0, es decir,')} <b>{tr('p > 20%')}</b>{tr('. Con 5 opciones, contestar totalmente al azar da exactamente 20%: esperanza 0.')} <b>{tr('Basta con descartar una opción')}</b> {tr('(p = 25%) para que responder compense; con 4 opciones, incluso al azar es ligeramente positivo.')}</p>
<p>{tr('Tu')} <b>{tr('calibración real')}</b> {tr('(cuánto aciertas cuando dices «Dudo») aparece en Inicio.')}</p>
</div>
<div class="card">
<h2 style="margin-top:0">{tr('Calculadora: ¿cuánto necesito?')}</h2>
<Calculator {fields} {compute} />
</div>
<div class="card">
<h2 style="margin-top:0">{tr('Cómo atacar cada tipo de pregunta')}</h2>
<ul>
{#if tips}{@render tips()}{/if}
<li><b>{tr('Classpath')}</b>{tr(': busca primero la línea')} <code>{tr('package')}</code>{tr('. Con paquete, la carpeta que lo contiene; sin paquete, la de la clase; jar, con su nombre.')}</li>
<li><b>{tr('¿Qué tocar en JavaHelp?')}</b>{tr(': repasa una a una qué vistas existen. Map si hay página nueva o cambia el fichero; TOC e índice si hay entrada nueva; helpset si cambia la página por defecto o las vistas; jhindexer si cambia cualquier texto y hay buscador.')}</li>
<li><b>{tr('Ficheros del helpset y del map')}</b>{tr(': map = ids ↔ HTML; helpset = lo carga la app y declara vistas y homeID. «More than one answer» suele ser la buena cuando aparecen las dos funciones del helpset.')}</li>
<li><b>{tr('ResourceBundle')}</b>{tr(': un fichero por localización y nada de tocar el código. Textos en .properties; números, monedas y fechas con NumberFormat o DateFormat.')}</li>
<li><b>{tr('Layouts y componentes')}</b>{tr(': memoriza los layouts por defecto y qué hace cada uno; JList multiselección; diálogos estándar modales.')}</li>
<li><b>{tr('Opciones «None» y «More than one»')}</b>{tr(': evalúa cada opción por separado como verdadero o falso antes de mirar las meta-opciones.')}</li>
<li>{tr('Primera pasada: las seguras. Segunda: las dudosas, con la regla del 20%.')}</li>
</ul>
</div>
<div class="card">
<h2 style="margin-top:0">{tr('Por qué la web funciona así')}</h2>
<ul class="tight">
<li><b>{tr('Práctica de recuperación')}</b>{tr(': responder preguntas fija más que releer.')}</li>
<li><b>{tr('Repetición espaciada')}</b>{tr(': cada pregunta vuelve cuando estás a punto de olvidarla. Si aciertas con seguridad, tarda días; si fallas, vuelve en 10 minutos y otra vez en la misma sesión.')}</li>
<li><b>{tr('Ejercicios generados')}</b>{tr(': {generated} nuevos cada vez, para practicar sin memorizar la respuesta.', { generated })}</li>
<li><b>{tr('Práctica intercalada')}</b>{tr(': el repaso mezcla temas, como el examen.')}</li>
<li><b>{tr('Feedback inmediato')}</b>{tr(': cada pregunta explica el porqué y dónde está la trampa.')}</li>
</ul>
{@render plan()}
</div>
