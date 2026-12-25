<script>
  import { fmtM, linkText } from './plan.js';
  import { tr } from './i18n.js';

  /** The plan as it stays for today's time: one row per stage. */
  let { stages } = $props();
  const badge = (s) => (s.fixed ? tr('siempre igual') : s.keep ? tr('no la recortes') : '');
</script>

{#each stages as s}
  <li class={['stage', { off: !s.min, rest: s.rest }]}>
    <div class="st-min" aria-label={tr('{a} minutos', { a: fmtM(s.min) })}>{fmtM(s.min)}{#if s.orig != null && s.min !== s.orig}<s>{fmtM(s.orig)}</s>{/if}</div>
    <div><span class="st-name">{s.name}</span>{#if badge(s)}<span class="st-keep">{badge(s)}</span>{/if}<p class="st-what">{s.min ? s.what : tr('Hoy no da tiempo.')}{#if s.min && s.link}{' '}<a href={s.link} target="_blank" rel="noopener">{linkText(s.link)}</a>.{/if}</p></div>
  </li>
{/each}
