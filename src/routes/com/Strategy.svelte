<script>
  import Calculator from '#lib/study/components/Calculator.svelte';
  import { tr } from './i18n.js';

  let { app } = $props();
  const { n, pen } = app.S.settings;
  const fields = {
    n: { label: tr('Questions'), value: n, min: 5, max: 60 },
    right: { label: tr('Right'), value: 9, min: 0 },
    wrong: { label: tr('Wrong'), value: 0, min: 0 },
    pen: { label: tr('Penalty'), value: pen, step: 0.05, width: 80 },
  };

  function compute(v) {
    const n = v.n || 11, right = v.right || 0, wrong = v.wrong || 0, pen = v.pen || 0;
    const g = Math.max(0, right - wrong * pen) / n * 10, need = Math.ceil(0.8 * n + wrong * pen - 1e-9);
    return {
      grade: app.fmt(g),
      note: tr('{a} blank', { a: Math.max(0, n - right - wrong) }),
      good: g >= 8,
      hint: right + wrong > n ? tr('Right and wrong answers cannot add up to more than the number of questions.') : tr('For an 8 with {wrong} wrong you need {need} right out of {n}; with none wrong, {a}.', { wrong, need, n, a: Math.ceil(0.8 * n - 1e-9) }),
    };
  }
</script>

<section class="hero">
<span class="seal" aria-hidden="true">孫子</span>
<h1>{tr('Exam strategy')}</h1>
<blockquote>
<p>{tr('“Thus it is that in war the victorious strategist only seeks battle after the victory has been won, whereas he who is destined to defeat first fights and afterwards looks for victory.”')}</p>
<footer>{tr('Sun Tzu,')} <cite>{tr('The Art of War')}</cite>{tr(', IV · trans. Lionel Giles')}</footer>
</blockquote>
</section>
<div class="card">
<h2 style="margin-top:0">{tr('What the midterm looks like')}</h2>
<p>{tr('The official Campus Virtual mock exams have')} <b>{tr('11 questions worth 1 point')}</b> {tr('of two kinds:')} <b>“Select one”</b> {tr('(4 options, one correct) and')} <b>“Select one or more”</b> {tr('(several can be correct). Written exams from previous years asked you to formalize, complete a natural deduction proof, convert to clausal form, refute by resolution and evaluate with an AND/OR tree: Workshops covers all of that.')}</p>
<p>{tr('This year\'s exact penalty is not known. By default the mock exams here take off')} <b>{tr('0.25 per wrong answer')}</b> {tr('in single-answer questions (like the multiple-choice question in exam 19/20), and multi-answer questions are scored like Moodle: each correct option you tick adds its share, each wrong one subtracts, and the question never goes below 0. You can change this in Mock exam.')}</p>
</div>
<div class="card">
<h2 style="margin-top:0">{tr('Answer or leave blank?')}</h2>
<p>{tr('With +1 / −0.25, answering pays off if your probability of being right')} <i>{tr('p')}</i> {tr('satisfies p − 0.25(1 − p) > 0, that is,')} <b>{tr('p > 20%')}</b>{tr('. With 4 options, a pure guess already gives p = 25%: the expected value is +0.06 per question. If the penalty were −1/3, a pure guess would give 0 and you would want to rule out at least one option before answering.')}</p>
<p><b>{tr('In multi-answer questions')}</b> {tr('tick only the options you are sure of: each right one adds, and a wrong one subtracts as much as a right one adds. Leaving out a correct option only costs you its share.')}</p>
<p>{tr('Your')} <b>{tr('actual calibration')}</b> {tr('(how often you are right when you say “Unsure”) is shown on Home.')}</p>
</div>
<div class="card">
<h2 style="margin-top:0">{tr('Calculator: how much do I need?')}</h2>
<Calculator {fields} {compute} />
</div>
<div class="card">
<h2 style="margin-top:0">{tr('How to tackle each kind of question')}</h2>
<ul>
<li><b>{tr('Formalization:')}</b> {tr('underline only if, unless, necessary, sufficient, but. Write the arrow before looking at the options and then look for yours; be wary of converses.')}</li>
<li><b>{tr('Meta-reasoning')}</b> {tr('(“¬F ∨ G is not valid…”): translate it into “there is an I with…”, note which values it fixes and evaluate each option in that I.')}</li>
<li><b>{tr('Interpretations (AND/OR):')}</b> {tr('kernel table once, then each prefix. In multi-answer questions, evaluate each formula separately.')}</li>
<li><b>{tr('Clausal form / set to refute:')}</b> {tr('do not forget to negate the conclusion. Check whether the Skolem constant should be a function of an earlier ∀.')}</li>
<li><b>{tr('Unification:')}</b> {tr('run the algorithm in order and always compose. Check an option by applying it to both expressions: if they do not become identical, it is false.')}</li>
<li><b>{tr('Composition:')}</b> {tr('σ₁σ₂ applies σ₂ to σ₁; look at the variable they share.')}</li>
<li><b>{tr('Natural deduction with gaps:')}</b> {tr('rebuild the whole proof on scrap paper. The line after each box tells you which rule closed it.')}</li>
<li>{tr('First pass: the sure ones. Second pass: the doubtful ones, with the 20% rule.')}</li>
</ul>
</div>
<div class="card">
<h2 style="margin-top:0">{tr('Why the site works this way')}</h2>
<ul class="tight">
<li><b>{tr('Retrieval practice:')}</b> {tr('answering questions sticks better than rereading.')}</li>
<li><b>{tr('Spaced repetition:')}</b> {tr('each question comes back when you are about to forget it. If you get it right and are sure, it stays away for days; if you get it wrong, it comes back in 10 minutes and again in the same session.')}</li>
<li><b>{tr('Generated exercises:')}</b> {tr('the workshops create new AND/OR trees, mgus, compositions, Skolem forms and clausal forms every time, so you can practise without repeats.')}</li>
<li><b>{tr('Interleaved practice:')}</b> {tr('the review mixes units, like the exam.')}</li>
<li><b>{tr('Immediate feedback:')}</b> {tr('every question explains why, and where the trap is.')}</li>
</ul>
<h3>{tr('Daily routine (45-60 min)')}</h3>
<ol class="tight">
<li>{tr('10 min: due flashcards.')}</li>
<li>{tr('20 min: Practice → Smart review.')}</li>
<li>{tr('15 min: one workshop (for your weakest unit) and one proof with gaps.')}</li>
<li>{tr('The last 3 days: one mock exam a day and only “My mistakes”.')}</li>
</ol>
</div>
