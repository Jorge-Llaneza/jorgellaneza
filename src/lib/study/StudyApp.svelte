<script>
  import AllDone from './components/AllDone.svelte';
  import Cards from './components/Cards.svelte';
  import CardsHome from './components/CardsHome.svelte';
  import ExamEnd from './components/ExamEnd.svelte';
  import ExamRun from './components/ExamRun.svelte';
  import ExamSetup from './components/ExamSetup.svelte';
  import Frame from './components/Frame.svelte';
  import Home from './components/Home.svelte';
  import LabExercise from './components/LabExercise.svelte';
  import Labs from './components/Labs.svelte';
  import Learn from './components/Learn.svelte';
  import Practice from './components/Practice.svelte';
  import QuestionText from './components/QuestionText.svelte';
  import Session from './components/Session.svelte';
  import SessionEnd from './components/SessionEnd.svelte';
  import SyncBar from './components/SyncBar.svelte';

  /**
   * Una app de estudio entera (com, cpm2, cpmfinal). `app`: un Study. Snippets de cada una: `title` y `how` (portada),
   * `sections` (resúmenes, con `intro` delante), `strategy`, y si tiene un taller propio `labsFirst` y `ownLab`.
   */
  let { app, badge, name, noscript, title, how, intro, sections, strategy, labsFirst, ownLab } = $props();
  const { T } = $derived(app);
</script>

{#snippet home()}<Home {app} {title} {how} />{/snippet}
{#snippet learn()}<Learn {app} title={T.nav.learn} {intro} {sections} />{/snippet}
{#snippet practice()}<Practice {app} />{/snippet}
{#snippet allDone()}<AllDone {app} />{/snippet}
{#snippet session()}<Session {app} />{/snippet}
{#snippet sessionEnd()}<SessionEnd {app} />{/snippet}
{#snippet lab()}<Labs {app} first={labsFirst} />{/snippet}
{#snippet labExercise()}<LabExercise {app} />{/snippet}
{#snippet flash()}<CardsHome {app} intro={T.cardsIntro} count={T.cardsCount} texts={T} boxes={6} />{/snippet}
{#snippet cards()}<Cards {app} texts={T} backClass={app.spec.cardBackClass} />{/snippet}
{#snippet exam()}<ExamSetup {app} />{/snippet}
{#snippet examRun()}
  <ExamRun {app} texts={T} letters={T.letters}>
    {#snippet question(q)}<QuestionText {app} {q} />{/snippet}
    {#snippet timer(time)}<span>{time}</span> {T.left}{/snippet}
  </ExamRun>
{/snippet}
{#snippet examEnd()}<ExamEnd {app} />{/snippet}

<Frame {app} {T} {badge} {name} {noscript} streak={T.streak} pages={{ home, learn, practice, allDone, session, sessionEnd, lab, labExercise, ownLab, flash, cards, exam, examRun, examEnd, strategy }}>
  {#snippet bar()}<SyncBar {app} />{/snippet}
</Frame>
