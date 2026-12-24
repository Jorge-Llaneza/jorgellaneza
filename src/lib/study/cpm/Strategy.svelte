<script>
  import Calculator from '../components/Calculator.svelte';

  /** Página «Estrategia» de CPM. `right` y `wrong`: valores iniciales de la calculadora. */
  let { app, right, wrong, generated, exam, tips, plan } = $props();
  const fields = {
    n: { label: 'Preguntas', value: app.S.settings.n, min: 5, max: 60 },
    right: { label: 'Aciertos', value: right, min: 0 },
    wrong: { label: 'Fallos', value: wrong, min: 0 },
  };

  function compute(v) {
    const n = v.n || 15, right = v.right || 0, wrong = v.wrong || 0;
    const raw = 4 * right - wrong, g = Math.max(0, raw) / (4 * n) * 10;
    const need = (grade) => Math.ceil((grade * 4 * n + wrong) / 4 - 1e-9);
    return {
      grade: app.fmt(g),
      note: `${raw} de ${4 * n} puntos · ${Math.max(0, n - right - wrong)} en blanco`,
      good: g >= 5,
      hint: right + wrong > n ? 'Los aciertos y los fallos no pueden sumar más que el número de preguntas.' : `Para un 5 con ${wrong} fallos necesitas ${need(0.5)} aciertos de ${n}; para un 8, ${need(0.8)}.`,
    };
  }
</script>

<section class="hero">
<h1>Estrategia de examen</h1>
<blockquote>
<p>«The documentation of a product is part of its user interface.»</p>
<footer>Tema 8, diapositiva 2. Con el examen pasa igual: cómo lo respondes cuenta tanto como lo que sabes.</footer>
</blockquote>
</section>
<div class="card">
{@render exam()}
</div>
<div class="card">
<h2 style="margin-top:0">¿Responder o dejar en blanco?</h2>
<p>Con +4 / −1, responder compensa si tu probabilidad de acertar <i>p</i> cumple 4p − (1 − p) &gt; 0, es decir, <b>p &gt; 20%</b>. Con 5 opciones, contestar totalmente al azar da exactamente 20%: esperanza 0. <b>Basta con descartar una opción</b> (p = 25%) para que responder compense; con 4 opciones, incluso al azar es ligeramente positivo.</p>
<p>Tu <b>calibración real</b> (cuánto aciertas cuando dices «Dudo») aparece en Inicio.</p>
</div>
<div class="card">
<h2 style="margin-top:0">Calculadora: ¿cuánto necesito?</h2>
<Calculator {fields} {compute} />
</div>
<div class="card">
<h2 style="margin-top:0">Cómo atacar cada tipo de pregunta</h2>
<ul>
{#if tips}{@render tips()}{/if}
<li><b>Classpath</b>: busca primero la línea <code>package</code>. Con paquete, la carpeta que lo contiene; sin paquete, la de la clase; jar, con su nombre.</li>
<li><b>¿Qué tocar en JavaHelp?</b>: repasa una a una qué vistas existen. Map si hay página nueva o cambia el fichero; TOC e índice si hay entrada nueva; helpset si cambia la página por defecto o las vistas; jhindexer si cambia cualquier texto y hay buscador.</li>
<li><b>Ficheros del helpset y del map</b>: map = ids ↔ HTML; helpset = lo carga la app y declara vistas y homeID. «More than one answer» suele ser la buena cuando aparecen las dos funciones del helpset.</li>
<li><b>ResourceBundle</b>: un fichero por localización y nada de tocar el código. Textos en .properties; números, monedas y fechas con NumberFormat o DateFormat.</li>
<li><b>Layouts y componentes</b>: memoriza los layouts por defecto y qué hace cada uno; JList multiselección; diálogos estándar modales.</li>
<li><b>Opciones «None» y «More than one»</b>: evalúa cada opción por separado como verdadero o falso antes de mirar las meta-opciones.</li>
<li>Primera pasada: las seguras. Segunda: las dudosas, con la regla del 20%.</li>
</ul>
</div>
<div class="card">
<h2 style="margin-top:0">Por qué la web funciona así</h2>
<ul class="tight">
<li><b>Práctica de recuperación</b>: responder preguntas fija más que releer.</li>
<li><b>Repetición espaciada</b>: cada pregunta vuelve cuando estás a punto de olvidarla. Si aciertas con seguridad, tarda días; si fallas, vuelve en 10 minutos y otra vez en la misma sesión.</li>
<li><b>Ejercicios generados</b>: {generated} nuevos cada vez, para practicar sin memorizar la respuesta.</li>
<li><b>Práctica intercalada</b>: el repaso mezcla temas, como el examen.</li>
<li><b>Feedback inmediato</b>: cada pregunta explica el porqué y dónde está la trampa.</li>
</ul>
{@render plan()}
</div>
