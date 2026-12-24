<script>
  import { LETTERS } from './dni.js';

  /** On-screen keyboard with the 23 letters. `marks`: { letter: 'ok' | 'bad' }. */
  let { onpick, marks = {}, disabled = false } = $props();
  const KEYS = [...LETTERS].sort();
</script>

<div class="keys" aria-label="Letras del DNI">
  <!-- pointerdown fires earlier than click, which matters when you're timing reactions; click is left for the keyboard. -->
  {#each KEYS as l}<button type="button" class={['key', marks[l]]} {disabled}
      onpointerdown={(e) => { e.preventDefault(); onpick(l); }} onclick={(e) => { if (e.detail === 0) onpick(l); }}>{l}</button>{/each}
</div>
