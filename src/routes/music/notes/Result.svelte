<script>
  import { ERR_LABELS, ERR_TIPS } from './explain.js';

  let { trainer } = $props();
  const r = trainer.result;
  const inPlay = `${r.inPlay} notes in play`, before = r.prev?.toFixed(1);
  const best = !r.record ? (r.prev ? `Best for these settings with ${inPlay}: ${before}` : '')
    : r.prev ? `New best for these settings with ${inPlay}. Previous: ${before}` : `First score for these settings with ${inPlay}.`;
  const misses = r.errTypes.reduce((a, [, n]) => a + n, 0);
</script>

<section class="screen" data-active="true" aria-labelledby="result-title">
  <p class="eyebrow">{r.attempts ? 'Session over' : 'Nothing answered'}</p>
  <h2 class="result-title" id="result-title"><span>{r.npm.toFixed(1)}</span> <small>correct notes per minute</small></h2>
  <p class="result-best">{best}</p>

  <dl class="stats">
    <div><dt>Right first time</dt><dd>{r.correct}/{r.attempts}</dd></div>
    <div><dt>Accuracy</dt><dd>{r.accuracy}%</dd></div>
    <div><dt>Median answer</dt><dd>{r.median}</dd></div>
    <div><dt>Best streak</dt><dd>{r.bestStreak}</dd></div>
  </dl>

  <div class="result-cols">
    <section>
      <h3>Mixed up</h3>
      <p class="err-types">{r.errTypes.map(([t, n]) => `${ERR_LABELS[t]}: ${n}`).join(' · ')}</p>
      <ul class="confusions">
        {#each r.confusions as [text, n]}<li>{text}{n > 1 ? ` ×${n}` : ''}</li>{:else}<li class="empty">No mix-ups. Try the whole range or sharps and flats.</li>{/each}
      </ul>
      <p class="tip">{misses >= 2 ? ERR_TIPS[r.errTypes[0][0]] : ''}</p>
    </section>
    <section>
      <h3>Slowest notes this session</h3>
      <ul class="slow">
        {#each r.slowest as { text, miss }}<li>{text}{#if miss}<b>{'  '}{miss} missed</b>{/if}</li>{:else}<li class="empty">Not enough answers yet.</li>{/each}
      </ul>
    </section>
  </div>

  <p class="unlocked">{r.unlocked.length ? 'Unlocked this session: ' + r.unlocked.join(', ') : ''}</p>

  <div class="result-actions">
    <button type="button" class="start" onclick={() => trainer.play()} {@attach (el) => el.focus()}>Again <kbd>Enter</kbd></button>
    <button type="button" class="link-btn" onclick={() => trainer.toMenu()}>Settings <kbd>Esc</kbd></button>
  </div>
</section>
