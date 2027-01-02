<script>
  import { tr } from './i18n.js';

  let state = $state('idle');        // idle, sending, sent or failed

  async function onsubmit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    state = 'sending';
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      state = (await res.json()).success ? 'sent' : 'failed';
    } catch (err) { state = 'failed'; }
  }
</script>

{#if state !== 'sent'}
  <form id="contact-form" {onsubmit}>
    <input type="hidden" name="access_key" value="fa5d496e-3179-4cf7-b8e6-ce13f02753b8">
    <input type="hidden" name="subject" value="New message from MP Productions site">
    <input type="checkbox" name="botcheck" class="hidden-field" tabindex="-1" autocomplete="off">
    <div class="field">
      <label for="name">{tr('Name')}</label>
      <input type="text" id="name" name="name" required>
    </div>
    <div class="field">
      <label for="email">{tr('Email')}</label>
      <input type="email" id="email" name="email" required>
    </div>
    <div class="field">
      <label for="message">{tr('Message')}</label>
      <textarea id="message" name="message" rows="5" required></textarea>
    </div>
    <p class="form-privacy"><a href="/privacidad/">{tr('What happens to this data')}</a></p>
    <button type="submit" class="btn btn-primary" disabled={state === 'sending'}>{state === 'sending' ? tr('Sending…') : tr('Send message')}</button>
  </form>
{/if}
{#if state === 'sent'}<p class="form-note" role="status">{tr('Thanks — your message is in. We\'ll get back to you soon.')}</p>
{:else if state === 'failed'}<p class="form-note error" role="status">{tr('Something went wrong sending your message. Please email us directly.')}</p>{/if}
