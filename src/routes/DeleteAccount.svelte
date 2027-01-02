<script>
  import { untrack } from 'svelte';
  import { account } from '#lib/account.js';
  import Dialog from '#lib/sync/Dialog.svelte';
  import { tr } from './i18n.js';

  // Deleting the account, after proving who one is again. `open` is the page's; `ondone` runs once there is no account.
  let { open = $bindable(false), ondone } = $props();

  /** 'google' or 'password': how this account signs in. Empty until the server has told. */
  let proof = $state('');
  let password = $state(''), clear = $state(false);
  let busy = $state(false), problem = $state('');

  const WRONG = tr('The password is wrong.');
  const PROBLEMS = {
    INVALID_LOGIN_CREDENTIALS: WRONG, INVALID_PASSWORD: WRONG,
    OTHER_ACCOUNT: tr('That is another Google account. Choose the one you are signed in with.'),
    TOO_MANY_ATTEMPTS_TRY_LATER: tr('Too many tries in a row. Wait a few minutes and try again.'),
    'auth/popup-blocked': tr('The browser blocked the Google window. Allow popups and try again.'),
    'auth/popup-closed-by-user': '', 'auth/cancelled-popup-request': ''
  };
  const FAILED = tr('It didn\'t work, and the account is still there. Check the connection and try again.');

  async function run(fn) {
    if (busy) return;
    busy = true;
    problem = '';
    try { await fn(); } catch (e) { problem = PROBLEMS[e?.code] ?? FAILED; }
    busy = false;
  }
  const ask = () => run(async () => { proof = await account.proof(); });
  $effect(() => { if (open) untrack(ask); });

  function submit(e) {
    e.preventDefault();
    run(async () => {
      await account.remove({ password: proof === 'password' ? password : undefined, clear });
      open = false;
      ondone(clear);
    });
  }
  function closed() { proof = ''; password = ''; clear = false; problem = ''; }
</script>

<Dialog bind:open title={tr('Delete my account')} says={problem} onclosed={closed}>
  <p>{tr('The account {a} and the progress it keeps are deleted for good. It can\'t be undone.', { a: account.email })}</p>
  {#if proof}
    <form onsubmit={submit}>
      <label class="tick"><input type="checkbox" bind:checked={clear}> <span>{tr('Also delete from this browser the progress that was in the account')}</span></label>
      {#if proof === 'password'}
        <input type="email" autocomplete="username" value={account.email} hidden readonly>
        <label for="delete-password">{tr('Your password, to check it is you')}</label>
        <input id="delete-password" type="password" autocomplete="current-password" required bind:value={password}>
      {:else}
        <p class="hint">{tr('Google will ask you to sign in again, to check it is you.')}</p>
      {/if}
      <div class="row"><button class="go" disabled={busy}>{busy ? tr('Deleting…') : tr('Delete the account')}</button></div>
    </form>
  {:else if !busy}
    <div class="row"><button class="go" onclick={ask}>{tr('Try again')}</button></div>
  {/if}
</Dialog>

<style>
  .tick.tick { display: flex; align-items: flex-start; gap: 10px; font-weight: 400; }
  .tick.tick input { flex: none; width: 20px; height: 20px; min-height: 0; margin: 2px 0 0; }
</style>
