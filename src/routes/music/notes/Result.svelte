<script>
  import { ERR_LABELS, ERR_TIPS } from './explain.js';
  import { decimal } from '#lib/lang.js';
  import { tr } from './i18n.js';

  let { trainer } = $props();
  const r = trainer.result;
  const inPlay = tr('{inPlay} notes in play', { inPlay: r.inPlay }), before = r.prev && decimal(r.prev.toFixed(1), 'en');
  const best = !r.record ? (r.prev ? tr('Best for these settings with {inPlay}: {before}', { inPlay, before }) : '')
    : r.prev ? tr('New best for these settings with {inPlay}. Previous: {before}', { inPlay, before }) : tr('First score for these settings with {inPlay}.', { inPlay });
  const misses = r.errTypes.reduce((a, [, n]) => a + n, 0);
</script>

<section class="screen" data-active="true" aria-labelledby="result-title">
  <p class="eyebrow">{r.attempts ? tr('Session over') : tr('Nothing answered')}</p>
  <h2 class="result-title" id="result-title"><span>{decimal(r.npm.toFixed(1), 'en')}</span> <small>{tr('correct notes per minute')}</small></h2>
  <p class="result-best">{best}</p>

  <dl class="stats">
    <div><dt>{tr('Right first time')}</dt><dd>{r.correct}/{r.attempts}</dd></div>
    <div><dt>{tr('Accuracy')}</dt><dd>{r.accuracy}%</dd></div>
    <div><dt>{tr('Median answer')}</dt><dd>{r.median}</dd></div>
    <div><dt>{tr('Best streak')}</dt><dd>{r.bestStreak}</dd></div>
  </dl>

  <div class="result-cols">
    <section>
      <h3>{tr('Mixed up')}</h3>
      <p class="err-types">{r.errTypes.map(([t, n]) => `${ERR_LABELS[t]}: ${n}`).join(' · ')}</p>
      <ul class="confusions">
        {#each r.confusions as [text, n]}<li>{text}{n > 1 ? ` ×${n}` : ''}</li>{:else}<li class="empty">{tr('No mix-ups. Try the whole range or sharps and flats.')}</li>{/each}
      </ul>
      <p class="tip">{misses >= 2 ? ERR_TIPS[r.errTypes[0][0]] : ''}</p>
    </section>
    <section>
      <h3>{tr('Slowest notes this session')}</h3>
      <ul class="slow">
        {#each r.slowest as { text, miss }}<li>{text}{#if miss}<b>{tr('{a}{miss} missed', { a: '  ', miss })}</b>{/if}</li>{:else}<li class="empty">{tr('Not enough answers yet.')}</li>{/each}
      </ul>
    </section>
  </div>

  <p class="unlocked">{r.unlocked.length ? tr('Unlocked this session: ') + r.unlocked.join(', ') : ''}</p>

  <div class="result-actions">
    <button type="button" class="start" onclick={() => trainer.play()} {@attach (el) => el.focus()}>{tr('Again')} <kbd>Enter</kbd></button>
    <button type="button" class="link-btn" onclick={() => trainer.toMenu()}>{tr('Settings')} <kbd>Esc</kbd></button>
  </div>
</section>
