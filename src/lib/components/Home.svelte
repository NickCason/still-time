<script lang="ts">
  import { categories, situations, search, byId } from '../data';
  import { clock, zone, saved } from '../state.svelte';
  import { computeWindow } from '../engine/compute';
  import type { Answers } from '../engine/types';
  import Ruler from './Ruler.svelte';

  let query = $state('');
  const results = $derived(search(query));
  const now = $derived(clock.now);
  const savedCount = $derived(Object.keys(saved.saved).length);

  /**
   * Live examples: real clocks from the data, computed as if each thing
   * happened this minute. [situation id, clock id, label shown on the ruler]
   */
  const EXAMPLES: Array<[string, string, string]> = [
    ['tooth', 'replant', 'Knocked-out tooth: get it back in'],
    ['hiv-exposure', 'pep', 'Possible HIV exposure: start PEP'],
    ['debit-card', 'report-2', 'Debit card stolen: report it ($50 cap)'],
    ['laid-off', 'cobra-elect', 'Laid off: choose COBRA'],
    ['irs-deficiency', 'tax-court', 'IRS deficiency notice: petition Tax Court'],
  ];

  const examples = $derived.by(() => {
    const out = [];
    for (const [sid, cid, title] of EXAMPLES) {
      const s = byId.get(sid);
      const c = s?.clocks.find((k) => k.id === cid);
      if (!s || !c?.window) continue;
      const stamp = now.toFormat("yyyy-MM-dd'T'HH:mm");
      const answers: Answers = {};
      for (const q of s.questions) {
        if (q.kind === 'datetime') answers[q.id] = stamp;
        else if (q.kind === 'date') answers[q.id] = now.toISODate()!;
        else if (q.defaultValue !== undefined) answers[q.id] = q.defaultValue;
      }
      const r = computeWindow(c.window, answers, { zone, whose: c.whose });
      if (r.ok && r.closes) out.push({ id: `${sid}/${cid}`, title, closes: r.closes, tone: 'you' as const, sid });
    }
    return out;
  });

  function openExample(id: string) {
    location.hash = `#/s/${id.split('/')[0]}`;
  }
</script>

<section class="hero">
  <h1>When something goes wrong, a clock starts. Usually nobody tells you.</h1>
  <p class="lede">
    Some treatments only work if you start them within hours. Some rights expire after a set number of days. Tell Still Time
    what happened and when. It shows every window that is still open, the minute each one closes, and what to do before it
    does.
  </p>

  <div class="search" role="search">
    <label for="q">What happened?</label>
    <input
      id="q"
      type="search"
      bind:value={query}
      placeholder="e.g. condom broke, card stolen"
      autocomplete="off"
      enterkeyhint="search"
      onkeydown={(e) => {
        if (e.key === 'Enter' && results[0]) location.hash = `#/s/${results[0].id}`;
      }}
    />
    {#if query.trim().length >= 2}
      <ul class="results" aria-live="polite">
        {#each results as r (r.id)}
          <li><a href="#/s/{r.id}"><strong>{r.title}</strong><span>{r.summary}</span></a></li>
        {:else}
          <li class="none">Nothing matches that yet. Look through the list below, or try other words.</li>
        {/each}
      </ul>
    {/if}
  </div>
</section>

{#if examples.length}
  <section class="example" aria-labelledby="ex-h">
    <h2 id="ex-h">If these happened right now</h2>
    <p class="ex-sub">Counted live from this minute, on a scale where the next hour gets as much room as the next month.</p>
    <Ruler items={examples} {now} compact onpick={openExample} />
  </section>
{/if}

<section class="directory" aria-label="All situations">
  {#each categories as cat (cat.id)}
    {@const list = situations.filter((s) => s.category === cat.id)}
    {#if list.length}
      <div class="cat">
        <h2>{cat.title}</h2>
        <p class="blurb">{cat.blurb}</p>
        <ul>
          {#each list as s (s.id)}
            <li>
              <a href="#/s/{s.id}">
                <strong>{s.title}</strong>
                <span>{s.summary}</span>
              </a>
            </li>
          {/each}
        </ul>
      </div>
    {/if}
  {/each}
</section>

<p class="missing">
  Don’t see what happened to you? <a href="https://github.com/NickCason/still-time/issues/new?title=Missing%20situation%3A%20&labels=situation" target="_blank" rel="noopener noreferrer">Ask for it to be added</a>. Please don’t include personal details.
</p>

<section class="promise">
  <h2>What Still Time will never do</h2>
  <ul>
    <li>Send what you type anywhere. There is no server, account or tracking. It all runs on your device, and works offline once loaded.</li>
    <li>Keep anything unless you press “Save on this device”. You can forget it again with one press.</li>
    <li>Ask you to trust it. Every deadline shows how it was counted and quotes the rule or guideline it comes from.</li>
  </ul>
  {#if savedCount}<p class="saved-note"><a href="#/mine">You have {savedCount} saved situation{savedCount === 1 ? '' : 's'} on this device.</a></p>{/if}
</section>

<style>
  .hero {
    max-width: var(--wide);
    margin: 0 auto;
    padding: 2.25rem 1rem 1.5rem;
  }
  h1 {
    font-size: var(--fs-5);
    line-height: 1.08;
    max-width: 18ch;
    letter-spacing: -0.02em;
    font-weight: 780;
  }
  .lede {
    margin-top: 1rem;
    font-size: var(--fs-3);
    line-height: 1.4;
    max-width: 36rem;
    color: var(--ink-2);
  }
  .search {
    margin-top: 1.75rem;
    max-width: 40rem;
  }
  .search label {
    display: block;
    font-size: var(--fs-3);
    font-weight: 750;
    margin-bottom: 0.4rem;
  }
  .search input {
    width: 100%;
    min-height: 3.4rem;
    padding: 0.6rem 0.9rem;
    border: 3px solid var(--ink);
    border-radius: var(--radius);
    background: var(--paper);
    font-size: var(--fs-3);
  }
  .search input::placeholder {
    color: var(--ink-2);
    opacity: 0.75;
    font-size: var(--fs-2);
  }
  .results {
    list-style: none;
    margin: 0;
    padding: 0;
    border: 3px solid var(--ink);
    border-top: 0;
  }
  .results a,
  .cat a {
    display: grid;
    gap: 0.1rem;
    padding: 0.7rem 0.9rem;
    text-decoration: none;
  }
  .results a:hover,
  .results a:focus-visible {
    background: var(--signal);
    color: var(--signal-ink);
  }
  .results span,
  .cat a span {
    color: var(--ink-2);
    font-size: var(--fs-1);
  }
  .results a:hover span {
    color: var(--signal-ink);
  }
  .none {
    padding: 0.7rem 0.9rem;
    color: var(--ink-2);
  }
  .example {
    max-width: var(--wide);
    margin: 0 auto;
    padding: 1.5rem 1rem 1rem;
  }
  .example h2 {
    font-size: var(--fs-3);
  }
  .ex-sub {
    margin: 0.2rem 0 0.9rem;
    color: var(--ink-2);
    font-size: var(--fs-1);
    max-width: var(--measure);
  }
  .directory {
    max-width: var(--wide);
    margin: 0 auto;
    padding: 1.5rem 1rem;
    display: grid;
    gap: 2.25rem;
  }
  .cat h2 {
    font-size: var(--fs-4);
  }
  .blurb {
    margin-top: 0.2rem;
    color: var(--ink-2);
    max-width: var(--measure);
  }
  .cat ul {
    list-style: none;
    margin: 0.75rem 0 0;
    padding: 0;
    border-top: 2px solid var(--ink);
  }
  .cat li {
    border-bottom: 1px solid var(--rule);
  }
  .cat a {
    padding-left: 0;
    padding-right: 0;
  }
  .cat a strong {
    font-size: var(--fs-2);
  }
  .cat a:hover strong {
    text-decoration: underline;
  }
  .missing {
    max-width: var(--wide);
    margin: 0 auto;
    padding: 0 1rem;
    color: var(--ink-2);
  }
  .promise {
    max-width: var(--wide);
    margin: 1rem auto 0;
    padding: 1.5rem 1rem 3rem;
  }
  .promise h2 {
    font-size: var(--fs-3);
  }
  .promise ul {
    margin: 0.6rem 0 0;
    padding-left: 1.25rem;
    max-width: var(--measure);
  }
  .promise li + li {
    margin-top: 0.4rem;
  }
  .saved-note {
    margin-top: 1rem;
    font-weight: 650;
  }
  @media (min-width: 48rem) {
    h1 {
      font-size: var(--fs-7);
    }
    .directory {
      grid-template-columns: 1fr 1fr;
      gap: 2.5rem 3rem;
    }
  }
</style>
