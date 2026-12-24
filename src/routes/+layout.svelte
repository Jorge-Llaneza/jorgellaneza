<script>
  import { beforeNavigate } from '$app/navigation';
  import { page } from '$app/state';
  import KV from '#lib/kv.js';
  import { langOf } from '#lib/lang.js';

  let { children } = $props();

  $effect(() => { document.documentElement.lang = langOf(page.route.id); });
  beforeNavigate(({ willUnload, from, to }) => { if (!willUnload && from?.url.pathname !== to?.url.pathname) KV.leave(); });
</script>

{@render children()}
