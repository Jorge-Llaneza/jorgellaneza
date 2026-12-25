<script>
  import { account } from '#lib/account.js';

  const time = (t) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const signedIn = $derived(account.state !== 'signedout');
  const denied = $derived(account.state === 'denied');
  const progress = $derived(
    account.state === 'syncing' ? 'Syncing…'
    : account.state === 'offline' ? 'Offline: changes go up when the connection is back.'
    : account.state === 'error' ? 'Last sync failed: ' + account.error
    : account.lastSync ? 'Synced at ' + time(account.lastSync) + '.' : '');

  let busy = $state(false);
  let status = $state.raw({ text: '', kind: '' });
  const say = (text, kind = '') => { status = { text, kind }; };

  async function signIn() {
    busy = true;
    say('');
    try {
      await account.signIn();
      if (account.state === 'denied') say('Signed in, but the server refused this account. Nothing left this browser.', 'err');
      else if (account.state === 'ok') say('Signed in. Sign in on your other devices too and the German games, Notes and COM will match.', 'ok');
    } catch (e) {
      if (e?.code === 'auth/popup-closed-by-user' || e?.code === 'auth/cancelled-popup-request') return;
      say(e?.code === 'auth/popup-blocked'
        ? 'The browser blocked the sign-in window. Allow popups for jorgellaneza.es and try again.'
        : 'Could not sign in: ' + (e?.message || 'unknown error') + '.', 'err');
    } finally { busy = false; }
  }
  async function signOut() {
    busy = true;
    const refused = denied;
    await account.signOut();
    busy = false;
    account.prepare();
    say(refused ? 'Signed out. What this browser has stays here.' : 'Signed out. What this browser has stays here; your account keeps its copy.', 'ok');
  }
</script>

{#if account.state !== 'off'}
  <section class={['account', { signedin: signedIn }]} id="account" aria-label="Google account">
    <div>
      {#if !signedIn}
        <p class="lead">Keep your progress on every device</p>
        <p>Sign in with Google and the German games, Notes, COM and CPM pick up where you left off on any phone or computer. Without it, progress stays in this browser only.</p>
      {:else if denied}
        <p class="lead">{account.email || 'This Google account'} can't sync yet</p>
        <p>The account is signed in, but the server refused it, so nothing was copied and your progress stays in this browser.</p>
      {:else}
        <p class="lead">Signed in as {account.email || 'your Google account'}</p>
        <p>The German games, Notes and COM follow you to every device you sign in on. {progress}</p>
      {/if}
    </div>
    <div class="actions">
      {#if signedIn}<button type="button" id="sync-out" class="ghost" disabled={busy} onclick={signOut}>Sign out</button>
      {:else}<button type="button" id="sync-in" disabled={busy} onclick={signIn}>Sign in with Google</button>{/if}
    </div>
    <p class={['status', status.kind]} id="sync-status" role="status">{status.text}</p>
  </section>
{/if}
