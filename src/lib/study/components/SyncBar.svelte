<script>
  import { account } from '#lib/account.js';
  import EmailDialog from '#lib/sync/EmailDialog.svelte';
  import { esc } from '#lib/html.js';
  import { DAY } from '../base.svelte.js';

  /**
   * Aviso de inicio de sesión: el progreso solo llega a otros dispositivos con la sesión iniciada (kv.js
   * sincroniza la clave de esta app). Se puede ocultar una semana.
   */
  let { app } = $props();
  const { T, S } = $derived(app);
  let notice = $state(''), problem = $state(''), waiting = $state(false), byEmail = $state(false);
  const asking = $derived(app.ready && account.state === 'signedout' && Date.now() >= (S.syncHide || 0));

  async function signIn() {
    waiting = true;
    try {
      await account.signIn();
      problem = '';
      notice = account.state === 'denied' ? T.syncDenied : T.signedIn(esc(account.email || T.yourAccount));
      setTimeout(() => { notice = ''; }, 8000);
    } catch (err) {
      const code = err?.code || '';
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        problem = code === 'auth/popup-blocked' ? T.popupBlocked : `${T.signInFailed} ${err?.message || T.unknownError}.`;
      }
    }
    waiting = false;
  }
</script>

{#if notice}
  <div class="syncbar ok" role="region" aria-label={T.syncRegion}><div class="in"><p>{@html notice}</p><button class="x" aria-label={T.close} onclick={() => { notice = ''; }}>×</button></div></div>
{:else if asking}
  <div class="syncbar" role="region" aria-label={T.syncRegion}><div class="in"><p>{#if problem}<b>{problem}</b>{:else}{@html T.syncBar}{/if}</p><button class="btn sm" disabled={waiting} onclick={signIn}>{T.signIn}</button><button class="btn ghost sm" onclick={() => { byEmail = true; }}>{T.signInEmail}</button><button class="x" title={T.hideWeek} aria-label={T.hideWeek} onclick={() => { S.syncHide = Date.now() + 7 * DAY; app.save(); }}>×</button></div></div>
{/if}
<EmailDialog bind:open={byEmail} />
