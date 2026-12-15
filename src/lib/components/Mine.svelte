<script lang="ts">
  import { DateTime } from 'luxon';
  import { byId } from '../data';
  import { saved, forget, forgetAll, clock, zone, work } from '../state.svelte';
  import { evaluateSituation } from '../evaluate';
  import { momentLabel, durationWords, inSentence } from '../format';
  import Ruler from './Ruler.svelte';

  const now = $derived(clock.now);
  const entries = $derived(
    Object.entries(saved.saved)
      .map(([id, v]) => {
        const s = byId.get(id);
        if (!s) return null;
        const items = evaluateSituation(s, work.answers[id] ?? v.answers, work.done[id] ?? v.done, now, zone);
        const open = items.filter((i) => i.status === 'open' || i.status === 'closing');
        const next = open.find((i) => i.clock.whose === 'you') ?? open[0];
        return { s, savedAt: DateTime.fromISO(v.savedAt), open, next };
      })
      .filter((e): e is NonNullable<typeof e> => !!e)
      .sort((a, b) => (a.next?.closes?.toMillis() ?? Infinity) - (b.next?.closes?.toMillis() ?? Infinity)),
  );
  /** Every open clock across saved situations, for one combined ruler. */
  const combined = $derived(
    entries.flatMap((e) =>
      e.open.map((i) => ({
        id: `${e.s.id}/${i.clock.id}`,
        title: i.clock.title,
        closes: i.closes!,
        tone: (i.status === 'closing' && !i.clock.info ? 'closing' : i.clock.info || i.clock.whose === 'them' ? 'them' : 'you') as 'you' | 'them' | 'closing',
      })),
    ),
  );
</script>

<section class="mine">
  <h1>Saved on this device</h1>
  <p class="sub">Only this browser on this device can see these. Clearing your browser data also removes them.</p>

  {#if entries.length}
    {#if combined.length}
      <h2 class="all-h">Everything that’s still open</h2>
      <Ruler items={combined} {now} onpick={(id) => (location.hash = `#/s/${id.split('/')[0]}`)} />
    {/if}
    <ul class="list">
      {#each entries as e (e.s.id)}
        <li>
          <a href="#/s/{e.s.id}"><strong>{e.s.title}</strong></a>
          {#if e.next}
            <span class="next">
              Next: {e.next.clock.title}, closes {inSentence(momentLabel(e.next.closes!, now))} (in {durationWords(e.next.remainingMs)})
            </span>
          {:else}
            <span class="next">No open windows.</span>
          {/if}
          <button class="btn quiet" type="button" onclick={() => forget(e.s.id)}>Forget</button>
        </li>
      {/each}
    </ul>
    <p class="all"><button class="btn" type="button" onclick={() => confirm('Forget everything saved on this device?') && forgetAll()}>Forget everything</button></p>
  {:else}
    <p class="empty">Nothing is saved. When you open a situation and enter a date, press “Save on this device” to keep its clocks here.</p>
    <p><a href="#/">Find a situation</a></p>
  {/if}
</section>

<style>
  .mine {
    max-width: var(--wide);
    margin: 0 auto;
    padding: 2rem 1rem 4rem;
  }
  h1 {
    font-size: var(--fs-5);
  }
  .sub {
    margin-top: 0.4rem;
    color: var(--ink-2);
    max-width: var(--measure);
  }
  .all-h {
    font-size: var(--fs-3);
    margin: 1.5rem 0 0.75rem;
  }
  .list {
    list-style: none;
    padding: 0;
    margin: 1.5rem 0 0;
    border-top: 2px solid var(--ink);
  }
  .list li {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 0.2rem 1rem;
    align-items: center;
    padding: 0.85rem 0;
    border-bottom: 1px solid var(--rule);
  }
  .list a {
    grid-column: 1;
  }
  .next {
    grid-column: 1;
    color: var(--ink-2);
    font-size: var(--fs-1);
  }
  .list .btn {
    grid-column: 2;
    grid-row: 1 / span 2;
  }
  .all {
    margin-top: 1.5rem;
  }
  .empty {
    margin-top: 1.5rem;
    max-width: var(--measure);
  }
</style>
