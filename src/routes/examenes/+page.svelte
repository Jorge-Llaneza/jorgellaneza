<script>
  import { onMount } from 'svelte';
  import Head from '#lib/components/Head.svelte';
  import HomeLink from '#lib/components/HomeLink.svelte';
  import Styles from '#lib/components/Styles.svelte';
  import SyncNotice from '#lib/sync/SyncNotice.svelte';
  import { localeOf } from '#lib/lang.js';
  import { dateOf, daysTo, split } from './exams.js';
  import css from './styles.css?inline';
  import { tr } from './i18n.js';

  const ABOUT = {
    cpmpractico: [tr('CPM práctico'), tr('Código Swing de memoria y ventanas con fallos.')],
    ed: [tr('Estructuras de Datos'), tr('Trazas, juegos y hojas de examen.')],
    cpmfinal: [tr('CPM teoría'), tr('Los ocho temas y las prácticas, con simulacros.')],
    com: [tr('Lógica (Computabilidad)'), tr('Preguntas y ejercicios del parcial.')]
  };

  // Today is only known in the browser: the page is built once and read on any day.
  let now = $state(null);
  onMount(() => { now = new Date(); });

  const exams = $derived(split(now));
  const when = (date) => dateOf(date).toLocaleDateString(localeOf('es'), { day: 'numeric', month: 'long' });
</script>

{#snippet card(exam, days)}
  <span class="name">{ABOUT[exam.id][0]}</span>
  <span class="about">{exam.date ? `${when(exam.date)}. ` : ''}{ABOUT[exam.id][1]}</span>
  {#if days !== null}
    <span class="days">{#if days === 0}<b>{tr('hoy')}</b>{:else}<b>{days}</b> {days === 1 ? tr('día') : tr('días')}{/if}</span>
  {/if}
{/snippet}

<Head
  title={tr('Exámenes — qué toca primero')}
  description={tr('Las apps para preparar cada examen, ordenadas por fecha: práctico de CPM, Estructuras de Datos, teoría de CPM y Lógica.')}
  themeColor="#2b2b2b"
  fonts="Anton|Archivo:wght@400;600"
  og={{ title: tr('Exámenes — qué toca primero'), description: tr('Apps de estudio, ordenadas por fecha de examen.') }}
/>
<Styles {css} />

<HomeLink />
<main>
  <h1>{tr('Exámenes')}</h1>
  <ul>
    {#each exams.next as exam, i (exam.id)}
      <li><a href={exam.href} class:soon={i === 0}>{@render card(exam, now && daysTo(exam.date, now))}</a></li>
    {/each}
  </ul>
  {#if exams.past.length}
    <h2>{tr('Pasados')}</h2>
    <ul class="past">
      {#each exams.past as exam (exam.id)}<li><a href={exam.href}>{@render card(exam, null)}</a></li>{/each}
    </ul>
  {/if}
  <SyncNotice />
</main>
