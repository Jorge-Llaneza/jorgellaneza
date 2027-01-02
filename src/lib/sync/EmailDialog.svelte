<script>
  import { tick } from 'svelte';
  import { account } from '#lib/account.js';
  import Dialog from './Dialog.svelte';
  import { tr } from './i18n.js';
  import { guessable, MIN } from './password.js';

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
  const WEAK = tr('Esa contraseña es de las que se prueban primero. Evita palabras muy usadas, series como 1234 o qwerty y tu correo.');
  const PROBLEMS = {
    INVALID_LOGIN_CREDENTIALS: WRONG, INVALID_PASSWORD: WRONG, EMAIL_NOT_FOUND: WRONG,
    EMAIL_EXISTS: tr('Ya hay una cuenta con ese correo. Entra con ella o con Google.'),
    INVALID_EMAIL: tr('Ese correo no es válido.'),
    WEAK_PASSWORD: WEAK,
    PASSWORD_DOES_NOT_MEET_REQUIREMENTS: WEAK,
    USER_DISABLED: tr('Esta cuenta está desactivada.'),
    TOO_MANY_ATTEMPTS_TRY_LATER: tr('Demasiados intentos seguidos. Espera unos minutos y prueba otra vez.')
  };

  let box = $state.raw(null);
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
      // Only for new ones: whoever has an account gets in with the password they have.
      if (step === 'new' && guessable(password, email)) { problem = PROBLEMS.WEAK_PASSWORD; return; }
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

  function closed() { go('in'); password = ''; pending = null; }
</script>

<svelte:window onfocus={back} />

<Dialog bind:open bind:box title={TITLES[step]} says={problem || notice} onclosed={closed}>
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
          <input id="email-password" type="password" autocomplete="new-password" minlength={MIN} aria-describedby="email-hint" required bind:value={password}>
          <p class="hint" id="email-hint">{tr('{n} caracteres como mínimo. Cuatro palabras sin relación son fáciles de recordar y difíciles de adivinar.', { n: MIN })}</p>
        {:else}
          <input id="email-password" type="password" autocomplete="current-password" required bind:value={password}>
        {/if}
      {/if}
      {#if step === 'new'}<p class="hint">{tr('Qué se guarda y cómo borrarlo:')} <a href="/privacidad/" target="_blank">{tr('privacidad')}</a>.</p>{/if}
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
</Dialog>
