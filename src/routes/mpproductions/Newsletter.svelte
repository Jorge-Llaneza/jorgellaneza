<script>
  import { tr } from './i18n.js';

  // Subscribers are stored in Buttondown. Replace YOUR_BUTTONDOWN_USERNAME with the account username.
  const ACTION = 'https://buttondown.com/api/emails/embed-subscribe/YOUR_BUTTONDOWN_USERNAME';
  let state = $state('idle');        // idle, sent or missing (not set up yet)

  function onsubmit(e) {
    if (ACTION.includes('YOUR_BUTTONDOWN_USERNAME')) { e.preventDefault(); state = 'missing'; return; }
    // The form posts to Buttondown in a new tab; swap the form out once it has gone.
    setTimeout(() => { state = 'sent'; }, 0);
  }
</script>

{#if state !== 'sent'}
  <form id="newsletter-form" class="newsletter" action={ACTION} method="post" target="_blank" rel="noopener" {onsubmit}>
    <input type="hidden" name="embed" value="1">
    <label for="newsletter-email" class="visually-hidden">{tr('Email address')}</label>
    <input type="email" id="newsletter-email" name="email" placeholder={tr('you@example.com')} autocomplete="email" required>
    <button type="submit" class="btn btn-primary">{tr('Get notified')}</button>
  </form>
  <p class="newsletter-fine">{tr('Release news only, a few times a year. Every email has an unsubscribe link.')}</p>
{/if}
{#if state === 'sent'}<p class="form-note newsletter-note" role="status">{tr('Almost done: check your inbox and click the confirmation link to join the list.')}</p>
{:else if state === 'missing'}<p class="form-note newsletter-note error" role="status">{tr('Newsletter signup isn\'t set up yet. Please use the contact form below.')}</p>{/if}
