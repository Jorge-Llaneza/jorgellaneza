<script>
  import Keypad from '#lib/dni/Keypad.svelte';
  import { seconds } from './game.svelte.js';

  let { game } = $props();
  const { dni } = $derived(game);
  const { phase, result } = $derived(dni);
  // Digits on view: the group being read, none, or all in the solution.
  const [from, to] = $derived(phase === 'solution' ? [0, 8] : phase === 'blind' || game.settings.ears ? [0, 0] : dni.groups[dni.i]);
  const answered = $derived(phase === 'solution' ? game.count : game.count - 1);
  const marks = $derived(result?.letter ? { [dni.letter]: 'ok', [result.letter]: result.ok ? 'ok' : 'bad' } : {});
  const status = $derived(phase === 'solution' ? `${dni.str} mod 23 = ${dni.r}` : phase === 'blind' ? 'Todo oculto. ¿Qué letra le toca?' : dni.last ? 'Último trozo. Ya puedes teclear la letra.' : 'Escucha y retén.');
  const next = $derived(phase === 'solution' ? 'Siguiente DNI' : phase === 'blind' ? 'Ver la solución sin responder' : dni.last ? 'Ocultar y calcular' : 'Siguiente trozo');
</script>

<section class="screen" data-active="true" aria-label="Partida">
  <header class="play-top">
    <span>DNI nº {game.count}</span>
    <span>{#if answered}{game.ok} de {answered} bien{/if}</span>
  </header>

  <div class={['card', phase === 'blind' && 'is-blind']}>
    <span class="card-label">DNI</span>
    <div class="card-row">
      <span class="digits" aria-live="off" aria-label={phase === 'solution' ? dni.str : 'cifras ocultas'}>{#each dni.str as d, k}{#if k >= from && k < to}{d}{:else}<span class="h">?</span>{/if}{/each}</span>
      <span class="dash">-</span>
      <span class={['slot', result && (result.letter == null ? 'skip' : result.ok ? 'ok' : 'bad')]}>{result ? dni.letter : '?'}</span>
    </div>
    <p class="phase" aria-live="polite">{status}</p>
  </div>

  {#if result}
  <div class="result">
    <p class="result-time">{seconds(result.ms)}</p>
    <p class="result-line">{#if result.letter == null}<span class="bad">Sin responder.</span> Le tocaba la {dni.letter}.{:else if result.ok}<span class="ok">Correcto.</span>{#if result.best}{' '}<span class="pb">Tu mejor tiempo.</span>{/if}{:else}<span class="bad">Pusiste la {result.letter}.</span> Era la {dni.letter}.{/if}</p>
  </div>
  {/if}

  <button class="btn btn-next" type="button" onclick={(e) => { e.currentTarget.blur(); game.advance(); }}>{next}</button>

  <Keypad onpick={(l) => game.answer(l)} {marks} disabled={!dni.answerable} />

  <p class="hint"><kbd>Enter</kbd> avanzar · <kbd>Espacio</kbd> repetir voz · <kbd>Esc</kbd> salir</p>
</section>
