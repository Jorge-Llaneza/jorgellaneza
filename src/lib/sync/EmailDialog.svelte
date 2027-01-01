<script>
  import { tick } from 'svelte';
  import { account } from '#lib/account.js';
  import { tr } from './i18n.js';

  // Signing in with an email and a password: getting in, a new account, its verification and a forgotten
  // password. `open` is the caller's. Nothing syncs until the address is verified: the Firestore rules ask for it.
  let { open = $bindable(false) } = $props();

  /** 'in', 'new', 'forgot', 'sent' (the email to change the password) or 'verify'. */
  let step = $state('in');
  let email = $state(''), password = $state('');
  let busy = $state(false), problem = $state(''), notice = $state('');
  /** An account whose address is not verified yet: { check, resend }. */
  let pending = null;

  const TITLES = {
    in: tr('Entrar con correo'), new: tr('Crear una cuenta'), forgot: tr('Cambiar la contraseña'),
    sent: tr('Mira tu correo'), verify: tr('Verifica tu correo')
  };
  const WRONG = tr('El correo o la contraseña no coinciden. Si creaste la cuenta con Google, entra con ese botón.');
  const PROBLEMS = {
    INVALID_LOGIN_CREDENTIALS: WRONG, INVALID_PASSWORD: WRONG, EMAIL_NOT_FOUND: WRONG,
    EMAIL_EXISTS: tr('Ya hay una cuenta con ese correo. Entra con ella o con Google.'),
    INVALID_EMAIL: tr('Ese correo no es válido.'),
    WEAK_PASSWORD: tr('Esa contraseña es demasiado fácil de adivinar. Prueba con una más larga.'),
    PASSWORD_DOES_NOT_MEET_REQUIREMENTS: tr('Esa contraseña es demasiado fácil de adivinar. Prueba con una más larga.'),
    USER_DISABLED: tr('Esta cuenta está desactivada.'),
    TOO_MANY_ATTEMPTS_TRY_LATER: tr('Demasiados intentos seguidos. Espera unos minutos y prueba otra vez.')
  };

  let box = null;
  /** Another step. What was pressed goes away with the last one: the focus moves to what comes next. */
  async function go(to) {
    step = to;
    problem = '';
    notice = '';
    await tick();
    if (!box?.open) return;
    const fields = [...box.querySelectorAll('input')];
    (fields.find((f) => !f.value) ?? box.querySelector(fields.length ? '.go' : 'h2')).focus();
  }

  /** Runs what a button asks for, one thing at a time, and tells what went wrong. */
  async function run(fn) {
    if (busy) return;
    busy = true;
    problem = '';
    notice = '';
    try { await fn(); } catch (e) {
      problem = PROBLEMS[e?.code] ?? (navigator.onLine === false ? tr('No hay conexión.') : tr('No se ha podido. Inténtalo otra vez dentro de un rato.'));
    }
    busy = false;
  }

  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      if (step === 'forgot') {
        await account.resetPassword(email.trim());
        password = ''; // the old one
        go('sent');
        return;
      }
      pending = await (step === 'new' ? account.emailSignUp : account.emailSignIn)(email.trim(), password);
      password = '';
      if (!pending) open = false;
      else {
        const isNew = step === 'new';
        go('verify');
        if (isNew) await resend();
      }
    });
  };
  async function resend() {
    await pending.resend();
    notice = tr('Correo enviado. Si no lo ves, mira en la carpeta de spam.');
  }
  const check = () => run(async () => {
    if (await pending.check()) open = false;
    else problem = tr('Todavía no está verificado. Abre el enlace del correo y vuelve a probar.');
  });
  /** Back from the email: no need to press anything if it is done. */
  async function back() {
    if (!open || step !== 'verify' || busy) return;
    try { if (await pending.check()) open = false; } catch (e) { /* the button will tell */ }
  }

  /** The dialog is open while `open` is true. */
  const shown = (node) => {
    // The keys of the app underneath are not for this.
    node.addEventListener('keydown', (e) => e.stopPropagation());
    box = node;
    node.showModal();
    return () => node.close();
  };
  function closed() { open = false; go('in'); password = ''; pending = null; }
</script>

<svelte:window onfocus={back} />

{#if open}
  <dialog class="email-dialog" aria-labelledby="email-title" {@attach shown} onclose={closed}>
    <h2 id="email-title" tabindex="-1">{TITLES[step]}</h2>
    {#if step === 'verify'}
      <p>{tr('Abre el enlace que te mandamos a {a} y vuelve aquí. Hasta entonces, tu progreso sigue solo en este navegador.', { a: email })}</p>
      <div class="row">
        <button class="go" disabled={busy} onclick={check}>{tr('Ya está verificado')}</button>
        <button class="link" disabled={busy} onclick={() => run(resend)}>{tr('Enviar otra vez')}</button>
      </div>
    {:else if step === 'sent'}
      <p>{tr('Si hay una cuenta con {a}, le llegará un enlace para elegir otra contraseña. Si no lo ves, mira en la carpeta de spam.', { a: email })}</p>
      <div class="row"><button class="go" onclick={() => go('in')}>{tr('Volver a entrar')}</button></div>
    {:else}
      <form onsubmit={submit}>
        <label for="email-address">{tr('Correo')}</label>
        <input id="email-address" type="email" autocomplete="username" required bind:value={email}>
        {#if step !== 'forgot'}
          <label for="email-password">{tr('Contraseña')}</label>
          <!-- Two inputs, so that a password manager offers to save or to fill in as it should. -->
          {#if step === 'new'}
            <input id="email-password" type="password" autocomplete="new-password" minlength="8" aria-describedby="email-hint" required bind:value={password}>
            <p class="hint" id="email-hint">{tr('Ocho caracteres como mínimo.')}</p>
          {:else}
            <input id="email-password" type="password" autocomplete="current-password" required bind:value={password}>
          {/if}
        {/if}
        <div class="row">
          <button class="go" disabled={busy}>{step === 'new' ? tr('Crear la cuenta') : step === 'forgot' ? tr('Enviar el enlace') : tr('Entrar')}</button>
          {#if step === 'in'}<button type="button" class="link" onclick={() => go('forgot')}>{tr('He olvidado la contraseña')}</button>{/if}
        </div>
      </form>
      <p class="other">
        {#if step === 'in'}<button class="link" onclick={() => go('new')}>{tr('No tengo cuenta: crear una')}</button>
        {:else}<button class="link" onclick={() => go('in')}>{tr('Ya tengo cuenta: entrar')}</button>{/if}
      </p>
    {/if}
    <p class="says" role="status">{problem || notice}</p>
    <button class="link" onclick={() => (open = false)}>{tr('Cerrar')}</button>
  </dialog>
{/if}

<style>
  /* In the colours of the page it opens on: every one names them the same. */
  .email-dialog { width: min(420px, calc(100vw - 24px)); box-sizing: border-box; margin: auto; padding: 24px; border: 1px solid var(--muted, #666); border-radius: 8px; background: var(--surface, #fff); color: var(--text, #171c2c); font-size: 1rem; text-align: left; }
  .email-dialog::backdrop { background: rgb(0 0 0 / .6); }
  .email-dialog h2 { margin: 0 0 12px; font-size: 1.35rem; line-height: 1.2; color: inherit; outline: none; }
  .email-dialog p { margin: 0 0 12px; color: inherit; font-size: 1rem; overflow-wrap: anywhere; }
  .email-dialog label { display: block; margin: 12px 0 4px; font-weight: 600; font-size: .95rem; }
  .email-dialog input { box-sizing: border-box; width: 100%; max-width: none; min-height: 44px; padding: 8px 10px; border: 1px solid var(--muted, #666); border-radius: 6px; background: var(--bg, #fff); color: inherit; font: inherit; font-size: 16px; }
  .email-dialog p.hint { margin: 4px 0 0; font-size: .9rem; }
  .email-dialog .row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 18px; margin: 18px 0 10px; }
  .email-dialog button { font: inherit; cursor: pointer; }
  .email-dialog .go { min-height: 44px; padding: 10px 18px; border: 0; border-radius: 6px; background: var(--text, #171c2c); color: var(--surface, #fff); font-weight: 600; }
  .email-dialog .link { min-height: 32px; padding: 4px 0; border: 0; background: none; color: inherit; text-decoration: underline; text-underline-offset: 3px; }
  .email-dialog button:disabled { opacity: .6; cursor: default; }
  .email-dialog :is(button, input):focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
  .email-dialog .says { min-height: 1.5em; font-weight: 600; }
</style>
