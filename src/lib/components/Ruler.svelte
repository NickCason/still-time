<script lang="ts">
  import { DateTime } from 'luxon';
  import type { Evaluated } from '../evaluate';
  import { durationWords } from '../format';

  interface Row {
    id: string;
    title: string;
    closes: DateTime;
    ideal?: DateTime;
    tone: 'you' | 'them' | 'closing';
  }

  let {
    items,
    now,
    onpick,
    compact = false,
    caption,
  }: {
    items: Evaluated[] | Row[];
    now: DateTime;
    onpick?: (id: string) => void;
    compact?: boolean;
    caption?: string;
  } = $props();

  const MIN = 60_000;
  const HOUR = 60 * MIN;
  const DAY = 24 * HOUR;

  let width = $state(640);

  const rows = $derived.by((): Row[] => {
    const list = items as Array<Evaluated | Row>;
    return list
      .map((it) => {
        if ('clock' in it) {
          if (!it.closes || (it.status !== 'open' && it.status !== 'closing')) return null;
          return {
            id: it.clock.id,
            title: it.clock.title,
            closes: it.closes,
            ideal: it.ideal,
            tone: it.status === 'closing' && !it.clock.info ? 'closing' : it.clock.info ? 'them' : it.clock.whose,
          } as Row;
        }
        return it;
      })
      .filter((r): r is Row => !!r && r.closes > now)
      .sort((a, b) => a.closes.toMillis() - b.closes.toMillis());
  });

  const horizon = $derived(Math.max(45 * MIN, ...rows.map((r) => (r.closes.toMillis() - now.toMillis()) * 1.12)));
  const tau = $derived(Math.min(30 * MIN, horizon / 12));
  const pad = 2;
  const plotW = $derived(Math.max(120, width - pad * 2));
  const x = (ms: number) => pad + (Math.log1p(Math.max(0, ms) / tau) / Math.log1p(horizon / tau)) * plotW;
  const xAt = (d: DateTime) => x(d.toMillis() - now.toMillis());

  const rowH = $derived(compact ? 34 : 44);
  const top = 6;
  const axisH = 30;
  const height = $derived(top + rows.length * rowH + axisH);

  /** Night bands (9 PM to 7 AM) while the view is a few days wide. */
  const nights = $derived.by(() => {
    if (horizon > 6 * DAY) return [];
    const out: Array<{ x1: number; x2: number }> = [];
    let d = now.startOf('day').minus({ days: 1 });
    const end = now.plus({ milliseconds: horizon });
    while (d < end) {
      const a = d.set({ hour: 21 });
      const b = d.plus({ days: 1 }).set({ hour: 7 });
      const s = Math.max(0, a.toMillis() - now.toMillis());
      const e = Math.min(horizon, b.toMillis() - now.toMillis());
      if (e > s) out.push({ x1: x(s), x2: x(e) });
      d = d.plus({ days: 1 });
    }
    return out;
  });

  /** Weekend bands when business days matter (two days to four months wide). */
  const weekends = $derived.by(() => {
    if (horizon <= 2 * DAY || horizon > 130 * DAY) return [];
    const out: Array<{ x1: number; x2: number }> = [];
    let d = now.startOf('day');
    const end = now.plus({ milliseconds: horizon });
    while (d < end) {
      if (d.weekday === 6) {
        const s = Math.max(0, d.toMillis() - now.toMillis());
        const e = Math.min(horizon, d.plus({ days: 2 }).toMillis() - now.toMillis());
        if (e > s) out.push({ x1: x(s), x2: x(e) });
      }
      d = d.plus({ days: 1 });
    }
    return out;
  });

  const ticks = $derived.by(() => {
    const cands: Array<{ ms: number; label: string }> = [];
    if (horizon <= 30 * HOUR) {
      for (const [ms, label] of [
        [15 * MIN, '15 min'],
        [30 * MIN, '30 min'],
        [HOUR, '1 h'],
        [2 * HOUR, '2 h'],
        [3 * HOUR, '3 h'],
        [6 * HOUR, '6 h'],
        [12 * HOUR, '12 h'],
        [24 * HOUR, '24 h'],
      ] as const)
        cands.push({ ms, label });
    } else if (horizon <= 6 * DAY) {
      // Name the days: "Wed", "Thu" at each midnight.
      let d = now.startOf('day').plus({ days: 1 });
      while (d.toMillis() - now.toMillis() < horizon) {
        cands.push({ ms: d.toMillis() - now.toMillis(), label: d.toLocaleString({ weekday: 'short' }) });
        d = d.plus({ days: 1 });
      }
      cands.unshift({ ms: 3 * HOUR, label: '3 h' });
    } else {
      for (const [ms, label] of [
        [HOUR, '1 h'],
        [6 * HOUR, '6 h'],
        [DAY, '1 day'],
        [3 * DAY, '3 days'],
        [7 * DAY, '1 week'],
        [14 * DAY, '2 weeks'],
        [30 * DAY, '1 month'],
        [61 * DAY, '2 months'],
        [91 * DAY, '3 months'],
        [182 * DAY, '6 months'],
        [365 * DAY, '1 year'],
        [730 * DAY, '2 years'],
        [1095 * DAY, '3 years'],
      ] as const)
        cands.push({ ms, label });
    }
    const kept: Array<{ x: number; label: string }> = [];
    let last = x(0) + 30; // leave room for "Now"
    for (const c of cands) {
      if (c.ms >= horizon) continue;
      const px = x(c.ms);
      if (px - last < 44 || px > pad + plotW - 18) continue;
      kept.push({ x: px, label: c.label });
      last = px;
    }
    return kept;
  });

  const summary = $derived(
    rows.length
      ? `${rows.length} open window${rows.length === 1 ? '' : 's'}. Soonest: ${rows[0].title}, closes in ${durationWords(rows[0].closes.toMillis() - now.toMillis())}.`
      : 'No open windows.',
  );
</script>

{#if rows.length}
  <figure class="ruler" class:compact bind:clientWidth={width}>
    <svg viewBox="0 0 {width} {height}" width={width} {height} role="group" aria-label={summary}>
      {#each weekends as w}
        <rect class="weekend" x={w.x1} y={0} width={Math.max(1, w.x2 - w.x1)} height={height - axisH + 4} />
      {/each}
      {#each nights as n}
        <rect class="night" x={n.x1} y={0} width={Math.max(1, n.x2 - n.x1)} height={height - axisH + 4} />
      {/each}

      {#each rows as r, i (r.id)}
        {@const y = top + i * rowH}
        {@const end = xAt(r.closes)}
        <g
          class="row tone-{r.tone}"
          style="--d:{i * 70}ms"
          role="button"
          tabindex="0"
          aria-label="{r.title}, closes in {durationWords(r.closes.toMillis() - now.toMillis())}"
          onclick={() => onpick?.(r.id)}
          onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onpick?.(r.id))}
        >
          <text class="label" x={pad + 7} y={y + (compact ? 11 : 14)}>{r.title}</text>
          <rect class="bar" x={pad} y={y + (compact ? 16 : 21)} width={Math.max(3, end - pad)} height={compact ? 9 : 12} rx="1.5" />
          {#if r.ideal && r.ideal > now}
            {@const ix = xAt(r.ideal)}
            <line class="ideal" x1={ix} x2={ix} y1={y + (compact ? 13 : 18)} y2={y + (compact ? 28 : 36)} />
          {/if}
          <line class="cap" x1={end} x2={end} y1={y + (compact ? 13 : 18)} y2={y + (compact ? 28 : 36)} />
        </g>
      {/each}

      <line class="axis" x1={pad} x2={pad + plotW} y1={height - axisH + 4} y2={height - axisH + 4} />
      <line class="nowline" x1={pad} x2={pad} y1={0} y2={height - axisH + 10} />
      <text class="tick now" x={pad} y={height - 8}>Now</text>
      {#each ticks as t}
        <line class="tickmark" x1={t.x} x2={t.x} y1={height - axisH + 4} y2={height - axisH + 10} />
        <text class="tick" x={t.x} y={height - 8} text-anchor="middle">{t.label}</text>
      {/each}
    </svg>
    {#if caption}<figcaption>{caption}</figcaption>{/if}
  </figure>
{/if}

<style>
  .ruler {
    margin: 0;
    width: 100%;
    user-select: none;
  }
  svg {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }
  .night {
    fill: var(--night);
  }
  .weekend {
    fill: var(--weekend);
  }
  .label {
    font-size: 14px;
    font-weight: 650;
    fill: var(--ink);
  }
  .compact .label {
    font-size: 13px;
  }
  .bar {
    transform-box: fill-box;
    transform-origin: left center;
    animation: pour 900ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
    animation-delay: var(--d);
  }
  .tone-you .bar {
    fill: var(--signal);
    stroke: var(--ink);
    stroke-width: 1;
  }
  .tone-them .bar {
    fill: var(--slate);
  }
  .tone-closing .bar {
    fill: var(--ember);
  }
  .cap {
    stroke: var(--ink);
    stroke-width: 2;
  }
  .ideal {
    stroke: var(--ink);
    stroke-width: 1.5;
    stroke-dasharray: 2 2;
  }
  .row {
    cursor: pointer;
  }
  .row:hover .label {
    text-decoration: underline;
  }
  .row:focus-visible {
    outline: none;
  }
  .row:focus-visible .label {
    text-decoration: underline;
    text-decoration-thickness: 2px;
  }
  .axis,
  .tickmark {
    stroke: var(--ink-2);
    stroke-width: 1;
  }
  .nowline {
    stroke: var(--ink);
    stroke-width: 2;
  }
  .tick {
    font-size: 12px;
    fill: var(--ink-2);
    font-variant-numeric: tabular-nums;
  }
  .tick.now {
    font-weight: 700;
    fill: var(--ink);
  }
  figcaption {
    margin-top: 0.35rem;
    font-size: var(--fs-0);
    color: var(--ink-2);
  }
  @keyframes pour {
    from {
      transform: scaleX(0);
    }
    to {
      transform: scaleX(1);
    }
  }
</style>
