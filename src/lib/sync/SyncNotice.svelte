<script>
  import { account } from '#lib/account.js';
  import { onReady } from '#lib/ready.js';
  import EmailDialog from './EmailDialog.svelte';
  import { tr } from './i18n.js';

  // At the foot of a menu: what can be lost while nobody is signed in, and the way to sign in. It can't be
  // dismissed. Once signed in, a line says where the progress goes. Only for pages that sync (kv.js).
  let ready = $state(false), waiting = $state(false), byEmail = $state(false), problem = $state('');
  onReady(() => { ready = true; });

  const SAYS = {
    denied: tr('El servidor ha rechazado esta cuenta: tu progreso sigue solo en este navegador.'),
    offline: tr('Sin conexión. Lo nuevo se sincronizará cuando vuelva.'),
    error: tr('La última sincronización ha fallado. Lo nuevo está en este navegador y se volverá a intentar.')
  };

  async function signIn() {
    waiting = true;
    problem = '';
    try { await account.signIn(); } catch (e) {
      if (e?.code === 'auth/popup-blocked') problem = tr('El navegador ha bloqueado la ventana de Google. Permite las ventanas emergentes y vuelve a intentarlo.');
      else if (e?.code !== 'auth/popup-closed-by-user' && e?.code !== 'auth/cancelled-popup-request') problem = tr('No se ha podido iniciar sesión. Inténtalo otra vez.');
    }
    waiting = false;
  }
</script>

{#if ready && account.state === 'signedout'}
  <section class="sync-notice" aria-labelledby="sync-notice">
    <h2 id="sync-notice">{tr('Podrías perder tu progreso')}</h2>
    <p>{tr('Ahora solo se guarda en este navegador. Si borras sus datos o cambias de móvil u ordenador, lo que lleves hecho en los exámenes no estará. Con una cuenta se guarda también fuera.')}</p>
    <!-- Loaded on the way to the click: a popup that has to wait for its code may be blocked. -->
    <button disabled={waiting} onclick={signIn} onpointerenter={account.prepare} onfocus={account.prepare}>{tr('Iniciar sesión con Google')}</button>
    <button class="email" onclick={() => (byEmail = true)}>{tr('Usar correo y contraseña')}</button>
    <p class="problem" role="status">{problem}</p>
  </section>
{:else if ready && account.state !== 'off'}
  <p class="synced" role="status">{SAYS[account.state] ?? tr('Tu progreso se sincroniza con {a}.', { a: account.email || tr('tu cuenta') })}</p>
{/if}
<EmailDialog bind:open={byEmail} />

<style>
  /* The same on every page, light or dark: it has to stand out from all of them. */
  .sync-notice { margin: 32px 0 0; padding: 20px; border: 0; border-radius: 6px; background: #ffc53d; color: #241a00; }
  .sync-notice h2 { margin: 0 0 6px; font-size: 1.35rem; line-height: 1.2; color: inherit; }
  .sync-notice p { margin: 0; max-width: 60ch; font-size: 1rem; color: inherit; }
  .sync-notice button { margin: 14px 0 0; padding: 11px 18px; min-height: 44px; border: 0; border-radius: 6px; background: #241a00; color: #fff; font: inherit; font-weight: 600; cursor: pointer; }
  .sync-notice button { margin-right: 8px; }
  .sync-notice button.email { background: none; box-shadow: inset 0 0 0 2px #241a00; color: inherit; }
  .sync-notice button:disabled { opacity: .6; cursor: default; }
  .sync-notice button:focus-visible { outline: 3px solid #241a00; outline-offset: 3px; }
  .sync-notice .problem:not(:empty) { margin-top: 12px; font-weight: 600; }
  .synced { margin: 32px 0 0; font-size: .92rem; color: var(--muted); }
</style>
