<script>
  import { levelInfo, noteClass } from './memory.js';
  import { groupsFor, keyOf } from './theory.js';
  import { tr } from './i18n.js';

  /** Every note of a clef, low to high, coloured by how well it's known. */
  let { trainer, clef } = $props();
  const notes = $derived(groupsFor(clef)
    .flatMap((group, i) => group.map((it) => ({ ...it, locked: i >= trainer.db.progress[clef], st: trainer.db.stats[keyOf({ ...it, acc: 0 })] })))
    .sort((a, b) => a.d - b.d)
    .map(({ d, locked, st }) => ({
      name: trainer.nameOf(d, 0, true),
      tone: locked && !st?.n ? 'locked' : noteClass(st),
      info: st?.n ? levelInfo(st, trainer.settings.input) : locked ? 'locked' : tr('not seen yet'),
    })));
</script>

<div class="note-map">{#each notes as { name, tone, info }}<span class="nm {tone}" title="{name}: {info}">{name}</span>{/each}</div>
