<script>
  import Calculator from '#lib/study/components/Calculator.svelte';

  let { app } = $props();
  const { n, plus, minus } = app.S.settings;
  const fields = {
    n: { label: 'Preguntas', value: n, min: 5, max: 60 },
    right: { label: 'Aciertos', value: 16, min: 0 },
    wrong: { label: 'Fallos', value: 0, min: 0 },
    plus: { label: '+', value: plus, step: 0.25, width: 60 },
    minus: { label: '−', value: minus, step: 0.25, width: 60 },
  };

  function compute(v) {
    const n = v.n || 20, right = v.right || 0, wrong = v.wrong || 0, plus = v.plus || 4, minus = v.minus || 0;
    const g = Math.max(0, right * plus - wrong * minus) / (n * plus) * 10;
    return {
      grade: g.toFixed(2),
      note: `${n - right - wrong} en blanco`,
      good: g >= 8,
      hint: right + wrong > n ? 'Aciertos + fallos no puede superar el número de preguntas.' : `Para un 8 con ${wrong} fallos necesitas ${Math.ceil((0.8 * n * plus + wrong * minus) / plus)} aciertos de ${n}. Sin ningún fallo, ${Math.ceil(0.8 * n)}.`,
    };
  }
</script>

<h1>Estrategia de examen</h1>
<div class="card">
<h2 style="margin-top:0">Cómo puntúa (formato histórico de la EII)</h2>
<p>Los parciales teóricos de años anteriores son un <b>test de 5 opciones con una sola correcta</b>: <b>+4</b> por acierto, <b>−1</b> por fallo y <b>0</b> en blanco. Si este año cambia, ajusta los valores en Simulacro → Configuración.</p>
<p><b>Matemática del blanco:</b> responder compensa si tu probabilidad de acertar <i>p</i> cumple 4p − (1 − p) &gt; 0, es decir, <b>p &gt; 20%</b>.</p>
<ul class="tight">
<li>Al azar puro entre 5 opciones (p = 20%), el valor esperado es <b>0</b>: no ganas nada y añades riesgo. Déjala en blanco.</li>
<li>Si <b>descartas 1 opción con seguridad</b> (p = 25%), el valor esperado ya es positivo (+0,25 puntos). Si descartas 2 (p = 33%), es +0,67.</li>
<li>Regla práctica: <b>responde si has eliminado al menos una opción con seguridad</b>. Si no, en blanco.</li>
</ul>
<p>Tu <b>calibración real</b> (aciertos cuando dices “Dudo”) aparece en Inicio. Si en “Dudo” aciertas más del 20%, <b>te conviene responder las dudosas</b>.</p>
</div>
<div class="card">
<h2 style="margin-top:0">Calculadora: ¿cuánto necesito para el 8?</h2>
<Calculator {fields} {compute} />
</div>
<div class="card">
<h2 style="margin-top:0">Cómo leer cada pregunta</h2>
<ol>
<li><b>Lee el enunciado entero</b> y busca palabras clave: <i>NOT, only, always, never, mandatory, must</i>. Los absolutos (“always”, “never”, “only”) suelen ser falsos.</li>
<li><b>Evalúa cada opción como verdadero/falso</b> por separado antes de mirar las meta-opciones. Escribe V/F al lado.</li>
<li>Después resuelve las meta-opciones: <b>“More than one answer is right”</b> (¿tienes ≥ 2 V?), <b>“All of them”</b> (¿todas V?), <b>“None”</b> (¿ninguna V?), <b>“A and C are right”</b> (¿exactamente esas?).</li>
<li><b>Código:</b> revisa por este orden: <code>extends</code>/<code>implements</code> correcto, nombre del método de registro (<code>addXxxListener</code>), cast de <code>getSource()</code>, métodos de la interfaz completos y sobre qué se llama <code>consume()</code>.</li>
<li><b>Cálculos:</b> escribe la fórmula, sustituye y comprueba las unidades (ms o s). Fitts usa D/A + 1 y Hick usa n + 1.</li>
<li>Primera vuelta: responde las seguras. Segunda vuelta: las dudosas, aplicando la regla del 20%.</li>
</ol>
</div>
<div class="card">
<h2 style="margin-top:0">Plan de estudio con base científica</h2>
<ul class="tight">
<li><b>Práctica de recuperación</b> (testing effect): hacerte preguntas fija más que releer. Por eso la web es casi todo preguntas.</li>
<li><b>Repetición espaciada</b>: las flashcards y las preguntas vuelven justo cuando estás a punto de olvidarlas (sistema Leitner, comprimido hasta la fecha del examen).</li>
<li><b>Práctica intercalada</b> (interleaving): mezclar temas te obliga a identificar qué tipo de pregunta es, igual que en el examen.</li>
<li><b>Feedback inmediato con explicación</b>: cada fallo explica por qué y dónde está la trampa.</li>
<li><b>Calibración de confianza</b>: aprendes cuándo dejar en blanco, que con +4/−1 vale puntos.</li>
<li><b>Ejemplos resueltos → práctica autónoma</b> para las fórmulas (Fitts, Hick, GOMS…).</li>
<li><b>Codificación dual</b>: diagramas junto al texto. <b>Autoexplicación</b>: preguntas de “por qué”.</li>
</ul>
<h3>Rutina diaria sugerida (45-60 min)</h3>
<ol class="tight">
<li>10 min: <b>flashcards pendientes</b>.</li>
<li>20 min: <b>Practicar → Repaso inteligente</b> (mezcla de temas).</li>
<li>10 min: <b>Cálculos</b> (2 o 3 problemas).</li>
<li>5 min: <b>Mis fallos</b>.</li>
<li>Los últimos 3 días: <b>un simulacro al día</b> y repasar solo los fallos.</li>
</ol>
<p class="muted small">Duerme bien la noche antes: el sueño consolida lo estudiado. Un repaso corto de flashcards la mañana del examen es mejor que estudiar algo nuevo.</p>
</div>
