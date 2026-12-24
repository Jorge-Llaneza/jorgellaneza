<script>
  import Head from '#lib/components/Head.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import StudyApp from '#lib/study/StudyApp.svelte';
  import { createApp } from './app.js';
  import { ND } from './data-extra.js';
  import NaturalDeduction from './NaturalDeduction.svelte';
  import Strategy from './Strategy.svelte';
  import css from './styles.css?inline';
  import Summaries from './Summaries.svelte';

  const app = createApp();
  const complete = $derived(ND.filter((_, i) => app.S.nd[i]?.best === 1).length);
</script>

<Head
  title="COM · Logic"
  description="Logic midterm of Computability (Uniovi, English group): 306 Campus Virtual style questions with spaced repetition, generators for AND/OR trees, unification, Skolem and clausal form, proofs with gaps and mock exams."
  themeColor="#00676b"
  installable
  fonts="EB+Garamond:wght@500;600;700"
  og={{"title":"COM · Logic","description":"Propositional and predicate logic for the Computability midterm: quizzes, endless generated exercises, natural deduction with gaps and mock exams."}}
/>
<Styles {css} />

<StudyApp {app} badge="⊨" name="COM · Logic" intro="Read a unit, try to answer the “Explain it” questions before opening them, and take its quiz right after.">
  {#snippet title()}
    <h1>Logic midterm</h1>
  {/snippet}
  {#snippet how()}
      <li><b>Learn</b>: a summary of each unit with examples from the exams and their traps.</li>
      <li><b>Practice</b>: sessions of 10 with what is due, new questions and 2 generated exercises. What you get right and are sure of stays away for days; what you get wrong comes back in the same session.</li>
      <li><b>Workshops</b>: endless generated AND/OR trees, unification, composition, Skolem, clausal form and arguments, plus 15 natural deduction proofs to fill in.</li>
      <li><b>Flashcards</b> for definitions, laws and rules.</li>
      <li><b>Mock exam</b>: 11 single- or multi-answer questions, with a timer and penalties.</li>
  {/snippet}
  {#snippet sections()}<Summaries />{/snippet}
  {#snippet strategy()}<Strategy {app} />{/snippet}
  {#snippet labsFirst()}
    <div class="card next"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Natural deduction: fill in the gaps</h2><span class="tag">{complete}/{ND.length} complete</span></div>
      <p class="small muted">The 15 proofs from the slides, the exams and the mock exams, with formulas and justifications to complete. It is the 2.5-point exercise of the written exam and question 11 of the mock exams.</p><button class="btn" onclick={() => app.show('ownLab', 'lab')}>Choose a proof</button></div>
  {/snippet}
  {#snippet ownLab()}<NaturalDeduction {app} />{/snippet}
</StudyApp>
