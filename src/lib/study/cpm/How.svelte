<script>
  import { tr } from './i18n.js';

  /** Lista de «Cómo funciona» de CPM; solo cambian los talleres. */
  let { labs } = $props();
</script>

<li><b>{tr('Aprender')}</b>{tr(': resumen de cada tema con lo que cae en los exámenes y sus trampas.')}</li>
<li><b>{tr('Practicar')}</b>{tr(': sesiones de 10 con lo pendiente, preguntas nuevas y 2 ejercicios generados. Lo que aciertas con seguridad tarda días en volver; lo que fallas vuelve en la misma sesión.')}</li>
<li><b>{tr('Talleres')}</b>: {@render labs()}</li>
<li><b>{tr('Flashcards')}</b> {tr('para definiciones, ficheros, métodos y reglas.')}</li>
<li><b>{tr('Simulacro')}</b>{tr(': preguntas con tiempo y +4/−1, sin corrección hasta entregar.')}</li>
