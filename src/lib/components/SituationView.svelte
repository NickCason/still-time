<script lang="ts">
  import { onDestroy, onMount, tick } from 'svelte';
  import type { Situation } from '../engine/types';
  import { evaluateSituation, visibleQuestions, type Evaluated } from '../evaluate';
  import { answersFor, doneFor, clock, zone, isSaved, save, forget, touch, setFast, route, work } from '../state.svelte';
  import { byId } from '../data';
  import { DateTime } from 'luxon';
  import { momentLabel, dayLabel, durationWords, midSentence, inSentence } from '../format';
  import type { Question } from '../engine/types';
  import Ruler from './Ruler.svelte';
  import Plate from './Plate.svelte';
  import TimeQuestion from './TimeQuestion.svelte';
  import ChoiceQuestion from './ChoiceQuestion.svelte';

  let { s }: { s: Situation } = $props();

  const answers = $derived(work.answers[s.id] ?? {});
  const done = $derived(work.done[s.id] ?? {});
  const now = $derived(clock.now);
  const questions = $derived(visibleQuestions(s, answers));
  const items = $derived(evaluateSituation(s, answers, done, now, zone));
  const anyComputed = $derived(items.some((i) => i.status !== 'needs' && i.status !== 'waiting'));
  const saved = $derived(isSaved(s.id));
  const openCount = $derived(items.filter((i) => i.status === 'open' || i.status === 'closing').length);

  const first = $derived(items.find((i) => (i.status === 'open' || i.status === 'closing') && i.clock.whose === 'you'));

  function shown(q: Question, v: string | boolean | undefined): string {
    if (v === undefined) return '';
    if (q.kind === 'yesno') return v ? 'Yes' : 'No';
    if (q.kind === 'choice') return q.choices?.find((c) => c.value === v)?.label ?? String(v);
    const d = DateTime.fromISO(String(v), { zone });
    if (!d.isValid) return String(v);
    return /^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? dayLabel(d, now) : momentLabel(d, now);
  }

  let discreet = $state(false);
  let message = $state('');

  onMount(() => {
    // Defaults (e.g. yes/no questions with a sensible starting answer).
    const a = answersFor(s.id);
    doneFor(s.id);
    for (const q of s.questions) {
      if (a[q.id] === undefined && q.defaultValue !== undefined) {
        a[q.id] = q.defaultValue === 'now' ? now.toFormat("yyyy-MM-dd'T'HH:mm") : q.defaultValue;
      }
    }
    // A shared link can carry answers, except for sensitive situations.
    if (!s.sensitive) {
      for (const [k, v] of route.current.params) {
        if (s.questions.some((q) => q.id === k)) a[k] = v === 'true' ? true : v === 'false' ? false : v;
      }
    }
    discreet = !!s.sensitive;
  });

  // Tick every second once any open window is inside its last hour. Switching
  // back off happens only when the page closes; doing it in the effect's
  // cleanup re-ran the effect forever.
  $effect(() => {
    setFast(items.some((i) => (i.status === 'open' || i.status === 'closing') && i.remainingMs < 3_600_000));
  });
  onDestroy(() => setFast(false));

  function setAnswer(id: string, v: string | boolean | undefined) {
    const a = answersFor(s.id);
    if (v === undefined) delete a[id];
    else a[id] = v;
    touch(s.id);
  }

  function markDone(id: string) {
    doneFor(s.id)[id] = clock.now.toISO()!;
    touch(s.id);
  }
  function undo(id: string) {
    delete doneFor(s.id)[id];
    touch(s.id);
  }

  async function pick(id: string) {
    await tick();
    const el = document.getElementById(`plate-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      el.focus({ preventScroll: true });
    }
  }

  async function calendar(list: Evaluated[]) {
    // Loaded on demand: most visits never need the calendar code.
    const { buildCalendar, downloadCalendar } = await import('../calendar');
    const text = buildCalendar(s, list, { discreet, now: clock.now });
    if (!text) {
      message = 'There are no open deadlines to add.';
      return;
    }
    downloadCalendar(text, `still-time-${s.id}`);
    message = list.length === 1 ? 'Calendar file downloaded. Open it to add the reminder.' : 'Calendar file downloaded. Open it to add the reminders.';
  }

  function toggleSave() {
    if (saved) {
      forget(s.id);
      message = 'Forgotten. Nothing about this is stored on this device now.';
    } else {
      save(s.id);
      message = 'Saved on this device only. Find it under "Saved".';
    }
  }

  async function copyText() {
    const lines = [`${s.title} (Still Time)`];
    const given = questions.filter((q) => answers[q.id] !== undefined).map((q) => `${q.label} ${shown(q, answers[q.id])}`);
    if (given.length) lines.push('', ...given);
    lines.push('');
    for (const i of items) {
      const who = i.clock.whose === 'them' ? ' (their deadline)' : '';
      if (i.status === 'open' || i.status === 'closing') lines.push(`- ${i.clock.title}${who}: closes ${inSentence(momentLabel(i.closes!, now))}, in ${durationWords(i.remainingMs)}. Source: ${i.clock.sources[0]?.cite}`);
      else if (i.status === 'asap') lines.push(`- ${i.clock.title}: as soon as possible.`);
      else if (i.status === 'closed') lines.push(`- ${i.clock.title}: closed ${momentLabel(i.closes!, now)}. ${i.clock.afterClose}`);
      else if (i.status === 'done') lines.push(`- ${i.clock.title}: done.`);
    }
    lines.push('', 'Counted by Still Time from the dates above. Check each source; the earliest date you see wins.');
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      message = 'Copied as text. Paste it into a message or email.';
    } catch {
      prompt('Copy this text:', lines.join('\n'));
    }
  }

  async function copyLink() {
    const params = new URLSearchParams();
    for (const q of s.questions) {
      const v = answers[q.id];
      if (v !== undefined) params.set(q.id, String(v));
    }
    const url = `${location.origin}${location.pathname}#/s/${s.id}${params.size ? `?${params}` : ''}`;
    try {
      await navigator.clipboard.writeText(url);
      message = 'Link copied. It includes the dates you entered.';
    } catch {
      prompt('Copy this link:', url);
    }
  }

  function leave() {
    location.replace('https://www.weather.gov/');
  }
</script>

<article class="situation">
  <nav class="crumbs no-print">
    <a href="#/">All situations</a>
    {#if s.sensitive}
      <button class="btn quiet leave" type="button" onclick={leave}>Leave this site quickly</button>
    {/if}
  </nav>

  {#if s.emergency}
    <aside class="emergency" role="alert">
      <p>{s.emergency.text}</p>
      {#if s.emergency.call}
        <a class="btn call" href="tel:{s.emergency.call}">Call {s.emergency.call}</a>
      {/if}
    </aside>
  {/if}

  <header class="head">
    <h1>{s.title}</h1>
    <p class="summary">{s.summary}</p>
    <p class="scope">Based on {s.scope}. Checked against the sources on {s.checked}.</p>
  </header>

  {#snippet questionsBlock()}
  <section class="questions no-print" aria-label="What happened">
    {#each questions as q (q.id)}
      <div class="q">
        {#if q.kind === 'datetime' || q.kind === 'date'}
          <TimeQuestion {q} value={answers[q.id] as string | undefined} {now} onchange={(v) => setAnswer(q.id, v)} />
        {:else}
          <ChoiceQuestion {q} value={answers[q.id]} onchange={(v) => setAnswer(q.id, v)} />
        {/if}
      </div>
    {/each}
  </section>
  {/snippet}

  {#snippet clocksBlock()}
  {#if anyComputed}
    <section class="clocks" aria-labelledby="clocks-h">
      <h2 id="clocks-h">
        {#if openCount}{openCount} window{openCount === 1 ? '' : 's'} still open{:else}Your clocks{/if}
      </h2>
      {#if first}
        <p class="first">
          The first one closes {inSentence(momentLabel(first.closes!, now))}, in {durationWords(first.remainingMs)}: {midSentence(first.clock.title)}.
        </p>
      {/if}
      <section class="print-only" aria-hidden="true">
        <p><strong>Counted from what you entered:</strong></p>
        <ul>
          {#each questions as q (q.id)}
            {#if answers[q.id] !== undefined}<li>{q.label} {shown(q, answers[q.id])}</li>{/if}
          {/each}
        </ul>
        <p>Printed {momentLabel(now, now)} from Still Time (nickcason.github.io/still-time). Check each source before relying on it.</p>
      </section>
      <div class="ruler-wrap">
        <Ruler {items} {now} onpick={pick} />
      </div>
      <div class="plates">
        {#each items as item (item.clock.id)}
          <Plate {item} {now} onDone={markDone} onUndo={undo} onCalendar={(i) => calendar([i])} />
        {/each}
      </div>

      <div class="tools no-print">
        <button class="btn primary" type="button" onclick={() => calendar(items)}>Add all to calendar</button>
        <button class="btn" type="button" onclick={toggleSave}>{saved ? 'Forget this' : 'Save on this device'}</button>
        <button class="btn quiet" type="button" onclick={() => print()}>Print</button>
        <button class="btn quiet" type="button" onclick={copyText}>Copy as text</button>
        {#if !s.sensitive}
          <button class="btn quiet" type="button" onclick={copyLink}>Copy link</button>
        {/if}
        {#if s.sensitive}
          <label class="discreet"><input type="checkbox" bind:checked={discreet} /> Plain calendar titles ("Reminder")</label>
        {/if}
        <p class="msg" aria-live="polite">{message}</p>
      </div>
    </section>
  {:else}
    <p class="prompt">Answer the questions and every deadline will appear here, counted to the minute.</p>
  {/if}
  {/snippet}

  <!-- In an emergency the time defaults to now, so what to do comes first and the time can be adjusted after. -->
  {#if s.emergency}
    {@render clocksBlock()}
    {@render questionsBlock()}
  {:else}
    {@render questionsBlock()}
    {@render clocksBlock()}
  {/if}

  {#if s.alsoKnow?.length}
    <section class="also" aria-labelledby="also-h">
      <h2 id="also-h">Also worth knowing</h2>
      <ul>
        {#each s.alsoKnow as line}<li>{line}</li>{/each}
      </ul>
    </section>
  {/if}

  {#if s.resources?.length}
    <section class="help" aria-labelledby="help-h">
      <h2 id="help-h">Where to get help</h2>
      <ul class="res">
        {#each s.resources as r}
          <li>
            <strong>{r.name}</strong>
            {#if r.detail}<span class="detail">{r.detail}</span>{/if}
            {#if r.phone}<a href="tel:{r.phone.replace(/[^0-9+]/g, '')}">{r.phone}</a>{/if}
            {#if r.url}<a href={r.url} target="_blank" rel="noopener noreferrer">{r.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</a>{/if}
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  {#if s.related?.length}
    <section class="related no-print" aria-labelledby="rel-h">
      <h2 id="rel-h">Related</h2>
      <ul>
        {#each s.related as id}
          {@const r = byId.get(id)}
          {#if r}<li><a href="#/s/{r.id}">{r.title}</a></li>{/if}
        {/each}
      </ul>
    </section>
  {/if}

  <p class="fine">
    Still Time gives information, not legal or medical advice. Deadlines here are counted from what you entered and the rules
    quoted under each clock. Your own papers or a professional may set a different date, and the earliest date wins. When in
    doubt, act now.
  </p>
</article>

<style>
  .situation {
    max-width: var(--wide);
    margin: 0 auto;
    padding: 0 1rem 4rem;
  }
  .crumbs {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    padding: 0.75rem 0;
  }
  .crumbs a {
    font-weight: 650;
  }
  .leave {
    min-height: 2.25rem;
    padding: 0.3rem 0.7rem;
  }
  .emergency {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem 1rem;
    margin: 0.25rem 0 1.25rem;
    padding: 1rem 1.1rem;
    background: var(--ember);
    color: var(--ember-ink);
    font-weight: 700;
    font-size: var(--fs-3);
    line-height: 1.3;
  }
  .emergency p {
    max-width: 34rem;
  }
  .call {
    background: var(--ember-ink);
    color: var(--ember);
    border-color: var(--ember-ink);
    font-size: var(--fs-2);
  }
  .head h1 {
    font-size: var(--fs-5);
    max-width: 22ch;
  }
  .summary {
    margin-top: 0.5rem;
    font-size: var(--fs-3);
    line-height: 1.35;
    color: var(--ink-2);
    max-width: var(--measure);
  }
  .scope {
    margin-top: 0.6rem;
    font-size: var(--fs-1);
    color: var(--ink-2);
  }
  .questions {
    margin-top: 1.75rem;
    padding: 1.1rem 1.1rem 1.25rem;
    background: var(--paper-2);
    display: grid;
    gap: 1.5rem;
    max-width: 44rem;
  }
  .prompt {
    margin-top: 1.5rem;
    color: var(--ink-2);
  }
  .clocks {
    margin-top: 2.25rem;
  }
  .clocks h2,
  .also h2,
  .help h2,
  .related h2 {
    font-size: var(--fs-4);
  }
  .ruler-wrap {
    margin: 1rem 0 1.5rem;
  }
  .first {
    margin-top: 0.4rem;
    font-size: var(--fs-3);
    line-height: 1.35;
    max-width: var(--measure);
  }
  .print-only {
    display: none;
  }
  .plates {
    display: grid;
    gap: 0;
    border-bottom: 1px solid var(--rule);
  }
  .tools {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    align-items: center;
    margin-top: 1.25rem;
  }
  .discreet {
    display: flex;
    gap: 0.4rem;
    align-items: center;
    font-size: var(--fs-1);
    color: var(--ink-2);
    min-height: 2.75rem;
  }
  .discreet input {
    width: 1.2rem;
    height: 1.2rem;
  }
  .msg {
    flex-basis: 100%;
    min-height: 1.5rem;
    color: var(--ink-2);
    font-size: var(--fs-1);
  }
  .also,
  .help,
  .related {
    margin-top: 2.5rem;
    max-width: var(--measure);
  }
  ul {
    margin: 0.6rem 0 0;
    padding-left: 1.25rem;
  }
  li + li {
    margin-top: 0.4rem;
  }
  .res {
    list-style: none;
    padding: 0;
  }
  .res li {
    display: grid;
    gap: 0.1rem;
    padding: 0.6rem 0;
    border-top: 1px solid var(--rule);
  }
  .res .detail {
    color: var(--ink-2);
  }
  .fine {
    margin-top: 3rem;
    font-size: var(--fs-1);
    color: var(--ink-2);
    max-width: var(--measure);
  }
  @media (min-width: 48rem) {
    .head h1 {
      font-size: var(--fs-6);
    }
    .questions {
      padding: 1.5rem 1.75rem;
      gap: 1.75rem;
    }
  }
  @media print {
    .questions {
      display: none;
    }
    .print-only {
      display: block;
      margin: 0.5rem 0 1rem;
    }
    .emergency {
      border: 2px solid #000;
      background: #fff;
      color: #000;
    }
  }
</style>
