<script>
  import Calculator from '#lib/study/components/Calculator.svelte';
  import { tr } from './i18n.js';

  let { app } = $props();
  const { n, plus, minus } = app.S.settings;
  const fields = {
    n: { label: tr('Preguntas'), value: n, min: 5, max: 60 },
    right: { label: tr('Aciertos'), value: 16, min: 0 },
    wrong: { label: tr('Fallos'), value: 0, min: 0 },
    plus: { label: '+', value: plus, step: 0.25, width: 60 },
    minus: { label: '−', value: minus, step: 0.25, width: 60 },
  };

  function compute(v) {
    const n = v.n || 20, right = v.right || 0, wrong = v.wrong || 0, plus = v.plus || 4, minus = v.minus || 0;
    const g = Math.max(0, right * plus - wrong * minus) / (n * plus) * 10;
    return {
      grade: g.toFixed(2),
      note: tr('{a} en blanco', { a: n - right - wrong }),
      good: g >= 8,
      hint: right + wrong > n ? tr('Aciertos + fallos no puede superar el número de preguntas.') : tr('Para un 8 con {wrong} fallos necesitas {a} aciertos de {n}. Sin ningún fallo, {b}.', { wrong, a: Math.ceil((0.8 * n * plus + wrong * minus) / plus), n, b: Math.ceil(0.8 * n) }),
    };
  }
</script>

<h1>{tr('Estrategia de examen')}</h1>
<div class="card">
<h2 style="margin-top:0">{tr('Cómo puntúa (formato histórico de la EII)')}</h2>
<p>{tr('Los parciales teóricos de años anteriores son un')} <b>{tr('test de 5 opciones con una sola correcta')}</b>: <b>+4</b> {tr('por acierto,')} <b>−1</b> {tr('por fallo y')} <b>0</b> {tr('en blanco. Si este año cambia, ajusta los valores en Simulacro → Configuración.')}</p>
<p><b>{tr('Matemática del blanco:')}</b> {tr('responder compensa si tu probabilidad de acertar')} <i>{tr('p')}</i> {tr('cumple 4p − (1 − p) > 0, es decir,')} <b>{tr('p > 20%')}</b>.</p>
<ul class="tight">
<li>{tr('Al azar puro entre 5 opciones (p = 20%), el valor esperado es')} <b>0</b>{tr(': no ganas nada y añades riesgo. Déjala en blanco.')}</li>
<li>{tr('Si')} <b>{tr('descartas 1 opción con seguridad')}</b> {tr('(p = 25%), el valor esperado ya es positivo (+0,25 puntos). Si descartas 2 (p = 33%), es +0,67.')}</li>
<li>{tr('Regla práctica:')} <b>{tr('responde si has eliminado al menos una opción con seguridad')}</b>{tr('. Si no, en blanco.')}</li>
</ul>
<p>{tr('Tu')} <b>{tr('calibración real')}</b> {tr('(aciertos cuando dices “Dudo”) aparece en Inicio. Si en “Dudo” aciertas más del 20%,')} <b>{tr('te conviene responder las dudosas')}</b>.</p>
</div>
<div class="card">
<h2 style="margin-top:0">{tr('Calculadora: ¿cuánto necesito para el 8?')}</h2>
<Calculator {fields} {compute} />
</div>
<div class="card">
<h2 style="margin-top:0">{tr('Cómo leer cada pregunta')}</h2>
<ol>
<li><b>{tr('Lee el enunciado entero')}</b> {tr('y busca palabras clave:')} <i>NOT, only, always, never, mandatory, must</i>{tr('. Los absolutos (“always”, “never”, “only”) suelen ser falsos.')}</li>
<li><b>{tr('Evalúa cada opción como verdadero/falso')}</b> {tr('por separado antes de mirar las meta-opciones. Escribe V/F al lado.')}</li>
<li>{tr('Después resuelve las meta-opciones:')} <b>“More than one answer is right”</b> {tr('(¿tienes ≥ 2 V?),')} <b>“All of them”</b> {tr('(¿todas V?),')} <b>“None”</b> {tr('(¿ninguna V?),')} <b>“A and C are right”</b> {tr('(¿exactamente esas?).')}</li>
<li><b>{tr('Código:')}</b> {tr('revisa por este orden:')} <code>extends</code>/<code>implements</code> {tr('correcto, nombre del método de registro (')}<code>addXxxListener</code>{tr('), cast de')} <code>getSource()</code>{tr(', métodos de la interfaz completos y sobre qué se llama')} <code>consume()</code>{tr('.')}</li>
<li><b>{tr('Cálculos:')}</b> {tr('escribe la fórmula, sustituye y comprueba las unidades (ms o s). Fitts usa D/A + 1 y Hick usa n + 1.')}</li>
<li>{tr('Primera vuelta: responde las seguras. Segunda vuelta: las dudosas, aplicando la regla del 20%.')}</li>
</ol>
</div>
<div class="card">
<h2 style="margin-top:0">{tr('Plan de estudio con base científica')}</h2>
<ul class="tight">
<li><b>{tr('Práctica de recuperación')}</b> {tr('(testing effect): hacerte preguntas fija más que releer. Por eso la web es casi todo preguntas.')}</li>
<li><b>{tr('Repetición espaciada')}</b>{tr(': las flashcards y las preguntas vuelven justo cuando estás a punto de olvidarlas (sistema Leitner, comprimido hasta la fecha del examen).')}</li>
<li><b>{tr('Práctica intercalada')}</b> {tr('(interleaving): mezclar temas te obliga a identificar qué tipo de pregunta es, igual que en el examen.')}</li>
<li><b>{tr('Feedback inmediato con explicación')}</b>{tr(': cada fallo explica por qué y dónde está la trampa.')}</li>
<li><b>{tr('Calibración de confianza')}</b>{tr(': aprendes cuándo dejar en blanco, que con +4/−1 vale puntos.')}</li>
<li><b>{tr('Ejemplos resueltos → práctica autónoma')}</b> {tr('para las fórmulas (Fitts, Hick, GOMS…).')}</li>
<li><b>{tr('Codificación dual')}</b>{tr(': diagramas junto al texto.')} <b>{tr('Autoexplicación')}</b>{tr(': preguntas de “por qué”.')}</li>
</ul>
<h3>{tr('Rutina diaria sugerida (45-60 min)')}</h3>
<ol class="tight">
<li>{tr('10 min:')} <b>{tr('flashcards pendientes')}</b>.</li>
<li>{tr('20 min:')} <b>{tr('Practicar → Repaso inteligente')}</b> {tr('(mezcla de temas).')}</li>
<li>{tr('10 min:')} <b>{tr('Cálculos')}</b> {tr('(2 o 3 problemas).')}</li>
<li>{tr('5 min:')} <b>{tr('Mis fallos')}</b>.</li>
<li>{tr('Los últimos 3 días:')} <b>{tr('un simulacro al día')}</b> {tr('y repasar solo los fallos.')}</li>
</ol>
<p class="muted small">{tr('Duerme bien la noche antes: el sueño consolida lo estudiado. Un repaso corto de flashcards la mañana del examen es mejor que estudiar algo nuevo.')}</p>
</div>
