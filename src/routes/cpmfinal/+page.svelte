<script>
  import { lang } from '#lib/lang.js';
  import Head from '#lib/components/Head.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import How from '#lib/study/cpm/How.svelte';
  import Strategy from '#lib/study/cpm/Strategy.svelte';
  import Topics6to8 from '#lib/study/cpm/Topics6to8.svelte';
  import Topics6to8En from '#lib/study/cpm/Topics6to8.en.svelte';
  import StudyApp from '#lib/study/StudyApp.svelte';
  import { createApp } from './app.js';
  import css from './styles.css?inline';
  import Topics1to5 from './Topics1to5.svelte';
  import Topics1to5En from '#lib/study/cpm/Topics1to5.en.svelte';
  import { tr } from '#lib/study/cpm/i18n.js';

  const app = createApp();
</script>

<Head
  title="CPM · Final"
  description={tr('Examen final de teoría de Comunicación Persona-Máquina (Uniovi), temas 1 a 8: GUI en Java, usabilidad, DCU, eventos, modelado del usuario, técnicas de diseño, internacionalización, JavaHelp y las prácticas. Unas 480 preguntas con repetición espaciada, ejercicios generados y simulacros +4/−1.')}
  themeColor="#3b5bdb"
  installable
  fonts="IBM+Plex+Sans:wght@500;600;700|IBM+Plex+Mono:wght@400;500"
  og={{"title":"CPM · Final","description":tr('Los 8 temas de CPM y las prácticas: test con repetición espaciada, talleres de Fitts, Hick, GOMS, classpath, JavaHelp y ResourceBundle, y simulacros cronometrados.')}}
/>
<Styles {css} />

<StudyApp {app} badge="CPM" name="CPM · Final" noscript={tr('Esta app necesita JavaScript.')} intro={tr('Lee un tema, intenta responder los «Explícalo» antes de abrirlos y haz su test justo después. Entra lo que dicen las diapositivas en inglés: los términos van en inglés, como en el examen.')}>
  {#snippet title()}
    <h1>{tr('Examen final de teoría')}</h1>
    <p class="muted" style="margin-top:-.2em">{tr('Temas 1 a 8 y fundamentos teóricos de las prácticas · viernes 18 de diciembre')}</p>
  {/snippet}
  {#snippet how()}<How>{#snippet labs()}{tr('Fitts, Hick, GOMS, classpath, qué tocar en JavaHelp, HelpBroker y ResourceBundle generados sin fin.')}{/snippet}</How>{/snippet}
  {#snippet sections()}{#if lang === 'en'}<Topics1to5En labs={[['fitts', 'Fitts, Hick and GOMS workshop']]} login="it is in Workshops → GOMS: novice or expert login" /><Topics6to8En />{:else}<Topics1to5 /><Topics6to8 />{/if}{/snippet}
  {#snippet strategy()}
<Strategy {app} right={20} wrong={4} generated={tr('Fitts, Hick, GOMS, classpath, JavaHelp, HelpBroker y ResourceBundle')}>
{#snippet exam()}
<h2 style="margin-top:0">{tr('Qué entra en el final')}</h2>
<p>{tr('Los ocho temas de teoría y los fundamentos de las prácticas. Los parciales de años anteriores eran')} <b>{tr('tests de 5 opciones con una sola correcta')}</b>{tr(', con')} <b>{tr('+4 por acierto, −1 por fallo y 0 en blanco')}</b>{tr('; las hojas resueltas más recientes («Theory», en inglés) usan 4 opciones con «More than one answer is true». De la primera mitad caen sobre todo AWT y Swing, los principios de usabilidad, DCU y personas, listeners y adaptadores, y los cálculos de Fitts, Hick y GOMS; de la segunda, classpath, JavaHelp, ResourceBundle, layouts, JList y menús.')}</p>
<p>{tr('El examen es el')} <b>{tr('viernes 18 de diciembre')}</b>{tr('. Los simulacros vienen con 30 preguntas en 60 minutos; si el formato es otro, cámbialo en Simulacro.')}</p>
{/snippet}
{#snippet tips()}
<li><b>{tr('Fitts, Hick y GOMS')}</b>{tr(': escribe la fórmula antes de sustituir. Fitts es D/A + 1 (en el P de GOMS, 2D/S + 1); Hick es n + 1. Comprueba si piden segundos o milisegundos.')}</li>
<li><b>{tr('Código de eventos')}</b>: <code>{tr('extends')}</code> {tr('para adaptadores e')} <code>{tr('implements')}</code> {tr('para interfaces, el')} <code>{tr('addXxxListener')}</code> {tr('correcto, el cast de')} <code>{tr('getSource()')}</code> {tr('y que estén todos los métodos de la interfaz.')}</li>
{/snippet}
{#snippet plan()}
<h3>{tr('Plan hasta el viernes 18')}</h3>
<ol class="tight">
<li>{tr('Primeros días: lee los resúmenes de los temas 1–5, que el parcial queda más lejos, y haz el test de cada uno.')}</li>
<li>{tr('Cada día: flashcards pendientes (10 min), Practicar → Repaso inteligente (20 min), un taller (10 min).')}</li>
<li>{tr('Desde el martes: un simulacro al día y «Mis fallos».')}</li>
<li>{tr('Viernes por la mañana: solo flashcards y «Mis fallos». Nada nuevo.')}</li>
</ol>
{/snippet}
</Strategy>
  {/snippet}
</StudyApp>
