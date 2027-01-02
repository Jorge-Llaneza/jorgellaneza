<script>
  import { account } from '#lib/account.js';
  import { localeOf } from '#lib/lang.js';
  import DockIcon from './DockIcon.svelte';
  import { tr } from './i18n.js';

  const time = (t) => new Date(t).toLocaleTimeString(localeOf('en'), { hour: '2-digit', minute: '2-digit' });
  const signedIn = $derived(account.state !== 'signedout');
  const denied = $derived(account.state === 'denied');
  const progress = $derived(
    account.state === 'syncing' ? tr('Syncing…')
    : account.state === 'offline' ? tr('Offline: changes go up when the connection is back.')
    : account.state === 'error' ? tr('Last sync failed: ') + account.error
    : account.lastSync ? tr('Synced at ') + time(account.lastSync) + '.' : '');

  /** `onemail` and `ondelete`: open their dialogs, which the page keeps out of the row of buttons. */
  let { onemail, ondelete } = $props();
  let busy = $state(false);
  let status = $state.raw({ text: '', kind: '' });
  const say = (text, kind = '') => { status = { text, kind }; };

  async function signIn() {
    busy = true;
    say('');
    try {
      await account.signIn();
      if (account.state === 'denied') say(tr('Signed in, but the server refused this account. Nothing left this browser.'), 'err');
      else if (account.state === 'ok') say(tr('Signed in. Sign in on your other devices too and the German games, Notes and the exam apps will match.'), 'ok');
    } catch (e) {
      if (e?.code === 'auth/popup-closed-by-user' || e?.code === 'auth/cancelled-popup-request') return;
      say(e?.code === 'auth/popup-blocked'
        ? tr('The browser blocked the sign-in window. Allow popups for jorgellaneza.es and try again.')
        : tr('Could not sign in: ') + (e?.message || tr('unknown error')) + '.', 'err');
    } finally { busy = false; }
  }
  /** `clear`: what the account keeps goes from this browser too. */
  async function signOut(clear = false) {
    busy = true;
    const refused = denied;
    try { await account.signOut({ clear }); } catch (e) {
      say(tr('Not everything is in your account yet, so nothing was deleted and you are still signed in. Check the connection and try again.'), 'err');
      return;
    } finally { busy = false; }
    account.prepare();
    if (clear) { say(tr('Signed out. What your account keeps is no longer in this browser.'), 'ok'); return; }
    say(refused ? tr('Signed out. What this browser has stays here.') : tr('Signed out. What this browser has stays here; your account keeps its copy.'), 'ok');
  }
  /** The page calls it once the account is no more. */
  export function deleted(cleared) {
    account.prepare();
    say(cleared ? tr('Account deleted, and its progress is no longer in this browser.') : tr('Account deleted. What this browser has stays here.'), 'ok');
  }
</script>

{#if account.state !== 'off'}
  <section class={['account', { signedin: signedIn }]} id="account" aria-label={tr('Account')}>
    <div>
      {#if !signedIn}
        <p class="lead">{tr('Keep your progress on every device')}</p>
        <p>{tr('Sign in and the German games, Notes and the exam apps pick up where you left off on any phone or computer. Without it, progress stays in this browser only.')} <button type="button" class="by-email" onclick={onemail}>{tr('Use email and password')}</button></p>
      {:else if denied}
        <p class="lead">{tr('{a} can\'t sync yet', { a: account.email || tr('This account') })}</p>
        <p>{tr('The account is signed in, but the server refused it, so nothing was copied and your progress stays in this browser.')}</p>
      {:else}
        <p class="lead">{tr('Signed in as {a}', { a: account.email || tr('your account') })}</p>
        <p>{tr('The German games, Notes and the exam apps follow you to every device you sign in on. {progress}', { progress })}</p>
        <p>{tr('On a shared computer:')} <button type="button" class="by-email" id="sync-clear" disabled={busy} onclick={() => signOut(true)}>{tr('Sign out and delete it from here')}</button> · <button type="button" class="by-email" disabled={busy} onclick={ondelete}>{tr('Delete my account')}</button></p>
      {/if}
    </div>
    <div class="actions">
      {#if signedIn}<button type="button" id="sync-out" disabled={busy} onclick={() => signOut()}><DockIcon name="out" /><span>{tr('Sign out')}</span></button>
      {:else}<button type="button" id="sync-in" class="gsi" disabled={busy} onclick={signIn}><DockIcon name="google" /><span>{tr('Sign in with Google')}</span></button>{/if}
    </div>
    <p class={['status', status.kind]} id="sync-status" role="status">{status.text}</p>
  </section>
{/if}
