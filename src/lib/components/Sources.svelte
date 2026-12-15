<script lang="ts">
  import { situations, categories } from '../data';

  const groups = categories
    .map((cat) => ({
      cat,
      items: situations
        .filter((s) => s.category === cat.id)
        .map((s) => {
          const seen = new Set<string>();
          const sources = s.clocks.flatMap((c) => c.sources).filter((src) => {
            const key = `${src.url}|${src.quote}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          });
          return { s, sources };
        }),
    }))
    .filter((g) => g.items.length);

  const total = new Set(situations.flatMap((s) => s.clocks.flatMap((c) => c.sources.map((x) => `${x.url}|${x.quote}`)))).size;
</script>

<article class="sources-page">
  <h1>Every rule Still Time uses</h1>
  <p class="lede">
    {total} quoted passages from regulations, statutes and public-health guidance. Each one is the text a clock is counted from.
    If any of them changes, or we’ve quoted something wrong, please
    <a href="https://github.com/NickCason/still-time/issues" target="_blank" rel="noopener noreferrer">open an issue</a>.
  </p>

  {#each groups as g (g.cat.id)}
    <section>
      <h2>{g.cat.title}</h2>
      {#each g.items as { s, sources } (s.id)}
        <div class="sit">
          <h3><a href="#/s/{s.id}">{s.title}</a></h3>
          <p class="meta">Checked {s.checked}</p>
          <ul>
            {#each sources as src}
              <li>
                <a href={src.url} target="_blank" rel="noopener noreferrer"><strong>{src.cite}</strong></a>
                <span class="t">{src.title}</span>
                <blockquote>{src.quote}</blockquote>
              </li>
            {/each}
          </ul>
        </div>
      {/each}
    </section>
  {/each}
</article>

<style>
  .sources-page {
    max-width: var(--measure);
    margin: 0 auto;
    padding: 2rem 1rem 4rem;
  }
  h1 {
    font-size: var(--fs-5);
  }
  .lede {
    margin-top: 0.6rem;
    color: var(--ink-2);
  }
  section {
    margin-top: 2.5rem;
  }
  h2 {
    font-size: var(--fs-4);
    padding-bottom: 0.4rem;
    border-bottom: 2px solid var(--ink);
  }
  .sit {
    margin-top: 1.5rem;
  }
  h3 {
    font-size: var(--fs-3);
  }
  .meta {
    font-size: var(--fs-1);
    color: var(--ink-2);
  }
  ul {
    list-style: none;
    padding: 0;
    margin: 0.6rem 0 0;
  }
  li {
    padding: 0.6rem 0;
    border-top: 1px solid var(--rule);
    display: grid;
    gap: 0.15rem;
  }
  .t {
    color: var(--ink-2);
    font-size: var(--fs-1);
  }
  blockquote {
    margin: 0.25rem 0 0;
    padding-left: 0.75rem;
    border-left: 3px solid var(--rule);
    color: var(--ink-2);
    font-size: var(--fs-1);
  }
</style>
