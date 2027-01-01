<script>
  import { onMount } from 'svelte';
  import { account } from '#lib/account.js';
  import KV from '#lib/kv.js';
  import DockIcon from './DockIcon.svelte';
  import { tr } from './i18n.js';

  const copied = $derived(!['off', 'signedout', 'denied'].includes(account.state));
  const entries = (n) => n + (n === 1 ? tr(' entry') : tr(' entries'));

  let kept = $state('');             // yes, no (it may be deleted) or never (storage is blocked)
  onMount(() => { KV.persisted.then((ok) => { kept = ok ? 'yes' : KV.persistent ? 'no' : 'never'; }); });

  let status = $state.raw({ text: '', kind: '' });
  const say = (text, kind = '') => { status = { text, kind }; };
  let input;

  async function download() {
    await KV.enter();
    const data = KV.all(), n = Object.keys(data).length;
    if (!n) { say(tr('Nothing saved in this browser yet. Use one of the study tools first.')); return; }
    const backup = { site: 'jorgellaneza.es', version: 1, exported: new Date().toISOString(), data };
    const name = 'jorgellaneza-' + new Date().toISOString().slice(0, 10) + '.json';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    say(tr('Downloaded ') + name + ' (' + entries(n) + ').', 'ok');
  }
  async function load() {
    const [file] = input.files;
    input.value = '';
    if (!file) return;
    let data;
    try {
      const parsed = JSON.parse(await file.text());
      data = parsed?.site === 'jorgellaneza.es' ? parsed.data : null;
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error();
    } catch (e) { say(tr('That file is not a jorgellaneza.es backup.'), 'err'); return; }
    await KV.enter();
    if (!KV.persistent) { say(tr('This browser is blocking storage (private mode?), so nothing can be loaded.'), 'err'); return; }
    const n = Object.keys(data).length;
    const scope = account.email && account.state !== 'denied' ? tr('in this browser, and the German games, Notes and the exam apps in ') + account.email + ',' : tr('in this browser');
    if (!confirm(tr('Replace everything saved ') + scope + tr(' with ') + file.name + ' (' + entries(n) + tr(')? Current progress will be lost.'))) return;
    try {
      await KV.replaceAll(data);
      say(tr('Loaded ') + entries(n) + tr('. Reload any tool you have open in another tab.'), 'ok');
    } catch (e) { say(tr('Could not write the data: ') + (e?.message || tr('unknown error')) + '.', 'err'); }
  }
</script>

<section class="backup" aria-labelledby="backup-title">
  <div>
    <h2 id="backup-title">{tr('Your progress')}</h2>
    <p>{copied
      ? tr('The German games, Notes and the exam apps are copied to your Google account. A game open on two devices at once keeps whichever saved last. The other tools keep their progress in this browser only; download a copy to move it.')
      : tr('Scores, streaks and settings from the study tools are kept in this browser only. Download a copy to move them to another device or browser, then load it there.')}</p>
    <p class="kept">
      {#if kept === 'yes'}<b>{tr('Kept until you clear it.')}</b> {tr('This browser has agreed not to delete it on its own.')}
      {:else if kept === 'never'}<b>{tr('Not saved.')}</b> {tr('This browser is blocking storage, so progress only lasts until you close the tab.')}
      {:else if kept === 'no'}<b>{tr('The browser may delete it')}</b> {tr('if the disk runs low (Safari also does after a week away). Installing a tool as an app usually stops that; a backup always does.')}{/if}
    </p>
  </div>
  <div class="actions">
    <button type="button" id="data-download" onclick={download}><DockIcon name="download" /><span class="label">{tr('Download data')}</span></button>
    <button type="button" id="data-load" onclick={() => input.click()}><DockIcon name="load" /><span class="label">{tr('Load data')}</span></button>
    <input type="file" id="data-file" accept="application/json,.json" hidden bind:this={input} onchange={load}>
  </div>
  <p class={['status', status.kind]} id="data-status" role="status">{status.text}</p>
</section>
