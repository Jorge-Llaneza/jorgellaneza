<script>
  import { lang } from '#lib/lang.js';
  import Head from '#lib/components/Head.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import SummariesEn from '#lib/study/cpm/Topics1to5.en.svelte';
  import Cards from '#lib/study/components/Cards.svelte';
  import CardsHome from '#lib/study/components/CardsHome.svelte';
  import ExamRun from '#lib/study/components/ExamRun.svelte';
  import Frame from '#lib/study/components/Frame.svelte';
  import Learn from '#lib/study/components/Learn.svelte';
  import { Goal8, T } from './app.svelte.js';
  import ExamEnd from './ExamEnd.svelte';
  import ExamSetup from './ExamSetup.svelte';
  import Home from './Home.svelte';
  import Practice from './Practice.svelte';
  import { LET } from './problems.js';
  import Problems from './Problems.svelte';
  import QuestionText from './QuestionText.svelte';
  import Session from './Session.svelte';
  import SessionEnd from './SessionEnd.svelte';
  import Strategy from './Strategy.svelte';
  import css from './styles.css?inline';
  import Summaries from './Summaries.svelte';
  import { tr } from './i18n.js';

  const app = new Goal8();
</script>

<Head
  title={tr('CPM · Objetivo 8')}
  description={tr('Teoría de Comunicación Persona-Máquina (Uniovi) para el parcial: resúmenes por tema, test con repetición espaciada y +4/−1, cálculos de Fitts, Hick y GOMS, y simulacros cronometrados.')}
  themeColor="#3b5bdb"
  installable
  og={{"title":tr('CPM · Objetivo 8'),"description":tr('Swing, usabilidad, DCU, eventos y modelado de usuario: test con repetición espaciada, cálculos y simulacros con +4/−1.')}}
/>
<Styles {css} />

{#snippet home()}<Home {app} />{/snippet}
{#snippet learn()}
  <Learn {app} title={tr('Aprender')} intro={tr('Lee <b>un tema</b>, intenta responder las preguntas de “Autoexplícate” <b>antes</b> de abrirlas y, justo después, haz el test de ese tema. Recuperar de memoria es lo que fija el contenido; releer no.')}>
    {#snippet sections()}{#if lang === 'en'}<SummariesEn quiz="Take the quiz →" login="it is in the Calculations tab" />{:else}<Summaries />{/if}{/snippet}
  </Learn>
{/snippet}
{#snippet practice()}<Practice {app} />{/snippet}
{#snippet session()}<Session {app} />{/snippet}
{#snippet sessionEnd()}<SessionEnd {app} />{/snippet}
{#snippet flash()}
  <CardsHome {app} texts={T} boxes={5} count={(due, fresh, total) => tr('<b>{due}</b> para repasar · <b>{fresh}</b> nuevas · {total} en total', { due, fresh, total })}
    intro={tr('Intenta responder <b>en voz alta o por escrito</b> antes de girar la tarjeta. Después puntúa con honestidad: el sistema Leitner te volverá a mostrar antes lo que te cuesta.')} />
{/snippet}
{#snippet cards()}<Cards {app} texts={T} />{/snippet}
{#snippet problems()}<Problems {app} />{/snippet}
{#snippet exam()}<ExamSetup {app} />{/snippet}
{#snippet examRun()}
  <ExamRun {app} texts={T} letters={LET}>
    {#snippet question(q)}<QuestionText {q} />{/snippet}
    {#snippet timer(time)}⏱ <span>{time}</span>{/snippet}
  </ExamRun>
{/snippet}
{#snippet examEnd()}<ExamEnd {app} />{/snippet}
{#snippet strategy()}<Strategy {app} />{/snippet}

<Frame {app} {T} badge="CPM" name={tr('Objetivo: 8+')} streak={(n) => `🔥 ${n}`} pages={{ home, learn, practice, session, sessionEnd, flash, cards, problems, exam, examRun, examEnd, strategy }} />
