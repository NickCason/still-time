<script lang="ts">
  import { DateTime } from 'luxon';
  import type { Question } from '../engine/types';
  import { momentLabel, dayLabel } from '../format';

  let {
    q,
    value,
    now,
    onchange,
  }: { q: Question; value: string | undefined; now: DateTime; onchange: (v: string | undefined) => void } = $props();

  type QuickKey = NonNullable<Question['quick']>[number];
  const quick = $derived<QuickKey[]>(q.quick ?? (q.kind === 'datetime' ? ['now', '1h', '3h', 'yesterday'] : ['today', 'yesterday', '1w']));

  const words: Record<QuickKey, string> = {
    now: 'Just now',
    '1h': 'An hour ago',
    '3h': 'Three hours ago',
    today: 'Today',
    yesterday: 'Yesterday',
    '2d': 'Two days ago',
    '3d': 'Three days ago',
    '1w': 'A week ago',
  };

  function quickValue(k: QuickKey): string {
    const t = now.startOf('minute');
    const asDateTime = (d: DateTime) => d.toFormat("yyyy-MM-dd'T'HH:mm");
    const asDate = (d: DateTime) => d.toISODate()!;
    switch (k) {
      case 'now':
        return asDateTime(t);
      case '1h':
        return asDateTime(t.minus({ hours: 1 }));
      case '3h':
        return asDateTime(t.minus({ hours: 3 }));
      case 'today':
        return asDate(t);
      case 'yesterday':
        return asDate(t.minus({ days: 1 }));
      case '2d':
        return asDate(t.minus({ days: 2 }));
      case '3d':
        return asDate(t.minus({ days: 3 }));
      case '1w':
        return asDate(t.minus({ weeks: 1 }));
    }
  }

  let picked = $state<QuickKey | null>(null);

  const isDateOnly = $derived(!!value && /^\d{4}-\d{2}-\d{2}$/.test(value));
  const parsed = $derived(value ? DateTime.fromISO(value, { zone: now.zone }) : null);
  const readable = $derived.by(() => {
    if (!parsed || !parsed.isValid) return '';
    if (isDateOnly) return q.kind === 'datetime' ? `${dayLabel(parsed, now)}, time not known` : dayLabel(parsed, now);
    return momentLabel(parsed, now);
  });

  const inputValue = $derived(q.kind === 'datetime' ? (isDateOnly ? '' : (value ?? '')) : (value ?? ''));
  // The date-only box shows a value only when no time was given, so the two boxes never look like two answers.
  const dateInputValue = $derived(isDateOnly ? value : '');

  function choose(k: QuickKey) {
    picked = k;
    onchange(quickValue(k));
  }
</script>

<fieldset class="tq">
  <legend>{q.label}</legend>
  {#if q.help}<p class="help">{q.help}</p>{/if}

  <div class="chips" role="group" aria-label="Quick choices">
    {#each quick as k}
      <button type="button" class="chip" aria-pressed={picked === k && !!value} onclick={() => choose(k)}>{words[k]}</button>
    {/each}
  </div>

  <div class="exact">
    {#if q.kind === 'datetime'}
      <label>
        <span>Date and time</span>
        <input
          type="datetime-local"
          value={inputValue}
          max={now.plus({ years: 2 }).toFormat("yyyy-MM-dd'T'HH:mm")}
          oninput={(e) => {
            picked = null;
            const v = (e.currentTarget as HTMLInputElement).value;
            onchange(v || undefined);
          }}
        />
      </label>
      <label>
        <span>Or just the date</span>
        <input
          type="date"
          value={dateInputValue}
          oninput={(e) => {
            picked = null;
            const v = (e.currentTarget as HTMLInputElement).value;
            onchange(v || undefined);
          }}
        />
      </label>
    {:else}
      <label>
        <span>Date</span>
        <input
          type="date"
          value={inputValue}
          oninput={(e) => {
            picked = null;
            const v = (e.currentTarget as HTMLInputElement).value;
            onchange(v || undefined);
          }}
        />
      </label>
    {/if}
  </div>

  {#if readable}
    <p class="readable" aria-live="polite">
      {readable}
      {#if isDateOnly && q.kind === 'datetime'}<span class="hint">Add the time for an exact deadline. Without it we count from the start of that day.</span>{/if}
    </p>
  {/if}
</fieldset>

<style>
  .tq {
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
    margin-bottom: 0.5rem;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-top: 0.5rem;
  }
  .chip {
    min-height: 2.6rem;
    padding: 0.45rem 0.85rem;
    border: 2px solid var(--rule);
    border-radius: var(--radius);
    background: var(--paper);
    font-weight: 600;
    font-size: var(--fs-1);
    cursor: pointer;
  }
  .chip:hover {
    border-color: var(--ink-2);
  }
  .chip[aria-pressed='true'] {
    background: var(--signal);
    border-color: var(--signal);
    color: var(--signal-ink);
  }
  .exact {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem 1rem;
    margin-top: 0.75rem;
  }
  label {
    display: grid;
    gap: 0.2rem;
    font-size: var(--fs-1);
    color: var(--ink-2);
  }
  input {
    min-height: 2.75rem;
    padding: 0.4rem 0.6rem;
    border: 2px solid var(--ink-2);
    border-radius: var(--radius);
    background: var(--paper);
    color: var(--ink);
    font-size: var(--fs-2);
    font-variant-numeric: tabular-nums;
  }
  .readable {
    margin-top: 0.6rem;
    font-weight: 650;
  }
  .hint {
    display: block;
    font-weight: 400;
    color: var(--ink-2);
    font-size: var(--fs-1);
  }
</style>
