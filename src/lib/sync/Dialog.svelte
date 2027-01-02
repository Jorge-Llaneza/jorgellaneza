<script>
  import { tr } from './i18n.js';

  // The frame of the account's dialogs (signing in, deleting the account): a title, what each one
  // has inside, what it has to say and the button to close it. `open` is the caller's.
  let { open = $bindable(false), box = $bindable(null), title, says = '', onclosed = () => {}, children } = $props();

  const shown = (node) => {
    // The keys of the app underneath are not for this.
    node.addEventListener('keydown', (e) => e.stopPropagation());
    box = node;
    node.showModal();
    return () => node.close();
  };
  function closed() { open = false; onclosed(); }
</script>

{#if open}
  <dialog class="email-dialog" aria-labelledby="email-title" {@attach shown} onclose={closed}>
    <h2 id="email-title" tabindex="-1">{title}</h2>
    {@render children()}
    <p class="says" role="status">{says}</p>
    <button class="link" onclick={() => (open = false)}>{tr('Cerrar')}</button>
  </dialog>
{/if}

<style>
  /* In the colours of the page it opens on: every one names them the same. */
  .email-dialog { width: min(420px, calc(100vw - 24px)); box-sizing: border-box; margin: auto; padding: 24px; border: 1px solid var(--muted, #666); border-radius: 8px; background: var(--surface, #fff); color: var(--text, #171c2c); font-size: 1rem; text-align: left; }
  .email-dialog::backdrop { background: rgb(0 0 0 / .6); }
  .email-dialog :global(h2) { margin: 0 0 12px; font-size: 1.35rem; line-height: 1.2; color: inherit; outline: none; }
  .email-dialog :global(p) { margin: 0 0 12px; color: inherit; font-size: 1rem; overflow-wrap: anywhere; }
  .email-dialog :global(label) { display: block; margin: 12px 0 4px; font-weight: 600; font-size: .95rem; }
  .email-dialog :global(input) { box-sizing: border-box; width: 100%; max-width: none; min-height: 44px; padding: 8px 10px; border: 1px solid var(--muted, #666); border-radius: 6px; background: var(--bg, #fff); color: inherit; font: inherit; font-size: 16px; }
  .email-dialog :global(p.hint) { margin: 4px 0 0; font-size: .9rem; }
  .email-dialog :global(.row) { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 18px; margin: 18px 0 10px; }
  .email-dialog :global(button) { font: inherit; cursor: pointer; }
  .email-dialog :global(.go) { min-height: 44px; padding: 10px 18px; border: 0; border-radius: 6px; background: var(--text, #171c2c); color: var(--surface, #fff); font-weight: 600; }
  .email-dialog :global(.link) { min-height: 32px; padding: 4px 0; border: 0; background: none; color: inherit; text-decoration: underline; text-underline-offset: 3px; }
  .email-dialog :global(button:disabled) { opacity: .6; cursor: default; }
  .email-dialog :global(:is(button, input):focus-visible) { outline: 2px solid currentColor; outline-offset: 2px; }
  .email-dialog :global(.says) { min-height: 1.5em; font-weight: 600; }
</style>
