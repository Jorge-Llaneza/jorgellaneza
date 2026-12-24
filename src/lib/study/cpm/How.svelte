<script>
  /** Lista de «Cómo funciona» de CPM; solo cambian los talleres. */
  let { labs } = $props();
</script>

<li><b>Aprender</b>: resumen de cada tema con lo que cae en los exámenes y sus trampas.</li>
<li><b>Practicar</b>: sesiones de 10 con lo pendiente, preguntas nuevas y 2 ejercicios generados. Lo que aciertas con seguridad tarda días en volver; lo que fallas vuelve en la misma sesión.</li>
<li><b>Talleres</b>: {@render labs()}</li>
<li><b>Flashcards</b> para definiciones, ficheros, métodos y reglas.</li>
<li><b>Simulacro</b>: preguntas con tiempo y +4/−1, sin corrección hasta entregar.</li>
