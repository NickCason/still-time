<script lang="ts">
  import { DateTime } from 'luxon';
  import type { Evaluated } from '../evaluate';
  import { dayLabel, durationParts, durationWords, inSentence, momentLabel } from '../format';
  import { describeSpan } from '../engine/compute';

  let {
    item,
    now,
    onDone,
    onUndo,
    onCalendar,
  }: {
    item: Evaluated;
    now: DateTime;
    onDone: (id: string) => void;
    onUndo: (id: string) => void;
    onCalendar: (item: Evaluated) => void;
  } = $props();

  const c = $derived(item.clock);
  const hourly = $derived(c.window?.span.unit === 'hours' || c.window?.span.unit === 'minutes');
  const parts = $derived(durationParts(item.remainingMs, hourly ? 'hours' : 'days'));
  const theirs = $derived(c.whose === 'them');
  const cites = $derived([...new Set(c.sources.map((s) => s.cite))]);
  const doneLabel = $derived(theirs ? 'They did it' : 'I did this');
</script>

<article class="plate s-{item.status} w-{c.whose}" class:info={c.info} id="plate-{c.id}" tabindex="-1" aria-labelledby="t-{c.id}">
  <header>
    <h3 id="t-{c.id}">{c.title}</h3>
    {#if theirs && !c.info}<p class="whose">Their deadline, not yours</p>{/if}
  </header>

  {#if item.status === 'open' || item.status === 'closing'}
    <div class="count" aria-label="{durationWords(item.remainingMs)} left">
      <p class="big num" aria-hidden="true">
        {#each parts as p, i}<span class="v">{p.value}</span><span class="u">{' '}{p.unit}</span>{#if i < parts.length - 1}{' '}{/if}{/each}
        <span class="left">left</span>
      </p>
      <p class="when">
        {#if item.status === 'closing'}<strong class="soon">Closing soon.</strong>{/if}
        Closes {inSentence(momentLabel(item.closes!, now))}
      </p>
      {#if item.ideal && item.ideal > now}
        <p class="ideal">Best by {inSentence(momentLabel(item.ideal, now))} ({c.ideal?.label})</p>
      {/if}
      {#if item.result?.extendedTo}
        <p class="note">If that day falls on a weekend or holiday, the rule gives until {momentLabel(item.result.extendedTo, now)}. Don't count on the extra day.</p>
      {/if}
    </div>
  {:else if item.status === 'asap' && theirs}
    <div class="count">
      <p class="big asap">In effect now</p>
      {#if item.start}<p class="when">Since {inSentence(momentLabel(item.start, now))}. No end date.</p>{/if}
    </div>
  {:else if item.status === 'asap'}
    <div class="count">
      <p class="big asap">As soon as you can</p>
      {#if item.start}
        {#if item.startIsDay}
          <p class="when">Since {dayLabel(item.start, now).replace(/^(Today|Yesterday|Tomorrow)$/, (w) => w.toLowerCase())}.</p>
        {:else}
          <p class="when">Started {inSentence(momentLabel(item.start, now))}, {durationWords(Math.max(60_000, item.elapsedMs))} ago.</p>
        {/if}
      {/if}
    </div>
  {:else if item.status === 'closed'}
    <div class="count">
      <p class="big closed">Closed</p>
      <p class="when">This window closed {inSentence(momentLabel(item.closes!, now))}, {durationWords(-item.remainingMs)} ago.</p>
      <div class="after">
        <h4>What you can still do</h4>
        <p>{c.afterClose}</p>
      </div>
    </div>
  {:else if item.status === 'done'}
    <div class="count">
      <p class="big donemark">Done</p>
      {#if item.doneAt}<p class="when">Marked done {momentLabel(item.doneAt, now)}.</p>{/if}
    </div>
  {:else if item.status === 'waiting'}
    <div class="count">
      <p class="when waiting">
        Starts when you finish "{item.parent?.title}".
        {#if c.window}Then they have {describeSpan(c.window.span)}.{/if}
      </p>
    </div>
  {:else if item.status === 'needs'}
    <div class="count">
      <p class="when waiting">Answer {item.needs.length ? `"${item.needs.join('" and "')}"` : 'the question above'} to see this deadline.</p>
    </div>
  {/if}

  <p class="stakes">{c.stakes}</p>

  {#if c.actions.length && item.status !== 'done' && item.status !== 'waiting'}
    <div class="actions">
      <h4>{theirs ? 'What you can do' : 'What to do'}</h4>
      <ul>
        {#each c.actions as a}<li>{a}</li>{/each}
      </ul>
    </div>
  {/if}

  <div class="buttons no-print">
    {#if item.status === 'done'}
      <button class="btn quiet" type="button" onclick={() => onUndo(c.id)}>Undo</button>
    {:else if !c.info && (item.status === 'open' || item.status === 'closing' || (item.status === 'asap' && !theirs))}
      <button class="btn" type="button" onclick={() => onDone(c.id)}>{doneLabel}</button>
      {#if item.closes && item.status !== 'asap'}
        <button class="btn quiet" type="button" onclick={() => onCalendar(item)}>Add to calendar</button>
      {/if}
    {/if}
  </div>

  <div class="more">
    {#if item.result?.steps.length}
      <details>
        <summary>How we counted</summary>
        <ol class="steps">
          {#each item.result.steps as s}<li>{s.text}</li>{/each}
        </ol>
      </details>
    {/if}
    {#if c.notes?.length}
      <details>
        <summary>Good to know</summary>
        <ul class="notes">
          {#each c.notes as n}<li>{n}</li>{/each}
        </ul>
      </details>
    {/if}
    <details>
      <summary>Source{cites.length === 1 ? '' : 's'}: {cites.join('; ')}</summary>
      <ul class="sources">
        {#each c.sources as s}
          <li>
            <a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a>
            <blockquote>{s.quote}</blockquote>
          </li>
        {/each}
      </ul>
    </details>
  </div>
</article>

<style>
  .plate {
    position: relative;
    padding: 1.1rem 1.1rem 1rem 1.4rem;
    border-left: 0.5rem solid var(--signal);
    background: var(--paper);
    border-top: 1px solid var(--rule);
    scroll-margin-top: 5rem;
  }
  .plate:focus {
    outline: none;
  }
  .w-them,
  .info {
    border-left-color: var(--slate);
  }
  .s-closing {
    border-left-color: var(--ember);
  }
  .s-closed {
    border-left-color: var(--spent);
  }
  .s-done {
    border-left-color: var(--done);
  }
  .s-waiting,
  .s-needs {
    border-left-style: dashed;
  }
  header {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.25rem 0.75rem;
  }
  h3 {
    font-size: var(--fs-3);
  }
  .whose {
    font-size: var(--fs-0);
    font-weight: 650;
    color: var(--slate);
  }
  .count {
    margin-top: 0.4rem;
  }
  .big {
    font-size: var(--fs-6);
    line-height: 1.05;
    font-weight: 300;
    letter-spacing: -0.02em;
    color: var(--ink);
  }
  .big .v {
    font-weight: 350;
  }
  .big .u {
    font-size: 0.42em;
    font-weight: 600;
    letter-spacing: 0;
  }
  .big .left {
    font-size: 0.42em;
    font-weight: 400;
    color: var(--ink-2);
    margin-left: 0.3em;
    letter-spacing: 0;
  }
  .s-closing .big {
    color: var(--ember);
  }
  .big.asap,
  .big.closed,
  .big.donemark {
    font-size: var(--fs-5);
    font-weight: 600;
  }
  .big.closed {
    color: var(--spent);
  }
  .big.donemark {
    color: var(--done);
  }
  .when {
    margin-top: 0.3rem;
    font-weight: 650;
  }
  .when.waiting {
    font-weight: 400;
    color: var(--ink-2);
  }
  .soon {
    color: var(--ember);
  }
  .ideal {
    margin-top: 0.15rem;
    color: var(--ink-2);
  }
  .note {
    margin-top: 0.3rem;
    font-size: var(--fs-1);
    color: var(--ink-2);
  }
  .stakes {
    margin-top: 0.8rem;
    max-width: var(--measure);
  }
  h4 {
    font-size: var(--fs-1);
    font-weight: 750;
    margin: 0;
  }
  .after {
    margin-top: 0.8rem;
    padding: 0.75rem 0.9rem;
    background: var(--paper-2);
    max-width: var(--measure);
  }
  .after p {
    margin-top: 0.2rem;
  }
  .actions {
    margin-top: 0.85rem;
    max-width: var(--measure);
  }
  ul,
  ol {
    margin: 0.3rem 0 0;
    padding-left: 1.25rem;
  }
  li + li {
    margin-top: 0.25rem;
  }
  .buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 1rem;
  }
  .more {
    margin-top: 0.9rem;
    font-size: var(--fs-1);
  }
  details {
    border-top: 1px solid var(--rule);
    padding: 0.5rem 0;
  }
  summary {
    cursor: pointer;
    font-weight: 650;
    color: var(--ink-2);
    min-height: 2rem;
    display: list-item;
  }
  details[open] summary {
    color: var(--ink);
  }
  .steps li,
  .notes li {
    max-width: var(--measure);
  }
  .sources {
    list-style: none;
    padding: 0;
  }
  .sources li + li {
    margin-top: 0.75rem;
  }
  blockquote {
    margin: 0.3rem 0 0;
    padding-left: 0.75rem;
    border-left: 3px solid var(--rule);
    color: var(--ink-2);
    max-width: var(--measure);
  }
  @media print {
    .plate {
      break-inside: avoid;
      border-left-width: 4px;
    }
    details {
      display: block;
    }
    .big {
      font-size: 20pt;
    }
  }
</style>
