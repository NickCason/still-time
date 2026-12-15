<script lang="ts">
  import type { Question } from '../engine/types';

  let { q, value, onchange }: { q: Question; value: string | boolean | undefined; onchange: (v: string | boolean) => void } = $props();

  const options = $derived(
    q.kind === 'yesno'
      ? [
          { value: true, label: 'Yes' },
          { value: false, label: 'No' },
        ]
      : (q.choices ?? []).map((c) => ({ value: c.value as string | boolean, label: c.label })),
  );
</script>

<fieldset class="cq">
  <legend>{q.label}</legend>
  {#if q.help}<p class="help">{q.help}</p>{/if}
  <div class="opts" class:stack={q.kind === 'choice'}>
    {#each options as o}
      <button type="button" class="opt" aria-pressed={value === o.value} onclick={() => onchange(o.value)}>{o.label}</button>
    {/each}
  </div>
</fieldset>

<style>
  .cq {
    border: 0;
    margin: 0;
    padding: 0;
    min-width: 0;
  }
  legend {
    font-size: var(--fs-3);
    font-weight: 750;
    padding: 0;
    margin-bottom: 0.2rem;
  }
  .help {
    color: var(--ink-2);
    max-width: var(--measure);
  }
  .opts {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-top: 0.6rem;
  }
  .opts.stack {
    flex-direction: column;
    align-items: stretch;
    max-width: var(--measure);
  }
  .opt {
    min-height: 2.75rem;
    min-width: 5.5rem;
    padding: 0.5rem 0.95rem;
    border: 2px solid var(--rule);
    border-radius: var(--radius);
    background: var(--paper);
    font-weight: 600;
    text-align: left;
    cursor: pointer;
  }
  .opt:hover {
    border-color: var(--ink-2);
  }
  .opt[aria-pressed='true'] {
    background: var(--ink);
    border-color: var(--ink);
    color: var(--paper);
  }
</style>
