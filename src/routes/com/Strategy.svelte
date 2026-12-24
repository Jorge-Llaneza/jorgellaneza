<script>
  import Calculator from '#lib/study/components/Calculator.svelte';

  let { app } = $props();
  const { n, pen } = app.S.settings;
  const fields = {
    n: { label: 'Questions', value: n, min: 5, max: 60 },
    right: { label: 'Right', value: 9, min: 0 },
    wrong: { label: 'Wrong', value: 0, min: 0 },
    pen: { label: 'Penalty', value: pen, step: 0.05, width: 80 },
  };

  function compute(v) {
    const n = v.n || 11, right = v.right || 0, wrong = v.wrong || 0, pen = v.pen || 0;
    const g = Math.max(0, right - wrong * pen) / n * 10, need = Math.ceil(0.8 * n + wrong * pen - 1e-9);
    return {
      grade: app.fmt(g),
      note: `${Math.max(0, n - right - wrong)} blank`,
      good: g >= 8,
      hint: right + wrong > n ? 'Right and wrong answers cannot add up to more than the number of questions.' : `For an 8 with ${wrong} wrong you need ${need} right out of ${n}; with none wrong, ${Math.ceil(0.8 * n - 1e-9)}.`,
    };
  }
</script>

<section class="hero">
<span class="seal" aria-hidden="true">孫子</span>
<h1>Exam strategy</h1>
<blockquote>
<p>“Thus it is that in war the victorious strategist only seeks battle after the victory has been won, whereas he who is destined to defeat first fights and afterwards looks for victory.”</p>
<footer>Sun Tzu, <cite>The Art of War</cite>, IV · trans. Lionel Giles</footer>
</blockquote>
</section>
<div class="card">
<h2 style="margin-top:0">What the midterm looks like</h2>
<p>The official Campus Virtual mock exams have <b>11 questions worth 1 point</b> of two kinds: <b>“Select one”</b> (4 options, one correct) and <b>“Select one or more”</b> (several can be correct). Written exams from previous years asked you to formalize, complete a natural deduction proof, convert to clausal form, refute by resolution and evaluate with an AND/OR tree: Workshops covers all of that.</p>
<p>This year's exact penalty is not known. By default the mock exams here take off <b>0.25 per wrong answer</b> in single-answer questions (like the multiple-choice question in exam 19/20), and multi-answer questions are scored like Moodle: each correct option you tick adds its share, each wrong one subtracts, and the question never goes below 0. You can change this in Mock exam.</p>
</div>
<div class="card">
<h2 style="margin-top:0">Answer or leave blank?</h2>
<p>With +1 / −0.25, answering pays off if your probability of being right <i>p</i> satisfies p − 0.25(1 − p) &gt; 0, that is, <b>p &gt; 20%</b>. With 4 options, a pure guess already gives p = 25%: the expected value is +0.06 per question. If the penalty were −1/3, a pure guess would give 0 and you would want to rule out at least one option before answering.</p>
<p><b>In multi-answer questions</b> tick only the options you are sure of: each right one adds, and a wrong one subtracts as much as a right one adds. Leaving out a correct option only costs you its share.</p>
<p>Your <b>actual calibration</b> (how often you are right when you say “Unsure”) is shown on Home.</p>
</div>
<div class="card">
<h2 style="margin-top:0">Calculator: how much do I need?</h2>
<Calculator {fields} {compute} />
</div>
<div class="card">
<h2 style="margin-top:0">How to tackle each kind of question</h2>
<ul>
<li><b>Formalization:</b> underline only if, unless, necessary, sufficient, but. Write the arrow before looking at the options and then look for yours; be wary of converses.</li>
<li><b>Meta-reasoning</b> (“¬F ∨ G is not valid…”): translate it into “there is an I with…”, note which values it fixes and evaluate each option in that I.</li>
<li><b>Interpretations (AND/OR):</b> kernel table once, then each prefix. In multi-answer questions, evaluate each formula separately.</li>
<li><b>Clausal form / set to refute:</b> do not forget to negate the conclusion. Check whether the Skolem constant should be a function of an earlier ∀.</li>
<li><b>Unification:</b> run the algorithm in order and always compose. Check an option by applying it to both expressions: if they do not become identical, it is false.</li>
<li><b>Composition:</b> σ₁σ₂ applies σ₂ to σ₁; look at the variable they share.</li>
<li><b>Natural deduction with gaps:</b> rebuild the whole proof on scrap paper. The line after each box tells you which rule closed it.</li>
<li>First pass: the sure ones. Second pass: the doubtful ones, with the 20% rule.</li>
</ul>
</div>
<div class="card">
<h2 style="margin-top:0">Why the site works this way</h2>
<ul class="tight">
<li><b>Retrieval practice:</b> answering questions sticks better than rereading.</li>
<li><b>Spaced repetition:</b> each question comes back when you are about to forget it. If you get it right and are sure, it stays away for days; if you get it wrong, it comes back in 10 minutes and again in the same session.</li>
<li><b>Generated exercises:</b> the workshops create new AND/OR trees, mgus, compositions, Skolem forms and clausal forms every time, so you can practise without repeats.</li>
<li><b>Interleaved practice:</b> the review mixes units, like the exam.</li>
<li><b>Immediate feedback:</b> every question explains why, and where the trap is.</li>
</ul>
<h3>Daily routine (45-60 min)</h3>
<ol class="tight">
<li>10 min: due flashcards.</li>
<li>20 min: Practice → Smart review.</li>
<li>15 min: one workshop (for your weakest unit) and one proof with gaps.</li>
<li>The last 3 days: one mock exam a day and only “My mistakes”.</li>
</ol>
</div>
