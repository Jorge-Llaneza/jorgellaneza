<script>
  import Piano from './Piano.svelte';
  import Staff from './Staff.svelte';
  import { nameOfMidi } from './theory.js';
  import { decimal } from '#lib/lang.js';
  import { tr } from './i18n.js';

  let { trainer } = $props();
  const { round, midi, mic } = trainer, s = trainer.settings;

  const status = $derived.by(() => {
    if (s.input === 'mic') return mic.error ? { warn: mic.error } : { text: tr('Asking for the microphone…') };
    if (s.input !== 'midi') return {};
    if (!midi.supported) return { warn: tr('No Web MIDI in this browser. Use the screen piano, or open this page in Chrome or Edge.') };
    if (midi.error) return { warn: tr('MIDI blocked: ') + midi.error };
    if (!midi.ready) return { text: tr('Connecting to MIDI…') };
    return midi.names.length ? { text: 'MIDI: ' + midi.names.join(', ') } : { warn: tr('No MIDI keyboard connected. Plug one in, it will be picked up straight away.') };
  });
</script>

{#snippet cell(label, value, tone = null, extra = null)}
  <div class={['hud-cell', extra]}><span class="hud-label">{label}</span><span class={['hud-val', tone]}>{value}</span></div>
{/snippet}

<section class="screen" data-active="true" aria-label={tr('Practice')}>
  <div class="hud">
    {@render cell({ sprint: tr('Time'), set: tr('Left'), free: tr('Elapsed') }[s.session], round.clock, round.low && 'low')}
    {@render cell(tr('Correct'), round.correct)}
    {@render cell(tr('Streak'), round.streak)}
    {@render cell(tr('Last'), round.last ? decimal((round.last.ms / 1000).toFixed(2), 'en') + 's' : '–', round.last && (round.last.fast ? 'fast' : 'slow'))}
    {@render cell(tr('In play'), round.pool.length, null, 'hud-pool')}
    <button type="button" class="quit" aria-label={tr('End session')} onclick={() => trainer.finish()}>{tr('End')} <kbd>Esc</kbd></button>
  </div>

  <div class="stage">
    <Staff {trainer} {round} />
    <p class={['feedback', round.feedback.tone]} aria-live="polite">{round.feedback.text || '\u00a0'}</p>
    <p class={['toast', { show: round.toasting }]} role="status">{round.toast}</p>
  </div>

  <div class={['input-status', { warn: status.warn }]} aria-live="polite">
    {#if mic.listening}
      <span>{tr('Listening')}</span><span class="meter"><i style:width="{mic.level}%"></i></span><span>{tr('hearing')} <span class="heard">{mic.heard == null ? '–' : nameOfMidi(mic.heard, true, s.names)}</span></span>
    {:else}{status.warn ?? status.text}{/if}
  </div>

  <Piano {trainer} {round} />
  <p class="keys-hint">
    {#if s.input === 'keys'}
      {tr('Type')} {#each 'DRMFSLI' as k}<kbd>{k}</kbd>{/each} {tr('or')} <kbd>1</kbd>&ndash;<kbd>7</kbd> {tr('for Do–Si.')} <kbd>{tr('Shift')}</kbd> {tr('+ key = sharp, hold')} <kbd>{tr('Space')}</kbd> {tr('+ key = flat.')}
    {:else if s.input === 'piano'}{tr('Click the key. Letter keys work too, but ignore the octave.')}{/if}
  </p>
</section>
