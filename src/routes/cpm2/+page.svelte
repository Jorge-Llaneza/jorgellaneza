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
  import { tr } from '#lib/study/cpm/i18n.js';

  const app = createApp();
</script>

<Head
  title={tr('CPM · Parcial 2')}
  description={tr('Segundo parcial de teoría de Comunicación Persona-Máquina (Uniovi): técnicas de diseño, internacionalización, JavaHelp, classpath y componentes Swing de las prácticas 8 a 11. Más de 300 preguntas con repetición espaciada, ejercicios generados y simulacros +4/−1.')}
  themeColor="#3b5bdb"
  installable
  fonts="IBM+Plex+Sans:wght@500;600;700|IBM+Plex+Mono:wght@400;500"
  og={{"title":tr('CPM · Parcial 2'),"description":tr('Temas 6, 7 y 8 de CPM y fundamentos de las prácticas 8 a 11: test con repetición espaciada, talleres de classpath, JavaHelp y ResourceBundle, y simulacros cronometrados.')}}
/>
<Styles {css} />

<StudyApp {app} badge="CPM" name={tr('CPM · Parcial 2')} noscript={tr('Esta app necesita JavaScript.')} intro={tr('Lee un tema, intenta responder los «Explícalo» antes de abrirlos y haz su test justo después. Entra lo que dicen las diapositivas en inglés: los términos van en inglés, como en el examen.')}>
  {#snippet title()}
    <h1>{tr('Segundo parcial de teoría')}</h1>
    <p class="muted" style="margin-top:-.2em">{tr('Temas 6, 7 y 8 + fundamentos teóricos desde la práctica 8 · jueves 10 de diciembre, 17:00–18:00')}</p>
  {/snippet}
  {#snippet how()}<How>{#snippet labs()}{tr('classpath, qué tocar en JavaHelp, HelpBroker y ResourceBundle generados sin fin.')}{/snippet}</How>{/snippet}
  {#snippet sections()}{#if lang === 'en'}<Topics6to8En />{:else}<Topics6to8 />{/if}{/snippet}
  {#snippet strategy()}
<Strategy {app} right={10} wrong={2} generated={tr('classpath, JavaHelp, HelpBroker y ResourceBundle')}>
{#snippet exam()}
<h2 style="margin-top:0">{tr('Cómo ha sido el segundo parcial')}</h2>
<p>{tr('Los segundos parciales de diciembre de 2015 tenían')} <b>{tr('15 preguntas tipo test de 5 opciones, una sola correcta')}</b>{tr(', con')} <b>{tr('+4 por acierto, −1 por fallo y 0 en blanco')}</b>{tr('. Las preguntas resueltas más recientes («Theory 2», en inglés) usan 4 opciones con «More than one answer is true». Mucho classpath, JavaHelp, ResourceBundle, layouts, JList y menús, y algunas opciones trampa («None of the answers is right», «More than one…»).')}</p>
<p>{tr('El examen es el')} <b>{tr('jueves 10 de diciembre de 17:00 a 18:00')}</b>{tr('. Si este año cambia el formato, ajusta preguntas, minutos y penalización en Simulacro.')}</p>
{/snippet}
{#snippet plan()}
<h3>{tr('Plan hasta el jueves')}</h3>
<ol class="tight">
<li>{tr('Hoy: lee los seis resúmenes y haz el test de cada tema.')}</li>
<li>{tr('Cada día: flashcards pendientes (10 min), Practicar → Repaso inteligente (20 min), un taller (10 min).')}</li>
<li>{tr('Miércoles: un simulacro y «Mis fallos».')}</li>
<li>{tr('Jueves por la mañana: solo flashcards y «Mis fallos». Nada nuevo.')}</li>
</ol>
{/snippet}
</Strategy>
  {/snippet}
</StudyApp>
