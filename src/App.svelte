<script lang="ts">
  import { route, saved } from './lib/state.svelte';
  import { byId } from './lib/data';
  import Home from './lib/components/Home.svelte';
  import SituationView from './lib/components/SituationView.svelte';
  import Mine from './lib/components/Mine.svelte';
  import About from './lib/components/About.svelte';
  import Sources from './lib/components/Sources.svelte';

  const r = $derived(route.current);
  const situation = $derived(r.name === 'situation' && r.id ? byId.get(r.id) : undefined);
  const savedCount = $derived(Object.keys(saved.saved).length);

  $effect(() => {
    document.title = situation
      ? `${situation.title} | Still Time`
      : r.name === 'about'
        ? 'About | Still Time'
        : r.name === 'sources'
          ? 'Sources | Still Time'
          : r.name === 'mine'
            ? 'Saved | Still Time'
            : 'Still Time: the deadlines nobody tells you about';
  });
</script>

<a class="skip" href="#main" onclick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>

<header class="top no-print">
  <a class="brand" href="#/" aria-label="Still Time, home">
    <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
      <circle cx="16" cy="16" r="13.5" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.5" />
      <path d="M16 16 L16 4.5 A11.5 11.5 0 0 1 26.6 20.4 Z" fill="var(--signal)" stroke="var(--ink)" stroke-width="1.2" stroke-linejoin="round" />
      <circle cx="16" cy="16" r="1.8" fill="var(--ink)" />
    </svg>
    <span>Still Time</span>
  </a>
  <nav aria-label="Main">
    <a href="#/mine" aria-current={r.name === 'mine' ? 'page' : undefined}>Saved{savedCount ? ` (${savedCount})` : ''}</a>
    <a href="#/about" aria-current={r.name === 'about' ? 'page' : undefined}>About</a>
  </nav>
</header>

<main id="main" tabindex="-1">
  {#if r.name === 'home'}
    <Home />
  {:else if situation}
    {#key situation.id}
      <SituationView s={situation} />
    {/key}
  {:else if r.name === 'mine'}
    <Mine />
  {:else if r.name === 'about'}
    <About />
  {:else if r.name === 'sources'}
    <Sources />
  {:else}
    <section class="lost">
      <h1>That page isn’t here.</h1>
      <p>It may have been renamed. <a href="#/">See every situation</a>.</p>
    </section>
  {/if}
</main>

<footer class="foot no-print">
  <p>
    Free, open source and private: nothing you enter leaves your device. Information, not legal or medical advice. In an emergency,
    call 911.
  </p>
  <p class="links">
    <a href="#/sources">Every rule we use, quoted</a>
    <a href="https://github.com/NickCason/still-time" target="_blank" rel="noopener noreferrer">Source code on GitHub</a>
  </p>
</footer>

<style>
  .skip {
    position: absolute;
    left: -999px;
    top: 0.5rem;
    background: var(--signal);
    color: var(--signal-ink);
    padding: 0.5rem 0.9rem;
    font-weight: 700;
    z-index: 10;
  }
  .skip:focus {
    left: 0.5rem;
  }
  .top {
    position: sticky;
    top: 0;
    z-index: 5;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    max-width: calc(var(--wide) + 2rem);
    margin: 0 auto;
    padding: 0.6rem 1rem;
    background: var(--paper);
    border-bottom: 1px solid var(--rule);
  }
  .brand {
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    text-decoration: none;
    font-weight: 780;
    font-size: var(--fs-3);
    letter-spacing: -0.01em;
  }
  nav {
    display: flex;
    gap: 1.1rem;
  }
  nav a {
    font-weight: 650;
    text-decoration: none;
    padding: 0.4rem 0;
  }
  nav a:hover,
  nav a[aria-current='page'] {
    text-decoration: underline;
    text-decoration-thickness: 2px;
  }
  main {
    min-height: 70vh;
  }
  main:focus {
    outline: none;
  }
  .lost {
    max-width: var(--measure);
    margin: 0 auto;
    padding: 3rem 1rem;
  }
  .lost p {
    margin-top: 0.6rem;
  }
  .foot {
    max-width: var(--wide);
    margin: 0 auto;
    padding: 2rem 1rem 3rem;
    border-top: 1px solid var(--rule);
    color: var(--ink-2);
    font-size: var(--fs-1);
  }
  .foot p + p {
    margin-top: 0.5rem;
  }
  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem 1.5rem;
  }
</style>
