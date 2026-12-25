<script>
  import Keypad from '#lib/dni/Keypad.svelte';
  import { median } from '#lib/math.js';
  import { shortTime } from './game.svelte.js';
  import { tr } from './i18n.js';

  let { game } = $props();
  const { round } = $derived(game);
  const { result, last } = $derived(round);
  const wholeDni = $derived(round.src === 'dni');
</script>

<section class={['screen', wholeDni && 'is-dni']} id="screen-play" data-active="true" aria-label={tr('Partida')}>
  <header class="play-top">
    <span class="play-mode">{round.title}</span>
    <span class="play-progress">{round.progress.label}</span>
  </header>
  <div class="bar" aria-hidden="true"><div class="bar-fill" style:width="{round.progress.pct}%"></div></div>

  <div class="prompt" aria-live="polite">
    <span class="prompt-label">{wholeDni ? 'DNI' : tr('resto')}</span>
    <div class="prompt-row">
      <span class="prompt-num">{round.number}</span>
      <span class="prompt-sep">{wholeDni ? '-' : '→'}</span>
      <span class={['slot', result && (result.ok ? 'ok' : 'bad')]}>{result ? result.right : '?'}</span>
    </div>
    <p class={['feedback', last && (last.ok ? 'ok' : 'bad')]}>{#if !last}&nbsp;{:else if last.ok}{shortTime(last.ms)}{:else}{tr('Era la {right}, no la {letter}{a}', { right: last.right, letter: last.letter, a: wholeDni ? tr(' (resto {r})', { r: last.r }) : '' })}{/if}</p>
  </div>

  <p class="live">
    <span>{tr('último')} <b>{shortTime(last?.ms)}</b></span>
    <span>{tr('mediana')} <b>{shortTime(median(round.right.map((a) => a.ms), null))}</b></span>
    <span>{tr('fallos')} <b>{round.answers.length - round.right.length}</b></span>
  </p>

  <Keypad onpick={(l) => round.answer(l)} marks={result ? { [result.letter]: result.ok ? 'ok' : 'bad' } : {}} />

  <p class="hint">{tr('Con teclado físico vas más rápido.')} <kbd>Esc</kbd> {tr('para salir.')}</p>
</section>
